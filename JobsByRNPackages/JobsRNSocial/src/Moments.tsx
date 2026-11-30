import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList, Image, Modal, PanResponder, Pressable, StatusBar, StyleSheet, Text, View,
  type ImageSourcePropType, type NativeTouchEvent, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommentFeed, type Comment } from './Comments';
import { Action, EmptyList, LoadMore, Scene, useSocialText } from './ui';

const pageSize = 20;
const avatars: readonly ImageSourcePropType[] = [
  require('../Resource/avatar-01.png'),
  require('../Resource/avatar-02.png'),
  require('../Resource/avatar-03.png'),
  require('../Resource/avatar-04.png'),
];

type Media = { id: number; uri: string; video?: string };
type Post = {
  id: number;
  text: string;
  time: string;
  liked: boolean;
  likes: number;
  media: readonly Media[];
  comments: readonly { name: string; text: string }[];
};

const longerSample = '这是一段更长的文本，用于触发“全文”。'.repeat(3);

function photo(id: number, clip?: string): Media {
  return {
    id,
    uri: `https://picsum.photos/seed/jobs-moments-${id}/800/800`,
    video: clip ? `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/${clip}.mp4` : undefined,
  };
}

function makePost(id: number): Post {
  if (id === 1) {
    return {
      id, text: '单视频动态：更像朋友圈的视频预览。', time: '2分钟前', liked: true, likes: 12,
      media: [photo(601, 'ElephantsDream')],
      comments: [{ name: 'Alice', text: '拍得真不错' }, { name: 'Bob', text: '这个色调我喜欢' }],
    };
  }
  if (id === 3) {
    return {
      id, text: '我这里夹带一个视频，还混了两张图。', time: '1小时前', liked: false, likes: 0,
      media: [photo(501, 'BigBuckBunny'), photo(502), photo(503)],
      comments: [],
    };
  }
  return {
    id,
    text: `普通图文动态 #${id}：这里是文字内容，支持展开/收起。${id % 2 === 0 ? longerSample : ''}`,
    time: id === 2 ? '10分钟前' : `${id}小时前`,
    liked: id % 3 === 0,
    likes: id === 2 ? 3 : id % 5,
    media: Array.from({ length: id === 2 ? 9 : Math.min(6, id % 9 + 1) }, (_, index) => (
      photo(id === 2 ? 101 + index : 701 + id * 10 + index)
    )),
    comments: id === 2 ? [{ name: 'Cindy', text: '哈哈哈' }] : id % 4 === 0 ? [{ name: 'Tom', text: '顶一下' }] : [],
  };
}

function samplePosts(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, offset) => makePost(from + offset));
}

function thumbnailLabel(video: boolean) {
  return video ? '播放视频' : '查看图片';
}

function MediaImage({ item, fit = false }: { item: Media; fit?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [generation, setGeneration] = useState(0);
  const { colors } = useEnvironment();
  const t = useSocialText();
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
      source={{ uri: item.uri }}
      onError={() => setFailed(true)}
      style={styles.mediaImage}
      accessibilityIgnoresInvertColors
    />
  );
}

function VideoSlide({ url }: { url: string }) {
  const t = useSocialText();
  const [failure, setFailure] = useState<string>();
  const player = useVideoPlayer(url, instance => {
    instance.play();
  });
  useEffect(() => {
    const subscription = player.addListener('statusChange', event => setFailure(event.error?.message));
    return () => subscription.remove();
  }, [player]);

  return (
    <View style={styles.videoSlide}>
      <VideoView nativeControls player={player} style={styles.videoView} contentFit="contain" />
      {failure && <Text style={styles.videoError}>{t('视频加载失败：%@', failure)}</Text>}
    </View>
  );
}

function pinchDistance(touches: readonly NativeTouchEvent[]) {
  const [first, second] = touches;
  return first && second ? Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY) : 0;
}

function ZoomableImage({ item, setPaging }: { item: Media; setPaging: (enabled: boolean) => void }) {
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

function MediaBrowser({ post, initial, onClose }: { post: Post; initial: number; onClose: () => void }) {
  const t = useSocialText();
  const [index, setIndex] = useState(initial);
  const [paging, setPaging] = useState(true);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Modal animationType="fade" onRequestClose={onClose}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.browser, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.viewerHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('关闭')} onPress={onClose} style={styles.viewerClose}>
            <Icon name="close" color="#FFFFFF" />
          </Pressable>
          <Text style={styles.viewerIndex}>{index + 1} / {post.media.length}</Text>
          <View style={styles.viewerClose} />
        </View>
        <FlatList
          key={width}
          data={post.media}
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
              {item.video && itemIndex === index
                ? <VideoSlide url={item.video} />
                : <ZoomableImage item={item} setPaging={setPaging} />}
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

function PostRow({ post, texture, onLike, onComments, onMedia }: {
  post: Post;
  texture: boolean;
  onLike: () => void;
  onComments: () => void;
  onMedia: (index: number) => void;
}) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [expanded, setExpanded] = useState(false);
  const multi = post.media.length > 1;
  const showsToggle = post.text.length > 52;

  return (
    <View style={[
      styles.post,
      { backgroundColor: colors.raised, borderColor: colors.border },
      texture && styles.texturePost,
    ]}>
      <Image source={avatars[(post.id - 1) % avatars.length]} style={styles.avatar} accessibilityIgnoresInvertColors />
      <View style={styles.postContent}>
        <Text style={[styles.author, { color: colors.accent }]}>User {post.id}</Text>
        <Text numberOfLines={expanded ? undefined : 3} style={[styles.text, { color: colors.text }]}>{t(post.text)}</Text>
        {showsToggle && (
          <View style={styles.toggle}>
            <Action title={t(expanded ? '收起' : '全文')} onPress={() => setExpanded(value => !value)} />
          </View>
        )}
        <View style={[styles.grid, !multi && styles.singleGrid]}>
          {post.media.map((item, index) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={t(thumbnailLabel(Boolean(item.video))) + ' ' + (index + 1)}
              onPress={() => onMedia(index)}
              style={[styles.thumbnail, multi ? styles.square : styles.videoThumbnail, { backgroundColor: colors.surface }]}
            >
              <View pointerEvents="none" style={styles.mediaImage}>
                <MediaImage item={item} />
              </View>
              {item.video && <View pointerEvents="none" style={styles.playBadge}><Icon name="play" color="#FFFFFF" size={18} /></View>}
            </Pressable>
          ))}
        </View>
        <View style={styles.actions}>
          <Text style={[styles.time, { color: colors.muted }]}>{t(post.time)}</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: post.liked }} accessibilityLabel={t(post.liked ? '取消点赞' : '点赞')} onPress={onLike} style={styles.postAction}>
            <Icon name={post.liked ? 'heart' : 'heart-outline'} size={18} color={post.liked ? colors.danger : colors.muted} />
            <Text style={{ color: colors.text }}>{post.likes}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('评论')} onPress={onComments} style={styles.postAction} testID="jobs.moments.comment">
            <Icon name="chatbubble-ellipses-outline" size={18} color={colors.muted} />
            <Text style={{ color: colors.text }}>{post.comments.length}</Text>
          </Pressable>
        </View>
        {!!post.comments.length && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('查看评论')} onPress={onComments} style={[styles.commentPreview, { backgroundColor: colors.surface }]}>
            {post.comments.slice(0, 3).map(comment => (
              <Text key={comment.name} style={{ color: colors.text }}>
                <Text style={{ color: colors.accent, fontWeight: '600' }}>{comment.name}</Text> {t(comment.text)}
              </Text>
            ))}
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Moments({ texture }: { texture: boolean }) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [posts, setPosts] = useState(() => samplePosts(1, pageSize));
  const [gallery, setGallery] = useState<{ post: Post; index: number }>();
  const [discussion, setDiscussion] = useState<Post>();
  const insets = useSafeAreaInsets();
  const reload = () => setPosts(samplePosts(1, pageSize));

  return (
    <View style={[styles.page, { backgroundColor: texture ? colors.background : colors.surface }]}>
      <FlatList
        data={posts}
        contentContainerStyle={[!texture && styles.insetList, { paddingBottom: insets.bottom }]}
        keyExtractor={post => String(post.id)}
        refreshing={false}
        onRefresh={reload}
        ListEmptyComponent={<EmptyList onFill={reload} />}
        ListFooterComponent={<LoadMore disabled={posts.length >= 60} onPress={() => setPosts(previous => {
          if (previous.length >= 60) return previous;
          return [...previous, ...samplePosts(previous.length + 1, previous.length + pageSize)];
        })} />}
        renderItem={({ item }) => (
          <PostRow
            post={item}
            texture={texture}
            onLike={() => setPosts(previous => previous.map(post => post.id === item.id
              ? { ...post, liked: !post.liked, likes: Math.max(0, post.likes + (post.liked ? -1 : 1)) }
              : post))}
            onComments={() => setDiscussion(item)}
            onMedia={index => setGallery({ post: item, index })}
          />
        )}
      />
      {gallery && <MediaBrowser post={gallery.post} initial={gallery.index} onClose={() => setGallery(undefined)} />}
      {discussion && (
        <Scene sheet title={t('评论')} onClose={() => setDiscussion(undefined)}>
          <CommentFeed initial={discussion.comments.map((comment, index): Comment => ({
            id: `moment-${discussion.id}-${index}`,
            name: comment.name,
            text: comment.text,
            time: discussion.time,
          }))} />
        </Scene>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  insetList: { paddingHorizontal: 12, paddingTop: 10 },
  post: { flexDirection: 'row', gap: 10, borderRadius: 12, padding: 12, marginBottom: 10 },
  texturePost: { borderRadius: 0, marginBottom: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  postContent: { flex: 1, minWidth: 0, gap: 7 },
  avatar: { width: 44, height: 44, borderRadius: 5 },
  author: { fontSize: 16, fontWeight: '600' },
  text: { fontSize: 15, lineHeight: 22 },
  toggle: { alignItems: 'flex-start', marginLeft: -12, marginVertical: -6 },
  grid: { width: '100%', maxWidth: 330, gap: 3, flexDirection: 'row', flexWrap: 'wrap' },
  singleGrid: { maxWidth: 295 },
  thumbnail: { overflow: 'hidden', borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  square: { width: '32%', aspectRatio: 1 },
  videoThumbnail: { width: '100%', aspectRatio: 1.65 },
  mediaImage: { width: '100%', height: '100%' },
  mediaFallback: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  playBadge: { position: 'absolute', width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#00000085' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { fontSize: 12, marginRight: 'auto' },
  postAction: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  commentPreview: { gap: 4, padding: 8, borderRadius: 7 },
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
