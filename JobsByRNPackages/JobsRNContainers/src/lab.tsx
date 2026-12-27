import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEnvironment } from '@jobs-rn/shell';
import localizations from './localizations.json';

const strings: Readonly<Record<string, Readonly<Record<string, string>>>> = localizations;

export function useLabText() {
  const { locale, t } = useEnvironment();
  return useCallback((key: string, ...values: (string | number)[]) => {
    let index = 0;
    const text = strings[locale]?.[key] ?? t(key);
    return text.replace(/%@|%d/g, () => String(values[index++] ?? ''));
  }, [locale, t]);
}

export type LabMessage = (t: ReturnType<typeof useLabText>) => string;

// 保留事件参数，渲染时再翻译。异步回调即使跨过语言切换也沿用当前语言。
export function useLabLog(initial: LabMessage) {
  const t = useLabText();
  const [entries, setEntries] = useState(() => [initial]);
  const record = useCallback((entry: LabMessage) => {
    setEntries(current => [entry, ...current].slice(0, 24));
  }, []);
  return { entries: entries.map(entry => entry(t)), record };
}

export function Lab({ summary, actions, stage, entries, feedback }: {
  summary: string;
  actions: ReactNode;
  stage: ReactNode;
  entries: readonly string[];
  feedback?: ReactNode;
}) {
  const { colors } = useEnvironment();
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
    >
      <Text style={[styles.summary, { color: colors.text }]}>{summary}</Text>
      {feedback}
      {actions}
      <View style={[styles.stage, { backgroundColor: colors.surface }]}>
        {stage}
      </View>
      <ScrollView
        nestedScrollEnabled
        style={[styles.log, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.logContent}
        testID="lab.status"
      >
        <Text
          accessibilityLiveRegion="polite"
          selectable
          style={[styles.logText, { color: colors.text }]}
        >
          {entries.join('\n\n')}
        </Text>
      </ScrollView>
    </ScrollView>
  );
}

export function LabAction({ title, onPress, testID, selected, disabled }: {
  title: string;
  onPress: () => void;
  testID: string;
  selected?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: selected ? colors.accent : pressed ? colors.border : colors.surface },
      ]}
    >
      <Text style={[styles.buttonText, { color: selected ? colors.accentText : disabled ? colors.muted : colors.text }]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function LabStageText({ children, compact }: { children: ReactNode; compact?: boolean }) {
  const { colors } = useEnvironment();
  return (
    <View style={[styles.stagePadding, compact && styles.compactStage]}>
      <Text style={[styles.summary, { color: colors.text }]} selectable>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  summary: { fontSize: 15, lineHeight: 22 },
  stage: { overflow: 'hidden', borderRadius: 12 },
  stagePadding: { padding: 14, minHeight: 160, justifyContent: 'center' },
  compactStage: { minHeight: 0, padding: 0 },
  button: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  log: { height: 180, flexGrow: 0, borderRadius: 12 },
  logContent: { paddingHorizontal: 10, paddingVertical: 12 },
  logText: { fontFamily: 'monospace', fontSize: 13, lineHeight: 19 },
});
