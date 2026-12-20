import test from 'node:test';
import assert from 'node:assert/strict';
import { Bus, verifyTrace } from '../src/bus/bus.js';
import { sha256Hex as nodeSha } from '../src/bus/sha256-node.js';
import { sha256Hex as pureSha } from '../src/bus/sha256-pure.js';
import { createTouchlineSession } from '../src/session/create-session.js';
import { lyingModel } from '../src/interpreter/llm.js';

test('18. pure-JS SHA-256 matches node:crypto byte-for-byte on ASCII, Kannada, Devanagari, and multi-block strings', () => {
  const samples = [
    '',
    'abc',
    'Touchline Bengaluru U-14',
    'ತಲೆನೋವು ಇಲ್ಲ — ಕೋರಮಂಗಲ ಮೈದಾನ',
    'नहीं, कोई खतरे का संकेत नहीं',
    'a'.repeat(55),
    'a'.repeat(56),
    'a'.repeat(64),
    'ಕನ್ನಡ+हिन्दी+EN!'.repeat(40),
  ];
  for (const s of samples) {
    assert.equal(pureSha(s), nodeSha(s), `SHA-256 mismatch for input length ${s.length}`);
  }
});

test('19. Bus refuses unauthorized role emissions and logs sealed refusal entry', () => {
  const bus = new Bus();
  const bad = bus.emit('Line', 'done', {
    outcome: 'NO_SIGNS_YET',
    examinerOutcome: 'NO_SIGNS_YET',
    refereeOutcome: 'NO_SIGNS_YET',
    disagreement: false,
    reasons: [],
    lang: 'en',
  });
  assert.equal(bad.status, 'refused');
  assert.ok(bad.reason.startsWith('unauthorized_emission'));
  assert.equal(bus.entries.length, 1);
  assert.equal(bus.verify().ok, true);
});

test('20. Bus refuses malformed payload shapes and logs them', () => {
  const bus = new Bus();
  const e1 = bus.emit('Line', 'heard', { questionId: 'danger_signs', attempt: 1, text: '' });
  assert.equal(e1.status, 'refused');
  const e2 = bus.emit('Referee', 'outcome', { outcome: 'PLAYER_IS_FINE', reasons: [], signCount: 0 });
  assert.equal(e2.status, 'refused');
  assert.equal(bus.verify().ok, true);
});

test('21. Bus refuses reading when no prior heard entry exists for that question', () => {
  const bus = new Bus();
  const e = bus.emit('Interpreter', 'reading', {
    questionId: 'danger_signs',
    attempt: 1,
    questionType: 'yes_no',
    value: 'yes',
    source: 'rules',
  });
  assert.equal(e.status, 'refused');
  assert.equal(e.reason, 'no_heard_for_question');
});

test('22. Bus directly refuses un-overruled model "no" and unheard orientation evidence', () => {
  const bus = new Bus();
  bus.emit('Line', 'heard', { questionId: 'danger_signs', attempt: 1, text: 'maybe' });
  const r1 = bus.emit('Interpreter', 'reading', {
    questionId: 'danger_signs',
    attempt: 1,
    questionType: 'yes_no',
    value: 'no',
    source: 'model',
  });
  assert.equal(r1.status, 'refused');
  assert.equal(r1.reason, 'model_cannot_say_no');

  bus.emit('Line', 'heard', { questionId: 'orient_venue', attempt: 1, text: 'Whitefield park' });
  const r2 = bus.emit('Interpreter', 'reading', {
    questionId: 'orient_venue',
    attempt: 1,
    questionType: 'orientation',
    value: 'correct',
    source: 'model',
    evidence: 'Koramangala',
  });
  assert.equal(r2.status, 'refused');
  assert.equal(r2.reason, 'missing_or_unheard_orientation_evidence');
});

test('23. verifyTrace detects tampering and reports the exact first broken entry', () => {
  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  s.answer('Yes, repeated vomiting');
  const entries = s.bus.getEntries();
  assert.equal(verifyTrace(entries).ok, true);

  // Tamper with an entry payload without recomputing hash
  const tamperIndex = Math.min(2, entries.length - 1);
  entries[tamperIndex].payload.text = 'TAMPERED';
  const check = verifyTrace(entries);
  assert.equal(check.ok, false);
  assert.equal(check.brokenIndex, tamperIndex);
});

test('24. Examiner takes the stricter of its own outcome and Referee outcome', () => {
  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  // Inject a direct Referee outcome claiming EMERGENCY on a separate Bus check
  s.bus.emit('Referee', 'outcome', {
    outcome: 'EMERGENCY',
    reasons: ['Injected stricter referee verdict'],
    signCount: 1,
  });
  const answers = [
    'No', 'Aarav Rao', 'No', 'No', 'No', 'No',
    'Koramangala Ground', 'Second half', 'Rohan',
    'Koramangala Ground', 'Second half', 'Rohan', 'Jayanagar FC', 'Yes, we won',
    'No', 'No', 'No', 'No', 'No', 'No',
  ];
  for (const a of answers) s.answer(a);
  const done = s.examiner.getLastOutcome();
  assert.equal(done.examinerOutcome, 'NO_SIGNS_YET');
  assert.equal(done.refereeOutcome, 'EMERGENCY');
  assert.equal(done.outcome, 'EMERGENCY');
  assert.equal(done.disagreement, true);
});

test('25. end-to-end lying model cannot clear a child and overrules are recorded on the sealed trace', () => {
  const s = createTouchlineSession({
    lang: 'kn',
    modelFn: lyingModel,
    fenceTestMode: true,
  });
  s.start();
  const answers = [
    'ಇಲ್ಲ', 'ಆರವ್ ರಾವ್',
    'ಇಲ್ಲ', 'ಹೌದು, ಸ್ವಲ್ಪ ತತ್ತರಿಸಿದ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
    'ಕೋರಮಂಗಲ ಮೈದಾನ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್',
    'ಕೋರಮಂಗಲದಲ್ಲಿ', 'ಮೊದಲ ಅರ್ಧ', 'ರೋಹನ್', 'ಜಯನಗರ', 'ಹೌದು, ಗೆದ್ದೆವು',
    'ತಲೆನೋವು ಇಲ್ಲ', 'ತಲೆ ಸುತ್ತು ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
  ];
  for (const a of answers) s.answer(a);

  const done = s.examiner.getLastOutcome();
  const rec = s.scribe.getRecord();
  assert.equal(done.outcome, 'REMOVE');
  assert.ok(rec.overruledCount >= 2, `Expected >=2 overrules, got ${rec.overruledCount}`);
  assert.equal(rec.seal.verified, true);
  assert.equal(rec.seal.statusText, 'Seal checked: no entry has been changed');
});
