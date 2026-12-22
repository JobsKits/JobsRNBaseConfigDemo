import { PhotoSourceSheet, useEnvironment } from '@jobs-rn/shell';
import { useEffect, useRef, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Action, Card, DemoPage, Field, Label, Segmented, styles, type ColorsProps } from '../../Controls';

type Choice = { title: string; icon: string };
const menuOptions: readonly Choice[] = [
  { title: '复制', icon: '▣' },
  { title: '消息', icon: '✉' },
  { title: '数据库', icon: '▤' },
  { title: '二维码', icon: '▦' },
  { title: '设置', icon: '⚙' },
];

export function DropdownDemo({ colors }: ColorsProps) {
  const [expanded, setExpanded] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [popover, setPopover] = useState<'custom' | 'dialog' | null>(null);
  const [selection, setSelection] = useState('');
  const expansion = useRef(new Animated.Value(0)).current;
  useEffect(() => () => expansion.stopAnimation(), [expansion]);

  function toggle(becameExpanded: boolean) {
    setExpanded(becameExpanded);
    if (becameExpanded) setMenuMounted(true);
    expansion.stopAnimation();
    Animated.timing(expansion, { toValue: becameExpanded ? menuOptions.length * 46 : 0, duration: 190, useNativeDriver: false }).start(({ finished }) => {
      if (finished && !becameExpanded) setMenuMounted(false);
    });
  }

  return (
    <DemoPage colors={colors}>
      <View style={{ gap: 16, paddingTop: 22 }}>
        <View>
          <Pressable
            testID="jobs.popover.anchor"
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            onPress={() => toggle(!expanded)}
            style={[styles.button, { backgroundColor: colors.accent }]}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.accentText }}>{expanded ? '隐藏 ▴' : '☷ 从按钮处弹出列表 ▾'}</Text>
          </Pressable>
          {menuMounted && (
            <Animated.View
              accessibilityElementsHidden={!expanded}
              importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
              pointerEvents={expanded ? 'auto' : 'none'}
              style={{ height: expansion, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, overflow: 'hidden', backgroundColor: colors.surface }}
            >
              {menuOptions.map(item => (
                <Pressable
                  key={item.title}
                  accessibilityRole="button"
                  onPress={() => { setSelection(item.title); toggle(false); }}
                  style={({ pressed }) => [styles.row, { minHeight: 46, paddingHorizontal: 14, backgroundColor: pressed ? colors.background : colors.surface, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}
                >
                  <Text style={{ color: colors.accent, width: 23, fontSize: 19 }}>{item.icon}</Text>
                  <Label colors={colors}>{item.title}</Label>
                </Pressable>
              ))}
            </Animated.View>
          )}
        </View>
        <Action colors={colors} testID="jobs.popover.topRight" title="✦ 从右上角弹出【自定义内容】 ▶︎" onPress={() => { toggle(false); setPopover('custom'); }} />
        <Action colors={colors} secondary title="◎ 测试 JobsDialogBox ▶︎" onPress={() => { toggle(false); setPopover('dialog'); }} />
        {!!selection && <Label colors={colors} muted live>点击：{selection}</Label>}
      </View>
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        transparent visible={popover !== null} animationType="fade" onRequestClose={() => setPopover(null)}>
        <View style={{ flex: 1, justifyContent: popover === 'custom' ? 'flex-start' : 'center', paddingTop: popover === 'custom' ? 64 : 0, paddingHorizontal: 24 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="关闭弹层" onPress={() => setPopover(null)} style={[StyleSheet.absoluteFill, { backgroundColor: '#0006' }]} />
          <View accessibilityViewIsModal style={{ alignSelf: popover === 'custom' ? 'flex-end' : 'stretch', maxWidth: 360 }}>
            <Card colors={colors}>
              <Label colors={colors} heading>{popover === 'custom' ? '这是自定义内容' : '昵称修改说明'}</Label>
              {popover === 'dialog' && (
                <Label colors={colors}>电话、QQ、微信号、全数字或不雅用语将无法通过审核。中文昵称最多 8 字，30 日内仅能更改一次。</Label>
              )}
              <Action colors={colors} title="我知道了" onPress={() => setPopover(null)} />
            </Card>
          </View>
        </View>
      </Modal>
    </DemoPage>
  );
}

export function AlertsDemo({ colors }: ColorsProps) {
  const { t } = useEnvironment();
  const [name, setName] = useState('唐老鸭');
  const [edit, setEdit] = useState(name);
  const [mode, setMode] = useState<'rename' | 'action' | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [choice, setChoice] = useState('');

  function showChoices() {
    const options = ['删除', '取消'];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({
        title: '操作',
        options,
        cancelButtonIndex: options.length - 1,
        destructiveButtonIndex: 0,
      }, index => {
        const selected = options[index];
        if (selected && selected !== '取消') setChoice(selected);
      });
    } else {
      setMode('action');
    }
  }

  function rename(next: string) {
    const value = next.trim();
    if (value) setName(value);
    setMode(null);
  }

  return (
    <DemoPage colors={colors}>
      <Action colors={colors} title="① 简单 Alert" onPress={() => Alert.alert('提示', '这是一条简单提示', [{ text: 'OK' }])} />
      <Action colors={colors} title="② 输入框 Alert（读取文本）" onPress={() => {
        if (Platform.OS === 'ios') Alert.prompt('重命名', '请输入新的名称', [{ text: '取消', style: 'cancel' }, { text: '确定', onPress: value => rename(value ?? '') }], 'plain-text', name);
        else { setEdit(name); setMode('rename'); }
      }} />
      <Label colors={colors} muted>{name}</Label>
      <Action colors={colors} title={`③ ${t('照片来源')}`} onPress={() => setSourceOpen(true)} />
      <Action colors={colors} title="④ 从当前按钮处弹出" onPress={showChoices} />
      <Action colors={colors} title="⑤ Critical Alert" onPress={() => Alert.alert('危险操作', '此操作不可撤销', [
        { text: '取消', style: 'cancel' },
        { text: '删库跑路', style: 'destructive', onPress: () => setChoice('已确认示例操作') },
      ])} />
      {!!choice && <Label colors={colors} muted live>{choice}</Label>}
      <PhotoSourceSheet visible={sourceOpen} onClose={() => setSourceOpen(false)}
        onAlbum={() => setChoice(t('相册'))} onCamera={() => setChoice(t('照相'))} />
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        transparent visible={mode !== null} animationType="fade" onRequestClose={() => setMode(null)}>
        <View style={overlayStyle.center}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMode(null)} accessibilityRole="button" accessibilityLabel="关闭" />
          <Card colors={colors}>
            <Label colors={colors} heading>{mode === 'rename' ? '重命名' : '操作'}</Label>
            {mode === 'rename' ? (
              <>
                <Field colors={colors} value={edit} onChangeText={setEdit} accessibilityLabel="新名称" />
                <Action colors={colors} title="确定" onPress={() => rename(edit)} />
              </>
            ) : (
              <Action colors={colors} title="删除" secondary onPress={() => { setChoice('删除'); setMode(null); }} />
            )}
            <Action colors={colors} title="取消" secondary onPress={() => setMode(null)} />
          </Card>
        </View>
      </Modal>
    </DemoPage>
  );
}

const directions = ['上', '下', '左', '右'] as const;
type Direction = (typeof directions)[number];
type Presentation = 'viewPush' | 'push' | 'present' | 'drawer';

export function PresentationDemo({ colors, variant }: ColorsProps & { variant: Presentation }) {
  const bounds = useWindowDimensions();
  const [direction, setDirection] = useState<Direction | null>(null);
  const [sheet, setSheet] = useState<'system' | 'half' | 'inner' | null>(null);
  const [result, setResult] = useState('');
  const [ratio, setRatio] = useState('75%');
  const [follow, setFollow] = useState('内容跟随');
  const slide = useRef(new Animated.Value(1)).current;

  useEffect(() => () => slide.stopAnimation(), [slide]);

  function open(from: Direction) {
    if (direction || sheet) return;
    slide.setValue(1);
    setDirection(from);
    Animated.timing(slide, { toValue: 0, duration: 240, useNativeDriver: true }).start();
  }

  function close(selection?: string) {
    if (selection) setResult(`回来了 ${selection}`);
    if (direction) {
      Animated.timing(slide, { toValue: 1, duration: 200, useNativeDriver: true }).start(({ finished }) => {
        if (finished) setDirection(null);
      });
    } else setSheet(null);
  }

  function present(kind: 'system' | 'half' | 'inner') {
    if (!sheet && !direction) setSheet(kind);
  }

  function directionStyle() {
    const distance = variant === 'drawer' ? 480 : 1000;
    switch (direction) {
      case '上': return [{ translateY: Animated.multiply(slide, -distance) }];
      case '下': return [{ translateY: Animated.multiply(slide, distance) }];
      case '左': return [{ translateX: Animated.multiply(slide, -distance) }];
      default: return [{ translateX: Animated.multiply(slide, distance) }];
    }
  }

  const atBottom = direction === '下' || sheet === 'half';
  const atTop = direction === '上';
  const isVertical = atBottom || atTop;
  const drawerFraction = parseInt(ratio, 10) / 100;
  const drawerOffset = (isVertical ? bounds.height : bounds.width) * drawerFraction;
  const followPosition = Animated.multiply(Animated.subtract(1, slide), drawerOffset * (direction === '左' || direction === '上' ? 1 : -1));
  const movingContent = variant === 'drawer' && direction && follow === '内容跟随'
    ? { transform: isVertical ? [{ translateY: followPosition }] : [{ translateX: followPosition }] }
    : undefined;

  return (
    <DemoPage colors={colors}>
      <Animated.View style={[{ gap: 14 }, movingContent]}>
      {variant === 'present' ? (
        <>
          <Label colors={colors} heading>安全 Present</Label>
          <Label colors={colors} muted>防重入 · UIView 触发 · 320pt Half Sheet</Label>
          <Action colors={colors} testID="jobs.safePresent.system" title="系统 present（连点不会重复）" onPress={() => present('system')} />
          <Action colors={colors} testID="jobs.safePresent.inner" title="从 UIView 触发" onPress={() => present('inner')} />
          <Action colors={colors} testID="jobs.safePresent.halfSheet" title="自定义高度 present (320)" onPress={() => present('half')} />
        </>
      ) : (
        <>
          {variant === 'drawer' && (
            <>
              <Label colors={colors}>展开比例</Label>
              <Segmented colors={colors} options={['50%', '75%', '90%']} value={ratio} onChange={setRatio} />
              <Label colors={colors}>跟随模式</Label>
              <Segmented colors={colors} options={['内容跟随', '覆盖内容']} value={follow} onChange={setFollow} />
            </>
          )}
          <Label colors={colors} muted>从指定方向进入，返回时沿原方向退出。</Label>
          {directions.map(item => <Action key={item} colors={colors} title={`从${item}方打开`} onPress={() => open(item)} />)}
        </>
      )}
      {!!result && <Label colors={colors} muted live>{result}</Label>}
      </Animated.View>
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        animationType={sheet ? 'slide' : 'none'}
        visible={direction !== null || sheet !== null}
        transparent
        onRequestClose={() => close()}
      >
        <View style={{ flex: 1, justifyContent: atBottom ? 'flex-end' : atTop ? 'flex-start' : 'center', alignItems: direction === '左' ? 'flex-start' : direction === '右' ? 'flex-end' : 'stretch' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="返回" onPress={() => close()} style={[StyleSheet.absoluteFill, { backgroundColor: '#0007' }]} />
          <Animated.View
            accessibilityViewIsModal
            style={{
              transform: direction ? directionStyle() : [],
              minHeight: sheet === 'half' ? 320 : variant === 'drawer' ? (isVertical ? drawerOffset : '100%') : 220,
              width: variant === 'drawer' && !isVertical ? (ratio === '50%' ? '50%' : ratio === '90%' ? '90%' : '75%') : '100%',
              backgroundColor: colors.background,
              borderRadius: 16,
              padding: 24,
              gap: 12,
            }}
          >
            <Label colors={colors} heading>{direction ? `从${direction}方进入` : '请选择一个项目'}</Label>
            {['大树', '小草', '太阳'].map(item => <Action key={item} colors={colors} title={item} secondary onPress={() => close(item)} />)}
            <Action colors={colors} title="返回 / 结束" onPress={() => close()} />
          </Animated.View>
        </View>
      </Modal>
    </DemoPage>
  );
}

type Overlay = { title: string; message: string; position: 'top' | 'center' | 'bottom'; auto?: boolean };

export function EntryKitDemo({ colors }: ColorsProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Overlay[]>([]);
  const [entry, setEntry] = useState<Overlay | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (!entry?.auto) return;
    const task = setTimeout(() => setEntry(queue.current.shift() ?? null), 1800);
    timer.current = task;
    return () => clearTimeout(task);
  }, [entry]);

  const banners = [
    { label: '顶部 Banner（2s 自动消失）', overlay: { title: '已完成', message: '数据保存成功', position: 'top', auto: true } },
    { label: '中心 Toast（缩放进入）', overlay: { title: '提示', message: '中心 Toast', position: 'center', auto: true } },
    { label: '底部半高 Sheet（可拖动&键盘避让）', overlay: { title: '底部面板', message: '请在下方输入内容', position: 'bottom' } },
    { label: '全屏公告（点遮罩关闭）', overlay: { title: '公告', message: '📢 这是一则全屏公告\n点空白可关闭', position: 'center' } },
    { label: '中心 Toast（确认按钮关闭）', overlay: { title: '提示', message: '点按确认关闭', position: 'center' } },
  ] as const;

  function close() {
    setEntry(queue.current.shift() ?? null);
  }

  return (
    <DemoPage colors={colors}>
      {banners.map(item => <Action key={item.label} colors={colors} title={item.label} onPress={() => { queue.current = []; setEntry(item.overlay); }} />)}
      <Action colors={colors} title="队列与优先级（先排队，再插队）" onPress={() => {
        queue.current = [1, 2, 3].map(index => ({ title: '队列演示', message: `普通 #${index}`, position: 'top', auto: true }));
        setEntry({ title: '队列演示', message: '⚡️ 高优先级覆盖', position: 'top', auto: true });
      }} />
      <Action colors={colors} title="手动关闭所有" secondary onPress={() => { queue.current = []; setEntry(null); }} />
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={entry !== null} transparent animationType="fade" onRequestClose={close}>
        <View style={[overlayStyle.center, { justifyContent: entry?.position === 'top' ? 'flex-start' : entry?.position === 'bottom' ? 'flex-end' : 'center', paddingTop: entry?.position === 'top' ? 64 : 20 }]}>
          <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="关闭弹层" onPress={close} />
          {entry && (
            <Card colors={colors}>
              <Label colors={colors} heading>{entry.title}</Label>
              <Label colors={colors}>{entry.message}</Label>
              {entry.position === 'bottom' && <Field colors={colors} value={note} onChangeText={setNote} accessibilityLabel="面板输入" />}
              {!entry.auto && <Action colors={colors} title="确认" onPress={close} />}
            </Card>
          )}
        </View>
      </Modal>
    </DemoPage>
  );
}

const overlayStyle = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0008' },
});
