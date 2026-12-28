import { translateCatalogText } from '@jobs-rn/catalog';
import { Empty, Highlight, Icon, ListRow, searchKey, useEnvironment } from '@jobs-rn/shell';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { entries, splitTitle } from './catalog';
import { CatalogIcon, catalogTitleIcon } from './CatalogIcon';
import { searchCatalog } from './catalogSearch';
import { CatalogSection, useReduceCatalogMotion } from './CatalogSection';
import type { StackRoutes } from './navigation';

export function Search({ navigation }: NativeStackScreenProps<StackRoutes, 'Search'>) {
  const { colors, locale, prefs, t, update } = useEnvironment();
  const active = useIsFocused();
  const reduceMotion = useReduceCatalogMotion();
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [focused, setFocused] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const term = query.trim();
  const matches = searchCatalog(term, locale, prefs.order, prefs.pinned, t('置顶'));
  const count = matches.reduce((total, group) => total + group.rows.length, 0);
  const resultCount = (size: number) => size + ' ' + (locale === 'en' && size === 1 ? 'result' : t('个结果'));

  const changeQuery = (value: string) => {
    setQuery(value);
    setCollapsed([]);
  };

  const saveHistory = (value: string) => {
    const term = value.trim();
    if (!term) return;
    update((previous) => ({
      history: [term, ...previous.history.filter((item) => searchKey(item) !== searchKey(term))].slice(0, 20),
    }));
  };

  const open = (id: string) => {
    saveHistory(query);
    Keyboard.dismiss();
    navigation.push('Demo', { id });
  };

  return (
    <View style={styles.page}>
      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: focused ? colors.accent : 'transparent' }]}>
        <Icon name="search-outline" color={colors.muted} size={18} />
        <TextInput
          keyboardAppearance={colors.keyboardAppearance}
          testID="jobs-rn-search-input"
          accessibilityLabel={t('搜索 Demo')}
          autoFocus
          value={query}
          onChangeText={changeQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={({ nativeEvent }) => saveHistory(nativeEvent.text)}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={t('搜索 Demo')}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={[styles.input, { color: colors.text }]}
        />
        {!!query && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('清空输入')} onPress={() => changeQuery('')} hitSlop={10}>
            <Icon name="close-circle" color={colors.muted} size={19} />
          </Pressable>
        )}
      </View>
      {term ? (
        <FlatList
          testID="jobs-rn-search-results"
          key={searchKey(term)}
          data={matches}
          contentContainerStyle={styles.results}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          keyExtractor={group => group.id}
          ListHeaderComponent={<Text accessibilityLiveRegion="polite" style={[styles.status, { color: colors.muted }]}>{resultCount(count)}</Text>}
          ListEmptyComponent={<Empty title={t('没有搜索结果')} />}
          renderItem={({ item: group }) => {
            const { id, rows } = group;
            const expanded = !collapsed.includes(id);
            return (
              <View style={[styles.group, { backgroundColor: colors.surface }]}>
                <CatalogSection
                  title={group.title}
                  search={term}
                  count={rows.length}
                  number={group.number}
                  status={resultCount(rows.length) + ' · ' + t(expanded ? '已展开' : '点击展开')}
                  expanded={expanded}
                  reduceMotion={reduceMotion}
                  testID={'search-group-' + id}
                  onPress={() => setCollapsed(old => old.includes(id) ? old.filter(key => key !== id) : [...old, id])}
                >
                  {rows.map(({ item, title, subtitle, section, nested }, index) => (
                    <View key={item.id}>
                      {section && section !== rows[index - 1]?.section && (
                        <Text style={[styles.subsection, { color: colors.muted }]}>
                          <Highlight text={section} search={term} />
                        </Text>
                      )}
                      <ListRow
                        title={title}
                        subtitle={subtitle}
                        search={term}
                        leading={<CatalogIcon item={item} />}
                        titleLeading={nested ? undefined : catalogTitleIcon(item, active, reduceMotion)}
                        onPress={() => open(item.id)}
                        testID={'result-' + item.id}
                      />
                    </View>
                  ))}
                </CatalogSection>
              </View>
            );
          }}
        />
      ) : (
        <FlatList
          testID="jobs-rn-search-history"
          data={prefs.history}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.items}
          keyExtractor={(item) => item}
          ListHeaderComponent={prefs.history.length ? (
            <View style={styles.historyHeader}>
              <Text style={[styles.historyTitle, { color: colors.text }]}>{t('搜索历史')}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t('清空搜索历史')}
                style={styles.historyClear}
                onPress={() => { Keyboard.dismiss(); setConfirmClear(true); }}>
                <Text style={{ color: colors.danger }}>{t('清空')}</Text>
              </Pressable>
            </View>
          ) : undefined}
          renderItem={({ item }) => (
            <View style={[styles.historyItem, { borderColor: colors.border }]}>
              <Pressable onPress={() => changeQuery(item)} accessibilityRole="button"
                accessibilityLabel={item} style={styles.historyTerm}>
                <Icon name="time-outline" size={19} color={colors.muted} />
                <Text style={[styles.historyText, { color: colors.text }]}>{item}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t('删除') + ' ' + item} style={styles.historyDelete}
                onPress={() => update((old) => ({ history: old.history.filter((term) => term !== item) }))}>
                <Icon name="trash-outline" size={19} color={colors.danger} />
              </Pressable>
            </View>
          )}
        />
      )}
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={confirmClear} transparent animationType="fade" onRequestClose={() => setConfirmClear(false)}>
        <View style={styles.confirmationOverlay} accessibilityViewIsModal>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
            accessible={false} onPress={() => setConfirmClear(false)} />
          <View style={[styles.confirmation, { backgroundColor: colors.surface }]}>
            <Text style={[styles.confirmationTitle, { color: colors.text }]}>{t('清空搜索历史')}</Text>
            <View style={[styles.confirmationActions, { borderColor: colors.border }]}>
              <Pressable accessibilityRole="button" testID="jobs-rn-search-history-confirm-clear"
                style={styles.confirmationAction} onPress={() => { update({ history: [] }); setConfirmClear(false); }}>
                <Text style={{ color: colors.danger }}>{t('清空')}</Text>
              </Pressable>
              <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
              <Pressable accessibilityRole="button" testID="jobs-rn-search-history-cancel-clear"
                style={styles.confirmationAction} onPress={() => setConfirmClear(false)}>
                <Text style={{ color: colors.text }}>{t('取消')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function Recent({ navigation }: NativeStackScreenProps<StackRoutes, 'Recent'>) {
  const { locale, prefs, t } = useEnvironment();
  const rows = prefs.recent.map((id) => entries.get(id)).filter((item) => item !== undefined);
  return (
    <FlatList
      contentContainerStyle={styles.items}
      data={rows}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Empty title={t('暂无记录')} />}
      renderItem={({ item }) => (
        <ListRow
          title={splitTitle(translateCatalogText(item.title, locale))}
          subtitle={item.subtitle && translateCatalogText(item.subtitle, locale)}
          leading={<CatalogIcon item={item} />}
          onPress={() => navigation.push('Demo', { id: item.id })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  searchBox: { borderWidth: 1, marginHorizontal: 16, marginVertical: 8, minHeight: 44, borderRadius: 10, paddingHorizontal: 12, alignItems: 'center', flexDirection: 'row', gap: 9 },
  input: { outlineWidth: 0, outlineStyle: 'solid', flex: 1, minWidth: 0, minHeight: 44, fontSize: 17, paddingVertical: 6 },
  items: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24 },
  results: { paddingHorizontal: 26, paddingBottom: 24 },
  group: { borderRadius: 14, overflow: 'hidden', marginBottom: 16 },
  subsection: { paddingHorizontal: 16, paddingVertical: 6, fontSize: 13 },
  status: { fontSize: 13, paddingVertical: 9, paddingHorizontal: 8 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 45, paddingHorizontal: 8 },
  historyTitle: { fontSize: 16, fontWeight: '600' },
  historyClear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  historyItem: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 48 },
  historyTerm: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 },
  historyText: { flex: 1, fontSize: 17 },
  historyDelete: { width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  confirmationOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  confirmation: { width: '100%', maxWidth: 340, borderRadius: 14, overflow: 'hidden' },
  confirmationTitle: { fontSize: 17, fontWeight: '600', padding: 20, textAlign: 'center' },
  confirmationActions: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  confirmationAction: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', padding: 8 },
});
