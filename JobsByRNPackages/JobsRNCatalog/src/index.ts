import localizations from './catalog-localizations.json';

export { catalog } from './catalog';
export type { CatalogEntry } from './types';

const textByLanguage: Readonly<Record<string, Readonly<Record<string, string>>>> = localizations;

export function translateCatalogText(text: string, languageTag: string): string {
  const parts = languageTag.toLowerCase().split(/[-_]/);
  const baseLanguage = parts[0] === 'fil' ? 'tl' : parts[0] ?? '';
  const traditionalChinese = !parts.includes('hans') && parts.some(
    part => part === 'hant' || part === 'tw' || part === 'hk' || part === 'mo',
  );
  const language = baseLanguage === 'zh' ? (traditionalChinese ? 'zh-Hant' : 'zh-Hans') : baseLanguage;
  const translations = textByLanguage[language] ?? {};
  return Object.hasOwn(translations, text) ? translations[text] ?? text : text;
}
