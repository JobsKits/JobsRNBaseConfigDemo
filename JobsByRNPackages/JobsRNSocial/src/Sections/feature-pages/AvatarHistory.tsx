import { Icon, PhotoSourceSheet, useEnvironment } from '@jobs-rn/shell';
import { useIsFocused } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useVideoPlayer, VideoView, type VideoPlayerStatus, type VideoSource } from 'expo-video';
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Animated, AppState, Image, PanResponder, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSocialFeedback } from '../../feedback';
import { useSocialText } from '../../ui';

export type JobsAvatarItem = {
  icon: Parameters<typeof Icon>[0]['name'];
  color: string;
  title: string;
  preview?: ImageSourcePropType;
  video?: VideoSource;
};
export type JobsAvatarSelection = { current: string; history: readonly string[] };
const avatars = {
  sun: { icon: 'sunny', color: '#F08A17', title: '太阳' },
  leaf: { icon: 'leaf', color: '#3A9855', title: '绿叶' },
  moon: {
    icon: 'moon', color: '#7C59CC', title: '月亮',
    preview: require('../../../Resource/avatar-history-preview.gif') as number,
    video: require('../../../Resource/avatar-history-sample.mp4') as number,
  },
  plane: { icon: 'paper-plane', color: '#2BA9B4', title: '纸飞机' },
} satisfies Record<string, JobsAvatarItem>;

const demoHistory = ['leaf', 'moon', 'plane'];
const collapsedHeight = 96;
const expandedHeight = 272;
const pullThreshold = 83;

function AvatarVideo({ source, title, itemID, fallback, onDelete }: {
  source: VideoSource;
  title: string;
  itemID: string;
  fallback: ReactNode;
  onDelete: () => void;
}) {
  const [muted, setMuted] = useState(true);
  const t = useSocialText();
  const player = useVideoPlayer(source, instance => {
    instance.loop = true;
    instance.muted = true;
    instance.audioMixingMode = 'mixWithOthers';
    instance.keepScreenOnWhilePlaying = false;
    instance.play();
  });
  const [status, setStatus] = useState<VideoPlayerStatus>(player.status);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  useEffect(() => {
    setMuted(true);
    setStatus(player.status);
    const listener = player.addListener('statusChange', event => setStatus(event.status));
    return () => listener.remove();
  }, [player]);

  const failed = status === 'error';
  const buffering = !failed && (!firstFrameReady || status === 'loading');
  return (
    <View style={styles.video}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.buffering]}>
        {fallback}
      </View>
      {!failed && (
        <View pointerEvents="none" importantForAccessibility="no-hide-descendants"
          style={[StyleSheet.absoluteFill, { opacity: firstFrameReady ? 1 : 0 }]}>
          <VideoView player={player} nativeControls={false} style={styles.video} contentFit="cover" surfaceType="textureView"
            onFirstFrameRender={() => setFirstFrameReady(true)} />
        </View>
      )}
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="imagebutton" accessibilityLabel={title}
        onLongPress={onDelete} testID={itemID} />
      {buffering && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.buffering]}>
          <ActivityIndicator size="large" color="#FFFFFF" style={styles.spinner} testID="jobs.avatarHistory.videoBuffering" />
        </View>
      )}
      {!failed && <Pressable
        style={styles.mute}
        testID="jobs.avatarHistory.videoSound"
        accessibilityRole="button"
        accessibilityLabel={t(muted ? '开启视频声音' : '关闭视频声音')}
        onPress={() => {
          player.muted = !muted;
          setMuted(!muted);
        }}
      >
        <Icon name={muted ? 'volume-mute-outline' : 'volume-high-outline'} color="#fff" size={22} />
      </Pressable>}
    </View>
  );
}

function HistoryImage({ item, active, compact }: { item: JobsAvatarItem; active: boolean; compact?: boolean }) {
  if (item.preview && (!item.video || active)) return <Image source={item.preview} style={styles.video} resizeMode="cover" />;
  return <Icon name={item.icon} color={item.color} size={compact ? 64 : 120} />;
}

export function JobsAvatarHistory({
  media, initialCurrent, initialHistory, selection, onSelectionChange, allowsAutomaticPaging = true, visible = true,
  editing = false, onEdit, requestedHistoryID,
}: {
  media: Readonly<Record<string, JobsAvatarItem>>;
  initialCurrent: string;
  initialHistory: readonly string[];
  selection?: JobsAvatarSelection;
  onSelectionChange?: (value: JobsAvatarSelection) => void;
  allowsAutomaticPaging?: boolean;
  visible?: boolean;
  editing?: boolean;
  onEdit?: () => void;
  requestedHistoryID?: string;
}) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const playFeedback = useSocialFeedback();
  const [localSelection, setLocalSelection] = useState<JobsAvatarSelection>({ current: initialCurrent, history: initialHistory });
  const requested = selection ?? localSelection;
  const current = Object.hasOwn(media, requested.current)
    ? requested.current : requested.history.find(id => Object.hasOwn(media, id)) ?? Object.keys(media)[0] ?? '';
  const history = useMemo(
    () => [...new Set(requested.history)].filter(id => id !== current && Object.hasOwn(media, id)),
    [current, media, requested.history],
  );
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(AppState.currentState === 'active');
  const [interacting, setInteracting] = useState(false);
  const [position, setPosition] = useState(0);
  const [width, setWidth] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const canPageAutomatically = allowsAutomaticPaging && ![current, ...history].some(id => media[id]?.video);
  const gallery = useRef<ComponentRef<typeof ScrollView>>(null);
  const height = useRef(new Animated.Value(collapsedHeight)).current;
  const lastWidth = useRef(0);
  const expansion = useRef(false);
  const revealedRequest = useRef<string>(undefined);
  const firstHistoryID = history[0];
  const activePage = Math.min(Math.max(0, position), Math.max(0, history.length - 1));

  useEffect(() => {
    const listener = AppState.addEventListener('change', state => setPlaying(state === 'active'));
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (visible) return;
    expansion.current = false;
    height.stopAnimation();
    height.setValue(collapsedHeight);
    setExpanded(false);
    setPosition(0);
    setInteracting(false);
  }, [visible, height]);

  useEffect(() => {
    if (expanded && history.length === 0) {
      expansion.current = false;
      height.stopAnimation();
      height.setValue(collapsedHeight);
      setExpanded(false);
      setInteracting(false);
    }
    if (activePage !== position || lastWidth.current !== width) {
      lastWidth.current = width;
      gallery.current?.scrollTo({ x: activePage * width, animated: false });
      setPosition(activePage);
    }
  }, [activePage, expanded, height, history.length, position, width]);

  useEffect(() => {
    if (!requestedHistoryID || firstHistoryID !== requestedHistoryID || revealedRequest.current === requestedHistoryID) return;
    revealedRequest.current = requestedHistoryID;
    expansion.current = true;
    setPosition(0);
    setInteracting(false);
    setExpanded(true);
    height.setValue(expandedHeight);
    gallery.current?.scrollTo({ x: 0, animated: false });
  }, [firstHistoryID, height, requestedHistoryID]);

  useEffect(() => {
    if (!canPageAutomatically || !expanded || !playing || !visible || interacting || editing || deleting || history.length < 2 || !width) return;
    const timer = setTimeout(() => {
      const next = (activePage + 1) % history.length;
      gallery.current?.scrollTo({ x: next * width, animated: true });
      setPosition(next);
    }, 5000);
    return () => clearTimeout(timer);
  }, [activePage, canPageAutomatically, expanded, playing, visible, interacting, editing, deleting, history.length, width]);

  const changeSelection = (value: JobsAvatarSelection) => {
    if (selection === undefined) setLocalSelection(value);
    onSelectionChange?.(value);
  };

  const makeCurrent = (id: string) => {
    if (id === current) return;
    changeSelection({ current: id, history: [...(current ? [current] : []), ...history.filter(entry => entry !== id)] });
  };

  const settle = (open: boolean) => {
    if (open && !expansion.current) playFeedback();
    expansion.current = open;
    setExpanded(open);
    if (!open) {
      setPosition(0);
      setInteracting(false);
    }
    Animated.spring(height, {
      toValue: open ? expandedHeight : collapsedHeight,
      useNativeDriver: false,
      overshootClamping: true,
      damping: 22,
      stiffness: 210,
      mass: 0.7,
    }).start();
  };

  const drag = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) => (
      visible && playing && !editing && !deleting && history.length > 0
      && Math.abs(gesture.dy) > 12
      && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.3
      && (expanded ? gesture.dy < 0 : gesture.dy > 0)
    ),
    onPanResponderGrant: () => {
      height.stopAnimation();
      setInteracting(true);
    },
    onPanResponderMove: (_, gesture) => {
      if (!expanded) {
        const progress = Math.max(0, Math.min(1, gesture.dy / pullThreshold));
        height.setValue(collapsedHeight + (expandedHeight - collapsedHeight) * progress);
      }
    },
    onPanResponderRelease: (_, gesture) => {
      setInteracting(false);
      if (expanded && gesture.dy < -pullThreshold / 2) {
        const id = history[activePage];
        if (id) makeCurrent(id);
        settle(false);
      } else if (expanded || (gesture.dy >= pullThreshold && history.length)) {
        settle(true);
      } else {
        settle(false);
      }
    },
    onPanResponderTerminate: () => {
      setInteracting(false);
      settle(expanded);
    },
  }), [activePage, expanded, history, current, height, playFeedback, visible, playing, editing, deleting,
    selection, onSelectionChange]);

  const remove = (id: string) => {
    const item = media[id];
    if (!item) return;
    setDeleting(true);
    Alert.alert(t('删除'), t(item.title), [
      { text: t('取消'), style: 'cancel', onPress: () => setDeleting(false) },
      {
        text: t('删除'), style: 'destructive', onPress: () => {
          const updated = history.filter(entry => entry !== id);
          const next = Math.min(activePage, Math.max(0, updated.length - 1));
          changeSelection({ current, history: updated });
          setPosition(next);
          setDeleting(false);
          if (!updated.length) settle(false);
          else gallery.current?.scrollTo({ x: width * next, animated: false });
        },
      },
    ], { cancelable: true, onDismiss: () => setDeleting(false) });
  };

  const currentAvatar = current ? media[current] : undefined;

  return (
    <View style={[styles.page, { backgroundColor: colors.surface }]} {...drag.panHandlers} testID="jobs.avatarHistory.demoTable">
      <Animated.View
        style={[styles.header, { height, backgroundColor: colors.background }]}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {expanded && width > 0 ? (
          <>
            <ScrollView
              ref={gallery}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEnabled={history.length > 1}
              decelerationRate="fast"
              onScrollBeginDrag={() => setInteracting(true)}
              onMomentumScrollBegin={() => setInteracting(true)}
              onMomentumScrollEnd={({ nativeEvent }) => {
                setPosition(Math.round(nativeEvent.contentOffset.x / width));
                setInteracting(false);
              }}
              onScrollEndDrag={({ nativeEvent }) => {
                setPosition(Math.round(nativeEvent.contentOffset.x / width));
                setInteracting(false);
              }}
              testID="jobs.avatarHistory.gallery"
            >
              {history.map((id, page) => {
                const item = media[id];
                if (!item) return null;
                const active = visible && playing && !interacting && !editing && !deleting && activePage === page;
                const itemID = `jobs.avatarHistory.image.${id}`;
                return (
                  <View key={id} style={[styles.slide, { width, backgroundColor: colors.surface }]}>
                    {item.video && active ? (
                      <AvatarVideo source={item.video} title={t(item.title)} itemID={itemID} onDelete={() => remove(id)}
                        fallback={<HistoryImage item={item} active />} />
                    ) : (
                      <Pressable style={styles.imageButton} accessibilityRole="imagebutton" accessibilityLabel={t(item.title)}
                        onLongPress={() => remove(id)} testID={itemID}>
                        <HistoryImage item={item} active={active} />
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </ScrollView>
            {history.length > 1 && (
              <View style={styles.dots} testID="jobs.avatarHistory.pages">
                {history.map((id, index) => (
                  <View key={id} style={[styles.dot, { backgroundColor: index === activePage ? colors.accent : colors.surface, borderColor: colors.accent }]} />
                ))}
              </View>
            )}
          </>
        ) : (
          <Animated.View style={{
            width: height.interpolate({ inputRange: [collapsedHeight, expandedHeight], outputRange: [84, Math.max(84, width)] }),
            height: height.interpolate({ inputRange: [collapsedHeight, expandedHeight], outputRange: [84, expandedHeight] }),
          }}>
            <Pressable
              accessibilityRole={onEdit ? 'button' : 'image'}
              accessibilityLabel={t(onEdit ? '更换头像' : '当前头像')}
              onPress={onEdit}
              style={[styles.avatar, { backgroundColor: colors.surface }]}
              testID="jobs.avatarHistory.edit"
            >
              {currentAvatar
                ? <HistoryImage item={currentAvatar} compact active={visible && playing && !editing && !deleting} />
                : <Icon name="person-circle-outline" color={colors.muted} size={64} />}
            </Pressable>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

export function AvatarHistory() {
  const focused = useIsFocused();
  const { notify } = useEnvironment();
  const t = useSocialText();
  const [sourceOpen, setSourceOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [requestedHistoryID, setRequestedHistoryID] = useState<string>();
  const nextPhoto = useRef(0);
  const [demo, setDemo] = useState<{ media: Record<string, JobsAvatarItem>; selection: JobsAvatarSelection }>({
    media: avatars,
    selection: { current: 'sun', history: demoHistory },
  });

  async function pickPhoto(camera: boolean) {
    setPicking(true);
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        notify(t('请在系统设置中允许相机访问。'));
        return;
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: camera ? ['images'] : ['images', 'videos'], quality: 0.8 };
      const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      const asset = result.canceled ? undefined : result.assets[0];
      if (!asset) return;
      const id = `photo.${nextPhoto.current++}`;
      const item: JobsAvatarItem = asset.type === 'video'
        ? { icon: 'film-outline', color: '#7C59CC', title: '视频头像', video: { uri: asset.uri } }
        : { icon: 'image-outline', color: '#7C59CC', title: '头像', preview: { uri: asset.uri } };
      setDemo(previous => ({
        media: { ...previous.media, [id]: item },
        selection: item.video
          ? { current: previous.selection.current, history: [id, ...previous.selection.history] }
          : { current: id, history: [previous.selection.current, ...previous.selection.history] },
      }));
      if (item.video) setRequestedHistoryID(id);
    } catch {
      notify(t(camera ? '相机不可用' : '无法读取所选图片'));
    } finally {
      setPicking(false);
    }
  }

  function select(selection: JobsAvatarSelection) {
    setDemo(previous => {
      const active = new Set([selection.current, ...selection.history]);
      const media = Object.fromEntries(Object.entries(previous.media).filter(([id]) => !id.startsWith('photo.') || active.has(id)));
      return { media, selection };
    });
  }

  return (
    <>
      <JobsAvatarHistory media={demo.media} initialCurrent="sun" initialHistory={demoHistory}
        selection={demo.selection} onSelectionChange={select} visible={focused} requestedHistoryID={requestedHistoryID}
        onEdit={() => { if (!picking) setSourceOpen(true); }} editing={sourceOpen || picking} />
      <PhotoSourceSheet visible={focused && sourceOpen} onClose={() => setSourceOpen(false)}
        onAlbum={() => void pickPhoto(false)} onCamera={() => void pickPhoto(true)} />
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  header: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatar: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 42, overflow: 'hidden' },
  slide: { height: expandedHeight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  imageButton: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  mute: { position: 'absolute', right: 12, top: 12, width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#0F141BB3', alignItems: 'center', justifyContent: 'center' },
  video: { width: '100%', height: '100%' },
  buffering: { alignItems: 'center', justifyContent: 'center' },
  spinner: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#0F141BB3' },
  dots: { position: 'absolute', bottom: 8, flexDirection: 'row', justifyContent: 'center', gap: 7 },
  dot: { width: 8, height: 8, borderWidth: 1, borderRadius: 4 },
});
