import { Empty, ListRow, useEnvironment } from '@jobs-rn/shell';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SystemSymbol } from './CatalogIcon';
import { DetailHeader } from './DetailHeader';
import type { StackRoutes } from './navigation';

const samples = [
  {
    id: 'range',
    name: 'NSRangeException',
    time: '09:00:00',
    body: 'NSRangeException\nreason: Index 3 is outside the range 0..<3.\nstack: sampleArrayAccess()',
  },
  {
    id: 'argument',
    name: 'NSInvalidArgumentException',
    time: '09:01:00',
    body: 'NSInvalidArgumentException\nreason: The sample payload has an unsupported value.\nstack: sampleDecodePayload()',
  },
  {
    id: 'terminate',
    name: 'SIGABRT',
    time: '09:02:00',
    body: 'SIGABRT\nreason: The sample raised a fatal assertion.\nstack: sampleTerminate()',
  },
];

export function CrashLogs({ navigation }: NativeStackScreenProps<StackRoutes, 'CrashLogs'>) {
  const { colors, prefs, t, update } = useEnvironment();

  function confirmClear() {
    Alert.alert(t('确认清空崩溃日志？'), undefined, [
      { text: t('清空'), style: 'destructive', onPress: () => update({ clearedCrashLogSamples: true }) },
      { text: t('取消'), style: 'cancel' },
    ]);
  }

  return (
    <View style={styles.page}>
      <DetailHeader
        title={t('崩溃日志')}
        onBack={navigation.goBack}
        trailing={
          <Pressable accessibilityRole="button" accessibilityLabel={t('清空')} disabled={prefs.clearedCrashLogSamples} onPress={confirmClear} style={styles.action}>
            <SystemSymbol name="trash.fill" fallback="trash" size={20} color={prefs.clearedCrashLogSamples ? colors.muted : colors.text} />
          </Pressable>
        }
      />
      {prefs.clearedCrashLogSamples ? <Empty title={t('暂无数据')} /> : (
        <ScrollView>
          <Text style={[styles.section, { color: colors.muted }]}>{t('测试数据')}</Text>
          {samples.map((sample, index) => (
            <ListRow
              key={sample.id}
              title={sample.name}
              subtitle={sample.time}
              icon="document-text-outline"
              separate={index < samples.length - 1}
              onPress={() => navigation.push('CrashLogDetail', { id: sample.id })}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export function CrashLogDetail({ navigation, route }: NativeStackScreenProps<StackRoutes, 'CrashLogDetail'>) {
  const { colors, notify, t } = useEnvironment();
  const sample = samples.find(({ id }) => id === route.params.id);

  async function copy() {
    if (!sample) return;
    try {
      await Clipboard.setStringAsync(sample.body);
      notify(t('复制日志成功✅'));
    } catch {
      notify(t('复制失败'));
    }
  }

  return (
    <View style={styles.page}>
      <DetailHeader
        title={t('测试数据')}
        onBack={navigation.goBack}
        trailing={sample && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('复制')} onPress={() => void copy()} style={styles.action}>
            <SystemSymbol name="doc.on.doc.fill" fallback="copy" size={20} color={colors.text} />
          </Pressable>
        )}
      />
      <ScrollView contentContainerStyle={styles.detail}>
        <Text selectable style={{ color: colors.text, fontSize: 13 }}>{sample?.body ?? t('暂无数据')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  section: { marginHorizontal: 16, marginVertical: 8, fontSize: 13 },
  detail: { paddingHorizontal: 12, paddingTop: 8 },
});
