import json
from fastapi import APIRouter, HTTPException
from db.database import get_connection

router = APIRouter(prefix="/sessions", tags=["sessions"])

def row_to_dict(row) -> dict:
    d = dict(row)
    # Deserialize JSON-stored fields back to lists/dicts
    d["stages_completed"] = json.loads(d["stages_completed"])
    d["lead_data"] = json.loads(d["lead_data"])
    return d

@router.get("")
def list_sessions():
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM calls ORDER BY started_at DESC").fetchall()
    return [row_to_dict(r) for r in rows]

@router.get("/{session_id}")
def get_session(session_id: str):
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM calls WHERE session_id = ?", (session_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Session not found")
    return row_to_dict(row)
