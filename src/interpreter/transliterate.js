/**
 * Transliterates Kannada (U+0C80..U+0CFF) and Devanagari (U+0900..U+097F)
 * text to approximate Latin phonetics so cross-script matching works with
 * zero external libraries or API calls.
 */

const DEVA_VOWELS = {
  '\u0905': 'a', '\u0906': 'aa', '\u0907': 'i', '\u0908': 'ee',
  '\u0909': 'u', '\u090A': 'oo', '\u090B': 'ri', '\u090F': 'e',
  '\u0910': 'ai', '\u0913': 'o', '\u0914': 'au', '\u090D': 'e', '\u0911': 'o',
};

const DEVA_CONSONANTS = {
  '\u0915': 'k', '\u0916': 'kh', '\u0917': 'g', '\u0918': 'gh', '\u0919': 'ng',
  '\u091A': 'ch', '\u091B': 'chh', '\u091C': 'j', '\u091D': 'jh', '\u091E': 'ny',
  '\u091F': 't', '\u0920': 'th', '\u0921': 'd', '\u0922': 'dh', '\u0923': 'n',
  '\u0924': 't', '\u0925': 'th', '\u0926': 'd', '\u0927': 'dh', '\u0928': 'n',
  '\u092A': 'p', '\u092B': 'ph', '\u092C': 'b', '\u092D': 'bh', '\u092E': 'm',
  '\u092F': 'y', '\u0930': 'r', '\u0931': 'r', '\u0932': 'l', '\u0933': 'l',
  '\u0935': 'v', '\u0936': 'sh', '\u0937': 'sh', '\u0938': 's', '\u0939': 'h',
  // Precomposed nukta consonants
  '\u0958': 'q', '\u0959': 'kh', '\u095A': 'gh', '\u095B': 'z',
  '\u095C': 'd', '\u095D': 'dh', '\u095E': 'f', '\u095F': 'y',
};

const DEVA_MATRAS = {
  '\u093E': 'aa', '\u093F': 'i', '\u0940': 'ee', '\u0941': 'u', '\u0942': 'oo',
  '\u0943': 'ri', '\u0945': 'e', '\u0947': 'e', '\u0948': 'ai', '\u0949': 'o',
  '\u094B': 'o', '\u094C': 'au',
};

const DEVA_DIGITS = {
  '\u0966': '0', '\u0967': '1', '\u0968': '2', '\u0969': '3', '\u096A': '4',
  '\u096B': '5', '\u096C': '6', '\u096D': '7', '\u096E': '8', '\u096F': '9',
};

const KN_VOWELS = {
  '\u0C85': 'a', '\u0C86': 'aa', '\u0C87': 'i', '\u0C88': 'ee',
  '\u0C89': 'u', '\u0C8A': 'oo', '\u0C8B': 'ri', '\u0C8E': 'e',
  '\u0C8F': 'ee', '\u0C90': 'ai', '\u0C92': 'o', '\u0C93': 'oo', '\u0C94': 'au',
};

const KN_CONSONANTS = {
  '\u0C95': 'k', '\u0C96': 'kh', '\u0C97': 'g', '\u0C98': 'gh', '\u0C99': 'ng',
  '\u0C9A': 'ch', '\u0C9B': 'chh', '\u0C9C': 'j', '\u0C9D': 'jh', '\u0C9E': 'ny',
  '\u0C9F': 't', '\u0CA0': 'th', '\u0CA1': 'd', '\u0CA2': 'dh', '\u0CA3': 'n',
  '\u0CA4': 't', '\u0CA5': 'th', '\u0CA6': 'd', '\u0CA7': 'dh', '\u0CA8': 'n',
  '\u0CAA': 'p', '\u0CAB': 'ph', '\u0CAC': 'b', '\u0CAD': 'bh', '\u0CAE': 'm',
  '\u0CAF': 'y', '\u0CB0': 'r', '\u0CB1': 'r', '\u0CB2': 'l', '\u0CB3': 'l',
  '\u0CB5': 'v', '\u0CB6': 'sh', '\u0CB7': 'sh', '\u0CB8': 's', '\u0CB9': 'h',
  '\u0CDE': 'l',
};

const KN_MATRAS = {
  '\u0CBE': 'aa', '\u0CBF': 'i', '\u0CC0': 'ee', '\u0CC1': 'u', '\u0CC2': 'oo',
  '\u0CC3': 'ri', '\u0CC4': 'ri', '\u0CC6': 'e', '\u0CC7': 'ee', '\u0CC8': 'ai',
  '\u0CCA': 'o', '\u0CCB': 'oo', '\u0CCC': 'au',
};

const KN_DIGITS = {
  '\u0CE6': '0', '\u0CE7': '1', '\u0CE8': '2', '\u0CE9': '3', '\u0CEA': '4',
  '\u0CEB': '5', '\u0CEC': '6', '\u0CED': '7', '\u0CEE': '8', '\u0CEF': '9',
};

const DEVA_VIRAMA = '\u094D';
const DEVA_NUKTA = '\u093C';
const DEVA_ANUSVARA = '\u0902';
const DEVA_CHANDRABINDU = '\u0901';
const DEVA_VISARGA = '\u0903';

const KN_VIRAMA = '\u0CCD';
const KN_ANUSVARA = '\u0C82';
const KN_VISARGA = '\u0C83';

const DEVA_NUKTA_MAP = {
  '\u0915': 'q', '\u0916': 'kh', '\u0917': 'gh', '\u091C': 'z',
  '\u0921': 'd', '\u0922': 'dh', '\u092B': 'f',
};

const ZW_CHARS = /[\u200C\u200D\uFEFF]/g;

export function transliterateToLatin(input) {
  const s = String(input || '').replace(ZW_CHARS, '');
  let out = '';
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    const next = s[i + 1];

    // Devanagari digits / Kannada digits
    if (DEVA_DIGITS[ch]) {
      out += DEVA_DIGITS[ch];
      i++;
      continue;
    }
    if (KN_DIGITS[ch]) {
      out += KN_DIGITS[ch];
      i++;
      continue;
    }

    // Devanagari consonants
    if (DEVA_CONSONANTS[ch]) {
      let base = DEVA_CONSONANTS[ch];
      let j = i + 1;
      if (s[j] === DEVA_NUKTA) {
        if (DEVA_NUKTA_MAP[ch]) base = DEVA_NUKTA_MAP[ch];
        j++;
      }
      if (s[j] === DEVA_VIRAMA) {
        out += base;
        i = j + 1;
        continue;
      }
      if (DEVA_MATRAS[s[j]]) {
        out += base + DEVA_MATRAS[s[j]];
        i = j + 1;
        continue;
      }
      // Drop word-final inherent schwa in Devanagari (e.g. "रोहन" -> "rohan", "जयनगर" -> "jayanagar").
      const after = s[j];
      const atWordEnd = after === undefined || /[\s,.;:!?।॥\-()'"\/]/.test(after);
      out += atWordEnd ? base : base + 'a';
      i = j;
      continue;
    }

    if (DEVA_VOWELS[ch]) {
      out += DEVA_VOWELS[ch];
      i++;
      continue;
    }
    if (ch === DEVA_ANUSVARA || ch === DEVA_CHANDRABINDU) {
      out += 'n';
      i++;
      continue;
    }
    if (ch === DEVA_VISARGA) {
      out += 'h';
      i++;
      continue;
    }
    if (ch === DEVA_VIRAMA || ch === DEVA_NUKTA) {
      i++;
      continue;
    }

    // Kannada consonants
    if (KN_CONSONANTS[ch]) {
      const base = KN_CONSONANTS[ch];
      if (next === KN_VIRAMA) {
        out += base;
        i += 2;
        continue;
      }
      if (KN_MATRAS[next]) {
        out += base + KN_MATRAS[next];
        i += 2;
        continue;
      }
      out += base + 'a';
      i++;
      continue;
    }

    if (KN_VOWELS[ch]) {
      out += KN_VOWELS[ch];
      i++;
      continue;
    }
    if (ch === KN_ANUSVARA) {
      out += 'n';
      i++;
      continue;
    }
    if (ch === KN_VISARGA) {
      out += 'h';
      i++;
      continue;
    }
    if (ch === KN_VIRAMA) {
      i++;
      continue;
    }

    // Devanagari danda punctuation -> space
    if (ch === '\u0964' || ch === '\u0965') {
      out += ' ';
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}
