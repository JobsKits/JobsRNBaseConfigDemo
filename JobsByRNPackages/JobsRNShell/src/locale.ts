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

export type Language = typeof languages[number][0];
export type TranslatedLanguage = Exclude<Language, 'system'>;

const strings: Partial<Record<TranslatedLanguage, Record<string, string>>> = translations;

export function resolveLocale(tags: readonly string[]): TranslatedLanguage {
  for (const rawTag of tags) {
    const tag = rawTag.toLowerCase().replaceAll('_', '-');
    if (tag === 'zh' || tag.startsWith('zh-')) {
      return !tag.includes('-hans') && /hant|-(tw|hk|mo)(-|$)/.test(tag) ? 'zh-Hant' : 'zh-Hans';
    }
    const preferred = tag.split('-')[0];
    if (preferred === 'fil') return 'tl';
    const known = languages.find(([code]) => code === preferred && code !== 'system');
    if (known && known[0] !== 'system') return known[0];
  }
  return 'en';
}

// 部分原生 Intl 不识别词表键 tl，会悄悄回落到手机语言。
export function formatLocale(locale: string): string {
  if (locale !== 'tl') return locale;
  return Intl.DateTimeFormat.supportedLocalesOf('fil-PH').length ? 'fil-PH' : 'en-US';
}

export function translateUI(word: string, locale: TranslatedLanguage): string {
  const table = strings[locale];
  return table && Object.hasOwn(table, word) ? table[word] ?? word : word;
}
