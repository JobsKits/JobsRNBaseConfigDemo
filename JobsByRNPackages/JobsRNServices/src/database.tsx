import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

type DatabaseKind = 'coredata' | 'fmdb' | 'realm' | 'wcdb' | 'objectbox';
export type User = { id: number; name: string; age: number };
// 保留可检索的 SQLite 诊断码，提示正文由当前语言在显示时解析。
export function databaseIssue(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const code = message.match(/\bSQLITE_[A-Z_]+\b/)?.[0];
  return (t: (key: string) => string) =>
    t('数据库暂不可用，请重试。') + (code ? ' · ' + code : '');
}

const connections = new Map<DatabaseKind, Promise<SQLiteDatabase>>();

export function openDatabase(kind: DatabaseKind): Promise<SQLiteDatabase> {
  const existing = connections.get(kind);
  if (existing) return existing;

  const ready = openDatabaseAsync(`jobs-${kind}.db`).then(async database => {
    try {
      await database.execAsync(
        'PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, age INTEGER NOT NULL CHECK(age BETWEEN 0 AND 150));',
      );
      if (kind === 'objectbox') {
        await prepareObjectBoxSchema(database);
      }
      if (kind === 'wcdb') {
        await prepareWCDBSchema(database);
      }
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

async function prepareObjectBoxSchema(database: SQLiteDatabase) {
  const version = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (version?.user_version) return;

  // Match Swift's Int32 age field while retaining existing rows and allocated IDs.
  await database.withExclusiveTransactionAsync(async transaction => {
    const current = await transaction.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if (current?.user_version) return;

    await transaction.execAsync(`
      ALTER TABLE users RENAME TO objectbox_users_legacy;
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER NOT NULL CHECK(age BETWEEN -2147483648 AND 2147483647)
      );
      INSERT INTO users (id, name, age) SELECT id, name, age FROM objectbox_users_legacy;
      INSERT INTO sqlite_sequence (name, seq)
        SELECT 'users', seq FROM sqlite_sequence
        WHERE name = 'objectbox_users_legacy' AND NOT EXISTS (
          SELECT 1 FROM sqlite_sequence WHERE name = 'users'
        );
      UPDATE sqlite_sequence
        SET seq = max(seq, coalesce((SELECT seq FROM sqlite_sequence WHERE name = 'objectbox_users_legacy'), 0))
        WHERE name = 'users';
      DROP TABLE objectbox_users_legacy;
      PRAGMA user_version = 1;
    `);
  });
}

async function prepareWCDBSchema(database: SQLiteDatabase) {
  const columns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(users)');
  if (columns.some(column => column.name === 'created_at')) return;

  await database.withExclusiveTransactionAsync(async transaction => {
    const current = await transaction.getAllAsync<{ name: string }>('PRAGMA table_info(users)');
    if (current.some(column => column.name === 'created_at')) return;
    await transaction.execAsync(`
      ALTER TABLE users ADD COLUMN created_at TEXT;
      UPDATE users SET created_at = name
        WHERE length(name) = 24 AND strftime('%Y-%m-%dT%H:%M:%fZ', name) = name;
    `);
  });
}
