import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View, type ImageSourcePropType } from 'react-native';
import { useEnvironment } from './preferences';
import type { AppColors } from './theme-colors';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({ name, color, size = 22 }: { name: IconName; color?: string; size?: number }) {
  const { colors } = useEnvironment();
  return <Ionicons name={name} size={size} color={color ?? colors.text} />;
}

export function ThemedSwitch({ colors, value, ...props }: {
  colors: Pick<AppColors, 'accent' | 'accentText' | 'border' | 'text'>;
  value: boolean;
  accessibilityLabel: string;
  onValueChange: (next: boolean) => void;
}) {
  // RN Web 开启时单独读取 activeThumbColor，原生端仅使用 thumbColor。
  const web = Platform.OS === 'web' ? { activeThumbColor: colors.accentText } : {};
  return (
    <Switch
      {...props}
      {...web}
      value={value}
      trackColor={{ false: colors.border, true: colors.accent }}
      ios_backgroundColor={colors.border}
      thumbColor={value ? colors.accentText : colors.text}
    />
  );
}

export function HeaderButton({ icon, label, onPress, selected }: {
  icon: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { expanded: selected }}
      testID={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.headerButton,
        { borderColor: colors.border, backgroundColor: (selected || pressed) ? colors.surface : colors.background },
      ]}
    >
      <Icon name={icon} size={24} />
    </Pressable>
  );
}

export function Header({ title, subtitle, image, leading, trailing, compact = false }: {
  title: string;
  subtitle?: string;
  image?: ImageSourcePropType;
  leading?: ReactNode;
  trailing?: ReactNode;
  compact?: boolean;
}) {
  const { colors } = useEnvironment();
  return (
    <View style={[styles.header, compact && styles.compactHeader, { backgroundColor: colors.background }]}>
      <View style={styles.headerSide}>{leading}</View>
      <View style={styles.headerCenter}>
        <View style={styles.headerTitleRow}>
          {image && <Image source={image} style={styles.headerImage} />}
          <Text accessibilityRole="header" style={[styles.headerTitle, compact && styles.compactHeaderTitle, { color: colors.text }]}>{title}</Text>
        </View>
        {subtitle && <Text style={[styles.headerSubtitle, compact && styles.compactHeaderSubtitle, { color: colors.muted }]}>{subtitle}</Text>}
      </View>
      <View style={styles.headerSide}>{trailing}</View>
    </View>
  );
}

export function searchKey(value: string) {
  return value.normalize('NFKC').toLowerCase();
}

export function Highlight({ text, search }: { text: string; search?: string }) {
  const { colors } = useEnvironment();
  const term = searchKey(search?.trim() ?? '');
  if (!term) return <>{text}</>;
  const lower = searchKey(text);
  if (!lower.includes(term)) return <>{text}</>;

  // 兼容字符展开或组合后，匹配下标可能不再是原文的下标。
  const offsets: number[] = [];
  if (lower.length !== text.length) {
    for (const part of text.matchAll(/.\p{M}*/gsu)) {
      for (let i = 0; i < searchKey(part[0]).length; i++) offsets.push(part.index);
    }
  }
  const original = (index: number) => offsets.length ? offsets[index] ?? text.length : index;
  const pieces: ReactNode[] = [];
  let cursor = 0;
  let match = lower.indexOf(term, cursor);
  while (match !== -1) {
    const start = original(match);
    let end = match + term.length;
    while (end < lower.length && original(end) === original(end - 1)) end++;
    pieces.push(text.slice(cursor, start));
    pieces.push(
      <Text key={match} style={{ color: colors.highlightText, backgroundColor: colors.highlight }}>
        {text.slice(start, original(end))}
      </Text>,
    );
    cursor = original(end);
    match = lower.indexOf(term, end);
  }
  pieces.push(text.slice(cursor));
  return <>{pieces}</>;
}

export function ListRow({ title, subtitle, icon = 'apps-outline', leading, titleLeading, action, onPress, onLongPress, search, separate = true, compact = false, testID }: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  leading?: ReactNode;
  titleLeading?: ReactNode;
  action?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  search?: string;
  separate?: boolean;
  compact?: boolean;
  testID?: string;
}) {
  const { colors, prefs } = useEnvironment();
  const marquess = compact && !search && (prefs.rowTextMode === '连续跑马灯' || prefs.rowTextMode === '左右来回滚动');
  const truncates = compact && prefs.rowTextMode !== '一般模式';
  const scales = compact && prefs.rowTextMode === '缩小字体模式';
  const titleView = marquess ? (
    <MarqueeTitle title={title} pingPong={prefs.rowTextMode === '左右来回滚动'} />
  ) : (
    <Text numberOfLines={truncates ? 1 : undefined} adjustsFontSizeToFit={scales} minimumFontScale={0.75} style={[styles.rowTitle, { color: colors.text }]}>
      <Highlight text={title} search={search} />
    </Text>
  );
  return (
    <View style={styles.rowContainer}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={onPress ? [title, subtitle].filter(Boolean).join(', ') : undefined}
        testID={testID}
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.border }]}
      >
        <View style={styles.rowIcon}>{leading ?? <Icon name={icon} color={colors.accent} />}</View>
        <View style={styles.rowBody}>
          {titleLeading ? (
            <View style={styles.rowTitleWithIcon}>
              {titleLeading}
              <View style={styles.rowTitleContent}>{titleView}</View>
            </View>
          ) : titleView}
          {subtitle && (
            <Text style={[styles.rowSubtitle, { color: colors.muted }]}>
              <Highlight text={subtitle} search={search} />
            </Text>
          )}
        </View>
        {onPress && !action && <Icon name="chevron-forward" color={colors.muted} size={17} />}
        {action}
      </Pressable>
      {separate && <View style={[styles.rowRule, { backgroundColor: colors.border }]} />}
    </View>
  );
}

function MarqueeTitle({ title, pingPong }: { title: string; pingPong: boolean }) {
  const { colors } = useEnvironment();
  const [available, setAvailable] = useState(0);
  const [width, setWidth] = useState(0);
  const position = useRef(new Animated.Value(0)).current;
  const distance = Math.max(0, width - available);
  useEffect(() => {
    position.setValue(0);
    if (!available || distance < 2) return;
    const travel = (toValue: number) => Animated.timing(position, {
      toValue, duration: Math.max(1000, distance * 26), easing: Easing.linear,
      useNativeDriver: true, isInteraction: false,
    });
    const parts = [Animated.delay(900), travel(pingPong ? -distance : -width - 24), Animated.delay(450)];
    if (pingPong) parts.push(travel(0));
    const loop = Animated.loop(Animated.sequence(parts));
    loop.start();
    return () => loop.stop();
  }, [available, width, distance, pingPong, position]);
  return (
    <View onLayout={(event) => setAvailable(event.nativeEvent.layout.width)} style={styles.marquee}>
      <Text numberOfLines={1} style={[styles.rowTitle, { color: colors.text, opacity: distance > 1 ? 0 : 1 }]}>{title}</Text>
      <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.marqueeContent, { opacity: distance > 1 ? 1 : 0, transform: [{ translateX: position }] }]}>
        <Text numberOfLines={1} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
        {!pingPong && <Text numberOfLines={1} style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>}
      </Animated.View>
    </View>
  );
}

export function GroupTitle({ title, search, count, status, number, expanded, chevron, onPress, onLongPress, testID }: {
  title: string;
  search?: string;
  count: number;
  status: string;
  number: number;
  expanded: boolean;
  chevron?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  testID?: string;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'header'}
      accessibilityState={onPress ? { expanded } : undefined}
      accessibilityLabel={`${number}, ${title} (${count}), ${status}`}
      onPress={onPress}
      onLongPress={onLongPress}
      testID={testID}
      style={({ pressed }) => [styles.group, pressed && { backgroundColor: colors.border }]}
    >
      <View style={[styles.badge, { borderColor: colors.accent }]}>
        <Text allowFontScaling={false} style={[styles.badgeText, { color: colors.accent }]}>{number}</Text>
      </View>
      <View style={styles.groupBody}>
        <View style={styles.groupLabel}>
          <Text style={[styles.groupTitle, styles.groupName, { color: colors.text }]}>
            <Highlight text={title} search={search} />
          </Text>
          <Text numberOfLines={1} style={[styles.groupTitle, { color: colors.text, minWidth: 24, flexShrink: 0 }]}>({count})</Text>
        </View>
        <Text style={[styles.groupStatus, { color: colors.muted }]}>{status}</Text>
      </View>
      {chevron}
    </Pressable>
  );
}

export function Empty({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useEnvironment();
  return (
    <View style={styles.empty}>
      <Icon name="file-tray-outline" size={34} color={colors.accent} />
      <Text style={[styles.rowTitle, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      {subtitle && <Text style={[styles.rowSubtitle, { color: colors.muted, textAlign: 'center' }]}>{subtitle}</Text>}
    </View>
  );
}

export function Panel({ open, anchor, height, children }: {
  open: boolean;
  anchor: { left?: number; right?: number; top: number; width: number };
  height: number;
  children: ReactNode;
}) {
  const { colors } = useEnvironment();
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const motion = Animated.timing(value, {
      toValue: open ? height : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    motion.start();
    return () => motion.stop();
  }, [value, open, height]);
  return (
    <Animated.View
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      pointerEvents={open ? 'auto' : 'none'}
      style={[styles.panel, anchor, {
        height: value, backgroundColor: colors.raised, borderColor: colors.border,
        borderWidth: open ? StyleSheet.hairlineWidth : 0, elevation: open ? 10 : 0,
      }]}
    >
      <ScrollView bounces={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 62, paddingVertical: 6, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', columnGap: 6 },
  compactHeader: { minHeight: 44, paddingVertical: 0 },
  compactHeaderTitle: { fontWeight: '500' },
  compactHeaderSubtitle: { fontSize: 10 },
  headerSide: { flexBasis: 60, alignItems: 'center', justifyContent: 'center' },
  headerButton: { width: 54, minHeight: 44, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, minWidth: 0, alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  headerImage: { width: 20, height: 20, borderRadius: 5 },
  headerTitle: { fontSize: 17, fontWeight: '600', flexShrink: 1, textAlign: 'center' },
  headerSubtitle: { fontSize: 11, textAlign: 'center' },
  group: { minHeight: 64, paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 9 },
  badge: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  badgeText: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  groupBody: { flex: 1, gap: 4 },
  groupLabel: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  groupTitle: { fontSize: 16, fontWeight: '500' },
  groupName: { flexShrink: 1 },
  groupStatus: { fontSize: 13 },
  rowContainer: { position: 'relative' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  rowBody: { flex: 1, minWidth: 0, gap: 3 },
  rowIcon: { width: 30, alignItems: 'center' },
  rowTitle: { fontSize: 17 },
  rowTitleWithIcon: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  rowTitleContent: { flex: 1, minWidth: 0 },
  marquee: { overflow: 'hidden' },
  marqueeContent: { position: 'absolute', top: 0, left: 0, width: 2400, flexDirection: 'row', gap: 24 },
  rowSubtitle: { fontSize: 12 },
  rowRule: { height: StyleSheet.hairlineWidth, position: 'absolute', left: 58, right: 8, bottom: 0 },
  empty: { flex: 1, minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 20 },
  panel: { position: 'absolute', zIndex: 30, overflow: 'hidden', borderRadius: 12 },
});
