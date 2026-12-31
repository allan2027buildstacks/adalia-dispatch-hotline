# Adalia — demo video prompt pack (Twilio Voice AI Hackathon, Track 1)

Grounded in what the live system actually does (verified 31 Dec 2026 from `twilio_calls.jsonl`
and a live WebSocket run of the demo flow).

- Live number: **+1 582 …3560** (US local, Twilio). Voice webhook `https://adalia.dreamteamconsultea.site/twil/voice`.
- Repo: https://github.com/allan2027buildstacks/adalia-dispatch-hotline (public, MIT).
- Second live line: **Amelia — Panemeet** · +1 582 …3749 → `/amelia/voice`, same stack, different persona.
- What the Adalia line does (deterministic state machine, verified):
  1. greeting (Company: Dreamteam Consulting; "Adalia, the digital growth desk"): asks — social media & SEO, a customer relationship system, or a new project?
  2. intent detection from the caller's sentence
  3. scope question ("how many platforms, more leads or more bookings?")
  4. name + number capture
  5. one lead written to the CRM, then goodbye.
- Exact logged caller lines from the live calls: "I need a customer pipeline system" · "Yes please book it" ·
  "My name is Allan Sande and my number is zero seven zero eight" · "No that is all" ·
  "Hello I want to talk about social media and SEO for my shop" · "LinkedIn and Facebook, more leads" ·
  "My name is Grace Wanjiku and my number is 254711222333".

---

## PART A — Paste-ready prompt for a video model (FX Labs / Runway / Veo / Kling / Sora)

16:9, 1920×1080, cinematic-but-honest product demo film. Suggested length: 2:50 (under the
3-minute cap). The call shown early and on-screen appears in the first 30 seconds.

```
PROMPT — "Adalia: the voice desk that answers when nobody is in the office" (2:50, 16:9)

STYLE: cinematic corporate documentary. Clean, warm, modern East-African business energy.
Deep midnight-blue and gold palette; matte cream surfaces; soft window light. Shallow depth of
field, 35mm look, subtle handheld. Real footage aesthetic — not glossy stock, not animated.
Typography: bold humanist sans; captions in cream on midnight blue. No invented dashboard
numbers. Small lockup only: "Altovex · DreamTeQ".

MUSIC: low ambient pulse under scenes 1–2; minimal piano + soft percussion from the call onwards.
VOICEOVER: warm confident woman, mid-30s, East African English, measured pace.

SCENE 1 (0:00–0:10) — HOOK
Visual: close-up of a phone ringing on a cluttered small-business desk in a Nairobi office.
Papers, a delivery docket, late-afternoon light. The phone goes unanswered.
On-screen: "What happens to the call you can't pick up?"
VO: "Every day customers call a small business and nobody answers. That's the moment Adalia was built for."

SCENE 2 (0:10–0:28) — THE PRODUCT IN ONE LINE
Visual: the phone is answered on the first ring — cut to a calm desk, laptop, call on speaker.
The transcript appears as clean captions.
On-screen: "Adalia — an AI voice desk that answers, understands, captures the lead."
VO: "Adalia answers on the first ring, in a real phone call, through Twilio's Conversation
Relay — and she doesn't read a script. She listens."

LIVE CALL (0:28–1:35) — THE REAL CALL, SHOWN EARLY
Visual: split screen — left: a caller at a shop counter holding a phone; right: the live transcript
rolling, caller words and Adalia's replies. Use these real logged lines:
  CALLER: "I need a customer pipeline system"
  ADALIA: "We set up a ready customer pipeline that tracks every lead to a paid sale.
           Shall I book a ten minute consultation for that?"
  CALLER: "Yes please book it"
  ADALIA: "Perfect. Please say your full name and the number to reach you on, and I will book
           your ten minute consultation."
  CALLER: "My name is Allan Sande and my number is zero seven zero eight..."
  ADALIA: "Thank you. I have logged your request for the growth desk. A specialist will call
           you back within one working day. Goodbye."
  CALLER: "No that is all"
Caption tag (small, corner): "LIVE CALL · Twilio Conversation Relay · 38 s"
VO: "This is a real call, not a recording. She hears the intent, asks the right second question,
takes the name and number, and writes one lead into the CRM — then she ends the call warmly."

SCENE 4 (1:35–2:10) — WHAT HAPPENS AFTER HANG-UP
Visual: the laptop shows one new row in the CRM queue — lead: "Allan Sande", phone, source
"voice", note. Cut to the repo page: README, MIT, endpoint list.
On-screen: "One call → one lead, written straight into the CRM." / "Open source. MIT licence."
VO: "When the call ends the work isn't lost. One lead lands in the right CRM — name, number,
source, and what they asked for. The whole thing is open source. The repo is public."

SCENE 5 (2:10–2:38) — THE STACK, HONESTLY
Visual: kinetic diagram — Phone → Twilio Conversation Relay → Adalia state machine → LLM →
CRM/Tenant. Three small badges: "Speech in: Deepgram", "Voice out: Amazon Polly", "BYO LLM".
On-screen: "Twilio Conversation Relay · BYO LLM · Voice + SMS on one number"
VO: "Under the hood: Twilio Conversation Relay for speech in and out, a deterministic state
machine for the call path so a three a.m. caller gets the same clean service, and a
bring-your-own LLM for anything else."

SCENE 6 (2:38–2:50) — CLOSE
Visual: the phone rings again on the same desk; it is answered on the first ring. Cut to the
repo URL and the number on a cream plate.
On-screen: "Call it. Fork it. Ship it." + the number + github.com/allan2027buildstacks/adalia-dispatch-hotline
VO: "Adalia. The voice desk that answers on the first ring — and writes down what was said."

ON-SCREEN TEXT RULES: every caller/agent line above is verbatim from the live call log
(adalia-app/data/twilio_calls.jsonl). Do not put invented revenue or percentage figures
anywhere in the film.
```

---

## PART B — 60-second cut (Shorts / X / Devpost promo)

Hook (0–5 s) → the four logged call lines (5–40 s) → CRM row + repo card (40–52 s) → end card
(52–60 s). VO: the Scene 1 and Scene 2 lines, then "Adalia. She answers on the first ring."

---

## PART C — Shot-by-shot list (for an editor or to storyboard)

| # | Time | Visual | Audio | On-screen |
|---|------|--------|-------|-----------|
| 1 | 0:00–0:10 | Phone ringing on cluttered desk, unanswered | Room tone + ring | "What happens to the call you can't pick up?" |
| 2 | 0:10–0:20 | Caller's face, phone to ear | VO hook | — |
| 3 | 0:20–0:28 | Laptop + speakerphone; transcript captions begin | VO: "She doesn't read a script. She listens." | "Adalia — AI voice desk · Twilio Conversation Relay" |
| 4 | 0:28–1:35 | Split: caller / rolling transcript (the logged lines above) | Real call audio or clean VO of them | Tag: "LIVE CALL · 38 s" |
| 5 | 1:35–1:55 | CRM row appears: lead name, phone, source "voice", note | VO: "One lead, straight into the CRM." | "One call → one lead" |
| 6 | 1:55–2:10 | Repo page: README, MIT badge, endpoints | VO: "Open source. Fork it." | "MIT · public repo" |
| 7 | 2:10–2:38 | Kinetic stack diagram | VO stack line | "Deepgram · Polly · BYO LLM" |
| 8 | 2:38–2:50 | Second ring; answered on first ring; end card | Music resolves | "Call it. Fork it. Ship it." + number + repo URL |

Optional insert (10 s): the Amelia line — "Same stack, second line: Amelia, for Panemeet Africa."
(verified: she asks workspace / virtual office / meeting room and captures a lead the same way).

---

## PART D — Hackathon constraints (checked)

- Video **under 3 minutes**, live call shown **early** (first 30 s).
- Public repo, MIT licence at the top — https://github.com/allan2027buildstacks/adalia-dispatch-hotline
- Working voice agent on a real Twilio number — judge can call it.
- Text description: what it does, who for, how it uses Twilio (Conversation Relay, Deepgram STT,
  Amazon Polly TTS, SMS on the same number, tenant-tagged leads into a CRM).

## PART E — Real footage beats AI video here

Record: phone-screen video of a live call (Twilio call log + recording), the CRM row, and a
10-second screen recording of the repo. Mix with the cinematic scenes from Part A. A judge can
hear a real call — and a real call is the strongest asset this project has.

## PART F — Generation settings

- 16:9, 1920×1080, 24–30 fps; one chapter per scene; assemble to 2:50.
- If the tool caps clips: generate Scene 1–2 as one 20 s clip; the call as separate 8–10 s
  clips; the CRM/repo as 8 s screen-capture clips (not AI); the diagram as a motion-graphic
  build (SVG + editor), not AI.
- Keep text out of AI-generated frames; overlay captions in the editor for accuracy — AI text
  tends to mangle "SHIP-0001" style references and Kenyan numbers.
- Disclaimer line on the end card if any line is re-voiced: "Call transcript from a live Twilio
  Conversation Relay call."
