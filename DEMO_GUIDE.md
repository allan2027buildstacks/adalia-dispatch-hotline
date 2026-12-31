# Adalia competition video — 2:45 target

Record the live system first; the dialogue below is the intended journey, not a fabricated transcript. Use Adalia's actual response audio. Consent to recording must be obtained before recording starts; say a call is recorded only if recording is actually enabled. Do not expose private phone numbers, call identifiers, customer records or secrets in the public video.

| Time | Scene | Shot and required evidence |
| --- | --- | --- |
| 0:00–0:16 | Hook | One AI-disclosed greeting; caller interrupts after disclosure. Raw call audio. |
| 0:16–0:30 | Meet Adalia | Avatar and narration: built on Twilio Conversation Relay; listens, adapts, records the lead. |
| 0:30–0:55 | Caller correction | Caller initially asks about a pipeline, then interrupts: “Actually, forget the pipeline. I want social media marketing and SEO for Digital Den.” Show matched interruption event and corrected intent. |
| 0:55–1:12 | Clarification | Caller mentions home, commercial and industrial appliances across Kenya and East Africa. Ask “Before we go on: retail customers or commercial buyers first?” Caller: “Commercial buyers first.” Use normal turn-taking if overlap fails or remains unverified. |
| 1:12–1:45 | Business result | Redacted real CRM before/after: one lead, corrected social-media and SEO request, no unwanted pipeline booking. |
| 1:45–2:08 | How it works | Actual architecture: Twilio STT/TTS, relay state, event logging and CRM write. |
| 2:08–2:24 | Roadmap | Clearly labelled commerce pilot, monthly service packs and free tier. |
| 2:24–2:45 | Close | Avatar, published line and repository. Test the phone on upload day. |

## Scene 4 — five real-call acceptance gate

The experimental candidate is separate from the current production relay. It observes interim prompts, sends at most one non-interruptible clarification when market names appear without the buyer category, consumes the original turn, and handles merged buyer answers to avoid losing them. Its fallback asks only after the caller finishes. These protocol behaviors are exercised by automated synthetic WebSocket tests.

Five consented telephone calls **must** prove all of the following, with unedited audio retained locally and redacted event linkage:

- Caller is still speaking when the agent's question becomes audible.
- The same question occurs once; old or duplicate speech does not replay.
- Caller answers; the answer is accurately captured.
- The lead contains the corrected request and buyer priority.
- No telephony protocol errors or unintended side effects.

| Real call | Audio evidence | Event/CRM match | Result |
| --- | --- | --- | --- |
| 1 | Pending | Pending | Not tested |
| 2 | Pending | Pending | Not tested |
| 3 | Pending | Pending | Not tested |
| 4 | Pending | Pending | Not tested |
| 5 | Pending | Pending | Not tested |

If any call fails, use the normal-turn clarification and do not claim overlapping agent speech. A fabricated audio sequence or a WebSocket simulator is not real-call evidence.

## Submission readiness

- [x] Open-source relay and reproducible synthetic judge harness.
- [x] Local harness does not expose tickets, session details, transcripts, CRM files or outbound SMS.
- [ ] Independently validate production ingress security and tenant isolation.
- [ ] Complete consented PSTN tests and matching evidence.
- [ ] Clear media rights, redact sensitive personal data and publish genuine video under three minutes.
- [ ] Verify accessible judge testing through the official judging period.
- [ ] Complete Devpost submission by official deadline.

Internal target: 23 January 2027. Official rules control deadlines and eligibility: https://twilio.devpost.com/rules.
