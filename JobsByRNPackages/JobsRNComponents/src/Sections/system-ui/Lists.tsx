import { componentText } from '../../componentText';
import { useEffect, useRef, useState } from 'react';
import { formatLocale, Icon, useEnvironment } from '@jobs-rn/shell';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Action, Card, DemoPage, Label, styles, type ColorsProps } from '@jobs-rn/controls';

const marqueeVariants = [
  { label: '向上连续', sign: 1, horizontal: false, period: 900 },
  { label: '向下连续', sign: -1, horizontal: false, period: 900 },
  { label: '向左连续', sign: 1, horizontal: true, period: 900 },
  { label: '向右连续', sign: -1, horizontal: true, period: 900 },
  { label: '向上间隔', sign: 1, horizontal: false, period: 1800 },
  { label: '向下间隔', sign: -1, horizontal: false, period: 1800 },
  { label: '向左间隔', sign: 1, horizontal: true, period: 1800 },
  { label: '向右间隔', sign: -1, horizontal: true, period: 1800 },
] as const;

export function MarqueeDemo({ colors, locale }: ColorsProps) {
  const [status, setStatus] = useState('');
  return (
    <DemoPage colors={colors}>
      {marqueeVariants.map(variant => (
        <MarqueeLane locale={locale} colors={colors} key={variant.label} variant={variant} onSelect={setStatus} />
      ))}
      {!!status && <Label colors={colors} muted live>{status}</Label>}
    </DemoPage>
  );
}

function MarqueeLane({ colors, locale, variant, onSelect }: ColorsProps & { variant: (typeof marqueeVariants)[number]; onSelect: (value: string) => void }) {
  const tr = componentText(locale);
  const [page, setPage] = useState(0);
  const [held, setHeld] = useState(false);
  const [size, setSize] = useState(220);
  const position = useRef(new Animated.Value(0)).current;
  const start = useRef(0);
  const moved = useRef(false);
  const title = `${tr(variant.label)} · ${variant.horizontal && variant.period > 1000 ? tr('横幅') : tr('公告')} ${page + 1}`;

  useEffect(() => {
    if (held) return;
    const task = setInterval(() => {
      Animated.timing(position, { toValue: -variant.sign * size, duration: 210, useNativeDriver: true }).start(({ finished }) => {
        if (!finished) return;
        setPage(previous => (previous + 3 + variant.sign) % 3);
        position.setValue(variant.sign * size);
        Animated.timing(position, { toValue: 0, duration: 230, useNativeDriver: true }).start();
      });
    }, variant.period);
    return () => { clearInterval(task); position.stopAnimation(); position.setValue(0); };
  }, [held, position, size, variant]);

  return (
    <View style={{ gap: 6 }}>
      <Label colors={colors} muted>{tr(variant.label)}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPressIn={event => {
          moved.current = false;
          start.current = variant.horizontal ? event.nativeEvent.pageX : event.nativeEvent.pageY;
          setHeld(true);
        }}
        onTouchMove={event => {
          const delta = (variant.horizontal ? event.nativeEvent.pageX : event.nativeEvent.pageY) - start.current;
          if (!moved.current && Math.abs(delta) > 30) {
            moved.current = true;
            setPage(previous => (previous + (delta < 0 ? 1 : 2)) % 3);
          }
        }}
        onPressOut={() => setHeld(false)}
        onPress={() => { if (!moved.current) onSelect(title); }}
        onLongPress={() => onSelect(tr('长按：') + title)}
        onLayout={event => setSize(variant.horizontal ? event.nativeEvent.layout.width : event.nativeEvent.layout.height)}
        style={{ height: 70, borderRadius: 9, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, justifyContent: 'center', overflow: 'hidden' }}
      >
        <Animated.View style={{ transform: variant.horizontal ? [{ translateX: position }] : [{ translateY: position }] }}>
          <Label colors={colors} center heading>{title}</Label>
          <Label colors={colors} center muted>{variant.period > 1000 ? tr('间隔翻页') : `${tr('更多内容')} ${page + 1}`}</Label>
        </Animated.View>
      </Pressable>
      <View accessible={false} style={{ flexDirection: 'row', gap: 6, alignSelf: 'center' }}>
        {[0, 1, 2].map(index => <View key={index} style={{ width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: colors.accent, backgroundColor: index === page ? colors.accent : colors.background }} />)}
      </View>
    </View>
  );
}

const headerModes = ['今日头条', '抖音双球', '单图', '多图定时轮播', 'GIF', 'Lottie', '系统菊花'] as const;
type HeaderMode = (typeof headerModes)[number];

function DoubleBall({ colors, value }: ColorsProps & { value: Animated.Value }) {
  const left = value.interpolate({ inputRange: [0, .5, 1], outputRange: [-12, 12, -12] });
  const right = value.interpolate({ inputRange: [0, .5, 1], outputRange: [12, -12, 12] });
  return (
    <View style={{ alignSelf: 'center', width: 48, height: 22, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: 17, height: 17, borderRadius: 9, backgroundColor: colors.danger, transform: [{ translateX: left }] }} />
      <Animated.View style={{ position: 'absolute', width: 17, height: 17, borderRadius: 9, backgroundColor: colors.success, transform: [{ translateX: right }] }} />
    </View>
  );
}

function useLoopingPhase(active: boolean) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const spin = Animated.loop(Animated.timing(value, {
      toValue: 1, duration: 850, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    spin.start();
    return () => spin.stop();
  }, [active, value]);
  return value;
}

export function DouyinDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [status, setStatus] = useState<'播放' | '暂停' | '停止'>('停止');
  const task = useRef<ReturnType<typeof setTimeout> | null>(null);
  const value = useLoopingPhase(status === '播放');
  useEffect(() => () => { if (task.current) clearTimeout(task.current); }, []);

  function stop(next: '停止' | '暂停') {
    if (task.current) clearTimeout(task.current);
    task.current = null;
    if (next === '停止') value.setValue(0);
    setStatus(next);
  }

  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        <DoubleBall colors={colors} value={value} />
        <Label colors={colors} muted center>{tr(status)}</Label>
      </Card>
      <View style={styles.row}>
        <Action colors={colors} title={tr('开始 / 继续')} onPress={() => setStatus('播放')} disabled={status === '播放'} />
        <Action colors={colors} secondary title={tr('暂停')} onPress={() => stop('暂停')} disabled={status !== '播放'} />
        <Action colors={colors} secondary title={tr('停止')} onPress={() => stop('停止')} disabled={status === '停止'} />
      </View>
      <Action colors={colors} title={tr('模拟一次 2 秒刷新')} onPress={() => {
        if (task.current) clearTimeout(task.current);
        setStatus('播放');
        task.current = setTimeout(() => stop('停止'), 2000);
      }} />
    </DemoPage>
  );
}

function RefreshActivity({ colors, mode, axis }: ColorsProps & { mode: HeaderMode; axis: 'horizontal' | 'vertical' }) {
  const { t } = useEnvironment();
  const phase = useLoopingPhase(mode !== '系统菊花' && mode !== '单图');
  const opacity = phase.interpolate({ inputRange: [0, .5, 1], outputRange: [.45, 1, .45] });
  const rotation = phase.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  let motion;
  switch (mode) {
    case '今日头条':
      motion = <Animated.Text style={{ color: colors.danger, fontWeight: '700', opacity }}>{t(mode)}</Animated.Text>;
      break;
    case '抖音双球':
      motion = <DoubleBall colors={colors} value={phase} />;
      break;
    case '单图':
      motion = <Icon name="image" size={24} color={colors.accent} />;
      break;
    case '多图定时轮播':
      motion = <View style={styles.row}>
        {(['image', 'star', 'heart'] as const).map((icon, index) => (
          <Animated.View key={icon} style={{ opacity: phase.interpolate({
            inputRange: [0, .33, .66, 1], outputRange: [0, 1, 2, 0].map(step => step === index ? 1 : 0.2),
          }) }}>
            <Icon name={icon} size={20} color={colors.accent} />
          </Animated.View>
        ))}
      </View>;
      break;
    case 'GIF':
      motion = <Animated.View style={{ transform: [{ rotate: rotation }] }}>
        <Icon name="aperture-outline" color={colors.accent} size={24} />
      </Animated.View>;
      break;
    case 'Lottie':
      motion = <Animated.View style={{ opacity, transform: [{ rotate: rotation }] }}>
        <Icon name="grid" color={colors.accent} size={24} />
      </Animated.View>;
      break;
    case '系统菊花':
      motion = <ActivityIndicator color={colors.accent} />;
      break;
  }
  return (
    <View accessible accessibilityLabel={t(mode)} accessibilityRole="progressbar" testID={`jobs.refresher.${axis}.indicator`}
      style={{ alignItems: 'center', justifyContent: 'center', minHeight: 28 }}>
      {motion}
    </View>
  );
}

export function RefreshDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const { t } = useEnvironment();
  const [mode, setMode] = useState<HeaderMode>('今日头条');
  const [expanded, setExpanded] = useState(false);
  const [verticalAction, setVerticalAction] = useState<'refresh' | 'load'>();
  const [horizontalActive, setHorizontalActive] = useState(false);
  const [loaded, setLoaded] = useState(10);
  const [side, setSide] = useState(0);
  const [times, setTimes] = useState(0);
  const verticalTask = useRef<ReturnType<typeof setTimeout> | null>(null);
  const horizontalTask = useRef<ReturnType<typeof setTimeout> | null>(null);

  function runVertical(action: 'refresh' | 'load') {
    if (verticalTask.current) return;
    setVerticalAction(action);
    verticalTask.current = setTimeout(() => {
      verticalTask.current = null;
      setLoaded(previous => action === 'refresh' ? 10 : previous + 10);
      if (action === 'refresh') setTimes(previous => previous + 1);
      setVerticalAction(undefined);
    }, 850);
  }
  useEffect(() => {
    runVertical('refresh');
    return () => {
      if (verticalTask.current) clearTimeout(verticalTask.current);
      if (horizontalTask.current) clearTimeout(horizontalTask.current);
      verticalTask.current = null;
      horizontalTask.current = null;
    };
  }, []);

  function refreshSide(edge: -1 | 0 | 1) {
    if (horizontalTask.current) return;
    setHorizontalActive(true);
    horizontalTask.current = setTimeout(() => {
      horizontalTask.current = null;
      setSide(previous => previous + edge);
      setHorizontalActive(false);
    }, 850);
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={verticalAction === 'refresh'} onRefresh={() => runVertical('refresh')}
        tintColor="transparent" colors={['transparent']} progressBackgroundColor={colors.surface} />}
    >
      <Text testID="jobs.refresher.intro" style={[styles.label, { color: colors.muted }]}>
        {t('同一套动效应用于横向刷新和纵向刷新。横向左右按钮移动卡片，下拉刷新纵向列表，底部加载更多。')}
      </Text>
      <Card colors={colors}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} testID="jobs.refresher.animationChooser"
          onPress={() => setExpanded(previous => !previous)} style={[styles.spaced, { minHeight: 44 }]}>
          <View style={{ flex: 1 }}>
            <Label colors={colors} heading>{t('动画插件')}</Label>
            <Label colors={colors} muted>{t(mode)}</Label>
          </View>
          <Icon name={expanded ? 'chevron-down' : 'chevron-forward'} size={18} color={colors.muted} />
        </Pressable>
        {expanded && (
          <View style={styles.row}>
            {headerModes.map((option, index) => (
              <Action key={option} colors={colors} secondary selected={option === mode} title={t(option)}
                testID={`jobs.refresher.mode.${index}`} onPress={() => {
                  setMode(option);
                  refreshSide(0);
                  runVertical('refresh');
                }} />
            ))}
          </View>
        )}
      </Card>
      <View testID="jobs.refresher.horizontal" style={{ gap: 8 }}>
        <Label colors={colors} heading>{t('横向刷新')}</Label>
        {horizontalActive && <RefreshActivity colors={colors} mode={mode} axis="horizontal" />}
        <ScrollView horizontal nestedScrollEnabled contentContainerStyle={{ gap: 8 }} showsHorizontalScrollIndicator={false}>
          {Array.from({ length: 6 }, (_, index) => (
            <View key={index} style={{ width: 66, height: 44, borderRadius: 8, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' }}>
              <Label colors={colors}>{side + index + 1}</Label>
            </View>
          ))}
        </ScrollView>
        <View style={styles.row}>
          <Action colors={colors} title={t('向左刷新')} secondary onPress={() => refreshSide(-1)}
            testID="jobs.refresher.horizontal.left" disabled={horizontalActive} />
          <Action colors={colors} title={t('向右刷新')} secondary onPress={() => refreshSide(1)}
            testID="jobs.refresher.horizontal.right" disabled={horizontalActive} />
        </View>
      </View>
      <View testID="jobs.refresher.vertical" style={{ gap: 8 }}>
        <Label colors={colors} heading>{t('纵向刷新内容')}</Label>
        {verticalAction === 'refresh' && <RefreshActivity colors={colors} mode={mode} axis="vertical" />}
        <Label colors={colors} muted live>{t('已完成 %@ 次下拉刷新').replace('%@', String(times))}</Label>
        {Array.from({ length: loaded }, (_, index) => (
          <Card colors={colors} key={index}><Label colors={colors}>{tr('行')} {index}</Label></Card>
        ))}
        {verticalAction === 'load' && <RefreshActivity colors={colors} mode={mode} axis="vertical" />}
        <Action colors={colors} secondary title={t('加载更多')} testID="jobs.refresher.vertical.load"
          onPress={() => runVertical('load')} disabled={verticalAction !== undefined} />
      </View>
    </ScrollView>
  );
}

export function FoldTableDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <DemoPage colors={colors}>
      {Array.from({ length: 12 }, (_, index) => (
        <Card colors={colors} key={index}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: !!open[index] }}
            onPress={() => setOpen(previous => ({ ...previous, [index]: !previous[index] }))}
            style={styles.spaced}
          >
            <View><Label colors={colors} heading>{tr('行')} {index}</Label><Label colors={colors} muted>{tr('点按折叠或展开')}</Label></View>
            <Label colors={colors} muted>{open[index] ? '⌄' : '›'}</Label>
          </Pressable>
          {open[index] && <Label colors={colors}>{`${tr('展开区域内容（可换成任意自定义 UI）\n\nIndex =')} ${index}`}</Label>}
        </Card>
      ))}
    </DemoPage>
  );
}

const venues = ['DG体育', 'DG真人', 'DG电子', 'DG彩票', 'DG棋牌', 'DA电子'];
export function ContextMenuDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [menu, setMenu] = useState<number | null>(null);
  const [result, setResult] = useState('');
  return (
    <DemoPage colors={colors}>
      <Label colors={colors} heading>{tr('选择场馆')}</Label>
      {venues.map((venue, index) => (
        <Pressable
          key={venue}
          testID={`jobs.cell-context-menu.row.${index}`}
          accessibilityRole="button"
          accessibilityHint={tr('长按预览菜单')}
          accessibilityActions={[{ name: 'longpress', label: tr('显示预览') }]}
          onAccessibilityAction={() => setMenu(index)}
          onPress={() => setResult(venue)}
          onLongPress={() => setMenu(index)}
          style={[styles.spaced, { minHeight: 50, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}
        >
          <Label colors={colors}>{tr(venue)}</Label><Label colors={colors} muted>›</Label>
        </Pressable>
      ))}
      {!!result && <Label colors={colors} muted live>{tr(result)}</Label>}
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={menu !== null} transparent animationType="fade" onRequestClose={() => setMenu(null)}>
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', backgroundColor: colors.overlay ?? '#0008' }}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(null)} accessibilityLabel={tr('关闭')} accessibilityRole="button" />
          {menu !== null && (
            <Card colors={colors}>
              <View testID="jobs.cell-context-menu.preview"><Label colors={colors} heading>{tr('预览行')} {menu}</Label></View>
              <Label colors={colors}>{tr(venues[menu] ?? '')}</Label>
              {[1, 2].map(action => (
                <Action colors={colors} title={`${tr('操作')} ${action}`} secondary key={action} onPress={() => { setResult(`${tr('操作')} ${action} · ${tr(venues[menu] ?? '')}`); setMenu(null); }} />
              ))}
              <Action colors={colors} title={tr('关闭')} secondary onPress={() => setMenu(null)} />
            </Card>
          )}
        </View>
      </Modal>
    </DemoPage>
  );
}

const holidays: Readonly<Record<string, string>> = {
  '1-1': '新年', '4-5': '清明节', '5-1': '劳动节', '6-4': '端午节', '10-1': '国庆节',
  '9-13': '中秋节', '12-25': '圣诞节', '11-30': '博尼法西奥日', '6-12': '独立日', '4-9': '勇士日',
  '11-1': '万灵节', '12-30': '黎刹日',
};

export function CalendarDemo({ colors, locale, lunar = false }: ColorsProps & { lunar?: boolean }) {
  const tr = componentText(locale);
  const [date, setDate] = useState(() => new Date());
  const [selection, setSelection] = useState<{ date: Date; active: boolean }>();
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const dayTotal = Math.ceil((days + firstDay) / 7) * 7;
  const displayLocale = formatLocale(locale ?? 'zh-Hans');
  const lunarDay = new Intl.DateTimeFormat(displayLocale, { calendar: 'chinese', day: 'numeric', month: 'short' });
  const weekday = new Intl.DateTimeFormat(displayLocale, { weekday: 'short' });
  const weekdays = Array.from({ length: 7 }, (_, day) => weekday.format(new Date(2024, 0, 7 + day)));

  return (
    <DemoPage colors={colors}>
      <View style={styles.spaced}>
        <Action colors={colors} title="‹" secondary onPress={() => setDate(new Date(year, month - 1, 1))} />
        <Label colors={colors} heading>{date.toLocaleDateString(displayLocale, { year: 'numeric', month: 'long' })}</Label>
        <Action colors={colors} title="›" secondary onPress={() => setDate(new Date(year, month + 1, 1))} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {weekdays.map((day, index) => (
          <View key={index} style={{ width: '14.2857%', minHeight: 30 }}><Label colors={colors} muted center>{day}</Label></View>
        ))}
        {Array.from({ length: dayTotal }, (_, index) => {
          const day = index - firstDay + 1;
          if (day < 1 || day > days) return <View key={index} style={{ width: '14.2857%', minHeight: 52 }} />;
          const cellDate = new Date(year, month, day);
          const label = cellDate.toLocaleDateString(displayLocale);
          const active = !!selection?.active && selection.date.getTime() === cellDate.getTime();
          const special = tr(holidays[`${month + 1}-${day}`] ?? '');
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={special ? label + ' ' + special : label}
              accessibilityState={{ selected: active }}
              onPress={() => setSelection({ date: cellDate, active: !active })}
              style={{ width: '14.2857%', minHeight: 52, justifyContent: 'center', alignItems: 'center', borderRadius: 7, backgroundColor: active ? colors.accent : colors.background }}
            >
              <Text style={{ color: active ? colors.accentText : colors.text, fontSize: 16 }}>{day}</Text>
              {(special || lunar) && <Text numberOfLines={1} style={{ fontSize: 9, color: active ? colors.accentText : colors.muted }}>{special || lunarDay.format(cellDate)}</Text>}
            </Pressable>
          );
        })}
      </View>
      <Label colors={colors} muted center live>{selection ? tr(selection.active ? '已选择：' : '已取消：') + selection.date.toLocaleDateString(displayLocale) : tr('请选择日期')}</Label>
    </DemoPage>
  );
}
