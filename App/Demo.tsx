import { translateCatalogText } from '@jobs-rn/catalog';
import { ComponentDemo, supportsComponentDemo } from '@jobs-rn/components';
import { ContainerDemo, supportsContainerDemo } from '@jobs-rn/containers';
import { SocialDemo, supportsSocialDemo } from '@jobs-rn/social';
import { ServiceDemo, supportsServiceDemo } from '@jobs-rn/services';
import { Empty, Header, HeaderButton, Icon, ListRow, Panel, useEnvironment } from '@jobs-rn/shell';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { entries, routeIcon, splitTitle } from './catalog';
import type { StackRoutes } from './navigation';
import { ThemeOptions } from './QuickPreferences';
import { FormDemo, supportsFormDemo } from './Forms';

export function Demo({ route, navigation }: NativeStackScreenProps<StackRoutes, 'Demo'>) {
  const { colors, locale, t, update, prefs, notify } = useEnvironment();
  const [menu, setMenu] = useState(false);
  const { width } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const item = entries.get(route.params.id);

  useFocusEffect(useCallback(() => {
    if (item) update((old) => ({ recent: [item.id, ...old.recent.filter((entry) => entry !== item.id)].slice(0, 30) }));
    // The screen records one visit each time it receives focus.
  }, [item?.id]));

  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!menu) return false;
      setMenu(false);
      return true;
    });
    return () => subscription.remove();
  }, [menu]));

  useEffect(() => navigation.addListener('beforeRemove', () => {
    if (prefs.deinitTips && item) notify(t('已退出') + ' · ' + splitTitle(translateCatalogText(item.title, locale)));
  }), [navigation, prefs.deinitTips, item, notify, locale, t]);

  if (!item) return <Empty title={t('暂无数据')} />;
  const isOrdinaryMessages = item.id === 'MessageListDemoVC' && route.params.ordinaryMessages;
  const title = isOrdinaryMessages ? t('一般站内信消息') : splitTitle(translateCatalogText(item.title, locale));
  const props = { ...item, colors };
  const hasComponent = supportsComponentDemo(props);
  const hasService = supportsServiceDemo(props);
  const hasContainer = supportsContainerDemo(props);

  return (
    <View style={[styles.page, { backgroundColor: colors.background, paddingTop: safe.top }]}>
      <Header
        title={title}
        subtitle={item.id === 'WCDBDemoVC' ? '腾讯微信二开：SQLite+SQLCipher' : undefined}
        leading={(
          <Pressable accessibilityRole="button" accessibilityLabel={t('返回')} testID="jobs-rn-demo-back" style={styles.back} onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={22} />
            <Text numberOfLines={1} style={[styles.backLabel, { color: colors.text }]}>{t('返回')}</Text>
          </Pressable>
        )}
        trailing={<HeaderButton icon="ellipsis-horizontal-circle-outline" label={t('主题切换')} selected={menu} onPress={() => setMenu(!menu)} />}
      />
      <View style={styles.page}>
        {item.children?.length ? (
          <ScrollView contentContainerStyle={styles.list}>
            {item.children.map((child) => (
              <ListRow
                key={child.id}
                title={splitTitle(translateCatalogText(child.title, locale))}
                icon={routeIcon(child)}
                subtitle={child.subtitle !== child.swiftType ? child.subtitle : undefined}
                onPress={() => navigation.push('Demo', { id: child.id })}
                testID={'demo-' + child.id}
              />
            ))}
          </ScrollView>
        ) : hasContainer ? <ContainerDemo id={item.id} onOpenDemo={(id) => navigation.push("Demo", { id })} />
          : supportsSocialDemo(props) ? <SocialDemo id={item.id}
            onOpenOrdinaryMessages={item.id === 'MessageListDemoVC' && !isOrdinaryMessages
              ? () => navigation.push('Demo', { id: item.id, ordinaryMessages: true })
              : undefined} />
            : supportsFormDemo(props) ? <FormDemo id={item.id} />
              : hasService ? <ServiceDemo {...props} />
            : hasComponent ? <ComponentDemo {...props} />
              : <Empty title={t('此 Demo 待移植')} subtitle={item.swiftType ?? item.subtitle} />}
        {menu && <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, { zIndex: 20 }]} onPress={() => setMenu(false)} />}
        <Panel open={menu} anchor={{ top: 0, right: 15, width: Math.min(width - 30, 200) }} height={146}>
          <ThemeOptions onSelect={() => setMenu(false)} />
        </Panel>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 6 },
  back: { flexDirection: 'row', alignItems: 'center', minHeight: 44, maxWidth: 64 },
  backLabel: { fontSize: 16, flexShrink: 1 },
});
