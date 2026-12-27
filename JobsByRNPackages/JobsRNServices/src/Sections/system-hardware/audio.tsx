import { feedbackText, useServiceText, type ServiceFeedback } from '../../localization';
import { useEffect, useRef, useState } from 'react';
import { Alert, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync,
  useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import {
  Actions, Caption, Note, ServiceAction, ServiceScreen, errorText, type DemoColors, type ServiceProps,
} from '../../ui';

type Clip = { uri: string; name: string; label: string; sample?: boolean };

function recordingsDirectory() {
  const directory = new Directory(Paths.document, 'jobs-audio-demo');
  if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
  return directory;
}

function buildSample(): Clip {
  const file = new File(Paths.cache, 'jobs-sample-voice.wav');
  if (!file.exists) {
    const sampleRate = 8000;
    const sampleCount = sampleRate * 8;
    const data = new ArrayBuffer(44 + sampleCount * 2);
    const view = new DataView(data);
    const bytes = new Uint8Array(data);
    const writeTag = (offset: number, tag: string) => bytes.set([...tag].map(value => value.charCodeAt(0)), offset);
    writeTag(0, 'RIFF');
    view.setUint32(4, bytes.length - 8, true);
    writeTag(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeTag(36, 'data');
    view.setUint32(40, sampleCount * 2, true);
    for (let index = 0; index < sampleCount; index++) {
      const time = index / sampleRate;
      const phrase = time % 1;
      const envelope = Math.max(0, Math.min(1, phrase * 45, (0.68 - phrase) * 12));
      const tone = Math.sin(time * 2 * Math.PI * (196 + 10 * Math.floor(time) % 40));
      view.setInt16(44 + index * 2, Math.round(tone * envelope * 4700), true);
    }
    file.writeSync(bytes);
  }
  return { uri: file.uri, name: file.name, label: '示例语音', sample: true };
}

function loadClips(): Clip[] {
  return recordingsDirectory().list().flatMap(entry => {
    if (!(entry instanceof File) || !/^(voice|short|long)-\d+\.[a-z0-9]+$/i.test(entry.name)) return [];
    const label = entry.name.startsWith('voice') ? '录制的语音' : entry.name.startsWith('long') ? '长时间录音' : '短暂录音';
    return [{ uri: entry.uri, name: entry.name, label }];
  }).sort((first, second) => second.name.localeCompare(first.name));
}

function ClockText(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}

const speeds = [1, 1.25, 1.5, 2];

function AudioPlayback({ clip, colors }: { clip: Clip; colors: DemoColors }) {
  const t = useServiceText();
  const player = useAudioPlayer(clip.uri, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const [rate, setRate] = useState(0);
  const width = useRef(1);
  const start = useRef(0);
  const progress = status.duration ? Math.min(1, status.currentTime / status.duration) : 0;

  function seek(fraction: number) {
    if (!status.isLoaded || !status.duration) return;
    void player.seekTo(Math.min(Math.max(fraction, 0), 1) * status.duration).catch(() => undefined);
  }

  const scrub = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderGrant: event => { start.current = event.nativeEvent.locationX; },
    onPanResponderRelease: (_event, gesture) => seek((start.current + gesture.dx) / width.current),
  });

  async function toggle() {
    if (status.playing) player.pause();
    else {
      if (status.currentTime >= status.duration && status.duration > 0) await player.seekTo(0);
      player.play();
    }
  }

  return (
    <View style={[styles.player, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <Caption colors={colors}>{t(clip.label)}</Caption>
      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel={t('语音播放进度')}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={event => seek(progress + (event.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))}
        onLayout={event => { width.current = event.nativeEvent.layout.width; }}
        onPress={event => seek(event.nativeEvent.locationX / width.current)}
        style={styles.waveform}
        {...scrub.panHandlers}
      >
        {Array.from({ length: 24 }, (_, index) => (
          <View key={index} pointerEvents="none" style={{ flex: 1, borderRadius: 2,
            backgroundColor: index / 24 <= progress ? colors.accent : colors.border,
            height: 10 + ((index * 13) % 25),
          }} />
        ))}
      </Pressable>
      <Note colors={colors}>{ClockText(status.currentTime)} / {ClockText(status.duration)}</Note>
      <Actions>
        <ServiceAction
          title={t(status.playing ? '暂停' : '播放')} colors={colors} disabled={!status.isLoaded}
          onPress={() => { void toggle().catch(() => undefined); }}
        />
        <ServiceAction
          title={t('播放倍速 %@×', speeds[rate] ?? 1)} colors={colors} variant="secondary" disabled={!status.isLoaded}
          onPress={() => {
            const next = (rate + 1) % speeds.length;
            player.setPlaybackRate(speeds[next] ?? 1);
            setRate(next);
          }}
        />
      </Actions>
    </View>
  );
}

export function AudioDemo({ id, colors }: ServiceProps) {
  const t = useServiceText();
  const voiceMode = id.includes('VoicePlayback');
  const [short, setShort] = useState(true);
  const [clips, setClips] = useState<Clip[]>([]);
  const [current, setCurrent] = useState<Clip | null>(null);
  const [feedback, setFeedback] = useState<ServiceFeedback>('');
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const working = useRef(false);
  const mounted = useRef(true);
  const hold = useRef(false);
  const recordingStarted = useRef(0);
  const limit = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const capture = useAudioRecorderState(recorder, 150);

  useEffect(() => {
    mounted.current = true;
    try {
      const stored = loadClips();
      setClips(voiceMode ? [buildSample(), ...stored.filter(clip => clip.name.startsWith('voice'))]
        : stored.filter(clip => !clip.name.startsWith('voice')));
    } catch (error) {
      setFeedback(errorText(error));
    }
    return () => {
      mounted.current = false;
      clearTimeout(limit.current);
      if (active.current) void setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    };
  }, [voiceMode]);

  async function finish(cancel = false) {
    if (!active.current || working.current) return;
    active.current = false;
    working.current = true;
    clearTimeout(limit.current);
    setBusy(true);
    const elapsed = Date.now() - recordingStarted.current;
    try {
      await recorder.stop();
      const location = recorder.uri;
      if (!location) throw new Error('录音没有生成文件');
      const recorded = new File(location);
      if (cancel || elapsed < 650) {
        recorded.delete();
        setFeedback(cancel ? '已取消录音' : '录音太短，请至少录制 1 秒。');
        return;
      }
      const file = new File(recordingsDirectory(), `${voiceMode ? 'voice' : short ? 'short' : 'long'}-${Date.now()}.m4a`);
      await recorded.move(file);
      const clip = {
        uri: file.uri, name: file.name, label: voiceMode ? '录制的语音' : short ? '短暂录音' : '长时间录音',
      };
      setClips(items => [clip, ...items]);
      setFeedback('录音已保存');
    } catch (error) {
      if (mounted.current) setFeedback(['无法保存录音：%@', errorText(error)]);
    } finally {
      await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
      working.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  async function start(holding = false) {
    if (active.current || working.current) return;
    working.current = true;
    setBusy(true);
    let modeEnabled = false;
    try {
      if (!(await requestRecordingPermissionsAsync()).granted) throw new Error('麦克风权限未授予。');
      if (!mounted.current || (holding && !hold.current)) return;
      setCurrent(null);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      modeEnabled = true;
      await recorder.prepareToRecordAsync();
      if (!mounted.current || (holding && !hold.current)) {
        await recorder.stop().catch(() => undefined);
        await setAudioModeAsync({ allowsRecording: false });
        return;
      }
      recorder.record();
      active.current = true;
      recordingStarted.current = Date.now();
      setFeedback('正在录音');
      if (holding) limit.current = setTimeout(() => void finish(), 30_000);
    } catch (error) {
      if (modeEnabled) await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
      if (mounted.current) setFeedback(['无法录音：%@', errorText(error)]);
    } finally {
      working.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function remove(clip: Clip) {
    Alert.alert(t('删除录音'), t(clip.label), [
      { text: t('取消'), style: 'cancel' },
      { text: t('删除'), style: 'destructive', onPress: () => {
        try {
          if (current?.uri === clip.uri) setCurrent(null);
          if (!clip.sample) new File(clip.uri).delete();
          setClips(list => list.filter(item => item.uri !== clip.uri));
          setFeedback('录音已删除');
        } catch (error) {
          setFeedback(['无法删除录音：%@', errorText(error)]);
        }
      } },
    ]);
  }

  return (
    <ServiceScreen colors={colors}>
      {!voiceMode && (
        <Actions>
          {[true, false].map(value => (
            <ServiceAction
              key={String(value)} colors={colors} title={t(value ? '短暂录音' : '长时间录音')}
              variant={short === value ? 'primary' : 'secondary'} selected={short === value}
              disabled={busy || capture.isRecording} onPress={() => setShort(value)}
            />
          ))}
        </Actions>
      )}
      <Caption colors={colors}>{t('录音时长')} {ClockText(capture.durationMillis / 1000)}</Caption>
      {!voiceMode && short ? (
        <Pressable
          accessibilityRole="button" accessibilityLabel={t('按住录音')}
          accessibilityActions={[{ name: 'activate', label: t(capture.isRecording ? '停止录音' : '开始录音') }]}
          onAccessibilityAction={event => {
            if (event.nativeEvent.actionName !== 'activate') return;
            if (active.current) void finish(); else void start();
          }}
          onPressIn={() => { hold.current = true; }}
          onLongPress={() => void start(true)}
          onPressOut={() => { hold.current = false; void finish(); }}
          style={[styles.record, { backgroundColor: colors.accent }]}
        >
          <Text style={{ color: colors.accentText, fontWeight: '700' }}>
            {t(capture.isRecording ? '松开保存' : '按住录音')}
          </Text>
        </Pressable>
      ) : (
        <Actions>
          <ServiceAction
            colors={colors} disabled={busy} title={t(capture.isRecording ? '停止并保存' : voiceMode ? '录制语音' : '开始长时间录音')}
            onPress={() => { if (active.current) void finish(); else void start(); }}
          />
        </Actions>
      )}
      {feedback ? <Note colors={colors}>{feedbackText(t, feedback)}</Note> : null}
      {current && <AudioPlayback key={current.uri} colors={colors} clip={current} />}
      <Caption colors={colors}>{t(voiceMode ? '语音消息' : '本地录音')}</Caption>
      {clips.length === 0 && <Note colors={colors}>{t('暂无录音')}</Note>}
      {clips.map(clip => <AudioRecordRow key={clip.uri} clip={clip} colors={colors} onPlay={() => setCurrent(clip)} onDelete={() => remove(clip)} />)}
    </ServiceScreen>
  );
}

function AudioRecordRow({ clip, colors, onPlay, onDelete }: {
  clip: Clip; colors: DemoColors; onPlay: () => void; onDelete: () => void;
}) {
  const t = useServiceText();
  const [deleteVisible, setDeleteVisible] = useState(false);
  const gesture = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, state) => Math.abs(state.dx) > 12 && Math.abs(state.dx) > Math.abs(state.dy),
    onPanResponderRelease: (_event, state) => {
      if (Math.abs(state.dx) > 32) setDeleteVisible(state.dx < 0);
    },
  });

  return (
    <View {...gesture.panHandlers} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        style={styles.clip} accessibilityRole="button" accessibilityLabel={t('播放 %@', t(clip.label))}
        onPress={onPlay} onLongPress={() => setDeleteVisible(value => !value)}
        accessibilityActions={[{ name: 'delete', label: t('删除') }]}
        onAccessibilityAction={event => { if (event.nativeEvent.actionName === 'delete') onDelete(); }}
      >
        <Caption colors={colors}>{t(clip.label)}</Caption>
        <Note colors={colors}>{clip.name}</Note>
      </Pressable>
      {deleteVisible && (
        <Pressable accessibilityRole="button" onPress={onDelete} style={styles.delete}>
          <Text style={{ color: colors.danger, fontWeight: '600' }}>{t('删除')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  player: { borderRadius: 10, borderWidth: 1, padding: 10, gap: 6 },
  waveform: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 9, borderWidth: 1 },
  clip: { flex: 1, padding: 12, gap: 4 },
  delete: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  record: { minHeight: 60, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
});
