# AI Sales Agent — Demo

An AI-powered voice sales agent for banks and enterprises. Handles outbound/inbound sales conversations via browser-based voice. Built as a demo prototype.

---

## What It Does

- Conducts a 4-stage sales call: **Intro → Objection Handling → Lead Qualification → Book Meeting**
- Speaks and listens in **English and Arabic**
- Detects when to advance stages automatically (LLM-decided)
- Escalates to a human agent when needed
- Logs every call with full transcript, lead data, and outcome
- Dashboard shows live transcript, call history, and analytics

---

## Tech Stack

| Layer | Tool |
|---|---|
| Backend | Python 3.13 + FastAPI |
| Frontend | Next.js 16 + Tailwind CSS + shadcn/ui |
| LLM | Groq API — `llama-3.3-70b-versatile` |
| STT | Groq Whisper — `whisper-large-v3` |
| TTS | Edge TTS (free, no key needed) |
| Voice I/O | WebRTC (browser mic, push-to-talk) |
| Database | SQLite |

---

## Project Structure

```
/
├── backend/
│   ├── main.py                    # FastAPI entry point
│   ├── requirements.txt
│   ├── config/
│   │   └── sales_script.json      # 4-stage sales script (swap per client)
│   ├── routers/
│   │   ├── call.py                # WebSocket pipeline
│   │   ├── chat.py                # POST /chat
│   │   ├── stt.py                 # POST /stt
│   │   ├── tts.py                 # POST /tts
│   │   └── sessions.py            # GET /sessions
│   ├── services/
│   │   ├── llm_service.py
│   │   ├── stt_service.py
│   │   ├── tts_service.py
│   │   ├── script_engine.py
│   │   ├── session_manager.py
│   │   └── logging_service.py
│   └── db/
│       └── database.py
└── frontend/
    ├── app/
    │   ├── call/page.tsx          # Live call interface
    │   ├── history/page.tsx       # Call history
    │   └── analytics/page.tsx     # Analytics dashboard
    └── components/
        └── sidebar.tsx
```

---

## Setup

### 1. Get a Groq API Key
Sign up at [console.groq.com](https://console.groq.com) → API Keys → Create key.

### 2. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # add your GROQ_API_KEY
uvicorn main:app --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Usage

1. Open the dashboard and go to **Active Call**
2. Click **Start Call**
3. Hold the mic button to speak, release to send
4. The agent responds in voice and text
5. Click **End Call** when done
6. View the transcript in **Call History**
7. View aggregated stats in **Analytics**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `WS` | `/call/{session_id}` | Full voice pipeline |
| `POST` | `/chat` | Text-only conversation |
| `POST` | `/stt` | Audio file → transcript |
| `POST` | `/tts` | Text → audio |
| `GET` | `/sessions` | All call logs |
| `GET` | `/sessions/{id}` | Single call log |

---

## Customising the Sales Script

Edit `backend/config/sales_script.json` to change the agent name, company, objection responses, and qualification questions. No code changes needed.

---

## Acceptance Criteria

- [x] Working voice agent prototype
- [ ] Sales script loaded and tested
- [ ] Demo recording of a sample sales call
- [ ] Document learnings: what worked, what didn't, limitations

---

## Limitations (Demo Scope)

- Runs locally only — no public URL or real phone calls
- Groq free tier has limited daily API calls
- Session state is in-memory — restarts clear active sessions
- No authentication or multi-user support
