/**
 * Line Agent: hears exact words spoken (or silence) and reports hang-ups.
 * May emit only `heard` and `hangup`.
 */
export function createLineAgent({ bus }) {
  function hear({ questionId, attempt = 1, text = '', silence = false, lang = 'en' }) {
    const cleanText = typeof text === 'string' ? text.trim() : '';
    const isSilence = Boolean(silence) || cleanText.length === 0;
    return bus.emit('Line', 'heard', {
      questionId,
      attempt,
      text: isSilence ? '' : cleanText,
      silence: isSilence,
      lang,
    });
  }

  function hangup(reason = 'caller_disconnected') {
    return bus.emit('Line', 'hangup', { reason });
  }

  return { hear, hangup };
}
