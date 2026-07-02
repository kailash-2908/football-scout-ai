import sqlite3
import os
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'scout.db'))

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def ensure_tables():
    with get_db_connection() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS report_cache (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player_name TEXT NOT NULL UNIQUE,
                report_json TEXT NOT NULL,
                cached_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS watchlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player_name TEXT NOT NULL UNIQUE,
                recommendation TEXT NOT NULL,
                radar_json TEXT NOT NULL,
                added_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
        ''')
        conn.commit()

def get_cached_report(name: str) -> Optional[str]:
    with get_db_connection() as conn:
        row = conn.execute(
            "SELECT report_json FROM report_cache WHERE player_name = ?",
            (name,)
        ).fetchone()
        return row['report_json'] if row else None

def save_report(name: str, report_json: str):
    with get_db_connection() as conn:
        conn.execute(
            "INSERT OR REPLACE INTO report_cache (player_name, report_json, cached_at) VALUES (?, ?, datetime('now'))",
            (name, report_json)
        )
        conn.commit()

def cache_expired(name: str, hours: int = 24) -> bool:
    with get_db_connection() as conn:
        row = conn.execute(
            "SELECT cached_at FROM report_cache WHERE player_name = ?",
            (name,)
        ).fetchone()
        if not row:
            return True

        # SQLite datetime('now') is YYYY-MM-DD HH:MM:SS
        try:
            cached_at = datetime.strptime(row['cached_at'], '%Y-%m-%d %H:%M:%S')
        except ValueError:
            # Handle cases where it might be slightly different
            return True

        return datetime.now() > cached_at + timedelta(hours=hours)

def add_to_watchlist(name: str, recommendation: str, radar_json: str):
    with get_db_connection() as conn:
        conn.execute(
            "INSERT OR REPLACE INTO watchlist (player_name, recommendation, radar_json, added_at) VALUES (?, ?, ?, datetime('now'))",
            (name, recommendation, radar_json)
        )
        conn.commit()

def get_watchlist() -> List[Dict[str, Any]]:
    with get_db_connection() as conn:
        rows = conn.execute("SELECT * FROM watchlist ORDER BY id DESC").fetchall()
        return [dict(row) for row in rows]

def remove_from_watchlist(name: str):
    with get_db_connection() as conn:
        conn.execute("DELETE FROM watchlist WHERE player_name = ?", (name,))
        conn.commit()

# Initialize tables on import
ensure_tables()
