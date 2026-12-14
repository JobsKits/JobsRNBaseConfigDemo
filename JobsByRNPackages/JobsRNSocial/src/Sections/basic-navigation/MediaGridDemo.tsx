import { JobsMediaGrid, type MediaGridItem } from '@jobs-rn/media-grid';
import { useEnvironment } from '@jobs-rn/shell';
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

const fixture: MediaGridItem[] = [
  { id: 'photo', image: require('../../../Resource/avatar-01.png') },
  { id: 'clip', video: require('../../../../../Assets/welcome.mp4') },
  { id: 'animated', image: require('../../../../../Assets/splash.gif') },
  { id: 'portrait', image: require('../../../Resource/avatar-02.png') },
];

export function MediaGridDemo() {
  const [items, setItems] = useState(fixture);
  const [editing, setEditing] = useState(true);
  const { colors, t } = useEnvironment();
  return (
    <View style={styles.page}>
      <View style={styles.mode}>
        <Text style={{ color: colors.text }}>{t('编辑模式')}</Text>
        <Switch value={editing} onValueChange={setEditing} accessibilityLabel={t('编辑模式')} />
      </View>
      <JobsMediaGrid items={items} editing={editing} onChange={setItems} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 16, gap: 10 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
