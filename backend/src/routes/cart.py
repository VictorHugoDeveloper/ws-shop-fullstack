from fastapi import APIRouter, status

from src.models import (
    AddCartItemRequest,
    ApplyCouponRequest,
    CartResponse,
    UpdateCartItemRequest,
)
from src.services import cart_service

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get(
    "",
    response_model=CartResponse,
    summary="Ver carrinho",
    description="Retorna todos os itens do carrinho com totais e cupom aplicado.",
)
def get_cart():
    return cart_service.get_cart()


@router.post(
    "/items",
    status_code=status.HTTP_201_CREATED,
    summary="Adicionar item ao carrinho",
    description="Adiciona um produto ao carrinho. Se já existe, soma a quantidade.",
    responses={
        404: {"description": "Produto não encontrado"},
        409: {"description": "Estoque insuficiente"},
    },
)
def add_cart_item(body: AddCartItemRequest):
    return cart_service.add_item(body.product_id, body.quantity)


@router.patch(
    "/items/{item_id}",
    summary="Atualizar quantidade",
    description="Atualiza a quantidade de um item. Quantidade 0 remove o item.",
    responses={
        404: {"description": "Item não encontrado"},
        409: {"description": "Estoque insuficiente"},
    },
)
def update_cart_item(item_id: int, body: UpdateCartItemRequest):
    result = cart_service.update_item(item_id, body.quantity)
    if result is None:
        return {"detail": "Item removido do carrinho"}
    return result


@router.delete(
    "/items/{item_id}",
    status_code=status.HTTP_200_OK,
    summary="Remover item",
    description="Remove um item do carrinho.",
    responses={404: {"description": "Item não encontrado"}},
)
def remove_cart_item(item_id: int):
    cart_service.remove_item(item_id)
    return {"detail": "Item removido do carrinho"}


@router.post(
    "/coupon",
    response_model=CartResponse,
    summary="Aplicar cupom",
    description="Aplica um cupom de desconto ao carrinho.",
    responses={400: {"description": "Cupom inválido, inativo ou expirado"}},
)
def apply_coupon(body: ApplyCouponRequest):
    return cart_service.apply_coupon(body.code)


@router.delete(
    "/coupon",
    summary="Remover cupom",
    description="Remove o cupom aplicado ao carrinho.",
)
def remove_coupon():
    cart_service.remove_coupon()
    return {"detail": "Cupom removido"}
