import { useServiceText, type ServiceText } from '../../localization';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Actions, Caption, Console, Field, Note, ServiceAction, ServiceScreen, errorText, type ServiceProps,
} from '../../ui';

const randomModes = [
  ['JobsBaseRandomNoContainBorderValue(20)', 0, 20, false],
  ['JobsBaseRandomContainBorderValue(30)', 0, 30, true],
  ['JobsBaseRandomOffsetValueWithNoContainBorderValue(4, 9)', 4, 9, false],
  ['JobsBaseRandomOffsetValueWithContainBorderValue(4, 9)', 4, 9, true],
  ['JobsRandomNumber(2, 9)', 2, 9, true],
  ['JobsRandomXY(3, 7)', 3, 7, true],
  ['JobsRandom0_100()', 0, 100, false],
  ['JobsRandom0__100()', 0, 100, true],
  ['JobsRandom100_200()', 100, 200, false],
  ['JobsRandom100__200()', 100, 200, true],
] as const;

function randomValues() {
  return randomModes.map(([, min, max, closed]) => min + Math.floor(Math.random() * (max - min + Number(closed))));
}

export function RandomDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [values, setValues] = useState(randomValues);

  return (
    <ServiceScreen colors={colors}>
      <Actions><ServiceAction colors={colors} title={t('重新生成随机数')} onPress={() => setValues(randomValues())} /></Actions>
      {randomModes.map(([label, min, max, closed], index) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityHint={t('点按重新生成该随机数')}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => setValues(current => current.map((value, item) =>
            item === index ? min + Math.floor(Math.random() * (max - min + Number(closed))) : value))}
        >
          <View style={styles.label}>
            <Caption colors={colors}>{label}</Caption>
            <Note colors={colors}>{min} ≤ n {closed ? '≤' : '<'} {max}</Note>
          </View>
          <Caption colors={colors}>{values[index]}</Caption>
        </Pressable>
      ))}
    </ServiceScreen>
  );
}

const checksumWeights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];

function identityChecksum(body: string): string {
  const total = checksumWeights.reduce((sum, weight, index) => sum + Number(body.charAt(index)) * weight, 0);
  return '10X98765432'.charAt(total % 11);
}

export function validateChineseID(input: string): string {
  let id = input.trim().toUpperCase();
  if (/^\d{15}$/.test(id)) {
    const body = id.slice(0, 6) + '19' + id.slice(6);
    id = body + identityChecksum(body);
  }
  if (!/^\d{17}[\dX]$/.test(id)) throw new Error('请输入 15 位或 18 位身份证号码');
  const birthDigits = id.slice(6, 14);
  const date = new Date(`${birthDigits.slice(0, 4)}-${birthDigits.slice(4, 6)}-${birthDigits.slice(6, 8)}T00:00:00Z`);
  if (Number.isNaN(+date) || date.getUTCFullYear() < 1900 || date > new Date()
    || date.toISOString().slice(0, 10).replace(/-/g, '') !== birthDigits) {
    throw new Error('出生日期无效');
  }
  if (id.slice(14, 17) === '000') throw new Error('顺序码不能为 000');
  if (id.slice(-1) !== identityChecksum(id.slice(0, 17))) throw new Error('末位校验码不匹配');
  return id;
}

export function IdentityDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  function validate() {
    try {
      setOutput(t('校验成功\n标准化结果：%@', validateChineseID(input)));
    } catch (error) {
      setOutput(t('校验失败：%@', t(errorText(error))));
    }
  }

  return (
    <ServiceScreen colors={colors}>
      <Field
        colors={colors} label={t('身份证号码')} placeholder={t('请输入身份证号码')} value={input}
        onChangeText={setInput} autoCorrect={false} autoCapitalize="characters" maxLength={22}
      />
      <Actions>
        <ServiceAction colors={colors} title={t('自动填入示例')} variant="secondary" onPress={() => {
          const body = '11010120000101001';
          setInput(body + identityChecksum(body));
          setOutput('');
        }} />
        <ServiceAction colors={colors} title={t('开始校验')} onPress={validate} />
      </Actions>
      <Console colors={colors} label={t('校验结果')} value={output} />
    </ServiceScreen>
  );
}

type UserInput = Record<string, unknown>;
const dirty = {
  id: '42', name: 777, vip: 'true', score: '3.14', createdAt: '2024-08-20 10:00:00',
  homepage: '', avatarURL: 'https://a.b/c.png',
};
const clean = {
  id: 42, name: 'Jobs', vip: true, score: 3.14, createdAt: 1724148000,
  homepage: 'https://example.com', avatarURL: null,
};

function coerceUser(input: unknown, t: ServiceText) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('根节点必须是 JSON 对象');
  const raw = input as UserInput;
  const reports: string[] = [];
  function numberValue(key: string, integer: boolean) {
    const value = raw[key];
    if (typeof value === 'number' && (integer ? Number.isSafeInteger(value) : Number.isFinite(value))) return value;
    if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))
      && (!integer || Number.isSafeInteger(Number(value)))) {
      reports.push(t('%@：字符串转数字', key));
      return Number(value);
    }
    reports.push(t('%@：默认值 0', key));
    return 0;
  }
  function stringValue() {
    if (typeof raw.name === 'string') return raw.name;
    if (typeof raw.name === 'number' || typeof raw.name === 'boolean') {
      reports.push(t('name：转为字符串'));
      return String(raw.name);
    }
    reports.push(t('name：默认空字符串'));
    return '';
  }
  function boolValue() {
    if (typeof raw.vip === 'boolean') return raw.vip;
    const value = String(raw.vip).trim().toLowerCase();
    if (['true', 'false', '0', '1'].includes(value)) {
      reports.push(t('vip：转为布尔值'));
      return value === 'true' || value === '1';
    }
    reports.push(t('vip：默认 false'));
    return false;
  }
  function dateValue() {
    const date = typeof raw.createdAt === 'number'
      ? new Date(raw.createdAt * 1000)
      : typeof raw.createdAt === 'string' ? new Date(raw.createdAt.replace(' ', 'T')) : new Date(NaN);
    if (Number.isNaN(+date)) {
      reports.push(t('createdAt：默认 Unix 纪元'));
      return new Date(0).toISOString();
    }
    if (typeof raw.createdAt === 'string') reports.push(t('createdAt：字符串转日期'));
    return date.toISOString();
  }
  function urlValue(key: string, required: boolean) {
    const value = raw[key];
    if (typeof value === 'string' && /^https?:\/\/[^/\s]+(?:[/?#].*)?$/i.test(value)) return value;
    if (required) reports.push(t('%@：默认 URL', key));
    else if (value != null) reports.push(t('%@：无效 URL 转为 null', key));
    return required ? 'about:blank' : null;
  }

  const user = {
    id: numberValue('id', true), name: stringValue(), vip: boolValue(), score: numberValue('score', false),
    createdAt: dateValue(), homepage: urlValue('homepage', true), avatarURL: urlValue('avatarURL', false),
  };
  return JSON.stringify(user, null, 2) + (reports.length ? '\n\n' + t('转换记录') + '\n' + reports.join('\n') : '');
}

export function DecodeDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [input, setInput] = useState(() => JSON.stringify(dirty, null, 2));
  const [output, setOutput] = useState('');

  function decode(sample: string) {
    try {
      setOutput(coerceUser(JSON.parse(sample), t));
    } catch (error) {
      setOutput(t('解析失败：%@', t(errorText(error))));
    }
  }
  function useSample(value: UserInput) {
    const sample = JSON.stringify(value, null, 2);
    setInput(sample);
    decode(sample);
  }

  return (
    <ServiceScreen colors={colors}>
      <Field colors={colors} label={t('输入 JSON')} value={input} onChangeText={setInput} autoCapitalize="none" autoCorrect={false} multiline />
      <Actions>
        <ServiceAction colors={colors} title={t('解码：脏数据')} onPress={() => useSample(dirty)} />
        <ServiceAction colors={colors} title={t('解码：规范数据')} variant="success" onPress={() => useSample(clean)} />
        <ServiceAction colors={colors} title={t('解码当前输入')} variant="secondary" onPress={() => decode(input)} />
      </Actions>
      <Console colors={colors} label={t('解析结果')} value={output} />
    </ServiceScreen>
  );
}

const snowflakeEpoch = 1662278876498;
const sampleCount = 1_000_000;
const batchCount = 8_000;

export function SnowflakeDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const nextBatch = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = useRef(false);
  const generator = useRef({ previous: 0, sequence: 0 });

  useEffect(() => () => clearTimeout(nextBatch.current), []);

  function generate() {
    if (active.current) return;
    active.current = true;
    const started = Date.now();
    let processed = 0;
    let failures = 0;
    let lastID = 0n;
    setRunning(true);
    setOutput(t('开始：%@\n正在生成 %@ 个 ID…', new Date(started).toISOString(), sampleCount));

    function batch() {
      const state = generator.current;
      const end = Math.min(sampleCount, processed + batchCount);
      for (; processed < end; processed++) {
        const now = Date.now();
        if (now < state.previous || (now === state.previous && state.sequence >= 4095)) {
          failures++;
          continue;
        }
        state.sequence = now === state.previous ? state.sequence + 1 : 0;
        state.previous = now;
        lastID = BigInt(now - snowflakeEpoch) << 22n | 4n << 17n | 30n << 12n | BigInt(state.sequence);
      }

      if (processed < sampleCount) {
        nextBatch.current = setTimeout(batch, 0);
      } else {
        const finished = Date.now();
        setOutput(
          t('开始：%@\n结束：%@\n耗时：%@ s\n总数：%@\n失败：%@\n最后一个 ID：%@',
            new Date(started).toISOString(), new Date(finished).toISOString(),
            ((finished - started) / 1000).toFixed(3), sampleCount, failures, lastID),
        );
        setRunning(false);
        active.current = false;
      }
    }
    nextBatch.current = setTimeout(batch, 0);
  }

  return (
    <ServiceScreen colors={colors}>
      <Console colors={colors} label={t('生成结果')} value={output || t('未开始')} />
      <Actions><ServiceAction colors={colors} title={t(running ? '生成中…' : '开始生成')} onPress={generate} disabled={running} /></Actions>
    </ServiceScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderRadius: 10, padding: 12, gap: 10, minHeight: 56,
  },
  label: { flex: 1, gap: 3 },
});
