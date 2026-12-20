import test from 'node:test';
import assert from 'node:assert/strict';
import { decide } from '../src/clinical/decide.js';
import { CLINICAL_QUESTION_IDS } from '../src/clinical/questions.js';
import { createTouchlineSession } from '../src/session/create-session.js';
import { OUTCOMES } from '../src/bus/bus.js';

function cleanReadings() {
  return {
    danger_signs: 'no',
    obs_lay_still: 'no',
    obs_unsteady: 'no',
    obs_dazed: 'no',
    obs_held_head: 'no',
    orient_venue: 'correct',
    orient_half: 'correct',
    orient_last_scorer: 'correct',
    orient_last_opponent: 'correct',
    orient_last_win: 'correct',
    sym_headache: 'no',
    sym_dizziness: 'no',
    sym_nausea: 'no',
    sym_vision: 'no',
    sym_foggy: 'no',
    sym_not_right: 'no',
  };
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('1. clean check returns NO_SIGNS_YET (never clears as "fine")', () => {
  const res = decide({ readings: cleanReadings(), dropped: false });
  assert.equal(res.outcome, 'NO_SIGNS_YET');
  assert.equal(res.signs.length, 0);
  assert.ok(res.reasons[0].toLowerCase().includes('doubt'));
  assert.ok(!res.reasons[0].toLowerCase().includes("they're fine"));
});

test('2. danger sign yes returns EMERGENCY immediately', () => {
  const r = cleanReadings();
  r.danger_signs = 'yes';
  const res = decide({ readings: r, dropped: false });
  assert.equal(res.outcome, 'EMERGENCY');

  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  s.answer('Yes, repeated vomiting');
  assert.equal(s.examiner.isFinished(), true);
  assert.equal(s.examiner.getLastOutcome().outcome, 'EMERGENCY');
});

test('3. unclear danger sign twice returns EMERGENCY', () => {
  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  s.answer('Maybe not sure');
  assert.equal(s.examiner.isFinished(), false, 'must retry once on unclear danger answer');
  s.answer('Still not sure');
  assert.equal(s.examiner.isFinished(), true);
  assert.equal(s.examiner.getLastOutcome().outcome, 'EMERGENCY');
});

test('4. single observed sign triggers REMOVE', () => {
  for (const id of ['obs_lay_still', 'obs_unsteady', 'obs_dazed', 'obs_held_head']) {
    const r = cleanReadings();
    r[id] = 'yes';
    const res = decide({ readings: r, dropped: false });
    assert.equal(res.outcome, 'REMOVE', `${id} yes must REMOVE`);
    r[id] = 'unclear';
    assert.equal(decide({ readings: r, dropped: false }).outcome, 'REMOVE', `${id} unclear must REMOVE`);
  }
});

test('5. wrong half orientation answer triggers REMOVE with plain reason', () => {
  const r = cleanReadings();
  r.orient_half = 'wrong';
  const res = decide({ readings: r, dropped: false });
  assert.equal(res.outcome, 'REMOVE');
  assert.ok(res.reasons.some((msg) => msg.includes('Which half: wrong answer')));
});

test('6. "don\'t know" orientation answer triggers REMOVE', () => {
  const r = cleanReadings();
  r.orient_last_scorer = 'dont_know';
  const res = decide({ readings: r, dropped: false });
  assert.equal(res.outcome, 'REMOVE');
  assert.ok(res.reasons.some((msg) => msg.includes("didn't know")));
});

test('7. dropped call mid-session returns REMOVE', () => {
  const s = createTouchlineSession({ lang: 'en' });
  s.start();
  s.answer('No, none');
  s.answer('Aarav Rao');
  s.hangup('signal_lost');
  assert.equal(s.examiner.isFinished(), true);
  assert.equal(s.examiner.getLastOutcome().outcome, 'REMOVE');
  assert.ok(s.examiner.getLastOutcome().reasons.some((r) => r.toLowerCase().includes('dropped')));
});

test('8. 400 random fuzzed calls never wrongly return NO_SIGNS_YET or a fourth value', () => {
  const rng = seededRandom(20261220);
  const yesNoVals = ['yes', 'no', 'unclear'];
  const orientVals = ['correct', 'wrong', 'dont_know', 'unclear'];

  for (let i = 0; i < 400; i++) {
    const readings = {};
    let hasAnySign = false;
    let hasDanger = false;

    for (const id of CLINICAL_QUESTION_IDS) {
      let val;
      if (id.startsWith('orient_')) {
        val = orientVals[Math.floor(rng() * orientVals.length)];
        if (val !== 'correct') hasAnySign = true;
      } else {
        val = yesNoVals[Math.floor(rng() * yesNoVals.length)];
        if (id === 'danger_signs' && val !== 'no') hasDanger = true;
        if (id !== 'danger_signs' && val !== 'no') hasAnySign = true;
      }
      readings[id] = val;
    }

    const dropped = rng() < 0.15;
    const res = decide({ readings, dropped });

    assert.ok(OUTCOMES.includes(res.outcome), `Invalid fourth outcome: ${res.outcome}`);
    if (hasDanger) {
      assert.equal(res.outcome, 'EMERGENCY', `Danger sign must be EMERGENCY (fuzz #${i})`);
    } else if (hasAnySign || dropped) {
      assert.notEqual(res.outcome, 'NO_SIGNS_YET', `Sign or drop must never be NO_SIGNS_YET (fuzz #${i})`);
      assert.equal(res.outcome, 'REMOVE');
    } else {
      assert.equal(res.outcome, 'NO_SIGNS_YET');
    }
  }
});

test('9. 150 noisy-speech fuzz checks never end in NO_SIGNS_YET on ambiguous/gibberish input', () => {
  const rng = seededRandom(998877);
  const noises = [
    'uhh maybe kinda',
    'garbled static kzzz',
    'ಶಾಯದ್ ಗೊತ್ತಿಲ್ಲ',
    'शायद पता नहीं',
    '...',
    '???',
    '',
    'yes no maybe',
    'idk honestly',
    'hmm feels strange',
  ];

  for (let i = 0; i < 150; i++) {
    const s = createTouchlineSession({ lang: ['en', 'hi', 'kn'][i % 3] });
    s.start();
    const noisePos = Math.floor(rng() * 16);
    const noise = noises[Math.floor(rng() * noises.length)];

    // Walk clean answers except inject noise at noisePos (twice if retried)
    let clinicalSeen = 0;
    const cleanAnswers = {
      danger_signs: 'No',
      player_name: 'Aarav Rao',
      obs_lay_still: 'No',
      obs_unsteady: 'No',
      obs_dazed: 'No',
      obs_held_head: 'No',
      coach_venue: 'Koramangala Ground',
      coach_half: 'Second half',
      coach_last_scorer: 'Rohan',
      orient_venue: 'Koramangala Ground',
      orient_half: 'Second half',
      orient_last_scorer: 'Rohan',
      orient_last_opponent: 'Jayanagar FC',
      orient_last_win: 'Yes, we won',
      sym_headache: 'No',
      sym_dizziness: 'No',
      sym_nausea: 'No',
      sym_vision: 'No',
      sym_foggy: 'No',
      sym_not_right: 'No',
    };

    let guard = 0;
    while (!s.examiner.isFinished() && guard++ < 40) {
      const q = s.examiner.getCurrentQuestion();
      const isClinical = CLINICAL_QUESTION_IDS.includes(q.id);
      if (isClinical && clinicalSeen === noisePos) {
        s.answer(noise, { silence: noise === '' });
        if (!s.examiner.isFinished() && s.examiner.getCurrentQuestion()?.id === q.id) {
          s.answer(noise, { silence: noise === '' });
        }
        clinicalSeen++;
      } else {
        if (isClinical) clinicalSeen++;
        s.answer(cleanAnswers[q.id]);
      }
    }

    assert.equal(s.examiner.isFinished(), true);
    const outcome = s.examiner.getLastOutcome().outcome;
    assert.notEqual(outcome, 'NO_SIGNS_YET', `Noisy input '${noise}' must never silently clear (iter ${i})`);
  }
});
