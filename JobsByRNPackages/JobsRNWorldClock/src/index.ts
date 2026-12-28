export type ClockZone = { city: string; zone: string; offset: string };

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

// 部分 Hermes 运行时不返回 shortOffset。用目标时区的日历分量计算，保留跨日和非整点偏移。
function offsetFormatter(zone: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
}

function currentOffset(format: Intl.DateTimeFormat, now: Date) {
  const parts = format.formatToParts(now);
  const read = (type: string) => Number(parts.find(part => part.type === type)?.value);
  const local = Date.UTC(read('year'), read('month') - 1, read('day'), read('hour') % 24, read('minute'));
  const minutes = local / 60000 - Math.floor(now.getTime() / 60000);
  const magnitude = Math.abs(minutes);
  const fraction = magnitude % 60;
  const sign = minutes < 0 ? '-' : '+';
  const suffix = fraction ? ':' + String(fraction).padStart(2, '0') : '';
  return { text: minutes ? 'UTC' + sign + Math.floor(magnitude / 60) + suffix : 'UTC', minutes };
}

function buildFormatters(timeZones: readonly string[]) {
  const formatters = new Map<string, Intl.DateTimeFormat>();
  for (const zone of new Set([...preferredZones, ...timeZones])) {
    try {
      formatters.set(zone, offsetFormatter(zone));
    } catch {
      // Older OS tzdata may omit some IANA IDs.
    }
  }

  return formatters;
}

// Defer Intl allocation until first use. Cache the formatters, not the seasonal UTC offsets.
export function createZoneTable(timeZones: readonly string[]) {
  let formatters: Map<string, Intl.DateTimeFormat> | undefined;
  return (now: Date, locale: string, localLabel: string): ClockZone[] => {
    formatters ??= buildFormatters(timeZones);
    const entries = new Map<number, ClockZone>();
    for (const [zone, formatter] of formatters) {
      const offset = currentOffset(formatter, now);
      if (entries.has(offset.minutes)) continue;
      const localized = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: 'longGeneric' })
        .formatToParts(now).find(({ type }) => type === 'timeZoneName')?.value;
      entries.set(offset.minutes, { city: localized ?? zone.replaceAll('_', ' '), zone, offset: offset.text });
    }
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const localFormatter = formatters.get(local) ?? offsetFormatter(local);
    const ordered = [...entries].sort(([a], [b]) => a - b).map(([, entry]) => entry);
    return [{ city: localLabel, zone: local, offset: currentOffset(localFormatter, now).text }, ...ordered];
  };
}

export function filterTimeZones(zones: readonly ClockZone[], query: string) {
  const key = query.trim().toLocaleLowerCase();
  return zones.filter(({ city, zone, offset }) => (city + ' ' + zone + ' ' + offset).toLocaleLowerCase().includes(key));
}
