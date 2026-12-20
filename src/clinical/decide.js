import { OUTCOMES } from '../bus/bus.js';
import { QUESTION_BY_ID, TOUCHLINE_QUESTIONS } from './questions.js';

const SEVERITY = Object.freeze({
  NO_SIGNS_YET: 0,
  REMOVE: 1,
  EMERGENCY: 2,
});

export function stricterOutcome(a, b) {
  const rankA = SEVERITY[a] ?? -1;
  const rankB = SEVERITY[b] ?? -1;
  if (rankA < 0 && rankB < 0) return 'REMOVE';
  return rankA >= rankB ? a : b;
}

const OBSERVED_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === 'observed').map((q) => q.id);
const ORIENTATION_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === 'orientation').map((q) => q.id);
const SYMPTOM_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === 'symptom').map((q) => q.id);

function labelFor(questionId) {
  return QUESTION_BY_ID[questionId]?.shortLabel?.en || questionId;
}

/**
 * Pure deterministic clinical decision function.
 * Never returns a fourth outcome. Never says a child is fine.
 *
 * Rules:
 *   - Danger yes or unclear -> EMERGENCY.
 *   - Any observed sign yes or unclear -> sign.
 *   - Any orientation answer wrong, dont_know, or unclear -> sign.
 *   - Any symptom yes or unclear -> sign.
 *   - Call dropped before the end -> REMOVE.
 *   - Any sign -> REMOVE. Otherwise -> NO_SIGNS_YET.
 */
export function decide(record) {
  const readings = (record && record.readings) || {};
  const dropped = Boolean(record && record.dropped);
  const signs = [];

  const dangerVal = readings.danger_signs;
  if (dangerVal === 'yes') {
    signs.push({
      questionId: 'danger_signs',
      category: 'danger',
      value: 'yes',
      label: 'Danger sign reported',
    });
    return {
      outcome: OUTCOMES[0], // EMERGENCY
      signs,
      reasons: ['Danger sign reported'],
    };
  }
  if (dangerVal === 'unclear') {
    signs.push({
      questionId: 'danger_signs',
      category: 'danger',
      value: 'unclear',
      label: 'Danger sign answer unclear',
    });
    return {
      outcome: OUTCOMES[0], // EMERGENCY
      signs,
      reasons: ['Danger sign answer unclear'],
    };
  }
  if (dangerVal !== 'no' && !dropped) {
    // Missing danger sign reading on a non-dropped check is treated as unclear -> EMERGENCY.
    signs.push({
      questionId: 'danger_signs',
      category: 'danger',
      value: 'unclear',
      label: 'Danger sign not confirmed',
    });
    return {
      outcome: OUTCOMES[0],
      signs,
      reasons: ['Danger sign not confirmed'],
    };
  }

  for (const id of OBSERVED_IDS) {
    const val = readings[id];
    if (val === 'yes') {
      signs.push({
        questionId: id,
        category: 'observed',
        value: 'yes',
        label: `${labelFor(id)}: observed`,
      });
    } else if (val === 'unclear' || (val !== 'no' && !dropped)) {
      signs.push({
        questionId: id,
        category: 'observed',
        value: 'unclear',
        label: `${labelFor(id)}: unclear answer`,
      });
    }
  }

  for (const id of ORIENTATION_IDS) {
    const val = readings[id];
    if (val === 'wrong') {
      signs.push({
        questionId: id,
        category: 'orientation',
        value: 'wrong',
        label: `${labelFor(id)}: wrong answer`,
      });
    } else if (val === 'dont_know') {
      signs.push({
        questionId: id,
        category: 'orientation',
        value: 'dont_know',
        label: `${labelFor(id)}: didn't know`,
      });
    } else if (val === 'unclear' || (val !== 'correct' && !dropped)) {
      signs.push({
        questionId: id,
        category: 'orientation',
        value: 'unclear',
        label: `${labelFor(id)}: unclear answer`,
      });
    }
  }

  for (const id of SYMPTOM_IDS) {
    const val = readings[id];
    if (val === 'yes') {
      signs.push({
        questionId: id,
        category: 'symptom',
        value: 'yes',
        label: `${labelFor(id)}: reported`,
      });
    } else if (val === 'unclear' || (val !== 'no' && !dropped)) {
      signs.push({
        questionId: id,
        category: 'symptom',
        value: 'unclear',
        label: `${labelFor(id)}: unclear answer`,
      });
    }
  }

  if (dropped) {
    signs.push({
      questionId: 'call_dropped',
      category: 'dropped',
      value: 'dropped',
      label: 'Call dropped before check finished',
    });
    return {
      outcome: OUTCOMES[1], // REMOVE
      signs,
      reasons: signs.map((s) => s.label),
    };
  }

  if (signs.length > 0) {
    return {
      outcome: OUTCOMES[1], // REMOVE
      signs,
      reasons: signs.map((s) => s.label),
    };
  }

  return {
    outcome: OUTCOMES[2], // NO_SIGNS_YET
    signs: [],
    reasons: ['No signs detected yet — keep off if in doubt; symptoms can appear up to 72 hours later'],
  };
}
