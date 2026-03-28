from psycopg2.extras import RealDictCursor

from src.database import get_connection


def get_all(category=None):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            if category:
                cur.execute(
                    "SELECT id, name, category, price, stock, image_url FROM products WHERE category = %s ORDER BY id",
                    (category,),
                )
            else:
                cur.execute("SELECT id, name, category, price, stock, image_url FROM products ORDER BY id")
            return cur.fetchall()


def get_by_id(product_id):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT id, name, category, price, stock, image_url FROM products WHERE id = %s",
                (product_id,),
            )
            return cur.fetchone()
