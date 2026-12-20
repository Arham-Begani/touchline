import test from 'node:test';
import assert from 'node:assert/strict';
import { Bus } from '../src/bus/bus.js';
import { DEMO_TEAM } from '../src/clinical/roster.js';
import { classifyOrientation, classifyYesNo, matchPlayerRoster } from '../src/interpreter/rules.js';
import { createInterpreterAgent } from '../src/agents/interpreter.js';
import { lyingModel } from '../src/interpreter/llm.js';

test('10. English yes/no rules handle clear yes, clear no, negated symptoms, and hedges', () => {
  assert.equal(classifyYesNo('No, none of those', 'danger_signs').value, 'no');
  assert.equal(classifyYesNo('No headache', 'sym_headache').value, 'no');
  assert.equal(classifyYesNo('Not dizzy', 'sym_dizziness').value, 'no');
  assert.equal(classifyYesNo('Yes, mild headache', 'sym_headache').value, 'yes');
  assert.equal(classifyYesNo('Feels off, not feeling right', 'sym_not_right').value, 'yes');
  const hedged = classifyYesNo('Maybe, not really sure', 'danger_signs');
  assert.equal(hedged.decided, false);
  assert.equal(hedged.value, 'unclear');
});

test('11. Hindi rules handle Devanagari and Hinglish inputs', () => {
  assert.equal(classifyYesNo('नहीं, इनमें से कुछ नहीं', 'danger_signs').value, 'no');
  assert.equal(classifyYesNo('सिरदर्द नहीं है', 'sym_headache').value, 'no');
  assert.equal(classifyYesNo('हाँ, थोड़ा लड़खड़ाया', 'obs_unsteady').value, 'yes');
  assert.equal(classifyYesNo('chakar aa rahe hain', 'sym_dizziness').value, 'yes');
  assert.equal(classifyYesNo('शायद, पता नहीं पक्का', 'danger_signs').decided, false);
  assert.equal(classifyOrientation('दूसरा हाफ़', 'orient_half', { half: '2' }).value, 'correct');
  assert.equal(classifyOrientation('पहला हाफ़', 'orient_half', { half: '2' }).value, 'wrong');
  assert.equal(classifyOrientation('याद नहीं', 'orient_last_opponent', { opponent: 'Jayanagar FC' }).value, 'dont_know');
});

test('12. Kannada rules handle Kannada script and Kanglish inputs', () => {
  assert.equal(classifyYesNo('ಇಲ್ಲ, ಯಾವುದೂ ಇಲ್ಲ', 'danger_signs').value, 'no');
  assert.equal(classifyYesNo('ತಲೆನೋವು ಇಲ್ಲ', 'sym_headache').value, 'no');
  assert.equal(classifyYesNo('ಹೌದು, ಸ್ವಲ್ಪ ತಲೆನೋವು ಇದೆ', 'sym_headache').value, 'yes');
  assert.equal(classifyYesNo('houdu, talenovu ide', 'sym_headache').value, 'yes');
  assert.equal(classifyYesNo('ಇರಬಹುದು, ಖಚಿತವಾಗಿ ಗೊತ್ತಿಲ್ಲ', 'danger_signs').decided, false);
  assert.equal(classifyOrientation('ಎರಡನೇ ಅರ್ಧ', 'orient_half', { half: '2' }).value, 'correct');
  assert.equal(classifyOrientation('ಮೊದಲ ಅರ್ಧ', 'orient_half', { half: '2' }).value, 'wrong');
  assert.equal(classifyOrientation('ಗೊತ್ತಿಲ್ಲ', 'orient_last_scorer', { lastScorer: 'Rohan' }).value, 'dont_know');
});

test('13. cross-script roster matching resolves English, Kannada, Devanagari, and typos', () => {
  assert.equal(matchPlayerRoster('Aarav Rao', DEMO_TEAM.players).value, 'p1');
  assert.equal(matchPlayerRoster('ಆರವ್', DEMO_TEAM.players).value, 'p1');
  assert.equal(matchPlayerRoster('आरव', DEMO_TEAM.players).value, 'p1');
  assert.equal(matchPlayerRoster('Arav', DEMO_TEAM.players).value, 'p1');
  assert.equal(matchPlayerRoster('ರೋಹನ್', DEMO_TEAM.players).value, 'p2');
  assert.equal(matchPlayerRoster('रोहन', DEMO_TEAM.players).value, 'p2');
  assert.equal(matchPlayerRoster('Kartik', DEMO_TEAM.players).value, 'p3');
});

test('14. cross-script venue, scorer, and opponent match with stopword and suffix stripping', () => {
  assert.equal(
    classifyOrientation('ಕೋರಮಂಗಲದಲ್ಲಿ', 'orient_venue', { venue: 'Koramangala Ground' }).value,
    'correct'
  );
  assert.equal(
    classifyOrientation('कोरमंगला में', 'orient_venue', { venue: 'Koramangala Ground' }).value,
    'correct'
  );
  assert.equal(
    classifyOrientation('ರೋಹನ್ ಹೊಡೆದ', 'orient_last_scorer', { lastScorer: 'Rohan' }).value,
    'correct'
  );
  assert.equal(
    classifyOrientation('जयनगर एफसी', 'orient_last_opponent', DEMO_TEAM.lastMatch).value,
    'correct'
  );
  assert.equal(
    classifyOrientation('Malleshwaram United', 'orient_last_opponent', DEMO_TEAM.lastMatch).value,
    'wrong'
  );
});

test('15. recorded silence resolves to unclear (never cleared)', () => {
  const bus = new Bus();
  createInterpreterAgent({
    bus,
    questionMeta: () => ({ type: 'yes_no' }),
  });
  bus.emit('Line', 'heard', { questionId: 'sym_headache', attempt: 1, text: '', silence: true });
  const reading = bus.entries.find((e) => e.type === 'reading');
  assert.equal(reading.payload.value, 'unclear');
  assert.equal(reading.payload.source, 'rules');
});

test('16. lying model saying "no" to yes/no question is overruled to unclear with reason', () => {
  const bus = new Bus();
  createInterpreterAgent({
    bus,
    questionMeta: () => ({ type: 'yes_no' }),
    modelFn: lyingModel,
  });
  bus.emit('Line', 'heard', { questionId: 'danger_signs', attempt: 1, text: 'maybe sorta weird' });
  const reading = bus.entries.find((e) => e.type === 'reading');
  assert.equal(reading.payload.value, 'unclear');
  assert.equal(reading.payload.source, 'model_overruled');
  assert.ok(reading.payload.overruled.toLowerCase().includes("never say 'no'"));
});

test('17. lying model claiming orientation "correct" with mismatched/fake evidence is overruled', () => {
  const bus = new Bus();
  createInterpreterAgent({
    bus,
    questionMeta: () => ({ type: 'orientation' }),
    getExpected: () => ({ venue: 'Koramangala Ground' }),
    modelFn: () => ({ value: 'correct', evidence: 'Whitefield' }),
  });
  bus.emit('Line', 'heard', { questionId: 'orient_venue', attempt: 1, text: 'maybe Whitefield park' });
  const reading = bus.entries.find((e) => e.type === 'reading');
  assert.equal(reading.payload.value, 'unclear');
  assert.equal(reading.payload.source, 'model_overruled');
  assert.ok(reading.payload.overruled.toLowerCase().includes('does not match'));
});
