import { transliterateToLatin } from './transliterate.js';

export const STOP_WORDS = new Set([
  // English
  'the', 'a', 'an', 'at', 'in', 'on', 'of', 'to', 'for', 'we', 'are', 'is', 'was',
  'were', 'playing', 'played', 'play', 'today', 'this', 'that', 'it', 'its', 'my',
  'our', 'ground', 'field', 'stadium', 'pitch', 'park', 'scored', 'score', 'goal',
  'goals', 'last', 'week', 'against', 'team', 'fc', 'epc', 'efsi', 'united', 'club',
  'yes', 'no', 'yeah', 'yep', 'nah', 'i', 'think', 'he', 'she', 'they', 'by', 'from',
  'half', 'match', 'game', 'right', 'now', 'um', 'uh', 'sir', 'coach',
  // Hindi transliterated
  'hum', 'ham', 'aaj', 'aj', 'mein', 'men', 'me', 'par', 'pe', 'ne', 'ko', 'ka',
  'ki', 'ke', 'se', 'hai', 'hain', 'tha', 'thi', 'the', 'khel', 'rahe', 'kiya',
  'maidaan', 'maidan', 'graund', 'ground', 'gol', 'go', 'ne', 'ya', 'aur', 'ji',
  'pichhle', 'pichle', 'hafte', 'khilaf', 'teem', 'tim',
  // Kannada transliterated
  'naavu', 'navu', 'namma', 'indu', 'eega', 'iga', 'naale', 'maidana', 'maidanadalli',
  'dalli', 'alli', 'lli', 'hodeda', 'hodedaru', 'aadi', 'aaduttiddeve', 'aadideve',
  'golu', 'pandya', 'viruddha', 'tanda', 'sir', 'anna', 'guru',
]);

export function normalizeText(input) {
  const latin = transliterateToLatin(String(input || ''));
  return latin
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripIndicSuffixes(word) {
  let w = String(word || '');
  if (w.length <= 5) return w;
  const suffixes = ['dalli', 'nalli', 'alli', 'inda'];
  for (const suf of suffixes) {
    if (w.length - suf.length >= 4 && w.endsWith(suf)) {
      w = w.slice(0, -suf.length);
      break;
    }
  }
  return w;
}

export function removeStopWords(tokens) {
  return tokens
    .map(stripIndicSuffixes)
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t));
}

export function phoneticKey(word) {
  let w = String(word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!w) return '';

  // Normalize common transliteration variants across Kannada, Devanagari, and English
  w = w
    .replace(/chh/g, 'c')
    .replace(/ch/g, 'c')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/jh/g, 'j')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/ph/g, 'f')
    .replace(/bh/g, 'b')
    .replace(/sh/g, 's')
    .replace(/zh/g, 'z')
    .replace(/w/g, 'v')
    .replace(/q/g, 'k')
    .replace(/aa/g, 'a')
    .replace(/ee|ii/g, 'i')
    .replace(/oo|uu/g, 'u')
    .replace(/ou|au/g, 'o')
    .replace(/ei|ai/g, 'e')
    .replace(/([a-z])\1+/g, '$1');

  // Drop trailing unstressed vowel 'a' (e.g. "jayanagara" vs "jayanagar", "koramangala" preserved consistently)
  if (w.length > 4 && w.endsWith('a')) {
    w = w.slice(0, -1);
  }
  return w;
}

export function levenshteinDistance(a, b) {
  const s = String(a || '');
  const t = String(b || '');
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = new Array(t.length + 1);
  const curr = new Array(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

export function levenshteinSimilarity(a, b) {
  const s = String(a || '');
  const t = String(b || '');
  const maxLen = Math.max(s.length, t.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(s, t) / maxLen;
}

export function fuzzyTokenMatch(a, b, threshold = 0.76) {
  const pa = phoneticKey(a);
  const pb = phoneticKey(b);
  if (!pa || !pb) return false;
  if (pa === pb) return true;
  if (pa.length >= 3 && pb.length >= 3) {
    return levenshteinSimilarity(pa, pb) >= threshold;
  }
  return false;
}

export function contentTokens(text) {
  const norm = normalizeText(text);
  if (!norm) return [];
  const rawTokens = norm.split(' ').filter(Boolean);
  const filtered = removeStopWords(rawTokens);
  return filtered.length > 0 ? filtered : rawTokens;
}
