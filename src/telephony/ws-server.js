import { createHash } from 'node:crypto';

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeTextFrame(text) {
  const payload = Buffer.from(String(text), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81; // FIN + text opcode
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function encodeControlFrame(opcode, payload = Buffer.alloc(0)) {
  const header = Buffer.alloc(2);
  header[0] = 0x80 | opcode;
  header[1] = payload.length & 0x7f;
  return Buffer.concat([header, payload]);
}

/**
 * Minimal zero-dependency RFC 6455 WebSocket upgrade handler attached to node:http.
 * Validates the one-time ticket BEFORE completing HTTP 101 Switching Protocols.
 */
export function attachRelayWebSocketServer({ server, path = '/twilio/relay', ticketStore, onConnection }) {
  server.on('upgrade', (req, socket) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (reqUrl.pathname !== path) {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
      return;
    }

    const ticket = reqUrl.searchParams.get('ticket');
    const ticketData = ticketStore.consume(ticket);
    if (!ticketData) {
      socket.write('HTTP/1.1 401 Unauthorized\r\nContent-Type: text/plain\r\n\r\nInvalid or replayed ticket\r\n');
      socket.destroy();
      return;
    }

    const wsKey = req.headers['sec-websocket-key'];
    if (typeof wsKey !== 'string' || !wsKey) {
      socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
      socket.destroy();
      return;
    }

    const accept = createHash('sha1').update(wsKey + WS_MAGIC).digest('base64');
    socket.write(
      [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${accept}`,
        '\r\n',
      ].join('\r\n')
    );

    let closed = false;
    let buffer = Buffer.alloc(0);
    const messageHandlers = new Set();
    const closeHandlers = new Set();

    const ws = {
      ticketData,
      send(objOrStr) {
        if (closed || socket.destroyed) return;
        const text = typeof objOrStr === 'string' ? objOrStr : JSON.stringify(objOrStr);
        socket.write(encodeTextFrame(text));
      },
      close(code = 1000) {
        if (closed || socket.destroyed) return;
        closed = true;
        const payload = Buffer.alloc(2);
        payload.writeUInt16BE(code, 0);
        socket.write(encodeControlFrame(0x8, payload));
        socket.end();
      },
      onMessage(fn) {
        messageHandlers.add(fn);
      },
      onClose(fn) {
        closeHandlers.add(fn);
      },
    };

    function emitClose() {
      if (closed) return;
      closed = true;
      for (const fn of closeHandlers) fn();
    }

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 2) {
        const byte0 = buffer[0];
        const byte1 = buffer[1];
        const opcode = byte0 & 0x0f;
        const masked = (byte1 & 0x80) !== 0;
        let payloadLen = byte1 & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (buffer.length < 4) return;
          payloadLen = buffer.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (buffer.length < 10) return;
          const bigLen = buffer.readBigUInt64BE(2);
          if (bigLen > BigInt(1024 * 1024)) {
            socket.destroy();
            return;
          }
          payloadLen = Number(bigLen);
          offset = 10;
        }

        const maskLen = masked ? 4 : 0;
        if (buffer.length < offset + maskLen + payloadLen) return;

        let payload = buffer.subarray(offset + maskLen, offset + maskLen + payloadLen);
        if (masked) {
          const mask = buffer.subarray(offset, offset + 4);
          const unmasked = Buffer.alloc(payloadLen);
          for (let i = 0; i < payloadLen; i++) {
            unmasked[i] = payload[i] ^ mask[i % 4];
          }
          payload = unmasked;
        }

        buffer = buffer.subarray(offset + maskLen + payloadLen);

        if (opcode === 0x8) {
          emitClose();
          socket.end();
          return;
        }
        if (opcode === 0x9) {
          socket.write(encodeControlFrame(0xa, payload));
          continue;
        }
        if (opcode === 0x1) {
          const text = payload.toString('utf8');
          for (const fn of messageHandlers) fn(text);
        }
      }
    });

    socket.on('close', emitClose);
    socket.on('end', emitClose);
    socket.on('error', emitClose);

    onConnection(ws);
  });
}
