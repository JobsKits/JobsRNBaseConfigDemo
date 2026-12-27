import { componentText } from '../../componentText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, usePreventRemove, type NavigationAction } from '@react-navigation/native';
import { memo, useEffect, useRef, useState, type ComponentRef, type ComponentType } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';
import { Action, Field, Label, type ColorsProps } from '@jobs-rn/controls';

type Point = { x: number; y: number };
type CanvasSize = { width: number; height: number };
type Stroke = readonly Point[];

const drawingKey = 'jobs.rn.handwriting.savedStrokes.v1';
const inkWidth = 4;
const initialSize = { width: 0, height: 0 };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function restoreStrokes(data: string): Stroke[] {
  const parsed: unknown = JSON.parse(data);
  if (!Array.isArray(parsed)) return [];
  return parsed.flatMap((stroke: unknown) => {
    if (!Array.isArray(stroke)) return [];
    const points = stroke.filter((point: unknown): point is Point => {
      if (!point || typeof point !== 'object' || !('x' in point) || !('y' in point)) return false;
      return typeof point.x === 'number' && typeof point.y === 'number'
        && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
    });
    return points.length ? [points] : [];
  });
}

const InkStroke = memo(function InkStroke({ stroke, size, color }: { stroke: Stroke; size: CanvasSize; color: string }) {
  return stroke.map((point, index) => {
    const x = point.x * size.width;
    const y = point.y * size.height;
    const previous = stroke[index - 1];
    if (!previous) {
      return <View key={index} style={[styles.ink, { width: inkWidth, height: inkWidth, left: x - inkWidth / 2, top: y - inkWidth / 2, backgroundColor: color }]} />;
    }
    const lastX = previous.x * size.width;
    const lastY = previous.y * size.height;
    const dx = x - lastX;
    const dy = y - lastY;
    const length = Math.hypot(dx, dy) + inkWidth;
    return (
      <View
        key={index}
        style={[styles.ink, {
          width: length,
          height: inkWidth,
          left: (lastX + x - length) / 2,
          top: (lastY + y - inkWidth) / 2,
          backgroundColor: color,
          transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
        }]}
      />
    );
  });
});

export function HandwritingDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const navigation = useNavigation();
  const [size, setSize] = useState(initialSize);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState('');
  const currentStroke = useRef<Point[]>([]);
  const frame = useRef<number | null>(null);
  const alertOpen = useRef(false);
  const saving = useRef(false);
  const [resume, setResume] = useState<NavigationAction | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(drawingKey)
      .then((data) => {
        if (mounted && data) setStrokes(restoreStrokes(data));
      })
      .catch(() => {
        if (mounted) setFeedback('手写内容读取失败');
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  useEffect(() => {
    if (resume && !dirty && !busy) {
      setResume(null);
      navigation.dispatch(resume);
    }
  }, [busy, dirty, navigation, resume]);

  const save = async (discard = false) => {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    const snapshot = currentStroke.current.length ? [...strokes, currentStroke.current] : strokes;
    try {
      if (discard || !snapshot.length) await AsyncStorage.removeItem(drawingKey);
      else await AsyncStorage.setItem(drawingKey, JSON.stringify(snapshot));
      setDirty(false);
      setFeedback(discard ? '' : snapshot.length ? '手写内容已保存' : '空白手写板已保存');
      return true;
    } catch {
      setFeedback('手写内容保存失败');
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  usePreventRemove(dirty || busy, ({ data }) => {
    if (busy || alertOpen.current) return;
    alertOpen.current = true;
    const finish = async (discard: boolean) => {
      if (await save(discard)) setResume(data.action);
      alertOpen.current = false;
    };
    Alert.alert(tr('是否保存手写内容？'), tr('选择“不保存”会清除已保存的笔迹，下次进入显示空白手写板。'), [
      { text: tr('继续手写'), style: 'cancel', onPress: () => { alertOpen.current = false; } },
      { text: tr('不保存'), style: 'destructive', onPress: () => { void finish(true); } },
      { text: tr('保存并退出'), onPress: () => { void finish(false); } },
    ], { cancelable: true, onDismiss: () => { alertOpen.current = false; } });
  });

  function appendPoint(event: GestureResponderEvent) {
    if (!size.width || !size.height) return;
    const { locationX, locationY } = event.nativeEvent;
    const point = { x: clamp(locationX / size.width), y: clamp(locationY / size.height) };
    const last = currentStroke.current.at(-1);
    if (last && Math.hypot(last.x - point.x, last.y - point.y) < 0.004) return;
    currentStroke.current.push(point);
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      setActiveStroke([...currentStroke.current]);
    });
  }

  function finishStroke() {
    if (!currentStroke.current.length) return;
    const stroke = currentStroke.current;
    currentStroke.current = [];
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    setStrokes((previous) => [...previous, stroke]);
    setActiveStroke([]);
  }

  return (
    <View style={[styles.handwriting, { backgroundColor: colors.background }]}>
      <View style={styles.startActions}>
        <View style={styles.flex}>
          <Label colors={colors} muted>{tr('用手指或触控笔书写。保存后，下次进入会恢复笔迹。')}</Label>
        </View>
        <Action colors={colors} title={tr('保存')} testID="jobs.handwriting.save" disabled={busy || !ready} onPress={() => { void save(); }} />
      </View>
      <View
        testID="jobs.gesture.handwriting.canvas"
        accessibilityLabel={tr('手写画布')}
        style={[styles.canvas, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onLayout={({ nativeEvent }) => setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })}
        onStartShouldSetResponder={() => ready && !busy}
        onResponderGrant={(event) => {
          setDirty(true);
          setFeedback('');
          appendPoint(event);
        }}
        onResponderMove={appendPoint}
        onResponderRelease={(event) => {
          appendPoint(event);
          finishStroke();
        }}
        onResponderTerminate={finishStroke}
        onResponderTerminationRequest={() => false}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {strokes.map((stroke, index) => <InkStroke key={index} stroke={stroke} size={size} color={colors.text} />)}
          <InkStroke stroke={activeStroke} size={size} color={colors.text} />
        </View>
      </View>
      {feedback ? <Label colors={colors} muted center live>{tr(feedback)}</Label> : null}
      <Pressable
        accessibilityRole="button"
        testID="jobs.handwriting.clear"
        disabled={busy || !strokes.length}
        onPress={() => {
          setStrokes([]);
          setDirty(true);
          setFeedback('');
        }}
        style={styles.clear}
      >
        <Text style={{ color: !strokes.length || busy ? colors.muted : colors.danger, fontSize: 16, fontWeight: '600' }}>{tr('清空手写板')}</Text>
      </Pressable>
    </View>
  );
}

export function KeyboardDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [value, setValue] = useState('');
  const [offset, setOffset] = useState(0);
  const region = useRef<ComponentRef<typeof View>>(null);
  const { height } = useWindowDimensions();
  return (
    <View
      ref={region}
      collapsable={false}
      style={[styles.flex, { backgroundColor: colors.background }]}
      onLayout={() => {
        if (Platform.OS === 'ios') region.current?.measureInWindow((_, y) => setOffset(y));
      }}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={offset} style={styles.flex}>
        <View style={styles.flex}>
          <Field
            colors={colors}
            style={[styles.keyboardField, { marginTop: height > 520 ? 80 : 12 }]}
            testID="jobs.keyboard.input"
            accessibilityLabel={tr('键盘示例输入')}
            placeholder={tr('请输入文字，弹出键盘试试')}
            returnKeyType="done"
            value={value}
            onChangeText={setValue}
            onSubmitEditing={Keyboard.dismiss}
          />
        </View>
        <View style={[styles.keyboardBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Label colors={colors} muted center>{tr('我是底部栏，会跟随键盘上移')}</Label>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const listItems = (length: number) => Array.from({ length }, (_, i) => i + 1);

function EmptyAction({ colors, locale, title, fill }: ColorsProps & { title: string; fill: () => void }) {
  const tr = componentText(locale);
  return (
    <View style={styles.empty}>
      <Label colors={colors} heading center>{title}</Label>
      <Action colors={colors} title={tr('点我填充示例数据')} onPress={fill} secondary />
    </View>
  );
}

const rowsPerSection = [1, 3, 5, 2] as const;

export function RoundedCellsDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.roundedGroups}>
      {rowsPerSection.map((count, group) => (
        <View key={group} style={styles.group}>
          <Label colors={colors} heading>{tr('分组')} {group}</Label>
          <View style={styles.roundedGroup}>
            {listItems(count).map((_, index) => (
              <Pressable
                accessibilityRole="button"
                key={index}
                onPress={() => Alert.alert(`${tr('分组')} ${group} · ${tr('行')} ${index}`)}
                style={({ pressed }) => [
                  styles.roundedRow,
                  {
                    backgroundColor: pressed ? colors.border : colors.surface,
                    borderColor: colors.border,
                    borderTopLeftRadius: index === 0 ? 18 : 0,
                    borderTopRightRadius: index === 0 ? 18 : 0,
                    borderBottomLeftRadius: index === count - 1 ? 18 : 0,
                    borderBottomRightRadius: index === count - 1 ? 18 : 0,
                    borderBottomWidth: index < count - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
              >
                <Label colors={colors} heading>{tr('分组')} {group} · {tr('行')} {index}</Label>
                <Label colors={colors} muted>{tr('左右边距 24 · 圆角 18')}</Label>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export function EmptyTableDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [count, setCount] = useState(0);
  const expand = () => setCount((previous) => previous ? Math.min(previous + 6, 30) : 12);
  const fill = () => setCount(10);
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={styles.listActions}>
        <Action colors={colors} title={tr('空数据刷新')} onPress={() => setCount(0)} secondary />
        <Action colors={colors} title={tr('数据刷新')} onPress={expand} />
      </View>
      <FlatList
        data={listItems(count)}
        refreshing={false}
        onRefresh={expand}
        keyExtractor={String}
        contentContainerStyle={count ? styles.table : styles.emptyList}
        ListEmptyComponent={<EmptyAction locale={locale} colors={colors} title={tr('暂无数据')} fill={fill} />}
        ListFooterComponent={count ? (
          <Action colors={colors} title={count >= 30 ? tr('没有更多数据') : tr('加载更多')} disabled={count >= 30} secondary onPress={expand} />
        ) : undefined}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert(`${tr('行')} ${item}`)}
            style={({ pressed }) => [
              styles.tableRow,
              { backgroundColor: pressed ? colors.border : colors.surface, borderBottomColor: colors.border },
            ]}
          >
            <Label colors={colors}>{tr('行')} {item}</Label>
          </Pressable>
        )}
      />
    </View>
  );
}

function CollectionCell({ colors, label, narrow }: ColorsProps & { label: string; narrow?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => Alert.alert(label)}
      style={({ pressed }) => [
        styles.collectionCell,
        narrow ? styles.horizontalCell : styles.gridCell,
        { borderColor: colors.border, backgroundColor: pressed ? colors.border : colors.surface },
      ]}
    >
      <Label colors={colors} center>{label}</Label>
    </Pressable>
  );
}

export function EmptyCollectionDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [verticalCount, setVerticalCount] = useState(0);
  const [horizontalCount, setHorizontalCount] = useState(0);
  const expandVertical = () => setVerticalCount((count) => Math.min(30, count + 6));
  const expandHorizontal = () => setHorizontalCount((count) => Math.min(30, count + 5));
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={styles.listActions}>
        <Action colors={colors} title={tr('空数据刷新')} secondary onPress={() => { setVerticalCount(0); setHorizontalCount(0); }} />
        <Action colors={colors} title={tr('数据刷新')} onPress={() => { expandVertical(); expandHorizontal(); }} />
      </View>
      <View style={styles.verticalCollection}>
        <FlatList
          data={listItems(verticalCount)}
          keyExtractor={String}
          numColumns={3}
          refreshing={false}
          onRefresh={expandVertical}
          contentContainerStyle={verticalCount ? styles.table : styles.emptyList}
          columnWrapperStyle={styles.columns}
          ListEmptyComponent={<EmptyAction locale={locale} colors={colors} title={tr('暂无数据（竖向）')} fill={expandVertical} />}
          ListFooterComponent={verticalCount ? (
            <Action colors={colors} title={tr('加载更多')} onPress={expandVertical} disabled={verticalCount >= 30} secondary />
          ) : undefined}
          renderItem={({ item }) => <CollectionCell colors={colors} label={`V-${item}`} />}
        />
      </View>
      <View style={[styles.horizontalCollection, { borderColor: colors.border }]}>
        {horizontalCount ? (
          <FlatList
            horizontal
            data={listItems(horizontalCount)}
            keyExtractor={String}
            contentContainerStyle={styles.horizontalItems}
            ListFooterComponent={<Action colors={colors} title={tr('加载更多')} secondary disabled={horizontalCount >= 30} onPress={expandHorizontal} />}
            renderItem={({ item }) => <CollectionCell colors={colors} label={`H-${item}`} narrow />}
          />
        ) : <EmptyAction locale={locale} colors={colors} title={tr('暂无数据（横向）')} fill={expandHorizontal} />}
      </View>
    </View>
  );
}

const benefits = ['贵族勋章', '超级会员', '专属皮肤', '聊天气泡', '进场特效', '昵称边框'] as const;

function FullCellDemo({ colors, locale, grid }: ColorsProps & { grid: boolean }) {
  const tr = componentText(locale);
  const [count, setCount] = useState(0);
  const [selection, setSelection] = useState<number | null>(null);
  const reload = () => {
    setCount(12);
    setSelection(null);
  };
  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={listItems(count)}
      keyExtractor={String}
      numColumns={grid ? 2 : 1}
      columnWrapperStyle={grid ? styles.columns : undefined}
      refreshing={false}
      onRefresh={reload}
      contentContainerStyle={count ? styles.table : styles.emptyList}
      ListHeaderComponent={selection !== null ? (
        <Label colors={colors} muted live>{tr('点击了')} {grid ? 'UICollectionViewCell' : 'UITableViewCell'} · {selection - 1}</Label>
      ) : undefined}
      ListEmptyComponent={<EmptyAction locale={locale} title={tr('暂无数据')} colors={colors} fill={reload} />}
      ListFooterComponent={count ? (
        <Action
          colors={colors}
          title={count < 60 ? tr('加载更多') : tr('没有更多数据')}
          onPress={() => setCount((previous) => Math.min(previous + 12, 60))}
          disabled={count >= 60}
          secondary
        />
      ) : undefined}
      renderItem={({ item }) => {
        const title = tr(benefits[(item - 1) % benefits.length]!);
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${title} · ${tr('项')} ${item}`}
            onPress={() => setSelection(item)}
            style={({ pressed }) => [
              styles.coverCell,
              grid && styles.gridCell,
              {
                backgroundColor: pressed ? colors.border : colors.surface,
                borderColor: selection === item ? colors.accent : colors.border,
              },
            ]}
          >
            <View pointerEvents="none">
              <Label colors={colors} heading>{title}</Label>
              <Label colors={colors} muted>{tr('发言时聊天专属皮肤')}</Label>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

export function CoveredTableCellDemo({ colors, locale }: ColorsProps) {
  return <FullCellDemo locale={locale} colors={colors} grid={false} />;
}

export function CoveredCollectionCellDemo({ colors, locale }: ColorsProps) {
  return <FullCellDemo locale={locale} colors={colors} grid />;
}

const tabs = [
  { id: 'home', title: '首页', icon: '⌂' },
  { id: 'discount', title: '优惠', icon: '٪' },
  { id: 'wallet', title: '钱包', icon: '¥' },
  { id: 'friends', title: '好友', icon: '♧' },
  { id: 'activity', title: '活动', icon: '☆' },
  { id: 'service', title: '客服', icon: '☏' },
  { id: 'me', title: '我的', icon: '◎' },
] as const;

export function SwipeTabBarDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [selected, setSelected] = useState<typeof tabs[number]['id']>('home');
  const [dot, setDot] = useState(false);
  const [feedback, setFeedback] = useState('');
  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0];
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={styles.tabContent}>
        <Label colors={colors} heading center>{tr(active.title)}</Label>
        {feedback ? <Label colors={colors} muted center live>{tr(feedback)}</Label> : null}
      </View>
      <View style={[styles.tabDock, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <ScrollView horizontal testID="jobs.tabbar.scroll" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {tabs.map((tab) => {
            const active = selected === tab.id;
            const foreground = active ? colors.accentText : colors.text;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={tr(tab.title)}
                testID={`jobs.tabbar.${tab.id}`}
                key={tab.id}
                onPress={() => {
                  setSelected(tab.id);
                  if (tab.id === 'discount') {
                    setDot((visible) => !visible);
                    setFeedback('优惠 · 点按事件');
                  } else {
                    setFeedback('');
                  }
                }}
                onLongPress={tab.id === 'discount' ? () => setFeedback('优惠 · 长按事件') : undefined}
                delayLongPress={800}
                style={({ pressed }) => [
                  styles.tab,
                  tab.id === 'wallet' && styles.raisedTab,
                  { backgroundColor: active ? colors.accent : colors.surface, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={[styles.tabSymbol, { color: foreground }]}>{tab.icon}</Text>
                <Text style={[styles.tabCaption, { color: foreground }]}>{tr(tab.title)}</Text>
                {tab.id === 'discount' && dot ? <View style={[styles.cornerDot, { backgroundColor: colors.danger }]} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

export const extraUIKitRoutes: Readonly<Record<string, ComponentType<ColorsProps>>> = {
  EmptyCollectionViewDemoVC: EmptyCollectionDemo,
  EmptyTableViewDemoVC: EmptyTableDemo,
  JobsHandwritingDemoVC: HandwritingDemo,
  KeyboardDemoVC: KeyboardDemo,
  TabBarDemoVC: SwipeTabBarDemo,
  UITableViewCellCornerDemoVC: RoundedCellsDemo,
  'JobsButtonCoverCellDemoListVC.tableView': CoveredTableCellDemo,
  'JobsButtonCoverCellDemoListVC.collectionView': CoveredCollectionCellDemo,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  handwriting: { flex: 1, paddingHorizontal: 20, paddingBottom: 12, paddingTop: 12, gap: 12 },
  startActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  canvas: { flex: 1, minHeight: 88, overflow: 'hidden', borderRadius: 16, borderWidth: 1 },
  ink: { position: 'absolute', borderRadius: inkWidth / 2 },
  clear: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: 12 },
  keyboardField: { marginHorizontal: 20 },
  keyboardBar: { minHeight: 60, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth },
  group: { gap: 10 },
  roundedGroups: { padding: 24, gap: 20, paddingBottom: 90 },
  roundedGroup: { overflow: 'hidden', borderRadius: 18 },
  roundedRow: { minHeight: 76, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center' },
  listActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  table: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  tableRow: { minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  emptyList: { flexGrow: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, minHeight: 138, padding: 12 },
  verticalCollection: { flex: 5 },
  horizontalCollection: { flex: 4, borderTopWidth: StyleSheet.hairlineWidth },
  columns: { gap: 8 },
  collectionCell: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, minHeight: 66, alignItems: 'center', justifyContent: 'center' },
  gridCell: { flex: 1 },
  horizontalItems: { gap: 8, paddingHorizontal: 14, alignItems: 'center' },
  horizontalCell: { width: 114, minHeight: 84 },
  coverCell: { minHeight: 78, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, justifyContent: 'center' },
  tabContent: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  tabDock: { borderTopWidth: StyleSheet.hairlineWidth },
  tabScroll: { alignItems: 'flex-end', gap: 3, paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8 },
  tab: { minWidth: 72, minHeight: 52, paddingHorizontal: 6, paddingVertical: 4, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  raisedTab: { minHeight: 72, borderWidth: StyleSheet.hairlineWidth },
  tabSymbol: { fontSize: 23, fontWeight: '500' },
  tabCaption: { fontSize: 12, fontWeight: '600' },
  cornerDot: { position: 'absolute', top: 6, right: 8, width: 9, height: 9, borderRadius: 5 },
});
