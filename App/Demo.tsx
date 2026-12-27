import { translateCatalogText } from '@jobs-rn/catalog';
import { ComponentDemo, supportsComponentDemo } from '@jobs-rn/components';
import { ContainerDemo, supportsContainerDemo } from '@jobs-rn/containers';
import { SocialDemo, supportsSocialDemo } from '@jobs-rn/social';
import { ServiceDemo, supportsServiceDemo } from '@jobs-rn/services';
import { Empty, ListRow, Panel, useEnvironment } from '@jobs-rn/shell';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { entries, splitTitle } from './catalog';
import { CatalogIcon, SystemSymbol } from './CatalogIcon';
import { DetailHeader } from './DetailHeader';
import type { StackRoutes } from './navigation';
import { ThemeOptions } from './QuickPreferences';
import { FormDemo, supportsFormDemo } from './Forms';

export function Demo({ route, navigation }: NativeStackScreenProps<StackRoutes, 'Demo'>) {
  const { colors, locale, t, update, prefs, notify } = useEnvironment();
  const [menu, setMenu] = useState(false);
  const { width } = useWindowDimensions();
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
  const databaseTitle = databaseTitles[item.id];
  const title = isOrdinaryMessages ? t('一般站内信消息')
    : databaseTitle ? t(databaseTitle)
      : splitTitle(translateCatalogText(item.title, locale));
  const props = { ...item, colors };
  const hasComponent = supportsComponentDemo(props);
  const hasService = supportsServiceDemo(props);
  const hasContainer = supportsContainerDemo(props);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <DetailHeader
        title={title}
        subtitle={item.id === 'WCDBDemoVC' ? t('腾讯微信二开：SQLite+SQLCipher') : undefined}
        onBack={() => navigation.goBack()}
        backTestID="jobs-rn-demo-back"
        trailing={(
          <Pressable
            accessibilityRole="button"
            testID="jobs-rn-demo-theme"
            accessibilityLabel={t('主题切换')}
            accessibilityState={{ expanded: menu }}
            onPress={() => setMenu(open => !open)}
            style={styles.menuButton}
          >
            <SystemSymbol
              name={menu ? 'ellipsis.circle.fill' : 'ellipsis.circle'}
              fallback={menu ? 'ellipsis-horizontal-circle' : 'ellipsis-horizontal-circle-outline'}
              size={23}
            />
          </Pressable>
        )}
      />
      <View style={styles.page}>
        {item.children?.length ? (
          <ScrollView contentContainerStyle={styles.list}>
            {item.children.map((child) => (
              <ListRow
                key={child.id}
                title={splitTitle(translateCatalogText(child.title, locale))}
                leading={<CatalogIcon item={child} />}
                subtitle={child.subtitle && child.subtitle !== child.swiftType ? translateCatalogText(child.subtitle, locale) : undefined}
                onPress={() => navigation.push('Demo', { id: child.id })}
                testID={'demo-' + child.id}
              />
            ))}
          </ScrollView>
        ) : hasContainer ? <ContainerDemo id={item.id} onOpenDemo={(id) => navigation.push("Demo", { id })} />
          : supportsSocialDemo(props) ? <SocialDemo id={item.id}
            video={require('../Assets/welcome.mp4')}
            animation={require('../Assets/splash.gif')}
            onOpenOrdinaryMessages={item.id === 'MessageListDemoVC' && !isOrdinaryMessages
              ? () => navigation.push('Demo', { id: item.id, ordinaryMessages: true })
              : undefined} />
            : supportsFormDemo(props) ? <FormDemo id={item.id} />
              : hasService ? <ServiceDemo {...props} coreDataIcon={require('../Assets/CatalogIcons/core-data.png')} />
            : hasComponent ? <ComponentDemo {...props} locale={locale} t={t} />
              : <Empty title={t('此 Demo 待移植')} subtitle={item.swiftType ?? (item.subtitle && translateCatalogText(item.subtitle, locale))} />}
        {menu && <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, { zIndex: 20 }]} onPress={() => setMenu(false)} />}
        <Panel open={menu} anchor={{ top: 0, right: 15, width: Math.min(width - 30, 200) }} height={146}>
          <ThemeOptions onSelect={() => setMenu(false)} />
        </Panel>
      </View>
    </View>
  );
}

const databaseTitles: Readonly<Record<string, string>> = {
  JobsCoreDataDemoVC: 'Core Data 用户数据库',
  FMDBDemoVC: 'FMDB示例',
  JobsRealmDemoVC: 'Realm 示例',
  WCDBDemoVC: 'WCDB',
  ObjectBoxDemoVC: 'ObjectBox CRUD Demo',
};

const styles = StyleSheet.create({
  page: { flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 6 },
  menuButton: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
});
