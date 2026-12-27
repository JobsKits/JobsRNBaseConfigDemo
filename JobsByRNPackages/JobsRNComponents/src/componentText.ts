import translations from './translations.json';

const messages: Readonly<Record<string, Readonly<Record<string, string>>>> = translations;

// 仅翻译演示内置文案。选项值、状态、用户输入和外部工作簿始终用原值。
export function componentText(locale = 'zh-Hans') {
  const words = messages[locale];
  return (key: string) => words && Object.hasOwn(words, key) ? words[key] ?? key : key;
}
