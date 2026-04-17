import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "calls.db"

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # allows dict-like access to rows
    return conn

def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS calls (
                session_id      TEXT PRIMARY KEY,
                status          TEXT NOT NULL,
                language        TEXT NOT NULL,
                started_at      TEXT NOT NULL,
                duration_seconds REAL NOT NULL,
                final_stage     TEXT NOT NULL,
                stages_completed TEXT NOT NULL,
                lead_data       TEXT NOT NULL,
                transcript      TEXT NOT NULL
            )
        """)
        conn.commit()
