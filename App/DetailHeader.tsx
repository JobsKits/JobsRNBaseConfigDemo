import { useEnvironment } from '@jobs-rn/shell';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SystemSymbol } from './CatalogIcon';

export function DetailHeader({ title, subtitle, onBack, backTestID, trailing, separator = false }: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  backTestID?: string;
  trailing?: ReactNode;
  separator?: boolean;
}) {
  const { colors, dark, t } = useEnvironment();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.background }}>
      <View style={styles.bar}>
        <View style={styles.titleBlock}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.title, { color: colors.text }]}
          >
            {title}
          </Text>
          {subtitle && <Text numberOfLines={1} style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text>}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('返回')}
          testID={backTestID}
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <SystemSymbol name="chevron.left" fallback="chevron-back-outline" size={19} color={colors.text} />
          <Text numberOfLines={1} style={[styles.backLabel, { color: colors.text }]}>{t('返回')}</Text>
        </Pressable>
        {trailing && <View style={styles.trailing}>{trailing}</View>}
      </View>
      {separator && <View style={[styles.separator, { backgroundColor: dark ? '#54545899' : '#3C3C432E' }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 76 },
  titleBlock: { maxWidth: '100%', alignItems: 'center' },
  title: { maxWidth: '100%', fontSize: 17, fontWeight: '600', textAlign: 'center' },
  subtitle: { maxWidth: '100%', fontSize: 11, textAlign: 'center' },
  back: { position: 'absolute', left: 12, height: 44, maxWidth: 92, flexDirection: 'row', alignItems: 'center', gap: 3 },
  backLabel: { fontSize: 15, flexShrink: 1 },
  trailing: { position: 'absolute', right: 16, minWidth: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  pressed: { opacity: 0.45 },
  separator: { height: StyleSheet.hairlineWidth },
});
