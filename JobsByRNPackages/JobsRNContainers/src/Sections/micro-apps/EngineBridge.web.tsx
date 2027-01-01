import { useCallback, useEffect, useRef } from 'react';
import { useEnvironment } from '@jobs-rn/shell';
import html from './bridgeHtml';
import { bridgeRequestId } from './bridge-protocol';

export function EngineBridge({ engine }: { engine: 'unity' | 'flutter' }) {
  const { colors, dark, locale } = useEnvironment();
  const frame = useRef<HTMLIFrameElement>(null);
  const target = window.origin === 'null' ? '*' : window.origin;
  const appearance = useCallback(() => {
    frame.current?.contentWindow?.postMessage(`jobs:appearance:${locale}:${dark ? 'dark' : 'light'}`, target);
  }, [locale, dark, target]);
  useEffect(appearance, [appearance]);
  useEffect(() => {
    let count = 0;
    const receive = (event: MessageEvent) => {
      const child = frame.current?.contentWindow;
      if (!child || event.source !== child || event.origin !== window.origin) return;
      const request = bridgeRequestId(event.data);
      if (request) child.postMessage(`jobs:ack:${request}:${++count}`, target);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [target]);

  return (
    <iframe
      ref={frame}
      title={engine === 'unity' ? 'Unity WebGL' : 'Flutter Web'}
      srcDoc={html}
      onLoad={() => {
        frame.current?.contentWindow?.postMessage('jobs:select:' + engine, target);
        appearance();
      }}
      style={{ flex: 1, width: '100%', border: 0, backgroundColor: colors.background }}
    />
  );
}
