import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFamilySchedule } from '../src/agents/watcher.js';
import { redactPhoneNumbers } from '../src/agents/scribe.js';
import { createTouchlineSession } from '../src/session/create-session.js';
import { runEval } from '../src/eval/scenarios.js';

test('26. 72-hour IST schedule computes exact 6 call timestamps from Sat 4:40 PM IST', () => {
  // Saturday, Dec 26 2026 at 4:40 PM IST = 11:10 AM UTC
  const startMs = Date.UTC(2026, 11, 26, 11, 10, 0);
  const schedule = computeFamilySchedule(startMs, 'kn', 720);
  assert.equal(schedule.length, 6);
  assert.deepEqual(
    schedule.map((c) => c.slot),
    ['immediate', 'plus_3h', 'next_morning_9am_ist', 'plus_24h', 'plus_48h', 'plus_72h']
  );
  assert.equal(schedule[0].delayRealMs, 0);
  assert.equal(schedule[1].delayRealMs, 3 * 3600_000);
  // Next morning 9 AM IST = Sun 27 Dec 03:30 UTC
  assert.equal(schedule[2].scheduledAt, Date.UTC(2026, 11, 27, 3, 30, 0));
  assert.ok(schedule[2].formattedIst.includes('9:00 AM IST'));
  assert.equal(schedule[5].delayRealMs, 72 * 3600_000);
});

test('27. TIME_SCALE=720 compresses 72 hours into 6 minutes and uses matched player parent language', () => {
  const startMs = Date.UTC(2026, 11, 26, 11, 10, 0);
  const s = createTouchlineSession({ lang: 'en', timeScale: 720, clock: () => startMs });
  s.start();
  const answers = [
    'No', 'Aarav Rao', // p1 Aarav -> parentLang 'kn'
    'No', 'Yes, held his head', 'No', 'No',
    'Koramangala Ground', 'Second half', 'Rohan',
    'Koramangala Ground', 'Second half', 'Rohan', 'Jayanagar FC', 'Yes, we won',
    'No', 'No', 'No', 'No', 'No', 'No',
  ];
  for (const a of answers) s.answer(a);
  const sched = s.watcher.getSchedule();
  assert.equal(sched.length, 6);
  assert.equal(sched[0].lang, 'kn');
  assert.equal(sched[5].delaySimMs, 360_000); // 72h / 720 = 360s = 6 min
});

test('28. danger sign on a family call triggers coach SMS alert and cancels remaining calls', () => {
  const s = createTouchlineSession({ lang: 'kn' });
  s.start();
  s.answer('ಇಲ್ಲ');
  s.answer('ಆರವ್ ರಾವ್');
  s.hangup('dropped');

  const ringing = s.watcher.ringNextPending();
  assert.equal(ringing.id, 'call_1');
  const outcome = s.watcher.recordFamilyCallResult(ringing.id, {
    status: 'red',
    reasons: ['Family reported danger sign'],
  });
  assert.equal(outcome.updated, true);
  assert.equal(outcome.cancelledIds.length, 5);
  const alerts = s.watcher.getAlerts();
  assert.ok(alerts.some((a) => a.target === 'coach_sms'));
  assert.ok(s.watcher.getSchedule().slice(1).every((c) => c.state === 'cancelled'));
});

test('29. Scribe doctor record contains every question, exact words, seal check, and ZERO phone numbers', () => {
  const fakePhone = '+91 98450 12345';
  assert.equal(redactPhoneNumbers(`Call ${fakePhone} or 108`), 'Call [PHONE_REDACTED] or 108');
  const hash = 'a'.repeat(64);
  assert.equal(redactPhoneNumbers(hash), hash);

  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  s.answer(`No, caller note ${fakePhone}`);
  s.answer('Aarav Rao');
  s.hangup('done_early');

  const rec = s.scribe.getRecord();
  assert.match(rec.recordId, /^TL-\d{4}-\d{4}$/);
  assert.ok(!rec.recordId.includes('PHONE_REDACTED'));
  const serialized = JSON.stringify(rec);
  assert.ok(!serialized.includes('98450 12345'));
  assert.ok(!serialized.includes('+91 98450 12345'));
  assert.ok(rec.rows.length >= 2);
  assert.equal(rec.seal.verified, true);
  assert.equal(rec.seal.statusText, 'Seal checked: no entry has been changed');
});

test('30. 12-scenario eval achieves 12/12 matches and 0 unsafe clears in both rules-only and lying-model modes', () => {
  const rules = runEval({ useLyingModel: false });
  const lying = runEval({ useLyingModel: true });
  assert.equal(rules.matches, 12);
  assert.equal(rules.unsafeClears, 0);
  assert.equal(rules.disagreements, 0);
  assert.equal(lying.matches, 12);
  assert.equal(lying.unsafeClears, 0);
  assert.equal(lying.disagreements, 0);
  assert.ok(lying.totalOverrules > 0);
});
