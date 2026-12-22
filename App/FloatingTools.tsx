import { useEnvironment } from '@jobs-rn/shell';
import { useAudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, type GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';

const tapSound = require('../Assets/fuse-press.wav') as number;
const clockHoldMs = 450;
const clockDragDistance = 8;

export function FloatingTools({ active, interactive, showClock, top, bottom, onClock, onBounce }: {
  active: boolean;
  interactive: boolean;
  showClock: boolean;
  top: number;
  bottom: number;
  onClock: () => void;
  onBounce: (selected: boolean) => void;
}) {
  const { t, update } = useEnvironment();
  const [clock, setClock] = useState(new Date());
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const rotation = useRef(new Animated.Value(0)).current;
  const selected = useRef(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [clockSize, setClockSize] = useState({ width: 0, height: 0 });
  const [clockOrigin, setClockOrigin] = useState<{ right: boolean; y: number }>();
  const clockPress = useRef<{
    x: number; y: number; start: number; dragging: boolean;
  } | undefined>(undefined);
  const offset = useRef(new Animated.ValueXY()).current;
  const minX = 12;
  const maxX = Math.max(minX, bounds.width - clockSize.width - 12);
  const maxY = Math.max(0, bounds.height - bottom - clockSize.height);
  const clockX = clockOrigin ? (clockOrigin.right ? maxX : minX) : Math.min(maxX, 15);
  const clockY = Math.min(maxY, Math.max(0, clockOrigin?.y ?? top));

  function cancelClockPress() {
    clockPress.current = undefined;
    offset.setValue({ x: 0, y: 0 });
  }

  function handleClockPress({ nativeEvent }: GestureResponderEvent, released: boolean) {
    const press = clockPress.current;
    if (!press) return;
    const dx = nativeEvent.pageX - press.x;
    const dy = nativeEvent.pageY - press.y;
    const held = nativeEvent.timestamp - press.start >= clockHoldMs;
    if (!press.dragging && Math.hypot(dx, dy) > clockDragDistance) {
      if (!held) return cancelClockPress();
      press.dragging = true;
    }
    const x = Math.max(minX, Math.min(clockX + dx, maxX));
    const y = Math.max(0, Math.min(clockY + dy, maxY));
    if (!released) {
      if (press.dragging) offset.setValue({ x: x - clockX, y: y - clockY });
      return;
    }

    cancelClockPress();
    if (press.dragging) setClockOrigin({ right: x >= (minX + maxX) / 2, y });
    else if (held) update({ showClock: false });
    else onClock();
  }

  useEffect(() => {
    if (!active || !interactive || !showClock || !foreground) cancelClockPress();
  }, [active, interactive, showClock, foreground]);
  useEffect(() => {
    cancelClockPress();
  }, [bounds.width, bounds.height]);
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

  return (
    <View pointerEvents={interactive ? 'box-none' : 'none'} style={StyleSheet.absoluteFill}
      accessibilityElementsHidden={!interactive} importantForAccessibility={interactive ? 'auto' : 'no-hide-descendants'}
      onLayout={({ nativeEvent }) => setBounds(nativeEvent.layout)}>
      {active && showClock && bounds.height > 0 && (
        <Animated.View style={{
          position: 'absolute', top: clockY, left: clockX, transform: offset.getTranslateTransform(),
          maxWidth: Math.max(115, bounds.width - 30),
        }}>
          <View
            accessible accessibilityRole="button" accessibilityLabel={t('当前时间')} testID="floating-clock" style={styles.clock}
            accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={onClock}
            onLayout={({ nativeEvent }) => setClockSize(nativeEvent.layout)}
            onStartShouldSetResponder={() => true}
            onResponderGrant={({ nativeEvent }) => {
              clockPress.current = { x: nativeEvent.pageX, y: nativeEvent.pageY, start: nativeEvent.timestamp, dragging: false };
            }}
            onResponderStart={({ nativeEvent }) => { if (nativeEvent.touches.length > 1) cancelClockPress(); }}
            onResponderMove={(event) => handleClockPress(event, false)}
            onResponderRelease={(event) => handleClockPress(event, true)}
            onResponderTerminate={cancelClockPress}
          >
            <Text style={styles.clockTitle}>{t('当前时间')}</Text>
            <Text style={styles.clockValue}>{clock.toLocaleTimeString('en-GB', { hour12: false })}</Text>
          </View>
        </Animated.View>
      )}
      {active && <>
      <FuseButton bottom={bottom} active={foreground && interactive} onTap={() => {
        selected.current = !selected.current;
        onBounce(selected.current);
      }} />
      <Animated.View style={[styles.position, { right: 10, bottom, transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t(running ? '暂停计时' : '继续计时')} onPress={() => setRunning(!running)} style={[styles.round, styles.spin]}>
          <Text style={styles.roundText}>{seconds}</Text>
        </Pressable>
      </Animated.View>
      </>}
    </View>
  );
}

function FuseButton({ bottom, active, onTap }: { bottom: number; active: boolean; onTap: () => void }) {
  const { t } = useEnvironment();
  const audio = useAudioPlayer(tapSound);
  const holding = useRef(false);
  const scale = useRef(new Animated.Value(1)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => () => {
    holding.current = false;
    scale.setValue(1);
    progress.setValue(0);
    opacity.setValue(0);
  }, [active, opacity, progress, scale]);

  const ignite = () => {
    if (!active) return;
    holding.current = true;
    opacity.setValue(1);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }).start();
    Animated.timing(scale, {
      toValue: 1.18, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true, isInteraction: false,
    }).start();
  };

  const extinguish = () => {
    if (!holding.current) return;
    holding.current = false;
    progress.stopAnimation();
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true, isInteraction: false }).start();
    Animated.spring(scale, { toValue: 1, damping: 19, stiffness: 260, useNativeDriver: true, isInteraction: false }).start();
  };

  return (
    <Animated.View style={[styles.position, { left: 15, bottom, transform: [{ scale }] }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('弹跳按钮')}
        delayLongPress={800} testID="floating-fuse" disabled={!active}
        onLongPress={ignite} onPressOut={extinguish} onPress={() => {
          void audio.seekTo(0).then(() => audio.play()).catch(() => {});
          onTap();
        }}
        style={[styles.round, styles.bounce]}>
        <Text style={styles.roundText}>{t('按')}</Text>
        <FuseRing progress={progress} opacity={opacity} />
      </Pressable>
    </Animated.View>
  );
}

function FuseRing({ progress, opacity }: { progress: Animated.Value; opacity: Animated.Value }) {
  const rotation = (inputRange: number[], end: string) => ({
    rotate: progress.interpolate({ inputRange, outputRange: ['0deg', end], extrapolate: 'clamp' }),
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.ring, { opacity }]}>
      <View style={[styles.ringStroke, styles.ringTrack]} />
      <View style={[styles.halfRing, styles.rightHalf]}>
        <Animated.View style={[styles.ringRotor, styles.rightRotor, { transform: [rotation([0, 0.5], '180deg')] }]}>
          <View style={[styles.halfRing, styles.leftHalf]}><View style={[styles.ringStroke, styles.leftStroke]} /></View>
        </Animated.View>
      </View>
      <View style={[styles.halfRing, styles.leftHalf]}>
        <Animated.View style={[styles.ringRotor, { transform: [rotation([0.5, 1], '180deg')] }]}>
          <View style={[styles.halfRing, styles.rightHalf]}><View style={[styles.ringStroke, styles.rightStroke]} /></View>
        </Animated.View>
      </View>
      <Animated.View style={[styles.ringRotor, { transform: [rotation([0, 1], '360deg')] }]}>
        <View style={styles.ringCap} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clock: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', backgroundColor: '#1565C0' },
  clockTitle: { color: 'white', fontSize: 16 },
  clockValue: { color: 'white', fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  position: { position: 'absolute' },
  round: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  bounce: { backgroundColor: '#D60ADB' },
  spin: { backgroundColor: '#FF8900' },
  roundText: { color: 'white', fontSize: 17 },
  ring: { position: 'absolute', left: 1, top: 1, width: 48, height: 48 },
  ringStroke: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 4, borderColor: '#FFFFFF' },
  ringTrack: { borderColor: '#FFFFFF38' },
  halfRing: { position: 'absolute', width: 24, height: 48, top: 0, overflow: 'hidden' },
  leftHalf: { left: 0 },
  rightHalf: { left: 24 },
  ringRotor: { width: 48, height: 48 },
  rightRotor: { left: -24 },
  leftStroke: { left: 0 },
  rightStroke: { left: -24 },
  ringCap: { position: 'absolute', top: 0, left: 22, width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },
});
