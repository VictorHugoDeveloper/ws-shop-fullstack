from fastapi import HTTPException

from src.repositories import product_repository


def list_products(category=None):
    return product_repository.get_all(category)


def get_product(product_id):
    product = product_repository.get_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return product
