from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import chat, stt, tts, sessions, call
from db.database import init_db

app = FastAPI(title="AI Sales Agent")

# Allow Next.js dev server to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

app.include_router(chat.router)
app.include_router(stt.router)
app.include_router(tts.router)
app.include_router(sessions.router)
app.include_router(call.router)


@app.get("/")
async def health_check():
    return {"status": "ok"}
