import { decide, stricterOutcome } from '../clinical/decide.js';
import {
  CLINICAL_QUESTION_IDS,
  FAMILY_OUTCOME_SCRIPTS,
  FAMILY_QUESTIONS,
  OUTCOME_SCRIPTS,
  QUESTION_BY_ID,
  TOUCHLINE_QUESTIONS,
  normalizeLang,
} from '../clinical/questions.js';

/**
 * Examiner Agent: asks fixed questions in order, retries once on unclear answers,
 * skips inapplicable questions on emergency stop or hang-up, takes the stricter
 * of its own outcome and Referee's outcome, and ends the check.
 * May emit only `ask`, `skip`, and `done`.
 */
export function createExaminerAgent({
  bus,
  mode = 'touchline',
  lang = 'en',
  rosterPlayers = [],
  lastMatch = {},
}) {
  let currentLang = normalizeLang(lang);
  const questions = mode === 'family' ? FAMILY_QUESTIONS : TOUCHLINE_QUESTIONS;

  let index = 0;
  let attempt = 1;
  let finished = false;
  let dropped = false;
  const finalReadings = {};
  const coachFacts = {
    venue: null,
    half: null,
    lastScorer: null,
  };
  let matchedPlayer = null;
  let lastRefereeOutcome = null;
  let currentQuestion = null;
  let lastOutcome = null;
  let lastFamilyResult = null;

  bus.on('outcome', (entry) => {
    if (!lastRefereeOutcome) {
      lastRefereeOutcome = entry.payload;
      return;
    }
    const stricter = stricterOutcome(lastRefereeOutcome.outcome, entry.payload.outcome);
    if (stricter !== lastRefereeOutcome.outcome) {
      lastRefereeOutcome = entry.payload;
    }
  });

  function setLanguage(newLang) {
    currentLang = normalizeLang(newLang);
    return currentLang;
  }

  function getExpected(questionId) {
    if (questionId === 'orient_venue') return { venue: coachFacts.venue };
    if (questionId === 'orient_half') return { half: coachFacts.half };
    if (questionId === 'orient_last_scorer') return { lastScorer: coachFacts.lastScorer };
    if (questionId === 'orient_last_opponent') {
      return {
        opponent: lastMatch.opponent,
        opponentAliases: lastMatch.opponentAliases || [],
      };
    }
    if (questionId === 'orient_last_win') return { won: lastMatch.won };
    return {};
  }

  function getQuestionMeta(questionId) {
    return (
      questions.find((q) => q.id === questionId) ||
      QUESTION_BY_ID[questionId] ||
      null
    );
  }

  function askCurrent({ isRetry = false } = {}) {
    if (finished || index >= questions.length) return null;
    const q = questions[index];
    currentQuestion = q;
    const text = isRetry && q.retryText ? q.retryText[currentLang] : q.text[currentLang];
    return bus.emit('Examiner', 'ask', {
      questionId: q.id,
      attempt,
      lang: currentLang,
      text,
      speaker: q.speaker,
      part: q.part || 0,
    });
  }

  function start() {
    if (finished) return null;
    index = 0;
    attempt = 1;
    return askCurrent({ isRetry: false });
  }

  function repeatCurrent() {
    if (finished || !currentQuestion) return null;
    return askCurrent({ isRetry: attempt > 1 });
  }

  function skipRemaining(reason) {
    for (let i = index + 1; i < questions.length; i++) {
      const q = questions[i];
      if (finalReadings[q.id] === undefined) {
        bus.emit('Examiner', 'skip', {
          questionId: q.id,
          reason,
        });
      }
    }
  }

  function finishTouchline({ emergencyStop = false } = {}) {
    if (finished) return lastOutcome;
    finished = true;

    if (emergencyStop) {
      skipRemaining('emergency_stop');
    } else if (dropped) {
      skipRemaining('call_dropped');
    }

    const examinerDecision = decide({ readings: finalReadings, dropped });
    const refOutcome = lastRefereeOutcome ? lastRefereeOutcome.outcome : examinerDecision.outcome;
    const finalOutcome = stricterOutcome(examinerDecision.outcome, refOutcome);
    const disagreement = examinerDecision.outcome !== refOutcome;

    const reasons = [...examinerDecision.reasons];
    if (lastRefereeOutcome && Array.isArray(lastRefereeOutcome.reasons)) {
      for (const r of lastRefereeOutcome.reasons) {
        if (!reasons.includes(r)) reasons.push(r);
      }
    }

    lastOutcome = {
      outcome: finalOutcome,
      examinerOutcome: examinerDecision.outcome,
      refereeOutcome: refOutcome,
      disagreement,
      reasons,
      spoken: OUTCOME_SCRIPTS[finalOutcome][currentLang],
      matchedPlayer,
      coachFacts: { ...coachFacts },
      finalReadings: { ...finalReadings },
      dropped,
    };

    bus.emit('Examiner', 'done', {
      outcome: finalOutcome,
      examinerOutcome: examinerDecision.outcome,
      refereeOutcome: refOutcome,
      disagreement,
      reasons,
      lang: currentLang,
    });

    return lastOutcome;
  }

  function finishFamily({ dangerStop = false } = {}) {
    if (finished) return lastFamilyResult;
    finished = true;

    if (dangerStop) {
      skipRemaining('family_danger_stop');
    }

    const dangerVal = finalReadings.family_danger;
    const symVal = finalReadings.family_symptoms;

    let status = 'green';
    let outcome = 'NO_SIGNS_YET';
    const reasons = [];

    if (dangerVal === 'yes' || dangerVal === 'unclear' || (!dropped && dangerVal !== 'no')) {
      status = 'red';
      outcome = 'EMERGENCY';
      reasons.push(dangerVal === 'yes' ? 'Family reported danger sign' : 'Family danger sign answer unclear');
    } else if (dropped) {
      status = 'amber';
      outcome = 'REMOVE';
      reasons.push('Family call dropped before finish');
    } else if (symVal === 'yes' || symVal === 'unclear' || symVal !== 'no') {
      status = 'amber';
      outcome = 'REMOVE';
      reasons.push(symVal === 'yes' ? 'Family reported ongoing/new symptoms' : 'Family symptom answer unclear');
    } else {
      status = 'green';
      outcome = 'NO_SIGNS_YET';
      reasons.push('No signs reported on this family check-in');
    }

    lastFamilyResult = {
      status,
      outcome,
      reasons,
      spoken: FAMILY_OUTCOME_SCRIPTS[status][currentLang],
      finalReadings: { ...finalReadings },
      dropped,
    };

    bus.emit('Examiner', 'done', {
      outcome,
      examinerOutcome: outcome,
      refereeOutcome: outcome,
      disagreement: false,
      reasons,
      lang: currentLang,
    });

    return lastFamilyResult;
  }

  function handleReading(entry) {
    if (finished) return;
    const q = questions[index];
    if (!q || entry.payload.questionId !== q.id) return;

    const val = entry.payload.value;

    // Retry once on unclear answers (for danger, obs, orient, sym, player_name, coach_fact)
    if (val === 'unclear' && attempt < 2) {
      attempt = 2;
      askCurrent({ isRetry: true });
      return;
    }

    finalReadings[q.id] = val;

    if (mode === 'family') {
      if (q.id === 'family_danger' && (val === 'yes' || val === 'unclear')) {
        finishFamily({ dangerStop: true });
        return;
      }
      index++;
      attempt = 1;
      if (index >= questions.length) {
        finishFamily({ dangerStop: false });
      } else {
        askCurrent({ isRetry: false });
      }
      return;
    }

    // Touchline mode
    if (q.id === 'player_name') {
      matchedPlayer = rosterPlayers.find((p) => p.id === val) || null;
    } else if (q.id === 'coach_venue') {
      coachFacts.venue = val === 'unclear' ? null : entry.payload.rawText || val;
    } else if (q.id === 'coach_half') {
      coachFacts.half = val;
    } else if (q.id === 'coach_last_scorer') {
      coachFacts.lastScorer = val;
    }

    if (q.id === 'danger_signs' && (val === 'yes' || val === 'unclear')) {
      finishTouchline({ emergencyStop: true });
      return;
    }

    index++;
    attempt = 1;
    if (index >= questions.length) {
      finishTouchline({ emergencyStop: false });
    } else {
      askCurrent({ isRetry: false });
    }
  }

  function handleHangup() {
    if (finished) return;
    dropped = true;
    // If current question wasn't recorded yet, mark it skipped too.
    const q = questions[index];
    if (q && finalReadings[q.id] === undefined) {
      bus.emit('Examiner', 'skip', {
        questionId: q.id,
        reason: 'call_dropped',
      });
    }
    if (mode === 'family') {
      finishFamily({ dangerStop: false });
    } else {
      finishTouchline({ emergencyStop: false });
    }
  }

  bus.on('reading', handleReading);
  bus.on('hangup', handleHangup);

  return {
    start,
    repeatCurrent,
    setLanguage,
    getLanguage: () => currentLang,
    getExpected,
    getQuestionMeta,
    getCurrentQuestion: () => currentQuestion,
    getCurrentAttempt: () => attempt,
    isFinished: () => finished,
    getMatchedPlayer: () => matchedPlayer,
    getCoachFacts: () => ({ ...coachFacts }),
    getLastOutcome: () => lastOutcome,
    getLastFamilyResult: () => lastFamilyResult,
    clinicalCount: CLINICAL_QUESTION_IDS.length,
  };
}
