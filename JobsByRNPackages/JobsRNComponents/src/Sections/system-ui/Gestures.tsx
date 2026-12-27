import { componentText } from '../../componentText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from 'expo-crypto';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  type GestureResponderEvent,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Action, DemoPage, Label, Segmented, styles, type ColorsProps } from '@jobs-rn/controls';

type Point = { x: number; y: number };
const patternKey = 'jobs.rn.gesture-unlock';
const grid = Array.from({ length: 9 }, (_, id) => ({ x: id % 3, y: Math.floor(id / 3) }));
const gestureModes = ['设置/重置', '验证'] as const;
type GestureMode = (typeof gestureModes)[number];
type Pattern = { salt: string; hash: string };

async function digestPattern(pattern: readonly number[], salt: string) {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, `${salt}:${pattern.join(',')}`);
}

function segment(a: Point, b: Point, thickness: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  return {
    left: (a.x + b.x - length) / 2,
    top: (a.y + b.y - thickness) / 2,
    width: length,
    height: thickness,
    borderRadius: thickness / 2,
    transform: [{ rotate: `${Math.atan2(dy, dx)}rad` as const }],
  };
}

export function GestureUnlockDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const { width, height } = useWindowDimensions();
  const size = Math.max(170, Math.min(340, width - 50, height - 180));
  const modeRef = useRef<GestureMode>('验证');
  const pending = useRef<number[] | null>(null);
  const path = useRef<number[]>([]);
  const lastPoint = useRef<Point | null>(null);
  const sequence = useRef(0);
  const clearTask = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mode, setMode] = useState<GestureMode>('验证');
  const [saved, setSaved] = useState<Pattern | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [cursor, setCursor] = useState<Point | null>(null);
  const [tone, setTone] = useState<'normal' | 'error' | 'success'>('normal');
  const [hint, setHint] = useState('');
  const [working, setWorking] = useState(false);
  const points = grid.map(({ x, y }) => ({ x: (x + 0.5) * size / 3, y: (y + 0.5) * size / 3 }));
  const visible = loaded && (mode === '设置/重置' || saved !== null);
  const paint = tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.accent;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(patternKey).then(raw => {
      if (!active || !raw) return;
      const candidate: unknown = JSON.parse(raw);
      if (candidate && typeof candidate === 'object' && 'salt' in candidate && 'hash' in candidate
        && typeof candidate.salt === 'string' && typeof candidate.hash === 'string') {
        setSaved({ salt: candidate.salt, hash: candidate.hash });
      }
    }).catch(() => {
      if (active) setHint('读取本地手势失败');
    }).finally(() => {
      if (active) setLoaded(true);
    });
    return () => {
      active = false;
      sequence.current += 1;
      if (clearTask.current) clearTimeout(clearTask.current);
    };
  }, []);

  function clearPath() {
    if (clearTask.current) clearTimeout(clearTask.current);
    clearTask.current = null;
    path.current = [];
    lastPoint.current = null;
    setSelected([]);
    setCursor(null);
    setTone('normal');
  }

  function changeMode(next: GestureMode) {
    sequence.current += 1;
    modeRef.current = next;
    pending.current = null;
    setWorking(false);
    setMode(next);
    setHint('');
    clearPath();
  }

  function addTarget(index: number) {
    if (path.current.includes(index)) return;
    const previous = path.current.at(-1);
    const from = previous === undefined ? undefined : grid[previous];
    const to = grid[index];
    if (from && to) {
      const x = (from.x + to.x) / 2;
      const y = (from.y + to.y) / 2;
      const middle = y * 3 + x;
      if (Number.isInteger(x) && Number.isInteger(y) && !path.current.includes(middle)) {
        path.current.push(middle);
      }
    }
    path.current.push(index);
  }

  function move(event: GestureResponderEvent) {
    const next = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    const previous = lastPoint.current ?? next;
    const steps = Math.max(1, Math.ceil(Math.hypot(previous.x - next.x, previous.y - next.y) / 12));
    for (let step = 1; step <= steps; step += 1) {
      const x = previous.x + (next.x - previous.x) * step / steps;
      const y = previous.y + (next.y - previous.y) * step / steps;
      const target = points.findIndex(point => Math.hypot(point.x - x, point.y - y) < size / 10);
      if (target >= 0) addTarget(target);
    }
    lastPoint.current = next;
    setSelected([...path.current]);
    setCursor(next);
  }

  function result(message: string, nextTone: typeof tone) {
    setHint(message);
    setTone(nextTone);
    clearTask.current = setTimeout(clearPath, 550);
  }

  async function finish() {
    setCursor(null);
    const drawn = [...path.current];
    if (drawn.length < 4) {
      result('至少连接 4 个点', 'error');
      return;
    }

    if (modeRef.current === '设置/重置' && pending.current === null) {
      pending.current = drawn;
      result('请再绘制一次进行确认', 'normal');
      return;
    }

    if (modeRef.current === '设置/重置' && pending.current?.join(',') !== drawn.join(',')) {
      pending.current = null;
      result('两次不一致，请重新设置', 'error');
      return;
    }

    const operation = ++sequence.current;
    const creating = modeRef.current === '设置/重置';
    setWorking(true);
    try {
      if (creating) {
        const salt = randomUUID();
        const hash = await digestPattern(drawn, salt);
        if (operation !== sequence.current) return;
        const pattern = { salt, hash };
        await AsyncStorage.setItem(patternKey, JSON.stringify(pattern));
        if (operation !== sequence.current) return;
        pending.current = null;
        modeRef.current = '验证';
        setSaved(pattern);
        setMode('验证');
        result('设置成功 ✅ 现在可以用它解锁了', 'success');
      } else if (saved) {
        const hash = await digestPattern(drawn, saved.salt);
        if (operation !== sequence.current) return;
        if (hash === saved.hash) result('解锁成功 ✅', 'success');
        else result('手势错误', 'error');
      }
    } catch {
      if (operation === sequence.current) result('本地手势存取失败，请重试', 'error');
    } finally {
      if (operation === sequence.current) setWorking(false);
    }
  }

  const defaultHint = !loaded ? tr('正在读取本地手势…') : mode === '设置/重置'
    ? tr('绘制新手势（至少 4 个点）')
    : saved ? tr('请输入手势解锁') : tr('还没设置手势，先去“设置/重置”');

  return (
    <View style={[styles.page, styles.body, { backgroundColor: colors.background }]}>
      <Segmented colors={colors} t={tr} options={gestureModes} value={mode} onChange={next => { if (!working) changeMode(next); }} />
      <Label colors={colors} center live>{hint ? tr(hint) : defaultHint}</Label>
      {visible && (
        <View
          accessibilityLabel={tr('九宫格手势画板')}
          testID="jobs.gesture.pattern.canvas"
          style={{ width: size, height: size, alignSelf: 'center' }}
          onStartShouldSetResponder={() => !working}
          onMoveShouldSetResponder={() => !working}
          onResponderTerminationRequest={() => false}
          onResponderGrant={event => { clearPath(); move(event); }}
          onResponderMove={move}
          onResponderRelease={() => { void finish(); }}
          onResponderTerminate={clearPath}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {selected.map((index, order) => {
              const from = points[index];
              const following = selected[order + 1];
              const to = following === undefined ? cursor : points[following];
              return from && to ? <View key={index} style={[{ position: 'absolute', backgroundColor: paint }, segment(from, to, 4)]} /> : null;
            })}
            {points.map((point, index) => {
              const active = selected.includes(index);
              return (
                <View key={index} style={{ position: 'absolute', left: point.x - 20, top: point.y - 20, width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: active ? paint : colors.muted, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
                  {active && <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: paint }} />}
                </View>
              );
            })}
          </View>
        </View>
      )}
      <Action
        colors={colors}
        title={tr('清除/重来')}
        disabled={working}
        onPress={() => { pending.current = null; setHint(''); clearPath(); }}
      />
    </View>
  );
}

export function DashboardDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [progress, setProgress] = useState(44);
  const graphicSize = 260;
  const center = { x: graphicSize / 2, y: graphicSize / 2 };
  const start = 135;
  const sweep = 270;
  const trackRadius = 99;
  const needleAngle = start + sweep * progress / 100;
  const at = (angle: number, radius: number) => ({
    x: center.x + radius * Math.cos(angle * Math.PI / 180),
    y: center.y + radius * Math.sin(angle * Math.PI / 180),
  });
  const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
  const [sliderWidth, setSliderWidth] = useState(1);
  const moveSlider = (event: GestureResponderEvent) => setProgress(clamp(event.nativeEvent.locationX / sliderWidth * 100));

  function turnNeedle(event: GestureResponderEvent) {
    const x = event.nativeEvent.locationX - center.x;
    const y = event.nativeEvent.locationY - center.y;
    if (Math.hypot(x, y) < 12) return;
    const angle = ((Math.atan2(y, x) * 180 / Math.PI) - start + 360) % 360;
    setProgress(clamp(angle > sweep && angle > (sweep + 360) / 2 ? 0 : angle / sweep * 100));
  }

  return (
    <DemoPage colors={colors}>
      <View
        testID="jobs.dashboard.gauge"
        style={{ width: graphicSize, height: graphicSize, alignSelf: 'center' }}
        onStartShouldSetResponder={() => true}
        onResponderGrant={turnNeedle}
        onResponderMove={turnNeedle}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {Array.from({ length: 90 }, (_, index) => {
            const angle = start + index * sweep / 90;
            return <View key={index} style={[{ position: 'absolute', backgroundColor: index < progress * 0.9 ? colors.success : colors.border }, segment(at(angle, trackRadius), at(angle + sweep / 90, trackRadius), 15)]} />;
          })}
          {Array.from({ length: 11 }, (_, index) => {
            const angle = start + index * sweep / 10;
            return <View key={index} style={[{ position: 'absolute', backgroundColor: colors.muted }, segment(at(angle, 75), at(angle, 84), 2)]} />;
          })}
          <View style={[{ position: 'absolute', backgroundColor: colors.text }, segment(at(needleAngle, 16), at(needleAngle, 79), 4)]} />
          <View style={{ position: 'absolute', top: center.y - 6, left: center.x - 6, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.text }} />
          <Text style={{ position: 'absolute', top: center.y + 20, left: 0, right: 0, textAlign: 'center', color: colors.text, fontSize: 18, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{progress}%</Text>
        </View>
      </View>
      <View
        testID="jobs.dashboard.slider"
        accessibilityRole="adjustable"
        accessibilityLabel={tr('仪表盘进度')}
        accessibilityValue={{ min: 0, max: 100, now: progress }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={event => setProgress(current => clamp(current + (event.nativeEvent.actionName === 'increment' ? 1 : -1)))}
        onLayout={event => setSliderWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={moveSlider}
        onResponderMove={moveSlider}
        style={{ height: 44, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: colors.border }}>
          <View style={{ height: 4, width: `${progress}%`, borderRadius: 2, backgroundColor: colors.accent }} />
          <View style={{ position: 'absolute', left: Math.min(sliderWidth - 24, Math.max(0, sliderWidth * progress / 100 - 12)), top: -10, height: 24, width: 24, borderRadius: 12, backgroundColor: colors.accent }} />
        </View>
      </View>
    </DemoPage>
  );
}

export function SlideUnlockDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [unlocked, setUnlocked] = useState(false);
  const [width, setWidth] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  // 最暗一帧仍要能读清浅色轨道上的提示。
  const shimmer = useRef(new Animated.Value(0.72)).current;
  const dragStart = useRef(0);

  useEffect(() => {
    const breathe = Animated.loop(Animated.sequence([
      Animated.timing(shimmer, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(shimmer, { toValue: 0.72, duration: 800, useNativeDriver: true }),
    ]));
    breathe.start();
    return () => { breathe.stop(); slide.stopAnimation(); };
  }, [shimmer, slide]);

  const distance = Math.max(0, width - 56);

  function release(event: GestureResponderEvent) {
    if (distance > 0 && event.nativeEvent.pageX - dragStart.current >= distance * 0.84) {
      slide.setValue(distance);
      setUnlocked(true);
      return;
    }
    Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start();
  }

  function reset() {
    slide.setValue(0);
    setUnlocked(false);
  }

  return (
    <DemoPage colors={colors}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={tr('滑动来解锁')}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => { slide.setValue(distance); setUnlocked(true); }}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !unlocked}
        onResponderGrant={event => { dragStart.current = event.nativeEvent.pageX; }}
        onResponderMove={event => slide.setValue(Math.min(distance, Math.max(0, event.nativeEvent.pageX - dragStart.current)))}
        onResponderRelease={release}
        onResponderTerminate={reset}
        style={{ height: 56, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 28, justifyContent: 'center', overflow: 'hidden' }}
      >
        <Animated.Text style={{ color: colors.text, textAlign: 'center', opacity: shimmer }}>{unlocked ? tr('已解锁') : tr('滑动来解锁')}</Animated.Text>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 4, left: 4, height: 46, width: 46, borderRadius: 23, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center', transform: [{ translateX: slide }] }}>
          <Text style={{ color: colors.accentText, fontSize: 25 }}>›</Text>
        </Animated.View>
      </View>
      {unlocked && <Action colors={colors} title={tr('重新锁定')} secondary onPress={reset} />}
    </DemoPage>
  );
}
