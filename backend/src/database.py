import os
from contextlib import contextmanager

from dotenv import load_dotenv
from psycopg2.pool import ThreadedConnectionPool

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

pool: ThreadedConnectionPool | None = None


def init_pool():
    global pool
    pool = ThreadedConnectionPool(
        minconn=1,
        maxconn=10,
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        dbname=os.getenv("DB_NAME", "wisesales"),
        user=os.getenv("DB_USER", "wisesales"),
        password=os.getenv("DB_PASSWORD", "wisesales123"),
    )


def close_pool():
    global pool
    if pool:
        pool.closeall()
        pool = None


@contextmanager
def get_connection():
    conn = pool.getconn()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        pool.putconn(conn)
