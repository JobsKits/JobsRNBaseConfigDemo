import { Icon, languages, rowTextModes, splashModes, themeModes, useEnvironment } from '@jobs-rn/shell';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState, type ReactNode } from 'react';
import { LayoutAnimation, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DetailHeader } from './DetailHeader';
import type { StackRoutes } from './navigation';

type SettingsSection = 'splash' | 'language' | 'row-text';

export function Settings({ navigation }: NativeStackScreenProps<StackRoutes, 'Settings'>) {
  const { colors, dark, locale, prefs, storageError, t, update } = useEnvironment();
  const insets = useSafeAreaInsets();
  const [expanded, setExpanded] = useState<Set<SettingsSection>>(() => new Set());
  const language = languages.find(([id]) => id === locale)?.[2] ?? '跟随系统';
  const mode = themeModes.findIndex(([id]) => id === prefs.theme);
  const themeTitle = themeModes[mode]?.[2] ?? '跟随系统';
  const background = dark ? '#000000' : '#F2F2F7';
  const card = dark ? '#1C1C1E' : colors.background;

  const toggle = (id: SettingsSection) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const disclosure = <Icon name="chevron-forward" size={17} color={dark ? '#636366' : '#C7C7CC'} />;
  const sectionHeader = (id: SettingsSection, title: string) => (
    <SettingsRow
      title={title}
      accessory={<Text style={[styles.expansionLabel, { color: colors.accent }]}>{t(expanded.has(id) ? '收起' : '展开')}</Text>}
      expanded={expanded.has(id)}
      separate={expanded.has(id)}
      onPress={() => toggle(id)}
    />
  );

  return (
    <View style={[styles.page, { backgroundColor: background }]}>
      <DetailHeader title={t('设置')} onBack={navigation.goBack} separator />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: Math.max(24, insets.bottom) }]}>
        {storageError && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{t('设置保存失败')}</Text>}
        <View style={[styles.section, { backgroundColor: card }]}>
          <SettingsRow title={t(prefs.showSplash ? '下次开屏：开' : '下次开屏：关')} accessory={disclosure} onPress={() => update({ showSplash: !prefs.showSplash })} separate />
          <SettingsRow title={t(prefs.returnToTop ? '返回：回顶部并刷新' : '返回：保持原样')} accessory={disclosure} onPress={() => update({ returnToTop: !prefs.returnToTop })} separate />
          <SettingsRow title={t(prefs.showClock ? '悬浮时间：开' : '悬浮时间：关')} accessory={disclosure} onPress={() => update({ showClock: !prefs.showClock })} separate />
          <SettingsRow title={t('主题切换：' + themeTitle)} testID="jobs-rn-theme-cycle" onPress={() => {
            const next = themeModes[(mode + 1) % themeModes.length];
            if (next) update({ theme: next[0] });
          }} separate />
          <SettingsRow title={t(prefs.drawerMode === 'following' ? '侧滑菜单：内容跟随' : '侧滑菜单：内容固定')} accessory={disclosure} onPress={() => update({ drawerMode: prefs.drawerMode === 'following' ? 'overlay' : 'following' })} separate />
          <SettingsRow title={t(prefs.tabEntry ? '启动入口：TabBar' : '启动入口：Demo 列表')} accessory={disclosure} onPress={() => update({ tabEntry: !prefs.tabEntry })} separate />
          <SettingsRow title={t(prefs.deinitTips ? '销毁提示：开' : '销毁提示：关')} accessory={disclosure} onPress={() => update({ deinitTips: !prefs.deinitTips })} separate />
          <SettingsRow
            title={t('返回首页时收缩分组')}
            accessory={
              <Switch
                accessibilityLabel={t('返回首页时收缩分组')}
                value={prefs.collapseOnReturn}
                onValueChange={(collapseOnReturn) => update({ collapseOnReturn })}
              />
            }
          />
        </View>
        <View style={[styles.section, { backgroundColor: card }]}>
          {sectionHeader('splash', t('开屏内容：%@').replace('%@', t(splashModes.find(([id]) => id === prefs.splashMode)?.[1] ?? '本地图片')))}
          {expanded.has('splash') && splashModes.map(([item, label], index) => (
            <SettingsOption key={item} title={t(label)} selected={item === prefs.splashMode} separate={index < splashModes.length - 1} onPress={() => update({ splashMode: item })} />
          ))}
        </View>
        <View style={[styles.section, { backgroundColor: card }]}>
          {sectionHeader('language', t('应用语言：%@').replace('%@', language))}
          {expanded.has('language') && languages.map(([id, flag, label], index) => (
            <SettingsOption
              key={id}
              title={id === 'system' ? t(label) : label}
              flag={flag}
              selected={id === prefs.language}
              separate={index < languages.length - 1}
              onPress={() => update({ language: id })}
            />
          ))}
        </View>
        <View style={[styles.section, { backgroundColor: card }]}>
          {sectionHeader('row-text', t('列表主/副标题：%@').replace('%@', t(prefs.rowTextMode)))}
          {expanded.has('row-text') && rowTextModes.map((item, index) => (
            <SettingsOption key={item} title={t(item)} selected={item === prefs.rowTextMode} separate={index < rowTextModes.length - 1} onPress={() => update({ rowTextMode: item })} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function SettingsRow({ title, accessory, separate, expanded, testID, onPress }: {
  title: string;
  accessory?: ReactNode;
  separate?: boolean;
  expanded?: boolean;
  testID?: string;
  onPress?: () => void;
}) {
  const { colors } = useEnvironment();
  const content = <>
    <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
    {accessory}
    {separate && <SettingsSeparator />}
  </>;
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      testID={testID}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
      onPress={onPress}
    >
      {content}
    </Pressable>
  );
}

function SettingsOption({ title, flag, selected, separate, onPress }: {
  title: string;
  flag?: string;
  selected: boolean;
  separate: boolean;
  onPress: () => void;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, styles.option, pressed && { backgroundColor: colors.surface }]}
    >
      {flag && <Text style={styles.flag}>{flag}</Text>}
      <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
      {selected && <Icon name="checkmark" size={20} color={colors.accent} />}
      {separate && <SettingsSeparator />}
    </Pressable>
  );
}

function SettingsSeparator() {
  const { dark } = useEnvironment();
  return <View style={[styles.separator, { backgroundColor: dark ? '#EBEBF526' : '#3C3C431F' }]} />;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingTop: 17.5, paddingHorizontal: 16, gap: 17.5 },
  section: { borderRadius: 26, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 20, paddingVertical: 10, gap: 12 },
  rowTitle: { fontSize: 16, flex: 1 },
  expansionLabel: { fontSize: 13, textAlign: 'right' },
  option: { paddingLeft: 40 },
  flag: { fontSize: 18 },
  separator: { position: 'absolute', left: 16, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
