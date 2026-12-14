import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import { useEnvironment } from '@jobs-rn/shell';
import { Lab, LabAction, useLabLog, useLabText } from '../../lab';
import { bridgeOrigin, localWebOptions, localWebURL, microAppHTML } from '../../pages';
import { DraftStore } from '../../storage';

export const microAppID = 'jobs.learning.microapp';
export const microAppPackage = { version: '1.0.0', entry: 'microapp.html', html: microAppHTML };
const webSource = { html: microAppPackage.html, baseUrl: bridgeOrigin };

type BridgeResult = { ok: boolean; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function MicroApp() {
  const web = useRef<WebView<unknown>>(null);
  const [generation, setGeneration] = useState(0);
  const [ready, setReady] = useState(false);
  const { dark, locale } = useEnvironment();
  const t = useLabText();
  const { entries, record } = useLabLog(t('等待本地微应用加载；允许 getHostInfo / saveDraft 两项能力。'));

  useEffect(() => {
    if (!ready) return;
    const text = {
      heading: t('教学微应用 · v2'),
      help: t('网页渲染 UI，React Native 提供白名单能力。'),
      draft: t('微应用草稿'),
      initialDraft: t('来自微应用的草稿'),
      save: t('保存草稿'),
      waiting: t('等待宿主调用'),
    };
    web.current?.injectJavaScript(
      `window.applyLabAppearance(${JSON.stringify(dark)}, ${JSON.stringify(locale)}, ${JSON.stringify(text)}); true;`,
    );
  }, [dark, locale, ready, t]);

  const respond = ({ ok, message }: BridgeResult) => {
    record(message);
    web.current?.injectJavaScript(`window.receiveNative(${JSON.stringify({ ok, message })}); true;`);
  };

  const receive = (event: WebViewMessageEvent) => {
    const { url, data } = event.nativeEvent;
    if (!localWebURL(url, bridgeOrigin) || data.length > 4096) {
      record(t('已拒绝 Bridge：仅允许已注册本地微应用的主 frame。'));
      return;
    }

    let envelope: unknown;
    try {
      envelope = JSON.parse(data);
    } catch {
      respond({ ok: false, message: t('已拒绝 Bridge：消息格式不正确。') });
      return;
    }

    if (!isRecord(envelope) || typeof envelope.action !== 'string'
      || Object.keys(envelope).some(key => key !== 'action' && key !== 'payload')) {
      respond({ ok: false, message: t('已拒绝 Bridge：消息格式不正确。') });
      return;
    }

    const { action, payload } = envelope;
    if (action === 'getHostInfo') {
      respond({ ok: true, message: t('Bridge 成功：React Native 宿主 / 教学微应用 v1 / %@ %@', Platform.OS, Platform.Version) });
      return;
    }

    if (action !== 'saveDraft') {
      respond({ ok: false, message: t('已拒绝 Bridge：%@ 不在能力白名单。', action) });
      return;
    }

    if (!isRecord(payload) || Object.keys(payload).length !== 1 || typeof payload.text !== 'string'
      || !payload.text.length || Array.from(payload.text).length > 140) {
      respond({ ok: false, message: t('已拒绝：草稿必须为 1–140 字文本。') });
      return;
    }

    try {
      new DraftStore('microapp').write(payload.text);
      respond({ ok: true, message: t('Bridge 成功：草稿已写入 microapp 命名空间。') });
    } catch (error) {
      respond({ ok: false, message: t('Bridge 写入失败：%@', String(error)) });
    }
  };

  const callHost = (action: string, payload: Record<string, unknown> = {}) => {
    web.current?.injectJavaScript(`window.callHost(${JSON.stringify(action)}, ${JSON.stringify(payload)}); true;`);
  };

  return (
    <Lab
      summary={[
        t('直接联调｜点「getHostInfo」查看宿主回包，再点未授权调用和错误参数，观察拒绝原因。也可以在网页输入 1–140 字并点「保存草稿」，结果会同时显示在网页和原生日志。'),
        t('网页负责界面和参数，宿主负责注册入口、校验来源和写入草稿。'),
        t('消息约定｜JS 调用 window.ReactNativeWebView.postMessage(JSON.stringify({action, payload}))。宿主通过 window.receiveNative({ok, message}) 回包。'),
      ].join('\n\n')}
      entries={entries}
      actions={
        <>
          <LabAction title={t('JS → Native：读取宿主信息')} testID="lab.bridgeAllowed" disabled={!ready} onPress={() => callHost('getHostInfo')} />
          <LabAction title={t('测试拒绝：越权读取通讯录')} testID="lab.bridgeDenied" disabled={!ready} onPress={() => callHost('exportContacts')} />
          <LabAction title={t('③ JS 提交错误草稿参数')} testID="lab.bridgeInvalid" disabled={!ready} onPress={() => callHost('saveDraft', { text: 42 })} />
          <LabAction title={t('重新加载业务包')} testID="lab.bridgeReload" onPress={() => {
            setReady(false);
            setGeneration(current => current + 1);
          }} />
        </>
      }
      stage={
        <WebView<unknown>
          {...localWebOptions}
          key={generation}
          ref={web}
          source={webSource}
          onLoadEnd={() => {
            setReady(true);
            record(t('本地微应用加载完成。'));
          }}
          onShouldStartLoadWithRequest={request => localWebURL(request.url, bridgeOrigin)}
          onMessage={receive}
          containerStyle={{ height: 285, flex: 0 }}
          style={{ backgroundColor: 'transparent' }}
          testID="lab.bridgeWeb"
        />
      }
    />
  );
}
