import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, Modal, PanResponder, Pressable, StatusBar, StyleSheet, Text, View,
  type NativeTouchEvent, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MediaGridItem } from './types';

export function MediaImage({ item, fit = false }: { item: MediaGridItem; fit?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [generation, setGeneration] = useState(0);
  const { colors } = useEnvironment();
  const { t } = useEnvironment();
  if (failed) {
    const icon = item.video ? 'film-outline' : 'image-outline';
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('重新加载图片')}
        style={[styles.mediaFallback, { backgroundColor: fit ? '#171719' : colors.surface }]}
        onPress={() => {
          setGeneration(generation + 1);
          setFailed(false);
        }}
      >
        <Icon name={icon} color={fit ? '#FFFFFF' : colors.muted} size={25} />
      </Pressable>
    );
  }
  return (
    <Image
      key={generation}
      resizeMode={fit ? 'contain' : 'cover'}
      source={item.image ?? { uri: item.uri }}
      onError={() => setFailed(true)}
      style={styles.mediaImage}
      accessibilityIgnoresInvertColors
    />
  );
}

function VideoSlide({ url, muted }: { url: VideoSource; muted: boolean }) {
  const { t } = useEnvironment();
  const [failure, setFailure] = useState<string>();
  const player = useVideoPlayer(url, instance => {
    instance.muted = muted;
    instance.play();
  });
  useEffect(() => { player.muted = muted; }, [muted, player]);
  useEffect(() => {
    const subscription = player.addListener('statusChange', event => setFailure(event.error?.message));
    return () => subscription.remove();
  }, [player]);

  return (
    <View style={styles.videoSlide}>
      <VideoView nativeControls player={player} style={styles.videoView} contentFit="contain" />
      {failure && <Text style={styles.videoError}>{t('视频加载失败')} {failure}</Text>}
    </View>
  );
}

function pinchDistance(touches: readonly NativeTouchEvent[]) {
  const [first, second] = touches;
  return first && second ? Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY) : 0;
}

function ZoomableImage({ item, setPaging }: { item: MediaGridItem; setPaging: (enabled: boolean) => void }) {
  const [scale, setScale] = useState(1);
  const currentScale = useRef(1);
  const pinch = useMemo(() => {
    let startDistance = 0;
    let startScale = 1;
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: ({ nativeEvent }) => nativeEvent.touches.length > 1,
      onPanResponderGrant: ({ nativeEvent }) => {
        startDistance = pinchDistance(nativeEvent.touches);
        startScale = currentScale.current;
        setPaging(false);
      },
      onPanResponderMove: ({ nativeEvent }) => {
        const distance = pinchDistance(nativeEvent.touches);
        if (!distance || !startDistance) return;
        const next = Math.max(1, Math.min(4, startScale * distance / startDistance));
        currentScale.current = next;
        setScale(next);
      },
      onPanResponderRelease: () => setPaging(true),
      onPanResponderTerminate: () => setPaging(true),
    });
  }, [setPaging]);

  const lastTap = useRef(0);
  return (
    <Pressable {...pinch.panHandlers} onPress={() => {
      const now = Date.now();
      if (now - lastTap.current < 350) {
        const next = currentScale.current === 1 ? 2 : 1;
        currentScale.current = next;
        setScale(next);
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
    }} style={styles.zoomArea}>
      <View style={[styles.zoomImage, { transform: [{ scale }] }]}>
        <MediaImage item={item} fit />
      </View>
    </Pressable>
  );
}

export function Gallery({ items, initial, onClose }: { items: readonly MediaGridItem[]; initial: number; onClose: () => void }) {
  const { t } = useEnvironment();
  const [index, setIndex] = useState(initial);
  const [paging, setPaging] = useState(true);
  const [muted, setMuted] = useState(true);
  const swipeDown = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (event, gesture) => paging && event.nativeEvent.touches.length === 1 && Math.abs(gesture.dy) > 20 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.25,
    onPanResponderRelease: (_, gesture) => { if (Math.abs(gesture.dy) >= 65) onClose(); },
  }), [onClose, paging]);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
      animationType="fade" onRequestClose={onClose}>
      <StatusBar barStyle="light-content" />
      <View {...swipeDown.panHandlers} style={[styles.browser, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.viewerHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('关闭')} onPress={onClose} style={styles.viewerClose}>
            <Icon name="close" color="#FFFFFF" />
          </Pressable>
          <Text style={styles.viewerIndex}>{index + 1} / {items.length}</Text>
          {items[index]?.video != null ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t(muted ? '开启声音' : '关闭声音')}
              onPress={() => setMuted(value => !value)} style={styles.viewerClose}>
              <Icon name={muted ? 'volume-mute' : 'volume-high'} color="#FFFFFF" size={22} />
            </Pressable>
          ) : <View style={styles.viewerClose} />}
        </View>
        <FlatList
          key={width}
          data={items}
          horizontal
          pagingEnabled
          scrollEnabled={paging}
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, item) => ({ length: width, offset: width * item, index: item })}
          initialScrollIndex={index}
          keyExtractor={item => String(item.id)}
          onMomentumScrollEnd={({ nativeEvent }) => setIndex(Math.round(nativeEvent.contentOffset.x / width))}
          style={styles.browserList}
          renderItem={({ item, index: itemIndex }) => (
            <View style={{ width, flex: 1 }}>
              {item.video != null && itemIndex === index
                ? <VideoSlide url={item.video} muted={muted} />
                : <ZoomableImage item={item} setPaging={setPaging} />}
            </View>
          )}
        />
        <View style={styles.dots}>
          {items.map((item, itemIndex) => <View key={item.id} style={[styles.dot, index === itemIndex && styles.currentDot]} />)}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  mediaImage: { width: '100%', height: '100%' },
  mediaFallback: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', alignSelf: 'center', gap: 7, paddingVertical: 12 },
  dot: { width: 7, height: 7, borderWidth: 1, borderColor: '#FFFFFF', borderRadius: 4 },
  currentDot: { backgroundColor: '#FFFFFF' },
  browser: { flex: 1, backgroundColor: '#000000' },
  browserList: { flex: 1 },
  viewerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  viewerClose: { width: 50, height: 44, alignItems: 'center', justifyContent: 'center' },
  viewerIndex: { color: '#FFFFFF', fontSize: 16, fontVariant: ['tabular-nums'] },
  zoomArea: { flex: 1, overflow: 'hidden', justifyContent: 'center' },
  zoomImage: { flex: 1 },
  videoSlide: { flex: 1, justifyContent: 'center' },
  videoView: { width: '100%', aspectRatio: 1.78 },
  videoError: { color: '#FFFFFF', padding: 16, textAlign: 'center' },
});
