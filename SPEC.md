# AI Sales Agent — Project Spec

## Overview
AI-powered voice sales agent for banks and enterprises. Handles outbound/inbound sales conversations via browser-based voice (WebRTC). Demo-only, no production infra.

---

## Target Users
Banks and enterprises automating initial sales outreach.

---

## Tech Stack
| Layer | Tool |
|---|---|
| Backend | Python 3.13 + FastAPI |
| Frontend | Next.js (not yet built) |
| LLM | Groq API — `llama-3.3-70b-versatile` |
| STT | Groq Whisper — `whisper-large-v3` |
| TTS | Edge TTS (free, no key needed) |
| Voice I/O | WebRTC (browser mic) |
| Database | SQLite |
| Languages | English + Arabic |

---

## Entity Types

### Session
```
session_id: str          # unique per call
engine: ScriptEngine     # tracks stage + lead data
history: list[dict]      # full conversation as {role, content}
language: str            # detected language (en / ar)
status: active | completed | handed_off
started_at: datetime
```

### ScriptEngine
```
current_stage: str       # intro | objection_handling | lead_qualification | book_meeting
stages_completed: list
lead_data: dict          # key/value pairs collected during qualification
```

### LeadData (collected during qualification)
```
monthly_interactions: str
current_tools: str
decision_maker: str
timeline: str
```

---

## Call Flow (4 Stages)
```
1. INTRO
   Goal: Introduce agent + company, get permission to continue
   Behaviour: Strict (follows script)

2. OBJECTION HANDLING
   Goal: Address resistance, keep conversation going
   Behaviour: Adaptive (LLM speaks naturally)

3. LEAD QUALIFICATION
   Goal: Gather fit information via 4 key questions
   Behaviour: Strict (one question at a time)

4. BOOK MEETING / HANDOFF
   Goal: Secure follow-up or transfer to human
   Behaviour: Strict (uses closing lines from script)
```

Stage transitions are **LLM-decided** via tokens in the response:
- `[ADVANCE_STAGE]` — move to next stage
- `[HUMAN_HANDOFF]` — escalate to human agent

---

## Features (Demo Scope)
1. Real-time objection handling
2. CRM sync *(planned — not yet built)*
3. Call analytics dashboard *(planned — not yet built)*
4. Human handoff detection
5. Compliance guardrails *(planned — not yet built)*

---

## Folder Structure
```
backend/
├── main.py                        # FastAPI entry, load_dotenv runs first
├── requirements.txt
├── .env                           # GROQ_API_KEY (gitignored)
├── .gitignore
├── config/
│   └── sales_script.json          # 4-stage generic script (swap per client)
├── routers/
│   ├── chat.py                    # POST /chat
│   ├── stt.py                     # POST /stt
│   └── tts.py                     # POST /tts
├── services/
│   ├── script_engine.py           # Stage + lead data state
│   ├── llm_service.py             # Groq LLM calls
│   ├── stt_service.py             # Groq Whisper calls
│   └── tts_service.py             # Edge TTS synthesis
└── db/                            # SQLite (Item 7, not yet built)

frontend/                          # Next.js (not yet built)
```

---

## API Contract

### POST /chat
```
Request:  { session_id: str, message: str }
Response: { reply: str, stage: str, advanced: bool, handoff: bool, summary: dict }
```

### POST /stt
```
Request:  multipart/form-data — audio file (wav, mp3, webm, m4a)
Response: { transcript: str, language: str }
```

### POST /tts
```
Request:  { text: str, language: str }   # language: "en" | "ar"
Response: audio/mpeg binary stream
```

### GET /
```
Response: { status: "ok" }
```

---

## Acceptance Criteria
- [ ] Working voice agent prototype
- [ ] Sales script loaded and tested
- [ ] Demo recording of a sample sales call
- [ ] Document learnings: what worked, what didn't, limitations

---

## Build Itinerary
- [x] Item 1: Project setup
- [x] Item 2: Sales script engine
- [x] Item 3: LLM integration
- [x] Item 4: STT integration
- [x] Item 5: TTS integration
- [ ] Item 6: Conversation state manager
- [ ] Item 7: SQLite logging
- [ ] Item 8: WebSocket pipeline
- [ ] Item 9: API testing
