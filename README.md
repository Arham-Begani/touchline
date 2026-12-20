# Touchline

**One phone call after a head knock. It never says a child is fine.**

Touchline is a phone number a youth football coach dials after a head knock. It runs a fixed concussion check in **Kannada, Hindi, or English** by voice, returns one of exactly **three outcomes** (`EMERGENCY`, `REMOVE`, or `NO_SIGNS_YET` — never `"they're fine"`), calls the family for **72 hours**, and writes a printable, phone-number-free **doctor's record** sealed with SHA-256.

> **Built in the Dec 20 window:** GenHacks + Zyrelyx baseline (check engine, EN/HI/KN Interpreter, six-agent sealed Bus, Referee, 72h Watcher, doctor's record, ConversationRelay protocol server, night-match static demo, and Test the Fence). Planned January layers: ContextCon/Meko shared season memory, Moss `<200 ms` inference, and live Twilio PSTN number.

## Truth Labels & Disclaimers

- **Demo team is made up:** Bengaluru South U-14 (`src/clinical/roster.js`) is synthetic data with no real children or phone numbers.
- **72 hours run sped up:** The browser demo runs at `TIME_SCALE=720` so six IST family calls can be tested in minutes.
- **Eval labels are ours:** The 12 scenarios in `src/eval/scenarios.js` are authored by the builders and have **not yet** been reviewed by a physiotherapist or sports medicine doctor.
- **Not a medical device:** Touchline does not diagnose concussion or reproduce SCAT6/CRT6. See [`docs/SOURCES.md`](docs/SOURCES.md).
- **Only a doctor clears a player.**

## Architecture (Six Agents, One Sealed Bus)

```text
  [Line] ─────────┐     [Examiner] ────┐     [Interpreter] ────┐
  heard, hangup   │     ask,skip,done  │     reading (+fence)  │
                  ▼                    ▼                       ▼
  ═══════════════════ SHA-256 HASH-CHAINED BUS ═══════════════════
                  ▲                    ▲                       ▲
  [Referee] ──────┘     [Watcher] ─────┘     [Scribe] ─────────┘
  sign, outcome         plan,alert,cancel    seal (0 phone nums)
```

Every Bus entry stores `prev` and `hash = sha256(prev + canonicalJson(body))`. Role permissions, payload shapes, heard-before-reading, and model fence rules are enforced on the Bus; refused emissions are logged and sealed into the trace.

## Quick Start (One Command)

Requires Node.js 22+. Zero runtime dependencies (`esbuild` and `jsdom` are devDependencies only). No API keys required.

```bash
npm install
npm test        # builds dist/ static bundle + runs all 35 tests (incl. jsdom click-through)
npm run eval    # runs 12 labelled scenarios with rules-only and lying model
npm start       # serves http://localhost:3000 + signed Twilio ConversationRelay endpoints
```

## Optional Environment Variables

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | HTTP/WebSocket server port | `3000` |
| `GEMINI_API_KEY` | Optional LLM for messy/hedged speech (never generates questions or outcomes) | unset (rules-only) |
| `TWILIO_AUTH_TOKEN` | Verifies `X-Twilio-Signature` HMAC-SHA1 on `POST /twilio/voice` | unset (`503` on webhook) |
| `PUBLIC_BASE_URL` | External HTTPS origin used in Twilio signature verification & TwiML WS URL | request origin |
| `TIME_SCALE` | Family-watch compression ratio | `720` |

## Static Demo Bundle

`npm run build:static` runs `esbuild` to bundle `src/browser/app.js` into a self-contained IIFE `dist/app.js`, swapping `node:crypto` for a pure-JS FIPS 180-4 SHA-256 verified byte-for-byte against Node's implementation. Deploy `dist/` to any static host — no backend or API keys needed.

## Licence

MIT — see [`LICENSE`](LICENSE).
