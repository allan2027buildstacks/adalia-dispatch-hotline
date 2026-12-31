# Adalia — AI growth desk

Dreamteam Consulting's voice-first business growth assistant, using Twilio Programmable Voice and Conversation Relay. The competition demonstration focuses on **a caller correcting a CRM request to social media marketing and SEO for Digital Den**, followed by a corrected business record.

- Published demo line: **+1 582 225 3560**
- Landing page: https://adalia.dreamteamconsultea.site/
- Digital Den business: https://digitalden.altovexgl.co.ke/
- Competition: https://twilio.devpost.com/

This repository replaces the original synthetic shipment-dispatch example. The repository name is retained so the existing submission link remains valid. The deployed relay source and the local judge harness are distinct from the broader proprietary host application, infrastructure and tenant data.

## What is running, what is demonstrated

| Capability | Evidence / boundary |
| --- | --- |
| Twilio Conversation Relay | Published webhook returned the new speech-interruptible, partial-prompt configuration; source checksum listed below. |
| CRM to social/SEO correction | Synthetic WebSocket acceptance exercises the exact relay source. Actual PSTN audio and real call receipt still require a consented test. |
| CRM record and buyer clarification | The default normal-turn flow asks for buyer priority, records it as a separate CRM field, preserves the supplied contact number, and writes one corrected lead after the name/contact turn. Synthetic acceptance passed; real phone evidence pending. |
| Digital Den catalogue / quotation | Live integration paths exist; independent end-to-end acceptance is pending. |
| SEO audit | Adapter is available when the host provides the audit engine; locally not supplied. |
| Swarm / SMS / commerce monetisation | Worker assignments and SMS queue records are not evidence of worker execution or message delivery. Monthly service packs and free tier are roadmap, not a demonstrated checkout. |
| Adalia speaking over the caller | Explicit opt-in only and disabled by default. **Not enabled on the public line or verified on a telephone call.** Use the normal-turn clarification unless 5/5 consented real calls pass. |

## Reproduce the source behavior locally

Requirements: Node.js 22+ (no npm runtime dependencies).

```sh
npm ci
npm test
npm start
```

The local harness listens on **127.0.0.1:3400** only. It seeds a synthetic tenant in `.demo-data/`, with no production credentials, customer data, or telephone audio. Do **not** expose this loopback harness through a tunnel. It is for reproducible local inspection; the public line is hosted separately.

`npm test` runs the deployed-source regression, access checks, five synthetic Scene 4 repetitions, full film journey, fallback, contact validation and security edge cases (16 automated tests). These are **not five telephone calls**. Production operation requires a secure HTTPS/WSS ingress, Twilio signature validation on webhook and WebSocket handshake (using the official SDK), authenticated tenant routing, access-controlled logs and a controlled recording-consent procedure. The local harness exposes neither raw tickets nor transcript/session routes. The relay itself now returns only aggregate session counts to unauthenticated users and refuses outbound-SMS queue requests without an operator key. Full production Twilio signature verification and cross-tenant isolation remain acceptance gates.

## Source provenance

| File | SHA-256 of source deployed or used in the relay |
| --- | --- |
| `twilio_relay.mjs` | `63f8daf007d4b4284f9398e26c457d408a585004bd21001f70a9966c5a5a93b8` |
| `wsmini.mjs` | `91cdfe5b26f5787c37aba91b564c0550384e75f443477cbef78cbbd45014e3a3` |
| `digitalden_catalogue.mjs` | `38e572031024feb7f2d1cc94eb843e712312318b96b55b4a3820256181e14ddf` |

The relay release incorporates the earlier Linode source with the tested normal-turn buyer clarification and privacy safeguards. `server.mjs` is a separate, local-only judge harness. `experimental/scene4-relay.mjs` re-exports the same source for explicit opt-in overlap tests; the host does not enable that flag. Source checksums identify the release; the live host contains additional private operational infrastructure.

## Architecture

```text
Caller -> Twilio Programmable Voice
       -> Conversation Relay (STT / TTS)
       -> WebSocket relay (intent and turn state)
       -> corrected CRM lead + interruption receipt
```

The relay uses deterministic routing for the showcased journey. The current demo does not establish autonomous worker execution, bidirectional overlap, successful SMS delivery, provider model failover or paid subscriptions.

## Judge access and video

See [Demonstration and evidence protocol](DEMO_GUIDE.md). Published phone access has no Adalia application paywall for the demo; the caller's carrier or international calling charges may apply. Confirm accessibility and service funding through the judging period ending 17 February 2027 at 04:00 EAT. The internal submission target is 23 January; the official deadline is 26 January 2027 at 04:00 EAT. No public video link is claimed until actual evidence is recorded and uploaded.

Reference: [Rules](https://twilio.devpost.com/rules), [Conversation Relay WebSocket messages](https://www.twilio.com/docs/voice/conversationrelay/websocket-messages), [TwiML attributes](https://www.twilio.com/docs/voice/twiml/connect/conversationrelay), [Twilio secure webhook guidance](https://www.twilio.com/docs/usage/webhooks/webhooks-security).

License: MIT.
