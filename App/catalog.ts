import { catalog, type CatalogEntry } from '@jobs-rn/catalog';
import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

export const groups = catalog;
export const entries = new Map<string, CatalogEntry>();

function indexCatalog(items: readonly CatalogEntry[]) {
  for (const item of items) {
    entries.set(item.id, item);
    if (item.children) indexCatalog(item.children);
  }
}
indexCatalog(groups);

export { splitTitle } from './catalogFilter';

export function orderedGroups(order: readonly string[]) {
  const index = new Map(order.map((id, position) => [id, position]));
  return [...groups].sort((a, b) => (index.get(a.id) ?? groups.length) - (index.get(b.id) ?? groups.length));
}

export function homeCatalog(order: readonly string[], pinnedIDs: readonly string[]) {
  const pinned = [...new Set(pinnedIDs)].map(id => entries.get(id)).filter(item => item !== undefined);
  const shownGroups = orderedGroups(order).map(group => ({
    ...group, children: group.children?.filter(item => !pinnedIDs.includes(item.id)) ?? [],
  }));
  return { pinned, shownGroups };
}

type IconName = ComponentProps<typeof Ionicons>['name'];

// Swift 目录里的符号名只充当稳定的资源键。所有宿主均从随包字体取图。
const catalogSymbols: Readonly<Record<string, IconName>> = {
  iphone: 'phone-portrait-outline',
  'person.2': 'people-outline',
  'square.grid.2x2': 'grid-outline',
  'lock.shield': 'shield-checkmark-outline',
  safari: 'compass-outline',
  'rectangle.on.rectangle': 'desktop-outline',
  'cylinder.fill': 'server',
  cylinder: 'server-outline',
  'cylinder.split.1x2': 'layers-outline',
  externaldrive: 'hardware-chip-outline',
  shippingbox: 'cube-outline',
  'square.grid.3x3': 'apps-outline',
  'rectangle.stack': 'albums-outline',
  'arrow.up.right.square': 'open-outline',
  'doc.text.viewfinder': 'scan-outline',
  arkit: 'cube-outline',
  'text.magnifyingglass': 'reader-outline',
  shield: 'shield-outline',
  'mic.fill': 'mic',
  waveform: 'volume-high-outline',
  'antenna.radiowaves.left.and.right': 'bluetooth-outline',
  gyroscope: 'compass-outline',
  'macwindow.on.rectangle': 'browsers-outline',
  'app.badge.checkmark': 'checkmark-circle-outline',
  'camera.viewfinder': 'scan-circle-outline',
  'eye.slash': 'eye-off-outline',
  'rectangle.2.swap': 'phone-landscape-outline',
  'doc.on.doc.fill': 'copy',
  'widget.small': 'grid-outline',
  tortoise: 'construct-outline',
  checklist: 'checkbox-outline',
  timer: 'timer-outline',
  stopwatch: 'stopwatch-outline',
  'list.number': 'list-outline',
  'clock.arrow.circlepath': 'sync-outline',
  capsule: 'ellipse-outline',
  'text.line.first.and.arrowtriangle.forward': 'play-forward-outline',
  'person.crop.circle': 'person-circle-outline',
  hourglass: 'hourglass-outline',
  clock: 'time-outline',
  'circle.grid.cross': 'disc-outline',
  'envelope.open': 'mail-open-outline',
  flame: 'flame-outline',
  gauge: 'speedometer-outline',
  'chart.bar': 'bar-chart-outline',
  'textformat.123': 'calculator-outline',
  'text.line.last.and.arrowtriangle.forward': 'play-forward-outline',
  'character.textbox': 'text-outline',
  'hand.tap.fill': 'finger-print-outline',
  'list.bullet.indent': 'list-outline',
  'rotate.right': 'refresh-outline',
  'square.text.square.fill': 'text',
  'arrowtriangle.down.circle': 'caret-down-circle-outline',
  photo: 'image-outline',
  'slider.horizontal.3': 'options-outline',
  'photo.on.rectangle': 'images-outline',
  'photo.stack': 'images',
  'square.3.layers.3d': 'layers-outline',
  calendar: 'calendar-outline',
  tablecells: 'grid-outline',
  'doc.richtext': 'document-text-outline',
  link: 'link-outline',
  sparkles: 'sparkles-outline',
  'rectangle.dashed': 'square-outline',
  'rectangle.portrait.and.arrow.forward': 'enter-outline',
  'bubble.left.and.bubble.right': 'chatbubbles-outline',
  network: 'wifi-outline',
  'server.rack': 'server-outline',
  globe: 'globe-outline',
  'arrow.left.arrow.right.circle.fill': 'swap-horizontal',
  drop: 'water-outline',
  cloud: 'cloud-outline',
  cube: 'cube-outline',
  'arrow.left.arrow.right': 'swap-horizontal-outline',
  'record.circle': 'radio-button-on-outline',
  'text.bubble': 'chatbox-ellipses-outline',
  'dot.radiowaves.left.and.right': 'radio-outline',
  'play.rectangle': 'videocam-outline',
  'play.square': 'play-circle-outline',
  'rectangle.compress.vertical': 'chevron-collapse-outline',
  creditcard: 'card-outline',
  viewfinder: 'scan-outline',
  'hand.thumbsup.fill': 'thumbs-up',
  'music.note': 'musical-note-outline',
  'globe.asia.australia': 'earth-outline',
  hexagon: 'shapes-outline',
  'arrow.up.and.down.square': 'swap-vertical-outline',
  'lock.open': 'lock-open-outline',
  'hand.draw': 'hand-left-outline',
  speedometer: 'speedometer-outline',
  circle: 'ellipse-outline',
  'capsule.fill': 'ellipse',
  paintbrush: 'brush-outline',
  textbox: 'text-outline',
  'text.cursor': 'create-outline',
  'pencil.tip.crop.circle': 'pencil-outline',
  'list.bullet.rectangle': 'list-circle-outline',
  'rectangle.roundedtop': 'tablet-landscape-outline',
  message: 'chatbubble-outline',
  magnifyingglass: 'search-outline',
  'hand.tap': 'finger-print-outline',
  'rectangle.grid.1x2': 'list-outline',
  'arrow.triangle.turn.up.right.diamond': 'navigate-outline',
  ladybug: 'bug-outline',
  bell: 'notifications-outline',
  'arrow.clockwise': 'reload-outline',
  keyboard: 'keypad-outline',
  camera: 'camera-outline',
  'lock.doc.fill': 'lock-closed',
  'die.face.5': 'dice-outline',
  flag: 'flag-outline',
  'calendar.badge.plus': 'calendar-number-outline',
  'tablecells.fill': 'grid',
  wrench: 'build-outline',
  gamecontroller: 'game-controller-outline',
  'plusminus.circle': 'add-circle-outline',
  'checkmark.shield': 'shield-checkmark-outline',
  'rectangle.bottomthird.inset.filled': 'browsers-outline',
  'text.bubble.fill': 'chatbox-ellipses',
  'exclamationmark.triangle': 'warning-outline',
  qrcode: 'qr-code-outline',
  'person.text.rectangle': 'id-card-outline',
  'circle.lefthalf.fill': 'contrast-outline',
  'arrow.up.and.down.and.arrow.left.and.right': 'move-outline',
  envelope: 'mail-outline',
  'square.and.pencil': 'create-outline',
  'rectangle.split.2x1': 'albums-outline',
  key: 'key-outline',
  'book.closed.fill': 'book',
  textformat: 'text-outline',
  'character.book.closed': 'book-outline',
  'archivebox.fill': 'archive',
  'arrow.right.square': 'arrow-forward-circle-outline',
  'sidebar.left': 'menu-outline',
  'shield.lefthalf.fill': 'shield-half-outline',
  'rectangle.portrait.and.arrow.right': 'exit-outline',
  'shippingbox.fill': 'cube',
  'doc.text': 'document-text-outline',
  snowflake: 'snow-outline',
  'list.bullet': 'list-outline',
  'checkmark.seal': 'checkmark-circle-outline',
  'arrow.up.right': 'arrow-up-outline',
  'arrow.up.doc': 'cloud-upload-outline',
  'arrow.triangle.branch': 'git-branch-outline',
  'arrow.down.doc': 'cloud-download-outline',
};

export function routeIcon(item: CatalogEntry): IconName {
  return catalogSymbols[item.icon ?? ''] ?? 'help-circle-outline';
}
