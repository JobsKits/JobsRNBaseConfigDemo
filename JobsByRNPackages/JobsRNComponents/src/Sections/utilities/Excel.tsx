import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { read, utils } from 'xlsx';
import { Action, Card, DemoPage, Label, Segmented, styles, type ColorsProps } from '../../Controls';

type TextBehavior = 'scale' | 'singleLine' | 'twoLines' | 'scroll';
type TableCell = { text: string; behavior?: TextBehavior };
type Sheet = {
  title: string;
  columns: readonly { title: string; width: number }[];
  rows: readonly (readonly (string | TableCell)[])[];
  fixedColumns: number;
  fixedRows: number;
};

const monthlySales: Sheet = {
  title: '季度销售数据｜冻结首行和首列，可横向和纵向拖动',
  columns: ['城市', '一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月'].map(title => ({ title, width: title === '城市' ? 104 : 112 })),
  rows: [
    ['深圳', '128', '146', '158', '171', '189', '203', '218', '236'],
    ['上海', '116', '134', '149', '163', '177', '195', '210', '229'],
    ['北京', '109', '121', '138', '152', '168', '181', '199', '214'],
    ['成都', '93', '105', '117', '126', '142', '156', '173', '188'],
  ],
  fixedColumns: 1,
  fixedRows: 1,
};

const serviceHealth: Sheet = {
  title: 'Office 式冻结｜冻结第 1 列时，第 0、1 列一起固定',
  columns: ['域', '服务', '可用率', 'P50', 'P95', 'P99', 'QPS', '错误率', '负责人'].map(title => ({ title, width: title === '服务' ? 132 : 104 })),
  rows: [
    ['用户', '用户中心', '99.99%', '32ms', '88ms', '142ms', '860', '0.02%', 'Jobs'],
    ['交易', '订单中心', '99.95%', '45ms', '121ms', '206ms', '620', '0.08%', 'Jobs'],
    ['交易', '支付网关', '99.98%', '51ms', '136ms', '248ms', '540', '0.03%', 'Jobs'],
  ],
  fixedColumns: 2,
  fixedRows: 0,
};

const textBehaviors: Sheet = {
  title: '四种固定格展示｜缩放、单行省略、多行省略、滚动',
  columns: [{ title: '模式', width: 108 }, { title: '固定宽度内容区', width: 176 }],
  rows: [
    ['缩小字体', { text: '内容很长时自动缩小字号直到尽量完整显示', behavior: 'scale' }],
    ['单行省略', { text: '不缩小字号，保持一行，超出后在尾部显示省略号', behavior: 'singleLine' }],
    ['多行省略', { text: '不缩小字号，允许两行显示；两行仍放不下时，最后一行尾部使用省略号', behavior: 'twoLines' }],
    ['滚动展示', { text: '横向拖动可以查看这一段超长文字的完整内容，滚动范围随文字宽度计算。', behavior: 'scroll' }],
  ],
  fixedColumns: 1,
  fixedRows: 0,
};

const rowHeight = 44;

export function FrozenTable({ colors, sheet }: ColorsProps & { sheet: Sheet }) {
  const headerScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const headerTitles = sheet.columns.map(column => column.title);
  const startRows = [headerTitles, ...sheet.rows.slice(0, sheet.fixedRows)];
  const bodyRows = sheet.rows.slice(sheet.fixedRows);
  const fixed = sheet.columns.slice(0, sheet.fixedColumns);
  const remaining = sheet.columns.slice(sheet.fixedColumns);

  function renderRows(rows: Sheet['rows'], columnOffset: number, columns: Sheet['columns'], frozen: boolean, hasHeader: boolean) {
    return rows.map((values, row) => (
      <View key={row} style={{ flexDirection: 'row' }}>
        {columns.map((column, index) => {
          const value = values[columnOffset + index] ?? '';
          const { text, behavior } = typeof value === 'string' ? { text: value, behavior: 'singleLine' } : value;
          const header = hasHeader && row === 0;
          const font = { color: colors.text, fontSize: 14, fontWeight: header ? '700' as const : '400' as const };
          return (
            <View
              key={column.title + index}
              style={[
                tableStyle.cell,
                { width: column.width, borderColor: colors.border, backgroundColor: header || frozen ? colors.surface : colors.background },
              ]}
            >
              {behavior === 'scroll' ? (
                <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}>
                  <Text style={font}>{text}</Text>
                </ScrollView>
              ) : (
                <Text
                  adjustsFontSizeToFit={behavior === 'scale'}
                  minimumFontScale={0.55}
                  numberOfLines={behavior === 'twoLines' ? 2 : 1}
                  ellipsizeMode="tail"
                  style={font}
                >
                  {text}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    ));
  }

  return (
    <View style={{ gap: 8 }}>
      <Label colors={colors} heading>{sheet.title}</Label>
      <View style={[tableStyle.table, { borderColor: colors.border, backgroundColor: colors.background }]}>
        <View style={tableStyle.band}>
          <View>{renderRows(startRows, 0, fixed, true, true)}</View>
          <ScrollView ref={headerScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
            <View>{renderRows(startRows, sheet.fixedColumns, remaining, true, true)}</View>
          </ScrollView>
        </View>
        <ScrollView nestedScrollEnabled style={{ maxHeight: Math.min(4, bodyRows.length > 2 ? bodyRows.length - 0.5 : bodyRows.length) * rowHeight }}>
          <View style={tableStyle.band}>
            <View>{renderRows(bodyRows, 0, fixed, true, false)}</View>
            <ScrollView
              horizontal
              nestedScrollEnabled
              onScroll={event => headerScroll.current?.scrollTo({ x: event.nativeEvent.contentOffset.x, animated: false })}
              scrollEventThrottle={16}
            >
              <View>{renderRows(bodyRows, sheet.fixedColumns, remaining, false, false)}</View>
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

export function ExcelDemo({ colors }: ColorsProps) {
  return (
    <DemoPage colors={colors}>
      <FrozenTable colors={colors} sheet={monthlySales} />
      <FrozenTable colors={colors} sheet={serviceHealth} />
      <FrozenTable colors={colors} sheet={textBehaviors} />
    </DemoPage>
  );
}

type WorkbookSheet = { name: string; rows: string[][]; truncated: boolean };
const maxWorkbookBytes = 10 * 1024 * 1024;
const maxSheetRows = 150;
const maxSheetColumns = 24;

function parseWorkbook(bytes: Uint8Array): WorkbookSheet[] {
  const workbook = read(bytes, { type: 'array', dense: true, sheetRows: maxSheetRows });
  return workbook.SheetNames.map(name => {
    const sheet = workbook.Sheets[name];
    const reference = sheet?.['!ref'];
    if (!sheet || !reference) return { name, rows: [], truncated: false };
    const range = utils.decode_range(reference);
    const original = utils.decode_range(sheet['!fullref'] ?? reference);
    const lastRow = Math.min(range.e.r, range.s.r + maxSheetRows - 1);
    const lastColumn = Math.min(range.e.c, range.s.c + maxSheetColumns - 1);
    const rows = utils.sheet_to_json<string[]>(sheet, {
      header: 1,
      raw: false,
      blankrows: false,
      defval: '',
      range: { s: range.s, e: { r: lastRow, c: lastColumn } },
    });
    return { name, rows, truncated: original.e.r > lastRow || original.e.c > lastColumn };
  });
}

function sampleSheet(): WorkbookSheet {
  const now = Date.now();
  return {
    name: '本地示例',
    truncated: false,
    rows: [
      ['编号', '姓名', '得分', '更新时间', '标签'],
      ['1', 'Jobs', '100', new Date(now).toLocaleString(), '🟩📊'],
      ['2', 'Alice', '97.5', new Date(now - 3600_000).toLocaleString(), '📈'],
      ['3', 'Bob', 'true', new Date(now - 86_400_000).toLocaleString(), '🧮'],
    ],
  };
}

export function WorkbookDemo({ colors }: ColorsProps) {
  const [imported, setImported] = useState<WorkbookSheet[]>([]);
  const [local, setLocal] = useState<WorkbookSheet | null>(null);
  const [selection, setSelection] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const sheets = new Map(imported.map(sheet => [sheet.name, sheet]));
  if (local) sheets.set(local.name + ' · 本机', local);
  const options = [...sheets.keys()];
  const sheet = sheets.get(selection);

  function loadSample() {
    const next = sampleSheet();
    setLocal(next);
    setSelection(next.name + ' · 本机');
    setError('');
  }

  async function open() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      const result = await getDocumentAsync({ type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.name.toLowerCase().endsWith('.xlsx')) throw new Error('请选择 .xlsx 文件。');
      const file = new File(asset.uri);
      if ((asset.size ?? file.size) > maxWorkbookBytes) throw new Error('请选择小于 10 MB 的工作簿。');
      const content = await file.bytes();
      const next = parseWorkbook(content);
      const first = next[0];
      if (!first) throw new Error('文件中没有工作表。');
      setImported(next);
      setSelection(first.name);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : '无法读取 XLSX 文件');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <DemoPage colors={colors}>
      <View style={styles.row}>
        <Action colors={colors} title="打开 .xlsx" onPress={() => { void open(); }} disabled={loading} />
        <Action colors={colors} title="加载本地" secondary onPress={loadSample} disabled={loading} />
      </View>
      {loading && <ActivityIndicator color={colors.accent} />}
      {!!error && <Label colors={colors} muted live>{error}</Label>}
      {options.length > 1 && <Segmented colors={colors} options={options} value={selection} onChange={setSelection} />}
      {sheet?.rows.length ? (
        <WorkbookRows colors={colors} sheet={sheet} />
      ) : (
        <Card colors={colors}>
          <Label colors={colors} heading center>暂无数据</Label>
          <Action colors={colors} title="点我填充示例数据" secondary onPress={loadSample} disabled={loading} />
        </Card>
      )}
    </DemoPage>
  );
}

function WorkbookRows({ colors, sheet }: ColorsProps & { sheet: WorkbookSheet }) {
  const first = sheet.rows[0] ?? [];
  const span = sheet.rows.reduce((width, row) => Math.max(width, row.length), first.length);
  const columns = Array.from({ length: span }, (_, index) => ({ title: first[index] || utils.encode_col(index), width: 112 }));
  const table: Sheet = { title: sheet.name, columns, rows: sheet.rows.slice(1), fixedColumns: 0, fixedRows: 0 };
  return (
    <>
      {sheet.truncated && <Label colors={colors} muted>预览前 {maxSheetRows} 行、{maxSheetColumns} 列。</Label>}
      <FrozenTable colors={colors} sheet={table} />
    </>
  );
}

const tableStyle = StyleSheet.create({
  table: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, overflow: 'hidden' },
  band: { flexDirection: 'row' },
  cell: { height: rowHeight, paddingHorizontal: 8, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth },
});
