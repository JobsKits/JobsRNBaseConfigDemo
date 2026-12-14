const lightBase = {
  background: '#FFFFFF', surface: '#F2F2F7', text: '#151518', muted: '#5D6068', border: '#D5D6DB',
  accent: '#0069D9', accentText: '#FFFFFF', danger: '#B82432', success: '#126834',
  highlight: '#975600', highlightText: '#FFFFFF', overlay: '#00000070', raised: '#FFFFFF',
};

const darkBase = {
  background: '#101114', surface: '#191B20', text: '#F5F5F7', muted: '#B0B4BF', border: '#3C4049',
  accent: '#67ADFF', accentText: '#101114', danger: '#FF7C86', success: '#82D89A',
  highlight: '#535762', highlightText: '#FFFFFF', overlay: '#00000095', raised: '#24262D',
};

export type AppColors = typeof lightBase;

export const lightColors = {
  ...lightBase,
  catalogIcon: '#8E8E93',
  catalogGlyph: '#0096FF',
  chargedSegment: '#34C759',
  headerRule: '#3C3C432E',
  deviceRule: '#E5E7EB',
  menuTriggerBorder: '#3C3C4329',
  drawerHandle: '#CCCCCC',
  menuSurface: '#E8EFEB',
  menuBorder: '#3C3C4324',
  menuPressed: '#0000000C',
  drawerDate: '#8A8A8E',
  drawerIcon: '#009BFF',
  disclosure: '#C7C7CC',
  settingsBackground: '#F2F2F7',
  groupedCard: lightBase.background,
  settingsRule: '#3C3C431F',
  databaseAction: '#008DFF',
  databaseInputBorder: '#DDDDDD',
  databasePlaceholder: '#C7C7CC',
};

export const darkColors = {
  ...darkBase,
  catalogIcon: '#98989F',
  catalogGlyph: '#0A84FF',
  chargedSegment: '#30D158',
  headerRule: '#54545899',
  deviceRule: '#38383A',
  menuTriggerBorder: '#54545899',
  drawerHandle: '#3A3A3C',
  menuSurface: '#232C28',
  menuBorder: '#54545899',
  menuPressed: '#FFFFFF18',
  drawerDate: '#8E8E93',
  drawerIcon: '#0A84FF',
  disclosure: '#636366',
  settingsBackground: '#000000',
  groupedCard: '#1C1C1E',
  settingsRule: '#EBEBF526',
  databaseAction: '#0A84FF',
  databaseInputBorder: darkBase.border,
  databasePlaceholder: darkBase.muted,
};
