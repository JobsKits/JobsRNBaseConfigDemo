import { useEnvironment } from '@jobs-rn/shell';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

export function FloatingTools({ active, showClock, top, bottom, onClock, onBounce }: {
  active: boolean; showClock: boolean; top: number; bottom: number; onClock: () => void; onBounce: () => void;
}) {
  const { t } = useEnvironment();
  const [clock, setClock] = useState(new Date());
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const [bounce, setBounce] = useState(false);
  const rotation = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [clockSize, setClockSize] = useState({ width: 0, height: 0 });
  const [clockOrigin, setClockOrigin] = useState<{ x: number; y: number }>();
  const pendingDrag = useRef(false);
  const dragging = useRef(false);
  const offset = useRef(new Animated.ValueXY()).current;
  const minX = 12;
  const maxX = Math.max(minX, bounds.width - clockSize.width - 12);
  const maxY = Math.max(0, bounds.height - bottom - clockSize.height);
  const clockX = Math.min(maxX, Math.max(minX, clockOrigin?.x ?? 15));
  const clockY = Math.min(maxY, Math.max(0, clockOrigin?.y ?? top));
  const dragClock = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) => pendingDrag.current && Math.hypot(gesture.dx, gesture.dy) > 4,
    onPanResponderGrant: () => { dragging.current = true; },
    onPanResponderMove: (_, gesture) => offset.setValue({
      x: Math.max(minX, Math.min(clockX + gesture.dx, maxX)) - clockX,
      y: Math.max(0, Math.min(clockY + gesture.dy, maxY)) - clockY,
    }),
    onPanResponderRelease: (_, gesture) => {
      const x = clockX + gesture.dx < (minX + maxX) / 2 ? minX : maxX;
      const y = Math.max(0, Math.min(clockY + gesture.dy, maxY));
      setClockOrigin({ x, y });
      offset.setValue({ x: 0, y: 0 });
      pendingDrag.current = false;
    },
    onPanResponderTerminate: () => {
      offset.setValue({ x: 0, y: 0 });
      pendingDrag.current = false;
      dragging.current = false;
    },
  });
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!showClock || !foreground || !active) return;
    setClock(new Date());
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, [active, foreground, showClock]);

  useEffect(() => {
    if (!running || !active || !foreground) return;
    const interval = setInterval(() => setSeconds((value) => value + 1), 1000);
    const motion = Animated.loop(Animated.timing(rotation, {
      toValue: 1, duration: 4200, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    motion.start();
    return () => {
      clearInterval(interval);
      motion.stop();
    };
  }, [active, foreground, rotation, running]);

  useEffect(() => {
    if (!bounce) return;
    const motion = Animated.sequence([
      Animated.timing(scale, { toValue: 0.78, duration: 105, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]);
    motion.start(() => setBounce(false));
    return () => motion.stop();
  }, [bounce, scale]);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill} onLayout={({ nativeEvent }) => setBounds(nativeEvent.layout)}>
      {active && showClock && (
        <Animated.View {...dragClock.panHandlers} style={{
          position: 'absolute', top: clockY, left: clockX, transform: offset.getTranslateTransform(),
          maxWidth: Math.max(115, bounds.width - 30),
        }}>
          <Pressable
            accessibilityRole="button" accessibilityLabel={t('当前时间')} testID="floating-clock" style={styles.clock}
            onLayout={({ nativeEvent }) => setClockSize(nativeEvent.layout)}
            delayLongPress={450}
            onPressIn={() => { pendingDrag.current = false; dragging.current = false; }}
            onLongPress={() => { pendingDrag.current = true; }}
            onPress={() => { if (!dragging.current && !pendingDrag.current) onClock(); }}
          >
            <Text style={styles.clockTitle}>{t('当前时间')}</Text>
            <Text style={styles.clockValue}>{clock.toLocaleTimeString('en-GB', { hour12: false })}</Text>
          </Pressable>
        </Animated.View>
      )}
      {active && <>
      <Animated.View style={[styles.position, { left: 15, bottom, transform: [{ scale }] }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('弹跳按钮')} onPress={() => { setBounce(true); onBounce(); }} style={[styles.round, styles.bounce]}>
          <Text style={styles.roundText}>{t('按')}</Text>
        </Pressable>
      </Animated.View>
      <Animated.View style={[styles.position, { right: 10, bottom, transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t(running ? '暂停计时' : '继续计时')} onPress={() => setRunning(!running)} style={[styles.round, styles.spin]}>
          <Text style={styles.roundText}>{seconds}</Text>
        </Pressable>
      </Animated.View>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  clock: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', backgroundColor: '#1565C0' },
  clockTitle: { color: 'white', fontSize: 16 },
  clockValue: { color: 'white', fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  position: { position: 'absolute' },
  round: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  bounce: { backgroundColor: '#A928B8' },
  spin: { backgroundColor: '#AC4A00' },
  roundText: { color: 'white', fontSize: 17, fontWeight: '600' },
});
