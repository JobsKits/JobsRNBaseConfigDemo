import { componentText } from '../../componentText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Action, Card, DemoPage, Label, type ColorsProps } from '@jobs-rn/controls';

function ClockFace({ colors, locale, running, reset, reverse }: ColorsProps & { running: boolean; reset: number; reverse?: boolean }) {
  const tr = componentText(locale);
  const angle = useRef(new Animated.Value(0)).current;
  const position = useRef(0);
  useEffect(() => {
    angle.stopAnimation();
    angle.setValue(0);
    position.current = 0;
  }, [angle, reset]);

  useEffect(() => {
    if (!running) return;
    const period = reverse ? 3000 : 6000;
    let cancelled = false;
    function rotate(from: number) {
      const animation = Animated.timing(angle, {
        toValue: 1, duration: period * (1 - from), useNativeDriver: true, easing: Easing.linear, isInteraction: false,
      });
      animation.start(({ finished }) => {
        if (finished && !cancelled) {
          angle.setValue(0);
          position.current = 0;
          rotate(0);
        }
      });
    }
    rotate(position.current);
    return () => {
      cancelled = true;
      angle.stopAnimation((value) => { position.current = value % 1; });
    };
  }, [angle, running, reverse, reset]);

  return (
    <View style={styles.side}>
      <View style={[styles.face, { borderColor: colors.accent, backgroundColor: colors.surface }]}>
        <Text style={[styles.digitTop, { color: colors.text }]}>12</Text>
        <Text style={[styles.digitBottom, { color: colors.text }]}>6</Text>
        <Animated.View style={[styles.handContainer, {
          transform: [{ rotate: angle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', reverse ? '-360deg' : '360deg'] }) }],
        }]}>
          <View style={[styles.hand, { backgroundColor: colors.accent }]} />
        </Animated.View>
        <View style={[styles.hub, { backgroundColor: colors.accent }]} />
      </View>
      <Label colors={colors} muted center>{reverse ? tr('逆时针 · 3 秒/周') : tr('默认顺时针 · 6 秒/周')}</Label>
    </View>
  );
}

export function ImageRotationDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [running, setRunning] = useState(false);
  const [reset, setReset] = useState(0);
  return (
    <DemoPage colors={colors}>
      <View style={styles.clockRow}>
        <ClockFace locale={locale} colors={colors} running={running} reset={reset} />
        <ClockFace locale={locale} colors={colors} running={running} reset={reset} reverse />
      </View>
      <Action colors={colors} title={tr('开始')} disabled={running} onPress={() => setRunning(true)} />
      <Action colors={colors} title={tr('暂停')} secondary disabled={!running} onPress={() => setRunning(false)} />
      <Action colors={colors} title={tr('重置')} secondary onPress={() => { setRunning(false); setReset((old) => old + 1); }} />
    </DemoPage>
  );
}

const imageURL = 'https://picsum.photos/id/1039/800/540';
const failureURL = 'https://picsum.photos/id/99999/800/540';

function Preview({ uri, colors, locale, onOpen, onHold, label }: ColorsProps & {
  uri: string; onOpen: () => void; onHold: () => void; label: string;
}) {
  const tr = componentText(locale);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  return (
    <Card colors={colors}>
      <Label colors={colors}>{label}</Label>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onOpen} onLongPress={onHold}
        style={[styles.preview, { borderColor: colors.border }]}>
        {state !== 'failed' && (
          <Image style={StyleSheet.absoluteFill} source={{ uri }} resizeMode="cover"
            onLoad={() => setState('ready')} onError={() => setState('failed')} />
        )}
        {state === 'failed' && <Label colors={colors} muted>{tr('图片加载失败')}</Label>}
        {state === 'loading' && <ActivityIndicator color={colors.accent} />}
      </Pressable>
    </Card>
  );
}

export function ImageLoadingDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [bad, setBad] = useState(false);
  const [reload, setReload] = useState(0);
  const [open, setOpen] = useState(false);
  const [cache, setCache] = useState('');
  const url = bad ? failureURL : imageURL;
  const checkCache = () => {
    Image.queryCache([url]).then((found) => {
      setCache(found[url] ? tr('缓存：') + found[url] : tr('缓存未命中'));
    }).catch(() => setCache(tr('无法获取缓存状态')));
  };
  return (
    <DemoPage colors={colors}>
      <View style={styles.actions}>
        <Action colors={colors} title={bad ? tr('切可用 URL') : tr('切不可达 URL')} onPress={() => { setBad(!bad); setCache(''); }} />
        <Action colors={colors} title={tr('重载')} secondary onPress={() => setReload((count) => count + 1)} />
      </View>
      {!!cache && <Label colors={colors} muted>{cache}</Label>}
      <Preview locale={locale} key={url + reload + '-image'} uri={url} label={tr('远程图片 · 点击预览，长按查询缓存')} colors={colors} onOpen={() => setOpen(true)} onHold={checkCache} />
      <Preview locale={locale} key={url + reload + '-button'} uri={url} label={tr('按钮背景图 · 点击预览')} colors={colors} onOpen={() => setOpen(true)} onHold={checkCache} />
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('关闭图片预览')} onPress={() => setOpen(false)} style={styles.backdrop}>
          <Image style={styles.fullImage} source={{ uri: url }} resizeMode="contain" />
        </Pressable>
      </Modal>
    </DemoPage>
  );
}

const styles = StyleSheet.create({
  clockRow: { flexDirection: 'row', gap: 10, marginVertical: 18 },
  side: { flex: 1, gap: 10, alignItems: 'center' },
  face: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  digitTop: { top: 7, position: 'absolute', fontSize: 13 },
  digitBottom: { bottom: 7, position: 'absolute', fontSize: 13 },
  handContainer: { position: 'absolute', width: 64, height: 64, alignItems: 'center' },
  hand: { width: 3, height: 31, borderRadius: 1.5 },
  hub: { position: 'absolute', width: 9, height: 9, borderRadius: 4.5 },
  actions: { flexDirection: 'row', gap: 8 },
  preview: { minHeight: 140, aspectRatio: 1.7, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  backdrop: { flex: 1, backgroundColor: '#000000DB', alignItems: 'center', justifyContent: 'center' },
  fullImage: { width: '100%', height: '80%' },
});
