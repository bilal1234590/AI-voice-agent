from datetime import datetime
from services.script_engine import ScriptEngine

class CallSession:
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.engine = ScriptEngine()
        self.history: list[dict] = []
        self.language: str = "en"
        self.status: str = "active"  # active | completed | handed_off
        self.started_at: datetime = datetime.utcnow()

    def add_user_message(self, text: str):
        self.history.append({"role": "user", "content": text})

    def add_agent_message(self, text: str):
        self.history.append({"role": "assistant", "content": text})

    def set_language(self, language: str):
        # Update detected language so TTS uses the correct voice
        self.language = language if language in ("en", "ar") else "en"

    def mark_completed(self):
        self.status = "completed"

    def mark_handed_off(self):
        self.status = "handed_off"

    def duration_seconds(self) -> float:
        return (datetime.utcnow() - self.started_at).total_seconds()

    def to_dict(self) -> dict:
        return {
            "session_id": self.session_id,
            "status": self.status,
            "language": self.language,
            "started_at": self.started_at.isoformat(),
            "duration_seconds": self.duration_seconds(),
            "summary": self.engine.get_summary(),
        }


class SessionManager:
    def __init__(self):
        self._sessions: dict[str, CallSession] = {}

    def get_or_create(self, session_id: str) -> CallSession:
        if session_id not in self._sessions:
            self._sessions[session_id] = CallSession(session_id)
        return self._sessions[session_id]

    def get(self, session_id: str) -> CallSession | None:
        return self._sessions.get(session_id)

    def end_session(self, session_id: str):
        session = self.get(session_id)
        if session:
            session.mark_completed()

# Single shared instance — imported by routers that need session state
manager = SessionManager()
