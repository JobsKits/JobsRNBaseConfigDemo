import { Icon, useEnvironment } from '@jobs-rn/shell';
import { JobsMediaGrid, type MediaGridItem as Media } from '@jobs-rn/media-grid';
import { useState } from 'react';
import {
  FlatList, Pressable, StyleSheet, Text, TextInput, View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyList, LoadMore, useSocialText } from '../../ui';

const pageSize = 20;
const avatars: readonly ImageSourcePropType[] = [
  require('../../../Resource/avatar-01.png'),
  require('../../../Resource/avatar-02.png'),
  require('../../../Resource/avatar-03.png'),
  require('../../../Resource/avatar-04.png'),
];

type Post = {
  id: number;
  time: string;
  liked: boolean;
  likes: number;
  media: readonly Media[];
  comments: readonly ({ name: string; textKey: string } | { text: string })[];
};

const authors = ['林遥', 'Alex', '周远', '叶舒'];

function sampleText(id: number, t: ReturnType<typeof useSocialText>) {
  if (id === 3) return '';
  const intro = id === 1
    ? t('周末和朋友见面，给这一天留了一段短片。')
    : t('普通图文动态 #%d：这里是文字内容，支持展开/收起。', id);
  if (id !== 1 && id % 2 !== 0) return intro;
  return intro + '\n' + t('沿着河边走了很远，看落日一点点藏进树林。天快黑时，我们约好下次一起去海边。');
}

function photo(id: number, video?: number): Media {
  return {
    id,
    image: avatars[id % avatars.length],
    video,
  };
}

function makePost(id: number, video: number): Post {
  if (id === 1) {
    return {
      id, time: '10:09', liked: false, likes: 2,
      media: [photo(601, video)],
      comments: [{ name: 'Alice', textKey: '拍得真不错' }, { name: 'Bob', textKey: '这个色调我喜欢' }],
    };
  }
  if (id === 3) {
    return {
      id, time: '10:05', liked: false, likes: 0,
      media: [photo(501, video), photo(502), photo(503)],
      comments: [],
    };
  }
  return {
    id,
    time: '09:' + String((62 - id) % 60).padStart(2, '0'),
    liked: id % 3 === 0,
    likes: id === 2 ? 3 : id % 5,
    media: Array.from({ length: id === 2 ? 9 : Math.min(6, id % 9 + 1) }, (_, index) => (
      photo(id === 2 ? 101 + index : 701 + id * 10 + index)
    )),
    comments: id === 2 ? [{ name: 'Cindy', textKey: '哈哈哈' }] : id % 4 === 0 ? [{ name: 'Tom', textKey: '顶一下' }] : [],
  };
}

function samplePosts(from: number, to: number, video: number) {
  return Array.from({ length: to - from + 1 }, (_, offset) => makePost(from + offset, video));
}

function PostRow({ post, texture, menu, onToggleMenu, onDismiss, onLike, onComment }: {
  post: Post;
  texture: boolean;
  menu: boolean;
  onToggleMenu: () => void;
  onDismiss: () => void;
  onLike: () => void;
  onComment: (text: string) => void;
}) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [expanded, setExpanded] = useState(false);
  const [composer, showComposer] = useState(false);
  const [draft, setDraft] = useState('');
  const text = sampleText(post.id, t);
  const showsToggle = text.length > 52;
  const author = authors[(post.id - 1) % authors.length] ?? 'Jobs';
  const likeTitle = t(post.liked ? '取消赞' : '点赞') + (post.likes ? ' ' + post.likes : '');

  function send() {
    if (!draft.trim()) return;
    onComment(draft);
    setDraft('');
    showComposer(false);
  }

  return (
    <Pressable onPress={onDismiss} accessible={false} style={[
      styles.post,
      { backgroundColor: colors.raised, borderColor: colors.border },
      texture && styles.texturePost,
    ]}>
      <View style={styles.avatar}><Text style={styles.initial}>{Array.from(author)[0]}</Text></View>
      <View style={styles.postContent}>
        <Text style={[styles.author, { color: colors.accent }]}>{author}</Text>
        {!!text && (
          <View>
            <Text numberOfLines={showsToggle && !expanded ? 2 : undefined} style={[styles.text, { color: colors.text }]}>
              {text}
            </Text>
            {showsToggle && <Text accessibilityRole="button" accessibilityState={{ expanded }} style={{ color: colors.accent }}
              onPress={event => { event.stopPropagation(); setExpanded(value => !value); }}>
              {t(expanded ? '收起全文' : '展开全文')}
            </Text>}
          </View>
        )}
        <JobsMediaGrid items={post.media} />
        <View style={styles.actions}>
          <Text style={[styles.time, { color: colors.muted }]}>{post.time}</Text>
          {menu && (
            <View style={[styles.actionMenu, { backgroundColor: colors.surface }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={likeTitle}
                onPress={event => { event.stopPropagation(); onLike(); }} style={styles.postAction}>
                <Icon name={post.liked ? 'heart' : 'heart-outline'} size={14} color={colors.danger} />
                <Text style={[styles.actionLabel, { color: colors.text }]}>{likeTitle}</Text>
              </Pressable>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Pressable accessibilityRole="button" accessibilityLabel={t('评论')}
                onPress={event => { event.stopPropagation(); showComposer(true); onDismiss(); }}
                style={styles.postAction} testID="jobs.moments.comment">
                <Icon name="chatbubble-outline" size={14} color={colors.text} />
                <Text style={[styles.actionLabel, { color: colors.text }]}>{t('评论')}</Text>
              </Pressable>
            </View>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel={t('更多操作')} accessibilityState={{ expanded: menu }}
            onPress={event => { event.stopPropagation(); onToggleMenu(); }} style={styles.more}>
            <Icon name="ellipsis-horizontal" size={20} color={colors.text} />
          </Pressable>
        </View>
        {composer && (
          <View style={styles.composer}>
            <TextInput keyboardAppearance={colors.keyboardAppearance} autoFocus value={draft} onChangeText={setDraft} returnKeyType="send" onSubmitEditing={send}
              placeholder={t('写一条评论')} placeholderTextColor={colors.muted} style={[styles.field, { color: colors.text, backgroundColor: colors.surface }]} />
            <Pressable accessibilityRole="button" onPress={send}><Text style={{ color: colors.accent }}>{t('发送')}</Text></Pressable>
          </View>
        )}
        {!!post.comments.length && (
          <View style={[styles.commentPreview, { backgroundColor: colors.surface }]}>
            {post.comments.slice(0, 3).map((comment, index) => (
              <Text key={index} style={{ color: colors.text }}>
                <Text style={{ color: colors.accent, fontWeight: '600' }}>{'name' in comment ? comment.name : t('我')}</Text>
                {' '}{'textKey' in comment ? t(comment.textKey) : comment.text}
              </Text>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function Moments({ texture, video = require('../../../Resource/avatar-history-sample.mp4') }: {
  texture: boolean;
  video?: number;
}) {
  const { colors } = useEnvironment();
  const [posts, setPosts] = useState(() => samplePosts(1, pageSize, video));
  const [openMenu, setOpenMenu] = useState<number>();
  const insets = useSafeAreaInsets();
  const reload = () => {
    setOpenMenu(undefined);
    setPosts(samplePosts(1, pageSize, video));
  };

  return (
    <View style={[styles.page, { backgroundColor: texture ? colors.background : colors.surface }]}>
      <FlatList
        data={posts}
        contentContainerStyle={[!texture && styles.insetList, { paddingBottom: insets.bottom }]}
        keyExtractor={post => String(post.id)}
        refreshing={false}
        onRefresh={reload}
        onScrollBeginDrag={() => setOpenMenu(undefined)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<EmptyList onFill={reload} />}
        ListFooterComponent={<LoadMore disabled={posts.length >= 60} onPress={() => setPosts(previous => {
          if (previous.length >= 60) return previous;
          return [...previous, ...samplePosts(previous.length + 1, previous.length + pageSize, video)];
        })} />}
        renderItem={({ item }) => (
          <PostRow
            post={item}
            texture={texture}
            menu={openMenu === item.id}
            onToggleMenu={() => setOpenMenu(previous => previous === item.id ? undefined : item.id)}
            onDismiss={() => setOpenMenu(undefined)}
            onLike={() => {
              setOpenMenu(undefined);
              setPosts(previous => previous.map(post => post.id === item.id
                ? { ...post, liked: !post.liked, likes: Math.max(0, post.likes + (post.liked ? -1 : 1)) }
                : post));
            }}
            onComment={text => setPosts(previous => previous.map(post => post.id === item.id
              ? { ...post, comments: [...post.comments, { text }] }
              : post))}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  insetList: { paddingHorizontal: 12, paddingTop: 10 },
  post: { flexDirection: 'row', gap: 10, borderRadius: 12, padding: 12, marginBottom: 10 },
  texturePost: { borderRadius: 0, marginBottom: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  postContent: { flex: 1, minWidth: 0, gap: 7 },
  avatar: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#25566a', alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  author: { fontSize: 16, fontWeight: '600' },
  text: { fontSize: 15, lineHeight: 22 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 44 },
  actionMenu: { width: 240, flexShrink: 1, minHeight: 44, borderRadius: 8, flexDirection: 'row', alignItems: 'center' },
  actionLabel: { flexShrink: 1, textAlign: 'center' },
  divider: { width: StyleSheet.hairlineWidth, height: 16 },
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  time: { fontSize: 12, marginRight: 'auto' },
  postAction: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  field: { flex: 1, minHeight: 42, borderRadius: 7, paddingHorizontal: 8 },
  commentPreview: { gap: 4, padding: 8, borderRadius: 7 },
});
