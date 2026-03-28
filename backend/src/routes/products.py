from fastapi import APIRouter, Query

from src.models import ProductResponse
from src.services import product_service

router = APIRouter(prefix="/products", tags=["Products"])


@router.get(
    "",
    response_model=list[ProductResponse],
    summary="Listar produtos",
    description="Retorna todos os produtos. Filtre por categoria usando o query parameter.",
)
def list_products(category: str | None = Query(None, description="Filtrar por categoria")):
    products = product_service.list_products(category)
    return products


@router.get(
    "/{product_id}",
    response_model=ProductResponse,
    summary="Buscar produto por ID",
    description="Retorna os detalhes de um produto específico.",
    responses={404: {"description": "Produto não encontrado"}},
)
def get_product(product_id: int):
    return product_service.get_product(product_id)
