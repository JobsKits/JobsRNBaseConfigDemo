import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SQLiteDatabase } from 'expo-sqlite';
import { databaseIssue, openDatabase, type User } from '../../database';
import { useServiceText } from '../../localization';

export function ObjectBoxDemo() {
  const { colors, dark, t, notify } = useEnvironment();
  const safe = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [selectedID, setSelectedID] = useState<number | null>(null);
  const [rows, setRows] = useState<User[]>([]);
  const [busy, setBusy] = useState(true);
  const active = useRef(false);
  const pending = useRef(false);
  const serviceText = useServiceText();
  const feedback = useRef({ t: serviceText, notify });
  const blue = colors.databaseAction;

  useEffect(() => {
    feedback.current = { t: serviceText, notify };
  }, [serviceText, notify]);

  async function perform(failure: string, mutation?: (database: SQLiteDatabase) => Promise<unknown>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      const database = await openDatabase('objectbox');
      if (mutation) {
        await mutation(database);
        if (active.current) clearInput();
      }
      const data = await database.getAllAsync<User>('SELECT id, name, age FROM users ORDER BY id DESC');
      if (active.current) setRows(data);
    } catch (error) {
      if (active.current) {
        feedback.current.notify(`${feedback.current.t(failure)} · ${databaseIssue(error)(feedback.current.t)}`);
      }
    } finally {
      pending.current = false;
      if (active.current) setBusy(false);
    }
  }

  useEffect(() => {
    active.current = true;
    void perform('查询失败');
    return () => {
      active.current = false;
    };
  }, []);

  function clearInput() {
    setName('');
    setAge('');
    setSelectedID(null);
  }

  function selectedPerson() {
    if (selectedID !== null) return selectedID;
    notify(t('请先在列表里选中一条数据'));
    return null;
  }

  function save(id: number | null) {
    const savedName = name.trim();
    const ageText = age.trim();
    const savedAge = Number(ageText);
    if (!savedName) {
      notify(t('姓名不能为空'));
      return;
    }
    if (!/^[+-]?\d+$/.test(ageText) || !Number.isInteger(savedAge) || savedAge < -2147483648 || savedAge > 2147483647) {
      notify(t('年龄不合法'));
      return;
    }
    Keyboard.dismiss();
    if (id === null) {
      void perform('新增失败', database =>
        database.runAsync('INSERT INTO users (name, age) VALUES (?, ?)', savedName, savedAge));
    } else {
      void perform('修改失败', database =>
        database.runAsync('UPDATE users SET name = ?, age = ? WHERE id = ?', savedName, savedAge, id));
    }
  }

  function button(title: string, onPress: () => void, primary = false) {
    return (
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: primary ? blue : colors.surface },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.buttonText, { color: primary ? colors.accentText : colors.text }]}>{t(title)}</Text>
      </Pressable>
    );
  }

  const inputColors = { color: colors.text, backgroundColor: colors.background, borderColor: colors.databaseInputBorder };
  const placeholder = colors.databasePlaceholder;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.page, { backgroundColor: colors.background, paddingBottom: safe.bottom }]}
    >
      <View style={styles.form}>
        <TextInput
          accessibilityLabel={t('输入姓名')}
          placeholder={t('输入姓名')}
          keyboardAppearance={dark ? 'dark' : 'light'}
          selectionColor={colors.accent}
          placeholderTextColor={placeholder}
          value={name}
          editable={!busy}
          onChangeText={setName}
          style={[styles.input, inputColors]}
        />
        <TextInput
          accessibilityLabel={t('输入年龄')}
          placeholder={t('输入年龄')}
          keyboardAppearance={dark ? 'dark' : 'light'}
          selectionColor={colors.accent}
          placeholderTextColor={placeholder}
          keyboardType="number-pad"
          value={age}
          editable={!busy}
          onChangeText={setAge}
          style={[styles.input, inputColors]}
        />
        <View style={[styles.buttonRow, styles.firstButtonRow]}>
          {button('新增', () => save(null), true)}
          {button('修改选中项', () => {
            const id = selectedPerson();
            if (id !== null) save(id);
          })}
        </View>
        <View style={styles.buttonRow}>
          {button('删除选中项', () => {
            const id = selectedPerson();
            if (id === null) return;
            Keyboard.dismiss();
            void perform('删除失败', database => database.runAsync('DELETE FROM users WHERE id = ?', id));
          })}
          {button('查询全部', () => void perform('查询失败'))}
        </View>
        <View style={styles.buttonRow}>
          {button('清空输入', clearInput)}
          <View style={styles.buttonSpacer} />
        </View>
      </View>
      <FlatList
        data={rows}
        style={styles.page}
        contentContainerStyle={rows.length === 0 ? styles.emptyContainer : undefined}
        keyboardShouldPersistTaps="handled"
        keyExtractor={item => String(item.id)}
        ListEmptyComponent={busy ? undefined : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('暂无数据') + ' · ' + t('查询全部')}
            onPress={() => void perform('查询失败')}
            style={styles.empty}
          >
            <Icon name="file-tray-outline" size={27} color={blue} />
            <Text style={[styles.emptyTitle, { color: blue }]}>{t('暂无数据')}</Text>
            <Text style={[styles.emptySubtitle, { color: blue }]}>{t('查询全部')}</Text>
          </Pressable>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: item.id === selectedID }}
            disabled={busy}
            onPress={() => {
              setSelectedID(item.id);
              setName(item.name);
              setAge(String(item.age));
            }}
            style={({ pressed }) => [styles.record, pressed && { backgroundColor: colors.surface }]}
          >
            <View style={styles.recordContent}>
              <Text style={[styles.recordTitle, { color: colors.text }]}>{item.name} - {t('%@岁').replace('%@', String(item.age))}</Text>
              <Text style={[styles.recordSubtitle, { color: colors.muted }]}>id: {item.id}</Text>
            </View>
            {item.id === selectedID && <Icon name="checkmark" color={blue} />}
            <View style={[styles.recordSeparator, { backgroundColor: colors.border }]} />
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  form: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, gap: 12 },
  input: { minHeight: 44, paddingHorizontal: 7, paddingVertical: 7, borderWidth: StyleSheet.hairlineWidth, borderRadius: 5, fontSize: 17 },
  firstButtonRow: { marginTop: 4 },
  buttonRow: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, minHeight: 44, padding: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  buttonText: { fontSize: 17, textAlign: 'center' },
  buttonSpacer: { flex: 1 },
  pressed: { transform: [{ scale: 0.97 }] },
  emptyContainer: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', padding: 12 },
  emptyTitle: { fontSize: 17, marginTop: 5 },
  emptySubtitle: { fontSize: 13 },
  record: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 7 },
  recordContent: { flex: 1, gap: 2 },
  recordTitle: { fontSize: 17 },
  recordSubtitle: { fontSize: 12 },
  recordSeparator: { position: 'absolute', left: 16, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
