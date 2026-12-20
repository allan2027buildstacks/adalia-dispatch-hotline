'use strict';
/*
 * Adalia — Voice Dispatch Hotline for Altovex (Twilio Voice AI Hackathon, Track 1)
 *
 * Two HTTP/WS surfaces on one Express app:
 *   POST /voice          -> TwiML <Connect><ConversationRelay url="wss://.../ws">  (Twilio's Voice webhook)
 *   WS   /ws             -> Conversation Relay WebSocket protocol (setup / prompt / interrupt / text)
 *   GET  /health         -> { ok, tickets, calls }
 *   GET  /tickets        -> the callback tickets written during calls
 *
 * The conversation is deterministic on purpose: the demo target is
 *   lookup -> caller interrupts and corrects the reference -> read-back -> confirm -> ONE ticket.
 * No data beyond the synthetic shipments.json is ever used.
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const { WebSocketServer } = require('ws');

const PORT = parseInt(process.env.PORT || '3401', 10);
const PUBLIC_WSS = process.env.PUBLIC_WSS || 'wss://adalia.139-162-148-165.sslip.io/ws';
const TICKETS_FILE = path.join(__dirname, 'tickets.jsonl');
const SHIPMENTS_FILE = path.join(__dirname, 'shipments.json');

const shipments = JSON.parse(fs.readFileSync(SHIPMENTS_FILE, 'utf8'));
const calls = new Map(); // callSid -> state

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Twilio Voice webhook: answer the call with Conversation Relay pointing at our WS.
app.post('/voice', (req, res) => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <ConversationRelay url="${PUBLIC_WSS}"
      welcomeGreeting="Adalia dispatch hotline. Say the shipment reference you are asking about, for example SHIP zero zero zero one."
      welcomeGreetingInterruptible="any"
      voice="en-US-JennyNeural"
      transcriptionLanguage="en-US"
      interruptible="any"
      speechTimeout="auto"
      language="en-US">
      <Parameter name="mode" value="dispatch"/>
    </ConversationRelay>
  </Connect>
</Response>`;
  res.type('text/xml').send(xml);
});

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'adalia-dot', activeCalls: calls.size, tickets: countTickets() });
});

app.get('/tickets', (req, res) => {
  res.type('text/plain').send(fs.existsSync(TICKETS_FILE) ? fs.readFileSync(TICKETS_FILE, 'utf8') : '');
});

function countTickets() {
  if (!fs.existsSync(TICKETS_FILE)) return 0;
  return fs.readFileSync(TICKETS_FILE, 'utf8').split('\n').filter(Boolean).length;
}

function refFromSpeech(text) {
  // "ship zero zero zero one", "SHIP-0001", "ship 0001" -> SHIP-0001
  const t = text.toLowerCase().replace(/[-_]/g, ' ');
  const m = t.match(/ship(?:\s*(?:number|reference))?\s*((?:\s*(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|\d)){4,})/);
  if (!m) return null;
  const words = { zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };
  const digits = m[1].split(/\s+/).map(w => digitsOf(w)).join('');
  if (digits.length !== 4) return null;
  const ref = 'SHIP-' + digits;
  return shipments[ref] ? ref : null;
}
function digitsOf(w) { return /^\d+$/.test(w) ? w : ({ zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' }[w] || ''); }

function speak(ws, text) {
  ws.send(JSON.stringify({ type: 'text', token: text, last: true, interruptible: true }));
}

function startCall(ws, setup) {
  const st = { callSid: setup.callSid, ref: null, corrected: false, confirmed: false, ticketWritten: false, turns: [] };
  calls.set(setup.callSid, st);
  return st;
}

const wss = new WebSocketServer({ noServer: true });

wss.on('connection', (ws) => {
  let st = null;
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'setup') { st = startCall(ws, msg); return; }
    if (!st) return;

    if (msg.type === 'interrupt') return; // caller barged in: Twilio stops TTS; the next prompt arrives with the correction

    if (msg.type === 'prompt' && msg.last) {
      const text = (msg.voicePrompt || '').trim();
      if (!text) return;
      st.turns.push({ role: 'caller', text });

      const ref = refFromSpeech(text);
      const saidYes = /\b(yes|yeah|yep|correct|confirm|confirmed|that's right|right)\b/i.test(text);
      const saidNo = /\b(no|nope|not right|wrong|incorrect)\b/i.test(text);

      if (!st.ref) {
        if (!ref) { speak(ws, 'Sorry, I did not catch a shipment reference. Say it like SHIP zero zero zero one.'); return; }
        st.ref = ref;
        const s = shipments[ref];
        speak(ws, `Found ${ref}. It is ${s.status}, travelling from ${s.origin} to ${s.destination}, arriving ${s.eta}. Is that the shipment you mean?`);
        return;
      }

      if (ref && ref !== st.ref) {
        // the caller interrupted and corrected the reference
        st.ref = ref; st.corrected = true;
        const s = shipments[ref];
        speak(ws, `Got it, changing to ${ref}. ${s.status}, from ${s.origin} to ${s.destination}, arriving ${s.eta}. Shall I log a callback for it?`);
        return;
      }

      if (saidNo && !st.corrected) { st.ref = null; speak(ws, 'Okay, what is the correct reference?'); return; }

      if ((saidYes || /callback|call back|follow up/i.test(text)) && !st.confirmed) {
        st.confirmed = true;
        if (!st.ticketWritten) {
          st.ticketWritten = true;
          const s = shipments[st.ref];
          const ticket = { id: `CB-${Date.now()}`, at: new Date().toISOString(), callSid: st.callSid, shipment: st.ref,
            consignee: s.consignee, corrected: st.corrected, transcript: st.turns };
          fs.appendFileSync(TICKETS_FILE, JSON.stringify(ticket) + '\n');
          speak(ws, `Done. I have logged a callback ticket for ${st.ref}. Anything else?`);
        }
        return;
      }

      if (st.confirmed && /anything else|no|that's all|bye|thanks/i.test(text)) {
        speak(ws, 'Thank you for calling Altovex dispatch. Goodbye.');
        return;
      }

      speak(ws, `You are asking about ${st.ref}, ${shipments[st.ref].status}. Shall I log a callback for it?`);
    }
  });
  ws.on('close', () => { if (st) calls.delete(st.callSid); });
  ws.on('error', () => {});
});

const server = app.listen(PORT, '127.0.0.1', () => console.log(`adalia-dot on ${PORT}, public ws ${PUBLIC_WSS}`));
server.on('upgrade', (req, socket, head) => {
  if (req.url && req.url.startsWith('/ws')) {
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  } else socket.destroy();
});
