import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Modal, PanResponder, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import {
  Actions, Caption, Console, Field, Note, ServiceAction, ServiceScreen, errorText, type DemoColors, type ServiceProps,
} from './ui';

type DatabaseKind = 'coredata' | 'fmdb' | 'realm' | 'wcdb' | 'objectbox';
type User = { id: number; name: string; age: number };
type Editor = { id?: number; name: string; age: string };
const connections = new Map<DatabaseKind, Promise<SQLiteDatabase>>();

function openDatabase(kind: DatabaseKind): Promise<SQLiteDatabase> {
  const existing = connections.get(kind);
  if (existing) return existing;

  const ready = openDatabaseAsync(`jobs-${kind}.db`).then(async database => {
    try {
      await database.execAsync(
        'PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, age INTEGER NOT NULL CHECK(age BETWEEN 0 AND 150));',
      );
      return database;
    } catch (error) {
      await database.closeAsync().catch(() => undefined);
      throw error;
    }
  }).catch(error => {
    connections.delete(kind);
    throw error;
  });

  connections.set(kind, ready);
  return ready;
}

function databaseKind(id: string, title: string): DatabaseKind {
  const name = `${id} ${title}`.toLowerCase();
  if (name.includes('wcdb')) return 'wcdb';
  if (name.includes('realm')) return 'realm';
  if (name.includes('fmdb')) return 'fmdb';
  if (name.includes('objectbox')) return 'objectbox';
  return 'coredata';
}

function RecordRow({ user, colors, onEdit, onDelete }: {
  user: User; colors: DemoColors; onEdit: () => void; onDelete: () => void;
}) {
  const [showsDelete, toggleDelete] = useState(false);
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, state) =>
      Math.abs(state.dx) > 12 && Math.abs(state.dx) > Math.abs(state.dy) * 1.4,
    onPanResponderRelease: (_event, state) => {
      if (state.dx < -30) toggleDelete(true);
      if (state.dx > 30) toggleDelete(false);
    },
  }), []);

  return (
    <View {...swipe.panHandlers} style={[styles.record, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="点按编辑，左滑或使用删除操作"
        accessibilityActions={[{ name: 'delete', label: '删除记录' }]}
        onAccessibilityAction={event => {
          if (event.nativeEvent.actionName === 'delete') onDelete();
        }}
        onLongPress={() => toggleDelete(current => !current)}
        onPress={onEdit}
        style={styles.recordContent}
      >
        <Caption colors={colors}>{user.name}</Caption>
        <Note colors={colors}>年龄 {user.age} · #{user.id}</Note>
      </Pressable>
      {showsDelete ? (
        <Pressable accessibilityRole="button" onPress={onDelete} style={styles.delete}>
          <Text style={{ color: colors.danger, fontWeight: '600' }}>删除</Text>
        </Pressable>
      ) : <Text accessible={false} style={{ color: colors.muted, paddingRight: 12 }}>›</Text>}
    </View>
  );
}

export function DatabaseDemo({ colors, title, id }: ServiceProps) {
  const kind = databaseKind(id, title);
  const consoleMode = kind === 'wcdb';
  const [rows, setRows] = useState<User[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [path, setPath] = useState('');
  const [consoleText, setConsoleText] = useState('等待数据库操作');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const mounted = useRef(true);

  const perform = useCallback(async (
    mutation?: (database: SQLiteDatabase) => Promise<unknown>,
    message?: string,
  ) => {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);

    try {
      const database = await openDatabase(kind);
      if (mutation) await mutation(database);
      const result = await database.getAllAsync<User>(consoleMode
        ? 'SELECT id, name, age FROM users ORDER BY id DESC LIMIT 20'
        : 'SELECT id, name, age FROM users ORDER BY id DESC');
      if (!mounted.current) return;
      setPath(database.databasePath);
      setRows(result);
      setError('');
      if (message) setStatus(message);
      if (consoleMode && message) {
        const contents = result.map(row => `#${row.id}  ${row.name}`).join('\n');
        setConsoleText(`${message} · ${result.length} 条\n${contents || '暂无记录'}`);
      }
    } catch (failure) {
      if (!mounted.current) return;
      setError(`数据库操作失败：${errorText(failure)}`);
    } finally {
      operation.current = false;
      if (mounted.current) setBusy(false);
    }
  }, [kind, consoleMode]);

  useEffect(() => {
    mounted.current = true;
    void perform();
    return () => { mounted.current = false; };
  }, [perform]);

  const age = Number(editor?.age);
  const editorValid = Boolean(editor?.name.trim())
    && /^\d{1,3}$/.test(editor?.age ?? '')
    && age >= 0
    && age <= 150;

  function saveEditor() {
    if (!editor || !editorValid || operation.current) return;
    const { id: userID, name } = editor;
    void perform(
      database => userID === undefined
        ? database.runAsync('INSERT INTO users (name, age) VALUES (?, ?)', name.trim(), age)
        : database.runAsync('UPDATE users SET name = ?, age = ? WHERE id = ?', name.trim(), age, userID),
      userID === undefined ? '已添加用户' : '已保存修改',
    );
    setEditor(null);
  }

  function deleteUser(user: User) {
    Alert.alert('删除用户', `删除「${user.name}」？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除', style: 'destructive',
        onPress: () => void perform(
          database => database.runAsync('DELETE FROM users WHERE id = ?', user.id),
          '已删除用户',
        ),
      },
    ]);
  }

  function clear() {
    Alert.alert('清空数据库', '此示例的全部记录将被删除。', [
      { text: '取消', style: 'cancel' },
      {
        text: '清空', style: 'destructive',
        onPress: () => void perform(database => database.runAsync('DELETE FROM users'), '已清空数据库'),
      },
    ]);
  }

  async function copyPath() {
    try {
      await Clipboard.setStringAsync(path);
      setStatus('数据库路径已复制');
    } catch (failure) {
      setStatus(`复制失败：${errorText(failure)}`);
    }
  }

  return (
    <ServiceScreen
      colors={colors}
      refreshControl={<RefreshControl refreshing={busy} onRefresh={() => void perform()} tintColor={colors.accent} />}
    >
      {consoleMode ? (
        <Pressable onPress={() => void copyPath()} disabled={!path} accessibilityRole="button" accessibilityLabel="复制数据库路径">
          <Note colors={colors}>数据库路径：{path || '正在打开数据库…'}</Note>
        </Pressable>
      ) : (
        <Note colors={colors}>点击记录编辑姓名与年龄，左滑删除。所有操作立即保存，重启后仍可读取。</Note>
      )}
      <Actions>
        <ServiceAction
          colors={colors}
          title={consoleMode ? '插入一行' : '添加用户'}
          onPress={() => {
            if (!consoleMode) {
              setEditor({ name: '', age: '18' });
              return;
            }
            void perform(
              database => database.runAsync('INSERT INTO users (name, age) VALUES (?, ?)', new Date().toISOString(), 0),
              '插入成功',
            );
          }}
          disabled={busy || !path}
        />
        <ServiceAction
          colors={colors}
          title={consoleMode ? '查询最近20条数据' : kind === 'coredata' ? '重新加载' : '查询全部'}
          variant="secondary"
          onPress={() => void perform(undefined, '查询成功')}
          disabled={busy}
        />
      </Actions>
      {(kind === 'coredata' || kind === 'wcdb' || kind === 'objectbox') && (
        <Actions>
          <ServiceAction colors={colors} title="清空数据库" variant="danger" onPress={clear} disabled={busy || !rows.length} />
        </Actions>
      )}
      {error ? <Note colors={colors}>{error}</Note> : null}
      {status ? <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>{status}</Text> : null}
      {consoleMode ? (
        <Console colors={colors} value={consoleText} label="数据库控制台" />
      ) : (
        <>
          <Note colors={colors}>记录数量：{rows.length}</Note>
          {rows.length ? rows.map(user => (
            <RecordRow
              key={user.id}
              user={user}
              colors={colors}
              onEdit={() => setEditor({ ...user, age: String(user.age) })}
              onDelete={() => deleteUser(user)}
            />
          )) : (
            <Pressable
              accessibilityRole="button"
              style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => void perform()}
            >
              <Caption colors={colors}>尚无用户记录</Caption>
              <Note colors={colors}>下拉刷新或点我试试</Note>
            </Pressable>
          )}
        </>
      )}
      <Modal animationType="fade" transparent visible={editor !== null} onRequestClose={() => setEditor(null)}>
        {editor && (
          <View style={styles.modalBackdrop}>
            <View style={[styles.editor, { backgroundColor: colors.surface }]}>
              <Caption colors={colors}>{editor.id === undefined ? '添加用户' : '编辑用户'}</Caption>
              <Note colors={colors}>年龄须为 0～150 的整数。</Note>
              <Field colors={colors} label="姓名" value={editor.name} onChangeText={name => setEditor({ ...editor, name })} />
              <Field colors={colors} label="年龄" value={editor.age} onChangeText={value => setEditor({ ...editor, age: value })} keyboardType="number-pad" />
              <Actions>
                <ServiceAction colors={colors} title="取消" variant="secondary" onPress={() => setEditor(null)} />
                <ServiceAction
                  colors={colors}
                  title={editor.id === undefined ? '添加用户' : '保存修改'}
                  onPress={saveEditor}
                  disabled={!editorValid || busy}
                />
              </Actions>
            </View>
          </View>
        )}
      </Modal>
    </ServiceScreen>
  );
}

const styles = StyleSheet.create({
  record: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 9 },
  recordContent: { flex: 1, padding: 12, minHeight: 56, gap: 3 },
  delete: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  empty: { padding: 18, minHeight: 74, gap: 5, alignItems: 'center', borderWidth: 1, borderRadius: 9 },
  modalBackdrop: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center', padding: 22 },
  editor: { width: '100%', maxWidth: 460, borderRadius: 14, padding: 16, gap: 12 },
});
