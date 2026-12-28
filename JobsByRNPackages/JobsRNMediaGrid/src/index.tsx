import { Icon, useEnvironment } from '@jobs-rn/shell';
import * as Picker from 'expo-image-picker';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo, Animated, LayoutAnimation, Modal, Pressable, StyleSheet, Text, Vibration, View, useWindowDimensions,
  type GestureResponderEvent, type LayoutRectangle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gallery, MediaImage } from './Gallery';
import type { MediaGridItem } from './types';

export type { MediaGridItem } from './types';

export const maximumItems = 9;
let nextID = 0;
type Position = { x: number; y: number };
type Hold = { index: number; origin: Position; current: Position; timer: ReturnType<typeof setTimeout>; active: boolean };

function point(event: GestureResponderEvent): Position {
  return { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
}

export function JobsMediaGrid({ items, editing = false, onChange }: {
  items: readonly MediaGridItem[];
  editing?: boolean;
  onChange?: (items: MediaGridItem[]) => void;
}) {
  const { colors, t, notify } = useEnvironment();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [source, setSource] = useState(false);
  const [preview, setPreview] = useState<number>();
  const [drag, setDrag] = useState<Position>();
  const [width, setWidth] = useState(0);
  const [reduce, setReduce] = useState(false);
  const root = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef<Position>({ x: 0, y: 0 });
  const boxes = useRef<LayoutRectangle[]>([]);
  const hold = useRef<Hold | null>(null);
  const alive = useRef(true);
  const selection = useRef<symbol | null>(null);
  const shake = useRef(new Animated.Value(0)).current;
  const visible = items.slice(0, maximumItems);
  // onLayout 可能将可用宽度向上取整。留出一个物理像素，避免第三格换行。
  const edge = Math.max(0, (width - 12 - StyleSheet.hairlineWidth) / 3);
  const binTop = height - insets.bottom - 60;

  function release() {
    if (hold.current) clearTimeout(hold.current.timer);
    hold.current = null;
    setDrag(undefined);
  }

  useEffect(() => {
    alive.current = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (alive.current) setReduce(enabled); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive.current = false;
      selection.current = null;
      if (hold.current) clearTimeout(hold.current.timer);
      subscription.remove();
    };
  }, []);

  const dragging = drag !== undefined;
  useEffect(() => {
    if (!dragging || reduce) return;
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]));
    animation.start();
    return () => { animation.stop(); shake.setValue(0); };
  }, [dragging, reduce, shake]);

  useEffect(() => {
    if (!editing) {
      selection.current = null;
      release();
      setSource(false);
    }
  }, [editing]);

  function begin(index: number, event: GestureResponderEvent) {
    const start = point(event);
    root.current?.measureInWindow((x, y) => { origin.current = { x, y }; });
    const current: Hold = {
      index, origin: start, current: start, active: false,
      timer: setTimeout(() => {
        if (hold.current !== current) return;
        Vibration.vibrate(25);
        current.active = true;
        setDrag(start);
      }, 500),
    };
    hold.current = current;
  }

  function move(event: GestureResponderEvent) {
    const current = hold.current;
    if (!current) return;
    const next = point(event);
    current.current = next;
    if (current.active) setDrag(next);
    else if (Math.hypot(next.x - current.origin.x, next.y - current.origin.y) > 12) release();
  }

  function finish(event: GestureResponderEvent) {
    const current = hold.current;
    const next = point(event);
    release();
    if (!current?.active) return;
    if (next.y >= binTop) {
      if (!reduce) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      onChange?.(visible.filter((_, index) => index !== current.index));
      return;
    }
    const x = next.x - origin.current.x;
    const y = next.y - origin.current.y;
    const target = visible.findIndex((_, index) => {
      const rect = boxes.current[index];
      return rect && x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
    });
    if (Math.hypot(next.x - current.origin.x, next.y - current.origin.y) <= 12) {
      setPreview(current.index);
    } else if (target >= 0 && target !== current.index) {
      const reordered = [...visible];
      const sourceItem = reordered[current.index];
      const targetItem = reordered[target];
      if (!sourceItem || !targetItem) return;
      if (!reduce) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      [reordered[target], reordered[current.index]] = [sourceItem, targetItem];
      onChange?.(reordered);
    }
  }

  async function pick(camera: boolean) {
    if (!alive.current || !editing || selection.current) return;
    setSource(false);
    const slots = maximumItems - visible.length;
    if (slots <= 0) return;
    // 离页或退出编辑后，旧的权限和选择结果不能影响下一次操作。
    const request = Symbol();
    selection.current = request;
    try {
      if (camera) {
        const { granted } = await Picker.requestCameraPermissionsAsync();
        if (selection.current !== request) return;
        if (!granted) {
          notify(t('请在系统设置中允许相机访问。'));
          return;
        }
      }
      const options: Picker.ImagePickerOptions = {
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: !camera,
        selectionLimit: slots,
        quality: 1,
      };
      const result = camera ? await Picker.launchCameraAsync(options) : await Picker.launchImageLibraryAsync(options);
      if (selection.current !== request || result.canceled) return;
      if (!result.assets.length) {
        notify(t('无法选择媒体'));
        return;
      }
      onChange?.([...visible, ...result.assets.slice(0, slots).map<MediaGridItem>(asset => ({
        id: 'local-' + (++nextID),
        ...(asset.type === 'video' ? { video: asset.uri } : { uri: asset.uri }),
      }))]);
    } catch {
      if (selection.current === request) notify(t(camera ? '相机不可用' : '无法选择媒体'));
    } finally {
      if (selection.current === request) selection.current = null;
    }
  }

  const tiles = visible.map((item, index) => {
    const label = t(item.video == null ? '查看图片' : '播放视频') + ' ' + (index + 1);
    const child = (
      <>
        {(item.uri || item.image) && <View pointerEvents="none" style={StyleSheet.absoluteFill}><MediaImage item={item} /></View>}
        {item.video != null && <View pointerEvents="none" style={styles.badge}><Icon name="play" color="#FFFFFF" size={15} /></View>}
      </>
    );
    const style = [styles.tile, { width: edge, height: edge, backgroundColor: colors.surface }];
    if (!editing) return (
      <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={label} style={style}
        onPress={() => setPreview(index)} onLongPress={() => { Vibration.vibrate(25); setPreview(index); }}>
        {child}
      </Pressable>
    );
    const order = index % 2 === 0 ? ['-2deg', '2deg'] : ['2deg', '-2deg'];
    return (
      <Animated.View key={item.id} accessible accessibilityRole="button" accessibilityLabel={label}
        onAccessibilityTap={() => setPreview(index)}
        onLayout={event => { boxes.current[index] = event.nativeEvent.layout; }}
        onStartShouldSetResponder={() => true}
        onResponderGrant={event => begin(index, event)} onResponderMove={move}
        onResponderRelease={finish} onResponderTerminate={release}
        style={[...style, dragging && !reduce && {
          transform: [{ rotate: shake.interpolate({ inputRange: [0, 1], outputRange: order }) }],
        }]}>
        {child}
      </Animated.View>
    );
  });
  const ghost = dragging && hold.current ? visible[hold.current.index] : undefined;

  return (
    <View ref={root} collapsable={false} style={styles.grid} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 12 && tiles}
      {width > 12 && editing && visible.length < maximumItems && (
        <Pressable accessibilityRole="button" accessibilityLabel={t('添加资源')}
          style={[styles.tile, { width: edge, height: edge, borderWidth: 1, borderColor: colors.muted }]}
          onPress={() => setSource(true)}>
          <Text style={{ color: colors.text, fontSize: 28 }}>+</Text>
        </Pressable>
      )}
      {drag && (
        <>
          <View pointerEvents="none" style={[styles.bin, {
            backgroundColor: colors.danger, top: binTop - origin.current.y, left: -origin.current.x,
          }]}>
            <Text style={[styles.binLabel, { color: colors.accentText }]}>🗑︎ {t('拖动到此处进行删除')}</Text>
          </View>
          {ghost && <View pointerEvents="none" style={[styles.ghost, {
            backgroundColor: colors.surface,
            left: drag.x - origin.current.x - 31, top: drag.y - origin.current.y - 31,
          }]}><MediaImage item={ghost} /></View>}
        </>
      )}
      {preview !== undefined && visible.length > 0 && (
        <Gallery items={visible} initial={preview} onClose={() => setPreview(undefined)} />
      )}
      {source && (
        <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
          transparent animationType="slide" onRequestClose={() => setSource(false)}>
          <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
            <Pressable accessibilityLabel={t('取消')} style={StyleSheet.absoluteFill} onPress={() => setSource(false)} />
            <View style={[styles.sheet, { backgroundColor: colors.raised, paddingBottom: 12 + insets.bottom }]}>
              <Pressable style={styles.sheetAction} onPress={() => void pick(true)}><Text style={{ color: colors.text }}>{t('相机')}</Text></Pressable>
              <Pressable style={styles.sheetAction} onPress={() => void pick(false)}><Text style={{ color: colors.text }}>{t('相册')}</Text></Pressable>
              <Pressable style={styles.sheetAction} onPress={() => setSource(false)}><Text style={{ color: colors.danger }}>{t('取消')}</Text></Pressable>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { width: '100%', maxWidth: 480, gap: 6, flexDirection: 'row', flexWrap: 'wrap', overflow: 'visible' },
  tile: { alignItems: 'center', justifyContent: 'center', borderRadius: 8, overflow: 'hidden' },
  badge: { position: 'absolute', right: 5, bottom: 5, padding: 5, borderRadius: 14, backgroundColor: '#142334ba' },
  bin: { position: 'absolute', width: '130%', height: 60, zIndex: 40, alignItems: 'center', justifyContent: 'center' },
  binLabel: { fontWeight: '600' },
  ghost: { position: 'absolute', width: 62, height: 62, borderRadius: 8, zIndex: 41, overflow: 'hidden' },
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { padding: 10, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  sheetAction: { minHeight: 45, alignItems: 'center', justifyContent: 'center' },
});
