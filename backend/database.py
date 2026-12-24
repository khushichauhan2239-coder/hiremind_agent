
"""
PostgreSQL connection helper using psycopg2.
Supports local PostgreSQL and Render PostgreSQL.
"""

import os
import psycopg2
import psycopg2.extras
from dotenv import load_dotenv


# Read local credentials from backend/.env during development.
load_dotenv()


def get_connection():
    """Return a PostgreSQL connection."""

    database_url = os.getenv("DATABASE_URL")

    # Production: Render PostgreSQL
    if database_url:
        return psycopg2.connect(
            database_url,
            sslmode="require"
        )

    # Local development: Local PostgreSQL
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "hiremind"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "")
    )


def fetch_all(query, params=None):
    conn = get_connection()
    try:
        with conn.cursor(
            cursor_factory=psycopg2.extras.RealDictCursor
        ) as cur:
            cur.execute(query, params or ())
            rows = cur.fetchall()
            return [dict(row) for row in rows]
    finally:
        conn.close()


def fetch_one(query, params=None):
    conn = get_connection()
    try:
        with conn.cursor(
            cursor_factory=psycopg2.extras.RealDictCursor
        ) as cur:
            cur.execute(query, params or ())
            row = cur.fetchone()
            return dict(row) if row else None
    finally:
        conn.close()


def execute(query, params=None, returning=False):
    conn = get_connection()
    try:
        with conn.cursor(
            cursor_factory=psycopg2.extras.RealDictCursor
        ) as cur:
            cur.execute(query, params or ())
            result = None

            if returning:
                row = cur.fetchone()
                result = dict(row) if row else None

        conn.commit()
        return result

    finally:
        conn.close()
