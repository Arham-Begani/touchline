import { QUESTION_BY_ID } from '../clinical/questions.js';
import { formatIst } from './watcher.js';

/**
 * Scrubs any accidental phone numbers (8-15 digits with optional +, spaces, hyphens)
 * while preserving 108, match scores (2-1), formatted dates, and 64-hex SHA-256 hashes.
 */
export function redactPhoneNumbers(input) {
  if (typeof input !== 'string') return input;
  // Never scrub pure 64-char hex hashes
  if (/^[0-9a-f]{64}$/i.test(input.trim())) return input;
  return input.replace(/(?<!\w)(?:\+?\d[\d\s\-()]{6,}\d)(?!\w)/g, (match) => {
    const digits = match.replace(/\D/g, '');
    // Preserve emergency number 108 or short scores/years (< 8 digits)
    if (digits.length >= 8 && digits.length <= 15) {
      return '[PHONE_REDACTED]';
    }
    return match;
  });
}

function sanitizeDeep(value) {
  if (typeof value === 'string') return redactPhoneNumbers(value);
  if (Array.isArray(value)) return value.map(sanitizeDeep);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) {
      const lower = key.toLowerCase();
      if (['phone', 'phonenumber', 'from', 'to', 'callerphone', 'parentphone', 'msisdn'].includes(lower)) {
        continue; // Drop phone fields completely
      }
      out[key] = sanitizeDeep(value[key]);
    }
    return out;
  }
  return value;
}

/**
 * Scribe Agent: writes the printable doctor's record with every question,
 * exact words heard, outcome, overruled AI notes, zero phone numbers,
 * and SHA-256 seal check.
 * May emit only `seal`.
 */
export function createScribeAgent({
  bus,
  recordId = 'TL-REC-DEMO',
  teamName = 'Bengaluru South U-14 (Demo Team)',
  getMatchedPlayer = () => null,
  getFamilySchedule = () => [],
  getAlerts = () => [],
  clock = () => Date.now(),
}) {
  let latestRecord = null;
  let donePayload = null;
  let refPayload = null;

  bus.on('outcome', (entry) => {
    refPayload = entry.payload;
  });

  function buildRecord() {
    const verify = bus.verify();
    const player = getMatchedPlayer();

    const askedByKey = new Map();
    const heardByKey = new Map();
    const readings = [];
    const refusedEntries = [];
    const signs = [];

    for (const entry of bus.entries) {
      if (entry.status === 'refused') {
        refusedEntries.push({
          seq: entry.seq,
          agent: entry.agent,
          type: entry.type,
          reason: entry.reason,
        });
        continue;
      }
      if (entry.type === 'ask') {
        askedByKey.set(`${entry.payload.questionId}::${entry.payload.attempt}`, entry.payload);
      } else if (entry.type === 'heard') {
        heardByKey.set(`${entry.payload.questionId}::${entry.payload.attempt}`, entry.payload);
      } else if (entry.type === 'reading') {
        readings.push(entry.payload);
      } else if (entry.type === 'sign') {
        signs.push(entry.payload);
      } else if (entry.type === 'outcome') {
        refPayload = entry.payload;
      }
    }

    const transcriptRows = readings.map((r) => {
      const key = `${r.questionId}::${r.attempt}`;
      const ask = askedByKey.get(key);
      const heard = heardByKey.get(key);
      const meta = QUESTION_BY_ID[r.questionId];
      return {
        questionId: r.questionId,
        label: meta?.shortLabel?.en || r.questionId,
        attempt: r.attempt,
        speaker: ask?.speaker || meta?.speaker || 'coach',
        questionText: ask?.text || '',
        exactWordsHeard: heard ? (heard.silence ? '[silence]' : heard.text) : r.rawText || '[none]',
        reading: r.value,
        source: r.source,
        overruled: r.overruled || null,
        evidence: r.evidence || null,
      };
    });

    const record = sanitizeDeep({
      recordId,
      generatedAt: formatIst(clock()),
      teamName,
      playerName: player ? `${player.name} (#${player.jersey})` : 'Unmatched / not recorded',
      parentLanguage: player?.parentLang || donePayload?.lang || 'en',
      lang: donePayload?.lang || 'en',
      outcome: donePayload?.outcome || 'REMOVE',
      examinerOutcome: donePayload?.examinerOutcome || 'REMOVE',
      refereeOutcome: donePayload?.refereeOutcome || refPayload?.outcome || 'REMOVE',
      disagreement: Boolean(donePayload?.disagreement),
      reasons: donePayload?.reasons || [],
      signs,
      rows: transcriptRows,
      refusedEntries,
      overruledCount: transcriptRows.filter((row) => row.overruled).length,
      familySchedule: getFamilySchedule(),
      alerts: getAlerts(),
      seal: {
        verified: verify.ok,
        statusText: verify.ok
          ? 'Seal checked: no entry has been changed'
          : `Seal BROKEN at entry #${verify.seq}: ${verify.reason}`,
        headHash: verify.headHash || bus.headHash,
        entryCount: bus.entries.length,
        brokenIndex: verify.brokenIndex,
      },
      disclaimers: [
        'Not a medical device. Touchline does not diagnose concussion.',
        'Only a qualified doctor can clear a player to return to sport.',
        'Zero phone numbers are stored on this record.',
        'Synthetic demo team data — no real children or phone numbers.',
      ],
    });
    // Restore non-phone identifiers after sanitizeDeep
    record.recordId = recordId;
    record.seal.headHash = verify.headHash || bus.headHash;
    latestRecord = record;
    return record;
  }

  bus.on('done', (entry) => {
    donePayload = entry.payload;
    const preSeal = buildRecord();
    bus.emit('Scribe', 'seal', {
      recordId,
      headHash: bus.headHash,
      entryCount: bus.entries.length + 1,
      traceVerified: preSeal.seal.verified,
    });
    // Refresh snapshot after seal entry is chained into the Bus.
    buildRecord();
  });

  // Update record snapshot whenever family alerts/cancels occur after done.
  bus.on('alert', () => {
    if (donePayload) buildRecord();
  });
  bus.on('cancel', () => {
    if (donePayload) buildRecord();
  });

  return {
    getRecord: () => latestRecord || buildRecord(),
    refreshRecord: () => buildRecord(),
  };
}
