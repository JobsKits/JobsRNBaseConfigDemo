import { componentText } from '../../componentText';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import { Action, Card, DemoPage, Label, Segmented, styles, type ColorsProps } from '@jobs-rn/controls';

type Bubble = { id: number; x: number; progress: Animated.Value };

export function LikeDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [liked, setLiked] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const id = useRef(0);
  const hold = useRef<ReturnType<typeof setInterval> | null>(null);
  const animation = useRef(new Map<number, Animated.CompositeAnimation>());

  function endHold() {
    if (hold.current) clearInterval(hold.current);
    hold.current = null;
  }

  useEffect(() => () => {
    endHold();
    animation.current.forEach(item => item.stop());
    animation.current.clear();
  }, []);

  function emit() {
    const item = { id: ++id.current, x: (Math.random() - 0.5) * 130, progress: new Animated.Value(0) };
    const flight = Animated.timing(item.progress, { toValue: 1, easing: Easing.out(Easing.quad), duration: 920, useNativeDriver: true });
    animation.current.set(item.id, flight);
    setBubbles(current => [...current, item]);
    flight.start(({ finished }) => {
      animation.current.delete(item.id);
      if (finished) setBubbles(current => current.filter(bubble => bubble.id !== item.id));
    });
  }

  return (
    <DemoPage colors={colors}>
      <Label colors={colors} muted>{tr('短按切换点赞状态；长按图标立即变红，持续冒泡并伴随振动反馈。')}</Label>
      <View style={{ height: 265, justifyContent: 'flex-end', alignItems: 'center' }}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {bubbles.map(item => (
            <Animated.Text
              key={item.id}
              style={{
                position: 'absolute', bottom: 34, alignSelf: 'center', color: colors.danger, fontSize: 28,
                opacity: item.progress.interpolate({ inputRange: [0, .72, 1], outputRange: [1, .9, 0] }),
                transform: [
                  { translateX: item.progress.interpolate({ inputRange: [0, 1], outputRange: [0, item.x] }) },
                  { translateY: item.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -170] }) },
                ],
              }}
            >♥</Animated.Text>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={liked ? tr('取消点赞') : tr('点赞')}
          accessibilityHint={tr('长按连续点赞')}
          accessibilityState={{ selected: liked }}
          onPress={() => setLiked(previous => !previous)}
          onLongPress={() => {
            setLiked(true);
            emit();
            Vibration.vibrate(25);
            hold.current = setInterval(emit, 170);
          }}
          onPressOut={endHold}
          style={{ height: 66, width: 66, borderRadius: 33, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ fontSize: 32, color: liked ? colors.danger : colors.text }}>{liked ? '♥' : '♡'}</Text>
        </Pressable>
      </View>
    </DemoPage>
  );
}

const deck = [
  { title: '卡片 1', detail: '向左或向右拖动', fill: '#2168ad' },
  { title: '卡片 2', detail: '滑过阈值后离场，露出下一张', fill: '#7453ab' },
  { title: '卡片 3', detail: '未达阈值时回到中心', fill: '#4f823d' },
  { title: '卡片 4', detail: '支持重置，重新体验整组卡片', fill: '#a24b4f' },
] as const;

export function CardStackDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [index, setIndex] = useState(0);
  const position = useRef(new Animated.ValueXY()).current;
  const dragging = useRef(false);
  const card = deck[index];

  useEffect(() => () => position.stopAnimation(), [position]);

  function swipe(direction: -1 | 1) {
    if (dragging.current || !card) return;
    dragging.current = true;
    Animated.timing(position, { toValue: { x: direction * 460, y: 30 }, duration: 235, useNativeDriver: false }).start(({ finished }) => {
      dragging.current = false;
      if (!finished) return;
      setIndex(value => value + 1);
      position.setValue({ x: 0, y: 0 });
    });
  }

  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > Math.abs(gesture.dy) && Math.abs(gesture.dx) > 8,
    onPanResponderMove: (_, gesture) => { if (!dragging.current) position.setValue({ x: gesture.dx, y: gesture.dy * 0.25 }); },
    onPanResponderRelease: (_, gesture) => {
      if (Math.abs(gesture.dx) > 78 || Math.abs(gesture.vx) > 1.05) swipe(gesture.dx >= 0 ? 1 : -1);
      else Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
    onPanResponderTerminate: () => position.setValue({ x: 0, y: 0 }),
  });

  return (
    <DemoPage colors={colors}>
      <Label colors={colors} muted>{tr('左右拖动最上层卡片。短拖回弹，长拖切换下一张。')}</Label>
      <View style={{ height: 260, justifyContent: 'center' }}>
        {deck.slice(index + 1, index + 3).reverse().map((item, order) => (
          <View key={item.title} pointerEvents="none" style={{ position: 'absolute', top: 24 - order * 8, left: 16 - order * 6, right: 16 - order * 6, bottom: 8 + order * 4, borderRadius: 18, backgroundColor: item.fill }} />
        ))}
        {card ? (
          <Animated.View
            {...pan.panHandlers}
            accessible
            accessibilityLabel={tr(card.title)}
            accessibilityActions={[{ name: 'increment', label: tr('滑向右边') }, { name: 'decrement', label: tr('滑向左边') }]}
            onAccessibilityAction={event => swipe(event.nativeEvent.actionName === 'increment' ? 1 : -1)}
            style={{ flex: 1, marginBottom: 26, borderRadius: 18, padding: 24, justifyContent: 'flex-end', backgroundColor: card.fill, transform: [
              { translateX: position.x },
              { translateY: position.y },
              { rotate: position.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-22deg', '0deg', '22deg'], extrapolate: 'clamp' }) },
            ] }}
          >
            <Text style={{ color: '#fff', fontSize: 29, fontWeight: '700' }}>{tr(card.title)}</Text>
            <Text style={{ color: '#fff', fontSize: 15 }}>{tr(card.detail)}</Text>
          </Animated.View>
        ) : <Label colors={colors} center muted>{tr('已看完全部卡片')}</Label>}
      </View>
      <View style={styles.spaced}>
        <Action colors={colors} title={tr('左滑')} secondary disabled={!card} onPress={() => swipe(-1)} />
        <Action colors={colors} title={tr('重置')} secondary onPress={() => { position.stopAnimation(); position.setValue({ x: 0, y: 0 }); setIndex(0); }} />
        <Action colors={colors} title={tr('右滑')} secondary disabled={!card} onPress={() => swipe(1)} />
      </View>
    </DemoPage>
  );
}

export function DockingDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const range = 166;
  const top = useRef(new Animated.Value(range)).current;
  const anchor = useRef(range);
  const current = useRef(range);
  const clamp = (value: number) => Math.max(0, Math.min(range, value));
  useEffect(() => () => top.stopAnimation(), [top]);

  function snap(target: number) {
    current.current = target;
    Animated.spring(top, { toValue: target, tension: 85, friction: 12, useNativeDriver: true }).start();
  }

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      top.stopAnimation(value => { anchor.current = value; current.current = value; });
    },
    onPanResponderMove: (_, gesture) => {
      current.current = clamp(anchor.current + gesture.dy);
      top.setValue(current.current);
    },
    onPanResponderRelease: (_, gesture) => snap(Math.abs(gesture.dy) > 12 ? (gesture.dy < 0 ? 0 : range) : current.current < range / 2 ? 0 : range),
    onPanResponderTerminate: () => snap(current.current < range / 2 ? 0 : range),
  });

  return (
    <View style={[styles.page, styles.body, { backgroundColor: colors.background }]}>
      <Label colors={colors}>{tr('拖拽绿色区域，上滑释放会吸附到最高点，下滑释放会回到底部初始位置。')}</Label>
      <Card colors={colors}>
        <Label colors={colors} muted>{tr('最高点：上滑后吸附到这里')}</Label>
        <View style={{ height: range + 78 }}>
          <Animated.View
            {...pan.panHandlers}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={tr('拖动面板')}
            accessibilityActions={[{ name: 'increment', label: tr('吸附顶部') }, { name: 'decrement', label: tr('吸附底部') }]}
            onAccessibilityAction={event => snap(event.nativeEvent.actionName === 'increment' ? 0 : range)}
            style={{ height: 78, justifyContent: 'center', backgroundColor: colors.success, borderRadius: 12, transform: [{ translateY: top }] }}
          >
            <Text style={{ color: colors.background, textAlign: 'center', fontWeight: '600' }}>{tr('按住绿色区域上下拖动')}{'\n'}{tr('上滑吸顶，下滑回到底部')}</Text>
          </Animated.View>
        </View>
        <Label colors={colors} muted>{tr('最低点：下滑释放回到初始位置')}</Label>
      </Card>
    </View>
  );
}

const walletModes = ['只开合点击的卡片', '开合全部卡片'] as const;
const walletCards = [
  { title: '会员卡', id: '3386', color: '#243c68' }, { title: '银行卡', id: '2803', color: '#5e4e92' },
  { title: '储值卡', id: '9137', color: '#267c7a' }, { title: '交通卡', id: '7815', color: '#775445' },
];
export function WalletDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [mode, setMode] = useState<(typeof walletModes)[number]>(walletModes[0]);
  const [selected, setSelected] = useState<number | 'all' | null>(null);
  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} t={tr} options={walletModes} value={mode} onChange={next => { setMode(next); setSelected(null); }} />
      <Label colors={colors} muted>{mode === walletModes[0] ? tr('点击哪一张，只展开或收起该卡片。') : tr('点击任意卡片，统一展开或收起全部卡片。')}</Label>
      <View>
        {walletCards.map((card, index) => {
          const expanded = selected === index || selected === 'all' || index === walletCards.length - 1;
          return (
            <Pressable
              key={card.title} accessibilityRole="button" accessibilityState={{ expanded }}
              onPress={() => setSelected(previous => mode === walletModes[0] ? (previous === index ? null : index) : (previous === 'all' ? null : 'all'))}
              style={{ backgroundColor: card.color, height: expanded ? 132 : 49, borderTopLeftRadius: 17, borderTopRightRadius: 17, padding: 15, overflow: 'hidden' }}
            >
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{tr(card.title)}</Text>
              {expanded && <Text style={{ color: '#fff', fontVariant: ['tabular-nums'], marginTop: 43 }}>•••• {card.id}</Text>}
            </Pressable>
          );
        })}
      </View>
      <Action colors={colors} secondary title={tr('收起')} onPress={() => setSelected(null)} />
    </DemoPage>
  );
}
