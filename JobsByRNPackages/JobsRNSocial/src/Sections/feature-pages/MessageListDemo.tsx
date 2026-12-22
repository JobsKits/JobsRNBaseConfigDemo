import { JobsAdvancedMessageItem, JobsAdvancedMessageList, JobsAdvancedMessageListConfig } from '@jobs-rn/advanced-message-list';
import { ListRow, useEnvironment } from '@jobs-rn/shell';
import { useMemo, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSocialText } from '../../ui';

export function MessageListDemo({ onOpenOrdinary }: { onOpenOrdinary: () => void }) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const [showsAdvanced, setShowsAdvanced] = useState(false);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <ListRow title={t('一般站内信消息')} icon="list-outline" onPress={onOpenOrdinary} testID="jobs.messageList.ordinary" />
      <ListRow title={t('进阶系统消息页面')} icon="grid-outline" onPress={() => setShowsAdvanced(true)} testID="jobs.messageList.advanced" />
      {showsAdvanced && (
        <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
          animationType="slide" onRequestClose={() => setShowsAdvanced(false)}>
          <SafeAreaView style={[styles.modal, { backgroundColor: colors.background }]}>
            <AdvancedDemo onClose={() => setShowsAdvanced(false)} />
          </SafeAreaView>
        </Modal>
      )}
    </View>
  );
}

function AdvancedDemo({ onClose }: { onClose: () => void }) {
  const t = useSocialText();
  const { locale } = useEnvironment();
  const config = useMemo(() => {
    const items = Array.from({ length: 24 }, (_, offset) => {
      const id = offset + 1;
      const hours = String((8 + id) % 24).padStart(2, '0');
      const minutes = String(id * 3 % 60).padStart(2, '0');
      return new JobsAdvancedMessageItem(String(id))
        .byTitle(t('消息 %d', id))
        .bySubtitle(t('这是第 %d 条消息预览内容（演示用）', id))
        .byTime(`${hours}:${minutes}`);
    });
    return new JobsAdvancedMessageListConfig()
      .byItems(items)
      .byListTitle(t('进阶系统消息页面'))
      .byLayout({ kind: 'table' })
      .byShowsLayoutSwitcher()
      .byStrings({
        edit: t('编辑'),
        done: t('完成'),
        empty: t('暂无数据'),
        close: t('关闭'),
        selectAll: t('全选'),
        deselectAll: t('取消全选'),
      });
  }, [locale]);

  return <JobsAdvancedMessageList config={config} onClose={onClose} />;
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 14, paddingTop: 6 },
  modal: { flex: 1 },
});
