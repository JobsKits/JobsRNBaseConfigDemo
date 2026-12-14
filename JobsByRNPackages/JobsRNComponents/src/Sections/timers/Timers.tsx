import { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, Text, View } from 'react-native';
import { Action, Card, DemoPage, Field, Label, Segmented, Step, styles, type ColorsProps } from '../../Controls';

export function CountdownDemo({ colors }: ColorsProps) {
  const [prefix, setPrefix] = useState('倒计时');
  const [suffix, setSuffix] = useState('秒后再次发送验证码');
  const [start, setStart] = useState(7);
  const [end, setEnd] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const deadline = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (deadline.current) clearInterval(deadline.current); }, []);

  function begin() {
    if (deadline.current) return;
    Keyboard.dismiss();
    if (start <= end) {
      setStatus('起始秒数必须大于结束秒数');
      return;
    }

    setRemaining(start);
    setStatus('');
    const started = Date.now();
    deadline.current = setInterval(() => {
      const next = start - Math.floor((Date.now() - started) / 1000);
      if (next > end) {
        setRemaining(next);
        return;
      }
      if (deadline.current) clearInterval(deadline.current);
      deadline.current = null;
      setRemaining(null);
      setStatus('倒计时结束，可以重新获取验证码');
    }, 100);
  }

  return (
    <DemoPage colors={colors}>
      <Label colors={colors}>设置只在当前页面有效。倒计时期间无法重复点击。</Label>
      <Label colors={colors}>前缀</Label>
      <Field colors={colors} accessibilityLabel="前缀" testID="jobs.countdown.prefix" value={prefix} onChangeText={setPrefix} editable={remaining === null} />
      <Label colors={colors}>后缀</Label>
      <Field colors={colors} accessibilityLabel="后缀" testID="jobs.countdown.suffix" value={suffix} onChangeText={setSuffix} editable={remaining === null} />
      <Step colors={colors} label="起始秒数" value={start} change={setStart} disabled={remaining !== null} />
      <Step colors={colors} label="结束秒数" value={end} change={setEnd} disabled={remaining !== null} />
      <Action colors={colors} testID="jobs.countdown.button" title={remaining === null ? '获取验证码' : `${prefix ? prefix + ' ' : ''}${remaining}${suffix}`} onPress={begin} disabled={remaining !== null} />
      {!!status && <Label colors={colors} muted live>{status}</Label>}
    </DemoPage>
  );
}

const timerModes = ['NSTimer', 'GCD', 'DisplayLink', 'RunLoop'] as const;

type Clock = {
  accumulated: number;
  anchor: number | null;
};

function milliseconds(clock: Clock) {
  return clock.accumulated + (clock.anchor === null ? 0 : Date.now() - clock.anchor);
}

export function TimerDemo({ colors }: ColorsProps) {
  const [mode, setMode] = useState<(typeof timerModes)[number]>('NSTimer');
  const [interval, setIntervalText] = useState('1.0');
  const [duration, setDuration] = useState('10');
  const [last, setLast] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [clock, setClock] = useState<Clock | null>(null);
  const [countdown, setCountdown] = useState<Clock | null>(null);
  const [countdownDuration, setCountdownDuration] = useState(10_000);

  const intervalSeconds = Math.max(0.1, Math.min(3600, Number(interval) || 1));
  const countUpRunning = !!clock && clock.anchor !== null;
  const countdownRunning = !!countdown && countdown.anchor !== null;
  const timing = clock ?? countdown;
  const mark = () => setLast(new Date().toLocaleTimeString());

  useEffect(() => {
    if (!clock || clock.anchor === null) return;
    const task = setInterval(() => {
      setElapsed(Math.floor(milliseconds(clock) / (intervalSeconds * 1_000)) * intervalSeconds);
      setLast(new Date().toLocaleTimeString());
    }, intervalSeconds * 1_000);
    return () => clearInterval(task);
  }, [clock, intervalSeconds]);

  useEffect(() => {
    if (!countdown || countdown.anchor === null) return;
    const task = setInterval(() => {
      const next = Math.max(0, Math.ceil((countdownDuration - milliseconds(countdown)) / 1_000));
      setRemaining(next === 0 ? null : next);
      setLast(new Date().toLocaleTimeString());
      if (next === 0) setCountdown(null);
    }, 1_000);
    return () => clearInterval(task);
  }, [countdown, countdownDuration]);

  function startCountUp() {
    setCountdown(null);
    setRemaining(null);
    setElapsed(0);
    setLast('');
    setClock({ accumulated: 0, anchor: Date.now() });
  }

  function startCountdown() {
    setClock(null);
    const total = Math.max(1, Math.min(3600, Math.trunc(Number(duration)) || 10));
    setCountdownDuration(total * 1_000);
    setRemaining(total);
    setLast('');
    setCountdown({ accumulated: 0, anchor: Date.now() });
  }

  function setPaused(paused: boolean) {
    if (!timing) return;
    const update = clock ? setClock : setCountdown;
    update({ accumulated: milliseconds(timing), anchor: paused ? null : Date.now() });
  }

  function stop(fire: boolean) {
    if (fire) {
      if (clock) setElapsed(milliseconds(clock) / 1000);
      mark();
    }
    setClock(null);
    setCountdown(null);
    setRemaining(null);
  }

  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} value={mode} onChange={next => { stop(false); setMode(next); }} options={timerModes} />
      <Label colors={colors} muted center>Last: {last || '-'}</Label>
      <Label colors={colors}>步长（秒）</Label>
      <Field colors={colors} accessibilityLabel="步长（秒）" keyboardType="decimal-pad" value={interval} onChangeText={setIntervalText} />
      <Card colors={colors}>
        <Label colors={colors} center>正计时已用时</Label>
        <Text testID="jobs.count-up.elapsed" style={[styles.value, { color: colors.text }]}>{elapsed.toFixed(1)}s</Text>
        <Action colors={colors} testID="jobs.count-up.start" title="开始" onPress={startCountUp} disabled={countUpRunning} />
      </Card>
      <View style={styles.row}>
        <Action colors={colors} secondary title="暂停" onPress={() => setPaused(true)} disabled={!countUpRunning && !countdownRunning} />
        <Action colors={colors} secondary title="继续" onPress={() => setPaused(false)} disabled={!timing || timing.anchor !== null} />
        <Action colors={colors} secondary title="Fire" onPress={() => stop(true)} disabled={!timing} />
        <Action colors={colors} secondary title="停止" onPress={() => stop(false)} disabled={!timing} />
      </View>
      <Label colors={colors} muted>Fire：触发回调后销毁定时器；停止：销毁但不触发回调。</Label>
      <Label colors={colors}>倒计时总秒数</Label>
      <Field colors={colors} accessibilityLabel="倒计时总秒数" keyboardType="number-pad" value={duration} onChangeText={setDuration} />
      <Action colors={colors} title={remaining === null ? '获取验证码' : `还剩 ${remaining}s`} onPress={startCountdown} disabled={remaining !== null} />
    </DemoPage>
  );
}

export function ClockDemo({ colors }: ColorsProps) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const task = setInterval(() => setTime(new Date()), 500);
    return () => clearInterval(task);
  }, []);

  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        <Text style={[styles.value, { color: colors.text }]}>{time.toLocaleTimeString()}</Text>
        <Label colors={colors} center muted>{time.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Label>
      </Card>
    </DemoPage>
  );
}

export function ProgressDemo({ colors, custom = false }: ColorsProps & { custom?: boolean }) {
  const [progress, setProgress] = useState(44);
  const [direction, setDirection] = useState<'从左到右' | '从右到左'>('从左到右');
  return (
    <DemoPage colors={colors}>
      {custom && <Segmented colors={colors} value={direction} onChange={setDirection} options={['从左到右', '从右到左']} />}
      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel="进度"
        accessibilityValue={{ min: 0, max: 100, now: progress }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={event => setProgress(current => Math.max(0, Math.min(100, current + (event.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        style={{ justifyContent: 'center', minHeight: 44 }}
      >
        <View style={{ height: custom ? 14 : 4, borderRadius: 7, backgroundColor: colors.border, overflow: 'hidden', alignItems: direction === '从左到右' ? 'flex-start' : 'flex-end' }}>
          <View style={{ width: `${progress}%`, flex: 1, backgroundColor: colors.accent }} />
        </View>
      </Pressable>
      <Step colors={colors} label="进度值" value={progress} change={setProgress} maximum={100} format={value => `${value}%`} />
      <Action colors={colors} title="重置" secondary onPress={() => setProgress(0)} />
    </DemoPage>
  );
}

export function FuseDemo({ colors }: ColorsProps) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const value = useRef(new Animated.Value(1)).current;
  const timeout = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (timeout.current) clearInterval(timeout.current);
    value.stopAnimation();
  }, [value]);

  function start() {
    if (timeout.current) return;
    setRemaining(7);
    value.setValue(1);
    Animated.timing(value, { toValue: 0, duration: 7000, useNativeDriver: false }).start();
    const started = Date.now();
    timeout.current = setInterval(() => {
      const next = Math.max(0, 7 - Math.floor((Date.now() - started) / 1000));
      setRemaining(next === 0 ? null : next);
      if (next === 0 && timeout.current) {
        clearInterval(timeout.current);
        timeout.current = null;
      }
    }, 100);
  }

  return (
    <DemoPage colors={colors}>
      <View>
        <Action colors={colors} title={remaining === null ? '开始倒计时' : `${remaining} 秒`} onPress={start} disabled={remaining !== null} />
        <Animated.View pointerEvents="none" style={{ height: 3, backgroundColor: colors.danger, width: value.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
    </DemoPage>
  );
}
