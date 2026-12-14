import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, I18nManager, Linking, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { Action, Card, DemoPage, Field, Label, Segmented, type ColorsProps } from '../../Controls';

const textModes = ['段落', '行内图', '窄栏', '基线'] as const;

export function CoreTextDemo({ colors }: ColorsProps) {
  const [mode, setMode] = useState<typeof textModes[number]>('段落');
  const [input, setInput] = useState('用组件组合本地文字与行内图。缩窄列宽时，换行会保留段落层次与标点。');
  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} options={textModes} value={mode} onChange={setMode} />
      <Field colors={colors} value={input} onChangeText={setInput} multiline />
      <View style={[styles.reading, { borderColor: colors.border, backgroundColor: colors.surface, maxWidth: mode === '窄栏' ? 185 : '100%' }]}>
        <Text style={{ color: colors.text, fontSize: 18, lineHeight: mode === '段落' ? 32 : 26 }}>
          {mode === '段落' && '　　'}{input}
          {mode === '行内图' && <Text style={{ color: colors.accent, fontSize: 24 }}>  ✦  </Text>}
          {mode === '基线' && <Text style={{ color: colors.accent }}>  x<Text style={{ fontSize: 11 }}>²</Text> + H<Text style={{ fontSize: 11 }}>₂</Text>O</Text>}
        </Text>
        {mode === '基线' && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.accent }} />}
      </View>
    </DemoPage>
  );
}

export function RichTextDemo({ colors }: ColorsProps) {
  const [alignment, setAlignment] = useState<'左对齐' | '右对齐'>('左对齐');
  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} options={['左对齐', '右对齐'] as const} value={alignment} onChange={setAlignment} />
      <Card colors={colors}>
        <Text style={[styles.rich, { color: colors.text, textAlign: alignment === '左对齐' ? 'left' : 'right' }]}>
          <Text style={{ fontWeight: '700' }}>Jobs</Text>{'  '}
          <Text style={{ fontStyle: 'italic' }}>React Native</Text>{'  '}
          <Text accessibilityRole="link" style={{ color: colors.accent, textDecorationLine: 'underline' }}
            onPress={() => Alert.alert('链接', '打开 React Native 文档？', [
              { text: '取消', style: 'cancel' },
              { text: '打开', onPress: () => { void Linking.openURL('https://reactnative.dev/docs/text'); } },
            ])}>文档</Text>{'  '}
          <Text style={{ color: colors.accent }} onPress={() => Alert.alert('点击了 @Jobs')}>@Jobs</Text>
        </Text>
      </Card>
    </DemoPage>
  );
}

export function TextRepresentationDemo({ colors }: ColorsProps) {
  const [plain, setPlain] = useState('JobsText');
  const [rich, setRich] = useState(false);
  return (
    <DemoPage colors={colors}>
      <Field colors={colors} value={plain} onChangeText={setPlain} placeholder="输入演示文字" />
      <Action colors={colors} title={rich ? '切换为普通文本' : '切换为富文本'} onPress={() => setRich(!rich)} />
      <Card colors={colors}>
        <Text style={[styles.rich, { color: rich ? colors.accent : colors.text, fontWeight: rich ? '700' : '400' }]}>
          {plain || ' '}
        </Text>
      </Card>
    </DemoPage>
  );
}

export function TraitsDemo({ colors }: ColorsProps) {
  const { width, fontScale } = useWindowDimensions();
  return (
    <DemoPage colors={colors}>
      <View style={{ flexDirection: width > 600 ? 'row' : 'column', gap: 12, direction: I18nManager.isRTL ? 'rtl' : 'ltr' }}>
        <View style={{ flex: 1 }}>
          <Card colors={colors}>
            <Label colors={colors} heading>响应式布局</Label>
            <Label colors={colors}>根据窗口宽度调整示例卡片。</Label>
          </Card>
        </View>
        <View style={{ flex: 1 }}>
          <Card colors={colors}>
            <Label colors={colors} heading>动态文字</Label>
            <Text style={{ fontSize: 17, color: colors.accent, lineHeight: 24 * Math.max(1, fontScale) }}>当前主题预览</Text>
          </Card>
        </View>
      </View>
    </DemoPage>
  );
}

const defaultWebURL = 'https://example.com/';

export function BrowserDemo({ colors }: ColorsProps) {
  const [input, setInput] = useState(defaultWebURL);
  const [url, setUrl] = useState(defaultWebURL);
  const [loading, setLoading] = useState(true);
  const [canBack, setCanBack] = useState(false);
  const [message, setMessage] = useState('');
  const browser = useRef<ComponentRef<typeof WebView>>(null);
  const open = () => {
    try {
      const target = new URL(input.trim());
      if (target.protocol !== 'https:') throw new Error();
      setUrl(target.href);
      setMessage('');
    } catch {
      setMessage('请输入有效的 HTTPS 地址。');
    }
  };
  return (
    <View style={styles.page}>
      <View style={styles.browserTop}>
        <Field colors={colors} value={input} onChangeText={setInput} keyboardType="url" autoCapitalize="none" onSubmitEditing={open} />
        <View style={styles.actions}>
          <Action colors={colors} secondary title="上一页" disabled={!canBack} onPress={() => browser.current?.goBack()} />
          <Action colors={colors} secondary title="刷新" onPress={() => { setMessage(''); browser.current?.reload(); }} />
          <Action colors={colors} title="打开" onPress={open} />
        </View>
        {loading && <Label colors={colors} muted>正在加载…</Label>}
        {!!message && <Label colors={colors}>{message}</Label>}
      </View>
      <WebView<unknown>
        ref={browser}
        source={{ uri: url }}
        originWhitelist={['https://*']}
        onShouldStartLoadWithRequest={({ url: destination }) => destination.startsWith('https://') || destination === 'about:blank'}
        onNavigationStateChange={(state) => { setCanBack(state.canGoBack); setLoading(state.loading); }}
        onError={({ nativeEvent }) => { setLoading(false); setMessage(nativeEvent.description); }}
        style={{ flex: 1, backgroundColor: colors.background }}
      />
    </View>
  );
}

const steps = ['串行依赖', '并行完成', '失败后降级', '部分成功', '超时竞速'] as const;
type Step = typeof steps[number];
const delayed = <T,>(delay: number, value: T, signal: AbortSignal, reject = false) => new Promise<T>((resolve, fail) => {
  if (signal.aborted) { fail(new Error('已取消')); return; }
  const cancel = () => {
    clearTimeout(timer);
    fail(new Error('已取消'));
  };
  const timer = setTimeout(() => {
    signal.removeEventListener('abort', cancel);
    if (reject) fail(new Error(String(value)));
    else resolve(value);
  }, delay);
  signal.addEventListener('abort', cancel, { once: true });
});

export function PromiseDemo({ colors }: ColorsProps) {
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string[]>([]);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const run = async (step: Step) => {
    if (current.current) return;
    const operation = new AbortController();
    current.current = operation;
    const { signal } = operation;
    setRunning(true);
    setOutput([step]);
    let result: string[];
    try {
      switch (step) {
        case '串行依赖': {
          const provided = await delayed(350, '用户 #42', signal);
          result = [provided, await delayed(350, `${provided} 的列表`, signal)];
          break;
        }
        case '并行完成':
          result = await Promise.all([delayed(400, 'A 完成', signal), delayed(220, 'B 完成', signal)]);
          break;
        case '失败后降级':
          result = [await delayed(350, '模拟网络失败', signal, true).catch(() => delayed(200, '使用本地缓存', signal))];
          break;
        case '部分成功':
          result = (await Promise.allSettled([delayed(350, 'A 完成', signal), delayed(210, 'B 失败', signal, true)]))
            .map((item) => item.status === 'fulfilled' ? item.value : String(item.reason));
          break;
        case '超时竞速':
          result = [await Promise.race([delayed(1100, '请求完成', signal), delayed(480, '请求超时', signal, true)])];
          break;
      }
    } catch (error) {
      result = [String(error)];
    }
    if (!signal.aborted) {
      setOutput((old) => [...old, ...result]);
      setRunning(false);
    }
    current.current = null;
    operation.abort();
  };
  return (
    <DemoPage colors={colors}>
      {steps.map((step) => <Action key={step} colors={colors} title={step} disabled={running} onPress={() => void run(step)} />)}
      {!!output.length && <Card colors={colors}>{output.map((line, index) => <Label key={index} colors={colors}>{line}</Label>)}</Card>}
    </DemoPage>
  );
}

const initialLiveMessages = [
  ['小王', '晚上好！'], ['阿明', '画面终于清楚了'], ['Jobs', '欢迎来到直播间'],
] as const;

export function LiveCommentDemo({ colors }: ColorsProps) {
  const [messages, setMessages] = useState<readonly (readonly [string, string])[]>(initialLiveMessages);
  const [input, setInput] = useState('');
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMessages((previous) => [...previous.slice(-100), ['我', text]]);
    setInput('');
  };
  return (
    <View style={[styles.live, { backgroundColor: colors.background }]}>
      <View style={[styles.livePreview, { backgroundColor: colors.surface }]}>
        <Label colors={colors} heading center>直播间</Label>
      </View>
      <ScrollView ref={list} style={styles.page} onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}>
        {messages.map(([name, message], index) => (
          <Text key={index} style={[styles.message, { color: colors.text }]}>
            <Text style={{ color: colors.accent }}>{name}</Text>{'  '}{message}
          </Text>
        ))}
      </ScrollView>
      <View style={styles.actions}>
        <View style={styles.page}><Field colors={colors} placeholder="说点什么" value={input} onChangeText={setInput} onSubmitEditing={send} /></View>
        <Action colors={colors} title="发送" disabled={!input.trim()} onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  reading: { width: '100%', alignSelf: 'center', padding: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  rich: { fontSize: 22, lineHeight: 34 },
  browserTop: { gap: 8, padding: 12 },
  actions: { gap: 8, flexDirection: 'row', alignItems: 'center' },
  live: { flex: 1, gap: 12, padding: 12 },
  livePreview: { minHeight: 140, justifyContent: 'center', borderRadius: 12 },
  message: { fontSize: 16, paddingVertical: 8 },
});
