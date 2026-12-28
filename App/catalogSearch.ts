import { translateCatalogText, type CatalogEntry } from '@jobs-rn/catalog';
import { filterCatalog } from './catalogFilter';
import { homeCatalog, splitTitle } from './catalog';

type Row = {
  item: CatalogEntry;
  title: string;
  subtitle?: string;
  section?: string;
  nested: boolean;
};

type ResultGroup = {
  id: string;
  number: number;
  title: string;
  rows: Row[];
};

export function searchCatalog(
  query: string, locale: string, order: readonly string[], pinnedIDs: readonly string[], pinnedTitle: string,
): ResultGroup[] {
  if (!query.trim()) return [];

  const translate = (title: string) => splitTitle(translateCatalogText(title, locale));
  const { shownGroups, pinned } = homeCatalog(order, pinnedIDs);
  const groups = shownGroups.map(group => ({ ...group, title: translate(group.title) }));
  if (pinned.length) groups.unshift({ id: 'pinned', title: pinnedTitle, children: pinned });

  const sections: ResultGroup[] = groups.map(({ id, title }, index) => ({
    id, title, number: index + 1, rows: [],
  }));
  const candidates: (Row & { group: ResultGroup })[] = [];
  function collect(item: CatalogEntry, group: ResultGroup, nested: boolean) {
    const section = !nested && item.section ? translate(item.section) : undefined;
    const subtitle = nested && item.subtitle && item.subtitle !== item.swiftType
      ? translateCatalogText(item.subtitle, locale) : undefined;
    candidates.push({ group, item, title: translate(item.title), section, subtitle, nested });
    item.children?.forEach(child => collect(child, group, true));
  }
  sections.forEach((group, index) => {
    groups[index]?.children.forEach(item => collect(item, group, false));
  });
  const results = filterCatalog(query, candidates, row => ({
    title: row.title, subtitle: row.subtitle, section: row.section,
    group: row.nested ? undefined : row.group.title,
    id: row.item.id, swiftType: row.item.swiftType, keywords: row.item.keywords,
  }));
  for (const { group, ...row } of results) group.rows.push(row);
  return sections.filter(group => group.rows.length);
}
