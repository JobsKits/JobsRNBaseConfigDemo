import { Icon, useEnvironment } from '@jobs-rn/shell';
import type { CatalogEntry } from '@jobs-rn/catalog';
import { useFonts } from 'expo-font';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Animated, AppState, Easing, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { routeIcon } from './catalog';

type IconName = ComponentProps<typeof Icon>['name'];

export function SystemSymbol({ name, fallback, size = 22, color }: {
  name: SFSymbol;
  fallback: IconName;
  size?: number;
  color?: string;
}) {
  const { colors } = useEnvironment();
  const otherPlatforms = <Icon name={fallback} size={size} color={color} />;
  if (Platform.OS !== 'ios') return otherPlatforms;
  return <SymbolView name={name} size={size} tintColor={color ?? colors.text} fallback={otherPlatforms} />;
}

// RootFoldTableCell uses these JobsIconfont glyphs alongside its SF Symbol map.
const glyphs: Readonly<Record<string, string>> = {
  JobsMicroApplicationDemoVC: '\uE602',
  JobsMultiSessionDemoVC: '\uE601',
  JobsMPaaSDemoVC: '\uE60C',
  JobsSandboxDemoVC: '\uE60A',
  JobsPWADemoVC: '\uE603',
  JobsIconfontDemoListVC: '\uE60C',
  JobsSceneDelegateDemoVC: '\uE601',
};
const nativeFallback: SFSymbol = 'questionmark.square.dashed';
const usesNativeFallback = new Set([
  'JobsAppJumpDemoVC',
  'JobsARKitDemoVC',
  'JobsVoicePlaybackDemoVC',
  'JobsAvatarHistoryDemoVC',
]);
const compactImages: Readonly<Record<string, number>> = {
  JobsCoreDataDemoVC: require('../Assets/CatalogIcons/core-data.png'),
  JobsDeviceGuardDemoVC: require('../Assets/CatalogIcons/device-guard.png'),
};
const fontName = 'iconfontyyy';
const glyphFont = { [fontName]: require('../Assets/CatalogIcons/JobsIconfontSample.ttf') };
const catalogTint = (dark: boolean) => dark ? '#98989F' : '#8E8E93';

function CatalogGlyph({ value, color, fallback }: { value: string; color: string; fallback: IconName }) {
  const [loaded] = useFonts(glyphFont);
  if (!loaded) return <Icon name={fallback} color={color} />;
  return <Text accessible={false} allowFontScaling={false} style={{ color, fontFamily: fontName, fontSize: 22 }}>{value}</Text>;
}

export function CatalogIcon({ item }: { item: CatalogEntry }) {
  const { colors, dark } = useEnvironment();
  const id = item.swiftType ?? item.id;
  const fallback = routeIcon(item);
  const tint = catalogTint(dark);
  const glyph = glyphs[id];
  const asset = compactImages[id];
  if (glyph) return <CatalogGlyph value={glyph} color={dark ? '#0A84FF' : '#0096FF'} fallback={fallback} />;
  if (asset) return <Image source={asset} style={{ width: 18, height: 18, tintColor: tint }} resizeMode="contain" />;
  if (id === 'JobsDebugPanelDemoVC') {
    return <Image source={require('../Assets/CatalogIcons/debug-panel.png')} style={{ width: 24, height: 24 }} resizeMode="contain" />;
  }
  const symbol = usesNativeFallback.has(id) ? nativeFallback : (item.icon as SFSymbol | undefined) ?? nativeFallback;
  return <SystemSymbol name={symbol} fallback={fallback} color={Platform.OS === 'ios' ? tint : colors.accent} size={24} />;
}

const progressDemos = new Set(['JobsSysProgressDemoVC', 'JobsProgressDemoVC']);

export function catalogTitleIcon(item: CatalogEntry, active: boolean, reduceMotion: boolean) {
  if (item.id === 'ClockDemoVC') return <ClockTitleIcon active={active && !reduceMotion} />;
  if (progressDemos.has(item.id)) return <ChargingTitleIcon active={active && !reduceMotion} reduceMotion={reduceMotion} />;
  return undefined;
}

function useIconActive(active: boolean) {
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);
  return active && foreground;
}

function ClockTitleIcon({ active }: { active: boolean }) {
  const { dark } = useEnvironment();
  const running = useIconActive(active);
  const rotation = useRef(new Animated.Value(0)).current;
  const color = catalogTint(dark);
  useEffect(() => {
    if (!running) return;
    const motion = Animated.loop(Animated.timing(rotation, {
      toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    motion.start();
    return () => motion.stop();
  }, [rotation, running]);
  return (
    <View accessible={false} pointerEvents="none" style={styles.inlineIcon}>
      <View style={[styles.clockFace, { borderColor: color }]} />
      <View style={[styles.hourRotor, styles.handRotor]}>
        <View style={[styles.hourHand, { backgroundColor: color }]} />
      </View>
      <Animated.View style={[styles.handRotor, { transform: [{
        rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
      }] }]}>
        <View style={[styles.minuteHand, { backgroundColor: color }]} />
      </Animated.View>
      <View style={[styles.clockDot, { backgroundColor: color }]} />
    </View>
  );
}

const segmentHeights = [8, 13, 18];

function ChargingTitleIcon({ active, reduceMotion }: { active: boolean; reduceMotion: boolean }) {
  const { dark } = useEnvironment();
  const running = useIconActive(active);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setPhase((value) => (value + 1) % segmentHeights.length), 450);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <View accessible={false} pointerEvents="none" style={[styles.inlineIcon, styles.segments]}>
      {segmentHeights.map((height, index) => {
        const charged = reduceMotion || index <= phase;
        return <View key={height} style={[styles.segment, {
          height, backgroundColor: charged ? (dark ? '#30D158' : '#34C759') : catalogTint(dark), opacity: charged ? 1 : 0.35,
        }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  inlineIcon: { width: 22, height: 22 },
  clockFace: { width: 22, height: 22, borderWidth: 1.65, borderRadius: 11, opacity: 0.72 },
  handRotor: StyleSheet.absoluteFill,
  hourRotor: { transform: [{ rotate: '-60deg' }] },
  hourHand: { position: 'absolute', left: 10.2, top: 6.2, height: 5.6, width: 1.65, borderRadius: 1 },
  minuteHand: { position: 'absolute', left: 10.4, top: 3.5, height: 8.1, width: 1.2, borderRadius: 1 },
  clockDot: { position: 'absolute', left: 9.8, top: 9.8, width: 2.4, height: 2.4, borderRadius: 1.2 },
  segments: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3 },
  segment: { width: 5, borderRadius: 1.5 },
});
