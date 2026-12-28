// 官网外层目录也使用这段纯函数，保持与手机搜索相同的命中顺序和范围。
type Fields = {
  id: string;
  title: string;
  subtitle?: string;
  group?: string;
  section?: string;
  swiftType?: string;
  keywords?: readonly string[];
};

// 去掉装饰图案，保留标题里的序号和标点，避免同一标题混入系统表情字体。
export function splitTitle(title: string) {
  return title.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, '').trim();
}

export function filterCatalog<T>(query: string, rows: T[], fields: (row: T) => Fields): T[] {
  const key = (value = '') => value.normalize('NFKC').toLowerCase();
  const term = key(query.trim());
  if (!term) return [];
  const matches: T[] = [];
  const partialGroups: T[] = [];

  for (const row of rows) {
    const { title, subtitle, group, section, id, swiftType, keywords } = fields(row);
    const visible = key(title).includes(term) || key(subtitle).includes(term);
    // 完整标识可直达路由，公共类名前缀不能命中整批页面。
    const exact = key(id) === term || key(swiftType) === term || keywords?.some(word => key(word) === term);
    if (visible || exact || key(group) === term || key(section) === term) {
      matches.push(row);
    } else if (key(group).includes(term) || key(section).includes(term)) {
      partialGroups.push(row);
    }
  }
  return matches.length ? matches : partialGroups;
}
