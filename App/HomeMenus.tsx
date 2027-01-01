import { displayDate, Icon, useEnvironment } from '@jobs-rn/shell';
import type { ComponentProps } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

type IconName = ComponentProps<typeof Icon>['name'];

export type DrawerRoute = 'Device' | 'CrashLogs' | 'Recent' | 'Settings';

const drawerRows = [
  { title: '用户信息', icon: 'id-card-outline', route: 'Device' },
  { title: '崩溃日志', icon: 'warning-outline', route: 'CrashLogs' },
  { title: '最近使用', icon: 'time-outline', route: 'Recent' },
  { title: '设置', icon: 'settings-outline', route: 'Settings' },
  { title: '关于', icon: 'information-circle-outline', route: undefined },
] as const satisfies ReadonlyArray<{ title: string; icon: IconName; route?: DrawerRoute }>;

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
        <Icon
          name={drawer ? 'list-outline' : selected ? 'ellipsis-horizontal-circle' : 'ellipsis-horizontal-circle-outline'}
          size={24}
          color={colors.text}
        />
      </View>
    </Pressable>
  );
}

export function HomeMenu({ expanded, onSearch, onToggleGroups, onSettings, maxWidth, maxHeight }: {
  expanded: boolean;
  onSearch: () => void;
  onToggleGroups: () => void;
  onSettings: () => void;
  maxWidth: number;
  maxHeight: number;
}) {
  const { colors, dark, t } = useEnvironment();
  const actions = [
    { id: 'search', title: '搜索 Demo', icon: 'search-outline', onPress: onSearch },
    { id: 'groups', title: expanded ? '全部收缩' : '全部展开', icon: expanded ? 'chevron-up' : 'chevron-down', onPress: onToggleGroups },
    { id: 'settings', title: '设置', icon: 'settings-outline', onPress: onSettings },
  ] as const satisfies ReadonlyArray<{ id: string; title: string; icon: IconName; onPress: () => void }>;
  return (
    <View
      testID="jobs-rn-home-menu"
      accessibilityViewIsModal
      style={[
        styles.menu,
        { maxWidth, maxHeight, backgroundColor: colors.menuSurface, borderColor: colors.menuBorder, shadowOpacity: dark ? 0.42 : 0.18 },
      ]}
    >
      <ScrollView bounces={false}>
        {actions.map(({ id, title, icon, onPress }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={t(title)}
            testID={'jobs-rn-menu-' + id}
            onPress={onPress}
            style={({ pressed }) => [styles.menuRow, pressed && { backgroundColor: colors.menuPressed }]}
          >
            <Icon name={icon} size={20} color={colors.text} />
            <Text style={[styles.menuTitle, { color: colors.text }]}>{t(title)}</Text>
          </Pressable>
        ))}
      </ScrollView>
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
      {drawerRows.map(({ title, icon, route }) => (
        <Pressable
          key={title}
          accessibilityRole="button"
          accessibilityLabel={t(title)}
          testID={route ? 'jobs-rn-drawer-' + route : 'jobs-rn-drawer-about'}
          onPress={route ? () => onRoute(route) : onAbout}
          style={({ pressed }) => [styles.drawerRow, pressed && { backgroundColor: colors.surface }]}
        >
          <Icon name={icon} size={24} color={colors.drawerIcon} />
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} ellipsizeMode="tail" style={[styles.drawerRowTitle, { color: colors.text }]}>
            {t(title)}
          </Text>
          <Icon name="chevron-forward" size={13} color={colors.disclosure} />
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
