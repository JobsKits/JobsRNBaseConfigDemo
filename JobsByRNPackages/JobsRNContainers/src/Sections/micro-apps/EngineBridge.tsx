import { useCallback, useEffect, useRef } from 'react';
import { useEnvironment } from '@jobs-rn/shell';
import WebView from 'react-native-webview';
import { localWebOptions, localWebURL } from '../../pages';
import html from './bridgeHtml';
import { bridgeRequestId } from './bridge-protocol';

const baseUrl = 'https://jobs-engine-bridge.invalid';
const source = { html, baseUrl };

function allowedChild(url: string) {
  try {
    const parsed = new URL(url);
    return !parsed.username && !parsed.password && (parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname)));
  } catch {
    return false;
  }
}

export function EngineBridge({ engine }: { engine: 'unity' | 'flutter' }) {
  const { colors, dark, locale } = useEnvironment();
  const web = useRef<WebView<unknown>>(null);
  const count = useRef(0);
  const appearance = useCallback(() => {
    const settings = JSON.stringify([locale, dark ? 'dark' : 'light']);
    web.current?.injectJavaScript(`window.jobsAppearance?.(...${settings}); true;`);
  }, [locale, dark]);
  useEffect(appearance, [appearance]);

  return (
    <WebView<unknown>
      {...localWebOptions}
      ref={web}
      incognito
      source={source}
      testID="jobs-engine-bridge"
      accessibilityLabel={engine === 'unity' ? 'Unity WebGL' : 'Flutter Web'}
      onShouldStartLoadWithRequest={request =>
        localWebURL(request.url, baseUrl) || (request.isTopFrame === false && allowedChild(request.url))}
      onLoad={() => {
        web.current?.injectJavaScript(`window.jobsSelect?.(${JSON.stringify(engine)}); true;`);
        appearance();
      }}
      onMessage={({ nativeEvent: event }) => {
        if (!localWebURL(event.url, baseUrl)) return;
        const request = bridgeRequestId(event.data);
        if (request) web.current?.injectJavaScript(`window.jobsHostAck?.(${request}, ${++count.current}); true;`);
      }}
      style={{ flex: 1, backgroundColor: colors.background }}
    />
  );
}
