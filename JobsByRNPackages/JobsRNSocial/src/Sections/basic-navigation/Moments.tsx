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
  text: string;
  time: string;
  liked: boolean;
  likes: number;
  media: readonly Media[];
  comments: readonly { name: string; text: string }[];
};

const authors = ['林遥', 'Alex', '周远', '叶舒'];
const longerSample = '沿着河边走了很远，看落日一点点藏进树林。天快黑时，我们约好下次一起去海边。';

function photo(id: number, clip?: string): Media {
  return {
    id,
    image: avatars[id % avatars.length],
    video: clip ? require('../../../../../Assets/welcome.mp4') : undefined,
  };
}

function makePost(id: number): Post {
  if (id === 1) {
    return {
      id, text: '周末和朋友见面，给这一天留了一段短片。' + longerSample, time: '10:09', liked: false, likes: 2,
      media: [photo(601, 'ElephantsDream')],
      comments: [{ name: 'Alice', text: '拍得真不错' }, { name: 'Bob', text: '这个色调我喜欢' }],
    };
  }
  if (id === 3) {
    return {
      id, text: '', time: '10:05', liked: false, likes: 0,
      media: [photo(501, 'BigBuckBunny'), photo(502), photo(503)],
      comments: [],
    };
  }
  return {
    id,
    text: `普通图文动态 #${id}：这里是文字内容，支持展开/收起。${id % 2 === 0 ? longerSample : ''}`,
    time: '09:' + String((62 - id) % 60).padStart(2, '0'),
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
  const showsToggle = post.text.length > 52;
  const author = authors[(post.id - 1) % authors.length] ?? 'Jobs';
  const likeTitle = t(post.liked ? '取消' : '点赞') + (post.likes ? ' ' + post.likes : '');

  function send() {
    if (!draft.trim()) return;
    onComment(draft.trim());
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
        {!!post.text && (
          <Text style={[styles.text, { color: colors.text }]}>
            {showsToggle && !expanded ? Array.from(t(post.text)).slice(0, 43).join('') + '…' : t(post.text)}
            {showsToggle && <Text accessibilityRole="button" style={{ color: colors.accent }}
              onPress={event => { event.stopPropagation(); setExpanded(value => !value); }}>
              {t(expanded ? '收起' : '显示')}
            </Text>}
          </Text>
        )}
        <JobsMediaGrid items={post.media} />
        <View style={styles.actions}>
          <Text style={[styles.time, { color: colors.muted }]}>{post.time}</Text>
          {menu && (
            <View style={[styles.actionMenu, { backgroundColor: colors.surface }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={likeTitle}
                onPress={event => { event.stopPropagation(); onLike(); }} style={styles.postAction}>
                <Icon name={post.liked ? 'heart' : 'heart-outline'} size={14} color={colors.danger} />
                <Text style={{ color: colors.text }}>{likeTitle}</Text>
              </Pressable>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Pressable accessibilityRole="button" accessibilityLabel={t('评论')}
                onPress={event => { event.stopPropagation(); showComposer(true); onDismiss(); }}
                style={styles.postAction} testID="jobs.moments.comment">
                <Icon name="chatbubble-outline" size={14} color={colors.text} />
                <Text style={{ color: colors.text }}>{t('评论')}</Text>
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
            <TextInput autoFocus value={draft} onChangeText={setDraft} returnKeyType="send" onSubmitEditing={send}
              placeholder={t('写一条评论')} placeholderTextColor={colors.muted} style={[styles.field, { color: colors.text, backgroundColor: colors.surface }]} />
            <Pressable accessibilityRole="button" onPress={send}><Text style={{ color: colors.accent }}>{t('发送')}</Text></Pressable>
          </View>
        )}
        {!!post.comments.length && (
          <View style={[styles.commentPreview, { backgroundColor: colors.surface }]}>
            {post.comments.slice(0, 3).map((comment, index) => (
              <Text key={index} style={{ color: colors.text }}>
                <Text style={{ color: colors.accent, fontWeight: '600' }}>{comment.name}</Text> {t(comment.text)}
              </Text>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function Moments({ texture }: { texture: boolean }) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [posts, setPosts] = useState(() => samplePosts(1, pageSize));
  const [openMenu, setOpenMenu] = useState<number>();
  const insets = useSafeAreaInsets();
  const reload = () => {
    setOpenMenu(undefined);
    setPosts(samplePosts(1, pageSize));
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
          return [...previous, ...samplePosts(previous.length + 1, previous.length + pageSize)];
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
              ? { ...post, comments: [...post.comments, { name: t('我'), text }] }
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
  actionMenu: { width: 208, maxWidth: '71%', height: 36, borderRadius: 8, flexDirection: 'row', alignItems: 'center' },
  divider: { width: StyleSheet.hairlineWidth, height: 16 },
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  time: { fontSize: 12, marginRight: 'auto' },
  postAction: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  field: { flex: 1, minHeight: 42, borderRadius: 7, paddingHorizontal: 8 },
  commentPreview: { gap: 4, padding: 8, borderRadius: 7 },
});
