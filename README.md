# Adalia — Voice Dispatch Hotline for Altovex

Twilio Voice AI Hackathon — **Track 1: The Voice AI Agent**.

A caller dials a real Twilio number and talks to **Adalia**, the Altovex dispatch assistant. She looks up a shipment by reference, listens when the caller interrupts to correct the reference, reads the corrected record back, and — after the caller confirms — writes exactly **one** callback ticket.

```
caller → Twilio number → Twilio Voice (TwiML) → Conversation Relay (WebSocket)
       → Node.js service (server.js) → shipments.json lookup → tickets.jsonl
```

## How Twilio is used

- **Twilio Voice (TwiML)** — `POST /voice` answers the call and returns `<Connect><ConversationRelay>` with our WebSocket URL.
- **Conversation Relay** — streams the caller's speech to `wss://<host>/ws` as `prompt` messages, fires `interrupt` when the caller barges in, and plays our `text` tokens back as speech. STT and TTS happen inside Conversation Relay.

The webhook URL to set on the phone number: `https://<host>/voice`

## Run locally

```bash
npm install
PORT=3401 node server.js
# in another shell:
node test_ws.js      # simulates Conversation Relay over ws://127.0.0.1:3401/ws
```

`test_ws.js` drives the full demo flow with five synthetic utterances and prints Adalia's replies; a line lands in `tickets.jsonl`.

## Files

| File | Purpose |
| --- | --- |
| `server.js` | Express app: `POST /voice` TwiML, `WS /ws` Conversation Relay protocol, `GET /health`, `GET /tickets` |
| `shipments.json` | Synthetic shipments `SHIP-0001` .. `SHIP-0003` (no real customer data) |
| `test_ws.js` | Local Conversation Relay simulator and assertion of the reply flow |
| `tickets.jsonl` | Written at runtime: one callback ticket per confirmed call |

## Data

**Synthetic only.** No customer records, no real tracking numbers. `shipments.json` contains three invented shipments.

## Licence

MIT — see `LICENSE`.
