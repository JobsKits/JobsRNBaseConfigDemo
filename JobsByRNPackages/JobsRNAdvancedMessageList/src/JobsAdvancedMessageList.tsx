import { Icon, useEnvironment } from '@jobs-rn/shell';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { JobsAdvancedMessageItem, JobsAdvancedMessageListConfig, JobsAdvancedMessageLayout, JobsAdvancedMessageStrings } from './models';
import { SwipeRow } from './SwipeRow';

type Overlay = { kind: 'context'; id: string } | { kind: 'delete'; ids: readonly string[] };

export function JobsAdvancedMessageList({ config, onClose }: {
  config: JobsAdvancedMessageListConfig;
  onClose?: () => void;
}) {
  const { colors, t } = useEnvironment();
  const strings: JobsAdvancedMessageStrings = {
    edit: t('编辑'),
    done: t('完成'),
    delete: t('删除'),
    cancel: t('取消'),
    close: t('关闭'),
    pin: t('置顶'),
    unpin: t('取消置顶'),
    selectAll: t('全选'),
    deselectAll: t('取消全选'),
    list: t('列表'),
    grid: t('网格'),
    empty: t('暂无数据'),
    deletePrompt: () => t('确认删除选中的记录？'),
    ...config.strings,
  };
  const [items, setItems] = useState(config.items);
  const [pinned, setPinned] = useState(() => new Set(config.items.filter(item => item.isPinned).map(item => item.id)));
  const [layout, setLayout] = useState(config.layout);
  const [listWidth, setListWidth] = useState(0);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [editing, setEditing] = useState(false);
  const [openRow, setOpenRow] = useState<string>();
  const [overlay, setOverlay] = useState<Overlay>();
  const ordered = useMemo(() => [
    ...items.filter(item => pinned.has(item.id)),
    ...items.filter(item => !pinned.has(item.id)),
  ], [items, pinned]);

  useEffect(() => {
    setItems(config.items);
    setPinned(new Set(config.items.filter(item => item.isPinned).map(item => item.id)));
    setSelected(new Set());
    setOpenRow(undefined);
    setOverlay(undefined);
  }, [config.items]);

  useEffect(() => setLayout(config.layout), [config.layout]);

  const columns = layout.kind === 'grid' ? Math.max(1, Math.min(6, Math.floor(layout.columns) || 2)) : 1;
  const isGrid = layout.kind === 'grid';
  const gridCellWidth = listWidth > 0 ? Math.max(0, (listWidth - 12) / columns - 8) : undefined;
  const contextItem = overlay?.kind === 'context' ? items.find(item => item.id === overlay.id) : undefined;
  const allSelected = items.length > 0 && selected.size === items.length;

  function switchLayout() {
    const grid = config.layout.kind === 'grid' ? config.layout : { kind: 'grid', columns: 2 } as const;
    const next: JobsAdvancedMessageLayout = isGrid ? { kind: 'table' } : grid;
    setLayout(next);
    setOpenRow(undefined);
  }

  function toggleSelected(id: string) {
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openDelete(ids: readonly string[]) {
    if (!ids.length) return;
    setOpenRow(undefined);
    setOverlay({ kind: 'delete', ids });
  }

  function confirmDelete(ids: readonly string[]) {
    const requested = new Set(ids);
    const live = items.filter(item => requested.has(item.id));
    const approved = new Set(config.onDelete?.(live) ?? live.map(item => item.id));
    setItems(previous => previous.filter(item => !(requested.has(item.id) && approved.has(item.id))));
    setPinned(previous => new Set([...previous].filter(id => !approved.has(id) || !requested.has(id))));
    setSelected(new Set());
    setEditing(false);
    setOverlay(undefined);
  }

  function togglePin(item: JobsAdvancedMessageItem) {
    const next = new Set(pinned);
    const shouldPin = !next.has(item.id);
    if (shouldPin) next.add(item.id);
    else next.delete(item.id);
    setPinned(next);
    setOverlay(undefined);
    config.onPinChange?.(item, shouldPin);
  }

  function renderItem({ item }: { item: JobsAdvancedMessageItem }) {
    const itemSelected = selected.has(item.id);
    const itemPinned = pinned.has(item.id);
    const swipeActions = editing ? [] : item.swipeActions?.(item) ?? [{
      id: 'delete',
      title: strings.delete,
      destructive: true,
      onPress: () => openDelete([item.id]),
    }];
    const content = item.renderContent?.(item) ?? (
      <View style={styles.message}>
        <View style={styles.messageHeader}>
          {itemPinned && <Icon name="pin" size={14} color={colors.accent} />}
          <Text style={[styles.messageTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
          {!!item.time && !isGrid && <Text style={{ color: colors.muted }}>{item.time}</Text>}
        </View>
        {!!item.subtitle && <Text style={{ color: colors.muted }} numberOfLines={isGrid ? 2 : 1}>{item.subtitle}</Text>}
        {!!item.time && isGrid && <Text style={{ color: colors.muted }}>{item.time}</Text>}
      </View>
    );
    const cellBuilder = isGrid ? config.renderGridCell : config.renderListCell;
    return (
      <View style={isGrid ? [styles.gridCell, gridCellWidth === undefined ? styles.page : { width: gridCellWidth }] : undefined}>
        <SwipeRow item={item} open={!editing && openRow === item.id} actions={swipeActions}
          onOpenChange={open => setOpenRow(current => open ? item.id : current === item.id ? undefined : current)}>
          <Pressable
            accessibilityRole={editing ? 'checkbox' : 'button'}
            accessibilityLabel={[item.title, item.subtitle, item.time, itemPinned ? strings.pin : undefined].filter(Boolean).join(', ')}
            accessibilityState={editing ? { checked: itemSelected } : undefined}
            accessibilityActions={editing ? [] : [
              ...swipeActions.map(action => ({ name: `swipe-${action.id}`, label: action.title })),
              ...(config.allowsContextMenu ? [{ name: 'pin', label: itemPinned ? strings.unpin : strings.pin }] : []),
            ]}
            onAccessibilityAction={({ nativeEvent }) => {
              if (nativeEvent.actionName === 'pin') togglePin(item);
              else swipeActions.find(action => `swipe-${action.id}` === nativeEvent.actionName)?.onPress(item);
            }}
            testID={`jobs.advancedMessages.row.${item.id}`}
            onPress={() => {
              if (openRow !== undefined) setOpenRow(undefined);
              else if (editing) toggleSelected(item.id);
              else item.onTap?.(item);
            }}
            onLongPress={editing || !config.allowsContextMenu ? undefined : () => {
              setOpenRow(undefined);
              setOverlay({ kind: 'context', id: item.id });
            }}
            style={[
              styles.row,
              isGrid && styles.gridRow,
              { backgroundColor: itemSelected || isGrid ? colors.surface : colors.background, borderColor: colors.border },
            ]}>
            {editing && (item.renderSelection?.(itemSelected, item) ??
              <Icon name={itemSelected ? 'checkmark-circle' : 'ellipse-outline'} color={itemSelected ? colors.accent : colors.muted} size={24} />)}
            {cellBuilder ? cellBuilder(item, content) : content}
          </Pressable>
        </SwipeRow>
      </View>
    );
  }

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]} testID="jobs.advancedMessages">
      <View style={styles.page} accessibilityElementsHidden={!!overlay}
        importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'}>
        <View style={[styles.toolbar, { borderColor: colors.border }]}>
          {onClose && (
            <IconButton name="close" label={strings.close} testID="jobs.advancedMessages.close" onPress={onClose} />
          )}
          {!!config.title && <Text accessibilityRole="header" numberOfLines={2} style={[styles.title, { color: colors.text }]}>{config.title}</Text>}
          <View style={styles.toolbarActions}>
            {config.showsLayoutSwitcher && (
              <IconButton name={isGrid ? 'list' : 'grid-outline'} label={isGrid ? strings.list : strings.grid}
                testID="jobs.advancedMessages.layout" onPress={switchLayout} />
            )}
            <IconButton name={editing ? 'checkmark' : 'create-outline'} label={editing ? strings.done : strings.edit}
              testID="jobs.advancedMessages.edit" onPress={() => {
                setEditing(!editing);
                setSelected(new Set());
                setOpenRow(undefined);
              }} />
          </View>
        </View>
        <FlatList
          key={columns}
          data={ordered}
          numColumns={columns}
          style={styles.page}
          contentContainerStyle={isGrid ? styles.grid : undefined}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          testID={isGrid ? 'jobs.advancedMessages.grid' : 'jobs.advancedMessages.list'}
          onScrollBeginDrag={() => setOpenRow(undefined)}
          onLayout={({ nativeEvent }) => setListWidth(nativeEvent.layout.width)}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.muted }]}>{strings.empty}</Text>}
        />
        {editing && (
          <View style={[styles.bottom, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <Pressable accessibilityRole="button" disabled={!selected.size} testID="jobs.advancedMessages.deleteSelected"
              onPress={() => openDelete([...selected])} style={[styles.bottomButton, { backgroundColor: selected.size ? colors.danger : colors.border }]}>
              <Text style={[styles.deleteLabel, { color: selected.size ? colors.accentText : colors.text }]}>{strings.delete}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.bottomButton}
              onPress={() => setSelected(allSelected ? new Set() : new Set(items.map(item => item.id)))}>
              <Text style={{ color: colors.accent }}>{allSelected ? strings.deselectAll : strings.selectAll}</Text>
            </Pressable>
          </View>
        )}
      </View>
      {overlay && (
        <View style={styles.overlay} accessibilityViewIsModal onAccessibilityEscape={() => setOverlay(undefined)}>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} accessible={false}
            onPress={() => setOverlay(undefined)} />
          <View style={[styles.panel, { backgroundColor: colors.surface }]}>
            {overlay.kind === 'delete' ? (
              <>
                <Text style={[styles.prompt, { color: colors.text }]}>{strings.deletePrompt(overlay.ids.length)}</Text>
                <View style={styles.confirmActions}>
                  <Pressable accessibilityRole="button" style={[styles.confirmButton, { backgroundColor: colors.danger }]}
                    testID="jobs.advancedMessages.confirmDelete" onPress={() => confirmDelete(overlay.ids)}>
                    <Text style={[styles.deleteLabel, { color: colors.accentText }]}>{strings.delete}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={[styles.confirmButton, { backgroundColor: colors.raised }]}
                    testID="jobs.advancedMessages.cancelDelete" onPress={() => setOverlay(undefined)}>
                    <Text style={{ color: colors.text }}>{strings.cancel}</Text>
                  </Pressable>
                </View>
              </>
            ) : contextItem && (
              <>
                <Pressable accessibilityRole="button" testID="jobs.advancedMessages.contextPin"
                  style={[styles.contextAction, { borderColor: colors.border }]} onPress={() => togglePin(contextItem)}>
                  <Icon name={pinned.has(contextItem.id) ? 'pin-outline' : 'pin'} size={18} color={colors.accent} />
                  <Text style={{ color: colors.text }}>{pinned.has(contextItem.id) ? strings.unpin : strings.pin}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" testID="jobs.advancedMessages.contextDelete"
                  style={styles.contextAction} onPress={() => openDelete([contextItem.id])}>
                  <Icon name="trash-outline" size={18} color={colors.danger} />
                  <Text style={{ color: colors.danger }}>{strings.delete}</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

function IconButton({ name, label, onPress, testID }: {
  name: Parameters<typeof Icon>[0]['name'];
  label: string;
  onPress: () => void;
  testID: string;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable style={styles.iconButton} accessibilityRole="button" accessibilityLabel={label}
      onPress={onPress} testID={testID}>
      <Icon name={name} size={22} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  toolbar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8 },
  toolbarActions: { marginLeft: 'auto', flexDirection: 'row' },
  title: { fontSize: 17, fontWeight: '600', flex: 1, flexShrink: 1 },
  iconButton: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64, padding: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  message: { flex: 1, minWidth: 0, gap: 4 },
  messageHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  messageTitle: { flex: 1, minWidth: 0, fontWeight: '600', fontSize: 16 },
  grid: { paddingHorizontal: 6, paddingVertical: 4 },
  gridCell: { minWidth: 0, margin: 4, overflow: 'hidden', borderRadius: 12 },
  gridRow: { minHeight: 108, borderBottomWidth: 0 },
  empty: { textAlign: 'center', margin: 28 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, padding: 10, borderTopWidth: StyleSheet.hairlineWidth },
  bottomButton: { minWidth: 88, minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, borderRadius: 9 },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 24 },
  panel: { width: '100%', maxWidth: 330, padding: 14, borderRadius: 16 },
  prompt: { fontWeight: '600', fontSize: 17, textAlign: 'center', margin: 12 },
  confirmActions: { flexDirection: 'row', gap: 8 },
  confirmButton: { flex: 1, minHeight: 48, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  contextAction: { minHeight: 48, flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  deleteLabel: { fontWeight: '600' },
});
