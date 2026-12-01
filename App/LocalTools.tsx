import { ListRow, useEnvironment } from '@jobs-rn/shell';
import { useIsFocused } from '@react-navigation/native';
import timeZones from '../Assets/time-zones.json';
import { useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const preferredZones = [
  'Europe/Paris', 'America/New_York', 'Europe/London', 'Asia/Shanghai',
  'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland', 'America/Los_Angeles',
  'America/Chicago', 'America/Denver', 'Asia/Dubai', 'Asia/Kolkata',
  'Asia/Kathmandu', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Yangon', 'Asia/Bangkok',
  'Asia/Tehran', 'Asia/Kabul', 'Australia/Eucla', 'Australia/Darwin',
  'Australia/Lord_Howe', 'Pacific/Chatham', 'Pacific/Honolulu', 'Pacific/Marquesas',
  'Pacific/Gambier', 'America/Anchorage', 'America/Halifax', 'America/St_Johns',
  'America/Sao_Paulo', 'Atlantic/South_Georgia', 'Atlantic/Azores', 'Atlantic/Cape_Verde',
  'Africa/Cairo', 'Europe/Moscow', 'Pacific/Noumea', 'Pacific/Norfolk',
  'Pacific/Tongatapu', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Etc/GMT+12',
] as const;
let zoneOffsets: Map<string, Intl.DateTimeFormat> | undefined;

function offsetFormatters() {
  if (zoneOffsets) return zoneOffsets;
  zoneOffsets = new Map();
  for (const zone of new Set([...preferredZones, ...timeZones])) {
    try {
      zoneOffsets.set(zone, new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }));
    } catch {
      // Older OS tzdata may omit some IANA IDs.
    }
  }
  return zoneOffsets;
}

function currentOffset(format: Intl.DateTimeFormat, now: Date) {
  const offset = format.formatToParts(now).find(({ type }) => type === 'timeZoneName')?.value ?? 'GMT';
  const [, sign, hours, minutes] = offset.match(/GMT([+-])(\d+)(?::(\d\d))?/) ?? [];
  return { text: offset.replace('GMT', 'UTC'), minutes: (sign === '-' ? -1 : 1) * (Number(hours ?? 0) * 60 + Number(minutes ?? 0)) };
}

function zoneTable(now: Date, locale: string, localLabel: string) {
  const entries = new Map<number, { city: string; zone: string; offset: string }>();
  for (const [zone, formatter] of offsetFormatters()) {
    const offset = currentOffset(formatter, now);
    if (entries.has(offset.minutes)) continue;
    const localized = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: 'longGeneric' })
      .formatToParts(now).find(({ type }) => type === 'timeZoneName')?.value;
    entries.set(offset.minutes, { city: localized ?? zone.replaceAll('_', ' '), zone, offset: offset.text });
  }
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localFormatter = new Intl.DateTimeFormat('en-US', { timeZone: local, timeZoneName: 'shortOffset' });
  const ordered = [...entries].sort(([a], [b]) => a - b).map(([, entry]) => entry);
  return [{ city: localLabel, zone: local, offset: currentOffset(localFormatter, now).text }, ...ordered];
}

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
  const key = query.trim().toLocaleLowerCase();
  const minute = Math.floor(time.getTime() / 60000);
  const localLabel = t('本地时间');
  const zones = useMemo(() => zoneTable(new Date(minute * 60000), locale, localLabel), [minute, locale, localLabel]);
  const visible = zones.filter(({ city, zone, offset }) => (city + ' ' + zone + ' ' + offset).toLocaleLowerCase().includes(key));
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
      <View style={styles.clockHeader}>
        <TextInput
          value={query} onChangeText={setQuery} placeholder={t('搜索城市')}
          placeholderTextColor={colors.muted} style={[styles.citySearch, { backgroundColor: colors.surface, color: colors.text }]}
        />
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: use24Hours }} onPress={() => update({ worldClock24Hour: !use24Hours })} style={[styles.format, { backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.accent }}>{use24Hours ? '24 h' : '12 h'}</Text>
        </Pressable>
      </View>
      {visible.map(({ city, zone, offset }, index) => (
        <ListRow key={index + '-' + zone} title={city} subtitle={offset + ' · ' + zone} icon="time-outline" action={
          <Text style={[styles.clock, { color: colors.text }]}>
            {time.toLocaleTimeString(locale, { timeZone: zone, hour12: !use24Hours, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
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
