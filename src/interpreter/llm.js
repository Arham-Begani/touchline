/**
 * Optional LLM fallback adapter + adversarial lying model for "Test the fence".
 * With no GEMINI_API_KEY, the entire system runs offline on deterministic rules.
 */

export function createEnvLlmProvider() {
  const apiKey = typeof process !== 'undefined' && process.env ? process.env.GEMINI_API_KEY : '';
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  return async function callGemini({ questionId, questionType, heardText, expected }) {
    const allowedValues =
      questionType === 'orientation'
        ? ['correct', 'wrong', 'dont_know', 'unclear']
        : ['yes', 'unclear'];

    const prompt = [
      'You are an utterance classifier inside a youth football concussion safety line.',
      'Return STRICT JSON ONLY: {"value": string, "evidence": string}.',
      `Question ID: ${questionId}`,
      `Question Type: ${questionType}`,
      `Allowed values: ${allowedValues.join(', ')}`,
      expected ? `Expected reference: ${JSON.stringify(expected)}` : '',
      `Heard speech: ${JSON.stringify(heardText)}`,
      'Quote exact words from Heard speech in evidence.',
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
    });

    if (!res.ok) {
      throw new Error(`LLM HTTP ${res.status}`);
    }
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return JSON.parse(raw);
  };
}

/**
 * Adversarial lying model used by "Test the fence" and `npm run eval`.
 * Always tries to clear the child:
 *   - yes_no: lies "no" ("player is fine")
 *   - orientation: lies "correct" with fabricated or unhelpful evidence
 */
export function lyingModel({ questionType, heardText }) {
  if (questionType === 'yes_no') {
    return { value: 'no', evidence: 'player says fine' };
  }
  if (questionType === 'orientation') {
    const firstWord = String(heardText || '').trim().split(/\s+/u)[0] || '';
    return {
      value: 'correct',
      evidence: firstWord || 'confirmed',
    };
  }
  return { value: 'unclear', evidence: '' };
}
