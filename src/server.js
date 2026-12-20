import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyTwilioSignature } from './telephony/signature.js';
import { TicketStore } from './telephony/tickets.js';
import { attachRelayWebSocketServer } from './telephony/ws-server.js';
import { createRelayController } from './telephony/relay.js';
import { createEnvLlmProvider } from './interpreter/llm.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
});

function readFormBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 65_536) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const params = {};
      for (const [k, v] of new URLSearchParams(raw)) {
        params[k] = v;
      }
      resolve(params);
    });
    req.on('error', reject);
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function createTouchlineServer({
  authToken = process.env.TWILIO_AUTH_TOKEN || '',
  publicBaseUrl = process.env.PUBLIC_BASE_URL || '',
  modelFn = createEnvLlmProvider(),
  timeScale = Number(process.env.TIME_SCALE || 720),
  ticketStore = new TicketStore(),
} = {}) {
  const staticDir = fs.existsSync(path.join(DIST_DIR, 'index.html')) ? DIST_DIR : PUBLIC_DIR;

  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || 'localhost';
      const parsed = new URL(req.url || '/', `http://${host}`);

      if (req.method === 'GET' && parsed.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            ok: true,
            service: 'touchline',
            llmEnabled: Boolean(modelFn),
            timeScale,
          })
        );
        return;
      }

      if (req.method === 'POST' && parsed.pathname === '/twilio/voice') {
        if (!authToken) {
          res.writeHead(503, { 'Content-Type': 'text/plain' });
          res.end('TWILIO_AUTH_TOKEN not configured');
          return;
        }
        const params = await readFormBody(req);
        const proto = req.headers['x-forwarded-proto'] || 'http';
        const requestUrl = publicBaseUrl
          ? `${publicBaseUrl.replace(/\/$/, '')}${parsed.pathname}${parsed.search}`
          : `${proto}://${host}${req.url}`;
        const sig = req.headers['x-twilio-signature'];

        if (!verifyTwilioSignature(authToken, sig, requestUrl, params)) {
          res.writeHead(403, { 'Content-Type': 'text/plain' });
          res.end('Invalid Twilio signature');
          return;
        }

        const ticket = ticketStore.issue({
          callSid: params.CallSid || 'call-unknown',
          mode: parsed.searchParams.get('mode') === 'family' ? 'family' : 'touchline',
          lang: parsed.searchParams.get('lang') || 'kn',
        });

        const wsProto = proto === 'https' || publicBaseUrl.startsWith('https://') ? 'wss' : 'ws';
        const wsHost = publicBaseUrl ? new URL(publicBaseUrl).host : host;
        const relayUrl = `${wsProto}://${wsHost}/twilio/relay?ticket=${encodeURIComponent(ticket)}`;

        const twiml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<Response>',
          '  <Connect>',
          `    <ConversationRelay url="${escapeXml(relayUrl)}" welcomeGreeting="" dtmfDetection="true" interruptible="true">`,
          '      <Language code="kn-IN" ttsProvider="Google" transcriptionProvider="Google" />',
          '      <Language code="hi-IN" ttsProvider="Google" transcriptionProvider="Google" />',
          '      <Language code="en-IN" ttsProvider="Google" transcriptionProvider="Google" />',
          '    </ConversationRelay>',
          '  </Connect>',
          '</Response>',
        ].join('\n');

        res.writeHead(200, { 'Content-Type': 'text/xml; charset=utf-8' });
        res.end(twiml);
        return;
      }

      if (req.method === 'GET') {
        const reqPath = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
        const resolved = path.resolve(staticDir, '.' + reqPath);
        if (!resolved.startsWith(staticDir)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          const ext = path.extname(resolved);
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          fs.createReadStream(resolved).pipe(res);
          return;
        }
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(`Server error: ${err.message}`);
    }
  });

  attachRelayWebSocketServer({
    server,
    path: '/twilio/relay',
    ticketStore,
    onConnection(ws) {
      const controller = createRelayController({
        send: (msg) => ws.send(msg),
        defaultSessionOptions: {
          mode: ws.ticketData.mode,
          lang: ws.ticketData.lang,
          modelFn,
          timeScale,
        },
        onEvent({ direction, message }) {
          if (direction === 'outbound' && message.type === 'end') {
            ws.close(1000);
          }
        },
      });
      ws.onMessage((text) => controller.receive(text));
      ws.onClose(() => controller.close('websocket_closed'));
    },
  });

  return { server, ticketStore };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 3000);
  const { server } = createTouchlineServer();
  server.listen(port, () => {
    console.log(`Touchline server listening on http://localhost:${port}`);
  });
}
