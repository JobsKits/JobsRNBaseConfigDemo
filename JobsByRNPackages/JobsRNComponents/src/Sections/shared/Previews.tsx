import { componentText } from '../../componentText';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Action, Card, DemoPage, Field, Label, styles, type ColorsProps } from '@jobs-rn/controls';

type LayoutKind = '位置移动' | '尺寸变化' | '对齐切换';
const layouts: readonly LayoutKind[] = ['位置移动', '尺寸变化', '对齐切换'];
export function LayoutDemo({ colors, locale }: ColorsProps) {
  return <DemoPage colors={colors}>{layouts.map(kind => <LayoutExample locale={locale} colors={colors} key={kind} kind={kind} />)}</DemoPage>;
}

function LayoutExample({ colors, locale, kind }: ColorsProps & { kind: LayoutKind }) {
  const tr = componentText(locale);
  const [width, setWidth] = useState(150);
  const [on, setOn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const state = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduced(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { active = false; sub.remove(); state.stopAnimation(); };
  }, [state]);

  let marker;
  if (kind === '位置移动') {
    marker = { width: 44, height: 30, left: state.interpolate({ inputRange: [0, 1], outputRange: [width / 2 - 22, Math.min(width - 44, width / 2 + 44)] }), backgroundColor: colors.accent };
  } else if (kind === '尺寸变化') {
    marker = {
      width: state.interpolate({ inputRange: [0, 1], outputRange: [58, 126] }),
      height: state.interpolate({ inputRange: [0, 1], outputRange: [28, 48] }),
      alignSelf: 'center' as const,
      backgroundColor: colors.success,
    };
  } else {
    marker = { width: 128, height: 36, left: state.interpolate({ inputRange: [0, 1], outputRange: [8, Math.max(8, width - 136)] }), backgroundColor: colors.muted };
  }

  return (
    <Card colors={colors}>
      <Action colors={colors} secondary title={tr(kind)} onPress={() => {
        setOn(!on);
        if (reduced) state.setValue(on ? 0 : 1);
        else Animated.timing(state, { toValue: on ? 0 : 1, duration: 350, easing: Easing.inOut(Easing.ease), useNativeDriver: false }).start();
      }} />
      <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ height: 68, justifyContent: 'center', borderRadius: 10, overflow: 'hidden', backgroundColor: colors.background }}>
        <Animated.View style={[{ borderRadius: 10 }, marker]} />
      </View>
    </Card>
  );
}

const defaultQuote = '编译器自动管理内存地址，让程序员更加专注于 APP 的业务。';
const altQuote = '文案已动态刷新：保留布局与滚动状态，完整展示不同字体、颜色和 Emoji 🚀✨';
type LabelStyle = 'clip' | 'scroll' | 'width' | 'scale' | 'wrap' | 'newlines' | 'rich';
const labelKinds: readonly { title: string; detail: string; type: LabelStyle }[] = [
  { title: '固定宽高省略', detail: '定宽、定高、定字体，超出内容以省略号收口', type: 'clip' },
  { title: 'AutoScroll 单行滚动', detail: '固定宽高，超出内容横向往返滚动', type: 'scroll' },
  { title: '宽度自适应', detail: '定高不定宽，按文字真实宽度撑开', type: 'width' },
  { title: '缩小字号全展示', detail: '固定宽高，必要时缩小字号', type: 'scale' },
  { title: '普通文本自动换行', detail: '定宽不定高，按可用宽度自动换行', type: 'wrap' },
  { title: '普通文本手动换行', detail: '文本内置换行符，固定宽度展示多行', type: 'newlines' },
  { title: '富文本手动换行', detail: '分段配置字体、颜色和背景，并按换行符展示', type: 'rich' },
];

function MovingText({ colors, text, running, bounce }: ColorsProps & { text: string; running: boolean; bounce: boolean }) {
  const value = useRef(new Animated.Value(0)).current;
  const [viewport, setViewport] = useState(0);
  const [measured, setMeasured] = useState({ text: '', width: 0 });
  const textWidth = measured.text === text ? measured.width : 0;
  const extent = textWidth - viewport;
  const spacing = 32;

  useEffect(() => {
    if (!running || extent <= 0) return;
    const travel = bounce ? extent : textWidth + spacing;
    const duration = Math.max(850, travel * 18);
    const move = (toValue: number) => Animated.timing(value, { toValue, duration, easing: Easing.linear, useNativeDriver: true });
    const loop = Animated.loop(bounce
      ? Animated.sequence([Animated.delay(250), move(-travel), Animated.delay(250), move(0)])
      : move(-travel));
    loop.start();
    return () => loop.stop();
  }, [running, extent, bounce, value, textWidth]);

  useEffect(() => { value.setValue(0); }, [text, value]);

  return (
    <View onLayout={event => setViewport(event.nativeEvent.layout.width)} style={{ maxWidth: '100%', width: 252, overflow: 'hidden', height: 30, justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', left: 0, flexDirection: 'row', transform: [{ translateX: value }] }}>
        <Text
          accessibilityLabel={text}
          onTextLayout={event => {
            const width = event.nativeEvent.lines[0]?.width ?? 0;
            if (textWidth !== width) setMeasured({ text, width });
          }}
          numberOfLines={1}
          style={{ color: colors.text, fontSize: 16, width: textWidth ? textWidth + 1 : 1000 }}
        >
          {text}
        </Text>
        {!bounce && extent > 0 && (
          <Text accessibilityElementsHidden importantForAccessibility="no" numberOfLines={1} style={{ marginLeft: spacing - 1, width: textWidth + 1, color: colors.text, fontSize: 16 }}>{text}</Text>
        )}
      </Animated.View>
    </View>
  );
}

export function LabelScrollingDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [running, setRunning] = useState(true);
  const [changed, setChanged] = useState(false);
  return (
    <DemoPage colors={colors}>
      <View style={styles.row}>
        <Action colors={colors} title={running ? tr('暂停') : tr('继续')} secondary onPress={() => setRunning(previous => !previous)} />
        <Action colors={colors} title={tr('切换文案')} secondary onPress={() => setChanged(previous => !previous)} />
      </View>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('模式一：连续跑马灯')}</Label>
        <MovingText colors={colors} text={tr(changed ? altQuote : defaultQuote)} running={running} bounce={false} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('模式二：左右往返')}</Label>
        <MovingText colors={colors} text={tr(changed ? defaultQuote : altQuote)} running={running} bounce />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('边界验证：短文案不滚动')}</Label>
        <Label colors={colors}>{tr('短文案')}</Label>
      </Card>
    </DemoPage>
  );
}

export function LabelBehaviorDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  return (
    <DemoPage colors={colors}>
      {labelKinds.map(item => (
        <Card colors={colors} key={item.type}>
          <Label colors={colors} heading>{tr(item.title)}</Label>
          <Label colors={colors} muted>{tr(item.detail)}</Label>
          {item.type === 'scroll' ? (
            <MovingText colors={colors} text={tr(defaultQuote)} running bounce />
          ) : (
            <Text
              adjustsFontSizeToFit={item.type === 'scale'}
              minimumFontScale={0.45}
              numberOfLines={['clip', 'width', 'scale'].includes(item.type) ? 1 : undefined}
              style={{ color: colors.text, maxWidth: '100%', width: item.type === 'width' ? undefined : 210, fontSize: 17 }}
            >
              {item.type === 'rich' ? (
                <>
                  <Text style={{ fontWeight: '700', color: colors.accent }}>{tr('编译器自动管理内存地址')}</Text>
                  {"\n" + tr('让程序员更加专注于') + "\n"}
                  <Text style={{ color: colors.accentText, backgroundColor: colors.accent }}>{tr('APP 的业务。')}</Text>
                </>
              ) : item.type === 'newlines' ? tr('编译器自动管理内存地址，\n让程序员更加专注于\nAPP 的业务。') : item.type === 'width' ? tr('按文字真实宽度撑开') : tr(defaultQuote)}
            </Text>
          )}
        </Card>
      ))}
    </DemoPage>
  );
}

export function ControlEventsDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [value, setValue] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  const log = (event: string) => setEvents(previous => [event, ...previous].slice(0, 14));

  return (
    <DemoPage colors={colors}>
      <Pressable
        accessibilityRole="button"
        onPressIn={() => log('touchDown')}
        onPressOut={() => log('touchUp')}
        onPress={() => log('touchUpInside')}
        onLongPress={() => log('longPress')}
        style={[styles.button, { backgroundColor: colors.accent }]}
      >
        <Text style={{ color: colors.accentText }}>{tr('点击或长按按钮')}</Text>
      </Pressable>
      <Field colors={colors} accessibilityLabel={tr('事件文本输入')} placeholder={tr('输入文字')} value={value} onFocus={() => log('editingDidBegin')} onBlur={() => log('editingDidEnd')} onChangeText={next => { setValue(next); log('editingChanged: ' + next); }} />
      <View style={styles.spaced}>
        <Label colors={colors}>{tr('开关')}</Label>
        <Switch
          accessibilityLabel={tr('切换值')}
          value={enabled}
          trackColor={{ false: colors.border, true: colors.accent }}
          ios_backgroundColor={colors.border}
          thumbColor={enabled ? colors.accentText : colors.text}
          onValueChange={next => { setEnabled(next); log('valueChanged: ' + String(next)); }}
        />
      </View>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('回调日志')}</Label>
        <Action colors={colors} title={tr('清空')} secondary onPress={() => setEvents([])} />
        <Label colors={colors} muted>{events.join('\n') || tr('等待操作')}</Label>
      </Card>
    </DemoPage>
  );
}

export function ButtonStatesDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [selected, setSelected] = useState(false);
  const [enabled, setEnabled] = useState(true);
  return (
    <DemoPage colors={colors}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected, disabled: !enabled }}
        disabled={!enabled}
        onPress={() => setSelected(previous => !previous)}
        style={({ pressed }) => [styles.button, { backgroundColor: !enabled ? colors.border : pressed ? colors.danger : selected ? colors.success : colors.accent }]}
      >
        <Text style={{ color: enabled ? colors.accentText : colors.text }}>{!enabled ? tr('已禁用') : selected ? tr('Selected（再点切回）') : tr('Normal（点按切换）')}</Text>
      </Pressable>
      <Action colors={colors} title={tr('切换 isEnabled')} secondary onPress={() => setEnabled(previous => !previous)} />
    </DemoPage>
  );
}

export function ButtonLayoutDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [notes, setNotes] = useState<string[]>([]);
  const variants = [
    { label: tr('上图下文'), direction: 'column' },
    { label: tr('上文下图'), direction: 'column-reverse' },
    { label: tr('左图右文'), direction: 'row' },
    { label: tr('左文右图'), direction: 'row-reverse' },
  ] as const;
  const add = (label: string, action: string) => setNotes(previous => [`${label} · ${action} ${tr('#2 叠加')}`, `${label} · ${action} #1`, ...previous].slice(0, 8));
  return (
    <DemoPage colors={colors}>
      <Label colors={colors}>{tr('点按或长按任意按钮，观察图文布局及多段回调。')}</Label>
      {variants.map(item => (
        <Pressable
          key={item.label}
          accessibilityRole="button"
          onPress={() => add(item.label, 'tap')}
          onLongPress={() => add(item.label, 'longPress')}
          style={[styles.button, { flexDirection: item.direction, gap: 8, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, backgroundColor: colors.surface }]}
        >
          <Text style={{ color: colors.accent, fontSize: 25 }}>◈</Text>
          <Label colors={colors}>{item.label}</Label>
        </Pressable>
      ))}
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('回调日志')}</Label>
        <Label colors={colors} muted>{notes.join('\n') || tr('等待操作')}</Label>
      </Card>
    </DemoPage>
  );
}

export function ToastExamples({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [toast, setToast] = useState<{ text: string; green?: boolean; undo?: boolean; padding?: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function show(next: NonNullable<typeof toast>, duration = 2000) {
    if (timer.current) clearTimeout(timer.current);
    setToast(next);
    timer.current = setTimeout(() => { timer.current = null; setToast(null); }, duration);
  }

  return (
    <View style={{ flex: 1 }}>
      <DemoPage colors={colors}>
        <Action colors={colors} title={tr('默认 Toast（“谢谢光临”）')} onPress={() => show({ text: tr('谢谢光临') })} />
        <Action colors={colors} title={tr('时长 2.5s / 底部偏移 80')} onPress={() => show({ text: tr('操作成功') }, 2500)} />
        <Action colors={colors} title={tr('绿色圆角 Toast')} onPress={() => show({ text: tr('保存成功'), green: true })} />
        <Action colors={colors} title={tr('可点击 Toast（撤销）')} onPress={() => show({ text: tr('点我撤销'), undo: true })} />
        <Action colors={colors} title={tr('大 padding Toast')} onPress={() => show({ text: tr('大 padding'), padding: 24 })} />
        <Action colors={colors} title={tr('手动提前关闭')} onPress={() => show({ text: tr('3秒后本该消失，但我会 1 秒提前关闭') }, 1000)} />
      </DemoPage>
      {toast && (
        <Pressable
          disabled={!toast.undo}
          accessibilityRole={toast.undo ? 'button' : 'alert'}
          onPress={() => { setToast(null); Alert.alert(tr('已撤销')); }}
          style={{ position: 'absolute', bottom: 80, alignSelf: 'center', maxWidth: '90%', borderRadius: 10, padding: toast.padding ?? 12, backgroundColor: toast.green ? colors.success : colors.text }}
        >
          <Text accessibilityLiveRegion="polite" style={{ color: colors.background, textAlign: 'center', fontWeight: '600' }}>{toast.text}</Text>
        </Pressable>
      )}
    </View>
  );
}
