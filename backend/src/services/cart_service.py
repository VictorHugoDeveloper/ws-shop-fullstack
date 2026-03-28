from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException

from src.repositories import cart_repository, product_repository

_applied_coupon = None


def get_cart():
    items = cart_repository.get_all_items()
    cart_items = []
    for item in items:
        cart_items.append({
            "id": item["id"],
            "product_id": item["product_id"],
            "name": item["name"],
            "unit_price": item["unit_price"],
            "quantity": item["quantity"],
            "subtotal": item["subtotal"],
        })

    total_items = sum(i["quantity"] for i in cart_items)
    subtotal = sum(i["subtotal"] for i in cart_items)

    discount = Decimal("0.00")
    coupon_info = None

    global _applied_coupon
    if _applied_coupon:
        coupon = cart_repository.get_coupon_by_code(_applied_coupon["code"])
        is_invalid = not coupon or not coupon["active"]
        if not is_invalid:
            expires_at = coupon["expires_at"]
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            is_invalid = expires_at < datetime.now(timezone.utc)
        if is_invalid:
            _applied_coupon = None
        else:
            if coupon["discount_type"] == "percentage":
                discount = (subtotal * coupon["discount_value"] / Decimal("100")).quantize(Decimal("0.01"))
            else:
                discount = coupon["discount_value"]

            if discount > subtotal:
                discount = subtotal

            coupon_info = {
                "coupon_code": coupon["code"],
                "discount_type": coupon["discount_type"],
                "discount_value": coupon["discount_value"],
                "discount_amount": discount,
            }

    total = subtotal - discount

    return {
        "items": cart_items,
        "total_items": total_items,
        "subtotal": subtotal,
        "discount": discount,
        "total": total,
        "coupon": coupon_info,
    }


def add_item(product_id, quantity):
    product = product_repository.get_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")

    existing = cart_repository.get_item_by_product_id(product_id)
    if existing:
        new_quantity = existing["quantity"] + quantity
        if new_quantity > product["stock"]:
            raise HTTPException(status_code=409, detail="Estoque insuficiente")
        return cart_repository.update_item_quantity(existing["id"], new_quantity)

    if quantity > product["stock"]:
        raise HTTPException(status_code=409, detail="Estoque insuficiente")

    return cart_repository.add_item(product_id, quantity)


def update_item(item_id, quantity):
    item = cart_repository.get_item_by_id(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item não encontrado no carrinho")

    if quantity == 0:
        cart_repository.delete_item(item_id)
        return None

    if quantity > item["stock"]:
        raise HTTPException(status_code=409, detail="Estoque insuficiente")

    return cart_repository.update_item_quantity(item_id, quantity)


def remove_item(item_id):
    item = cart_repository.get_item_by_id(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item não encontrado no carrinho")
    cart_repository.delete_item(item_id)


def apply_coupon(code):
    coupon = cart_repository.get_coupon_by_code(code)
    if not coupon:
        raise HTTPException(status_code=400, detail="Cupom não encontrado")

    if not coupon["active"]:
        raise HTTPException(status_code=400, detail="Cupom inativo")

    expires_at = coupon["expires_at"]
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Cupom expirado")

    global _applied_coupon
    _applied_coupon = {"code": coupon["code"]}

    return get_cart()


def remove_coupon():
    global _applied_coupon
    _applied_coupon = None


def reset_coupon():
    global _applied_coupon
    _applied_coupon = None
