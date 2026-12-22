import WebView from 'react-native-webview';
import { localWebOptions, localWebURL } from '../../pages';
import document from './JobsRemoteKits.json';

// baseUrl 只提供页面来源标识。内容来自随包的单文件，离开页面即丢弃练习。
const origin = 'https://jobs-rn-remote.invalid';
const source = { html: document.html, baseUrl: origin };

export function JobsRemoteKitsDemo() {
  return (
    <WebView<unknown>
      {...localWebOptions}
      incognito
      source={source}
      testID="jobs-remote-kits"
      onShouldStartLoadWithRequest={request => localWebURL(request.url, origin)}
      style={{ flex: 1, backgroundColor: 'transparent' }}
    />
  );
}
