import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { Action, Card, DemoPage, Field, Label, Segmented, styles, type ColorsProps } from '../../Controls';

export function WorkerDemo({ colors }: ColorsProps) {
  const [count, setCount] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const latestCount = useRef(0);
  const latestKeyword = useRef('');
  const throttle = useRef(0);
  const scheduled = useRef(new Set<ReturnType<typeof setTimeout>>());

  function add(...entries: string[]) {
    setLog(current => [...entries.reverse(), ...current].slice(0, 40));
  }

  function later(action: () => void, ms: number) {
    const task = setTimeout(() => {
      scheduled.current.delete(task);
      action();
    }, ms);
    scheduled.current.add(task);
  }

  function cancel() {
    scheduled.current.forEach(clearTimeout);
    scheduled.current.clear();
  }

  useEffect(() => () => cancel(), []);
  useEffect(() => {
    if (!keyword || keyword === latestKeyword.current) return;
    const task = setTimeout(() => {
      latestKeyword.current = keyword;
      add(`debounce → ${keyword}`, `distinctUntilChanged → ${keyword}`, `combineLatest → ${latestCount.current}, ${keyword}`);
    }, 450);
    return () => clearTimeout(task);
  }, [keyword]);

  function increment() {
    const next = ++latestCount.current;
    setCount(next);
    const entries = [`ever → count = ${next}`];
    if (next === 1) entries.push(`once → 首次 count = ${next}`);
    if (next > 2) entries.push(`skip(2) → count = ${next}`);
    if (next <= 3) entries.push(`take(3) → count = ${next}`);
    if (Date.now() >= throttle.current + 1000) {
      throttle.current = Date.now();
      entries.push(`interval → 1 秒窗口内接收 count = ${next}`);
    }
    if (latestKeyword.current) entries.push(`combineLatest → ${next}, ${latestKeyword.current}`);
    add(...entries);
  }

  function reset() {
    cancel();
    latestCount.current = 0;
    latestKeyword.current = '';
    throttle.current = 0;
    setCount(0);
    setKeyword('');
    setLog(['演示已重置']);
  }

  return (
    <DemoPage colors={colors}>
      <Label colors={colors} heading>交互演示区</Label>
      <Label colors={colors}>当前状态：count = {count}，keyword = {keyword || '<empty>'}</Label>
      <Field colors={colors} accessibilityLabel="关键词输入" placeholder="请输入搜索词，例如：会员、折扣、年卡" value={keyword} onChangeText={setKeyword} />
      <View style={styles.row}>
        <Action colors={colors} title="计数 +1" onPress={increment} />
        <Action colors={colors} title="连续触发" secondary onPress={() => {
          add('开始执行：连续触发 5 次 count 递增');
          for (let index = 0; index < 5; index += 1) later(increment, 100 * index);
        }} />
        <Action colors={colors} title="回放输入" secondary onPress={() => {
          add('开始执行：回放输入序列 a → ab → abc → abc → abcd → abcd');
          ['a', 'ab', 'abc', 'abc', 'abcd', 'abcd'].forEach((part, index) => later(() => setKeyword(part), 140 * index));
        }} />
        <Action colors={colors} title="重置演示" secondary onPress={reset} />
      </View>
      <Card colors={colors}>
        <Label colors={colors} heading>实时日志</Label>
        <Label colors={colors} muted>{log.join('\n') || '暂无日志。请点击上方按钮或输入文字开始演示。'}</Label>
      </Card>
    </DemoPage>
  );
}

const engineOptions = ['GCD', 'DisplayLink', 'NSTimer'] as const;
type Engine = (typeof engineOptions)[number];
type TimerStatus = '空闲' | '运行' | '手动暂停' | '后台暂停';
export function TimerManagerDemo({ colors }: ColorsProps) {
  const [engine, setEngine] = useState<Engine>('GCD');
  const [usedEngine, setUsedEngine] = useState<Engine>('GCD');
  const [a, setA] = useState<TimerStatus>('空闲');
  const [b, setB] = useState(false);
  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);
  const [one, setOne] = useState<'未启动' | '运行' | '已完成' | '已取消'>('未启动');
  const [log, setLog] = useState<string[]>([]);
  const oneJob = useRef<ReturnType<typeof setTimeout> | null>(null);
  const record = (line: string) => setLog(previous => [line, ...previous].slice(0, 24));

  useEffect(() => {
    const sub = AppState.addEventListener('change', next => {
      if (next === 'background') {
        setA(previous => previous === '运行' ? '后台暂停' : previous);
        setB(false);
        record('进入后台：A 仅在此前运行时自动暂停，B 停止并移除。');
      } else if (next === 'active') {
        setA(previous => previous === '后台暂停' ? '运行' : previous);
        record('回到前台：仅恢复从后台自动暂停的 A。');
      }
    });
    return () => {
      sub.remove();
      if (oneJob.current) clearTimeout(oneJob.current);
    };
  }, []);

  useEffect(() => {
    if (a !== '运行') return;
    if (usedEngine === 'DisplayLink') {
      let last = Date.now();
      let frame = 0;
      function tick() {
        const now = Date.now();
        if (now - last >= 1000) {
          last = now;
          setCountA(previous => previous + 1);
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }
    if (usedEngine === 'NSTimer') {
      let task: ReturnType<typeof setTimeout>;
      function tick() {
        setCountA(previous => previous + 1);
        task = setTimeout(tick, 1000);
      }
      task = setTimeout(tick, 1000);
      return () => clearTimeout(task);
    }
    const task = setInterval(() => setCountA(previous => previous + 1), 1000);
    return () => clearInterval(task);
  }, [a, usedEngine]);

  useEffect(() => {
    if (!b) return;
    const task = setInterval(() => setCountB(previous => previous + 1), 1000);
    return () => clearInterval(task);
  }, [b]);

  function cancelOne() {
    if (oneJob.current) clearTimeout(oneJob.current);
    oneJob.current = null;
    setOne('已取消');
  }

  return (
    <DemoPage colors={colors}>
      <Label colors={colors} heading>一个管理器，统一管理三种调度方式</Label>
      <Label colors={colors} muted>JavaScript 对应示例使用周期回调、动画帧与递归延迟。切到后台验证暂停和清理策略。</Label>
      <Segmented colors={colors} options={engineOptions} value={engine} onChange={setEngine} />
      <Card colors={colors}>
        <Label colors={colors} heading>实时实验状态</Label>
        <Label colors={colors}>A 持续任务：{countA} 次 · {a} · {usedEngine}</Label>
        <Label colors={colors}>B 后台取消：{countB} 次 · {b ? '运行' : '空闲'}</Label>
        <Label colors={colors}>一次性任务：{one}</Label>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>实验 1 · 创建与同 ID 替换</Label>
        <Action colors={colors} title="创建 A + B" onPress={() => {
          setUsedEngine(engine);
          setA('运行');
          setB(true);
          setCountA(0);
          setCountB(0);
          record('已创建 A 与 B');
        }} />
        <Action colors={colors} secondary title="同 ID 替换 A" disabled={a === '空闲'} onPress={() => {
          const next = engineOptions[(engineOptions.indexOf(usedEngine) + 1) % engineOptions.length] ?? 'GCD';
          setUsedEngine(next);
          record('A 同 ID 替换：' + next);
        }} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>实验 2 · 暂停与前后台策略</Label>
        <Action colors={colors} secondary title="手动暂停 A" disabled={a !== '运行'} onPress={() => { setA('手动暂停'); record('A 已手动暂停'); }} />
        <Action colors={colors} secondary title="恢复 A" disabled={a !== '手动暂停'} onPress={() => { setA('运行'); record('A 已恢复'); }} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>实验 3 · 一次性任务</Label>
        <Action colors={colors} title="启动 2 秒任务" disabled={one === '运行'} onPress={() => {
          setOne('运行');
          oneJob.current = setTimeout(() => { oneJob.current = null; setOne('已完成'); record('一次性任务已触发并移除'); }, 2000);
        }} />
        <Action colors={colors} secondary title="取消并移除" disabled={one !== '运行'} onPress={cancelOne} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>实验 4 · 检查与集中清理</Label>
        <Action colors={colors} secondary title="查看活跃 ID" onPress={() => record('活跃 ID：' + ([a !== '空闲' && 'A', b && 'B', one === '运行' && 'OneShot'].filter(Boolean).join('，') || '无'))} />
        <Action colors={colors} secondary title="停止并清空全部" onPress={() => { setA('空闲'); setB(false); if (one === '运行') cancelOne(); record('已集中清理'); }} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>实验日志</Label>
        <Action colors={colors} secondary title="清除日志" onPress={() => setLog([])} />
        <Label colors={colors} muted>{log.join('\n') || '等待开始'}</Label>
      </Card>
    </DemoPage>
  );
}

export function MultiTimerDemo({ colors }: ColorsProps) {
  const [startedAt, setStartedAt] = useState(Date.now);
  const [now, setNow] = useState(Date.now);
  const [details, setDetails] = useState(false);
  useEffect(() => {
    const task = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(task);
  }, []);

  return (
    <DemoPage colors={colors}>
      <View style={styles.spaced}>
        <Action colors={colors} secondary title="查看设计智慧" onPress={() => setDetails(previous => !previous)} />
        <Action colors={colors} secondary title="重新开始" onPress={() => { const time = Date.now(); setStartedAt(time); setNow(time); }} />
      </View>
      {details && <Card colors={colors}><Label colors={colors}>每一行有独立的结束时间。页面内只刷新显示，实际剩余时间由结束时间减当前时间计算。</Label></Card>}
      {Array.from({ length: 32 }, (_, index) => {
        const initial = 18 + index * 4;
        const remains = Math.max(0, Math.ceil((startedAt + initial * 1000 - now) / 1000));
        return (
          <Card key={index} colors={colors}>
            <View style={styles.spaced}>
              <Label colors={colors} heading>时时彩 {index + 1}</Label>
              <Text style={{ color: remains ? colors.accent : colors.muted, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{remains ? `${Math.floor(remains / 60)}:${String(remains % 60).padStart(2, '0')}` : '已结束'}</Text>
            </View>
          </Card>
        );
      })}
    </DemoPage>
  );
}

const numberScenarios = [
  { title: '① 无图：主标题（普通字符串）', start: 99, end: 199, prefix: '¥', suffix: '' },
  { title: '② 无图：副标题（富文本，只动数字）', start: 199, end: 99, prefix: '¥', suffix: ' /月' },
  { title: '③ 有图：主标题（富文本）', start: 99, end: 299, prefix: '★ ¥', suffix: '' },
  { title: '④ 有图：副标题（普通字符串）', start: 199, end: 9, prefix: '倒计时 ', suffix: ' 秒' },
];

export function AnimatedNumbersDemo({ colors, button = false }: ColorsProps & { button?: boolean }) {
  if (!button) return (
    <DemoPage colors={colors}>
      <Label colors={colors}>起点 → 终点（只允许数字输入）</Label>
      <NumberAnimation colors={colors} start={60} end={0} prefix="" suffix="" />
    </DemoPage>
  );
  return (
    <DemoPage colors={colors}>
      {numberScenarios.map(item => (
        <Card colors={colors} key={item.title}>
          <Label colors={colors} heading>{item.title}</Label>
          <NumberAnimation {...item} colors={colors} button />
        </Card>
      ))}
    </DemoPage>
  );
}

function NumberAnimation({ colors, start, end, prefix, suffix, button }: ColorsProps & { start: number; end: number; prefix: string; suffix: string; button?: boolean }) {
  const [inputStart, setInputStart] = useState('');
  const [inputEnd, setInputEnd] = useState('');
  const [number, setNumber] = useState(start);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'paused'>('idle');
  const range = useRef({ from: start, to: end, elapsed: 0 });

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    const anchor = Date.now() - range.current.elapsed;
    function animate() {
      const elapsed = Date.now() - anchor;
      range.current.elapsed = elapsed;
      const fraction = Math.min(1, elapsed / 1600);
      const eased = 1 - Math.pow(1 - fraction, 2);
      setNumber(Math.round(range.current.from + (range.current.to - range.current.from) * eased));
      if (fraction < 1) frame = requestAnimationFrame(animate);
      else setPhase('idle');
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  function begin() {
    if (phase === 'playing') return;
    const from = inputStart ? Number(inputStart) : start;
    const to = inputEnd ? Number(inputEnd) : end;
    range.current = { from, to, elapsed: 0 };
    setNumber(from);
    setPhase('playing');
  }

  function valueText() {
    return prefix + number.toLocaleString() + suffix;
  }

  return (
    <View style={{ gap: 10 }}>
      <View style={styles.spaced}>
        <Field colors={colors} keyboardType="number-pad" accessibilityLabel="起点" value={inputStart} placeholder={`默认：${start}`} onChangeText={value => setInputStart(value.replace(/\D/g, '').slice(0, 9))} style={{ flex: 1 }} />
        <Field colors={colors} keyboardType="number-pad" accessibilityLabel="终点" value={inputEnd} placeholder={`默认：${end}`} onChangeText={value => setInputEnd(value.replace(/\D/g, '').slice(0, 9))} style={{ flex: 1 }} />
      </View>
      {button ? (
        <Pressable accessibilityRole="button" accessibilityHint="点按启动数字动效" onPress={begin} style={[styles.button, { backgroundColor: colors.accent }]}>
          <Text style={{ color: colors.accentText, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{valueText()}</Text>
        </Pressable>
      ) : (
        <>
          <Text testID="jobs.animatedLabel.value" style={[styles.value, { color: colors.text }]}>{valueText()}</Text>
          <View style={styles.row}>
            <Action colors={colors} testID="jobs.animatedLabel.start" title="启动" onPress={begin} disabled={phase === 'playing'} />
            <Action colors={colors} testID="jobs.animatedLabel.togglePause" title={phase === 'paused' ? '继续' : '停止'} secondary onPress={() => setPhase(phase === 'paused' ? 'playing' : 'paused')} disabled={phase === 'idle'} />
          </View>
        </>
      )}
    </View>
  );
}
