import { canonicalJson, deepClone } from './canonical.js';
import { sha256Hex as defaultSha256Hex } from './sha256-node.js';

export const GENESIS_HASH = '0'.repeat(64);

export const AGENTS = Object.freeze([
  'Line',
  'Examiner',
  'Interpreter',
  'Referee',
  'Watcher',
  'Scribe',
]);

export const ALLOWED_EMISSIONS = Object.freeze({
  Line: Object.freeze(['heard', 'hangup']),
  Examiner: Object.freeze(['ask', 'skip', 'done']),
  Interpreter: Object.freeze(['reading']),
  Referee: Object.freeze(['sign', 'outcome']),
  Watcher: Object.freeze(['plan', 'alert', 'cancel']),
  Scribe: Object.freeze(['seal']),
});

export const OUTCOMES = Object.freeze(['EMERGENCY', 'REMOVE', 'NO_SIGNS_YET']);

const QUESTION_TYPES = new Set(['yes_no', 'player_name', 'coach_fact', 'orientation']);
const READING_SOURCES = new Set(['rules', 'model', 'model_overruled']);
const SPEAKERS = new Set(['coach', 'player', 'parent']);
const SIGN_CATEGORIES = new Set(['danger', 'observed', 'orientation', 'symptom', 'dropped']);
const ALERT_TARGETS = new Set(['hospital_108', 'coach_sms']);

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isPositiveInt(v) {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function checkShape(type, payload) {
  if (!isPlainObject(payload)) {
    return 'payload must be a plain object';
  }
  switch (type) {
    case 'heard': {
      if (!isNonEmptyString(payload.questionId)) return 'heard.questionId must be a non-empty string';
      if (!isPositiveInt(payload.attempt)) return 'heard.attempt must be a positive integer';
      if (typeof payload.text !== 'string') return 'heard.text must be a string';
      if (payload.silence !== undefined && typeof payload.silence !== 'boolean') {
        return 'heard.silence must be a boolean';
      }
      if (payload.text.trim().length === 0 && payload.silence !== true) {
        return 'heard must contain non-empty text or silence: true';
      }
      return null;
    }
    case 'hangup': {
      if (!isNonEmptyString(payload.reason)) return 'hangup.reason must be a non-empty string';
      return null;
    }
    case 'ask': {
      if (!isNonEmptyString(payload.questionId)) return 'ask.questionId must be a non-empty string';
      if (!isPositiveInt(payload.attempt)) return 'ask.attempt must be a positive integer';
      if (!isNonEmptyString(payload.lang)) return 'ask.lang must be a non-empty string';
      if (!isNonEmptyString(payload.text)) return 'ask.text must be a non-empty string';
      if (!SPEAKERS.has(payload.speaker)) return 'ask.speaker must be coach, player, or parent';
      if (payload.part !== undefined && (typeof payload.part !== 'number' || payload.part < 0)) {
        return 'ask.part must be a non-negative number';
      }
      return null;
    }
    case 'skip': {
      if (!isNonEmptyString(payload.questionId)) return 'skip.questionId must be a non-empty string';
      if (!isNonEmptyString(payload.reason)) return 'skip.reason must be a non-empty string';
      return null;
    }
    case 'done': {
      if (!OUTCOMES.includes(payload.outcome)) return 'done.outcome must be one of the 3 fixed outcomes';
      if (!OUTCOMES.includes(payload.examinerOutcome)) return 'done.examinerOutcome must be a valid outcome';
      if (!OUTCOMES.includes(payload.refereeOutcome)) return 'done.refereeOutcome must be a valid outcome';
      if (typeof payload.disagreement !== 'boolean') return 'done.disagreement must be a boolean';
      if (!Array.isArray(payload.reasons) || !payload.reasons.every((r) => typeof r === 'string')) {
        return 'done.reasons must be a string array';
      }
      if (!isNonEmptyString(payload.lang)) return 'done.lang must be a non-empty string';
      return null;
    }
    case 'reading': {
      if (!isNonEmptyString(payload.questionId)) return 'reading.questionId must be a non-empty string';
      if (!isPositiveInt(payload.attempt)) return 'reading.attempt must be a positive integer';
      if (!QUESTION_TYPES.has(payload.questionType)) return 'reading.questionType is invalid';
      if (!isNonEmptyString(payload.value)) return 'reading.value must be a non-empty string';
      if (!READING_SOURCES.has(payload.source)) return 'reading.source must be rules, model, or model_overruled';
      if (payload.evidence !== undefined && typeof payload.evidence !== 'string') {
        return 'reading.evidence must be a string';
      }
      if (payload.overruled !== undefined && typeof payload.overruled !== 'string') {
        return 'reading.overruled must be a string';
      }
      if (payload.source === 'model_overruled' && !isNonEmptyString(payload.overruled)) {
        return 'reading.overruled reason is required when source is model_overruled';
      }
      return null;
    }
    case 'sign': {
      if (!isNonEmptyString(payload.questionId)) return 'sign.questionId must be a non-empty string';
      if (!SIGN_CATEGORIES.has(payload.category)) return 'sign.category is invalid';
      if (!isNonEmptyString(payload.value)) return 'sign.value must be a non-empty string';
      if (!isNonEmptyString(payload.reason)) return 'sign.reason must be a non-empty string';
      return null;
    }
    case 'outcome': {
      if (!OUTCOMES.includes(payload.outcome)) return 'outcome.outcome must be one of the 3 fixed outcomes';
      if (!Array.isArray(payload.reasons) || !payload.reasons.every((r) => typeof r === 'string')) {
        return 'outcome.reasons must be a string array';
      }
      if (typeof payload.signCount !== 'number' || !Number.isInteger(payload.signCount) || payload.signCount < 0) {
        return 'outcome.signCount must be a non-negative integer';
      }
      return null;
    }
    case 'plan': {
      if (!Array.isArray(payload.schedule)) return 'plan.schedule must be an array';
      for (const item of payload.schedule) {
        if (!isPlainObject(item)) return 'plan.schedule items must be objects';
        if (!isNonEmptyString(item.id)) return 'plan.schedule item.id must be a non-empty string';
        if (!isNonEmptyString(item.slot)) return 'plan.schedule item.slot must be a non-empty string';
        if (!isNonEmptyString(item.label)) return 'plan.schedule item.label must be a non-empty string';
        if (typeof item.scheduledAt !== 'number') return 'plan.schedule item.scheduledAt must be a number';
        if (typeof item.delaySimMs !== 'number') return 'plan.schedule item.delaySimMs must be a number';
        if (!isNonEmptyString(item.lang)) return 'plan.schedule item.lang must be a non-empty string';
      }
      return null;
    }
    case 'alert': {
      if (payload.severity !== 'EMERGENCY') return 'alert.severity must be EMERGENCY';
      if (!ALERT_TARGETS.has(payload.target)) return 'alert.target must be hospital_108 or coach_sms';
      if (!isNonEmptyString(payload.message)) return 'alert.message must be a non-empty string';
      return null;
    }
    case 'cancel': {
      if (!Array.isArray(payload.cancelledCallIds) || !payload.cancelledCallIds.every((id) => typeof id === 'string')) {
        return 'cancel.cancelledCallIds must be a string array';
      }
      if (!isNonEmptyString(payload.reason)) return 'cancel.reason must be a non-empty string';
      return null;
    }
    case 'seal': {
      if (!isNonEmptyString(payload.recordId)) return 'seal.recordId must be a non-empty string';
      if (!isNonEmptyString(payload.headHash)) return 'seal.headHash must be a non-empty string';
      if (typeof payload.entryCount !== 'number' || !Number.isInteger(payload.entryCount) || payload.entryCount < 0) {
        return 'seal.entryCount must be a non-negative integer';
      }
      if (typeof payload.traceVerified !== 'boolean') return 'seal.traceVerified must be a boolean';
      return null;
    }
    default:
      return `unknown message type: ${type}`;
  }
}

function evidenceWordsInHeard(evidence, heardText) {
  if (!isNonEmptyString(evidence) || !isNonEmptyString(heardText)) return false;
  const cleanWord = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const heardLower = heardText.toLowerCase();
  const heardSet = new Set(
    heardLower
      .split(/\s+/u)
      .map(cleanWord)
      .filter(Boolean)
  );
  const evWords = evidence
    .trim()
    .split(/\s+/u)
    .map(cleanWord)
    .filter(Boolean);
  if (evWords.length === 0) return false;
  return evWords.every((w) => heardSet.has(w) || heardLower.includes(w));
}

export function buildEntryBody(entry) {
  return canonicalJson({
    seq: entry.seq,
    ts: entry.ts,
    sessionId: entry.sessionId,
    agent: entry.agent,
    type: entry.type,
    status: entry.status,
    reason: entry.reason ?? null,
    payload: entry.payload,
  });
}

export function verifyTrace(entries, hashFn = defaultSha256Hex) {
  if (!Array.isArray(entries)) {
    return { ok: false, brokenIndex: 0, seq: 0, reason: 'trace is not an array' };
  }
  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object') {
      return { ok: false, brokenIndex: i, seq: i + 1, reason: 'entry is not an object' };
    }
    if (entry.seq !== i + 1) {
      return { ok: false, brokenIndex: i, seq: entry.seq, reason: `sequence mismatch: expected ${i + 1}, got ${entry.seq}` };
    }
    if (entry.prev !== expectedPrev) {
      return { ok: false, brokenIndex: i, seq: entry.seq, reason: 'prev hash link broken' };
    }
    const recomputed = hashFn(entry.prev + buildEntryBody(entry));
    if (entry.hash !== recomputed) {
      return { ok: false, brokenIndex: i, seq: entry.seq, reason: 'entry hash does not match contents' };
    }
    expectedPrev = entry.hash;
  }
  return {
    ok: true,
    brokenIndex: -1,
    count: entries.length,
    headHash: entries.length === 0 ? GENESIS_HASH : entries[entries.length - 1].hash,
  };
}

export class Bus {
  constructor({ sessionId = 'touchline-session', hashFn = defaultSha256Hex, clock = () => Date.now() } = {}) {
    this.sessionId = sessionId;
    this.hashFn = hashFn;
    this.clock = clock;
    this.entries = [];
    this._subscribers = new Map();
    this._traceListeners = new Set();
    this._heardByKey = new Map();
  }

  on(type, handler) {
    if (!this._subscribers.has(type)) {
      this._subscribers.set(type, new Set());
    }
    this._subscribers.get(type).add(handler);
    return () => this._subscribers.get(type)?.delete(handler);
  }

  onTrace(handler) {
    this._traceListeners.add(handler);
    return () => this._traceListeners.delete(handler);
  }

  get headHash() {
    return this.entries.length === 0 ? GENESIS_HASH : this.entries[this.entries.length - 1].hash;
  }

  getEntries() {
    return deepClone(this.entries);
  }

  verify() {
    return verifyTrace(this.entries, this.hashFn);
  }

  emit(agent, type, rawPayload) {
    const payload = deepClone(rawPayload);
    const refusal = this._validate(agent, type, payload);
    const status = refusal ? 'refused' : 'accepted';
    const seq = this.entries.length + 1;
    const prev = this.headHash;
    const entry = {
      seq,
      ts: this.clock(),
      sessionId: this.sessionId,
      agent: String(agent),
      type: String(type),
      status,
      reason: refusal || null,
      payload,
      prev,
      hash: '',
    };
    entry.hash = this.hashFn(prev + buildEntryBody(entry));
    this.entries.push(entry);

    if (status === 'accepted' && type === 'heard') {
      const key = `${payload.questionId}::${payload.attempt}`;
      this._heardByKey.set(key, deepClone(payload));
    }

    // Notify trace monitors for BOTH accepted and refused entries.
    for (const listener of this._traceListeners) {
      listener(deepClone(entry));
    }

    // Notify agent subscribers ONLY for accepted entries.
    if (status === 'accepted') {
      const handlers = this._subscribers.get(type);
      if (handlers) {
        for (const handler of [...handlers]) {
          handler(deepClone(entry));
        }
      }
      const wildcard = this._subscribers.get('*');
      if (wildcard) {
        for (const handler of [...wildcard]) {
          handler(deepClone(entry));
        }
      }
    }

    return deepClone(entry);
  }

  _validate(agent, type, payload) {
    const allowed = ALLOWED_EMISSIONS[agent];
    if (!allowed) {
      return `unknown_agent:${agent}`;
    }
    if (!allowed.includes(type)) {
      return `unauthorized_emission:${agent}_cannot_emit_${type}`;
    }

    const shapeErr = checkShape(type, payload);
    if (shapeErr) {
      return `invalid_shape:${shapeErr}`;
    }

    if (type === 'reading') {
      const key = `${payload.questionId}::${payload.attempt}`;
      const heard = this._heardByKey.get(key);
      if (!heard) {
        return 'no_heard_for_question';
      }
      if (payload.questionType === 'yes_no' && payload.source === 'model' && payload.value === 'no') {
        return 'model_cannot_say_no';
      }
      if (
        payload.questionType === 'orientation' &&
        payload.source === 'model' &&
        payload.value === 'correct'
      ) {
        if (!evidenceWordsInHeard(payload.evidence, heard.text)) {
          return 'missing_or_unheard_orientation_evidence';
        }
      }
    }

    return null;
  }
}
