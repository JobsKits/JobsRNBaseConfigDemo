import type { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type RefreshControlProps, type TextInputProps,
} from 'react-native';
import type { ReactElement } from 'react';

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
};

export type ServiceRoute = {
  id: string;
  title: string;
  subtitle?: string;
  source?: unknown;
};

export type ServiceProps = ServiceRoute & { colors: DemoColors };
type WithColors = { colors: DemoColors };

export function ServiceScreen({ children, colors, refreshControl }: PropsWithChildren<WithColors & {
  refreshControl?: ReactElement<RefreshControlProps>;
}>) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Note({ children, colors }: PropsWithChildren<WithColors>) {
  return <Text style={[styles.note, { color: colors.muted }]}>{children}</Text>;
}

export function Caption({ children, colors }: PropsWithChildren<WithColors>) {
  return <Text style={[styles.caption, { color: colors.text }]}>{children}</Text>;
}

export function ServiceAction({
  colors, title, onPress, disabled = false, variant = 'primary', selected, onLongPress, testID,
}: WithColors & {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  testID?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  onLongPress?: () => void;
}) {
  const secondary = disabled || variant === 'secondary';
  const backgroundColor = secondary
    ? colors.surface
    : variant === 'danger' ? colors.danger : variant === 'success' ? colors.success : colors.accent;
  const color = disabled
    ? colors.muted
    : secondary ? colors.accent : colors.accentText;

  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onLongPress={onLongPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        { backgroundColor, borderColor: secondary ? colors.border : backgroundColor },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.actionText, { color }]}>{title}</Text>
    </Pressable>
  );
}

export function Actions({ children }: PropsWithChildren) {
  return <View style={styles.actions}>{children}</View>;
}

export function Field({
  colors, label, ...props
}: WithColors & TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Caption colors={colors}>{label}</Caption>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          props.multiline && styles.multiline,
          { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
        ]}
        {...props}
      />
    </View>
  );
}

export function Console({ colors, value, label = '运行日志' }: WithColors & { value: string; label?: string }) {
  return (
    <View style={styles.field}>
      <Caption colors={colors}>{label}</Caption>
      <Text
        selectable
        accessibilityLiveRegion="polite"
        style={[
          styles.console,
          { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {value || '等待操作'}
      </Text>
    </View>
  );
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28, gap: 12 },
  field: { gap: 6 },
  note: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 16, fontWeight: '600' },
  action: {
    flexGrow: 1, flexBasis: '26%', minWidth: 90, borderRadius: 8, borderWidth: 1,
    paddingHorizontal: 9, paddingVertical: 9, minHeight: 44, alignItems: 'center', justifyContent: 'center',
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionText: { fontWeight: '600', fontSize: 15, textAlign: 'center' },
  pressed: { opacity: 0.8 },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9, fontSize: 16 },
  multiline: { minHeight: 116, textAlignVertical: 'top' },
  console: {
    minHeight: 96, borderWidth: 1, borderRadius: 8, padding: 10,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 13, lineHeight: 18,
  },
});
