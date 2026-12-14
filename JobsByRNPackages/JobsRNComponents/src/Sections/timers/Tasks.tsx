import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { Action, Card, DemoPage, Label, styles, type ColorsProps } from '../../Controls';

type HeartbeatState = '暂停' | '运行' | '已移除';
type BurstState = '尚未创建' | '等待' | '运行' | '已完成' | '已终止';

export function TaskCenterDemo({ colors }: ColorsProps) {
  const [heartbeat, setHeartbeat] = useState<HeartbeatState>('暂停');
  const [heartbeats, setHeartbeats] = useState(0);
  const [burst, setBurst] = useState<BurstState>('尚未创建');
  const [runs, setRuns] = useState(0);
  const [observing, setObserving] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const heartCount = useRef(0);
  const burstTask = useRef<ReturnType<typeof setTimeout> | null>(null);
  const asyncTask = useRef<ReturnType<typeof setTimeout> | null>(null);
  const observer = useRef(false);
  const note = (value: string) => setLog(previous => [value, ...previous].slice(0, 24));

  function heartbeatTick() {
    const next = ++heartCount.current;
    setHeartbeats(next);
    if (observer.current) note(`执行流 [heartbeat] count=${next}`);
  }

  useEffect(() => {
    if (heartbeat !== '运行') return;
    const timer = setInterval(heartbeatTick, 1000);
    return () => clearInterval(timer);
  }, [heartbeat]);

  useEffect(() => () => {
    if (burstTask.current) clearTimeout(burstTask.current);
    if (asyncTask.current) clearTimeout(asyncTask.current);
  }, []);

  function changeHeartbeat(state: HeartbeatState, reset = false) {
    if (reset) {
      heartCount.current = 0;
      setHeartbeats(0);
    }
    if (observer.current && heartbeat !== state) note(`状态流 [heartbeat] ${heartbeat} → ${state}`);
    if (state === '运行' && heartbeat !== state) heartbeatTick();
    setHeartbeat(state);
  }

  function cancelBurst(next: BurstState) {
    if (burstTask.current) clearTimeout(burstTask.current);
    burstTask.current = null;
    if (observer.current && burst !== next) note(`状态流 [burst] ${burst} → ${next}`);
    setBurst(next);
  }

  function startBurst() {
    if (burstTask.current) return;
    setBurst('等待');
    setRuns(0);
    if (observer.current) note(`状态流 [burst] ${burst} → 等待`);
    function fire(number: number) {
      setRuns(number);
      if (observer.current) note(`执行流 [burst] count=${number}`);
      if (number === 1) {
        setBurst('运行');
        if (observer.current) note('状态流 [burst] 等待 → 运行');
      }
      if (number === 3) {
        burstTask.current = null;
        setBurst('已完成');
        if (observer.current) note('状态流 [burst] 运行 → 已完成');
      } else burstTask.current = setTimeout(() => fire(number + 1), 1000);
    }
    burstTask.current = setTimeout(() => fire(1), 2000);
  }

  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        <Label colors={colors} heading>演示一：心跳任务</Label>
        <Label colors={colors} muted>间隔 1 秒，启动时立即执行。暂停或移除后停止调度。</Label>
        <Label colors={colors}>累计执行：{heartbeats} 次 · {heartbeat}</Label>
        <View style={styles.row}>
          <Action colors={colors} title="开始" disabled={heartbeat !== '暂停'} onPress={() => changeHeartbeat('运行')} />
          <Action colors={colors} title="暂停" secondary disabled={heartbeat !== '运行'} onPress={() => changeHeartbeat('暂停')} />
          <Action colors={colors} title="立即执行" secondary disabled={heartbeat === '已移除'} onPress={heartbeatTick} />
          <Action colors={colors} title="异步触发" secondary disabled={heartbeat === '已移除'} onPress={() => {
            if (asyncTask.current) return;
            asyncTask.current = setTimeout(() => { asyncTask.current = null; heartbeatTick(); }, 140);
          }} />
          <Action colors={colors} title="重建" secondary onPress={() => changeHeartbeat('暂停', true)} />
          <Action colors={colors} title="移除" secondary onPress={() => {
            if (asyncTask.current) clearTimeout(asyncTask.current);
            asyncTask.current = null;
            changeHeartbeat('已移除');
          }} />
        </View>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>演示二：有限计划任务</Label>
        <Label colors={colors} muted>2 秒后开始，每 1 秒执行 1 次，总共执行 3 次。</Label>
        <Label colors={colors}>状态：{burst} · 剩余次数：{3 - runs} / 3</Label>
        <View style={styles.row}>
          <Action colors={colors} title="启动" disabled={burst === '等待' || burst === '运行'} onPress={startBurst} />
          <Action colors={colors} title="终止" secondary disabled={burst !== '等待' && burst !== '运行'} onPress={() => cancelBurst('已终止')} />
          <Action colors={colors} title="重建" secondary onPress={() => { cancelBurst('尚未创建'); setRuns(0); }} />
        </View>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>演示三：观察流</Label>
        <Label colors={colors} muted>观察状态：{observing ? '已开启' : '未开启'}</Label>
        <View style={styles.row}>
          <Action colors={colors} title={observing ? '停止观察' : '开启观察'} onPress={() => {
            observer.current = !observer.current;
            setObserving(observer.current);
            note(observer.current ? '已开启状态流和任务执行流' : '已停止观察');
          }} />
          <Action colors={colors} title="清空日志" secondary onPress={() => setLog([])} />
        </View>
        <Label colors={colors} heading>任务日志</Label>
        <Label colors={colors} muted>{log.join('\n') || '暂无日志'}</Label>
      </Card>
    </DemoPage>
  );
}

export function SkeletonDemo({ colors }: ColorsProps) {
  const [loading, setLoading] = useState(true);
  const phase = useRef(new Animated.Value(.48)).current;
  const task = useRef<ReturnType<typeof setTimeout> | null>(null);

  function reload() {
    if (task.current) clearTimeout(task.current);
    setLoading(true);
    task.current = setTimeout(() => { task.current = null; setLoading(false); }, 1500);
  }

  useEffect(() => {
    reload();
    return () => { if (task.current) clearTimeout(task.current); };
  }, []);
  useEffect(() => {
    if (!loading) return;
    const shimmer = Animated.loop(Animated.sequence([
      Animated.timing(phase, { toValue: .98, duration: 650, useNativeDriver: true }),
      Animated.timing(phase, { toValue: .48, duration: 650, useNativeDriver: true }),
    ]));
    shimmer.start();
    return () => { shimmer.stop(); phase.stopAnimation(); };
  }, [loading, phase]);

  return (
    <DemoPage colors={colors}>
      <Action colors={colors} secondary title="重新加载" disabled={loading} onPress={reload} />
      <View accessibilityLabel={loading ? '正在加载' : '已加载'} accessibilityState={{ busy: loading }} style={{ gap: 8 }}>
        {['Jobs', 'Alice', 'Bob', 'Chris', 'Taylor', 'Joan'].map((name, index) => (
          <Card colors={colors} key={name}>
            {loading ? (
              <Animated.View style={[styles.row, { opacity: phase }]}>
                <View style={{ height: 42, width: 42, borderRadius: 21, backgroundColor: colors.border }} />
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={{ height: 10, borderRadius: 5, width: '50%', backgroundColor: colors.border }} />
                  <View style={{ height: 10, borderRadius: 5, width: '75%', backgroundColor: colors.border }} />
                </View>
              </Animated.View>
            ) : (
              <View style={styles.spaced}>
                <View style={{ height: 42, width: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: colors.background }}><Label colors={colors}>{name[0]}</Label></View>
                <View style={{ flex: 1 }}><Label colors={colors} heading>{name}</Label><Label colors={colors} muted>示例用户 {index + 1}</Label></View>
              </View>
            )}
          </Card>
        ))}
      </View>
    </DemoPage>
  );
}
