import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, StyleSheet, TextInput, View } from 'react-native';
import WebView from 'react-native-webview';
import { useEnvironment } from '@jobs-rn/shell';
import { LabFrame, useLabFrame } from '../../LabFrame';
import { Lab, LabAction, useLabLog, useLabText } from '../../lab';
import { labPalette, labSource, localWebOptions, localWebURL, offlineHTML, offlineOrigin } from '../../pages';

function httpsURL(text: string): URL | undefined {
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

function inspectionScript(reset: boolean) {
  return `(async () => {
    const result = {
      origin: location.origin,
      scheme: location.protocol,
      secureContext: isSecureContext,
      serviceWorkerAPI: 'serviceWorker' in navigator,
      cacheAPI: 'caches' in window
    };
    try {
      const registrations = result.serviceWorkerAPI ? await navigator.serviceWorker.getRegistrations() : [];
      const keys = result.cacheAPI ? await caches.keys() : [];
      result.controller = navigator.serviceWorker?.controller?.scriptURL || 'not-controlled-by-SW';
      result.registrations = registrations.map(item => ({scope:item.scope,active:item.active?.state||'none'}));
      result.caches = keys;
      if (${JSON.stringify(reset)}) {
        const appScope = new URL('.', location.href).href;
        const ownRegistrations = registrations.filter(item => item.scope.startsWith(appScope));
        result.unregistered = (await Promise.all(ownRegistrations.map(item => item.unregister()))).filter(Boolean).length;
        result.removedResponses = 0;
        for (const key of keys) {
          const cache = await caches.open(key);
          for (const request of await cache.keys()) {
            if (request.url.startsWith(appScope) && await cache.delete(request)) result.removedResponses++;
          }
        }
      }
    } catch (error) {
      result.reason = String(error);
    }
    window.ReactNativeWebView?.postMessage(JSON.stringify({kind:${JSON.stringify(reset ? 'reset' : 'inspect')},result}));
  })(); true;`;
}

export function OfflinePWA() {
  const t = useLabText();
  const { colors, dark, locale } = useEnvironment();
  const [localSource] = useState(() => labSource(offlineHTML, offlineOrigin, dark, colors));
  const local = useLabFrame();
  const web = useRef<WebView<unknown>>(null);
  const [address, setAddress] = useState('');
  const [remote, setRemote] = useState<string>();
  const [generation, setGeneration] = useState(0);
  const [ready, setReady] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { entries, record } = useLabLog(t => t('Native 离线包：从 App Bundle 加载，不依赖网络，不注册 Service Worker。'));
  const pendingMessage = useRef<'inspect' | 'reset' | undefined>(undefined);
  const resetTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const resetLocal = () => {
    pendingMessage.current = undefined;
    clearTimeout(resetTimeout.current);
    setResetting(false);
    setReady(false);
    setRemote(undefined);
    setGeneration(value => value + 1);
  };

  useEffect(() => () => clearTimeout(resetTimeout.current), []);

  useEffect(() => {
    if (!ready || remote) return;
    const text = {
      heading: t('Jobs 离线学习包 · v2'),
      help: t('本地 HTML 可在没有网络时使用。部署到 HTTPS 后可验证 Service Worker。'),
      increment: t('离线交互 +1'),
      status: t('内置离线包：不注册 Service Worker。'),
    };
    if (Platform.OS === 'web') {
      local.send('applyLabAppearance', dark, locale, text, labPalette(colors));
      return;
    }
    web.current?.injectJavaScript(
      `window.applyLabAppearance(...${JSON.stringify([dark, locale, text, labPalette(colors)])}); true;`,
    );
  }, [colors, dark, locale, ready, remote, t]);

  useEffect(() => {
    if (!remote || ready) return;
    const timeout = setTimeout(() => {
      web.current?.stopLoading();
      setRemote(undefined);
      setGeneration(value => value + 1);
      record(t => t('远程加载超时，恢复 Native 离线包。'));
    }, 8000);
    return () => clearTimeout(timeout);
  }, [generation, ready, record, remote]);

  const open = () => {
    const url = httpsURL(address.trim());
    if (!url) {
      record(t => t('请输入有效 HTTPS PWA 地址；不接受账号密码、file 或自定义 scheme。'));
      return;
    }
    Keyboard.dismiss();
    if (Platform.OS === 'web') {
      record(t => t('网页端仅运行内置离线包。请在手机应用中检查外部 HTTPS 页面。'));
      return;
    }
    pendingMessage.current = undefined;
    setReady(false);
    setRemote(url.href);
    setGeneration(value => value + 1);
    record(t => t('请求 HTTPS PWA：%@；加载失败将恢复内置离线包。', url.hostname));
  };

  const receive = (data: string) => {
    if (data.length > 16000) return;
    try {
      const message = JSON.parse(data);
      if (!pendingMessage.current || pendingMessage.current !== message.kind || !message.result) return;
      pendingMessage.current = undefined;
      record(t => `${t(remote ? 'HTTPS PWA 检测' : 'Native 离线包（非 SW）')}\n${JSON.stringify(message.result, null, 2)}`);
      if (message.kind === 'reset') resetLocal();
    } catch (error) {
      record(t => t('PWA 检测失败：%@', String(error)));
    }
  };

  const reset = () => {
    if (!remote || !ready) {
      resetLocal();
      record(t => t('练习容器已恢复内置离线包。'));
      return;
    }
    setResetting(true);
    pendingMessage.current = 'reset';
    web.current?.injectJavaScript(inspectionScript(true));
    resetTimeout.current = setTimeout(() => {
      resetLocal();
      record(t => t('PWA 状态清理超时，已恢复内置离线包。'));
    }, 4000);
  };

  return (
    <Lab
      summary={Platform.OS === 'web' ? t('网页端仅运行内置离线包。请在手机应用中检查外部 HTTPS 页面。') : t('内置离线包无需网络。输入 HTTPS 地址可检视真正的 Service Worker、控制状态及 CacheStorage。')}
      entries={entries}
      actions={
        <>
          <LabAction title={t('打开 / 重载本地离线包')} testID="lab.pwaOffline" onPress={resetLocal} />
          <LabAction title={t('查看 SW / Cache 真实状态')} testID="lab.pwaInspect" disabled={!ready || resetting} onPress={() => {
            pendingMessage.current = 'inspect';
            if (Platform.OS === 'web') local.send('inspectLocal');
            else web.current?.injectJavaScript(inspectionScript(false));
          }} />
          <LabAction title={t('普通刷新当前页面')} testID="lab.pwaRefresh" disabled={!ready || resetting} onPress={() => {
            if (!remote) {
              resetLocal();
              return;
            }
            pendingMessage.current = undefined;
            setReady(false);
            web.current?.reload();
          }} />
          <LabAction title={t('清空此练习容器缓存并恢复内置包')} testID="lab.pwaReset" disabled={resetting} onPress={reset} />
        </>
      }
      stage={
        <>
          <View style={styles.addressRow}>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              keyboardAppearance={dark ? 'dark' : 'light'}
              selectionColor={colors.accent}
              returnKeyType="go"
              placeholder={t('https://你的域名/pwa/index.html')}
              accessibilityLabel={t('HTTPS PWA 地址')}
              placeholderTextColor={colors.muted}
              onChangeText={setAddress}
              value={address}
              testID="lab.pwaAddress"
              onSubmitEditing={open}
              editable={!resetting}
              style={[styles.address, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            />
            <LabAction title={t('打开')} testID="lab.pwaOpen" disabled={resetting} onPress={open} />
          </View>
          {Platform.OS === 'web' ? (
            <LabFrame
              key={generation}
              frame={local}
              title={t('Jobs 离线学习包 · v2')}
              source={localSource}
              testID="lab.pwaWeb"
              height={220}
              onMessage={receive}
              onLoad={() => {
                setReady(true);
                record(t => t('内置离线包加载完成。'));
              }}
            />
          ) : (
            <WebView<unknown>
              {...localWebOptions}
              key={generation}
              ref={web}
              source={remote ? { uri: remote } : localSource}
              onShouldStartLoadWithRequest={request => remote ? !!httpsURL(request.url) : localWebURL(request.url, offlineOrigin)}
              onMessage={event => receive(event.nativeEvent.data)}
              onLoad={() => {
                setReady(true);
                record(t => t(remote ? 'HTTPS 页面加载完成；点击检测查看实际 SW / Cache 状态。' : '内置离线包加载完成。'));
              }}
              onError={({ nativeEvent }) => {
                if (remote) {
                  record(t => t('HTTPS 加载失败：%@，恢复内置离线包。', nativeEvent.description));
                  resetLocal();
                  return;
                }
                record(t => t('内置资源加载失败：%@', nativeEvent.description));
              }}
              onHttpError={({ nativeEvent }) => {
                if (!remote || nativeEvent.url !== remote) return;
                record(t => t('HTTPS 加载失败：%@，恢复内置离线包。', nativeEvent.statusCode));
                resetLocal();
              }}
              containerStyle={{ height: remote ? 330 : 220, flex: 0 }}
              style={{ backgroundColor: remote ? 'transparent' : colors.surface }}
              testID="lab.pwaWeb"
            />
          )}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  addressRow: { padding: 8, gap: 8, flexDirection: 'row', alignItems: 'center' },
  address: { flex: 1, minHeight: 44, minWidth: 0, paddingHorizontal: 9, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
});
