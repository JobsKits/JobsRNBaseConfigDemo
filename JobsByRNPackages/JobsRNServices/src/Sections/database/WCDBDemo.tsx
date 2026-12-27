import { Icon, formatLocale, useEnvironment } from '@jobs-rn/shell';
import * as Clipboard from 'expo-clipboard';
import type { SQLiteDatabase } from 'expo-sqlite';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { databaseIssue, openDatabase } from '../../database';
import { useServiceText } from '../../localization';
import translations from '../../wcdb-translations.json';

type Message = { id: number; content: string; createdAt: string | null };
type TextKey = keyof typeof translations.en;
type Output = { title: TextKey; rows?: Message[]; error?: ReturnType<typeof databaseIssue> };
const queryLimit = 20;

export function WCDBDemo() {
  const { colors, locale, notify, t } = useEnvironment();
  const copy = translations[locale];
  const serviceText = useServiceText();
  const [path, setPath] = useState('');
  const [busy, setBusy] = useState(true);
  const [output, setOutput] = useState<Output>({ title: '等待数据库操作' });
  const mounted = useRef(false);
  const request = useRef(false);
  const consoleRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(formatLocale(locale), { dateStyle: 'short', timeStyle: 'medium' }), [locale]);

  useEffect(() => {
    mounted.current = true;
    openDatabase('wcdb').then(database => {
      if (!mounted.current) return;
      setPath(database.databasePath);
    }).catch(error => {
      if (mounted.current) setOutput({ title: '查询失败', error: databaseIssue(error) });
    }).finally(() => {
      if (mounted.current) setBusy(false);
    });
    return () => { mounted.current = false; };
  }, []);

  async function run(failure: TextKey, operate: (database: SQLiteDatabase) => Promise<Output>) {
    if (request.current) return;
    request.current = true;
    setBusy(true);
    try {
      const database = await openDatabase('wcdb');
      const next = await operate(database);
      if (!mounted.current) return;
      setPath(database.databasePath);
      setOutput(next);
    } catch (error) {
      if (mounted.current) setOutput({ title: failure, error: databaseIssue(error) });
    } finally {
      request.current = false;
      if (mounted.current) {
        setBusy(false);
        consoleRef.current?.scrollTo({ y: 0, animated: false });
      }
    }
  }

  const insert = () => {
    void run('插入失败', async (database) => {
      const content = Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0').toUpperCase();
      const createdAt = new Date().toISOString();
      const { lastInsertRowId } = await database.runAsync(
        'INSERT INTO users (name, age, created_at) VALUES (?, 0, ?)', content, createdAt,
      );
      return { title: '已插入一条记录', rows: [{ id: lastInsertRowId, content, createdAt }] };
    });
  };

  const query = () => {
    void run('查询失败', async (database) => {
      const rows = await database.getAllAsync<Message>(
        'SELECT id, name AS content, created_at AS createdAt FROM users ORDER BY id DESC LIMIT ?', queryLimit,
      );
      return { title: rows.length ? '最近查询结果' : '没有查询到记录', rows: rows.reverse() };
    });
  };

  const clear = () => {
    void run('清空失败', async (database) => {
      await database.runAsync('DELETE FROM users');
      return { title: '数据库已清空' };
    });
  };

  const lines = [copy[output.title]];
  if (output.error) lines.push(output.error(serviceText));
  for (const row of output.rows ?? []) {
    const timestamp = row.createdAt ? Date.parse(row.createdAt) : NaN;
    lines.push(`${row.id} | ${Number.isFinite(timestamp) ? dateFormatter.format(timestamp) : '—'} | ${row.content}`);
  }

  const action = (id: string, label: TextKey, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy }}
      testID={'jobs.database.wcdb.' + id}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: pressed ? colors.border : colors.surface }]}
    >
      <Text style={[styles.buttonText, { color: colors.text }]}>{copy[label]}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !path }}
        testID="jobs.database.wcdb.path"
        disabled={!path}
        onPress={() => { Clipboard.setStringAsync(path).then(() => notify(t('复制成功'))).catch(() => {}); }}
        style={({ pressed }) => [styles.path, pressed && { backgroundColor: colors.surface }]}
      >
        <Text style={[styles.pathText, { color: colors.muted }]}>{copy['数据库路径：%@'].replace('%@', () => path)}</Text>
        <Icon name="copy-outline" size={17} color={colors.muted} />
      </Pressable>
      <View style={styles.actions}>
        <View style={styles.row}>
          {action('insert', '插入一行', insert)}
          {action('query', '查询最近20条数据', query)}
        </View>
        {action('clear', '清空数据库', clear)}
      </View>
      <ScrollView
        ref={consoleRef}
        testID="jobs.database.wcdb.console"
        style={[styles.console, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.consoleContent}
        contentInsetAdjustmentBehavior="never"
      >
        <Text selectable accessibilityLiveRegion="polite" style={[styles.consoleText, { color: colors.text }]}>
          {lines.join('\n')}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 16, gap: 12 },
  path: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pathText: { flex: 1, fontSize: 13 },
  actions: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  button: { flexGrow: 1, flexBasis: 0, minHeight: 44, borderRadius: 8, justifyContent: 'center', padding: 8 },
  buttonText: { textAlign: 'center', fontSize: 17 },
  console: { flex: 1 },
  consoleContent: { paddingHorizontal: 13, paddingVertical: 12 },
  consoleText: { fontSize: 12, fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
});
