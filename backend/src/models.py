from decimal import Decimal

from pydantic import BaseModel, Field


class AddCartItemRequest(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class UpdateCartItemRequest(BaseModel):
    quantity: int = Field(ge=0)


class ApplyCouponRequest(BaseModel):
    code: str = Field(min_length=1)


class ProductResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    price: Decimal
    stock: int
    category: str
    image_url: str | None = None


class CartItemResponse(BaseModel):
    id: int
    product_id: int
    name: str
    unit_price: Decimal
    quantity: int
    subtotal: Decimal


class CouponInfo(BaseModel):
    coupon_code: str
    discount_type: str
    discount_value: Decimal
    discount_amount: Decimal


class CartResponse(BaseModel):
    items: list[CartItemResponse]
    total_items: int
    subtotal: Decimal
    discount: Decimal = Decimal("0.00")
    total: Decimal
    coupon: CouponInfo | None = None
