import { createZoneTable, filterTimeZones } from '@jobs-rn/world-clock';
import { formatLocale, ListRow, useEnvironment } from '@jobs-rn/shell';
import { useIsFocused } from '@react-navigation/native';
import timeZones from '../Assets/time-zones.json';
import { useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const zoneTable = createZoneTable(timeZones);

export function WorldClock() {
  const { colors, locale, prefs, t, update } = useEnvironment();
  const [time, setTime] = useState(new Date());
  const [query, setQuery] = useState('');
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => listener.remove();
  }, []);
  const use24Hours = prefs.worldClock24Hour;
  useEffect(() => {
    if (!focused || !foreground) return;
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, [focused, foreground]);
  const minute = Math.floor(time.getTime() / 60000);
  const localLabel = t('本地时间');
  const displayLocale = formatLocale(locale);
  const zones = useMemo(() => zoneTable(new Date(minute * 60000), displayLocale, localLabel), [minute, displayLocale, localLabel]);
  const visible = filterTimeZones(zones, query);
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
      <View style={styles.clockHeader}>
        <TextInput
          keyboardAppearance={colors.keyboardAppearance}
          value={query} onChangeText={setQuery} placeholder={t('搜索城市')}
          placeholderTextColor={colors.muted} style={[styles.citySearch, { backgroundColor: colors.surface, color: colors.text }]}
        />
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: use24Hours }} onPress={() => update({ worldClock24Hour: !use24Hours })} style={[styles.format, { backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.accent }}>{use24Hours ? 24 : 12} {t('小时制')}</Text>
        </Pressable>
      </View>
      {visible.map(({ city, zone, offset }, index) => (
        <ListRow key={index + '-' + zone} title={city} subtitle={offset + ' · ' + zone} icon="time-outline" action={
          <Text style={[styles.clock, { color: colors.text }]}>
            {time.toLocaleTimeString(displayLocale, { timeZone: zone, hour12: !use24Hours, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </Text>
        } />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 12 },
  clockHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10 },
  citySearch: { flex: 1, minHeight: 44, paddingHorizontal: 10, borderRadius: 9, fontSize: 16 },
  format: { paddingHorizontal: 12, minHeight: 44, justifyContent: 'center', borderRadius: 9 },
  clock: { fontVariant: ['tabular-nums'], fontSize: 17, fontWeight: '600' },
});
