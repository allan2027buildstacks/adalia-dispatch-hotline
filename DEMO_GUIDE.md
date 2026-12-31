# Adalia competition video — 2:45 target

The live relay default now supports a normal-turn buyer clarification. The agent-over-caller overlap feature remains off. The lines below are target dialogue from the relay and proposed narration, not an actual recorded conversation; use Adalia's genuine audio for the call. Obtain written consent to recording before capturing audio; do not claim recording is already active. Redact private telephone numbers, call identifiers, customer records and secrets.

## Script and evidence

| Time | Scene | Script target and required evidence |
| --- | --- | --- |
| 0:00–0:18 | Hook | Adalia: “Hello, I am Adalia, an AI assistant for [tenant name]. How can I help you today?” Caller interrupts after the AI disclosure: “Hi Adalia, I need help growing my business.” Actual reply: “I can help with social media and SEO, customer pipeline systems, or a new project. Which one is closest to what you need?” Confirm actual tenant name on the recording. |
| 0:18–0:30 | Meet Adalia | Fola narration: “Meet Adalia, Dreamteam Consulting's AI growth assistant, built on Twilio Conversation Relay. She listens, adapts when you change your mind, and turns your call into a CRM lead.” Avatar. |
| 0:30–0:58 | Caller correction | Caller: “I need a customer pipeline system.” Adalia offers consultation. Caller interrupts: “Actually, forget the pipeline. I want social media marketing and SEO for Digital Den.” Adalia switches to social/SEO. Show matching interruption receipt and corrected intent. |
| 0:58–1:30 | Clarification | Caller lets Adalia finish: “I want to promote our home, commercial and industrial appliances across Kenya and East Africa.” Adalia: “Before we go on: retail customers or commercial buyers first?” Caller: “Commercial buyers first.” Adalia: “Understood. We will start with commercial customers. May I have your full name and a contact number?” Caller supplies clearly designated synthetic test name and number; Adalia confirms the saved request is ready for specialist follow-up. No unverified callback SLA is promised. |
| 1:30–1:48 | Business result | Fola: “Adalia does more than talk. She turns a conversation into a business record. When the caller changes direction, she records the corrected request.” Redacted CRM before/after: one SMM lead, buyer_priority commercial, no pipeline booking, matching call receipt. |
| 1:48–2:08 | How it works | Fola describes Twilio STT/TTS, relay state, event log and CRM write. Show confirmed components only. |
| 2:08–2:24 | Roadmap | Fola describes commerce pilot, service packs and free tier. Clearly label Roadmap; no checkout or worker-delivery claim. |
| 2:24–2:45 | Close | Avatar studio narration: “I am Adalia, your business growth assistant, one conversation at a time.” Fola: “Call her. Interrupt her. Test her.” This closing is not represented as a call transcript. Display public number and repository; test the number on upload day. |

## Scene 4 five-real-call gate for overlapping speech

Normal-turn fallback is the default, even during an interim prompt. Only explicit opt-in activates the experimental overlapping-speech request. It sends one non-interruptible clarification on eligible interim market phrases, consumes the original turn and preserves a merged clear buyer answer. Automated tests exercise message handling, not audible speech.

All five consented telephone calls must prove: audible Adalia speech while the caller is still speaking; exactly one question; accurate answer capture; corrected lead and buyer priority; no protocol errors or unintended side effects. Keep original recordings privately and link to redacted events.

| Real call | Audio evidence | Event/CRM match | Result |
| --- | --- | --- | --- |
| 1 | Pending | Pending | Not tested |
| 2 | Pending | Pending | Not tested |
| 3 | Pending | Pending | Not tested |
| 4 | Pending | Pending | Not tested |
| 5 | Pending | Pending | Not tested |

If any call fails, or real overlap remains untested, use normal turn-taking and do not claim that Adalia interrupts callers. Caller-to-agent interruption is a separate acceptance gate requiring real audio and matched events.

## Submission readiness

- [x] Open-source relay and reproducible synthetic test harness.
- [x] Full script software path, including buyer priority and separate contact capture.
- [x] Default overlap disabled; normal-turn fallback.
- [x] Local harness exposes no tickets, transcripts, session details, CRM files or outbound SMS.
- [ ] Validate real Twilio-signed webhook/WebSocket requests, authorization and production tenant isolation.
- [ ] Complete consented PSTN tests with matching evidence.
- [ ] Clear media rights and redact private personal data.
- [ ] Publish actual working footage below 3 minutes on public YouTube.
- [ ] Keep judge testing free of project restrictions and service-funded through 17 Feb 2027 04:00 EAT.
- [ ] Submit by internal target 23 Jan; official deadline 26 Jan 2027 04:00 EAT.

Official rules: https://twilio.devpost.com/rules. 
