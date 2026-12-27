import { useEnvironment } from '@jobs-rn/shell';
import { useState, type ReactNode } from 'react';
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
  const { colors, t } = useEnvironment();
  const insets = useSafeAreaInsets();
  const [backWidth, setBackWidth] = useState(58);
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.background }}>
      <View style={[styles.bar, { paddingHorizontal: Math.max(76, backWidth + 18) }]}>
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
          onLayout={event => setBackWidth(Math.ceil(event.nativeEvent.layout.width))}
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <SystemSymbol name="chevron.left" fallback="chevron-back-outline" size={19} color={colors.text} />
          <Text numberOfLines={1} style={[styles.backLabel, { color: colors.text }]}>{t('返回')}</Text>
        </Pressable>
        {trailing && <View style={styles.trailing}>{trailing}</View>}
      </View>
      {separator && <View style={[styles.separator, { backgroundColor: colors.headerRule }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 44, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { maxWidth: '100%', alignItems: 'center' },
  title: { maxWidth: '100%', fontSize: 17, fontWeight: '600', textAlign: 'center' },
  subtitle: { maxWidth: '100%', fontSize: 11, textAlign: 'center' },
  back: { position: 'absolute', left: 12, height: 44, maxWidth: 92, flexDirection: 'row', alignItems: 'center', gap: 3 },
  backLabel: { fontSize: 15, flexShrink: 1 },
  trailing: { position: 'absolute', right: 16, minWidth: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  pressed: { transform: [{ scale: 0.97 }] },
  separator: { height: StyleSheet.hairlineWidth },
});
