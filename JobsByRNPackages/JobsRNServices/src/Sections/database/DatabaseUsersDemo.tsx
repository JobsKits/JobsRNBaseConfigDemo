import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert, FlatList, Image, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, RefreshControl,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { databaseIssue, openDatabase, type User } from '../../database';
import type { ServiceProps } from '../../ui';
import { useServiceText } from '../../localization';

type Form = { id?: number; name: string; age: string };

const help = '点击记录编辑姓名与年龄，左滑删除。所有操作立即保存，重启后仍可读取。';

export function DatabaseUsersDemo({ id, coreDataIcon }: ServiceProps) {
  const { colors, t, dark } = useEnvironment();
  const kind = id === 'FMDBDemoVC' ? 'fmdb' : id === 'JobsRealmDemoVC' ? 'realm' : 'coredata';
  const isCoreData = kind === 'coredata';
  const [rows, setRows] = useState<User[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [openRow, setOpenRow] = useState<number>();
  const [issue, setError] = useState<ReturnType<typeof databaseIssue>>();
  const serviceText = useServiceText();
  const error = issue?.(serviceText);
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const mounted = useRef(false);
  const pending = useRef(false);
  const translate = useRef(serviceText);

  useEffect(() => {
    translate.current = serviceText;
  }, [serviceText]);

  const perform = useCallback(async (mutation?: (db: SQLiteDatabase) => Promise<unknown>) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      const db = await openDatabase(kind);
      if (mutation) await mutation(db);
      const selected = await db.getAllAsync<User>(kind === 'coredata'
        ? 'SELECT id, name, age FROM users ORDER BY name ASC, age ASC, id ASC'
        : 'SELECT id, name, age FROM users ORDER BY id DESC');
      if (mounted.current) {
        setRows(selected);
        setReady(true);
        setError(undefined);
      }
    } catch (failure) {
      if (mounted.current) {
        const message = databaseIssue(failure);
        if (mutation) {
          Alert.alert(translate.current('数据库操作失败'), message(translate.current), [{ text: translate.current('确定') }]);
        } else {
          setError(() => message);
          setReady(false);
        }
      }
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  }, [kind]);

  useEffect(() => {
    mounted.current = true;
    void perform();
    return () => {
      mounted.current = false;
    };
  }, [perform]);

  const validAge = form?.age.trim() ?? '';
  const age = Number(validAge);
  const canSave = !!form?.name.trim() && /^[+-]?\d+$/.test(validAge) && Number.isInteger(age) && age >= 0 && age <= 150;

  function save() {
    if (!form || !canSave || pending.current) return;
    const { id: userID, name } = form;
    setForm(null);
    void perform(db => userID === undefined
      ? db.runAsync('INSERT INTO users (name, age) VALUES (?, ?)', name.trim(), age)
      : db.runAsync('UPDATE users SET name = ?, age = ? WHERE id = ?', name.trim(), age, userID));
  }

  function deleteUser(userID: number) {
    setOpenRow(undefined);
    void perform(db => db.runAsync('DELETE FROM users WHERE id = ?', userID));
  }

  function clearDatabase() {
    Alert.alert(t('清空数据库'), t('确定删除本 Demo 的全部用户？此操作无法撤销。'), [
      { text: t('取消'), style: 'cancel' },
      { text: t('清空数据库'), style: 'destructive', onPress: () => void perform(db => db.runAsync('DELETE FROM users')) },
    ]);
  }

  const add = () => setForm({ name: '', age: '18' });
  const count = t('记录数量：%@').replace('%@', String(rows.length));
  const controlID = isCoreData ? 'jobs.coredata' : 'jobs.database.users';
  const create = <DatabaseButton kind="add" title={t('添加用户')} testID={controlID + '.add'} disabled={busy || !ready} onPress={add} />;
  const query = isCoreData
    ? <DatabaseButton kind="query" title={t('重新加载')} testID={controlID + '.reload'} disabled={busy} onPress={() => void perform()} />
    : <DatabaseButton kind="query" title={t('查询全部')} testID={controlID + '.query'} disabled={busy} onPress={() => void perform()} />;

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <View style={styles.info}>
        <Text style={[styles.help, { color: colors.muted }]} testID={controlID + '.info'}>
          {!isCoreData && error ? t('数据库操作失败') + '\n' + error : t(help)}
        </Text>
        {isCoreData ? (
          <ScrollView style={[styles.storage, { backgroundColor: colors.groupedCard }]} testID="jobs.coredata.storageInfo">
            <Text selectable style={{ color: colors.text, fontSize: 13 }}>{'SQLite · MySQL · WCDB\n\n' + t('CoreData存储说明')}</Text>
          </ScrollView>
        ) : (
          <>
            <View style={styles.actions}>{create}{query}</View>
            <Text style={[styles.count, { color: colors.muted }]} testID={controlID + '.count'}>{count}</Text>
          </>
        )}
      </View>
      <FlatList
        testID={controlID + '.list'}
        data={rows}
        style={styles.page}
        contentContainerStyle={styles.listContent}
        keyExtractor={user => String(user.id)}
        refreshControl={(
          <RefreshControl refreshing={busy} onRefresh={() => void perform()} tintColor={colors.accent}
            colors={[colors.accent]} progressBackgroundColor={colors.surface} />
        )}
        onScrollBeginDrag={() => setOpenRow(undefined)}
        ListHeaderComponent={isCoreData ? <Text style={[styles.tableHeader, { color: colors.muted }]}>{count}</Text> : undefined}
        ListEmptyComponent={busy ? undefined : (
          <Pressable
            accessibilityRole="button"
            testID={controlID + '.empty'}
            accessibilityLabel={isCoreData ? t(error ? '重试数据库加载' : '添加用户') : undefined}
            onPress={isCoreData && !error ? add : () => void perform()}
            style={styles.empty}
          >
            {isCoreData && coreDataIcon
              ? <Image source={coreDataIcon} style={[styles.coreDataIcon, { tintColor: colors.text }]} resizeMode="contain" />
              : <Icon name="file-tray-outline" size={28} color={colors.accent} />}
            <Text style={[styles.emptyTitle, { color: isCoreData ? colors.text : colors.accent }]}>
              {t(isCoreData ? error ? '数据库操作失败' : '尚无用户记录' : '暂无数据')}
            </Text>
            <Text style={{ color: colors.text, fontSize: 13, textAlign: 'center' }}>
              {error ?? t(isCoreData ? '输入姓名和年龄，添加第一位用户' : '下拉刷新或点我试试')}
            </Text>
          </Pressable>
        )}
        renderItem={({ item, index }) => (
          <UserRow
            item={item}
            testID={controlID + (isCoreData ? '.user.' : '.record.') + index}
            open={openRow === item.id}
            onOpen={opened => setOpenRow(opened ? item.id : undefined)}
            onPress={() => { setOpenRow(undefined); setForm({ ...item, age: String(item.age) }); }}
            onDelete={() => deleteUser(item.id)}
          />
        )}
      />
      {isCoreData && (
        <View style={styles.bottomActions}>
          {create}
          {query}
          <DatabaseButton kind="clear" title={t('清空数据库')} testID={controlID + '.clear'} disabled={busy || !ready || !rows.length} onPress={clearDatabase} />
        </View>
      )}
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={form !== null} transparent animationType="fade" onRequestClose={() => setForm(null)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modal, { backgroundColor: colors.overlay }]}
        >
          <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: colors.surface }]}>
            <Text style={[styles.dialogTitle, { color: colors.text }]}>{t(form?.id === undefined ? '添加用户' : '编辑用户')}</Text>
            <Text style={[styles.dialogSubtitle, { color: colors.text }]}>{t('年龄须为 0～150 的整数。')}</Text>
            <View style={styles.inputs}>
              <TextInput
                autoFocus
                textContentType="name"
                accessibilityLabel={t('姓名')}
                placeholder={t('姓名')}
                keyboardAppearance={dark ? 'dark' : 'light'}
                selectionColor={colors.accent}
                placeholderTextColor={colors.muted}
                style={[styles.input, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
                value={form?.name ?? ''}
                onChangeText={name => setForm(previous => previous && { ...previous, name })}
              />
              <TextInput
                accessibilityLabel={t('年龄')}
                placeholder={t('年龄')}
                keyboardAppearance={dark ? 'dark' : 'light'}
                selectionColor={colors.accent}
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                style={[styles.input, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
                value={form?.age ?? ''}
                onChangeText={age => setForm(previous => previous && { ...previous, age })}
              />
            </View>
            <View style={[styles.dialogActions, { borderColor: colors.border }]}>
              <Pressable accessibilityRole="button" onPress={() => setForm(null)} style={[styles.dialogAction, { borderRightWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}>
                <Text style={[styles.dialogActionTitle, { color: colors.accent }]}>{t('取消')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={save} disabled={!canSave || busy} style={styles.dialogAction}>
                <Text style={[styles.dialogActionTitle, { color: canSave && !busy ? colors.accent : colors.muted, fontWeight: '600' }]}>
                  {t(form?.id === undefined ? '添加用户' : '保存修改')}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function DatabaseButton({ kind, title, testID, disabled, onPress }: {
  kind: 'add' | 'query' | 'clear';
  title: string;
  testID: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { colors } = useEnvironment();
  const filled = kind !== 'clear' && !disabled;
  const backdrop = disabled ? colors.surface : kind === 'add' ? colors.success
    : kind === 'query' ? colors.databaseAction : colors.groupedCard;
  const foreground = disabled ? colors.muted : filled ? colors.accentText : colors.danger;
  const gradient = filled ? `linear-gradient(104deg, ${backdrop}, ${colors.accent})` : undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      testID={testID}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: backdrop, backgroundImage: gradient, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      {kind !== 'clear' && <Icon name={kind === 'add' ? 'person-add-outline' : 'search-outline'} size={19} color={foreground} />}
      <Text style={{ color: foreground, fontSize: 17, textAlign: 'center', flexShrink: 1 }}>{title}</Text>
    </Pressable>
  );
}

function UserRow({ item, testID, open, onOpen, onPress, onDelete }: {
  item: User;
  testID: string;
  open: boolean;
  onOpen: (opened: boolean) => void;
  onPress: () => void;
  onDelete: () => void;
}) {
  const { colors, t } = useEnvironment();
  const gesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, touch) => Math.abs(touch.dx) > 12 && Math.abs(touch.dx) > 1.4 * Math.abs(touch.dy),
    onPanResponderRelease: (_, touch) => {
      if (touch.dx < -30) onOpen(true);
      if (touch.dx > 30) onOpen(false);
    },
  }), [onOpen]);

  return (
    <View style={[styles.row, { backgroundColor: colors.groupedCard, borderColor: colors.border }]} {...gesture.panHandlers}>
      <Pressable
        accessibilityRole="button"
        accessibilityActions={[{ name: 'delete', label: t('删除') }]}
        onAccessibilityAction={({ nativeEvent }) => { if (nativeEvent.actionName === 'delete') onDelete(); }}
        onPress={onPress}
        testID={testID}
        style={styles.record}
      >
        <View style={styles.recordText}>
          <Text style={{ color: colors.text, fontSize: 17 }}>{item.name}</Text>
          <Text style={{ color: colors.muted, fontSize: 15 }}>{t('年龄') + ': ' + item.age}</Text>
        </View>
        {!open && <Icon name="chevron-forward" size={15} color={colors.muted} />}
      </Pressable>
      {open && (
        <Pressable accessibilityRole="button" onPress={onDelete} style={[styles.delete, { backgroundColor: colors.danger }]}>
          <Text style={{ color: colors.accentText, fontSize: 16 }}>{t('删除')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  info: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  help: { fontSize: 15 },
  count: { fontSize: 13, marginTop: 8 },
  listContent: { flexGrow: 1 },
  tableHeader: { paddingHorizontal: 20, paddingVertical: 8, fontSize: 13 },
  storage: { height: 124, padding: 10, borderRadius: 10, marginTop: 8 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  bottomActions: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 4 },
  button: { flexGrow: 1, flexBasis: 0, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 8, flexDirection: 'row', gap: 6 },
  empty: { flex: 1, gap: 4, alignItems: 'center', justifyContent: 'center', padding: 18 },
  emptyTitle: { fontSize: 17 },
  coreDataIcon: { width: 28, height: 28 },
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  record: { flex: 1, minHeight: 60, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  recordText: { flex: 1, gap: 2 },
  delete: { paddingHorizontal: 16, justifyContent: 'center' },
  modal: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  dialog: { width: '100%', maxWidth: 270, borderRadius: 14, overflow: 'hidden' },
  dialogTitle: { marginTop: 18, paddingHorizontal: 16, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  dialogSubtitle: { marginTop: 3, paddingHorizontal: 16, fontSize: 13, textAlign: 'center' },
  inputs: { paddingHorizontal: 16, paddingVertical: 14 },
  input: { minHeight: 34, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 6, fontSize: 14 },
  dialogActions: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  dialogAction: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  dialogActionTitle: { fontSize: 17, textAlign: 'center' },
});
