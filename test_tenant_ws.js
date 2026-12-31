// Deterministic Conversation Relay sim: send the next prompt only after a reply.
// Usage: node test_tenant_ws.js <tenantId> [wsUrl]
const WebSocket = require("/home/amanda/adalia-dot/node_modules/ws");
const tenant = process.argv[2];
const url = process.argv[3] || `ws://127.0.0.1:3400/twil/ws?tenant=${tenant}`;
const ws = new WebSocket(url);
const script = [
  "I want social media and SEO for my shop",
  "LinkedIn and Facebook, more leads",
  "My name is Grace Wanjiku,",
  "My number is 254711222333, call me back",
];
let step = 0;
ws.on("open", () => {
  ws.send(JSON.stringify({ type: "setup", callSid: "CA_sim_" + Date.now(), from: "+254711222333", to: "+254700000001", customParameters: { tenant } }));
});
ws.on("message", (raw) => {
  let m; try { m = JSON.parse(raw); } catch { return; }
  if (m.type !== "text") return;
  console.log("ADALIA:", String(m.token).slice(0, 150));
  if (step < script.length) {
    const line = script[step++];
    setTimeout(() => ws.send(JSON.stringify({ type: "prompt", voicePrompt: line, last: true })), 250);
  } else {
    setTimeout(() => ws.close(), 300);
  }
});
ws.on("close", () => { console.log("closed"); process.exit(0); });
ws.on("error", (e) => { console.error("ERR", e.message); process.exit(1); });
setTimeout(() => { console.log("timeout"); process.exit(2); }, 15000);
