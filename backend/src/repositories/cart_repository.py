from psycopg2.extras import RealDictCursor

from src.database import get_connection


def get_all_items():
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT ci.id, ci.product_id, p.name, p.price AS unit_price, ci.quantity, "
                "(p.price * ci.quantity) AS subtotal "
                "FROM cart_items ci "
                "JOIN products p ON ci.product_id = p.id "
                "ORDER BY ci.id"
            )
            return cur.fetchall()


def get_item_by_id(item_id):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT ci.id, ci.product_id, ci.quantity, p.stock "
                "FROM cart_items ci "
                "JOIN products p ON ci.product_id = p.id "
                "WHERE ci.id = %s",
                (item_id,),
            )
            return cur.fetchone()


def get_item_by_product_id(product_id):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT ci.id, ci.product_id, ci.quantity, p.stock "
                "FROM cart_items ci "
                "JOIN products p ON ci.product_id = p.id "
                "WHERE ci.product_id = %s",
                (product_id,),
            )
            return cur.fetchone()


def add_item(product_id, quantity):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "INSERT INTO cart_items (product_id, quantity) VALUES (%s, %s) RETURNING id, product_id, quantity",
                (product_id, quantity),
            )
            return cur.fetchone()


def update_item_quantity(item_id, quantity):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "UPDATE cart_items SET quantity = %s WHERE id = %s RETURNING id, product_id, quantity",
                (quantity, item_id),
            )
            return cur.fetchone()


def delete_item(item_id):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM cart_items WHERE id = %s", (item_id,))
            return cur.rowcount > 0


def get_coupon_by_code(code):
    with get_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT id, code, discount_type, discount_value, active, expires_at FROM coupons WHERE code = %s",
                (code,),
            )
            return cur.fetchone()
