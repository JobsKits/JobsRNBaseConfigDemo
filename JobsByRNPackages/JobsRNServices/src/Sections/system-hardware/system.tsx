import { useServiceText } from '../../localization';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { DeviceMotion, type DeviceMotionMeasurement } from 'expo-sensors';
import {
  Actions, Caption, Console, Field, Note, ServiceAction, ServiceScreen, errorText, type ServiceProps,
} from '../../ui';

const destinations = [
  { label: 'OC', scheme: 'jobsocdemo' },
  { label: 'Swift', scheme: 'jobsswiftdemo' },
  { label: 'SwiftUI', scheme: 'jobsswiftuidemo' },
  { label: 'Flutter', scheme: 'jobsflutterdemo' },
];

export function AppJumpDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  async function open(destination: typeof destinations[number]) {
    try {
      await Linking.openURL(`${destination.scheme}://launch`);
    } catch {
      Alert.alert(t('无法打开 %@', t('%@ 项目', destination.label)), t('请确认目标 App 已安装。'), [{ text: t('确定') }]);
    }
  }

  return (
    <ServiceScreen colors={colors}>
      {destinations.map(destination => (
        <Pressable
          accessibilityRole="link"
          key={destination.scheme}
          onPress={() => void open(destination)}
          style={[styles.row, { borderColor: colors.border, backgroundColor: colors.surface }]}
        >
          <Caption colors={colors}>{t('%@ 项目', destination.label)}</Caption>
          <Text accessible={false} style={{ color: colors.muted }}>›</Text>
        </Pressable>
      ))}
    </ServiceScreen>
  );
}

export function OpenURLDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [url, setURL] = useState('https://example.com');
  const [output, setOutput] = useState('');

  async function perform(share = false) {
    const target = url.trim();
    try {
      if (share) {
        const result = await Share.share({ message: target });
        setOutput(t(result.action === Share.sharedAction ? '已交给系统分享' : '已取消'));
      } else {
        if (!/^(?:https?:\/\/|mailto:|tel:|jobs(?:(?:oc|swift|swiftui|flutter)demo|rnbasedemo):\/\/)/i.test(target)) {
          throw new Error('请选择支持的网页、电话、电子邮件或 Demo Scheme');
        }
        await Linking.openURL(target);
        setOutput(t('已交给系统打开：%@', target));
      }
    } catch (error) {
      setOutput(t('无法打开 %@', t(errorText(error))));
    }
  }

  return (
    <ServiceScreen colors={colors}>
      <Field colors={colors} label={t('要打开的地址')} value={url} autoCapitalize="none" autoCorrect={false} onChangeText={setURL} />
      <Actions>
        <ServiceAction colors={colors} title={t('打开地址')} onPress={() => void perform()} disabled={!url.trim()} />
        <ServiceAction colors={colors} title={t('系统分享')} variant="secondary" onPress={() => void perform(true)} disabled={!url.trim()} />
      </Actions>
      <Console colors={colors} value={output} label={t('系统打开结果')} />
    </ServiceScreen>
  );
}

export function MotionDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [sample, setSample] = useState<DeviceMotionMeasurement | null>(null);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('等待运动传感器');
  const subscription = useRef<ReturnType<typeof DeviceMotion.addListener> | null>(null);
  const starting = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      subscription.current?.remove();
      subscription.current = null;
    };
  }, []);

  async function start() {
    if (starting.current || subscription.current) return;
    starting.current = true;
    try {
      if (!await DeviceMotion.isAvailableAsync()) throw new Error('设备无可用的体感传感器');
      if (!(await DeviceMotion.requestPermissionsAsync()).granted) throw new Error('运动权限未授予');
      if (!mounted.current) return;
      DeviceMotion.setUpdateInterval(150);
      subscription.current = DeviceMotion.addListener(setSample);
      setRunning(true);
      setOutput('缓慢倾斜或旋转设备，观察实时姿态。');
    } catch (error) {
      if (mounted.current) setOutput(errorText(error));
    } finally {
      starting.current = false;
    }
  }

  function stop() {
    subscription.current?.remove();
    subscription.current = null;
    setRunning(false);
    setOutput('已暂停传感器采集');
  }

  const rotation = sample?.rotation;
  const motionState = rotation
    ? Math.abs(rotation.gamma) > 0.32
      ? rotation.gamma > 0 ? '向右倾斜' : '向左倾斜'
      : Math.abs(rotation.beta) > 0.38
        ? rotation.beta > 0 ? '抬起设备' : '放低设备'
        : '保持平稳'
    : '等待姿态数据';
  const metrics = [
    ['横滚 ROLL', rotation?.gamma],
    ['俯仰 PITCH', rotation?.beta],
    ['转向 YAW', rotation?.alpha],
  ] as const;

  return (
    <ServiceScreen colors={colors}>
      <Caption colors={colors}>{t(motionState)}</Caption>
      <Note colors={colors}>{t(output)}</Note>
      <View style={styles.metrics}>
        {metrics.map(([label, angle]) => (
          <View key={label} style={[styles.metric, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <Caption colors={colors}>{angle === undefined ? '–' : `${(angle * 180 / Math.PI).toFixed(1)}°`}</Caption>
            <Note colors={colors}>{t(label)}</Note>
          </View>
        ))}
      </View>
      <Actions>
        <ServiceAction colors={colors} title={t('开始采集')} disabled={running} onPress={() => void start()} />
        <ServiceAction colors={colors} title={t('停止采集')} disabled={!running} variant="secondary" onPress={stop} />
      </Actions>
    </ServiceScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56, justifyContent: 'space-between', alignItems: 'center',
    flexDirection: 'row', paddingHorizontal: 12, borderRadius: 8, borderWidth: 1,
  },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { flex: 1, minWidth: 88, gap: 4, alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 10 },
});
