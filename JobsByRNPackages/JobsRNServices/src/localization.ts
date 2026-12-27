import { useEnvironment } from '@jobs-rn/shell';
import translations from './localizations.json';

const strings: Readonly<Record<string, Readonly<Record<string, string>>>> = translations;

export type ServiceText = (key: string, ...values: (string | number | bigint)[]) => string;

// 权限弹窗返回时语言可能已改变，页面只保存词条和参数。
export type ServiceFeedback = string | [key: string, detail: string | number];

export function feedbackText(t: ServiceText, feedback: ServiceFeedback): string {
  if (typeof feedback === 'string') return t(feedback);
  const [key, detail] = feedback;
  return t(key, typeof detail === 'string' ? t(detail) : detail);
}

export function useServiceText(): ServiceText {
  const { locale, t } = useEnvironment();
  const table = strings[locale];
  return (key, ...values) => {
    if (!values.length && key.startsWith('归档缺少 ')) {
      values = [key.slice('归档缺少 '.length)];
      key = '归档缺少 %@';
    }
    const translated = table && Object.hasOwn(table, key) ? table[key] : t(key);
    const text = typeof translated === 'string' ? translated : key;
    // 用户输入、响应正文和原生诊断仅作参数，不作为词条继续解析。
    if (!values.length) return text;
    let index = 0;
    return text.replace(/%@/g, () => String(values[index++] ?? ''));
  };
}
