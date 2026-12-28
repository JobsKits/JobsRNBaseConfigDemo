import { JobsMediaGrid, type MediaGridItem } from '@jobs-rn/media-grid';
import { ThemedSwitch, useEnvironment } from '@jobs-rn/shell';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function MediaGridDemo({ video, animation }: { video?: number; animation?: number }) {
  const [items, setItems] = useState<MediaGridItem[]>(() => [
    { id: 'photo', image: require('../../../Resource/avatar-01.png') },
    { id: 'clip', video: video ?? require('../../../Resource/avatar-history-sample.mp4') },
    { id: 'animated', image: animation ?? require('../../../Resource/avatar-history-preview.gif') },
    { id: 'portrait', image: require('../../../Resource/avatar-02.png') },
  ]);
  const [editing, setEditing] = useState(true);
  const { colors, t } = useEnvironment();
  return (
    <View style={styles.page}>
      <View style={styles.mode}>
        <Text style={{ color: colors.text }}>{t('编辑模式')}</Text>
        <ThemedSwitch colors={colors} value={editing} onValueChange={setEditing} accessibilityLabel={t('编辑模式')} />
      </View>
      <JobsMediaGrid items={items} editing={editing} onChange={setItems} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 16, gap: 10 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
