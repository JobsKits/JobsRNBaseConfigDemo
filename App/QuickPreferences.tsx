import { HeaderButton, Icon, languages, Panel, themeModes, useEnvironment } from '@jobs-rn/shell';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export function ThemeOptions({ onSelect }: { onSelect: () => void }) {
  const { prefs, update, colors, t } = useEnvironment();
  return themeModes.map(([id, icon, label]) => (
    <Pressable
      key={id}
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

export function LanguageOptions({ onSelect }: { onSelect: () => void }) {
  const { prefs, update, colors, t } = useEnvironment();
  return languages.map(([id, flag, label]) => (
    <Pressable
      key={id}
      accessibilityRole="radio"
      accessibilityLabel={id === 'system' ? t(label) : label}
      accessibilityState={{ selected: prefs.language === id }}
      onPress={() => { update({ language: id }); onSelect(); }}
      style={({ pressed }) => [styles.option, { backgroundColor: pressed || prefs.language === id ? colors.surface : colors.raised }]}
    >
      <Text style={styles.flag}>{flag}</Text>
      <Text style={[styles.optionLabel, { color: colors.text }]}>{id === 'system' ? t(label) : label}</Text>
      {prefs.language === id && <Icon name="checkmark" size={18} color={colors.accent} />}
    </Pressable>
  ));
}

export function QuickPreferences({ onSelection }: { onSelection: () => void }) {
  const { colors, t } = useEnvironment();
  const [panel, setPanel] = useState<{
    kind: 'theme' | 'language'; x: number; top: number; anchorWidth: number;
  } | null>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const theme = useRef<ComponentRef<typeof View>>(null);
  const language = useRef<ComponentRef<typeof View>>(null);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { width, height } = useWindowDimensions();
  useEffect(() => () => clearTimeout(closing.current), []);
  const show = (kind: 'theme' | 'language') => {
    const trigger = kind === 'theme' ? theme : language;
    trigger.current?.measureInWindow((x, y, anchorWidth, anchorHeight) => {
      clearTimeout(closing.current);
      setPanel({ kind, x, top: y + anchorHeight, anchorWidth });
      setOpen(true);
    });
  };
  const close = (selected: boolean) => {
    setOpen(false);
    clearTimeout(closing.current);
    closing.current = setTimeout(() => {
      setPanel(null);
      setReady(false);
      if (selected) onSelection();
    }, 200);
  };
  const panelWidth = Math.min(232, width - 28);
  const panelLeft = panel ? Math.max(14, Math.min(width - panelWidth - 14, panel.x + panel.anchorWidth - panelWidth)) : 14;
  const panelTop = panel?.top ?? 0;
  return (
    <View style={[styles.quick, { borderColor: colors.border }]}>
      <View ref={theme} collapsable={false}>
        <HeaderButton icon="contrast-outline" label={t('主题切换')} onPress={() => show('theme')} />
      </View>
      <View ref={language} collapsable={false}>
        <HeaderButton icon="globe-outline" label={t('语言切换')} onPress={() => show('language')} />
      </View>
      <Modal visible={panel !== null} transparent statusBarTranslucent animationType="none" onShow={() => setReady(true)} onRequestClose={() => close(false)}>
        <View style={styles.screen}>
          <Pressable accessibilityLabel={t('关闭')} style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={() => close(false)} />
          <Panel open={open && ready} anchor={{ top: panelTop, left: panelLeft, width: panelWidth }} height={Math.min(panel?.kind === 'theme' ? 148 : 12 * 48, Math.max(48, height - panelTop - 14))}>
            {panel?.kind === 'theme' ? <ThemeOptions onSelect={() => close(true)} /> : <LanguageOptions onSelect={() => close(true)} />}
          </Panel>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  quick: { minHeight: 54, borderBottomWidth: StyleSheet.hairlineWidth, justifyContent: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 9 },
  screen: { flex: 1 },
  option: { minHeight: 48, paddingVertical: 8, paddingHorizontal: 14, gap: 10, flexDirection: 'row', alignItems: 'center' },
  optionLabel: { fontSize: 16, flex: 1 },
  flag: { fontSize: 19 },
});
