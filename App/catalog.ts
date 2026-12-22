import { catalog, type CatalogEntry } from '@jobs-rn/catalog';
import type { ComponentProps } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

export const groups = catalog;
export const entries = new Map<string, CatalogEntry>();

function indexCatalog(items: readonly CatalogEntry[]) {
  for (const item of items) {
    entries.set(item.id, item);
    if (item.children) indexCatalog(item.children);
  }
}
indexCatalog(groups);

export function splitTitle(title: string) {
  return title.replace(/^[\p{Extended_Pictographic}\p{Emoji_Component}\s]+(?=\s)/u, '').trim();
}

export function orderedGroups(order: readonly string[]) {
  const index = new Map(order.map((id, position) => [id, position]));
  return [...groups].sort((a, b) => (index.get(a.id) ?? groups.length) - (index.get(b.id) ?? groups.length));
}

type IconName = ComponentProps<typeof Ionicons>['name'];
export function routeIcon(item: CatalogEntry): IconName {
  const name = item.title + ' ' + item.icon;
  if (item.id === 'JobsRemoteKitsDemo') return 'desktop-outline';
  if (/WebSocket|通信|连接|Wi-Fi|网络|HTTP/i.test(name)) return 'wifi-outline';
  if (/Excel|数据|SQLite|Realm|WCDB|ObjectBox/i.test(name)) return 'layers-outline';
  if (/时间|计时|Countdown|Clock/i.test(name)) return 'time-outline';
  if (/相册|图片|图像|Image|Mosaic/i.test(name)) return 'images-outline';
  if (/搜索|Search/i.test(name)) return 'search-outline';
  if (/文字|文本|字符串|Label|Text/i.test(name)) return 'text-outline';
  if (/解锁|安全|Sandbox/i.test(name)) return 'shield-checkmark-outline';
  if (/微应用|App|PWA/i.test(name)) return 'phone-portrait-outline';
  if (/视频|播放|音频|播放/i.test(name)) return 'play-circle-outline';
  if (/菜单|下拉|弹框/i.test(name)) return 'list-outline';
  if (/位置|地图/i.test(name)) return 'location-outline';
  return 'apps-outline';
}
