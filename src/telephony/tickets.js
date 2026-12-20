import { randomBytes } from 'node:crypto';

/**
 * Single-use expiring ticket store issued by signed POST /twilio/voice
 * and consumed exactly once before WebSocket upgrade on /twilio/relay.
 */
export class TicketStore {
  constructor({ clock = () => Date.now() } = {}) {
    this.clock = clock;
    this._tickets = new Map();
  }

  issue({ callSid = 'unknown', mode = 'touchline', lang = 'en', ttlMs = 60_000 } = {}) {
    this._prune();
    const token = randomBytes(16).toString('hex');
    this._tickets.set(token, {
      callSid,
      mode,
      lang,
      expiresAt: this.clock() + ttlMs,
    });
    return token;
  }

  consume(token) {
    this._prune();
    if (typeof token !== 'string' || !token.trim()) return null;
    const entry = this._tickets.get(token);
    if (!entry) return null;
    // Delete immediately so ticket can never be replayed.
    this._tickets.delete(token);
    if (entry.expiresAt < this.clock()) {
      return null;
    }
    return entry;
  }

  _prune() {
    const now = this.clock();
    for (const [token, entry] of this._tickets.entries()) {
      if (entry.expiresAt < now) {
        this._tickets.delete(token);
      }
    }
  }
}
