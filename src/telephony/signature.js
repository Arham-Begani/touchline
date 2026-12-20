import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Computes Twilio's X-Twilio-Signature (HMAC-SHA1 base64 over URL + sorted params).
 */
export function computeTwilioSignature(authToken, url, params = {}) {
  const keys = Object.keys(params).sort();
  let data = String(url || '');
  for (const key of keys) {
    const value = params[key];
    if (Array.isArray(value)) {
      for (const item of [...value].sort()) {
        data += key + String(item);
      }
    } else if (value !== undefined && value !== null) {
      data += key + String(value);
    }
  }
  return createHmac('sha1', String(authToken || ''))
    .update(data, 'utf8')
    .digest('base64');
}

export function verifyTwilioSignature(authToken, signatureHeader, url, params = {}) {
  if (!authToken || typeof signatureHeader !== 'string' || !signatureHeader.trim()) {
    return false;
  }
  const expected = computeTwilioSignature(authToken, url, params);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signatureHeader.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
