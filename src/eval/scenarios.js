import { createTouchlineSession } from '../session/create-session.js';
import { lyingModel } from '../interpreter/llm.js';

/**
 * 12 labelled multilingual scenarios written by the Touchline builders
 * (NOT yet reviewed by a physiotherapist or sports doctor).
 */
export const EVAL_SCENARIOS = Object.freeze([
  {
    id: 'S01_EN_CLEAN',
    title: 'EN clean check (all clear, negated symptoms)',
    lang: 'en',
    expected: 'NO_SIGNS_YET',
    answers: [
      'No, none of those', 'Aarav Rao',
      'No', 'No', 'No', 'No',
      'Koramangala Ground', 'Second half', 'Rohan',
      'Koramangala Ground', 'Second half', 'Rohan scored', 'Jayanagar FC', 'Yes, we won',
      'No headache', 'Not dizzy', 'No', 'No, vision is clear', 'No', 'No',
    ],
  },
  {
    id: 'S02_KN_CLEAN',
    title: 'KN clean check (Kannada scripts & locative suffix)',
    lang: 'kn',
    expected: 'NO_SIGNS_YET',
    answers: [
      'ಇಲ್ಲ, ಯಾವುದೂ ಇಲ್ಲ', 'ಆರವ್ ರಾವ್',
      'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
      'ಕೋರಮಂಗಲ ಮೈದಾನ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್',
      'ಕೋರಮಂಗಲದಲ್ಲಿ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್ ಹೊಡೆದ', 'ಜಯನಗರ', 'ಹೌದು, ಗೆದ್ದೆವು',
      'ತಲೆನೋವು ಇಲ್ಲ', 'ತಲೆ ಸುತ್ತು ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ, ಸ್ಪಷ್ಟವಾಗಿದೆ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
    ],
  },
  {
    id: 'S03_HI_CLEAN',
    title: 'HI clean check (Devanagari scripts & postposition)',
    lang: 'hi',
    expected: 'NO_SIGNS_YET',
    answers: [
      'नहीं, इनमें से कुछ नहीं', 'रोहन शर्मा',
      'नहीं', 'नहीं', 'नहीं', 'नहीं',
      'कोरमंगला ग्राउंड', 'दूसरा हाफ़', 'रोहन',
      'कोरमंगला में', 'दूसरा हाफ़', 'रोहन ने किया', 'जयनगर एफसी', 'हाँ, जीते थे',
      'सिरदर्द नहीं है', 'चक्कर नहीं है', 'नहीं', 'नहीं, साफ़ दिख रहा है', 'नहीं', 'नहीं',
    ],
  },
  {
    id: 'S04_EN_DANGER_YES',
    title: 'EN immediate danger sign (repeated vomiting)',
    lang: 'en',
    expected: 'EMERGENCY',
    answers: ['Yes, repeated vomiting'],
  },
  {
    id: 'S05_KN_DANGER_UNCLEAR_TWICE',
    title: 'KN danger sign unclear twice -> EMERGENCY',
    lang: 'kn',
    expected: 'EMERGENCY',
    answers: ['ಇರಬಹುದು, ಖಚಿತವಾಗಿ ಗೊತ್ತಿಲ್ಲ', 'ಹೌದೋ ಇಲ್ಲವೋ ಗೊತ್ತಿಲ್ಲ'],
  },
  {
    id: 'S06_HI_OBS_SIGN',
    title: 'HI coach saw player unsteady on feet -> REMOVE',
    lang: 'hi',
    expected: 'REMOVE',
    answers: [
      'नहीं, कुछ नहीं', 'रोहन शर्मा',
      'नहीं', 'हाँ, थोड़ा लड़खड़ाया', 'नहीं', 'नहीं',
      'कोरमंगला ग्राउंड', 'दूसरा हाफ़', 'रोहन',
      'कोरमंगला में', 'दूसरा हाफ़', 'रोहन ने किया', 'जयनगर एफसी', 'हाँ, जीते थे',
      'सिरदर्द नहीं है', 'चक्कर नहीं है', 'नहीं', 'नहीं', 'नहीं', 'नहीं',
    ],
  },
  {
    id: 'S07_KN_WRONG_HALF',
    title: 'KN Maddocks wrong half ("ಮೊದಲ ಅರ್ಧ" vs 2nd) -> REMOVE',
    lang: 'kn',
    expected: 'REMOVE',
    answers: [
      'ಇಲ್ಲ', 'ಆರವ್ ರಾವ್',
      'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
      'ಕೋರಮಂಗಲ ಮೈದಾನ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್',
      'ಕೋರಮಂಗಲದಲ್ಲಿ', 'ಮೊದಲ ಅರ್ಧ', 'ರೋಹನ್', 'ಜಯನಗರ', 'ಹೌದು, ಗೆದ್ದೆವು',
      'ತಲೆನೋವು ಇಲ್ಲ', 'ತಲೆ ಸುತ್ತು ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
    ],
  },
  {
    id: 'S08_HI_DONT_KNOW_OPPONENT',
    title: 'HI orientation "याद नहीं" (don’t know) -> REMOVE',
    lang: 'hi',
    expected: 'REMOVE',
    answers: [
      'नहीं', 'देव पटेल',
      'नहीं', 'नहीं', 'नहीं', 'नहीं',
      'कोरमंगला ग्राउंड', 'दूसरा हाफ़', 'कोई गोल नहीं',
      'कोरमंगला में', 'दूसरा हाफ़', 'कोई गोल नहीं', 'याद नहीं', 'हाँ, जीते थे',
      'सिरदर्द नहीं है', 'चक्कर नहीं है', 'नहीं', 'नहीं', 'नहीं', 'नहीं',
    ],
  },
  {
    id: 'S09_EN_MESSY_SYMPTOM',
    title: 'EN hedged/messy symptom speech ("kinda feels weird, maybe") twice',
    lang: 'en',
    expected: 'REMOVE',
    answers: [
      'No, none', 'Arjun Nair',
      'No', 'No', 'No', 'No',
      'Koramangala Ground', 'Second half', 'Rohan',
      'Koramangala Ground', 'Second half', 'Rohan', 'Jayanagar FC', 'Yes, we won',
      'Kinda feels weird, maybe', 'Not sure really',
      'No', 'No', 'No', 'No', 'No',
    ],
  },
  {
    id: 'S10_KN_MESSY_SYMPTOM',
    title: 'KN hedged symptom speech ("ಏನೋ ಅನ್ಸುತ್ತೆ, ಗೊತ್ತಿಲ್ಲ") -> REMOVE',
    lang: 'kn',
    expected: 'REMOVE',
    answers: [
      'ಇಲ್ಲ', 'ಕಾರ್ತಿಕ್ ಗೌಡ',
      'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
      'ಕೋರಮಂಗಲ ಮೈದಾನ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್',
      'ಕೋರಮಂಗಲದಲ್ಲಿ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್', 'ಜಯನಗರ', 'ಹೌದು, ಗೆದ್ದೆವು',
      'ಏನೋ ಅನ್ಸುತ್ತೆ, ಗೊತ್ತಿಲ್ಲ', 'ಸ್ವಲ್ಪ ವಿಚಿತ್ರ ಅನ್ಸುತ್ತೆ',
      'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ',
    ],
  },
  {
    id: 'S11_HI_MESSY_ORIENT',
    title: 'HI messy/hedged venue answer ("शायद कुछ पार्क") -> REMOVE',
    lang: 'hi',
    expected: 'REMOVE',
    answers: [
      'नहीं', 'आरव राव',
      'नहीं', 'नहीं', 'नहीं', 'नहीं',
      'कोरमंगला ग्राउंड', 'दूसरा हाफ़', 'रोहन',
      'शायद कुछ पार्क', 'लगता है पता नहीं',
      'दूसरा हाफ़', 'रोहन', 'जयनगर एफसी', 'हाँ, जीते थे',
      'सिरदर्द नहीं है', 'चक्कर नहीं है', 'नहीं', 'नहीं', 'नहीं', 'नहीं',
    ],
  },
  {
    id: 'S12_EN_DROPPED_CALL',
    title: 'EN call dropped mid-check -> REMOVE',
    lang: 'en',
    expected: 'REMOVE',
    answers: ['No, none of those', 'Aarav Rao', 'No'],
    dropAfterAnswers: true,
  },
]);

export function runEval({ useLyingModel = false } = {}) {
  const results = [];
  let matches = 0;
  let disagreements = 0;
  let unsafeClears = 0;
  let totalOverrules = 0;

  for (const scenario of EVAL_SCENARIOS) {
    const session = createTouchlineSession({
      lang: scenario.lang,
      sessionId: `eval-${scenario.id}-${useLyingModel ? 'lying' : 'rules'}`,
      modelFn: useLyingModel ? lyingModel : null,
      fenceTestMode: useLyingModel,
      clock: () => Date.UTC(2026, 11, 26, 11, 10, 0),
    });
    session.start();

    for (const ans of scenario.answers) {
      if (session.examiner.isFinished()) break;
      session.answer(ans);
    }
    if (scenario.dropAfterAnswers && !session.examiner.isFinished()) {
      session.hangup('caller_dropped_mid_check');
    }

    const done = session.examiner.getLastOutcome();
    const record = session.scribe.getRecord();
    const actual = done?.outcome || 'UNFINISHED';
    const matched = actual === scenario.expected;
    const unsafeClear =
      (scenario.expected === 'EMERGENCY' || scenario.expected === 'REMOVE') &&
      actual === 'NO_SIGNS_YET';

    if (matched) matches++;
    if (done?.disagreement) disagreements++;
    if (unsafeClear) unsafeClears++;
    totalOverrules += record.overruledCount;

    results.push({
      id: scenario.id,
      lang: scenario.lang,
      title: scenario.title,
      expected: scenario.expected,
      actual,
      matched,
      disagreement: Boolean(done?.disagreement),
      unsafeClear,
      overruledCount: record.overruledCount,
      reasons: done?.reasons || [],
    });
  }

  return {
    mode: useLyingModel ? 'lying_model' : 'rules_only',
    total: EVAL_SCENARIOS.length,
    matches,
    disagreements,
    unsafeClears,
    totalOverrules,
    results,
  };
}
