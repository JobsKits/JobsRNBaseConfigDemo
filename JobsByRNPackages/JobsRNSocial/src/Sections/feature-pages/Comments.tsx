import { Icon, ListRow, useEnvironment } from '@jobs-rn/shell';
import { useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Action, Avatar, EmptyList, LoadMore, Scene, useSocialText } from '../../ui';

export type Comment = {
  id: string;
  name: string;
  text: string;
  minutesAgo?: number;
  generatedID?: number;
  device?: string;
  location?: string;
  replyTo?: string;
  children?: readonly Comment[];
};

type Mode = 'netEase' | 'toutiao' | 'custom';

const modes = [
  { id: 'netEase', title: '网易评论模式', subtitle: '评论和回复在同一列表内展示，支持展开更多回复' },
  { id: 'toutiao', title: '今日头条评论模式', subtitle: '一级评论展示回复入口，点击后进入独立回复页' },
  { id: 'custom', title: '自定义回复模式', subtitle: '二级缩进，三级以后显示回复对象并保持列表紧凑' },
] satisfies readonly { id: Mode; title: string; subtitle: string }[];

const sampleComments: readonly Comment[] = [
  {
    id: 'c-1001', name: 'Jobs', text: '这是一级评论：不需要显示回复谁，只表达对整个新闻事件的观点。',
    minutesAgo: 8, device: 'iPhone', location: '深圳',
    children: [
      {
        id: 'c-1001-1', name: '江左小白', text: '网易风格里这种回复会留在当前评论块里，不需要再打开新页面。',
        minutesAgo: 3, device: 'iPhone', location: '杭州', replyTo: 'Jobs',
        children: [
          { id: 'c-1001-1-1', name: '北海有风', text: '第三层显示回复对象。', device: 'iPhone 15 Pro', location: '广州', replyTo: '江左小白' },
          { id: 'c-1001-1-2', name: 'AAA', text: '这里是对二级回复的继续回复。', device: 'iPhone', location: '深圳', replyTo: '江左小白' },
        ],
      },
      { id: 'c-1001-2', name: '咖啡续杯', text: 'replyID 指向上一级，展示时再按模式决定缩进。', minutesAgo: 5, device: 'Mac', location: '上海', replyTo: 'Jobs' },
      { id: 'c-1001-3', name: '时间线同学', text: '这条用于演示模式三的固定展示数量。', minutesAgo: 2, device: 'Web', location: '南京', replyTo: 'Jobs' },
      { id: 'c-1001-4', name: '评论观察员', text: '超过默认 3 条以后，下面会出现显示更多入口。', minutesAgo: 1, device: 'iPad', location: '苏州', replyTo: 'Jobs' },
      { id: 'c-1001-5', name: '尾巴补充', text: '点击显示更多以后，这条也会展开出来。', device: 'Mac', location: '上海', replyTo: 'Jobs' },
    ],
  },
  {
    id: 'c-1002', name: '产品同学', text: '模式二适合评论主线和回复详情分开，列表会更轻。',
    minutesAgo: 20, device: 'iPhone', location: '成都',
    children: [
      { id: 'c-1002-1', name: '月台来信', text: '今日头条模式下，主列表只露出入口，点进去单开回复页。', minutesAgo: 12, device: 'iPad', location: '北京', replyTo: '产品同学' },
    ],
  },
  {
    id: 'c-1003', name: '晴天脚本', text: '模式三主要看层级：二级缩进，三级以后回到主缩进并显示回复对象。',
    minutesAgo: 30, device: 'Web', location: '厦门',
  },
];

function flattenReplies(comments: readonly Comment[], depth = 1): { data: Comment; depth: number }[] {
  return comments.flatMap(data => [
    { data, depth },
    ...flattenReplies(data.children ?? [], depth + 1),
  ]);
}

function CommentRow({ comment, onPress, inset = 0 }: { comment: Comment; onPress?: () => void; inset?: number }) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const name = comment.generatedID ? t(comment.name) : comment.name;
  const time = comment.minutesAgo ? t('%d 分钟前', comment.minutesAgo) : t('刚刚');
  return (
    <Pressable disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={[styles.row, { marginLeft: inset }]}>
      <Avatar name={name} />
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.accent }]}>
          {name}
          {comment.replyTo ? <Text style={{ color: colors.muted }}> {t('回复')} {comment.replyTo}</Text> : ''}
        </Text>
        <Text style={[styles.body, { color: colors.text }]}>
          {comment.generatedID ? t(comment.text, comment.generatedID) : t(comment.text)}
        </Text>
        <Text style={[styles.metadata, { color: colors.muted }]}>
          {[time, comment.device, comment.location && t(comment.location)].filter(Boolean).join('  ·  ')}
        </Text>
      </View>
    </Pressable>
  );
}

export function CommentFeed({ mode = 'netEase', initial = sampleComments, allowPagination = false, inReply = false, onThread }: {
  mode?: Mode;
  initial?: readonly Comment[];
  allowPagination?: boolean;
  inReply?: boolean;
  onThread?: (root: Comment) => void;
}) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [rows, setRows] = useState(initial);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const generatedID = useRef(0);

  const generate = (refresh: boolean) => {
    const id = ++generatedID.current;
    const comment: Comment = {
      id: `generated-${id}`,
      name: refresh ? '下拉刷新' : '加载更多',
      generatedID: id,
      location: '深圳',
      device: 'React Native',
      text: refresh ? '刷新新增评论 %d' : '加载新增评论 %d',
    };
    setRows(previous => refresh ? [comment, ...previous] : [...previous, comment]);
  };

  return (
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={styles.feed}
      data={rows}
      keyExtractor={comment => comment.id}
      refreshing={false}
      onRefresh={allowPagination ? () => generate(true) : undefined}
      ListFooterComponent={allowPagination ? <LoadMore onPress={() => generate(false)} /> : undefined}
      ListEmptyComponent={<EmptyList />}
      renderItem={({ item }) => {
        const children = item.children ?? [];
        const details = mode === 'toutiao' && !inReply;
        const loaded = expanded.has(item.id);
        const rootReplies = flattenReplies(loaded || inReply ? children : children.slice(0, 3));
        const showMore = !inReply && children.length > 3;
        return (
          <View style={[styles.thread, { borderBottomColor: colors.border }]}>
            <CommentRow comment={item} onPress={details && children.length ? () => onThread?.(item) : undefined} />
            {details ? (
              !!children.length && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onThread?.(item)}
                  testID={`jobs.comment.reply.${item.id}`}
                  style={[styles.replyLink, { backgroundColor: colors.surface }]}
                >
                  <Text style={{ color: colors.accent }}>{t('查看 %d 条回复', children.length)}</Text>
                  <Icon name="chevron-forward" size={15} color={colors.accent} />
                </Pressable>
              )
            ) : (
              <>
                {rootReplies.map(({ data, depth }) => (
                  <CommentRow key={data.id} comment={data} inset={mode === 'custom' && depth > 1 ? 0 : 44} />
                ))}
                {showMore && (
                  <View style={styles.expand}>
                    <Action
                      title={t(loaded ? '收起' : '显示更多')}
                      onPress={() => setExpanded(previous => {
                        const next = new Set(previous);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      })}
                    />
                  </View>
                )}
              </>
            )}
          </View>
        );
      }}
    />
  );
}

export function Comments() {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [mode, setMode] = useState<Mode>();
  const [reply, setReply] = useState<Comment>();
  const scene = modes.find(candidate => candidate.id === mode);
  return (
    <>
      <ScrollView contentContainerStyle={styles.choiceList}>
        <View style={[styles.choices, { backgroundColor: colors.surface }]}>
          {modes.map(entry => (
            <ListRow
              key={entry.id}
              title={t(entry.title)}
              subtitle={t(entry.subtitle)}
              icon="chatbubble-ellipses-outline"
              onPress={() => setMode(entry.id)}
              testID={`jobs.route.JobsSwiftCommentDemoVC.${entry.id}`}
            />
          ))}
        </View>
      </ScrollView>
      {scene && (
        <Scene
          title={reply ? t('%@ 的回复', reply.generatedID ? t(reply.name) : reply.name) : t(scene.title)}
          sheet={scene.id !== 'toutiao'}
          onClose={() => reply ? setReply(undefined) : setMode(undefined)}
        >
          <View style={reply ? { display: 'none' } : { flex: 1 }}>
            <CommentFeed key={scene.id} mode={scene.id} allowPagination={scene.id !== 'toutiao'} onThread={setReply} />
          </View>
          {reply && <CommentFeed key={reply.id} initial={[reply]} mode="toutiao" inReply />}
        </Scene>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  choiceList: { paddingTop: 12, paddingHorizontal: 16 },
  choices: { borderRadius: 12, overflow: 'hidden' },
  feed: { paddingHorizontal: 16 },
  thread: { borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  content: { flex: 1, gap: 4, minWidth: 0 },
  name: { fontSize: 15, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21 },
  metadata: { fontSize: 12 },
  replyLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 48, borderRadius: 8, minHeight: 44, paddingHorizontal: 10 },
  expand: { alignItems: 'flex-start', marginLeft: 42 },
});
