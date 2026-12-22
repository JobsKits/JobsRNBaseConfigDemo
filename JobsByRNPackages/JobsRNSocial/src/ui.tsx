import { Empty, Header, Icon, useEnvironment } from '@jobs-rn/shell';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import localizedStrings from './localizations.json';

const strings: Readonly<Record<string, Readonly<Record<string, string>>>> = localizedStrings;

export function useSocialText() {
  const { t, locale } = useEnvironment();
  return (key: string, ...values: (number | string)[]) => {
    let position = 0;
    const localized = strings[locale]?.[key] ?? t(key);
    return localized.replace(/%@|%d/g, () => String(values[position++] ?? ''));
  };
}

export function Action({ title, onPress, disabled, destructive, testID }: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  destructive?: boolean;
  testID?: string;
}) {
  const { colors } = useEnvironment();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={styles.action}
    >
      <Text style={{ fontSize: 16, color: disabled ? colors.muted : destructive ? colors.danger : colors.accent }}>{title}</Text>
    </Pressable>
  );
}

export function Scene({ title, onClose, sheet, children }: PropsWithChildren<{
  title: string;
  onClose: () => void;
  sheet?: boolean;
}>) {
  const { colors } = useEnvironment();
  const t = useSocialText();
  const insets = useSafeAreaInsets();
  return (
    <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
      animationType={sheet ? 'slide' : 'fade'} transparent={sheet} onRequestClose={onClose}>
      <View style={[styles.scene, { backgroundColor: sheet ? colors.overlay : colors.background, paddingTop: sheet ? 0 : insets.top }]}>
        {sheet && <Pressable accessibilityRole="button" accessibilityLabel={t('关闭')} style={styles.backdrop} onPress={onClose} />}
        <View style={[
          styles.inner,
          { backgroundColor: colors.background, paddingBottom: insets.bottom },
          sheet && styles.sheet,
        ]}>
          {sheet && <View style={[styles.grabber, { backgroundColor: colors.border }]} />}
          <Header
            title={title}
            leading={<Action title={t(sheet ? '关闭' : '返回')} onPress={onClose} />}
          />
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function LoadMore({ disabled, onPress }: { disabled?: boolean; onPress: () => void }) {
  const t = useSocialText();
  return (
    <View style={styles.footer}>
      <Action title={t(disabled ? '没有更多数据' : '加载更多')} disabled={disabled} onPress={onPress} />
    </View>
  );
}

export function EmptyList({ onFill }: { onFill?: () => void }) {
  const t = useSocialText();
  if (!onFill) return <Empty title={t('暂无数据')} />;
  return (
    <Pressable accessibilityRole="button" onPress={onFill} style={{ minHeight: 175 }}>
      <Empty title={t('暂无数据')} subtitle={t('点我填充示例数据')} />
    </Pressable>
  );
}

export function Avatar({ name }: { name: string }) {
  const { colors } = useEnvironment();
  return (
    <View style={[styles.avatar, { backgroundColor: colors.surface }]}>
      <Text style={[styles.avatarText, { color: colors.accent }]} maxFontSizeMultiplier={1.5}>{Array.from(name.trim())[0] ?? '?'}</Text>
    </View>
  );
}

export function Chevron() {
  const { colors } = useEnvironment();
  return <Icon name="chevron-forward" size={15} color={colors.muted} />;
}

export const styles = StyleSheet.create({
  action: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' },
  scene: { flex: 1 },
  backdrop: { flex: 1 },
  inner: { flex: 1 },
  sheet: { flex: 0, height: '62%', overflow: 'hidden', borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  grabber: { alignSelf: 'center', width: 44, height: 4, borderRadius: 3, marginTop: 7 },
  footer: { paddingVertical: 8, alignItems: 'center' },
  avatar: { width: 38, height: 38, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '700', fontSize: 17 },
});
