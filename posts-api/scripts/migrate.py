"""Schema migration: add new columns to existing tables and create new tables."""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app
from database.models import db
from sqlalchemy import text


def column_exists(conn, table, column):
    result = conn.execute(text("""
        SELECT 1 FROM information_schema.columns
        WHERE table_name = :table AND column_name = :column
    """), {"table": table, "column": column})
    return result.fetchone() is not None


def table_exists(conn, table):
    result = conn.execute(text("""
        SELECT 1 FROM information_schema.tables
        WHERE table_name = :table
    """), {"table": table})
    return result.fetchone() is not None


def main():
    with app.app_context():
        with db.engine.connect() as conn:

            # ── users: add card_number and subscribed ──────────────────
            if not column_exists(conn, "users", "card_number"):
                conn.execute(text("ALTER TABLE users ADD COLUMN card_number INTEGER"))
                print("Added column: users.card_number")

            if not column_exists(conn, "users", "subscribed"):
                conn.execute(text(
                    "ALTER TABLE users ADD COLUMN subscribed BOOLEAN NOT NULL DEFAULT false"
                ))
                print("Added column: users.subscribed")

            # ── content: add rating ────────────────────────────────────
            if table_exists(conn, "content") and not column_exists(conn, "content", "rating"):
                conn.execute(text(
                    "ALTER TABLE content ADD COLUMN rating DOUBLE PRECISION NOT NULL DEFAULT 0"
                ))
                print("Added column: content.rating")

            # ── favorites table ───────────────────────────────────────
            if not table_exists(conn, "favorites"):
                conn.execute(text("""
                    CREATE TABLE favorites (
                        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                        content_id INTEGER NOT NULL REFERENCES content(id) ON DELETE CASCADE,
                        PRIMARY KEY (user_id, content_id)
                    )
                """))
                print("Created table: favorites")

            # ── drop posts table (no longer used) ─────────────────────
            if table_exists(conn, "posts"):
                conn.execute(text("DROP TABLE posts"))
                print("Dropped table: posts")

            conn.commit()

        # ── create content and seasons tables if needed ────────────────
        db.create_all()
        print("Schema up to date.")


if __name__ == "__main__":
    main()
