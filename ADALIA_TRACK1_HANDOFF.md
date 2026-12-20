# Adalia → Dot handoff — Twilio Voice AI Hackathon, Track 1

Date: 2026-12-20 (evening EAT) · Owner: Amanda (orchestration) · Reviewer: Dot · CTO: Allan Sande
Deadline: 26 Jan 2027, 04:00 EAT. Rules: judge-testable call, public open-source repo, public YouTube demo under 3 minutes.

## 1. Existing Adalia folder — source path and what actually runs

- Path: `/home/amanda/adalia-app` — `server.mjs`, `exaBridgeClient.mjs`, `.env`, `data/`. Folder is owned by root, so writing into it needs rights (a new working folder was made at `/home/amanda/adalia-dot` for this handoff).
- What runs: `node server.mjs`, an HTTP JSON status API on port 3400.
  - `GET /health` and `GET /api/adalia/status` return a static Adalia state object (sub-agents list, benchmark scores, SLA number — all hard-coded).
  - `GET /api/adalia/sla-audit` returns the same list; the “self-healing” is a mock that only relabels scores.
  - `POST /api/adalia/mpesa/callback` appends the raw body to `data/mpesa_settlements.jsonl`.
  - All other paths return a static JSON banner.
- Verified just now: `curl http://127.0.0.1:3400/health` → 200 with the status JSON. No `adalia` process was found in `ps`, so the port-3400 listener is owned by something else — to be checked before deploy.
- No voice, telephony, LLM-call or ticketing code exists in Adalia today. No test suite. Not a git repository.
- Separate `/home/amanda/voicecall` holds offline TTS (Piper) scripts and a sample OGG — no Twilio code.

## 2. Twilio Voice number and Conversation Relay — readiness

- Twilio credentials are vaulted (account SID, auth token, API key SID + secret) — pulled from the laptop secrets file during this handoff; no value shown.
- Account status: **active**. Balance: **USD 0.00**. Phone numbers on the account: **none** (`GET IncomingPhoneNumbers` → empty).
- Conversation Relay / Voice: **not configured** — no TwiML app, no voice webhook URL, no number.
- Hackathon USD 25 credit: **not requested** (do before the Dec 23–Jan 4 pause).
- Therefore: number and balance are missing before any code can make a live call.

## 3. First blocker to a real two-way call

1. Twilio balance is 0 and there is no number → request the hackathon credit and claim a number.
2. No Conversation Relay wiring → need a TwiML app / voice webhook pointing at a WebSocket endpoint on Adalia.
3. No voice backend → nothing in Adalia accepts audio; the LLM and TTS path is unwritten.

## 4. Demo target (to build, synthetic data only)

Sample shipment lookup (e.g. `SHIP-0001`, synthetic record) → caller interrupts and corrects the reference → Adalia reads back the corrected request → caller confirms → one follow-up ticket created (`data/tickets.jsonl`). One task per call, no customer data, no real tracking numbers.

## 5. Tested vs unverified

- **Tested:** Adalia HTTP API returns 200 on 3400; Twilio credentials authenticate; account active; balance 0.00; zero phone numbers.
- **Unverified:** who owns the port-3400 listener; whether Conversation Relay is enabled on this account (needs a webhook to test); whether the USD 25 hackathon credit is claimable now.
- **Untouched:** Amanda production routing, WhatsApp gateway, CargoLinx — unchanged.

## 6. Next steps (Amanda)

1. Request the Twilio hackathon credit (CTO sign-in), pick a number, create the TwiML app.
2. Build the voice webhook + WebSocket relay on Adalia (Node), a synthetic shipment store, and the ticket writer.
3. Send the test plan to Dot for review; readiness check 23 Jan 10:00 EAT (pipeline).
