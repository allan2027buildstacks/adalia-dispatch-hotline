'use strict';
/* Simulates Twilio Conversation Relay against the local /ws endpoint.
 * usage: node test_ws.js  (expects server on 127.0.0.1:3401) */
const WebSocket = require('ws');
const ws = new WebSocket('ws://127.0.0.1:3401/ws');
const replies = [];
let step = 0;
const script = [
  { type: 'setup', callSid: 'CA_test_1', customParameters: { mode: 'dispatch' }, accountSid: 'AC_test', from: '+1000', to: '+1001', callType: 'PSTN', callStatus: 'RINGING', direction: 'inbound' },
  { type: 'prompt', voicePrompt: 'Hi, I want to check ship zero zero zero one.', last: true },
  { type: 'prompt', voicePrompt: 'Sorry, no, it is ship zero zero zero two.', last: true },   // interruption + correction
  { type: 'prompt', voicePrompt: 'Yes, please log a callback.', last: true },
  { type: 'prompt', voicePrompt: 'No, that is all, thanks.', last: true }
];
ws.on('open', () => { ws.send(JSON.stringify(script[0])); setTimeout(next, 150); });
function next() { if (step < script.length - 1) { step++; ws.send(JSON.stringify(script[step])); setTimeout(next, 150); } else setTimeout(() => ws.close(), 300); }
ws.on('message', (d) => { const m = JSON.parse(d.toString()); if (m.type === 'text') replies.push(m.token); });
ws.on('close', () => { console.log(JSON.stringify({ replies }, null, 1)); });
ws.on('error', (e) => { console.error('WS error', e.message); process.exit(1); });
