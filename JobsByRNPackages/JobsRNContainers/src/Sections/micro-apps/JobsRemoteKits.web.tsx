import { useEffect, useRef, useState } from 'react';
import { useEnvironment } from '@jobs-rn/shell';
import { practiceAppearance, practiceHTML } from './practice';

export function JobsRemoteKitsDemo() {
  const { locale, dark, colors } = useEnvironment();
  const frame = useRef<HTMLIFrameElement>(null);
  const [html] = useState(() => practiceHTML(locale, dark, colors));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) {
      frame.current?.contentWindow?.postMessage({
        type: 'jobs-practice-appearance', appearance: practiceAppearance(locale, dark, colors),
      }, '*');
    }
  }, [locale, dark, colors, ready]);

  return (
    <iframe
      ref={frame}
      title={'JobsRemoteKits · ' + practiceAppearance(locale, dark, colors).copy.title}
      srcDoc={html}
      sandbox="allow-scripts"
      onLoad={() => setReady(true)}
      style={{ flex: 1, width: '100%', border: 0, backgroundColor: colors.background }}
    />
  );
}
