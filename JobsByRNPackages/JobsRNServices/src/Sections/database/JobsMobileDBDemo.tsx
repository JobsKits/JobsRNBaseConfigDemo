import { useEnvironment } from '@jobs-rn/shell';
import { requireNativeModule } from 'expo';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ServiceScreen } from '../../ui';
import translations from './mobile-db-translations.json';

type Account = 'A' | 'B';
const actions = ['seed', 'send', 'reopen', 'ack', 'rollback', 'bench', 'reset'] as const;
type Action = typeof actions[number] | 'page' | 'status';
type Result = {
  ok: true;
  verified: boolean;
  version: string;
  engine: string;
  count: number;
  pending: number;
  sent: number;
  elapsedMs: number;
  page: number;
  rows: { id: number; body: string; state: 'pending' | 'sent' | 'history' }[];
};
type Database = { run(input: string): Promise<string> };

async function call(account: Account, action: Action, page: number) {
  // Only look up the native extension when its page is opened.
  const db = requireNativeModule<Database>('JobsMobileDBDemo');
  const raw = await db.run(JSON.stringify({ account, action, page }));
  const result: Result | { ok: false; error: string } = JSON.parse(raw);
  if (!result.ok) throw new Error(result.error);
  if (!result.verified || !Array.isArray(result.rows) || !Number.isFinite(result.elapsedMs)) {
    throw new Error('verification');
  }
  return result;
}

export function JobsMobileDBDemo() {
  const { colors, locale, t } = useEnvironment();
  const copy = translations[locale];
  const [account, setAccount] = useState<Account>('A');
  const [data, setData] = useState<Result>();
  const [busy, setBusy] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState(false);
  const mounted = useRef(false);
  const running = useRef(false);

  useEffect(() => {
    mounted.current = true;
    void run('status');
    return () => { mounted.current = false; };
  }, []);

  async function run(action: Action, target = account, page = 0) {
    if (running.current || !mounted.current) return;
    running.current = true;
    setBusy(true);
    setError(false);
    const label = action === 'page' ? copy.status : copy[action];
    setFeedback(label + ' …');
    if (target !== account) {
      setAccount(target);
      setData(undefined);
    }
    try {
      const result = await call(target, action, page);
      if (!mounted.current) return;
      if (action !== 'bench') setData(result);
      setFeedback([label, copy.verified, result.elapsedMs.toFixed(1) + ' ms'].join(' · '));
    } catch (failure) {
      if (!mounted.current) return;
      const reason = failure instanceof Error ? failure.message : String(failure);
      setData(undefined);
      setError(true);
      setFeedback(reason === 'seed_first' ? copy.seed : reason === 'send_first' ? copy.send : reason);
    } finally {
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function perform(action: Action) {
    if (action !== 'reset') return void run(action);
    Alert.alert(copy.account + ' ' + account, copy.confirm, [
      { text: t('取消'), style: 'cancel' },
      { text: copy.reset, style: 'destructive', onPress: () => void run('reset') },
    ]);
  }

  function button(id: string, text: string, press: () => void, disabled = false, primary = false) {
    const blocked = busy || disabled;
    return (
      <Pressable
        key={id}
        testID={'jobs-mobile-db-' + id}
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityState={{ disabled: blocked, selected: id === account }}
        disabled={blocked}
        onPress={press}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: primary ? colors.accent : colors.surface,
            borderColor: primary ? colors.accent : colors.border,
            opacity: blocked ? 0.55 : pressed ? 0.72 : 1,
          },
        ]}
      >
        <Text style={[styles.label, { color: primary ? colors.accentText : id === 'reset' ? colors.danger : colors.text }]}>
          {text}
        </Text>
      </Pressable>
    );
  }

  function disabled(action: Action) {
    if (!data) return true;
    if (action === 'seed') return !!data.count;
    if (action === 'send') return !data.count || !!data.pending || !!data.sent;
    if (action === 'ack') return !data.pending && !data.sent;
    return false;
  }

  const next = !data?.count ? 'seed' : data.pending ? 'ack' : !data.sent ? 'send' : undefined;
  const page = data?.page ?? 0;
  const pages = Math.ceil((data?.count ?? 0) / 50);
  return (
    <ServiceScreen colors={colors}>
      <Text style={{ color: colors.muted }}>
        {data ? [data.version, 'SQLite ' + data.engine, copy.demo].join(' · ') : 'JobsMobileDB'}
      </Text>
      <View style={styles.wrap}>
        {(['A', 'B'] as const).map(id =>
          button(id, copy.account + ' ' + id, () => void run('status', id), false, id === account))}
      </View>
      <View style={styles.wrap}>
        {(['count', 'pending', 'sent'] as const).map(key => (
          <View key={key} style={styles.metric}>
            <Text style={[styles.number, { color: colors.text }]}>{data?.[key] ?? '–'}</Text>
            <Text style={{ color: colors.muted }}>{copy[key]}</Text>
          </View>
        ))}
      </View>
      <View style={styles.wrap}>
        {actions.map(key => button(key, copy[key], () => perform(key), disabled(key), key === next))}
        {error && button('retry', copy.retry, () => void run('status'))}
      </View>
      <Text
        testID="jobs-mobile-db-result"
        accessibilityLiveRegion="polite"
        style={{ color: error ? colors.danger : busy ? colors.muted : colors.success }}
      >
        {feedback}
      </Text>
      <View style={styles.wrap}>
        {button('prev', copy.prev, () => void run('page', account, page - 1), page <= 0)}
        <Text style={{ color: colors.text }}>{pages ? (page + 1) + ' / ' + pages : '–'}</Text>
        {button('next', copy.next, () => void run('page', account, page + 1), page + 1 >= pages)}
      </View>
      {data?.rows.map(row => (
        <View key={row.id} style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text style={[styles.body, { color: colors.text }]}>{row.body}</Text>
          <Text style={{ color: row.state === 'pending' ? colors.accent : colors.muted }}>{copy[row.state]}</Text>
        </View>
      ))}
    </ServiceScreen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginVertical: 6 },
  metric: { flex: 1 },
  number: { fontSize: 26, fontWeight: '600', fontVariant: ['tabular-nums'] },
  button: { flexGrow: 1, flexBasis: '42%', minHeight: 46, padding: 8, alignItems: 'center',
    justifyContent: 'center', borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth },
  body: { flex: 1, fontSize: 16 },
});
