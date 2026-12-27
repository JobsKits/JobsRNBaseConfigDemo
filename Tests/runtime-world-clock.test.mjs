import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadModule } from './runtime-module.mjs';

const { createZoneTable, filterTimeZones } = loadModule('JobsByRNPackages/JobsRNWorldClock/src/index.ts');
const zones = JSON.parse(readFileSync(new URL('../Assets/time-zones.json', import.meta.url), 'utf8'));
const table = createZoneTable([...zones, 'Missing/Zone', 'Asia/Shanghai']);
const january = new Date('2026-01-15T12:00:00Z');

test('world clock keeps the local row and one representative for each UTC offset', () => {
  const [local, ...rows] = table(january, 'en', 'Local time');
  assert.equal(local.city, 'Local time');
  assert.equal(local.zone, Intl.DateTimeFormat().resolvedOptions().timeZone);
  assert(!rows.some(row => row.zone === 'Missing/Zone'));
  assert(rows.some(row => row.zone === 'Asia/Shanghai'));
  assert(rows.some(row => row.offset === 'UTC+5:45'));
  assert(rows.some(row => row.offset === 'UTC-9:30'));
  const minutes = rows.map(({ offset }) => {
    const [, sign, hours, rest] = /^UTC(?:([+-])(\d+)(?::(\d+))?)?$/.exec(offset);
    return (sign === '-' ? -1 : 1) * (Number(hours ?? 0) * 60 + Number(rest ?? 0));
  });
  assert.deepEqual(minutes, [...new Set(minutes)].sort((a, b) => a - b));
});

test('a cached table honors daylight saving changes and latest localization', () => {
  const summer = table(new Date('2026-07-15T12:00:00Z'), 'zh-CN', '本地时间');
  const winter = table(january, 'en', 'Local time');
  const paris = rows => rows.slice(1).find(row => row.zone === 'Europe/Paris');
  assert.equal(paris(summer).offset, 'UTC+2');
  assert.equal(paris(winter).offset, 'UTC+1');
  assert.equal(summer[0].city, '本地时间');
  assert.notEqual(paris(summer).city, paris(winter).city);
});

test('city, IANA name and UTC search tolerate whitespace and case without changing input', () => {
  const rows = table(january, 'en', 'Local time');
  assert.deepEqual(filterTimeZones(rows, '  LOCAL time '), [rows[0]]);
  assert(filterTimeZones(rows, 'asia/TOKYO').length > 0);
  assert(filterTimeZones(rows, 'utc+5:45').length > 0);
  assert.deepEqual(filterTimeZones(rows, 'no-such-zone'), []);
  assert.deepEqual(filterTimeZones(rows, '   '), rows);
});
