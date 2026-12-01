import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales, useLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, useColorScheme } from 'react-native';
import translations from './translations.json';

export const languages = [
  ['system', '🌐', '跟随系统'],
  ['zh-Hans', '🇨🇳', '简体中文'],
  ['zh-Hant', '🇨🇳', '繁體中文'],
  ['bo', '🇨🇳', 'བོད་ཡིག'],
  ['en', '🇺🇸', 'English'],
  ['ja', '🇯🇵', '日本語'],
  ['fr', '🇫🇷', 'Français'],
  ['es', '🇪🇸', 'Español'],
  ['de', '🇩🇪', 'Deutsch'],
  ['ru', '🇷🇺', 'Русский'],
  ['ko', '🇰🇷', '한국어'],
  ['tl', '🇵🇭', 'Tagalog'],
] as const;

export const themeModes = [
  ['light', 'sunny-outline', '白天'],
  ['dark', 'moon-outline', '黑夜'],
  ['system', 'contrast-outline', '跟随系统'],
] as const;

type Language = typeof languages[number][0];
type TranslatedLanguage = Exclude<Language, 'system'>;
type ThemeMode = typeof themeModes[number][0];

export const rowTextModes = ['一般模式', '省略号模式', '缩小字体模式', '连续跑马灯', '左右来回滚动'] as const;
export type RowTextMode = typeof rowTextModes[number];

export const splashModes = [
  ['image', '本地图片'], ['gif', '本地 GIF'], ['remote-image', '远程图片'],
  ['video', '本地视频'], ['remote-video', '远程视频'],
] as const;

type Preferences = {
  theme: ThemeMode;
  language: Language;
  order: string[];
  pinned: string[];
  recent: string[];
  history: string[];
  installDate: number;
  showClock: boolean;
  collapseOnReturn: boolean;
  returnToTop: boolean;
  showSplash: boolean;
  splashMode: typeof splashModes[number][0];
  worldClock24Hour: boolean;
  deinitTips: boolean;
  drawerMode: 'following' | 'overlay';
  tabEntry: boolean;
  rowTextMode: RowTextMode;
  clearedCrashLogSamples: boolean;
};

const defaultPreferences: Preferences = {
  theme: 'system',
  language: 'system',
  order: [],
  pinned: [],
  recent: [],
  history: [],
  installDate: 0,
  showClock: true,
  collapseOnReturn: true,
  returnToTop: true,
  showSplash: true,
  splashMode: 'image',
  worldClock24Hour: true,
  deinitTips: true,
  drawerMode: 'following',
  tabEntry: false,
  rowTextMode: '连续跑马灯',
  clearedCrashLogSamples: false,
};

const lightColors = {
  background: '#FFFFFF', surface: '#F2F2F7', text: '#151518', muted: '#5D6068', border: '#D5D6DB',
  accent: '#0069D9', accentText: '#FFFFFF', danger: '#B82432', success: '#126834',
  highlight: '#975600', highlightText: '#FFFFFF', overlay: '#00000070', raised: '#FFFFFF',
};

const darkColors = {
  background: '#101114', surface: '#191B20', text: '#F5F5F7', muted: '#B0B4BF', border: '#3C4049',
  accent: '#67ADFF', accentText: '#101114', danger: '#FF7C86', success: '#82D89A',
  highlight: '#535762', highlightText: '#FFFFFF', overlay: '#00000095', raised: '#24262D',
};

export type AppColors = typeof lightColors;

type Environment = {
  prefs: Preferences;
  update: (delta: Partial<Preferences> | ((previous: Preferences) => Partial<Preferences>)) => void;
  colors: AppColors;
  dark: boolean;
  locale: TranslatedLanguage;
  t: (text: string) => string;
  storageError: boolean;
  notification: string;
  notify: (message: string) => void;
};

const PreferencesContext = createContext<Environment | null>(null);
const storageKey = 'jobs.rn.preferences.v1';
const strings: Partial<Record<TranslatedLanguage, Record<string, string>>> = translations;

function resolveLocale(tags: readonly string[]): TranslatedLanguage {
  for (const rawTag of tags) {
    const tag = rawTag.toLowerCase();
    if (tag === 'zh' || tag.startsWith('zh-')) {
      return /hant|-(tw|hk|mo)(-|$)/.test(tag) ? 'zh-Hant' : 'zh-Hans';
    }
    const preferred = tag.split('-')[0];
    if (preferred === 'fil') return 'tl';
    const known = languages.find(([code]) => code === preferred && code !== 'system');
    if (known && known[0] !== 'system') return known[0];
  }
  return 'en';
}

function readPreferences(raw: string | null): Preferences {
  const value: Partial<Preferences> = raw ? JSON.parse(raw) : {};
  const prefs = { ...defaultPreferences, ...value };
  for (const key of ['history', 'order', 'pinned', 'recent'] as const) {
    prefs[key] = Array.isArray(value[key]) ? value[key].filter((item) => typeof item === 'string') : [];
  }
  if (!themeModes.some(([code]) => code === prefs.theme)) prefs.theme = defaultPreferences.theme;
  if (!languages.some(([code]) => code === prefs.language)) prefs.language = defaultPreferences.language;
  if (!splashModes.some(([code]) => code === prefs.splashMode)) prefs.splashMode = defaultPreferences.splashMode;
  if (!rowTextModes.includes(prefs.rowTextMode)) prefs.rowTextMode = defaultPreferences.rowTextMode;
  if (!Number.isFinite(prefs.installDate) || !prefs.installDate) prefs.installDate = Date.now();
  return prefs;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>();
  const [storageError, setStorageError] = useState(false);
  const [notification, setNotification] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const [foregroundLocale, setForegroundLocale] = useState(() => resolveLocale(getLocales().map((item) => item.languageTag)));
  const locales = useLocales();
  const systemAppearance = useColorScheme();
  const writes = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then((value) => {
      if (active) setPrefs(readPreferences(value));
    }).catch(() => {
      if (active) {
        setStorageError(true);
        setPrefs(readPreferences(null));
      }
    });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegroundLocale(resolveLocale(getLocales().map((item) => item.languageTag)));
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!prefs) return;
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(prefs)))
      .then(() => setStorageError(false))
      .catch(() => setStorageError(true));
  }, [prefs]);

  const deviceLocale = useMemo(() => resolveLocale(locales.map((item) => item.languageTag)), [locales]);
  useEffect(() => setForegroundLocale(deviceLocale), [deviceLocale]);

  if (!prefs) return null;
  const locale = prefs.language === 'system' ? foregroundLocale : prefs.language;
  const dark = prefs.theme === 'system' ? systemAppearance === 'dark' : prefs.theme === 'dark';

  return (
    <PreferencesContext.Provider value={{
      prefs,
      dark,
      colors: dark ? darkColors : lightColors,
      locale,
      t: (word) => strings[locale]?.[word] ?? word,
      storageError,
      notification,
      notify: (message) => {
        clearTimeout(toastTimer.current);
        setNotification(message);
        toastTimer.current = setTimeout(() => setNotification(''), 1500);
      },
      update: (delta) => setPrefs((previous) => previous && {
        ...previous,
        ...(typeof delta === 'function' ? delta(previous) : delta),
      }),
    }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function useEnvironment() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('PreferencesProvider is required');
  return value;
}

export function displayDate(date: Date) {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return [
    date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate()),
  ].join('.') + ' ' + [
    twoDigits(date.getHours()), twoDigits(date.getMinutes()), twoDigits(date.getSeconds()),
  ].join(':');
}
