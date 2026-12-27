import { translateCatalogText, type CatalogEntry } from '@jobs-rn/catalog';
import { Empty, Icon, ListRow, useEnvironment } from '@jobs-rn/shell';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { entries, orderedGroups, splitTitle } from './catalog';
import { CatalogIcon, catalogTitleIcon } from './CatalogIcon';
import { useReduceCatalogMotion } from './CatalogSection';
import type { StackRoutes } from './navigation';

type Match = { item: CatalogEntry; nested: boolean };

export function Search({ navigation }: NativeStackScreenProps<StackRoutes, 'Search'>) {
  const { colors, locale, prefs, t, update } = useEnvironment();
  const active = useIsFocused();
  const reduceMotion = useReduceCatalogMotion();
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const normalized = query.trim().normalize('NFKC').toLocaleLowerCase();
  const translate = (title: string) => splitTitle(translateCatalogText(title, locale));
  const matches: Match[] = [];

  if (normalized) {
    const contains = (value?: string) => value?.normalize('NFKC').toLocaleLowerCase().includes(normalized);
    function collect(item: CatalogEntry, inherited: boolean, nested: boolean) {
      const matched = [
        item.title, translate(item.title), item.swiftType,
        item.subtitle, item.subtitle && translateCatalogText(item.subtitle, locale),
        item.section, item.section && translate(item.section), ...(item.keywords ?? []),
      ].some(contains);
      if (inherited || matched) matches.push({ item, nested });
      item.children?.forEach((child) => collect(child, false, true));
    }
    for (const group of orderedGroups(prefs.order)) {
      const name = translate(group.title);
      group.children?.forEach((item) => collect(item, !!(contains(group.title) || contains(name)), false));
    }
  }

  const saveHistory = (value: string) => {
    const term = value.trim();
    if (!term) return;
    update((previous) => ({
      history: [term, ...previous.history.filter((item) => item.toLocaleLowerCase() !== term.toLocaleLowerCase())].slice(0, 20),
    }));
  };

  const open = (id: string) => {
    saveHistory(query);
    Keyboard.dismiss();
    navigation.push('Demo', { id });
  };

  return (
    <View style={styles.page}>
      <View style={[styles.searchBox, { backgroundColor: colors.surface }]}>
        <Icon name="search-outline" color={colors.muted} size={18} />
        <TextInput
          keyboardAppearance={colors.keyboardAppearance}
          testID="jobs-rn-search-input"
          accessibilityLabel={t('搜索 Demo')}
          autoFocus
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={({ nativeEvent }) => saveHistory(nativeEvent.text)}
          autoCorrect={false}
          placeholder={t('搜索 Demo')}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={[styles.input, { color: colors.text }]}
        />
        {!!query && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('清空输入')} onPress={() => setQuery('')} hitSlop={10}>
            <Icon name="close-circle" color={colors.muted} size={19} />
          </Pressable>
        )}
      </View>
      {normalized ? (
        <FlatList
          testID="jobs-rn-search-results"
          data={matches}
          contentContainerStyle={styles.items}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          keyExtractor={({ item }) => item.id}
          ListHeaderComponent={<Text accessibilityLiveRegion="polite" style={[styles.status, { color: colors.muted }]}>{matches.length} {locale === 'en' && matches.length === 1 ? 'result' : t('个结果')}</Text>}
          ListEmptyComponent={<Empty title={t('没有搜索结果')} />}
          renderItem={({ item: { item, nested } }) => (
            <ListRow
              title={translate(item.title)}
              subtitle={nested && item.subtitle && item.subtitle !== item.swiftType ? translateCatalogText(item.subtitle, locale) : undefined}
              compact={!nested}
              search={query.trim()}
              leading={<CatalogIcon item={item} />}
              titleLeading={catalogTitleIcon(item, active, reduceMotion)}
              onPress={() => open(item.id)}
              testID={'result-' + item.id}
            />
          )}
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
              <Pressable onPress={() => setQuery(item)} accessibilityRole="button"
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
  searchBox: { marginHorizontal: 16, marginVertical: 8, minHeight: 44, borderRadius: 10, paddingHorizontal: 12, alignItems: 'center', flexDirection: 'row', gap: 9 },
  input: { flex: 1, minHeight: 44, fontSize: 17, paddingVertical: 6 },
  items: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24 },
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
