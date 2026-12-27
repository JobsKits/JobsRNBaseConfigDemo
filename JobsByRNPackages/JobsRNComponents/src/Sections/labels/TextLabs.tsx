import { componentText } from '../../componentText';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Action, Card, DemoPage, Field, Label, Segmented, Step, styles, type ColorsProps } from '@jobs-rn/controls';

const bulletLines = [
  '我是中国人我是中国人我是中国人我是中国人我是中国人',
  '你是日本人你是日本人你是日本人你是日本人你是日本人',
];

export function BulletTextDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        {bulletLines.map(line => (
          <View key={line} accessibilityLabel={'• ' + tr(line)} style={{ flexDirection: 'row', gap: 8 }}>
            <Text style={{ fontSize: 16, lineHeight: 22, color: colors.text }}>•</Text>
            <View style={{ flex: 1 }}><Label colors={colors}>{tr(line)}</Label></View>
          </View>
        ))}
      </Card>
    </DemoPage>
  );
}

const orientations = ['朝左', '朝上', '朝右', '朝下'] as const;
const angles = ['-90deg', '0deg', '90deg', '180deg'] as const;

export function LabelRotationDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [text, setText] = useState('');
  const [orientation, setOrientation] = useState<(typeof orientations)[number]>('朝左');
  const index = orientations.indexOf(orientation);
  return (
    <DemoPage colors={colors}>
      <Field colors={colors} value={text} onChangeText={setText} accessibilityLabel={tr('输入的内容')} placeholder={tr('输入的内容')} />
      <Segmented colors={colors} t={tr} options={orientations} value={orientation} onChange={setOrientation} />
      <Card colors={colors}>
        <View style={{ height: 165, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.accent, fontSize: 19, fontWeight: '600', transform: [{ rotate: angles[index] ?? '0deg' }] }}>
            {text || tr('输入的内容')}
          </Text>
        </View>
      </Card>
      <Label colors={colors} muted>{tr('文字方向：')}{tr(orientation)}</Label>
    </DemoPage>
  );
}

export function InteractiveLabelDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [tapCount, setTapCount] = useState(0);
  const [status, setStatus] = useState('等待轻点或长按');
  return (
    <DemoPage colors={colors}>
      <Label colors={colors} muted>{tr('展示内边距、背景、异形圆角，以及轻点和长按手势。')}</Label>
      {[['真人 · 可交互自定义 Label', 'JobsBaseLabel'], ['测试 BaseLabel · 左右各 12pt 内边距', 'BaseLabel']].map(([title = '', name = '']) => (
        <StatefulLabel
          key={name} colors={colors} title={tr(title)} name={name}
          onTap={() => { const next = tapCount + 1; setTapCount(next); setStatus(`${name} ${tr('已轻点')} ${next} ${tr('次')}`); }}
          onHold={() => setStatus(`${name} ${tr('已长按并切换背景')}`)}
        />
      ))}
      <Label colors={colors} muted live>{tr('状态：')}{tr(status)}</Label>
    </DemoPage>
  );
}

function StatefulLabel({ colors, title, name, onTap, onHold }: ColorsProps & { title: string; name: string; onTap: () => void; onHold: () => void }) {
  const [emphasized, setEmphasized] = useState(false);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={name} onPress={onTap}
      onLongPress={() => { setEmphasized(previous => !previous); onHold(); }}
      style={{ paddingHorizontal: 12, minHeight: 46, justifyContent: 'center', borderTopLeftRadius: 22, borderBottomRightRadius: 22, backgroundColor: emphasized ? colors.accent : colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth }}
    >
      <Text style={{ color: emphasized ? colors.accentText : colors.text, fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

const units = [
  { name: '英文大写', glyphs: 'ABCDEFGHJKLMNPQRSTUVWXYZ' },
  { name: '英文小写', glyphs: 'abcdefghjkmnpqrstuvwxy' },
  { name: '阿拉伯数字', glyphs: '23456789' },
  { name: '简体汉字', glyphs: '云国学乐龙开画书齐远' },
  { name: '繁体汉字', glyphs: '雲國學樂龍開畫書齊遠' },
];
const allGroups = (1 << units.length) - 1;
const groupCount = (mask: number) => units.filter((_, index) => (mask & (1 << index)) !== 0).length;

function makeCode(mask: number, length: number): string {
  const selected = units.filter((_, index) => (mask & (1 << index)) !== 0);
  const allGlyphs = selected.map(group => group.glyphs).join('');
  const char = (set: string) => set.charAt(Math.floor(Math.random() * set.length));
  const letters = selected.map(group => char(group.glyphs)).slice(0, length);
  while (letters.length < length) letters.push(char(allGlyphs));
  for (let index = letters.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    const head = letters[index];
    const tail = letters[other];
    if (head && tail) {
      letters[index] = tail;
      letters[other] = head;
    }
  }
  return letters.join('');
}

export function GraphicCaptchaDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [mask, setMask] = useState(allGroups);
  const [length, setLength] = useState(6);
  const [code, setCode] = useState(() => makeCode(allGroups, 6));
  const [input, setInput] = useState('');
  const [result, setResult] = useState('等待输入校验');

  function redraw(nextMask = mask, nextLength = length, note = '已刷新') {
    setCode(makeCode(nextMask, nextLength));
    setInput('');
    setResult(note);
  }

  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        <View accessible accessibilityLabel={tr('图形验证码')} style={{ height: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.background }}>
          {[...code].map((glyph, index) => (
            <Text key={index} style={{ fontSize: 25, fontWeight: '700', color: index % 2 ? colors.text : colors.accent, transform: [{ rotate: index % 2 ? '11deg' : '-15deg' }] }}>{glyph}</Text>
          ))}
          {Array.from({ length: 7 }, (_, index) => (
            <View key={index} pointerEvents="none" style={{ position: 'absolute', width: '78%', height: 1, top: 7 + index * 8, backgroundColor: colors.muted, opacity: 0.24, transform: [{ rotate: index % 2 ? '7deg' : '-8deg' }] }} />
          ))}
        </View>
        <Step colors={colors} label={tr('长度')} value={length} minimum={groupCount(mask)} maximum={8} change={next => { setLength(next); redraw(mask, next, '等待输入校验'); }} />
        <Field colors={colors} value={input} onChangeText={setInput} placeholder={tr('输入图形验证码')} accessibilityLabel={tr('输入图形验证码')} autoCapitalize="none" autoCorrect={false} maxLength={8} />
        <View style={styles.row}>
          <Action colors={colors} title={tr('刷新')} secondary onPress={() => redraw()} />
          <Action colors={colors} title={tr('校验')} onPress={() => setResult(code === input ? '校验通过' : '校验失败')} />
        </View>
        <Label colors={colors} muted live>{tr(result)}</Label>
      </Card>
      {['单个演示', '两两混合', '三三混合', '四四混合', '全部混合'].map((group, index) => (
        <Card key={group} colors={colors}>
          <Label colors={colors} heading>{tr(group)}</Label>
          <View style={styles.row}>
            {Array.from({ length: allGroups }, (_, option) => option + 1).filter(option => groupCount(option) === index + 1).map(option => (
              <Action
                colors={colors}
                key={option}
                title={units.filter((_, group) => (option & (1 << group)) !== 0).map(unit => tr(unit.name)).join(' + ')}
                secondary
                selected={mask === option}
                onPress={() => {
                  const nextLength = Math.max(length, groupCount(option));
                  setMask(option);
                  setLength(nextLength);
                  redraw(option, nextLength, '等待输入校验');
                }}
              />
            ))}
          </View>
        </Card>
      ))}
    </DemoPage>
  );
}

export function SystemButtonDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [selected, setSelected] = useState(false);
  const [log, setLog] = useState('');
  return (
    <DemoPage colors={colors}>
      <Action colors={colors} title={tr('1) 基础链式：Title / Color / Font / Image / BG')} onPress={() => setLog(tr('基础链式 tapped'))} />
      <Pressable
        accessibilityRole="button"
        onPress={() => setLog(tr('Highlighted 标题'))}
        style={({ pressed }) => [styles.button, { backgroundColor: pressed ? colors.success : colors.surface }]}
      >
        {({ pressed }) => <Text style={{ color: pressed ? colors.accentText : colors.text }}>{pressed ? tr('已高亮') : tr('2) Highlighted 标题')}</Text>}
      </Pressable>
      <Action colors={colors} title={tr('3) 背景色兜底（Normal / Disabled）')} disabled onPress={() => {}} />
      <Pressable accessibilityRole="button" onPress={() => setLog(tr('检查左右内边距'))} style={[styles.button, { paddingHorizontal: 24, backgroundColor: colors.accent }]}>
        <Text style={{ color: colors.accentText }}>{tr('4) ContentInsets / EdgeInsets（左右 24）')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setLog(tr('主标题与副标题布局'))} style={[styles.button, { backgroundColor: colors.surface, alignItems: 'flex-start' }]}>
        <Label colors={colors} heading>{tr('6) 主标题')}</Label>
        <Label colors={colors} muted>{tr('副标题：配置主标题下方文字')}</Label>
      </Pressable>
      <Action colors={colors} title={tr('7) 菜单作为主动作')} secondary onPress={() => Alert.alert(tr('操作'), undefined, [tr('复制'), tr('分享'), tr('删除')].map(item => ({ text: item, onPress: () => setLog(item) })))} />
      <Action colors={colors} title={tr('9) Role = .destructive（删除）')} secondary onPress={() => Alert.alert(tr('删除'), tr('是否删除演示项？'), [{ text: tr('取消'), style: 'cancel' }, { text: tr('删除'), style: 'destructive', onPress: () => setLog(tr('已删除演示项')) }])} />
      <Action colors={colors} title={selected ? tr('10) ✅ 已选择') : tr('10) 点击切换 selected')} selected={selected} secondary onPress={() => setSelected(previous => !previous)} />
      <Action colors={colors} title={tr('13) 长按 0.8s 触发')} secondary onPress={() => setLog(tr('短按'))} onLongPress={() => setLog(tr('长按触发'))} />
      <Action colors={colors} title={tr('14) onTap 统一入口')} secondary onPress={() => setLog(tr('onTap 触发'))} />
      {!!log && <Label colors={colors} muted live>{log}</Label>}
    </DemoPage>
  );
}
