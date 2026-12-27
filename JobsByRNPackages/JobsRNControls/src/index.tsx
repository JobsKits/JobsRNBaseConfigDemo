import type { PropsWithChildren, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

export type DemoColors = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
  danger: string;
  success: string;
  highlight?: string;
  highlightText?: string;
  overlay?: string;
  keyboardAppearance?: TextInputProps['keyboardAppearance'];
};

export type ComponentRoute = {
  id: string;
  title: string;
  subtitle?: string;
  source?: string;
};

export type ColorsProps = { colors: DemoColors; locale?: string; t?: (value: string) => string };
export type ComponentDemoProps = ComponentRoute & ColorsProps;

export const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, gap: 14 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 10 },
  label: { fontSize: 16, lineHeight: 22 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  value: { textAlign: 'center', fontSize: 28, fontWeight: '600', fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  spaced: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  field: { minHeight: 44, paddingHorizontal: 12, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, fontSize: 16 },
  button: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 8 },
  center: { alignItems: 'center' },
});

export function DemoPage({ colors, children }: PropsWithChildren<ColorsProps>) {
  return (
    <ScrollView
      style={[styles.page, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Card({ colors, children }: PropsWithChildren<ColorsProps>) {
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>;
}

type LabelProps = PropsWithChildren<ColorsProps & { muted?: boolean; heading?: boolean; center?: boolean; live?: boolean }>;

export function Label({ colors, children, muted, heading, center, live }: LabelProps) {
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      style={[heading ? styles.heading : styles.label, { color: muted ? colors.muted : colors.text }, center && { textAlign: 'center' }]}
    >
      {children}
    </Text>
  );
}

export function Field({ colors, style, ...props }: TextInputProps & ColorsProps) {
  return (
    <TextInput
      style={[styles.field, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }, style]}
      keyboardAppearance={colors.keyboardAppearance}
      selectionColor={colors.accent}
      placeholderTextColor={colors.muted}
      {...props}
    />
  );
}

type ButtonProps = ColorsProps & {
  title: string;
  onPress: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  secondary?: boolean;
  selected?: boolean;
  testID?: string;
};

export function Action({ colors, title, onPress, onLongPress, disabled, secondary, selected, testID }: ButtonProps) {
  const outlined = secondary && !selected;
  const tint = disabled ? colors.muted : colors.accent;
  const fill = outlined ? colors.surface : tint;
  const foreground = outlined ? tint : colors.accentText;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fill, borderColor: colors.border },
        outlined && { borderWidth: StyleSheet.hairlineWidth },
        pressed && !disabled && { transform: [{ scale: 0.97 }] },
      ]}
    >
      <Text style={{ color: foreground, textAlign: 'center', fontSize: 15, fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({ colors, t, options, value, onChange }: ColorsProps & {
  options: readonly T[];
  value: T;
  onChange: (option: T) => void;
}) {
  return (
    <View style={[styles.row, { gap: 2, borderRadius: 9, padding: 2, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth }]}>
      {options.map(option => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.button, { flexGrow: 1, backgroundColor: selected ? colors.accent : colors.surface }]}
          >
            <Text style={{ color: selected ? colors.accentText : colors.text, fontWeight: '500', textAlign: 'center' }}>{t ? t(option) : option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Step({ colors, label, value, change, minimum = 0, maximum = 999, format = String, disabled = false }: ColorsProps & {
  label: string;
  value: number;
  change: (value: number) => void;
  minimum?: number;
  maximum?: number;
  disabled?: boolean;
  format?: (value: number) => ReactNode;
}) {
  return (
    <View style={styles.spaced}>
      <View style={{ flexShrink: 1 }}><Label colors={colors}>{label}</Label></View>
      <View style={styles.row} accessibilityLabel={label}>
        <Action colors={colors} title="−" secondary disabled={disabled || value <= minimum} onPress={() => change(value - 1)} />
        <Text style={{ color: colors.text, textAlign: 'center', minWidth: 34, fontVariant: ['tabular-nums'] }}>{format(value)}</Text>
        <Action colors={colors} title="+" secondary disabled={disabled || value >= maximum} onPress={() => change(value + 1)} />
      </View>
    </View>
  );
}
