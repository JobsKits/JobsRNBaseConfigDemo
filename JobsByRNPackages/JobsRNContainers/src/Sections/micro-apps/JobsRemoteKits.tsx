import { useEffect, useRef, useState } from 'react';
import WebView from 'react-native-webview';
import { useEnvironment } from '@jobs-rn/shell';
import { localWebOptions, localWebURL } from '../../pages';
import { practiceAppearance, practiceHTML } from './practice';

// baseUrl 只提供页面来源标识。内容来自随包的单文件，离开页面即丢弃练习。
const origin = 'https://jobs-rn-remote.invalid';

export function JobsRemoteKitsDemo() {
  const { locale, dark, colors } = useEnvironment();
  const [source] = useState(() => ({ html: practiceHTML(locale, dark, colors), baseUrl: origin }));
  const web = useRef<WebView<unknown>>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) {
      const data = JSON.stringify(practiceAppearance(locale, dark, colors));
      web.current?.injectJavaScript(`window.applyPracticeAppearance(${data}); true;`);
    }
  }, [locale, dark, colors, ready]);

  return (
    <WebView<unknown>
      {...localWebOptions}
      ref={web}
      incognito
      source={source}
      testID="jobs-remote-kits"
      onLoad={() => setReady(true)}
      onShouldStartLoadWithRequest={request => localWebURL(request.url, origin)}
      style={{ flex: 1, backgroundColor: colors.background }}
    />
  );
}
