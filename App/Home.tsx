import { FloatingTools } from '@jobs-rn/floating-tools';
import { SocialDemo } from '@jobs-rn/social';
import { translateCatalogText, type CatalogEntry } from '@jobs-rn/catalog';
import { GroupTitle, Header, HeaderButton, Icon, ListRow, useEnvironment } from '@jobs-rn/shell';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Animated, BackHandler, PanResponder, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { groups, homeCatalog, splitTitle } from './catalog';
import { CatalogIcon, catalogTitleIcon } from './CatalogIcon';
import { animateCatalogLayout, CatalogSection, useReduceCatalogMotion } from './CatalogSection';
import type { StackRoutes } from './navigation';
import { HomeDrawer, HomeMenu, HomeMenuButton, type DrawerRoute } from './HomeMenus';

export const appIcon = require('../Assets/icon.png');
const tapSound = require('../Assets/fuse-press.wav') as number;

type HomeProps = NativeStackScreenProps<StackRoutes, 'Home'> & { splashVisible: boolean };

export function Home({ navigation, splashVisible }: HomeProps) {
  const { colors, locale, notify, prefs, update, t } = useEnvironment();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(groups[0] ? [groups[0].id] : []));
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [reorder, setReorder] = useState(false);
  const [catalogStart, setCatalogStart] = useState(0);
  const [tabsHeight, setTabsHeight] = useState(0);
  const reduceMotion = useReduceCatalogMotion();
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'demo' | 'messages' | 'me'>('demo');
  const [openedMessages, setOpenedMessages] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const departing = useRef(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const safeWidth = width - insets.left - insets.right;
  // 宽窗给浮钟留出两侧空间，缩窗时先收回留白，不下推首组。
  const catalogInset = Platform.OS === 'ios' && Platform.isPad
    ? Math.max(26, Math.min(176, (safeWidth - 440) / 2), (safeWidth - 760) / 2)
    : 26;
  const { shownGroups, pinned } = homeCatalog(prefs.order, prefs.pinned);
  const drawerWidth = width * 0.5;
  const bottomInset = prefs.tabEntry ? Math.max(tabsHeight, insets.bottom + 49) : insets.bottom;
  const isFocused = useIsFocused();
  const toolsVisible = isFocused && tab === 'demo' && !splashVisible && !reorder && !drawer && !menu;
  const drawerProgress = useRef(new Animated.Value(0)).current;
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
    const motion = Animated.timing(drawerProgress, { toValue: drawer ? 1 : 0, duration: 280, useNativeDriver: true });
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
  const offset = pinned.length ? 1 : 0;
  const translate = (title: string) => splitTitle(translateCatalogText(title, locale));
  const demoCount = (count: number) => {
    const ending = count % 10;
    const teens = count % 100 >= 11 && count % 100 <= 14;
    const singular = locale === 'ru' ? ending === 1 && !teens : count === 1;
    const few = locale === 'ru' && ending >= 2 && ending <= 4 && !teens;
    const unit = singular ? t('示例') : few ? t('少量示例') : t('多个示例');
    return `${count} ${unit}`;
  };
  const openDemo = (item: CatalogEntry) => {
    departing.current = true;
    navigation.push('Demo', { id: item.id });
  };
  const openDrawerRoute = (route: DrawerRoute) => {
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
    if (!reduceMotion) animateCatalogLayout();
    setExpanded((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const toggleAllGroups = () => {
    if (!reduceMotion) animateCatalogLayout();
    setExpanded((old) => old.size ? new Set() : new Set(shownGroups.map(({ id }) => id)));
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
        leading={<CatalogIcon item={item} />}
        titleLeading={catalogTitleIcon(item, isFocused && !reorder, reduceMotion)}
        onPress={() => openDemo(item)}
        onLongPress={() => togglePin(item)}
        compact
        testID={'demo-' + item.id}
      />
    </View>
  );

  return (
    <View style={[styles.page, {
      backgroundColor: colors.background, paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right,
    }]} {...drawerGesture.panHandlers}>
      <Animated.View style={[styles.page, prefs.drawerMode === 'following' && {
        transform: [{ translateX: drawerProgress.interpolate({ inputRange: [0, 1], outputRange: [0, drawerWidth] }) }],
      }]} accessibilityElementsHidden={drawer}>
        <Header
          compact
          title={t(tab === 'messages' ? '消息' : tab === 'me' ? '我的' : '功能实验室')}
          subtitle={tab === 'demo' ? 'JobsRNBaseConfigDemo' : undefined}
          image={tab === 'demo' ? appIcon : undefined}
          leading={<HomeMenuButton drawer label={t('侧滑菜单')} selected={drawer} onPress={() => { setMenu(false); setDrawer(true); }} />}
          trailing={<HomeMenuButton label={t('功能菜单')} selected={menu} onPress={() => setMenu(!menu)} />}
        />
        <View style={styles.page} onLayout={({ nativeEvent }) => setCatalogStart(nativeEvent.layout.y)}>
          {tab === 'demo' && (
            <ScrollView
              ref={scroll}
              testID="jobs-rn-home-catalog"
              contentContainerStyle={[styles.catalog, { paddingHorizontal: catalogInset, paddingBottom: (prefs.tabEntry ? 0 : insets.bottom) + 78 }]}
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
                  <GroupTitle title={t('置顶')} count={pinned.length} status={`${demoCount(pinned.length)} · ${t('已置顶')}`} number={1} expanded />
                  {pinned.map(renderItem)}
                </View>
              )}
              {shownGroups.map((group, i) => {
                const children = group.children;
                const groupExpanded = expanded.has(group.id) && !reorder;
                return (
                  <View key={group.id} style={[styles.group, { backgroundColor: colors.surface }]}>
                    <CatalogSection
                      title={translate(group.title)}
                      count={children.length}
                      status={`${demoCount(children.length)} · ${t(groupExpanded ? '已展开' : '点击展开')}`}
                      number={i + offset + 1}
                      expanded={groupExpanded}
                      reduceMotion={reduceMotion || reorder}
                      testID={'group-' + group.id}
                      onPress={() => reorder ? undefined : toggleGroup(group.id)}
                      onLongPress={() => setReorder(true)}
                    >
                      {children.map(renderItem)}
                    </CatalogSection>
                    {reorder && group.title !== '其他' && (
                      <GroupPosition onMove={(distance) => moveGroup(group.id, distance)} />
                    )}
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
            <ScrollView style={styles.page} contentContainerStyle={[styles.catalog, { paddingHorizontal: catalogInset }]}>
              <ListRow title={t('最近浏览')} icon="time-outline" onPress={() => navigation.navigate('Recent')} />
              <ListRow title={t('用户与设备信息')} icon="information-circle-outline" onPress={() => navigation.navigate('Device')} />
              <ListRow title={t('设置')} icon="settings-outline" onPress={() => navigation.navigate('Settings')} />
            </ScrollView>
          )}
          {prefs.tabEntry && (
            <View
              onLayout={({ nativeEvent }) => setTabsHeight(nativeEvent.layout.height)}
              style={[styles.tabs, { borderColor: colors.border, paddingBottom: insets.bottom }]}
            >
              {([
                ['demo', '演示', 'flask-outline'],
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
          {menu && (
            <>
              <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, styles.menuDismiss]} onPress={() => setMenu(false)} />
              <HomeMenu
                expanded={expanded.size > 0}
                maxWidth={safeWidth - 32}
                maxHeight={Math.max(0, height - insets.top - insets.bottom - catalogStart - 8)}
                onSearch={() => { setMenu(false); navigation.navigate('Search'); }}
                onToggleGroups={() => { toggleAllGroups(); setMenu(false); }}
                onSettings={() => { setMenu(false); navigation.navigate('Settings'); }}
              />
            </>
          )}
        </View>
        <FloatingTools
          colors={colors}
          active={toolsVisible}
          interactive={toolsVisible}
          showClock={prefs.showClock && catalogStart > 0}
          top={catalogStart + 8}
          bottom={bottomInset + 20}
          clockBottom={bottomInset}
          tapSound={tapSound}
          t={t}
          onHideClock={() => update({ showClock: false })}
          onClock={() => navigation.navigate('WorldClock')}
          onBounce={(selected) => {
            if (selected) scroll.current?.scrollToEnd({ animated: true });
            else scroll.current?.scrollTo({ y: 0, animated: true });
          }}
        />
      </Animated.View>
      <Animated.View
        pointerEvents={drawer ? 'auto' : 'none'}
        accessibilityElementsHidden={!drawer}
        importantForAccessibility={drawer ? 'auto' : 'no-hide-descendants'}
        style={[StyleSheet.absoluteFill, styles.drawerDimming, { backgroundColor: colors.overlay, opacity: drawerProgress }]}
      >
        <Pressable accessibilityLabel={t('关闭侧滑菜单')} onPress={() => setDrawer(false)} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View
        pointerEvents={drawer ? 'auto' : 'none'}
        accessibilityElementsHidden={!drawer}
        importantForAccessibility={drawer ? 'auto' : 'no-hide-descendants'}
        accessibilityViewIsModal={drawer}
        style={[styles.drawer, {
          width: drawerWidth, backgroundColor: colors.background, paddingTop: insets.top + 44,
          paddingBottom: insets.bottom, paddingLeft: insets.left,
          transform: [{ translateX: drawerProgress.interpolate({ inputRange: [0, 1], outputRange: [-drawerWidth, 0] }) }],
        }]}
      >
        <HomeDrawer
          image={appIcon}
          onRoute={openDrawerRoute}
          onAbout={() => { setDrawer(false); notify(t('关于')); }}
        />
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
  catalog: { paddingTop: 16, gap: 16 },
  group: { borderRadius: 14, overflow: 'hidden' },
  subsection: { paddingHorizontal: 16, paddingVertical: 6, fontSize: 13 },
  menuDismiss: { zIndex: 20 },
  drawerDimming: { zIndex: 39 },
  drawer: { position: 'absolute', zIndex: 40, left: 0, top: 0, bottom: 0, elevation: 12 },
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 49, paddingTop: 5 },
  done: { minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  reorder: { flexDirection: 'row', paddingHorizontal: 15, paddingBottom: 10, alignItems: 'center' },
  grip: { flex: 1, alignItems: 'center', padding: 12 },
});
