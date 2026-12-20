import { deepClone } from '../bus/canonical.js';
import { decide } from '../clinical/decide.js';
import { CLINICAL_QUESTION_IDS, QUESTION_BY_ID } from '../clinical/questions.js';

const CLINICAL_SET = new Set(CLINICAL_QUESTION_IDS);

/**
 * Referee Agent: completely independent from Examiner.
 * Subscribes only to Bus messages, builds its own private mirror of final readings,
 * emits `sign` for each positive/unclear clinical finding, and runs decide(mirror)
 * alone to emit `outcome`.
 * May emit only `sign` and `outcome`.
 */
export function createRefereeAgent({ bus, mode = 'touchline' }) {
  // Strictly isolated mirror state — never shared with Examiner.
  const mirror = {
    readings: {},
    dropped: false,
  };
  const resolved = new Set();
  let emittedOutcome = false;

  function maybeEvaluate() {
    if (emittedOutcome || mode !== 'touchline') return;

    const dangerVal = mirror.readings.danger_signs;
    const emergencyNow = dangerVal === 'yes' || dangerVal === 'unclear';
    const allResolved = CLINICAL_QUESTION_IDS.every((id) => resolved.has(id));

    if (!emergencyNow && !mirror.dropped && !allResolved) {
      return;
    }

    const result = decide(deepClone(mirror));
    emittedOutcome = true;
    bus.emit('Referee', 'outcome', {
      outcome: result.outcome,
      reasons: result.reasons,
      signCount: result.signs.length,
    });
  }

  function handleReading(entry) {
    if (mode !== 'touchline') return;
    const { questionId, attempt, questionType, value } = entry.payload;
    if (!CLINICAL_SET.has(questionId)) return;

    // Wait for retry if attempt 1 was unclear.
    if (value === 'unclear' && attempt < 2) return;

    mirror.readings[questionId] = value;
    resolved.add(questionId);

    const q = QUESTION_BY_ID[questionId];
    const label = q?.shortLabel?.en || questionId;

    if (questionId === 'danger_signs' && (value === 'yes' || value === 'unclear')) {
      bus.emit('Referee', 'sign', {
        questionId,
        category: 'danger',
        value,
        reason: value === 'yes' ? 'Danger sign reported' : 'Danger sign answer unclear',
      });
    } else if (questionType === 'yes_no' && (value === 'yes' || value === 'unclear')) {
      bus.emit('Referee', 'sign', {
        questionId,
        category: q?.category === 'observed' ? 'observed' : 'symptom',
        value,
        reason: `${label}: ${value === 'yes' ? 'sign reported' : 'unclear answer'}`,
      });
    } else if (questionType === 'orientation' && (value === 'wrong' || value === 'dont_know' || value === 'unclear')) {
      const desc =
        value === 'wrong' ? 'wrong answer' : value === 'dont_know' ? "didn't know" : 'unclear answer';
      bus.emit('Referee', 'sign', {
        questionId,
        category: 'orientation',
        value,
        reason: `${label}: ${desc}`,
      });
    }

    maybeEvaluate();
  }

  function handleSkip(entry) {
    if (mode !== 'touchline') return;
    const { questionId } = entry.payload;
    if (CLINICAL_SET.has(questionId)) {
      resolved.add(questionId);
      maybeEvaluate();
    }
  }

  function handleHangup() {
    if (mode !== 'touchline') return;
    mirror.dropped = true;
    bus.emit('Referee', 'sign', {
      questionId: 'call_dropped',
      category: 'dropped',
      value: 'dropped',
      reason: 'Call dropped before check finished',
    });
    maybeEvaluate();
  }

  bus.on('reading', handleReading);
  bus.on('skip', handleSkip);
  bus.on('hangup', handleHangup);

  return {
    getMirrorSnapshot: () => deepClone(mirror),
  };
}
