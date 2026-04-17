import json
from db.database import get_connection
from services.session_manager import CallSession

def save_session(session: CallSession):
    summary = session.engine.get_summary()

    # Flatten conversation history into a readable transcript string
    transcript = "\n".join(
        f"{'User' if m['role'] == 'user' else 'Agent'}: {m['content']}"
        for m in session.history
    )

    with get_connection() as conn:
        conn.execute("""
            INSERT OR REPLACE INTO calls
            (session_id, status, language, started_at, duration_seconds,
             final_stage, stages_completed, lead_data, transcript)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            session.session_id,
            session.status,
            session.language,
            session.started_at.isoformat(),
            session.duration_seconds(),
            summary["current_stage"],
            json.dumps(summary["stages_completed"]),
            json.dumps(summary["lead_data"]),
            transcript,
        ))
        conn.commit()
