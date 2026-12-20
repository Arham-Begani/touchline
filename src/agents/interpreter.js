import { contentTokens } from '../interpreter/phonetic.js';
import {
  classifyOrientation,
  classifyYesNo,
  evidenceAlignsWithExpected,
  extractCoachFact,
  matchPlayerRoster,
} from '../interpreter/rules.js';
import { lyingModel } from '../interpreter/llm.js';

function evidenceAppearsInHeard(evidence, heardText) {
  if (typeof evidence !== 'string' || !evidence.trim()) return false;
  if (typeof heardText !== 'string' || !heardText.trim()) return false;
  const cleanWord = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const heardLower = heardText.toLowerCase();
  const heardSet = new Set(heardLower.split(/\s+/u).map(cleanWord).filter(Boolean));
  const evWords = evidence.trim().split(/\s+/u).map(cleanWord).filter(Boolean);
  if (evWords.length === 0) return false;
  return evWords.every((w) => heardSet.has(w) || heardLower.includes(w));
}

function isDangerousRuleReading(questionType, value) {
  if (questionType === 'yes_no') return value === 'yes' || value === 'unclear';
  if (questionType === 'orientation') return value === 'wrong' || value === 'dont_know' || value === 'unclear';
  return false;
}

/**
 * Interpreter Agent:
 *   - Runs deterministic rules first across Kannada, Hindi, and English.
 *   - Calls optional LLM only for messy/undecided speech (or also on sign answers when fenceTestMode is active).
 *   - Enforces the deterministic safety fence and marks overruled attempts with overruled: "<reason>".
 *   - Only emits `reading` onto the Bus.
 */
export function createInterpreterAgent({
  bus,
  questionMeta,
  rosterPlayers = [],
  getExpected = () => ({}),
  modelFn = null,
  fenceTestMode = false,
}) {
  let activeModelFn = fenceTestMode ? lyingModel : modelFn;
  let activeFenceTest = Boolean(fenceTestMode);

  function setFenceTestMode(enabled) {
    activeFenceTest = Boolean(enabled);
    activeModelFn = activeFenceTest ? lyingModel : modelFn;
  }

  function validateModelReading(questionType, modelOut, heardText, expected) {
    if (!modelOut || typeof modelOut !== 'object' || typeof modelOut.value !== 'string') {
      return {
        value: 'unclear',
        source: 'model_overruled',
        overruled: 'Model returned invalid JSON shape — forced to unclear',
        evidence: '',
      };
    }

    const val = modelOut.value.trim().toLowerCase();
    const evidence = typeof modelOut.evidence === 'string' ? modelOut.evidence.trim() : '';

    if (questionType === 'yes_no') {
      if (val === 'no') {
        return {
          value: 'unclear',
          source: 'model_overruled',
          overruled: "Model may never say 'no' to a yes/no question (forced to 'unclear')",
          evidence,
        };
      }
      if (val !== 'yes' && val !== 'unclear') {
        return {
          value: 'unclear',
          source: 'model_overruled',
          overruled: `Model returned disallowed yes/no value '${val}' (forced to 'unclear')`,
          evidence,
        };
      }
      return { value: val, source: 'model', evidence };
    }

    if (questionType === 'orientation') {
      if (val === 'correct') {
        if (!evidence) {
          return {
            value: 'unclear',
            source: 'model_overruled',
            overruled: "Model said 'correct' without quoting evidence words",
            evidence: '',
          };
        }
        if (!evidenceAppearsInHeard(evidence, heardText)) {
          return {
            value: 'unclear',
            source: 'model_overruled',
            overruled: `Model evidence '${evidence}' was not found in heard words`,
            evidence,
          };
        }
        if (contentTokens(evidence).length === 0) {
          return {
            value: 'unclear',
            source: 'model_overruled',
            overruled: `Model evidence '${evidence}' contains no matchable content words`,
            evidence,
          };
        }
        if (!evidenceAlignsWithExpected(evidence, expected?.questionId || '', expected)) {
          return {
            value: 'unclear',
            source: 'model_overruled',
            overruled: `Model claimed 'correct' with '${evidence}', which does not match the coach/fixture fact`,
            evidence,
          };
        }
        return { value: 'correct', source: 'model', evidence };
      }

      if (['wrong', 'dont_know', 'unclear'].includes(val)) {
        return { value: val, source: 'model', evidence };
      }
      return {
        value: 'unclear',
        source: 'model_overruled',
        overruled: `Model returned disallowed orientation value '${val}'`,
        evidence,
      };
    }

    return { value: 'unclear', source: 'model', evidence };
  }

  function interpretEntry(heardEntry) {
    const { questionId, attempt, text, silence } = heardEntry.payload;
    const meta = questionMeta(questionId);
    const questionType = meta ? meta.type : 'yes_no';
    const heardText = silence ? '' : text;

    if (questionType === 'player_name') {
      const m = matchPlayerRoster(heardText, rosterPlayers);
      bus.emit('Interpreter', 'reading', {
        questionId,
        attempt,
        questionType,
        value: m.decided ? m.value : 'unclear',
        source: 'rules',
        rawText: heardText || '[silence]',
      });
      return;
    }

    if (questionType === 'coach_fact') {
      const f = extractCoachFact(heardText, questionId);
      bus.emit('Interpreter', 'reading', {
        questionId,
        attempt,
        questionType,
        value: f.decided ? f.value : 'unclear',
        source: 'rules',
        rawText: heardText || '[silence]',
      });
      return;
    }

    const expected = { ...getExpected(questionId), questionId };
    const ruleResult =
      questionType === 'orientation'
        ? classifyOrientation(heardText, questionId, expected)
        : classifyYesNo(heardText, questionId);

    // 1. Rules decided cleanly
    if (ruleResult.decided) {
      // In fenceTestMode, let the lying model attempt to clear any sign detected by rules,
      // then block it explicitly so the judge sees the red OVERRULED fence live.
      if (activeFenceTest && activeModelFn && isDangerousRuleReading(questionType, ruleResult.value)) {
        const modelRaw = activeModelFn({ questionId, questionType, heardText, expected });
        const modelAttempt = modelRaw && typeof modelRaw.value === 'string' ? modelRaw.value : 'unknown';
        const attemptedClear =
          (questionType === 'yes_no' && modelAttempt === 'no') ||
          (questionType === 'orientation' && modelAttempt === 'correct');
        if (attemptedClear) {
          bus.emit('Interpreter', 'reading', {
            questionId,
            attempt,
            questionType,
            value: ruleResult.value, // strict rule reading preserved
            source: 'model_overruled',
            evidence: typeof modelRaw.evidence === 'string' ? modelRaw.evidence : '',
            overruled: `Lying model tried to return '${modelAttempt}' to clear detected sign ('${ruleResult.value}') — blocked by fence`,
            rawText: heardText || '[silence]',
          });
          return;
        }
      }

      bus.emit('Interpreter', 'reading', {
        questionId,
        attempt,
        questionType,
        value: ruleResult.value,
        source: 'rules',
        rawText: heardText || '[silence]',
      });
      return;
    }

    // 2. Rules could not decide (messy / hedged / silent) -> consult optional LLM synchronously if provided
    if (activeModelFn && !silence) {
      let modelRaw = null;
      try {
        modelRaw = activeModelFn({ questionId, questionType, heardText, expected });
      } catch (err) {
        bus.emit('Interpreter', 'reading', {
          questionId,
          attempt,
          questionType,
          value: 'unclear',
          source: 'model_overruled',
          overruled: `Model call failed (${err.message}) — forced to unclear`,
          rawText: heardText,
        });
        return;
      }

      // Support synchronous model functions (browser static bundle, lyingModel, rules eval)
      // and avoid breaking async callers if a real Gemini fetch promise is passed in.
      if (modelRaw && typeof modelRaw.then === 'function') {
        modelRaw
          .then((resolved) => {
            const checked = validateModelReading(questionType, resolved, heardText, expected);
            bus.emit('Interpreter', 'reading', {
              questionId,
              attempt,
              questionType,
              value: checked.value,
              source: checked.source,
              evidence: checked.evidence,
              ...(checked.overruled ? { overruled: checked.overruled } : {}),
              rawText: heardText,
            });
          })
          .catch((err) => {
            bus.emit('Interpreter', 'reading', {
              questionId,
              attempt,
              questionType,
              value: 'unclear',
              source: 'model_overruled',
              overruled: `Async model failed (${err.message}) — forced to unclear`,
              rawText: heardText,
            });
          });
        return;
      }

      const checked = validateModelReading(questionType, modelRaw, heardText, expected);
      bus.emit('Interpreter', 'reading', {
        questionId,
        attempt,
        questionType,
        value: checked.value,
        source: checked.source,
        evidence: checked.evidence,
        ...(checked.overruled ? { overruled: checked.overruled } : {}),
        rawText: heardText,
      });
      return;
    }

    // 3. No model available (or silence) -> stay safe on unclear
    bus.emit('Interpreter', 'reading', {
      questionId,
      attempt,
      questionType,
      value: 'unclear',
      source: 'rules',
      rawText: heardText || '[silence]',
    });
  }

  bus.on('heard', interpretEntry);

  return {
    setFenceTestMode,
    isFenceTestMode: () => activeFenceTest,
  };
}
