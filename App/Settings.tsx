import { Icon, languages, ListRow, rowTextModes, splashModes, themeModes, useEnvironment } from '@jobs-rn/shell';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LanguageOptions } from './QuickPreferences';

export function Settings() {
  const { colors, prefs, storageError, t, update } = useEnvironment();
  const [expanded, setExpanded] = useState(new Set<string>());
  const toggle = (id: string) => setExpanded((old) => {
    const next = new Set(old);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const language = languages.find(([id]) => id === prefs.language)?.[2] ?? '跟随系统';
  const mode = themeModes.findIndex(([id]) => id === prefs.theme);
  const themeTitle = themeModes[mode]?.[2] ?? '跟随系统';
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {storageError && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{t('设置保存失败')}</Text>}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <ListRow title={t(prefs.showSplash ? '下次开屏：开' : '下次开屏：关')} icon="flash-outline" onPress={() => update({ showSplash: !prefs.showSplash })} action={<View />} />
        <ListRow title={t(prefs.returnToTop ? '返回：回顶部并刷新' : '返回：保持原样')} icon="arrow-up-outline" onPress={() => update({ returnToTop: !prefs.returnToTop })} action={<View />} />
        <ListRow title={t(prefs.showClock ? '悬浮时间：开' : '悬浮时间：关')} icon="time-outline" onPress={() => update({ showClock: !prefs.showClock })} action={<View />} />
        <ListRow title={t('主题切换：' + themeTitle)} icon="contrast-outline" onPress={() => {
          const next = themeModes[(mode + 1) % themeModes.length];
          if (next) update({ theme: next[0] });
        }} action={<View />} testID="jobs-rn-theme-cycle" />
        <ListRow title={t(prefs.drawerMode === 'following' ? '侧滑菜单：内容跟随' : '侧滑菜单：内容固定')} icon="list-outline" onPress={() => update({ drawerMode: prefs.drawerMode === 'following' ? 'overlay' : 'following' })} action={<View />} />
        <ListRow title={t(prefs.tabEntry ? '启动入口：TabBar' : '启动入口：Demo 列表')} icon="apps-outline" onPress={() => update({ tabEntry: !prefs.tabEntry })} action={<View />} />
        <ListRow title={t(prefs.deinitTips ? '销毁提示：开' : '销毁提示：关')} icon="bug-outline" onPress={() => update({ deinitTips: !prefs.deinitTips })} action={<View />} />
        <ListRow title={t('返回首页时收缩分组')} icon="albums-outline" onPress={() => update({ collapseOnReturn: !prefs.collapseOnReturn })} action={<Icon name={prefs.collapseOnReturn ? 'checkbox-outline' : 'square-outline'} color={colors.accent} />} separate={false} />
      </View>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <ListRow title={t('开屏内容：%@').replace('%@', t(splashModes.find(([id]) => id === prefs.splashMode)?.[1] ?? '本地图片'))} icon="image-outline" onPress={() => toggle('splash')} separate={expanded.has('splash')} />
        {expanded.has('splash') && splashModes.map(([item, label]) => (
          <ListRow key={item} title={t(label)} icon={prefs.splashMode === item ? 'checkmark-circle-outline' : 'ellipse-outline'} action={<View />} onPress={() => update({ splashMode: item })} />
        ))}
      </View>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <ListRow title={t('应用语言：%@').replace('%@', language === '跟随系统' ? t(language) : language)} icon="globe-outline" onPress={() => toggle('language')} separate={expanded.has('language')} />
        {expanded.has('language') && <LanguageOptions onSelect={() => {}} />}
      </View>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <ListRow title={t('Demo 单元格文字显示策略')} subtitle={t(prefs.rowTextMode)} icon="text-outline" onPress={() => toggle('row-text')} separate={expanded.has('row-text')} />
        {expanded.has('row-text') && rowTextModes.map((item) => (
          <Pressable key={item} accessibilityRole="radio" accessibilityState={{ selected: item === prefs.rowTextMode }} onPress={() => update({ rowTextMode: item })} style={styles.option}>
            <Icon name={item === prefs.rowTextMode ? 'radio-button-on' : 'radio-button-off'} color={colors.accent} size={19} />
            <Text style={{ color: colors.text, fontSize: 16 }}>{t(item)}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 17.5, paddingHorizontal: 16, paddingBottom: 24, gap: 17.5 },
  section: { borderRadius: 14, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 14 },
});
