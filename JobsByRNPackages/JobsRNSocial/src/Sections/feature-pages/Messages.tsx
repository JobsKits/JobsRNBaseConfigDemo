import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useMemo, useState } from 'react';
import { FlatList, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Action, Chevron, EmptyList, LoadMore, Scene, useSocialText } from '../../ui';

const pageSize = 20;
const rowHeight = 64;

type Message = {
  id: number;
  time: string;
  unread: boolean;
};

function makeRows(from: number, to: number): Message[] {
  return Array.from({ length: to - from + 1 }, (_, offset) => {
    const id = offset + from;
    const hour = String((8 + id) % 24).padStart(2, '0');
    const minute = String((id * 3) % 60).padStart(2, '0');
    return { id, time: `${hour}:${minute}`, unread: id % 3 !== 0 };
  });
}

function ReorderHandle({ move }: { move: (difference: number) => void }) {
  const t = useSocialText();
  const { colors } = useEnvironment();
  const gesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, state) => Math.abs(state.dy) > 10,
    onPanResponderRelease: (_, state) => {
      const distance = Math.round(state.dy / rowHeight);
      if (distance) move(distance);
    },
  }), [move]);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t('拖动排序')}
      accessibilityActions={[{ name: 'increment', label: t('下移') }, { name: 'decrement', label: t('上移') }]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => move(actionName === 'increment' ? 1 : -1)}
      style={styles.reorder}
      {...gesture.panHandlers}
    >
      <Icon name="reorder-three-outline" size={25} color={colors.muted} />
    </View>
  );
}

export function Messages() {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState(() => makeRows(1, pageSize));
  const [loaded, setLoaded] = useState(pageSize);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set());
  const [detail, setDetail] = useState<Message>();

  const toggle = (id: number) => {
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const refill = () => {
    setRows(makeRows(1, pageSize));
    setLoaded(pageSize);
    setSelected(new Set());
  };

  const more = () => {
    if (loaded >= 60 || editing) return;
    setRows(previous => [...previous, ...makeRows(loaded + 1, loaded + pageSize)]);
    setLoaded(loaded + pageSize);
  };

  const move = (id: number, delta: number) => {
    setRows(previous => {
      const index = previous.findIndex(item => item.id === id);
      const message = previous[index];
      if (!message) return previous;
      const target = Math.max(0, Math.min(previous.length - 1, index + delta));
      const next = [...previous];
      next.splice(index, 1);
      next.splice(target, 0, message);
      return next;
    });
  };

  return (
    <View style={styles.page}>
      <View style={[styles.toolbar, { borderColor: colors.border }]}>
        <Action title={t(editing ? '完成' : '编辑')} testID="jobs.message.edit" onPress={() => {
          setEditing(!editing);
          setSelected(new Set());
        }} />
      </View>
      <FlatList
        data={rows}
        style={styles.page}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: editing ? 0 : insets.bottom }}
        keyExtractor={item => String(item.id)}
        refreshing={false}
        onRefresh={editing ? undefined : refill}
        ListEmptyComponent={<EmptyList onFill={refill} />}
        ListFooterComponent={editing || !rows.length ? undefined : <LoadMore disabled={loaded >= 60} onPress={more} />}
        renderItem={({ item, index }) => (
          <View style={[styles.row, { borderColor: colors.border, backgroundColor: selected.has(item.id) ? colors.surface : colors.background }]}>
            <Pressable
              accessibilityRole={editing ? 'checkbox' : 'button'}
              accessibilityState={editing ? { checked: selected.has(item.id) } : undefined}
              testID={`jobs.message.row.${index}`}
              onPress={() => editing ? toggle(item.id) : setDetail(item)}
              style={styles.rowBody}
            >
              {editing && <Icon name={selected.has(item.id) ? 'checkmark-circle' : 'ellipse-outline'} color={selected.has(item.id) ? colors.accent : colors.muted} size={24} />}
              {!editing && <View style={[styles.dot, { backgroundColor: item.unread ? colors.accent : 'transparent' }]} />}
              <View style={styles.message}>
                <View style={styles.titleLine}>
                  <Text style={[styles.title, { color: colors.text }]}>{t('消息 %d', item.id)}</Text>
                  <Text style={{ color: colors.muted }}>{item.time}</Text>
                </View>
                <Text numberOfLines={1} style={{ color: colors.muted }}>{t('这是第 %d 条消息预览内容（演示用）', item.id)}</Text>
              </View>
              {!editing && <Chevron />}
            </Pressable>
            {editing && <ReorderHandle move={delta => move(item.id, delta)} />}
          </View>
        )}
      />
      {editing && (
        <View style={[styles.editBar, { backgroundColor: colors.surface, paddingBottom: insets.bottom }]}>
          <Action title={t(selected.size === rows.length && rows.length ? '取消' : '全选')} onPress={() => {
            setSelected(selected.size === rows.length ? new Set() : new Set(rows.map(item => item.id)));
          }} />
          <Action title={t('删除')} destructive disabled={!selected.size} testID="jobs.message.delete" onPress={() => {
            setRows(previous => previous.filter(item => !selected.has(item.id)));
            setSelected(new Set());
            setEditing(false);
          }} />
        </View>
      )}
      {detail && (
        <Scene title={t('消息 %d', detail.id)} onClose={() => setDetail(undefined)}>
          <ScrollView style={{ backgroundColor: colors.surface }} contentContainerStyle={styles.detail}>
            <View style={[styles.card, { backgroundColor: colors.raised }]}>
              <Text style={{ color: colors.muted }}>{detail.time}</Text>
              <Text selectable testID="jobs.message.detail.body" style={[styles.title, { color: colors.text }]}>
                {t('这是第 %d 条消息预览内容（演示用）', detail.id)}
              </Text>
            </View>
          </ScrollView>
        </Scene>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  toolbar: { minHeight: 44, alignItems: 'flex-end', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 6 },
  row: { minHeight: rowHeight, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  rowBody: { flex: 1, minHeight: rowHeight, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  message: { flex: 1, minWidth: 0, gap: 4 },
  titleLine: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 16 },
  reorder: { justifyContent: 'center', alignItems: 'center', width: 44, height: 44 },
  editBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14 },
  detail: { padding: 16 },
  card: { borderRadius: 12, padding: 16, gap: 12 },
});
