import { FAMILY_OUTCOME_SCRIPTS, LANGUAGES, OUTCOME_SCRIPTS, normalizeLang } from '../clinical/questions.js';
import { createTouchlineSession } from '../session/create-session.js';

const DTMF_TO_LANG = Object.freeze({
  '1': 'kn',
  '2': 'hi',
  '3': 'en',
  '*1': 'kn',
  '*2': 'hi',
  '*3': 'en',
});

/**
 * Transport-agnostic Twilio ConversationRelay controller.
 * The EXACT SAME code runs on the live Node WebSocket server AND inside the
 * browser static demo simulator.
 *
 * Inbound messages:  setup, prompt, dtmf, interrupt
 * Outbound messages: text, language, end
 */
export function createRelayController({
  send,
  sessionFactory = createTouchlineSession,
  defaultSessionOptions = {},
  onEvent = () => {},
} = {}) {
  let session = null;
  let ended = false;
  let mode = 'touchline';
  let lastLang = normalizeLang(defaultSessionOptions.lang || 'en');
  let interruptCount = 0;

  function emitOutbound(msg) {
    send(msg);
    onEvent({ direction: 'outbound', message: msg });
  }

  function sendLanguage(langCode) {
    const meta = LANGUAGES[normalizeLang(langCode)] || LANGUAGES.en;
    emitOutbound({
      type: 'language',
      ttsLanguage: meta.ttsLanguage,
      transcriptionLanguage: meta.transcriptionLanguage,
    });
  }

  function speakText(text) {
    emitOutbound({
      type: 'text',
      token: text,
      last: true,
    });
  }

  function finishWithEnd(donePayload) {
    if (ended) return;
    ended = true;
    const lang = normalizeLang(donePayload.lang || lastLang);
    const script =
      mode === 'family'
        ? FAMILY_OUTCOME_SCRIPTS[session.examiner.getLastFamilyResult()?.status || 'amber'][lang]
        : OUTCOME_SCRIPTS[donePayload.outcome][lang];

    speakText(script);
    emitOutbound({
      type: 'end',
      handoffData: JSON.stringify({
        recordId: session.recordId,
        mode,
        outcome: donePayload.outcome,
        reasons: donePayload.reasons,
        overruledCount: session.scribe.getRecord().overruledCount,
        headHash: session.bus.headHash,
      }),
    });
  }

  function handleSetup(msg) {
    // Strip any phone-identifying fields (from, to, caller, etc.) immediately so they never touch the Bus.
    const custom = msg.customParameters && typeof msg.customParameters === 'object' ? msg.customParameters : {};
    mode =
      custom.mode === 'family'
        ? 'family'
        : custom.mode === 'touchline'
          ? 'touchline'
          : defaultSessionOptions.mode === 'family'
            ? 'family'
            : 'touchline';
    lastLang = normalizeLang(custom.lang || defaultSessionOptions.lang || 'en');
    const fenceTestMode =
      custom.fenceTestMode !== undefined ? Boolean(custom.fenceTestMode) : Boolean(defaultSessionOptions.fenceTestMode);
    ended = false;
    interruptCount = 0;

    session = sessionFactory({
      ...defaultSessionOptions,
      mode,
      lang: lastLang,
      fenceTestMode,
      parentLangOverride: custom.parentLang || defaultSessionOptions.parentLangOverride || null,
    });

    session.bus.on('ask', (entry) => {
      speakText(entry.payload.text);
    });

    session.bus.on('done', (entry) => {
      finishWithEnd(entry.payload);
    });

    sendLanguage(lastLang);
    session.start();
  }

  function handlePrompt(msg) {
    if (!session || ended) return;
    // Ignore interim speech transcripts until Twilio signals last === true (default true if omitted).
    if (msg.last === false) return;
    const voicePrompt = typeof msg.voicePrompt === 'string' ? msg.voicePrompt : '';
    const isSilence = voicePrompt.trim().length === 0;
    session.answer(voicePrompt, { silence: isSilence });
  }

  function handleDtmf(msg) {
    if (!session || ended) return;
    const digit = String(msg.digit || '').trim();
    const mapped = DTMF_TO_LANG[digit];
    if (mapped) {
      lastLang = session.examiner.setLanguage(mapped);
      sendLanguage(lastLang);
      session.examiner.repeatCurrent();
    }
  }

  function handleInterrupt() {
    if (!session || ended) return;
    interruptCount++;
    // Acknowledge barge-in cleanly without advancing question state or clearing readings.
  }

  function receive(rawMsg) {
    let msg = rawMsg;
    if (typeof rawMsg === 'string') {
      try {
        msg = JSON.parse(rawMsg);
      } catch {
        return;
      }
    }
    if (!msg || typeof msg !== 'object') return;
    onEvent({ direction: 'inbound', message: msg });

    switch (msg.type) {
      case 'setup':
        handleSetup(msg);
        break;
      case 'prompt':
        handlePrompt(msg);
        break;
      case 'dtmf':
        handleDtmf(msg);
        break;
      case 'interrupt':
        handleInterrupt(msg);
        break;
      default:
        break;
    }
  }

  function close(reason = 'caller_disconnected') {
    if (!session || ended) return;
    session.hangup(reason);
  }

  return {
    receive,
    close,
    getSession: () => session,
    getInterruptCount: () => interruptCount,
    isEnded: () => ended,
  };
}
