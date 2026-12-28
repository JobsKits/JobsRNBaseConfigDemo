import { PreferencesProvider, useEnvironment } from '@jobs-rn/shell';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { VideoView, useVideoPlayer } from 'expo-video';
import { CrashLogDetail, CrashLogs } from './CrashLogs';
import { Demo } from './Demo';
import { DetailHeader } from './DetailHeader';
import { Home } from './Home';
import { Device } from './Device';
import { WorldClock } from './LocalTools';
import type { StackRoutes } from './navigation';
import { Search, Recent } from './Search';
import { Settings } from './Settings';

const Stack = createNativeStackNavigator<StackRoutes>();

function Navigation() {
  const { colors, dark, notification, prefs, t } = useEnvironment();
  const [showSplash, setShowSplash] = useState(prefs.showSplash);
  const insets = useSafeAreaInsets();
  const finishSplash = useCallback(() => setShowSplash(false), []);
  const theme = dark ? DarkTheme : DefaultTheme;
  return (
    <View style={[styles.app, { backgroundColor: colors.background }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NavigationContainer theme={{
        ...theme,
        colors: { ...theme.colors, primary: colors.accent, background: colors.background, card: colors.background, text: colors.text, border: colors.border },
      }}>
        <Stack.Navigator screenOptions={{
          statusBarStyle: dark ? 'light' : 'dark',
          header: ({ navigation, options }) => (
            <DetailHeader title={options.title ?? ''} onBack={navigation.goBack} />
          ),
          contentStyle: { backgroundColor: colors.background, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
        }}>
          <Stack.Screen name="Home" options={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            {props => <Home {...props} splashVisible={showSplash} />}
          </Stack.Screen>
          <Stack.Screen name="Search" component={Search} options={{ title: t('搜索 Demo') }} />
          <Stack.Screen name="Settings" component={Settings} options={{ headerShown: false, contentStyle: { backgroundColor: colors.surface, paddingLeft: insets.left, paddingRight: insets.right } }} />
          <Stack.Screen name="Demo" component={Demo} options={{ headerShown: false }} />
          <Stack.Screen name="Recent" component={Recent} options={{ title: t('最近使用') }} />
          <Stack.Screen name="CrashLogs" component={CrashLogs} options={{ headerShown: false }} />
          <Stack.Screen name="CrashLogDetail" component={CrashLogDetail} options={{ headerShown: false }} />
          <Stack.Screen name="Device" component={Device} options={{ headerShown: false, contentStyle: { backgroundColor: colors.surface, paddingLeft: insets.left, paddingRight: insets.right } }} />
          <Stack.Screen name="WorldClock" component={WorldClock} options={{ title: t('世界时钟') }} />
        </Stack.Navigator>
      </NavigationContainer>
      {showSplash && <Splash onFinish={finishSplash} />}
      {!!notification && <View pointerEvents="none" style={[styles.notification, { bottom: insets.bottom + 20 }]}>
        <Text accessibilityRole="alert" style={[styles.notificationText, { color: colors.accentText, backgroundColor: colors.accent }]}>{notification}</Text>
      </View>}
    </View>
  );
}

const splashImage = require('../Assets/splash.jpg');
const splashGIF = require('../Assets/splash.gif');
const splashVideo = require('../Assets/welcome.mp4');
const remoteVideo = 'https://raw.githubusercontent.com/JobsKits/JobsSwiftBaseConfigDemo/main/JobsSwiftBaseConfigDemo/%E5%85%B6%E4%BB%96/Resources/%E8%A7%86%E9%A2%91/welcome_video.mp4';

function SplashVideo({ remote }: { remote: boolean }) {
  const [fallback, setFallback] = useState(false);
  const player = useVideoPlayer(remote && !fallback ? remoteVideo : splashVideo, (created) => {
    created.muted = true;
    created.loop = true;
    created.play();
  });
  useEffect(() => {
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'error' && remote) setFallback(true);
    });
    return () => subscription.remove();
  }, [player, remote]);
  return <VideoView style={styles.splashMedia} player={player} nativeControls={false} contentFit="cover" />;
}

function Splash({ onFinish }: { onFinish: () => void }) {
  const { prefs, colors, t } = useEnvironment();
  const [remaining, setRemaining] = useState(5);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    const finish = setTimeout(onFinish, 5000);
    const update = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => { clearTimeout(finish); clearInterval(update); };
  }, [onFinish]);
  const insets = useSafeAreaInsets();
  const video = prefs.splashMode === 'video' || prefs.splashMode === 'remote-video';
  const image = prefs.splashMode === 'gif' ? splashGIF
    : prefs.splashMode === 'remote-image' && !imageFailed ? { uri: 'https://picsum.photos/1242/2688.jpg' } : splashImage;
  return (
    <View accessibilityViewIsModal style={[styles.splash, { backgroundColor: colors.background }]}>
      {video ? <SplashVideo remote={prefs.splashMode === 'remote-video'} /> : (
        <Image style={styles.splashMedia} source={image} resizeMode="cover" onError={() => setImageFailed(true)} />
      )}
      <Pressable accessibilityRole="button" accessibilityLabel={t('开屏详情')} onPress={() => {
        onFinish();
        Linking.openURL('https://www.baidu.com').catch(() => {});
      }} style={StyleSheet.absoluteFill} />
      <Pressable accessibilityRole="button" accessibilityLabel={t('跳过')} testID="jobs-rn-skip-splash" onPress={onFinish} style={[styles.skip, { top: insets.top + 10, right: insets.right + 20, backgroundColor: colors.surface }]}>
        <Text style={{ color: colors.text }}>{t('跳过')} · {remaining}</Text>
      </Pressable>
    </View>
  );
}

export function App() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <Navigation />
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  splash: { ...StyleSheet.absoluteFill, zIndex: 100 },
  splashMedia: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  notification: { position: 'absolute', left: 24, right: 24, alignItems: 'center', zIndex: 150 },
  notificationText: { overflow: 'hidden', maxWidth: 340, fontSize: 14, textAlign: 'center', paddingHorizontal: 17, paddingVertical: 10, borderRadius: 16 },
  skip: { position: 'absolute', paddingHorizontal: 16, minHeight: 44, justifyContent: 'center', borderRadius: 22 },
});
