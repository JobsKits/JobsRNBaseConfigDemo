import { useMemo, useState } from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, useWindowDimensions, View,
} from 'react-native';
import { catalog } from '../../JobsByRNPackages/JobsRNCatalog/src/catalog';
import type { CatalogEntry } from '../../JobsByRNPackages/JobsRNCatalog/src/types';
import { portableScreens } from '../../JobsByRNPackages/JobsRNComponents/src/portableScreens';
import { darkColors, lightColors } from '../../JobsByRNPackages/JobsRNShell/src/theme-colors';

function screenFor(entry: CatalogEntry) {
  const source = entry.source?.split('/').pop()?.replace(/\.swift$/, '');
  return portableScreens[entry.id] ?? (source ? portableScreens[source] : undefined);
}

const groups = catalog.map(group => ({
  ...group, children: group.children?.filter(item => screenFor(item)) ?? [],
})).filter(group => group.children.length > 0);

export function App() {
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
        [group.title, item.title, item.id, item.subtitle, ...(item.keywords ?? [])].join(' ').toLowerCase().includes(key)),
    })).filter(group => group.children.length > 0);
  }, [query]);
  const active = selection ?? (wide ? visible[0]?.children[0] : undefined);
  const Screen = active && screenFor(active);

  return (
    <View style={[styles.host, { backgroundColor: colors.background }]}>
      {(wide || !active) && (
        <View style={[wide ? styles.sidebar : styles.fill, { borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>RN 靶场</Text>
            <Pressable accessibilityRole="button" hitSlop={8}
              onPress={() => setTheme(theme === '跟随系统' ? '白天' : theme === '白天' ? '黑夜' : '跟随系统')}>
              <Text style={{ color: colors.accent }}>{theme}</Text>
            </Pressable>
          </View>
          <TextInput accessibilityLabel="搜索示例" placeholder="搜索示例" placeholderTextColor={colors.muted}
            value={query} onChangeText={setQuery} autoCorrect={false}
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]} />
          <ScrollView style={styles.fill} keyboardShouldPersistTaps="handled">
            {visible.length === 0 && <Text style={[styles.group, { color: colors.muted }]}>没有匹配的示例</Text>}
            {visible.map(group => (
              <View key={group.id}>
                <Text style={[styles.group, { color: colors.muted }]}>{group.title}</Text>
                {group.children.map(item => (
                  <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active === item }}
                    onPress={() => select(item)}
                    style={({ pressed }) => [styles.row, {
                      backgroundColor: active === item ? colors.accent : pressed ? colors.surface : colors.background,
                    }]}>
                    <Text style={[styles.label, { color: active === item ? colors.accentText : colors.text }]}>
                      {item.title}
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
                <Text style={{ color: colors.accent }}>‹ 目录</Text>
              </Pressable>
            )}
            <Text numberOfLines={1} style={[styles.fill, styles.heading, { color: colors.text }]}>{active.title}</Text>
          </View>
          <Screen key={active.id} colors={colors} />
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
  title: { fontSize: 23, fontWeight: '700' },
  input: { marginHorizontal: 14, paddingHorizontal: 12, borderRadius: 9, height: 38, fontSize: 15 },
  group: { marginHorizontal: 18, marginTop: 23, marginBottom: 7, fontSize: 13, fontWeight: '600' },
  row: { padding: 12, borderRadius: 8, marginHorizontal: 7 },
  label: { fontSize: 15, lineHeight: 21 },
  detail: { borderBottomWidth: StyleSheet.hairlineWidth },
  heading: { fontSize: 18, fontWeight: '600' },
});
