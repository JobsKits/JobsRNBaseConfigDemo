import { displayDate, useEnvironment } from '@jobs-rn/shell';
import type { ComponentProps } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { SystemSymbol } from './CatalogIcon';

type SymbolName = ComponentProps<typeof SystemSymbol>['name'];
type FallbackIcon = ComponentProps<typeof SystemSymbol>['fallback'];

export type DrawerRoute = 'Device' | 'CrashLogs' | 'Recent' | 'Settings';

const drawerRows = [
  { title: '用户信息', symbol: 'person.text.rectangle', fallback: 'id-card-outline', route: 'Device' },
  { title: '崩溃日志', symbol: 'exclamationmark.triangle', fallback: 'warning-outline', route: 'CrashLogs' },
  { title: '最近使用', symbol: 'clock.arrow.circlepath', fallback: 'time-outline', route: 'Recent' },
  { title: '设置', symbol: 'gearshape', fallback: 'settings-outline', route: 'Settings' },
  { title: '关于', symbol: 'info.circle', fallback: 'information-circle-outline', route: undefined },
] as const satisfies ReadonlyArray<{ title: string; symbol: SymbolName; fallback: FallbackIcon; route?: DrawerRoute }>;

export function HomeMenuButton({ drawer = false, label, selected, onPress }: {
  drawer?: boolean;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: selected }}
      testID={drawer ? 'jobs-rn-drawer-button' : 'jobs-rn-menu-button'}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.headerButton,
        drawer && styles.drawerButton,
        { borderColor: colors.menuTriggerBorder, backgroundColor: pressed ? colors.surface : colors.background },
      ]}
    >
      <View style={[
        styles.buttonInner,
        drawer && { backgroundColor: colors.drawerHandle },
      ]}>
        <SystemSymbol
          name={drawer ? 'list.bullet' : selected ? 'ellipsis.circle.fill' : 'ellipsis.circle'}
          fallback={drawer ? 'list-outline' : 'ellipsis-horizontal-circle-outline'}
          size={24}
          color={colors.text}
        />
      </View>
    </Pressable>
  );
}

export function HomeMenu({ expanded, onSearch, onToggleGroups, onSettings, maxWidth }: {
  expanded: boolean;
  onSearch: () => void;
  onToggleGroups: () => void;
  onSettings: () => void;
  maxWidth: number;
}) {
  const { colors, dark, t } = useEnvironment();
  const actions = [
    { id: 'search', title: '搜索 Demo', symbol: 'magnifyingglass', fallback: 'search-outline', onPress: onSearch },
    { id: 'groups', title: expanded ? '全部收缩' : '全部展开', symbol: expanded ? 'chevron.up' : 'chevron.down', fallback: expanded ? 'chevron-up' : 'chevron-down', onPress: onToggleGroups },
    { id: 'settings', title: '设置', symbol: 'gearshape', fallback: 'settings-outline', onPress: onSettings },
  ] as const satisfies ReadonlyArray<{ id: string; title: string; symbol: SymbolName; fallback: FallbackIcon; onPress: () => void }>;
  return (
    <View
      testID="jobs-rn-home-menu"
      accessibilityViewIsModal
      style={[
        styles.menu,
        { maxWidth, backgroundColor: colors.menuSurface, borderColor: colors.menuBorder, shadowOpacity: dark ? 0.42 : 0.18 },
      ]}
    >
      {actions.map(({ id, title, symbol, fallback, onPress }) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={t(title)}
          testID={'jobs-rn-menu-' + id}
          onPress={onPress}
          style={({ pressed }) => [styles.menuRow, pressed && { backgroundColor: colors.menuPressed }]}
        >
          <SystemSymbol name={symbol} fallback={fallback} size={20} color={colors.text} />
          <Text style={[styles.menuTitle, { color: colors.text }]}>{t(title)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function HomeDrawer({ image, onRoute, onAbout }: {
  image: ImageSourcePropType;
  onRoute: (route: DrawerRoute) => void;
  onAbout: () => void;
}) {
  const { colors, prefs, t } = useEnvironment();
  return (
    <ScrollView showsVerticalScrollIndicator={false} testID="jobs-rn-home-drawer">
      <View style={styles.drawerIdentity}>
        <Image source={image} style={styles.drawerIcon} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[styles.drawerDate, { color: colors.drawerDate }]}
        >
          {displayDate(new Date(prefs.installDate))}
        </Text>
      </View>
      {drawerRows.map(({ title, symbol, fallback, route }) => (
        <Pressable
          key={title}
          accessibilityRole="button"
          accessibilityLabel={t(title)}
          testID={route ? 'jobs-rn-drawer-' + route : 'jobs-rn-drawer-about'}
          onPress={route ? () => onRoute(route) : onAbout}
          style={({ pressed }) => [styles.drawerRow, pressed && { backgroundColor: colors.surface }]}
        >
          <SystemSymbol name={symbol} fallback={fallback} size={24} color={colors.drawerIcon} />
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} ellipsizeMode="tail" style={[styles.drawerRowTitle, { color: colors.text }]}>
            {t(title)}
          </Text>
          <SystemSymbol name="chevron.right" fallback="chevron-forward" size={13} color={colors.disclosure} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerButton: { width: 54, minHeight: 44, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, justifyContent: 'center', alignItems: 'center' },
  drawerButton: { width: 60 },
  buttonInner: { justifyContent: 'center', alignItems: 'center', width: 50, height: 34, borderRadius: 19 },
  menu: {
    position: 'absolute', zIndex: 30, right: 16, top: -1, minWidth: 164,
    borderRadius: 8, borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 8,
  },
  menuRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 8 },
  menuTitle: { fontSize: 16, flexShrink: 1 },
  drawerIdentity: { minHeight: 110, alignItems: 'center', gap: 8, paddingTop: 16, paddingHorizontal: 12 },
  drawerIcon: { width: 52, height: 52, borderRadius: 12 },
  drawerDate: { maxWidth: '100%', fontSize: 12, fontVariant: ['tabular-nums'], textAlign: 'center' },
  drawerRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, gap: 16 },
  drawerRowTitle: { flex: 1, minWidth: 0, fontSize: 15 },
});
