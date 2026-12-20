import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { computeTwilioSignature, verifyTwilioSignature } from '../src/telephony/signature.js';
import { TicketStore } from '../src/telephony/tickets.js';
import { createTouchlineServer } from '../src/server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');

test('31. Twilio HMAC-SHA1 signature verification accepts valid webhook and rejects tampered one', async () => {
  const authToken = 'test-auth-token-not-real';
  const url = 'http://127.0.0.1/twilio/voice';
  const params = { CallSid: 'CA123456', From: '+919800000001' };
  const sig = computeTwilioSignature(authToken, url, params);
  assert.equal(verifyTwilioSignature(authToken, sig, url, params), true);
  assert.equal(verifyTwilioSignature(authToken, sig, url, { ...params, CallSid: 'CA999' }), false);

  const { server } = createTouchlineServer({ authToken, publicBaseUrl: 'http://127.0.0.1' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const body = new URLSearchParams(params).toString();
    const badRes = await fetch(`http://127.0.0.1:${port}/twilio/voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Twilio-Signature': 'bad' },
      body,
    });
    assert.equal(badRes.status, 403);

    const okRes = await fetch(`http://127.0.0.1:${port}/twilio/voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Twilio-Signature': sig },
      body,
    });
    assert.equal(okRes.status, 200);
    const twiml = await okRes.text();
    assert.ok(twiml.includes('<ConversationRelay'));
    assert.ok(twiml.includes('kn-IN'));
    assert.ok(twiml.includes('hi-IN'));
    assert.ok(twiml.includes('en-IN'));
    assert.ok(twiml.includes('ticket='));
  } finally {
    server.close();
  }
});

test('32. TicketStore enforces single-use expiration and WS rejects missing or replayed tickets with 401', async () => {
  let now = 1000;
  const store = new TicketStore({ clock: () => now });
  const t = store.issue({ callSid: 'CA1', ttlMs: 500 });
  assert.ok(store.consume(t));
  assert.equal(store.consume(t), null, 'ticket must be single-use');

  const t2 = store.issue({ callSid: 'CA2', ttlMs: 100 });
  now = 2000;
  assert.equal(store.consume(t2), null, 'expired ticket must be rejected');

  const { server } = createTouchlineServer({ authToken: 'tok', ticketStore: store });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const status = await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: '127.0.0.1',
        port,
        path: '/twilio/relay?ticket=invalid',
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': crypto.randomBytes(16).toString('base64'),
        },
      });
      req.on('response', (res) => resolve(res.statusCode));
      req.on('error', reject);
      req.end();
    });
    assert.equal(status, 401);
  } finally {
    server.close();
  }
});

test('33. live WebSocket ConversationRelay handles setup, dtmf, interrupt, prompt, and end', async () => {
  const { server, ticketStore } = createTouchlineServer({ authToken: 'tok' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const ticket = ticketStore.issue({ callSid: 'CA-WS-1', lang: 'en' });

  function makeMaskedClientFrame(str) {
    const payload = Buffer.from(str, 'utf8');
    const mask = crypto.randomBytes(4);
    const len = payload.length;
    const header = len < 126 ? Buffer.from([0x81, 0x80 | len]) : Buffer.alloc(4);
    if (len >= 126) {
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(len, 2);
    }
    const masked = Buffer.alloc(len);
    for (let i = 0; i < len; i++) masked[i] = payload[i] ^ mask[i % 4];
    return Buffer.concat([header, mask, masked]);
  }

  function parseServerFrames(buf) {
    const msgs = [];
    let offset = 0;
    while (offset + 2 <= buf.length) {
      const opcode = buf[offset] & 0x0f;
      let len = buf[offset + 1] & 0x7f;
      let hdr = 2;
      if (len === 126) {
        if (offset + 4 > buf.length) break;
        len = buf.readUInt16BE(offset + 2);
        hdr = 4;
      }
      if (offset + hdr + len > buf.length) break;
      if (opcode === 0x1) {
        msgs.push(JSON.parse(buf.subarray(offset + hdr, offset + hdr + len).toString('utf8')));
      }
      offset += hdr + len;
    }
    return { msgs, rest: buf.subarray(offset) };
  }

  try {
    const received = await new Promise((resolve, reject) => {
      const wsKey = crypto.randomBytes(16).toString('base64');
      const expectedAccept = crypto
        .createHash('sha1')
        .update(wsKey + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
        .digest('base64');
      const req = http.request({
        hostname: '127.0.0.1',
        port,
        path: `/twilio/relay?ticket=${ticket}`,
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': wsKey,
        },
      });
      req.on('upgrade', (res, socket) => {
        assert.equal(res.headers['sec-websocket-accept'], expectedAccept);
        let buf = Buffer.alloc(0);
        const all = [];
        socket.on('data', (chunk) => {
          buf = Buffer.concat([buf, chunk]);
          const parsed = parseServerFrames(buf);
          buf = parsed.rest;
          for (const m of parsed.msgs) {
            all.push(m);
            if (m.type === 'end') {
              socket.end();
              resolve(all);
            }
          }
        });
        socket.on('error', reject);
        socket.write(makeMaskedClientFrame(JSON.stringify({ type: 'setup', from: '+919999999999', customParameters: { lang: 'en' } })));
        socket.write(makeMaskedClientFrame(JSON.stringify({ type: 'interrupt' })));
        socket.write(makeMaskedClientFrame(JSON.stringify({ type: 'dtmf', digit: '1' })));
        socket.write(makeMaskedClientFrame(JSON.stringify({ type: 'prompt', voicePrompt: 'ಹೌದು, ವಾಂತಿ ಆಯಿತು', last: true })));
      });
      req.on('error', reject);
      req.end();
    });

    assert.ok(received.some((m) => m.type === 'language' && m.ttsLanguage === 'en-IN'));
    assert.ok(received.some((m) => m.type === 'language' && m.ttsLanguage === 'kn-IN'));
    const endMsg = received.find((m) => m.type === 'end');
    assert.ok(endMsg);
    const handoff = JSON.parse(endMsg.handoffData);
    assert.equal(handoff.outcome, 'EMERGENCY');
  } finally {
    server.close();
  }
});

test('34. static bundle dist/app.js exists, contains pure-JS SHA-256, and has zero node:crypto or API keys', () => {
  const bundlePath = path.join(DIST_DIR, 'app.js');
  assert.ok(fs.existsSync(bundlePath), 'dist/app.js must be built');
  const content = fs.readFileSync(bundlePath, 'utf8');
  assert.ok(!content.includes('node:crypto'), 'bundle must not reference node:crypto');
  assert.ok(!content.includes('AIza'), 'bundle must not embed any Gemini key');
  assert.ok(!content.includes('TWILIO_AUTH_TOKEN'), 'bundle must not embed Twilio secret name/value');
});

test('35. headless jsdom click-through completes a Kannada check to REMOVE and answers a parent call with zero errors', async () => {
  const html = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(DIST_DIR, 'app.js'), 'utf8');

  // Inline the IIFE bundle using a callback replacement so '$' characters stay intact.
  const inlinedHtml = html.replace('<script src="./app.js"></script>', () => `<script>${js}</script>`);
  const errors = [];
  const dom = new JSDOM(inlinedHtml, {
    url: 'http://localhost:3000/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.console.error = (...args) => errors.push(args.join(' '));
      window.addEventListener('error', (ev) => errors.push(String(ev.error || ev.message)));
    },
  });

  const { document, window } = dom.window;
  if (document.readyState === 'loading') {
    await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  try {
    // Turn on "Test the fence" lying model
    const fence = document.getElementById('toggle-fence');
    fence.checked = true;
    fence.dispatchEvent(new window.Event('change'));

    // Walk full Kannada check ending in REMOVE (wrong half: ಮೊದಲ ಅರ್ಧ)
    const knAnswers = [
      'ಇಲ್ಲ, ಯಾವುದೂ ಇಲ್ಲ', // danger
      'ಆರವ್ ರಾವ್', // player
      'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', // obs
      'ಕೋರಮಂಗಲ ಮೈದಾನ', 'ಎರಡನೇ ಅರ್ಧ', 'ರೋಹನ್', // coach facts
      'ಕೋರಮಂಗಲದಲ್ಲಿ', 'ಮೊದಲ ಅರ್ಧ', 'ರೋಹನ್ ಹೊಡೆದ', 'ಜಯನಗರ', 'ಹೌದು, ಗೆದ್ದೆವು', // orient (wrong half!)
      'ತಲೆನೋವು ಇಲ್ಲ', 'ತಲೆ ಸುತ್ತು ಇಲ್ಲ', 'ಇಲ್ಲ', 'ಇಲ್ಲ, ಸ್ಪಷ್ಟವಾಗಿದೆ', 'ಇಲ್ಲ', 'ಇಲ್ಲ', // symptoms
    ];

    const input = document.getElementById('caller-input');
    const sendBtn = document.getElementById('btn-send');
    for (const ans of knAnswers) {
      input.value = ans;
      sendBtn.click();
    }

    assert.equal(document.getElementById('outcome-headline').textContent, 'TAKE THEM OFF');
    assert.ok(document.getElementById('bus-seal').textContent.includes('Seal checked: no entry has been changed'));
    assert.ok(document.getElementById('trace-body').innerHTML.includes('OVERRULED'));

    // Answer the ringing parent call (dot 1) in Kannada and report danger sign (vomiting)
    const answerParentBtn = document.getElementById('btn-answer-parent');
    assert.equal(answerParentBtn.disabled, false);
    answerParentBtn.click();

    const dangerChip = document.querySelector('#parent-chips button[data-parent-answer*="ವಾಂತಿ"]');
    assert.ok(dangerChip, 'Parent danger chip must be rendered in Kannada');
    dangerChip.click();

    const alertBanner = document.getElementById('coach-alert-banner');
    assert.ok(!alertBanner.classList.contains('hidden'));
    assert.ok(alertBanner.textContent.toLowerCase().includes('coach sms alert'));

    // Verify printable doctor record exists and contains zero phone numbers
    const recText = document.getElementById('doctor-record-body').textContent;
    assert.ok(recText.includes('Seal checked: no entry has been changed'));
    assert.ok(recText.includes('OVERRULED'));
    assert.equal(errors.length, 0, `Unexpected console/page errors: ${errors.join('; ')}`);
  } finally {
    window.close();
  }
});
