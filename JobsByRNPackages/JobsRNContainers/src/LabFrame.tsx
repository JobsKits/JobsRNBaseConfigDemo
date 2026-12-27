import { useEffect, useRef, type RefObject } from 'react';
import { useEnvironment } from '@jobs-rn/shell';
import { Platform } from 'react-native';
import WebView from 'react-native-webview';
import { localWebOptions, localWebURL } from './pages';

type Command = 'applyLabAppearance' | 'receiveNative' | 'showSession' | 'callHost' | 'inspectLocal';

export function useLabFrame() {
  const browser = useRef<HTMLIFrameElement>(null);
  const native = useRef<WebView<unknown>>(null);
  function send(method: Command, ...args: unknown[]) {
    if (Platform.OS === 'web') {
      browser.current?.contentWindow?.postMessage({ method, args }, '*');
    } else {
      native.current?.injectJavaScript(`window.${method}(...${JSON.stringify(args)}); true;`);
    }
  }
  return { browser, native, send };
}

type Props = {
  frame: {
    browser: RefObject<HTMLIFrameElement | null>;
    native: RefObject<WebView<unknown> | null>;
  };
  source: { html: string; baseUrl: string };
  title: string;
  testID: string;
  height: number;
  onLoad: () => void;
  onMessage?: (data: string, validOrigin: boolean) => void;
};

// 仅用于包内 HTML。沙箱没有同源权限，必须核对实际发送窗口，不接受其他 iframe 的消息。
export function LabFrame({ frame: { browser, native }, source, title, testID, height, onLoad, onMessage }: Props) {
  const { colors } = useEnvironment();
  useEffect(() => {
    if (Platform.OS !== 'web' || !onMessage) return;
    const receive = (event: MessageEvent) => {
      if (browser.current && event.source === browser.current.contentWindow && typeof event.data === 'string') {
        onMessage(event.data, true);
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [browser, onMessage]);

  if (Platform.OS === 'web') {
    return (
      <iframe
        ref={browser}
        srcDoc={source.html}
        sandbox="allow-scripts"
        title={title}
        data-testid={testID}
        onLoad={onLoad}
        style={{ border: 0, height, width: '100%', backgroundColor: colors.surface }}
      />
    );
  }
  return (
    <WebView<unknown>
      {...localWebOptions}
      ref={native}
      source={source}
      testID={testID}
      accessibilityLabel={title}
      onLoad={onLoad}
      onShouldStartLoadWithRequest={request => localWebURL(request.url, source.baseUrl)}
      onMessage={onMessage && (({ nativeEvent }) => onMessage(nativeEvent.data, localWebURL(nativeEvent.url, source.baseUrl)))}
      containerStyle={{ height, flex: 0 }}
      style={{ backgroundColor: colors.surface }}
    />
  );
}
