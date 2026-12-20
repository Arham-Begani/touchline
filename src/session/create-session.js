import { Bus } from '../bus/bus.js';
import { sha256Hex as defaultSha256Hex } from '../bus/sha256-node.js';
import { DEMO_TEAM } from '../clinical/roster.js';
import { createLineAgent } from '../agents/line.js';
import { createExaminerAgent } from '../agents/examiner.js';
import { createInterpreterAgent } from '../agents/interpreter.js';
import { createRefereeAgent } from '../agents/referee.js';
import { createWatcherAgent } from '../agents/watcher.js';
import { createScribeAgent } from '../agents/scribe.js';

let sessionCounter = 0;

/**
 * Wires all 6 agents around a single hash-chained Bus.
 * Agents communicate exclusively through Bus emissions.
 */
export function createTouchlineSession({
  mode = 'touchline',
  lang = 'en',
  sessionId = null,
  recordId = null,
  modelFn = null,
  fenceTestMode = false,
  timeScale = 720,
  team = DEMO_TEAM,
  hashFn = defaultSha256Hex,
  clock = () => Date.now(),
  bus: existingBus = null,
  parentLangOverride = null,
} = {}) {
  sessionCounter++;
  const sid = sessionId || `tl-${mode}-${sessionCounter}`;
  const rid = recordId || `TL-2026-${String(sessionCounter).padStart(4, '0')}`;

  const bus = existingBus || new Bus({ sessionId: sid, hashFn, clock });
  const line = createLineAgent({ bus });

  const referee = createRefereeAgent({ bus, mode });

  const examiner = createExaminerAgent({
    bus,
    mode,
    lang,
    rosterPlayers: team.players,
    lastMatch: team.lastMatch,
  });

  const interpreter = createInterpreterAgent({
    bus,
    questionMeta: examiner.getQuestionMeta,
    rosterPlayers: team.players,
    getExpected: examiner.getExpected,
    modelFn,
    fenceTestMode,
  });

  const watcher =
    mode === 'touchline'
      ? createWatcherAgent({
          bus,
          getParentLang: () => parentLangOverride || examiner.getMatchedPlayer()?.parentLang || examiner.getLanguage(),
          timeScale,
          clock,
        })
      : null;

  const scribe = createScribeAgent({
    bus,
    recordId: rid,
    teamName: team.teamName,
    getMatchedPlayer: examiner.getMatchedPlayer,
    getFamilySchedule: () => (watcher ? watcher.getSchedule() : []),
    getAlerts: () => (watcher ? watcher.getAlerts() : []),
    clock,
  });

  return {
    sessionId: sid,
    recordId: rid,
    bus,
    line,
    examiner,
    interpreter,
    referee,
    watcher,
    scribe,
    team,
    start() {
      return examiner.start();
    },
    answer(text, { silence = false } = {}) {
      const q = examiner.getCurrentQuestion();
      if (!q || examiner.isFinished()) return null;
      return line.hear({
        questionId: q.id,
        attempt: examiner.getCurrentAttempt(),
        text,
        silence,
        lang: examiner.getLanguage(),
      });
    },
    hangup(reason = 'caller_disconnected') {
      return line.hangup(reason);
    },
  };
}
