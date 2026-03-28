from decimal import Decimal
from unittest.mock import patch

import pytest
from fastapi import HTTPException

from src.services import product_service


class TestProductService:
    @patch("src.services.product_service.product_repository")
    def test_list_products_returns_all(self, mock_repo, sample_products):
        mock_repo.get_all.return_value = sample_products
        result = product_service.list_products()
        mock_repo.get_all.assert_called_once_with(None)
        assert len(result) == 4

    @patch("src.services.product_service.product_repository")
    def test_list_products_filter_by_category(self, mock_repo, sample_products):
        roupas = [p for p in sample_products if p["category"] == "roupas"]
        mock_repo.get_all.return_value = roupas
        result = product_service.list_products("roupas")
        mock_repo.get_all.assert_called_once_with("roupas")
        assert len(result) == 2

    @patch("src.services.product_service.product_repository")
    def test_list_products_empty_category(self, mock_repo):
        mock_repo.get_all.return_value = []
        result = product_service.list_products("inexistente")
        assert result == []

    @patch("src.services.product_service.product_repository")
    def test_get_product_found(self, mock_repo, sample_products):
        mock_repo.get_by_id.return_value = sample_products[0]
        result = product_service.get_product(1)
        assert result["name"] == "Camiseta Básica Preta"
        assert result["price"] == Decimal("49.90")

    @patch("src.services.product_service.product_repository")
    def test_get_product_not_found(self, mock_repo):
        mock_repo.get_by_id.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            product_service.get_product(999)
        assert exc_info.value.status_code == 404

    @patch("src.services.product_service.product_repository")
    def test_get_product_returns_correct_fields(self, mock_repo, sample_products):
        mock_repo.get_by_id.return_value = sample_products[2]
        result = product_service.get_product(3)
        assert result["category"] == "calçados"
        assert result["stock"] == 3


class TestProductRouteIntegration:
    @patch("src.repositories.product_repository.get_connection")
    def test_list_products_endpoint(self, mock_get_conn, client, mock_pool, sample_products):
        mock_conn, mock_cursor, fake_conn = mock_pool
        mock_get_conn.side_effect = fake_conn
        mock_cursor.fetchall.return_value = sample_products
        mock_cursor.description = [
            ("id",), ("name",), ("category",), ("price",), ("stock",), ("image_url",), ("description",),
        ]

        response = client.get("/products")
        assert response.status_code == 200

    @patch("src.repositories.product_repository.get_connection")
    def test_get_product_not_found_endpoint(self, mock_get_conn, client, mock_pool):
        mock_conn, mock_cursor, fake_conn = mock_pool
        mock_get_conn.side_effect = fake_conn
        mock_cursor.fetchone.return_value = None

        response = client.get("/products/999")
        assert response.status_code == 404
