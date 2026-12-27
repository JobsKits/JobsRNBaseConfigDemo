import { Icon, themeModes, useEnvironment } from '@jobs-rn/shell';
import { Pressable, StyleSheet, Text } from 'react-native';

export function ThemeOptions({ onSelect }: { onSelect: () => void }) {
  const { prefs, update, colors, t } = useEnvironment();
  return themeModes.map(([id, icon, label]) => (
    <Pressable
      key={id}
      testID={'jobs-rn-theme-' + id}
      accessibilityRole="radio"
      accessibilityState={{ selected: prefs.theme === id }}
      onPress={() => { update({ theme: id }); onSelect(); }}
      style={({ pressed }) => [styles.option, { backgroundColor: pressed || prefs.theme === id ? colors.surface : colors.raised }]}
    >
      <Icon name={icon} size={19} color={colors.accent} />
      <Text style={[styles.optionLabel, { color: colors.text }]}>{t(label)}</Text>
      {prefs.theme === id && <Icon name="checkmark" size={18} color={colors.accent} />}
    </Pressable>
  ));
}

const styles = StyleSheet.create({
  option: { minHeight: 48, paddingVertical: 8, paddingHorizontal: 14, gap: 10, flexDirection: 'row', alignItems: 'center' },
  optionLabel: { fontSize: 16, flex: 1 },
});
