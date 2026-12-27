import { collectionFieldKeys, collectionSite, useDeviceCollection } from '@jobs-rn/device-collection';
import { Icon, Panel, useEnvironment, type AppColors } from '@jobs-rn/shell';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import * as DeviceInfo from 'expo-device';
import { useCallback, useState } from 'react';
import {
  Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import collectionTranslations from '../Assets/device-collection-translations.json';
import { DetailHeader } from './DetailHeader';
import { profileStorageKey } from './Forms';
import type { StackRoutes } from './navigation';
import { ThemeOptions } from './QuickPreferences';

type Field = { name: string; value: string; copyable?: boolean; source?: string };
type CollectionStrings = typeof collectionTranslations.en;
const translations: Record<string, CollectionStrings> = collectionTranslations;
const sourceLabels: Record<string, keyof CollectionStrings> = {
  profile: 'profile', manual: 'manual', derived: 'derived', browser: 'browserSource',
  'browser-hint': 'browserSource', selected: 'manual',
};

export function Device({ navigation }: NativeStackScreenProps<StackRoutes, 'Device'>) {
  const { colors, dark, locale, t, notify } = useEnvironment();
  const [menu, setMenu] = useState(false);
  const [userExpanded, setUserExpanded] = useState(true);
  const [deviceExpanded, setDeviceExpanded] = useState(true);
  const [nickname, setNickname] = useState<string>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const collection = useDeviceCollection(focused);
  const copy = translations[locale] ?? translations.en!;
  const cardColor = dark ? colors.raised : colors.background;
  const separator = colors.deviceRule;

  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem(profileStorageKey).then((saved) => {
      if (!active) return;
      const value: unknown = saved ? JSON.parse(saved)?.nickname : undefined;
      setNickname(typeof value === 'string' && value.trim() ? value.trim() : undefined);
    }).catch(() => { if (active) setNickname(undefined); });
    return () => { active = false; };
  }, []));

  useFocusEffect(useCallback(() => {
    if (!menu) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setMenu(false);
      return true;
    });
    return () => subscription.remove();
  }, [menu]));

  const userFields: Field[] = [
    { name: 'deviceId', value: 'nil' },
    { name: 'password', value: copy.emptyValue },
    { name: 'resourcesAddress', value: 'nil' },
    { name: 'token', value: copy.emptyValue },
    { name: 'uid', value: copy.emptyValue },
    { name: 'userName', value: nickname ?? copy.emptyValue, copyable: Boolean(nickname) },
    { name: 'validate', value: 'nil' },
  ];
  const os = [DeviceInfo.osName, DeviceInfo.osVersion].filter(Boolean).join(' ');
  const deviceFields: Field[] = [
    { name: copy.deviceName, value: DeviceInfo.deviceName || copy.unavailable, copyable: Boolean(DeviceInfo.deviceName), source: copy.local },
    { name: copy.osVersion, value: os || copy.unavailable, copyable: Boolean(os), source: copy.local },
    ...collectionFieldKeys.map((key): Field => {
      const value = collection.device?.[key];
      const source = collection.device?.sources[key];
      const sourceLabel = typeof source === 'string' && Object.hasOwn(sourceLabels, source) ? sourceLabels[source] : undefined;
      const name = ['udid', 'imei', 'imei2', 'iccid', 'meid', 'seid'].includes(key) ? key.toUpperCase() : copy[key as keyof CollectionStrings];
      return { name, value: value ?? copy.unavailable, copyable: Boolean(value), source: value ? copy[sourceLabel ?? 'unknown'] : undefined };
    }),
  ];
  const status = copy[collection.status];
  const confirmCollection = () => Alert.alert(copy.title, copy.consent + '\n\n' + collectionSite, [
    { text: copy.cancel, style: 'cancel' },
    { text: copy.agree, onPress: () => { void collection.start(); } },
  ]);
  const copyValue = (value: string) => {
    Clipboard.setStringAsync(value).then(() => notify(copy.copy)).catch(() => {});
  };

  const renderSection = (section: 'user' | 'device', title: string, fields: Field[], expanded: boolean, toggle: () => void, footer: string) => (
    <View>
      <View style={[styles.section, { backgroundColor: cardColor }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          testID={`JobsUserInfo.sectionHeader.${section === 'user' ? 0 : 1}`}
          onPress={toggle}
          style={({ pressed }) => [styles.sectionHeader, pressed && { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.sectionCount, { color: colors.muted }]}>{copy.items.replace('%d', String(fields.length))}</Text>
          <View style={styles.spacer} />
          <Text style={[styles.sectionAction, { color: colors.muted }]}>{expanded ? copy.collapse : copy.expand}</Text>
          <Icon name={expanded ? 'chevron-up-outline' : 'chevron-down-outline'} size={12} color={colors.muted} />
        </Pressable>
        {expanded && <>
          <View style={[styles.divider, { backgroundColor: separator }]} />
          {fields.map((field, index) => (
            <View key={field.name + index}>
              <Pressable
                accessibilityRole={field.copyable ? 'button' : undefined}
                disabled={!field.copyable}
                testID={`JobsUserInfo.${section}.${field.name}`}
                onPress={() => copyValue(field.value)}
                style={({ pressed }) => [styles.field, pressed && { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.fieldName, { color: colors.text }]}>{field.name}</Text>
                <Text style={[styles.fieldValue, { color: colors.muted }]}>
                  {field.value}{field.source && '\n' + copy.source + (locale.startsWith('zh') || locale === 'ja' ? '：' : ': ') + field.source}
                </Text>
              </Pressable>
              {index < fields.length - 1 && <View style={[styles.fieldDivider, { backgroundColor: separator }]} />}
            </View>
          ))}
        </>}
      </View>
      {expanded ? <Text style={[styles.footer, { color: colors.muted }]}>{footer}</Text> : <View style={styles.collapsedGap} />}
    </View>
  );

  return (
    <View style={[styles.page, { backgroundColor: colors.surface }]}>
      <DetailHeader title={t('用户与设备信息')} onBack={() => navigation.goBack()} separator trailing={(
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('主题切换')}
          accessibilityState={{ expanded: menu }}
          onPress={() => setMenu(!menu)}
          style={({ pressed }) => [styles.menuButton, pressed && { transform: [{ scale: 0.97 }] }]}
        >
          <Icon name="ellipsis-horizontal-circle-outline" size={24} color={colors.text} />
        </Pressable>
      )} />
      <View style={styles.page}>
        <ScrollView
          testID="JobsUserInfo.table"
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 12 }]}
        >
          <View style={styles.collection}>
            <Text accessibilityLiveRegion="polite" style={[styles.status, { color: colors.text }]}>{status}</Text>
            <View style={styles.actionsRow}>
              <CollectionButton id="start" title={copy.start} primary disabled={collection.busy} color={cardColor} colors={colors} onPress={confirmCollection} />
              <CollectionButton id="refresh" title={copy.refresh} disabled={collection.busy} color={cardColor} colors={colors} onPress={() => { void collection.refresh(); }} />
            </View>
            <View style={styles.actionsRow}>
              <CollectionButton id="open" title={copy.resume} disabled={!collection.canOpen} color={cardColor} colors={colors} onPress={collection.open} />
              <CollectionButton id="clear" title={copy.clear} disabled={!collection.canClear} color={cardColor} colors={colors} onPress={() => { void collection.clear(); }} />
            </View>
          </View>
          {renderSection('user', copy.userTitle, userFields, userExpanded, () => setUserExpanded(!userExpanded), copy.userFooter)}
          {renderSection('device', collection.device ? copy.collectedTitle : copy.localTitle, deviceFields, deviceExpanded, () => setDeviceExpanded(!deviceExpanded), status)}
        </ScrollView>
        {menu && <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, styles.dismissMenu]} onPress={() => setMenu(false)} />}
        <Panel open={menu} anchor={{ top: 0, right: 16, width: Math.min(width - 32, 184) }} height={147}>
          <ThemeOptions onSelect={() => setMenu(false)} />
        </Panel>
      </View>
    </View>
  );
}

function CollectionButton({ id, title, disabled, primary, color, colors, onPress }: {
  id: string; title: string; disabled: boolean; primary?: boolean; color: string; colors: AppColors; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={'JobsDeviceCollection.' + id}
      onPress={onPress}
      style={({ pressed }) => [styles.action, { backgroundColor: pressed ? colors.border : color }]}
    >
      <Text style={[styles.actionLabel, primary && styles.primaryAction, { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingHorizontal: 16 },
  collection: { padding: 12, gap: 8 },
  status: { fontSize: 14, paddingBottom: 4 },
  actionsRow: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, minHeight: 52, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 4, justifyContent: 'center' },
  actionLabel: { textAlign: 'center', fontSize: 14 },
  primaryAction: { fontWeight: '600' },
  section: { borderRadius: 12, overflow: 'hidden' },
  sectionHeader: { minHeight: 56, paddingHorizontal: 16, paddingVertical: 6, alignItems: 'center', flexDirection: 'row', gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '600', flexShrink: 1 },
  sectionCount: { fontSize: 13, flexShrink: 1 },
  sectionAction: { fontSize: 13, fontWeight: '500' },
  spacer: { flexGrow: 1 },
  divider: { height: 1 },
  field: { minHeight: 66, paddingVertical: 14, paddingHorizontal: 16, justifyContent: 'center' },
  fieldName: { fontSize: 16, fontWeight: '600' },
  fieldValue: { fontSize: 14, marginTop: 1 },
  fieldDivider: { height: 1, marginHorizontal: 16 },
  footer: { fontSize: 13, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  collapsedGap: { height: 16 },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dismissMenu: { zIndex: 20 },
});
