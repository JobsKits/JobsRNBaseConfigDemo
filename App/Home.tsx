import { SocialDemo } from '@jobs-rn/social';
import { translateCatalogText, type CatalogEntry } from '@jobs-rn/catalog';
import { displayDate, GroupTitle, Header, HeaderButton, Icon, ListRow, Panel, useEnvironment } from '@jobs-rn/shell';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Animated, BackHandler, Image, PanResponder, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { entries, groups, orderedGroups, routeIcon, splitTitle } from './catalog';
import type { StackRoutes } from './navigation';
import { FloatingTools } from './FloatingTools';
import { QuickPreferences } from './QuickPreferences';

export const appIcon = require('../Assets/icon.png');

type HomeProps = NativeStackScreenProps<StackRoutes, 'Home'>;

export function Home({ navigation }: HomeProps) {
  const { colors, locale, prefs, update, t } = useEnvironment();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(groups[0] ? [groups[0].id] : []));
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [reorder, setReorder] = useState(false);
  const [catalogStart, setCatalogStart] = useState(62);
  const scrollOffset = useRef(0);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'demo' | 'messages' | 'me'>('demo');
  const [openedMessages, setOpenedMessages] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const departing = useRef(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const shownGroups = orderedGroups(prefs.order);
  const drawerWidth = width * 0.5;
  const drawerProgress = useRef(new Animated.Value(0)).current;
  const isFocused = useIsFocused();
  const drawerGesture = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, move) => {
      return (drawer || move.x0 <= 24) && Math.abs(move.dx) > 16 && Math.abs(move.dx) > Math.abs(move.dy) * 1.5
        && (drawer ? move.dx < 0 : move.dx > 0);
    },
    onPanResponderRelease: (_, move) => {
      if (Math.abs(move.dx) >= 40 || Math.abs(move.vx) > 0.45) {
        setMenu(false);
        setDrawer(move.dx > 0);
      }
    },
  });

  useEffect(() => {
    const motion = Animated.timing(drawerProgress, { toValue: drawer ? 1 : 0, duration: 240, useNativeDriver: true });
    motion.start();
    return () => motion.stop();
  }, [drawer, drawerProgress]);

  useEffect(() => () => clearTimeout(refreshTimer.current), []);
  useFocusEffect(useCallback(() => {
    if (departing.current) {
      departing.current = false;
      if (prefs.collapseOnReturn) setExpanded(new Set());
      if (prefs.returnToTop) {
        scroll.current?.scrollTo({ y: 0, animated: false });
        setRefreshing(true);
        clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(() => setRefreshing(false), 300);
      }
    }
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawer) { setDrawer(false); return true; }
      if (menu) { setMenu(false); return true; }
      if (reorder) { setReorder(false); return true; }
      return false;
    });
    return () => back.remove();
  }, [drawer, menu, prefs.collapseOnReturn, prefs.returnToTop, reorder]));

  if (!prefs.tabEntry && tab !== 'demo') setTab('demo');
  const pinned = prefs.pinned.map((id) => entries.get(id)).filter((item) => item !== undefined);
  const offset = pinned.length ? 1 : 0;
  const translate = (title: string) => splitTitle(translateCatalogText(title, locale));
  const openDemo = (item: CatalogEntry) => {
    departing.current = true;
    navigation.push('Demo', { id: item.id });
  };
  const openDrawerRoute = (route: 'Recent' | 'Device' | 'Settings') => {
    setDrawer(false);
    navigation.navigate(route);
  };
  const togglePin = (item: CatalogEntry) => {
    const pinnedHere = prefs.pinned.includes(item.id);
    Alert.alert(translate(item.title), undefined, [
      { text: t('取消'), style: 'cancel' },
      {
        text: t(pinnedHere ? '取消置顶' : '置顶'),
        onPress: () => {
          update((old) => ({ pinned: pinnedHere ? old.pinned.filter((id) => id !== item.id) : [...old.pinned, item.id] }));
          if (!pinnedHere) {
            scroll.current?.scrollTo({ y: 0, animated: true });
            return;
          }
          const group = groups.find((value) => value.children?.some(({ id }) => id === item.id));
          if (group) setExpanded((old) => new Set([...old, group.id]));
        },
      },
    ]);
  };
  const toggleGroup = (id: string) => {
    setExpanded((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const moveGroup = (id: string, distance: number) => {
    const ids = shownGroups.map((entry) => entry.id);
    const previous = ids.indexOf(id);
    const lastMovable = shownGroups.at(-1)?.title === '其他' ? ids.length - 2 : ids.length - 1;
    if (previous < 0 || previous > lastMovable) return;
    const next = Math.min(lastMovable, Math.max(0, previous + distance));
    if (next === previous) return;
    ids.splice(previous, 1);
    ids.splice(next, 0, id);
    update({ order: ids });
  };

  const renderItem = (item: CatalogEntry, index: number, siblings: readonly CatalogEntry[]) => (
    <View key={item.id}>
      {item.section && (index === 0 || item.section !== siblings[index - 1]?.section) && (
        <Text style={[styles.subsection, { color: colors.muted }]}>{translate(item.section)}</Text>
      )}
      <ListRow
        title={translate(item.title)}
        icon={routeIcon(item)}
        onPress={() => openDemo(item)}
        onLongPress={() => togglePin(item)}
        compact
        testID={'demo-' + item.id}
      />
    </View>
  );

  return (
    <View style={[styles.page, { backgroundColor: colors.background, paddingTop: insets.top }]} {...drawerGesture.panHandlers}>
      <Animated.View style={[styles.page, prefs.drawerMode === 'following' && {
        transform: [{ translateX: drawerProgress.interpolate({ inputRange: [0, 1], outputRange: [0, drawerWidth] }) }],
      }]} accessibilityElementsHidden={drawer}>
        <Header
          title={t(tab === 'messages' ? '消息' : tab === 'me' ? '我的' : '功能实验室')}
          subtitle={tab === 'demo' ? 'JobsRNBaseConfigDemo' : undefined}
          image={tab === 'demo' ? appIcon : undefined}
          leading={<HeaderButton icon="list-outline" label={t('侧滑菜单')} selected={drawer} onPress={() => { setMenu(false); setDrawer(true); }} />}
          trailing={<HeaderButton icon="ellipsis-horizontal-circle-outline" label={t('功能菜单')} selected={menu} onPress={() => setMenu(!menu)} />}
        />
        <View style={styles.page} onLayout={({ nativeEvent }) => setCatalogStart(nativeEvent.layout.y)}>
          {tab === 'demo' && (
            <ScrollView
              ref={scroll}
              testID="jobs-rn-home-catalog"
              onScroll={({ nativeEvent }) => { scrollOffset.current = nativeEvent.contentOffset.y; }}
              scrollEventThrottle={64}
              contentContainerStyle={[styles.catalog, { paddingBottom: Math.max(insets.bottom, 16) }]}
              refreshControl={
                <RefreshControl refreshing={refreshing} tintColor={colors.accent} onRefresh={() => {
                  setRefreshing(true);
                  clearTimeout(refreshTimer.current);
                  refreshTimer.current = setTimeout(() => setRefreshing(false), 300);
                }} />
              }
            >
              {reorder && (
                <Pressable accessibilityRole="button" onPress={() => setReorder(false)} style={styles.done}>
                  <Text style={{ color: colors.accent, fontWeight: '600' }}>{t('完成')}</Text>
                </Pressable>
              )}
              {pinned.length > 0 && (
                <View style={[styles.group, { backgroundColor: colors.surface }]}>
                  <GroupTitle title={`${t('置顶')} (${pinned.length})`} status={`${pinned.length} Demo · ${t('已置顶')}`} number={1} expanded onPress={() => {}} />
                  {pinned.map(renderItem)}
                </View>
              )}
              {shownGroups.map((group, i) => {
                const children = group.children?.filter((item) => !prefs.pinned.includes(item.id)) ?? [];
                const groupExpanded = expanded.has(group.id) && !reorder;
                return (
                  <View key={group.id} style={[styles.group, { backgroundColor: colors.surface }]}>
                    <GroupTitle
                      title={`${translate(group.title)} (${children.length})`}
                      status={`${children.length} Demo · ${t(groupExpanded ? '已展开' : '点击展开')}`}
                      number={i + offset + 1}
                      expanded={groupExpanded}
                      testID={'group-' + group.id}
                      onPress={() => reorder ? undefined : toggleGroup(group.id)}
                      onLongPress={() => setReorder(true)}
                    />
                    {reorder && group.title !== '其他' && (
                      <GroupPosition onMove={(distance) => moveGroup(group.id, distance)} />
                    )}
                    {groupExpanded && <View style={styles.groupRows}>{children.map(renderItem)}</View>}
                  </View>
                );
              })}
            </ScrollView>
          )}
          {openedMessages && prefs.tabEntry && (
            <View style={[styles.page, tab !== 'messages' && { display: 'none' }]}>
              <SocialDemo id="MessageListDemoVC" />
            </View>
          )}
          {tab === 'me' && (
            <View style={styles.catalog}>
              <ListRow title={t('最近浏览')} icon="time-outline" onPress={() => navigation.navigate('Recent')} />
              <ListRow title={t('用户与设备信息')} icon="information-circle-outline" onPress={() => navigation.navigate('Device')} />
              <ListRow title={t('设置')} icon="settings-outline" onPress={() => navigation.navigate('Settings')} />
            </View>
          )}
          {prefs.tabEntry && (
            <View style={[styles.tabs, { borderColor: colors.border, paddingBottom: insets.bottom }]}>
              {([
                ['demo', 'Demo', 'flask-outline'],
                ['messages', '消息', 'chatbubble-outline'],
                ['me', '我的', 'person-outline'],
              ] as const).map(([id, label, icon]) => (
                <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === id }} key={id} onPress={() => { if (id === 'messages') setOpenedMessages(true); setTab(id); }} style={styles.tab}>
                  <Icon name={icon} size={22} color={tab === id ? colors.accent : colors.muted} />
                  <Text style={{ color: tab === id ? colors.accent : colors.muted }}>{t(label)}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {menu && <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, { zIndex: 20 }]} onPress={() => setMenu(false)} />}
          <Panel open={menu} anchor={{ right: 15, top: 0, width: Math.min(width - 30, 230) }} height={222}>
            <QuickPreferences onSelection={() => setMenu(false)} />
            <ListRow title={t('搜索 Demo')} icon="search-outline" action={<View />} onPress={() => { setMenu(false); navigation.navigate('Search'); }} />
            <ListRow title={t(expanded.size ? '全部收缩' : '全部展开')} icon={expanded.size ? 'chevron-up' : 'chevron-down'} action={<View />} onPress={() => {
              setExpanded(expanded.size ? new Set() : new Set(shownGroups.map((item) => item.id)));
              setMenu(false);
            }} />
            <ListRow title={t('设置')} icon="settings-outline" action={<View />} separate={false} onPress={() => { setMenu(false); navigation.navigate('Settings'); }} />
          </Panel>
        </View>
        <FloatingTools
          active={tab === 'demo' && isFocused && !reorder && !drawer && !menu}
          showClock={prefs.showClock}
          top={catalogStart}
          bottom={insets.bottom + (prefs.tabEntry ? 55 : 8)}
          onClock={() => navigation.navigate('WorldClock')}
          onBounce={() => {
            if (scrollOffset.current <= 24) scroll.current?.scrollToEnd({ animated: true });
            else scroll.current?.scrollTo({ y: 0, animated: true });
          }}
        />
      </Animated.View>
      {drawer && (
        <Pressable accessibilityLabel={t('关闭侧滑菜单')} onPress={() => setDrawer(false)} style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, zIndex: 39 }]} />
      )}
      <Animated.View
        pointerEvents={drawer ? 'auto' : 'none'}
        accessibilityElementsHidden={!drawer}
        importantForAccessibility={drawer ? 'auto' : 'no-hide-descendants'}
        style={[styles.drawer, {
          width: drawerWidth, backgroundColor: colors.background, paddingTop: insets.top + 8,
          paddingBottom: insets.bottom,
          transform: [{ translateX: drawerProgress.interpolate({ inputRange: [0, 1], outputRange: [-drawerWidth, 0] }) }],
        }]}
      >
        <ScrollView contentContainerStyle={styles.drawerContent}>
          <View style={styles.drawerIdentity}>
            <Image source={appIcon} style={styles.drawerIcon} />
            <Text style={[styles.drawerTitle, { color: colors.text }]}>Jobs RN Demo</Text>
            <Text style={{ color: colors.muted }}>{displayDate(new Date(prefs.installDate))}</Text>
          </View>
          <ListRow title={t('最近浏览')} icon="time-outline" onPress={() => openDrawerRoute('Recent')} />
          <ListRow title={t('用户与设备信息')} icon="person-circle-outline" onPress={() => openDrawerRoute('Device')} />
          <ListRow title={t('设置')} icon="settings-outline" onPress={() => openDrawerRoute('Settings')} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function GroupPosition({ onMove }: { onMove: (distance: number) => void }) {
  const { colors, t } = useEnvironment();
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, movement) => Math.abs(movement.dy) > 10,
    onPanResponderRelease: (_, movement) => {
      const distance = Math.max(1, Math.round(Math.abs(movement.dy) / 96));
      onMove(movement.dy > 0 ? distance : -distance);
    },
  });
  return (
    <View style={styles.reorder}>
      <HeaderButton label={t('上移')} icon="arrow-up-outline" onPress={() => onMove(-1)} />
      <View {...pan.panHandlers} style={styles.grip}><Icon name="reorder-three-outline" color={colors.muted} /></View>
      <HeaderButton label={t('下移')} icon="arrow-down-outline" onPress={() => onMove(1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  catalog: { paddingHorizontal: 26, paddingTop: 7, gap: 16 },
  group: { borderRadius: 14, overflow: 'hidden' },
  groupRows: { paddingTop: 9, paddingBottom: 10 },
  subsection: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 2, fontSize: 13, fontWeight: '600' },
  drawer: { position: 'absolute', zIndex: 40, left: 0, top: 0, bottom: 0, elevation: 12 },
  drawerContent: { padding: 15 },
  drawerIdentity: { alignItems: 'flex-start', gap: 8, padding: 16 },
  drawerIcon: { width: 55, height: 55, borderRadius: 12 },
  drawerTitle: { fontSize: 20, fontWeight: '600' },
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 49, paddingTop: 5 },
  done: { minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  reorder: { flexDirection: 'row', paddingHorizontal: 15, paddingBottom: 10, alignItems: 'center' },
  grip: { flex: 1, alignItems: 'center', padding: 12 },
});
