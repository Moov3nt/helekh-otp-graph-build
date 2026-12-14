import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildNotice } from '../scripts/sync-monitor-issue.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function validity({ dates, feedInfo, today }) {
  const directory = mkdtempSync(join(tmpdir(), 'helekh-usable-'));
  try {
    writeFileSync(join(directory, 'trips.txt'), 'route_id,service_id,trip_id\nr,s,t\n');
    writeFileSync(join(directory, 'calendar_dates.txt'), ['service_id,date,exception_type', ...dates.map((d) => `s,${d},1`)].join('\n'));
    if (feedInfo) writeFileSync(join(directory, 'feed_info.txt'), feedInfo);
    const run = spawnSync(process.execPath, [join(root, 'scripts', 'check-gtfs-validity.mjs'), '--dir', directory, '--timezone', 'Europe/Rome', '--today', today], { encoding: 'utf8' });
    return JSON.parse(run.stdout).effective;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('a gap ends the usable period even though later days have trips', () => {
  const effective = validity({ dates: ['20261230', '20261231', '20270103'], today: '2026-12-30' });
  assert.equal(effective.lastServiceDate, '2027-01-03');
  assert.equal(effective.usableUntil, '2026-12-31');
});

test('the horizon the publisher declares per network bounds the usable period', () => {
  const effective = validity({
    dates: ['20261223', '20261224', '20261225', '20261226'], today: '2026-12-23',
    feedInfo: 'feed_version,surface_end_date,mm_end_date\n426,"20261224","20261225"\n',
  });
  assert.equal(effective.usableUntil, '2026-12-24');
  assert.equal(effective.lastServiceDate, '2026-12-26');
});

test('the usable period never exceeds the scheduled days, and there is none without service today', () => {
  const declaredLater = validity({ dates: ['20261223'], today: '2026-12-23', feedInfo: 'surface_end_date,mm_end_date\n20270131,20270131\n' });
  assert.equal(declaredLater.usableUntil, '2026-12-23');
  assert.equal(validity({ dates: ['20261225'], today: '2026-12-23' }).usableUntil, null);
});

test('the alert says critical at three days and exhausted after the usable date', () => {
  const report = (state, warningLevelDays) => ({
    schema: 'source-candidate-report-v1', territory: 'milano-test', source: 'gtfs', state,
    candidate: { change: 'UNCHANGED' }, expiry: { lastServiceDate: '2026-12-24', warningLevelDays },
  });
  assert.match(buildNotice(report('EXPIRING', 7)).title, /unchanged feed is expiring$/);
  assert.match(buildNotice(report('EXPIRING', 3)).title, /CRITICAL/);
  assert.match(buildNotice(report('EXPIRED', 3)).title, /transit coverage exhausted$/);
  assert.notEqual(buildNotice(report('EXPIRING', 7)).fingerprint, buildNotice(report('EXPIRING', 3)).fingerprint);
});
