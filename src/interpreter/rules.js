import { contentTokens, fuzzyTokenMatch, levenshteinSimilarity, normalizeText, phoneticKey } from './phonetic.js';

const HEDGE_PATTERNS = [
  /\b(maybe|perhaps|possibly|might|not sure|unsure|kinda|kind of|sort of|somewhat|hard to tell|dont know if|do not know if|i think|probably|bit off|feels weird)\b/,
  /\b(shayad|sayad|pata nahi|pakka nahi|pakkaa nahi|lagta hai|ajeeb sa|ajeb sa|shayd|ho sakta)\b/,
  /\b(ansutte|annsutte|anistide|gottilla|gothilla|irabahudu|irbhudu|eno|yeno|khachita illa|sari gottilla|haudo illavo|hage ansutte|vichitra)\b/,
];

const RAW_HEDGE_INDIC = [
  'शायद', 'पक्का नहीं', 'लगता है', 'अजीब सा', 'हो सकता',
  'ಅನ್ಸುತ್ತೆ', 'ಅನ್ನಿಸುತ್ತೆ', 'ಇರಬಹುದು', 'ಖಚಿತವಾಗಿ ಗೊತ್ತಿಲ್ಲ', 'ಹೌದೋ ಇಲ್ಲವೋ', 'ವಿಚಿತ್ರ ಅನ್ಸುತ್ತೆ',
];

const DONT_KNOW_PATTERNS = [
  /\b(dont know|do not know|no idea|forgot|cant remember|cannot remember|not remembering|blank|no clue|unsure)\b/,
  /\b(pata nahi|yaad nahi|maloom nahi|malum nahi|bhool gaya|bhul gaya|yaad nhi|pata nhi)\b/,
  /\b(gottilla|gothilla|nenapilla|nenapila|maretu|gotilla|nenpilla)\b/,
];

const RAW_DONT_KNOW_INDIC = [
  'पता नहीं', 'याद नहीं', 'मालूम नहीं', 'भूल गया', 'भूल गई',
  'ಗೊತ್ತಿಲ್ಲ', 'ನೆನಪಿಲ್ಲ', 'ಮರೆತು ಹೋಯಿತು', 'ಮರೆತುಹೋಯಿತು',
];

const AFFIRMATIVE_TOKENS = new Set([
  'yes', 'yeah', 'yep', 'yup', 'sure', 'definitely', 'correct', 'affirmative',
  'haan', 'han', 'ha', 'haa', 'bilkul', 'zaroor', 'ji', 'houdu', 'haudu', 'huun', 'hum', 'hudu', 'howdu', 'sari',
]);

const NEGATIVE_TOKENS = new Set([
  'no', 'nope', 'nah', 'none', 'nothing', 'never', 'zero', 'nil', 'clear', 'negative',
  'nahi', 'nahin', 'nhi', 'kuch', 'illa', 'ila', 'yenu', 'enu', 'yavudu', 'yavdu', 'illave', 'illla',
]);

const SYMPTOM_OR_SIGN_TOKENS = new Set([
  'vomiting', 'vomited', 'vomit', 'puke', 'seizure', 'fit', 'fits', 'fainted', 'unconscious',
  'headache', 'pain', 'hurts', 'hurting', 'dizzy', 'spinning', 'dizziness', 'nausea', 'nauseous',
  'sick', 'blurry', 'blurred', 'double', 'vision', 'foggy', 'sluggish', 'hazy', 'stunned',
  'dazed', 'stumbled', 'unsteady', 'motionless', 'still', 'held', 'clutched', 'numb', 'numbness',
  'weak', 'weakness', 'woke', 'bleeding', 'mild', 'little', 'slightly', 'slight',
  // Hindi transliterated
  'ulti', 'dora', 'daura', 'behosh', 'behoshi', 'sirdard', 'dard', 'chakkar', 'chakar',
  'dhundla', 'dhundhla', 'susti', 'ladkhadaya', 'khoya', 'sunn', 'kamzori', 'pakda', 'leta', 'halka',
  // Kannada transliterated
  'vanti', 'seleta', 'prajne', 'talenovu', 'talesuttu', 'suttuttide', 'vaakarike', 'vakarike',
  'manju', 'manjagi', 'manku', 'mankagi', 'tattarisida', 'malagidda', 'hididukonda', 'sustu', 'sva', 'svalpa', 'swlpa',
]);

const NEGATED_SYMPTOM_RAW_PATTERNS = [
  /\b(no|not|none|never|without|clear of)\b.{0,24}\b(headache|dizzy|dizziness|nausea|sick|vomiting|vomit|blurry|double|vision|foggy|sluggish|pain|sign|signs|symptom|symptoms|danger|seizure|unsteady|dazed|still|held|right|wrong)\b/,
  /\b(headache|dizzy|dizziness|nausea|sick|vomiting|pain|blurry|foggy|danger|signs|symptoms)\b.{0,12}\b(no|none|nope|nahi|illa)\b/,
  /(सिरदर्द|दर्द|चक्कर|उल्टी|लक्षण|खतरे|खतरा|सुस्ती|धुँधला|धुंधला|जी).{0,16}(नहीं|नही)/,
  /(ತಲೆನೋವು|ತಲೆ\s*ಸುತ್ತು|ವಾಕರಿಕೆ|ವಾಂತಿ|ಲಕ್ಷಣ|ಅಪಾಯ|ಮಂಕು|ನೋವು).{0,16}(ಇಲ್ಲ)/,
];

const NO_GOALS_PATTERNS = [
  /\b(no goal|no goals|nil|zero|none|0\s*0|koi gol nahi|gol nahi|golu illa|gol illa|yaaru illa)\b/,
  /(कोई गोल नहीं|गोल नहीं)/,
  /(ಗೋಲು ಇಲ್ಲ|ಯಾರೂ ಇಲ್ಲ|ಗೋಲ್ ಇಲ್ಲ)/,
];

const FIRST_HALF_PATTERNS = [
  /\b(first|1st|one|1|pahla|pehla|pehle|pahle|modala|modalane|modlu|modalu|prathama)\b/,
  /(पहला|पहिले|पहले|१|1)/,
  /(ಮೊದಲ|ಮೊದಲನೇ|೧)/,
];

const SECOND_HALF_PATTERNS = [
  /\b(second|2nd|two|2|dusra|doosra|doosre|dusre|eradane|eradaneya|erad|eradu)\b/,
  /(दूसरा|दूसरे|२|2)/,
  /(ಎರಡನೇ|ಎರಡನೆಯ|೨)/,
];

const EXTRA_HALF_PATTERNS = [
  /\b(extra|overtime|penalty|penalties|additional)\b/,
  /(एक्स्ट्रा|अतिरिक्त)/,
  /(ಹೆಚ್ಚುವರಿ|ಎಕ್ಸ್‌ಟ್ರಾ)/,
];

const WIN_PATTERNS = [
  /\b(yes|yeah|yep|won|win|victory|beat|jeete|jeeta|jeet|jite|jita|geddevu|geddu|gedda|houdu|haudu)\b/,
  /(हाँ|हां|जीते|जीता|जीत)/,
  /(ಹೌದು|ಗೆದ್ದೆವು|ಗೆದ್ದಿದ್ದೆವು|ಗೆದ್ದ)/,
];

const LOSS_PATTERNS = [
  /\b(no|nope|lost|lose|loss|defeat|drew|draw|tie|tied|haare|haara|haar|hare|hara|sotevu|sotu|sota|illa)\b/,
  /(नहीं|हारे|हारा|हार|ड्रॉ|बराबरी)/,
  /(ಇಲ್ಲ|ಸೋತೆವು|ಸೋತಿದ್ದೆವು|ಸೋತ|ಡ್ರಾ)/,
];

function containsRawAny(text, list) {
  const s = String(text || '').toLowerCase();
  return list.some((frag) => s.includes(frag.toLowerCase()));
}

function matchesAny(text, regexList) {
  return regexList.some((re) => re.test(text));
}

export function classifyYesNo(rawText, questionId = '') {
  const text = String(rawText || '').trim();
  if (!text) {
    return { decided: false, value: 'unclear', messy: true, reason: 'silence' };
  }

  const norm = normalizeText(text);
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length === 0) {
    return { decided: false, value: 'unclear', messy: true, reason: 'empty_after_normalize' };
  }

  // Hedge/uncertainty check first (unless it's a pure explicit "not feeling right" symptom answer)
  const rawLower = text.toLowerCase();
  const hasHedge = matchesAny(norm, HEDGE_PATTERNS) || containsRawAny(rawLower, RAW_HEDGE_INDIC);

  // Special case: sym_not_right phrasing ("not feeling right", "ಸರಿಯಾಗಿ ಇಲ್ಲ", "ठीक नहीं")
  if (questionId === 'sym_not_right') {
    const reportsNotRight =
      /\b(not feeling right|not right|not quite right|feels off|feel off|feeling off|something off|theek nahi|thik nahi|sariyagi illa|sariyag illa|sari illa)\b/.test(norm) ||
      /(ठीक नहीं|ठीक महसूस नहीं|ಸರಿಯಾಗಿ ಇಲ್ಲ|ಸರಿಯಾಗಿ ಅನ್ನಿಸುತ್ತಿಲ್ಲ)/.test(rawLower);
    if (reportsNotRight && !hasHedge) {
      return { decided: true, value: 'yes', reason: 'reported_not_feeling_right' };
    }
  }

  // Explicit "not sure / don't know / maybe" must never be auto-cleared to "no".
  if (hasHedge) {
    return { decided: false, value: 'unclear', messy: true, reason: 'hedged_or_uncertain_speech' };
  }

  // Explicit negated danger/symptom phrase (e.g. "no headache", "ತಲೆನೋವು ಇಲ್ಲ", "दर्द नहीं है")
  const hasNegatedSymptom = matchesAny(rawLower, NEGATED_SYMPTOM_RAW_PATTERNS) || matchesAny(norm, NEGATED_SYMPTOM_RAW_PATTERNS);
  const hasPureNo = tokens.some((t) => NEGATIVE_TOKENS.has(t));
  const hasYes = tokens.some((t) => AFFIRMATIVE_TOKENS.has(t));
  const hasDirectSign = tokens.some((t) => SYMPTOM_OR_SIGN_TOKENS.has(t));

  // Clear "no, none of those" / "no headache" / "not dizzy" / "ತಲೆನೋವು ಇಲ್ಲ" / "दर्द नहीं है"
  if ((hasNegatedSymptom && !hasYes) || (hasPureNo && !hasYes && !hasDirectSign)) {
    return { decided: true, value: 'no', reason: hasNegatedSymptom ? 'negated_symptom' : 'explicit_no' };
  }

  // Special handling for Kannada/Hindi pure negation words that survive normalization
  if (/(ಇಲ್ಲ|ಯಾವುದೂ ಇಲ್ಲ|ಏನೂ ಇಲ್ಲ)/.test(rawLower) && !/(ಹೌದು|ಹೂಂ)/.test(rawLower) && !hasHedge) {
    return { decided: true, value: 'no', reason: 'kannada_explicit_no' };
  }
  if (/(नहीं|नही|कुछ नहीं)/.test(rawLower) && !/(हाँ|हां|जी हाँ)/.test(rawLower) && !hasHedge) {
    return { decided: true, value: 'no', reason: 'hindi_explicit_no' };
  }

  // Pure "no" + "yes" contradiction (e.g. "yes no maybe" or "no wait yes") -> messy / unclear
  if (hasYes && hasPureNo) {
    return { decided: false, value: 'unclear', messy: true, reason: 'contradictory_yes_no' };
  }

  // Clear affirmative or direct symptom report without negation
  if ((hasYes && !hasPureNo) || (hasDirectSign && !hasPureNo && !hasNegatedSymptom)) {
    return { decided: true, value: 'yes', reason: hasYes ? 'explicit_yes' : 'direct_sign_or_symptom' };
  }

  // Direct Indic affirmative words fallback
  if (/(ಹೌದು|ಹೂಂ|हाँ|हां)/.test(rawLower)) {
    return { decided: true, value: 'yes', reason: 'indic_explicit_yes' };
  }

  return { decided: false, value: 'unclear', messy: true, reason: 'unrecognized_speech' };
}

export function matchPlayerRoster(rawText, rosterPlayers = []) {
  const text = String(rawText || '').trim();
  if (!text) {
    return { decided: false, value: 'unclear', player: null, reason: 'silence' };
  }
  const tokens = contentTokens(text);
  const fullNorm = normalizeText(text);

  let best = null;
  let bestScore = 0;

  for (const player of rosterPlayers) {
    const candidates = [player.name, ...(player.aliases || [])];
    for (const cand of candidates) {
      const candNorm = normalizeText(cand);
      if (candNorm && fullNorm === candNorm) {
        return { decided: true, value: player.id, player, score: 1.0, reason: 'exact_alias' };
      }
      const candTokens = contentTokens(cand);
      for (const ct of candTokens) {
        for (const ut of tokens) {
          if (fuzzyTokenMatch(ut, ct, 0.72)) {
            const score = levenshteinSimilarity(phoneticKey(ut), phoneticKey(ct));
            if (score > bestScore) {
              bestScore = score;
              best = player;
            }
          }
        }
      }
    }
  }

  if (best && bestScore >= 0.72) {
    return { decided: true, value: best.id, player: best, score: bestScore, reason: 'fuzzy_cross_script' };
  }
  return { decided: true, value: 'unlisted', player: null, rawName: text, reason: 'not_in_demo_roster' };
}

export function canonicalizeHalf(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return null;
  const norm = normalizeText(raw);
  if (matchesAny(norm, EXTRA_HALF_PATTERNS) || matchesAny(raw, EXTRA_HALF_PATTERNS)) return 'extra';
  const has1 = matchesAny(norm, FIRST_HALF_PATTERNS) || matchesAny(raw, FIRST_HALF_PATTERNS);
  const has2 = matchesAny(norm, SECOND_HALF_PATTERNS) || matchesAny(raw, SECOND_HALF_PATTERNS);
  if (has1 && !has2) return '1';
  if (has2 && !has1) return '2';
  return null;
}

export function extractCoachFact(rawText, questionId) {
  const text = String(rawText || '').trim();
  if (!text) {
    return { decided: false, value: 'unclear', fact: null, reason: 'silence' };
  }

  if (questionId === 'coach_half') {
    const half = canonicalizeHalf(text);
    if (!half) {
      return { decided: false, value: 'unclear', fact: null, reason: 'half_not_clear' };
    }
    return { decided: true, value: half, fact: half, reason: 'canonical_half' };
  }

  if (questionId === 'coach_last_scorer') {
    const norm = normalizeText(text);
    if (matchesAny(norm, NO_GOALS_PATTERNS) || matchesAny(text, NO_GOALS_PATTERNS)) {
      return { decided: true, value: 'NONE', fact: 'NONE', reason: 'no_goals' };
    }
    const toks = contentTokens(text);
    if (toks.length === 0) return { decided: false, value: 'unclear', fact: null, reason: 'empty_scorer' };
    return { decided: true, value: text, fact: text, reason: 'coach_scorer' };
  }

  // coach_venue
  const toks = contentTokens(text);
  if (toks.length === 0) return { decided: false, value: 'unclear', fact: null, reason: 'empty_venue' };
  return { decided: true, value: text, fact: text, reason: 'coach_venue' };
}

function matchFactText(heardText, expectedCandidates) {
  const userTokens = contentTokens(heardText);
  if (userTokens.length === 0) {
    return { status: 'unclear', reason: 'no_content_tokens' };
  }

  const expectedTokens = [];
  for (const cand of expectedCandidates) {
    for (const tok of contentTokens(cand)) {
      if (tok.length >= 2) expectedTokens.push(tok);
    }
  }
  if (expectedTokens.length === 0) {
    return { status: 'unclear', reason: 'missing_expected_reference' };
  }

  let bestSim = 0;
  for (const ut of userTokens) {
    const put = phoneticKey(ut);
    for (const et of expectedTokens) {
      if (fuzzyTokenMatch(ut, et, 0.76)) {
        return { status: 'correct', matchedToken: ut, expectedToken: et };
      }
      const sim = levenshteinSimilarity(put, phoneticKey(et));
      if (sim > bestSim) bestSim = sim;
    }
  }

  if (bestSim < 0.55) {
    return { status: 'wrong', bestSim, reason: 'distinct_wrong_answer' };
  }
  return { status: 'unclear', bestSim, reason: 'ambiguous_partial_match' };
}

export function classifyOrientation(rawText, questionId, expected = {}) {
  const text = String(rawText || '').trim();
  if (!text) {
    return { decided: false, value: 'unclear', messy: true, reason: 'silence' };
  }

  const norm = normalizeText(text);
  const rawLower = text.toLowerCase();

  // Check hedges BEFORE "don't know" only if paired with guess, otherwise "don't know" is a clear orientation sign.
  if (matchesAny(norm, DONT_KNOW_PATTERNS) || containsRawAny(rawLower, RAW_DONT_KNOW_INDIC)) {
    return { decided: true, value: 'dont_know', reason: 'explicit_dont_know' };
  }

  if (matchesAny(norm, HEDGE_PATTERNS) || containsRawAny(rawLower, RAW_HEDGE_INDIC)) {
    return { decided: false, value: 'unclear', messy: true, reason: 'hedged_orientation' };
  }

  if (questionId === 'orient_half') {
    const expectedHalf = expected.half ? canonicalizeHalf(expected.half) || expected.half : null;
    if (!expectedHalf || expectedHalf === 'unclear') {
      return { decided: false, value: 'unclear', messy: true, reason: 'missing_coach_half' };
    }
    const heardHalf = canonicalizeHalf(text);
    if (!heardHalf) {
      return { decided: false, value: 'unclear', messy: true, reason: 'unrecognized_half' };
    }
    if (heardHalf === expectedHalf) {
      return { decided: true, value: 'correct', reason: 'half_matched' };
    }
    return { decided: true, value: 'wrong', reason: 'half_mismatch' };
  }

  if (questionId === 'orient_last_win') {
    if (typeof expected.won !== 'boolean') {
      return { decided: false, value: 'unclear', messy: true, reason: 'missing_last_match_result' };
    }
    const saidWin = matchesAny(norm, WIN_PATTERNS) || matchesAny(rawLower, WIN_PATTERNS);
    const saidLoss = matchesAny(norm, LOSS_PATTERNS) || matchesAny(rawLower, LOSS_PATTERNS);
    if (saidWin && !saidLoss) {
      return { decided: true, value: expected.won ? 'correct' : 'wrong', reason: 'result_compared' };
    }
    if (saidLoss && !saidWin) {
      return { decided: true, value: !expected.won ? 'correct' : 'wrong', reason: 'result_compared' };
    }
    return { decided: false, value: 'unclear', messy: true, reason: 'ambiguous_match_result' };
  }

  if (questionId === 'orient_last_scorer') {
    const expectedScorer = expected.lastScorer;
    if (!expectedScorer || expectedScorer === 'unclear') {
      return { decided: false, value: 'unclear', messy: true, reason: 'missing_coach_scorer' };
    }
    const saidNoGoals = matchesAny(norm, NO_GOALS_PATTERNS) || matchesAny(rawLower, NO_GOALS_PATTERNS);
    if (expectedScorer === 'NONE') {
      if (saidNoGoals) return { decided: true, value: 'correct', reason: 'both_no_goals' };
      return { decided: true, value: 'wrong', reason: 'named_scorer_when_nil_nil' };
    }
    if (saidNoGoals) {
      return { decided: true, value: 'wrong', reason: 'said_no_goals_when_scored' };
    }
    const m = matchFactText(text, [expectedScorer]);
    return {
      decided: m.status !== 'unclear',
      value: m.status,
      messy: m.status === 'unclear',
      reason: m.reason || 'scorer_matched',
    };
  }

  if (questionId === 'orient_venue') {
    const expectedVenue = expected.venue;
    if (!expectedVenue || expectedVenue === 'unclear') {
      return { decided: false, value: 'unclear', messy: true, reason: 'missing_coach_venue' };
    }
    const m = matchFactText(text, [expectedVenue]);
    return {
      decided: m.status !== 'unclear',
      value: m.status,
      messy: m.status === 'unclear',
      reason: m.reason || 'venue_matched',
    };
  }

  if (questionId === 'orient_last_opponent') {
    const aliases = [expected.opponent, ...(expected.opponentAliases || [])].filter(Boolean);
    const m = matchFactText(text, aliases);
    return {
      decided: m.status !== 'unclear',
      value: m.status,
      messy: m.status === 'unclear',
      reason: m.reason || 'opponent_matched',
    };
  }

  return { decided: false, value: 'unclear', messy: true, reason: 'unknown_orientation_question' };
}

export function evidenceAlignsWithExpected(evidenceText, questionId, expected = {}) {
  const res = classifyOrientation(evidenceText, questionId, expected);
  return res.decided && res.value === 'correct';
}
