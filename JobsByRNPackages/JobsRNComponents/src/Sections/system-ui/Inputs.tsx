import { componentText } from '../../componentText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState, type ReactElement } from 'react';
import { Alert, Keyboard, Linking, Modal, Pressable, Text, View } from 'react-native';
import { Action, Card, DemoPage, Field, Label, Segmented, Step, styles, type ColorsProps } from '@jobs-rn/controls';

const regions: Record<string, Record<string, readonly string[]>> = {
  浙江省: { 杭州市: ['西湖区', '滨江区', '拱墅区'], 宁波市: ['鄞州区', '海曙区'] },
  江苏省: { 南京市: ['玄武区', '鼓楼区'] },
};

type PickerMode = '学历' | '尺码/颜色' | '选择地区' | '出生日' | '开会时间' | '提醒时间' | '倒计时' | '生日（YMD）' | '账期（月度）' | '年份' | '纪念日（月/日）' | '提醒（时:分）';
const pickerModes: readonly PickerMode[] = ['学历', '尺码/颜色', '选择地区', '出生日', '开会时间', '提醒时间', '倒计时', '生日（YMD）', '账期（月度）', '年份', '纪念日（月/日）', '提醒（时:分）'];
const education = ['大专以下', '大专', '本科', '硕士', '博士', '博士后'];
const sizes = ['S', 'M', 'L', 'XL'];
const tones = ['黑', '白', '蓝', '粉'];
const pad = (value: number) => String(value).padStart(2, '0');
const numbers = (from: number, count: number) => Array.from({ length: count }, (_, index) => String(from + index));
const paddedNumbers = (from: number, count: number) => Array.from({ length: count }, (_, index) => pad(from + index));

function choices(mode: PickerMode, values: readonly string[], now: Date): readonly (readonly string[])[] {
  const currentYear = now.getFullYear();
  const years = numbers(currentYear - 80, 81);
  const months = paddedNumbers(1, 12);
  const hours = paddedNumbers(0, 24);
  const minutes = paddedNumbers(0, 60);
  const year = Number(values[0]) || currentYear;
  const month = Number(values[1]) || 1;
  const hasBirthdayLimit = mode === '出生日' || mode === '生日（YMD）';
  const lastMonth = hasBirthdayLimit && year === currentYear ? now.getMonth() + 1 : 12;
  const actualMonth = Math.min(month, lastMonth);
  const lastDay = hasBirthdayLimit && year === currentYear && actualMonth === now.getMonth() + 1
    ? now.getDate()
    : new Date(year, actualMonth, 0).getDate();
  switch (mode) {
    case '学历': return [education];
    case '尺码/颜色': return [sizes, tones];
    case '选择地区': {
      const cities = regions[values[0] ?? '浙江省'] ?? regions.浙江省 ?? {};
      return [Object.keys(regions), Object.keys(cities), cities[values[1] ?? ''] ?? Object.values(cities)[0] ?? []];
    }
    case '开会时间': return [years, months, paddedNumbers(1, lastDay), hours, minutes];
    case '提醒时间':
    case '提醒（时:分）': return [hours, minutes];
    case '倒计时': return [paddedNumbers(0, 24), minutes];
    case '账期（月度）': return [years, months];
    case '年份': return [years];
    case '纪念日（月/日）': return [months, paddedNumbers(1, new Date(2000, Number(values[0]) || 1, 0).getDate())];
    default: return [years, paddedNumbers(1, lastMonth), paddedNumbers(1, lastDay)];
  }
}

function defaultPicker(mode: PickerMode, now: Date): string[] {
  const [year, month, day, hour, minute] = [String(now.getFullYear()), pad(now.getMonth() + 1), pad(now.getDate()), pad(now.getHours()), pad(now.getMinutes())];
  switch (mode) {
    case '学历': return ['本科'];
    case '尺码/颜色': return ['M', '蓝'];
    case '选择地区': return ['浙江省', '杭州市', '滨江区'];
    case '提醒时间':
    case '提醒（时:分）': return [hour, minute];
    case '倒计时': return ['00', '10'];
    case '年份': return [year];
    case '账期（月度）': return [year, month];
    case '纪念日（月/日）': return [month, day];
    case '开会时间': return [year, month, day, hour, minute];
    default: return [year, month, day];
  }
}

function formatPicker(mode: PickerMode, parts: readonly string[]) {
  switch (mode) {
    case '开会时间': return `${parts.slice(0, 3).join('-')} ${parts.slice(3).join(':')}`;
    case '出生日':
    case '生日（YMD）':
    case '账期（月度）':
    case '纪念日（月/日）': return parts.join('-');
    case '提醒时间':
    case '提醒（时:分）':
    case '倒计时': return parts.join(':');
    default: return parts.join(' / ');
  }
}

export function PickerDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [mode, setMode] = useState<PickerMode | null>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const [applied, setApplied] = useState<Partial<Record<PickerMode, string[]>>>({});
  const [now] = useState(() => new Date());
  const options = mode ? choices(mode, selection, now) : [];

  function update(column: number, value: string) {
    if (!mode) return;
    const next = [...selection];
    next[column] = value;
    for (let index = column + 1; index < next.length; index += 1) {
      const list = choices(mode, next, now)[index] ?? [];
      const old = next[index];
      if (mode === '选择地区' || old === undefined || !list.includes(old)) next[index] = list[0] ?? '';
    }
    setSelection(next);
  }

  return (
    <DemoPage colors={colors}>
      {pickerModes.map(item => {
        const value = applied[item];
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={value ? `${tr(item)} ${formatPicker(item, value.map(tr))}` : tr(item)}
            onPress={() => { setSelection(value ?? defaultPicker(item, now)); setMode(item); }}
            style={[styles.spaced, styles.button, { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surface }]}
          >
            <Label colors={colors}>{tr(item)}</Label>
            <Label colors={colors} muted>{value ? formatPicker(item, value.map(tr)) : '›'}</Label>
          </Pressable>
        );
      })}
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        transparent animationType="slide" visible={mode !== null} onRequestClose={() => setMode(null)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay ?? '#0008' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setMode(null)} accessibilityRole="button" accessibilityLabel={tr('关闭选择器')} />
          <View accessibilityViewIsModal style={{ paddingTop: 8, paddingBottom: 24, backgroundColor: colors.background, borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
            <View style={[styles.spaced, { paddingHorizontal: 12 }]}>
              <Action colors={colors} title={tr('取消')} secondary onPress={() => setMode(null)} />
              <Label colors={colors} heading>{mode && tr(mode)}</Label>
              <Action colors={colors} title={tr('完成')} secondary onPress={() => {
                if (mode) setApplied(previous => ({ ...previous, [mode]: [...selection] }));
                setMode(null);
              }} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: options.length > 3 ? 'wrap' : 'nowrap' }}>
              {options.map((column, index) => (
                <Picker
                  key={index}
                  selectedValue={selection[index]}
                  accessibilityLabel={`${tr('列')} ${index + 1}`}
                  onValueChange={item => update(index, item)}
                  style={{ flexGrow: 1, flexBasis: options.length > 3 ? '32%' : 0, color: colors.text, backgroundColor: colors.background }}
                  itemStyle={{ color: colors.text, fontSize: options.length > 3 ? 17 : 19 }}
                  dropdownIconColor={colors.text}
                >
                  {column.map(item => (
                    <Picker.Item key={item} label={tr(item)} value={item} color={colors.text}
                      style={{ backgroundColor: colors.background }} />
                  ))}
                </Picker>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </DemoPage>
  );
}

export function TextFieldDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  return (
    <DemoPage colors={colors}>
      <Field colors={colors} accessibilityLabel={tr('邮箱')} placeholder={tr('请输入邮箱（去空格 / 最长 8）')} keyboardType="email-address" value={mail} autoCapitalize="none" onChangeText={next => setMail(next.replace(/\s/g, '').slice(0, 8))} />
      <View style={[styles.spaced, { gap: 6 }]}>
        <Field colors={colors} accessibilityLabel={tr('密码')} placeholder={tr('请输入密码（最长 5）')} secureTextEntry={!visible} value={password} autoCapitalize="none" maxLength={5} onChangeText={setPassword} style={{ flex: 1 }} />
        <Action colors={colors} secondary title={visible ? tr('隐藏密码') : tr('显示密码')} onPress={() => setVisible(previous => !previous)} />
      </View>
    </DemoPage>
  );
}

export function TextViewDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [draft, setPlain] = useState<string>();
  const plain = draft ?? tr('哈哈哈哈');
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [shared, setShared] = useState('');
  const [deletionDraft, setEdit] = useState<string>();
  const edit = deletionDraft ?? tr('删除我试试看 👇');
  const [pressedDelete, setPressedDelete] = useState(false);
  const multiline = { minHeight: 76, paddingTop: 10, textAlignVertical: 'top' as const };

  function updateAmount(next: string) {
    const [whole = '', fractional] = next.replace(/[^\d.]/g, '').split('.');
    setAmount(whole.slice(0, 8) + (fractional === undefined ? '' : '.' + fractional.slice(0, 2)));
  }

  function updatePhone(next: string) {
    const number = next.replace(/\D/g, '').slice(0, 11);
    setPhone([number.slice(0, 3), number.slice(3, 7), number.slice(7)].filter(Boolean).join(' '));
  }

  return (
    <DemoPage colors={colors}>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('1️⃣ 输入监听（byOnInput）')}</Label>
        <Field colors={colors} accessibilityLabel={tr('监听输入')} value={plain} onChangeText={setPlain} multiline style={multiline} />
        <Label colors={colors} muted>{tr('当前文本：')}{plain}</Label>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('2️⃣ 金额输入')}</Label>
        <Field colors={colors} accessibilityLabel={tr('金额')} keyboardType="decimal-pad" placeholder={tr('请输入金额')} value={amount} onChangeText={updateAmount} />
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('3️⃣ 手机号输入（3-4-4 分组）')}</Label>
        <Field colors={colors} accessibilityLabel={tr('手机号')} keyboardType="phone-pad" placeholder={tr('请输入 11 位手机号')} value={phone} onChangeText={updatePhone} />
        {!!phone && <Label colors={colors} muted>{phone.replace(/\D/g, '').length === 11 ? tr('已输入 11 位') : tr('请输入 11 位手机号')}</Label>}
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('4️⃣ 富文本 + 链接样式')}</Label>
        <Text accessibilityRole="link" style={{ color: colors.accent, fontSize: 17 }} onPress={() => { void Linking.openURL('https://www.apple.com').catch(() => Alert.alert(tr('无法打开链接'))); }}>{tr('Apple 官网')}</Text>
        <Text accessibilityRole="link" style={{ color: colors.danger, fontSize: 17 }} onPress={() => { void Linking.openURL('tel:4001234567').catch(() => Alert.alert(tr('无法拨打号码'))); }}>{tr('客服电话：400-123-4567')}</Text>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('6️⃣ 双向绑定示例：A ⇄ B ⇄ Value')}</Label>
        <Field colors={colors} accessibilityLabel={tr('输入 A')} placeholder="A" value={shared} onChangeText={setShared} />
        <Field colors={colors} accessibilityLabel={tr('输入 B')} placeholder="B" value={shared} onChangeText={setShared} />
        <Label colors={colors} muted>{tr('值：')}{shared}</Label>
      </Card>
      <Card colors={colors}>
        <Label colors={colors} heading>{tr('7️⃣ 删除键监听')}</Label>
        <Field colors={colors} accessibilityLabel={tr('删除键监听')} value={edit} onChangeText={setEdit} onKeyPress={event => setPressedDelete(event.nativeEvent.key === 'Backspace')} />
        {pressedDelete && <Label colors={colors} muted live>{tr('点击了删除键')}</Label>}
      </Card>
    </DemoPage>
  );
}

const scopes = ['账号 A', '账号 B', '仅内存'] as const;
type SearchScope = (typeof scopes)[number];
const scopeKey = 'jobs.rn.searcher.';
const samples = [
  { title: 'Java', description: 'Java 是运行在 Java 虚拟机上的编程语言。' },
  { title: 'Python', description: 'Python 是常用于脚本、自动化和数据处理的编程语言。' },
  { title: 'Objective-C', description: 'Objective-C 是支持消息发送和运行时机制的编程语言。' },
  { title: 'Swift', description: 'Swift 是 Apple 平台应用开发使用的编程语言。' },
  { title: 'iOS', description: 'iOS 是 iPhone 使用的操作系统。' },
  { title: 'UIKit', description: 'UIKit 提供窗口、视图、控件和页面导航等原生界面能力。' },
  { title: 'SnapKit', description: 'SnapKit 是基于 Auto Layout 的 Swift 布局库。' },
  { title: 'JobsSwiftSearcher', description: 'JobsSwiftSearcher 统一管理输入、推荐词、搜索历史和结果区域。' },
];

function highlighted(text: string, keyword: string, colors: ColorsProps['colors']) {
  if (!keyword) return text;
  const source = text.toLowerCase();
  const parts: (string | ReactElement)[] = [];
  const style = colors.highlight && colors.highlightText
    ? { backgroundColor: colors.highlight, color: colors.highlightText }
    : { backgroundColor: colors.accent, color: colors.accentText };
  let offset = 0;
  let index = source.indexOf(keyword);
  while (index !== -1) {
    parts.push(text.slice(offset, index));
    const end = index + keyword.length;
    parts.push(<Text key={index} style={style}>{text.slice(index, end)}</Text>);
    offset = end;
    index = source.indexOf(keyword, end);
  }
  parts.push(text.slice(offset));
  return parts;
}

export function SearcherDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('账号 A');
  const [history, setHistory] = useState<Record<SearchScope, string[]>>({ '账号 A': [], '账号 B': [], 仅内存: [] });
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const keyword = query.trim().toLowerCase();
  const results = samples.filter(item => (item.title + ' ' + item.description + ' ' + tr(item.description)).toLowerCase().includes(keyword));
  const entries = history[scope];

  useEffect(() => {
    let active = true;
    Promise.all(scopes.slice(0, 2).map(async account => {
      const raw = await AsyncStorage.getItem(scopeKey + account);
      const entries: unknown = raw ? JSON.parse(raw) : [];
      return [account, Array.isArray(entries) ? entries.filter((entry): entry is string => typeof entry === 'string') : []] as const;
    })).then(records => {
      if (active) setHistory(previous => ({ ...previous, ...Object.fromEntries(records) }));
    }).catch(() => {
      if (active) setError(tr('无法读取本地历史'));
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  function save(next: string[]) {
    if (!ready) return;
    setHistory(previous => ({ ...previous, [scope]: next }));
    if (scope !== '仅内存') {
      void AsyncStorage.setItem(scopeKey + scope, JSON.stringify(next)).catch(() => setError(tr('无法保存本地历史')));
    }
  }

  function submit(value = query) {
    const normalized = value.trim();
    if (normalized) save([normalized, ...entries.filter(item => item !== normalized)].slice(0, 8));
    Keyboard.dismiss();
  }

  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} t={tr} options={scopes} value={scope} onChange={next => { setScope(next); setQuery(''); }} />
      <Label colors={colors} muted>{scope === '仅内存' ? tr('临时搜索仅保留在当前页面内，不写入本地存储。') : tr('历史记录按账号独立保存。')}</Label>
      <View style={styles.spaced}>
        <Field colors={colors} placeholder={tr('输入关键词')} accessibilityLabel={tr('输入关键词')} returnKeyType="search" value={query} onChangeText={setQuery} onSubmitEditing={() => submit()} style={{ flex: 1 }} />
        {query.length > 0 && <Action colors={colors} title={tr('清除')} secondary onPress={() => setQuery('')} />}
      </View>
      {!keyword && entries.length > 0 && (
        <Card colors={colors}>
          <View style={styles.spaced}>
            <Label colors={colors} heading>{tr('搜索历史')}</Label>
            <Action colors={colors} title={tr('清空')} secondary onPress={() => save([])} />
          </View>
          {entries.map(item => (
            <View key={item} style={styles.spaced}>
              <Action colors={colors} title={item} secondary onPress={() => { setQuery(item); submit(item); }} />
              <Pressable accessibilityRole="button" accessibilityLabel={tr('删除') + ' ' + item} onPress={() => save(entries.filter(value => value !== item))} style={styles.button}>
                <Text style={{ color: colors.danger }}>{tr('🗑 删除')}</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      )}
      {keyword && results.map(item => (
        <Pressable
          accessibilityRole="button"
          key={item.title}
          onPress={() => { submit(); Alert.alert(item.title, tr(item.description), [{ text: tr('确定') }]); }}
        >
          <Card colors={colors}>
            <Label colors={colors} heading>{highlighted(item.title, keyword, colors)}</Label>
            <Label colors={colors} muted>{highlighted(tr(item.description), keyword, colors)}</Label>
          </Card>
        </Pressable>
      ))}
      {!keyword && entries.length === 0 && (
        <Card colors={colors}>
          <Label colors={colors} heading>{tr('推荐搜索')}</Label>
          <View style={styles.row}>
            {samples.slice(0, 5).map(item => <Action key={item.title} colors={colors} title={item.title} secondary onPress={() => setQuery(item.title)} />)}
          </View>
        </Card>
      )}
      {keyword && results.length === 0 && <Label colors={colors} muted center>{tr('未找到匹配结果')}</Label>}
      {!!error && <Label colors={colors} muted live>{error}</Label>}
    </DemoPage>
  );
}

export function NumberStepperDemo({ colors, locale }: ColorsProps) {
  const tr = componentText(locale);
  return (
    <DemoPage colors={colors}>
      <BoundStepper colors={colors} name={tr('不设置边界')} initial={0} />
      <BoundStepper colors={colors} name={tr('仅设置下限')} initial={0} min={0} />
      <BoundStepper colors={colors} name={tr('仅设置上限')} initial={0} max={10} />
      <BoundStepper colors={colors} name={tr('同时设置上下限')} initial={5} min={0} max={10} />
    </DemoPage>
  );
}

function BoundStepper({ colors, name, initial, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER }: ColorsProps & { name: string; initial: number; min?: number; max?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <Card colors={colors}>
      <Step colors={colors} label={name} value={value} change={setValue} minimum={min} maximum={max} />
    </Card>
  );
}
