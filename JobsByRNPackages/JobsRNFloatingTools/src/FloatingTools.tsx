import { useAudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, type GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { actionInset, actionSize, clockDragPosition, clockFrame, clockGesture, nearestDock, type ClockDock, type ClockPress } from './clockGesture';

const defaultColors = {
  floatingClock: '#1565C0', floatingJump: '#AA129C', floatingTimer: '#AC4900', accentText: '#FFFFFF',
};

export type FloatingToolsProps = {
  colors?: typeof defaultColors;
  tapSound: number;
  t: (key: string) => string;
  onHideClock: () => void;
  active: boolean;
  interactive: boolean;
  showClock: boolean;
  top: number;
  bottom: number;
  clockBottom?: number;
  onClock: () => void;
  onClockHeightChange?: (height: number) => void;
  onBounce: (selected: boolean) => void;
};

export function FloatingTools({
  colors = defaultColors, active, interactive, showClock, top, bottom, clockBottom = bottom, onClock, onClockHeightChange, onHideClock, onBounce, tapSound, t,
}: FloatingToolsProps) {
  const [clock, setClock] = useState(new Date());
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const rotation = useRef(new Animated.Value(0)).current;
  const selected = useRef(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [clockSize, setClockSize] = useState({ width: 0, height: 0 });
  const [clockOrigin, setClockOrigin] = useState<ClockDock>();
  const clockPress = useRef<ClockPress | undefined>(undefined);
  const offset = useRef(new Animated.ValueXY()).current;
  const area = { width: bounds.width, height: Math.max(0, bounds.height - clockBottom) };
  const { left: clockX, top: clockY, maxX, maxY } = clockFrame(clockSize, area, top, clockOrigin, bottom - clockBottom);

  useEffect(() => {
    onClockHeightChange?.(active && showClock && !clockOrigin ? clockSize.height : 0);
  }, [active, showClock, clockOrigin, clockSize.height, onClockHeightChange]);

  function cancelClockPress() {
    clockPress.current = undefined;
    offset.setValue({ x: 0, y: 0 });
  }

  function handleClockPress({ nativeEvent }: GestureResponderEvent, released: boolean) {
    const press = clockPress.current;
    if (!press) return;
    const action = clockGesture(press, nativeEvent);
    if (action.kind === 'cancel') return cancelClockPress();
    if (action.kind === 'drag') {
      press.dragging = true;
      const { left, top } = clockDragPosition(clockX + action.dx, clockY + action.dy, maxX, maxY);
      if (!released) return offset.setValue({ x: left - clockX, y: top - clockY });
      cancelClockPress();
      setClockOrigin(nearestDock(left, top, clockSize, area));
      return;
    }
    if (!released) return;
    cancelClockPress();
    if (action.kind === 'hide') onHideClock();
    else onClock();
  }

  useEffect(() => {
    if (!active || !interactive || !showClock || !foreground) cancelClockPress();
  }, [active, interactive, showClock, foreground]);
  useEffect(() => {
    cancelClockPress();
  }, [bounds.width, bounds.height, bottom, clockBottom, clockSize.width, clockSize.height, top]);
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
          maxWidth: Math.max(0, bounds.width - 30),
        }}>
          <View
            accessible accessibilityRole="button" accessibilityLabel={t('当前时间')} testID="floating-clock" style={[styles.clock, { backgroundColor: colors.floatingClock }]}
            accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={onClock}
            onLayout={({ nativeEvent }) => setClockSize(nativeEvent.layout)}
            onStartShouldSetResponder={() => true}
            onResponderGrant={({ nativeEvent }) => {
              clockPress.current = { x: nativeEvent.pageX, y: nativeEvent.pageY, start: nativeEvent.timestamp, dragging: false };
            }}
            onResponderStart={({ nativeEvent }) => { if (nativeEvent.touches.length > 1) cancelClockPress(); }}
            onResponderMove={(event) => handleClockPress(event, false)}
            onResponderRelease={(event) => handleClockPress(event, true)}
            onResponderTerminationRequest={() => !clockPress.current}
            onResponderTerminate={cancelClockPress}
          >
            <Text style={[styles.clockTitle, { color: colors.accentText }]}>{t('当前时间')}</Text>
            <Text style={[styles.clockValue, { color: colors.accentText }]}>{clock.toLocaleTimeString('en-GB', { hour12: false })}</Text>
          </View>
        </Animated.View>
      )}
      {active && <>
      <FuseButton colors={colors} bottom={bottom} active={foreground && interactive} tapSound={tapSound} t={t} onTap={() => {
        selected.current = !selected.current;
        onBounce(selected.current);
      }} />
      <Animated.View style={[styles.position, { right: actionInset, bottom, transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
        <Pressable testID="floating-timer" accessibilityRole="button" accessibilityLabel={t(running ? '暂停计时' : '继续计时')} onPress={() => setRunning(!running)} style={[styles.round, { backgroundColor: colors.floatingTimer }]}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.roundText, { color: colors.accentText }]}>{seconds}</Text>
        </Pressable>
      </Animated.View>
      </>}
    </View>
  );
}

type FuseButtonProps = Pick<FloatingToolsProps, 'colors' | 'bottom' | 'active' | 'tapSound' | 't'> & { onTap: () => void };

function FuseButton({ colors = defaultColors, bottom, active, onTap, tapSound, t }: FuseButtonProps) {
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
    <Animated.View style={[styles.position, { left: actionInset, bottom, transform: [{ scale }] }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('弹跳按钮')}
        delayLongPress={800} testID="floating-fuse" disabled={!active}
        onLongPress={ignite} onPressOut={extinguish} onPress={() => {
          void audio.seekTo(0).then(() => audio.play()).catch(() => {});
          onTap();
        }}
        style={[styles.round, { backgroundColor: colors.floatingJump }]}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.roundText, { color: colors.accentText }]}>{t('按')}</Text>
        <FuseRing color={colors.accentText} progress={progress} opacity={opacity} />
      </Pressable>
    </Animated.View>
  );
}

function FuseRing({ color, progress, opacity }: { color: string; progress: Animated.Value; opacity: Animated.Value }) {
  const rotation = (inputRange: number[], end: string) => ({
    rotate: progress.interpolate({ inputRange, outputRange: ['0deg', end], extrapolate: 'clamp' }),
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.ring, { opacity }]}>
      <View style={[styles.ringStroke, { borderColor: color }, styles.ringTrack]} />
      <View style={[styles.halfRing, styles.rightHalf]}>
        <Animated.View style={[styles.ringRotor, styles.rightRotor, { transform: [rotation([0, 0.5], '180deg')] }]}>
          <View style={[styles.halfRing, styles.leftHalf]}><View style={[styles.ringStroke, { borderColor: color }, styles.leftStroke]} /></View>
        </Animated.View>
      </View>
      <View style={[styles.halfRing, styles.leftHalf]}>
        <Animated.View style={[styles.ringRotor, { transform: [rotation([0.5, 1], '180deg')] }]}>
          <View style={[styles.halfRing, styles.rightHalf]}><View style={[styles.ringStroke, { borderColor: color }, styles.rightStroke]} /></View>
        </Animated.View>
      </View>
      <Animated.View style={[styles.ringRotor, { transform: [rotation([0, 1], '360deg')] }]}>
        <View style={[styles.ringCap, { backgroundColor: color }]} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clock: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center' },
  clockTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  clockValue: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  position: { position: 'absolute' },
  round: { width: actionSize, height: actionSize, borderRadius: actionSize / 2, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 17 },
  ring: { position: 'absolute', left: 1, top: 1, width: 48, height: 48 },
  ringStroke: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 4 },
  ringTrack: { opacity: 0.22 },
  halfRing: { position: 'absolute', width: 24, height: 48, top: 0, overflow: 'hidden' },
  leftHalf: { left: 0 },
  rightHalf: { left: 24 },
  ringRotor: { width: 48, height: 48 },
  rightRotor: { left: -24 },
  leftStroke: { left: 0 },
  rightStroke: { left: -24 },
  ringCap: { position: 'absolute', top: 0, left: 22, width: 4, height: 4, borderRadius: 2 },
});
