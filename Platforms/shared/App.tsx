import { useEffect, useMemo, useState } from 'react';
import {
  AppState, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, useWindowDimensions, View,
} from 'react-native';
import { catalog, translateCatalogText, type CatalogEntry } from '../../JobsByRNPackages/JobsRNCatalog/src';
import { languages, resolveLocale, translateUI, type Language } from '../../JobsByRNPackages/JobsRNShell/src/locale';
import { portableScreens } from '../../JobsByRNPackages/JobsRNComponents/src/portableScreens';
import { darkColors, lightColors } from '../../JobsByRNPackages/JobsRNShell/src/theme-colors';

function screenFor(entry: CatalogEntry) {
  const source = entry.source?.split('/').pop()?.replace(/\.swift$/, '');
  return portableScreens[entry.id] ?? (source ? portableScreens[source] : undefined);
}

const groups = catalog.map(group => ({
  ...group, children: group.children?.filter(item => screenFor(item)) ?? [],
})).filter(group => group.children.length > 0);

function systemLocale() {
  return resolveLocale(typeof Intl === 'undefined' ? [] : [Intl.DateTimeFormat().resolvedOptions().locale]);
}

export function App() {
  const [language, setLanguage] = useState<Language>('system');
  const [choosing, setChoosing] = useState(false);
  const [deviceLocale, setDeviceLocale] = useState(systemLocale);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setDeviceLocale(systemLocale());
    });
    return () => subscription.remove();
  }, []);
  const locale = language === 'system' ? deviceLocale : language;
  const t = (word: string) => translateUI(word, locale);
  const title = (entry: CatalogEntry) => translateCatalogText(entry.title, locale);
  const [query, setQuery] = useState('');
  const [selection, select] = useState<CatalogEntry>();
  const [theme, setTheme] = useState<'跟随系统' | '白天' | '黑夜'>('跟随系统');
  const system = useColorScheme();
  const colors = (theme === '跟随系统' ? system === 'dark' : theme === '黑夜') ? darkColors : lightColors;
  const wide = useWindowDimensions().width >= 760;
  const visible = useMemo(() => {
    const key = query.trim().toLowerCase();
    if (!key) return groups;
    return groups.map(group => ({
      ...group,
      children: group.children.filter(item =>
        [title(group), title(item), translateCatalogText(item.subtitle ?? '', locale),
          group.title, item.title, item.id, item.subtitle, ...(item.keywords ?? [])]
          .join(' ').toLowerCase().includes(key)),
    })).filter(group => group.children.length > 0);
  }, [query, locale]);
  const active = selection ?? (wide ? visible[0]?.children[0] : undefined);
  const Screen = active && screenFor(active);

  return (
    <View style={[styles.host, { backgroundColor: colors.background }]}>
      {(wide || !active) && (
        <View style={[wide ? styles.sidebar : styles.fill, { borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>{t('功能实验室')}</Text>
          </View>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: choosing }}
              onPress={() => setChoosing(!choosing)} style={styles.action}>
              <Text style={{ color: colors.accent }}>🌐 {t('语言切换')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8}
              onPress={() => setTheme(theme === '跟随系统' ? '白天' : theme === '白天' ? '黑夜' : '跟随系统')}>
              <Text style={{ color: colors.accent }}>{t(theme)}</Text>
            </Pressable>
          </View>
          {choosing && (
            <ScrollView style={styles.languages}>
              {languages.map(([code, flag, name]) => (
                <Pressable key={code} accessibilityRole="button" accessibilityState={{ selected: language === code }}
                  style={styles.row} onPress={() => { setLanguage(code); setChoosing(false); }}>
                  <Text style={{ color: language === code ? colors.accent : colors.text }}>
                    {flag} {code === 'system' ? t(name) : name}{language === code ? ' ✓' : ''}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <TextInput accessibilityLabel={t('搜索示例')} placeholder={t('搜索示例')} placeholderTextColor={colors.muted}
            value={query} onChangeText={setQuery} autoCorrect={false}
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]} />
          <ScrollView style={styles.fill} keyboardShouldPersistTaps="handled">
            {visible.length === 0 && <Text style={[styles.group, { color: colors.muted }]}>{t('没有匹配的示例')}</Text>}
            {visible.map(group => (
              <View key={group.id}>
                <Text style={[styles.group, { color: colors.muted }]}>{title(group)}</Text>
                {group.children.map(item => (
                  <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active === item }}
                    onPress={() => select(item)}
                    style={({ pressed }) => [styles.row, {
                      backgroundColor: active === item ? colors.accent : pressed ? colors.surface : colors.background,
                    }]}>
                    <Text style={[styles.label, { color: active === item ? colors.accentText : colors.text }]}>
                      {title(item)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      )}
      {active && Screen && (
        <View style={styles.fill}>
          <View style={[styles.header, styles.detail, { borderColor: colors.border }]}>
            {!wide && (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => select(undefined)}>
                <Text style={{ color: colors.accent }}>‹ {t('目录')}</Text>
              </Pressable>
            )}
            <Text numberOfLines={1} style={[styles.fill, styles.heading, { color: colors.text }]}>{title(active)}</Text>
          </View>
          <Screen key={active.id} colors={colors} locale={locale} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1, flexDirection: 'row' },
  fill: { flex: 1 },
  sidebar: { width: 310, borderRightWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, gap: 14 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingHorizontal: 18, paddingBottom: 16 },
  action: { flexShrink: 1 },
  languages: { maxHeight: '40%' },
  title: { flexShrink: 1, fontSize: 23, fontWeight: '700' },
  input: { marginHorizontal: 14, paddingHorizontal: 12, borderRadius: 9, height: 38, fontSize: 15 },
  group: { marginHorizontal: 18, marginTop: 23, marginBottom: 7, fontSize: 13, fontWeight: '600' },
  row: { padding: 12, borderRadius: 8, marginHorizontal: 7 },
  label: { fontSize: 15, lineHeight: 21 },
  detail: { borderBottomWidth: StyleSheet.hairlineWidth },
  heading: { fontSize: 18, fontWeight: '600' },
});
