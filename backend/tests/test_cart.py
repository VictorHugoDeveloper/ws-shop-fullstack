from datetime import datetime, timezone
from decimal import Decimal
from unittest.mock import patch

import pytest
from fastapi import HTTPException

from src.services import cart_service


@pytest.fixture(autouse=True)
def reset_coupon():
    cart_service.reset_coupon()
    yield
    cart_service.reset_coupon()


class TestCartServiceGetCart:
    @patch("src.services.cart_service.cart_repository")
    def test_get_cart_with_items(self, mock_repo, sample_cart_items):
        mock_repo.get_all_items.return_value = sample_cart_items
        result = cart_service.get_cart()
        assert result["total_items"] == 3
        assert result["subtotal"] == Decimal("399.70")
        assert result["discount"] == Decimal("0.00")
        assert result["total"] == Decimal("399.70")
        assert len(result["items"]) == 2

    @patch("src.services.cart_service.cart_repository")
    def test_get_cart_empty(self, mock_repo):
        mock_repo.get_all_items.return_value = []
        result = cart_service.get_cart()
        assert result["total_items"] == 0
        assert result["subtotal"] == 0
        assert result["total"] == 0
        assert result["items"] == []


class TestCartServiceAddItem:
    @patch("src.services.cart_service.cart_repository")
    @patch("src.services.cart_service.product_repository")
    def test_add_new_item(self, mock_prod_repo, mock_cart_repo, sample_products):
        mock_prod_repo.get_by_id.return_value = sample_products[0]
        mock_cart_repo.get_item_by_product_id.return_value = None
        mock_cart_repo.add_item.return_value = {"id": 1, "product_id": 1, "quantity": 2}

        result = cart_service.add_item(1, 2)
        assert result["quantity"] == 2
        mock_cart_repo.add_item.assert_called_once_with(1, 2)

    @patch("src.services.cart_service.cart_repository")
    @patch("src.services.cart_service.product_repository")
    def test_add_existing_item_sums_quantity(self, mock_prod_repo, mock_cart_repo, sample_products):
        mock_prod_repo.get_by_id.return_value = sample_products[0]
        mock_cart_repo.get_item_by_product_id.return_value = {
            "id": 1, "product_id": 1, "quantity": 3, "stock": 15
        }
        mock_cart_repo.update_item_quantity.return_value = {"id": 1, "product_id": 1, "quantity": 5}

        result = cart_service.add_item(1, 2)
        assert result["quantity"] == 5
        mock_cart_repo.update_item_quantity.assert_called_once_with(1, 5)

    @patch("src.services.cart_service.product_repository")
    def test_add_item_product_not_found(self, mock_prod_repo):
        mock_prod_repo.get_by_id.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            cart_service.add_item(999, 1)
        assert exc_info.value.status_code == 404

    @patch("src.services.cart_service.cart_repository")
    @patch("src.services.cart_service.product_repository")
    def test_add_item_insufficient_stock(self, mock_prod_repo, mock_cart_repo, sample_products):
        mock_prod_repo.get_by_id.return_value = sample_products[3]
        mock_cart_repo.get_item_by_product_id.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            cart_service.add_item(4, 1)
        assert exc_info.value.status_code == 409

    @patch("src.services.cart_service.cart_repository")
    @patch("src.services.cart_service.product_repository")
    def test_add_item_existing_exceeds_stock(self, mock_prod_repo, mock_cart_repo, sample_products):
        mock_prod_repo.get_by_id.return_value = sample_products[2]
        mock_cart_repo.get_item_by_product_id.return_value = {
            "id": 1, "product_id": 3, "quantity": 2, "stock": 3
        }
        with pytest.raises(HTTPException) as exc_info:
            cart_service.add_item(3, 2)
        assert exc_info.value.status_code == 409


class TestCartServiceUpdateItem:
    @patch("src.services.cart_service.cart_repository")
    def test_update_item_quantity(self, mock_repo):
        mock_repo.get_item_by_id.return_value = {"id": 1, "product_id": 1, "quantity": 2, "stock": 15}
        mock_repo.update_item_quantity.return_value = {"id": 1, "product_id": 1, "quantity": 5}

        result = cart_service.update_item(1, 5)
        assert result["quantity"] == 5

    @patch("src.services.cart_service.cart_repository")
    def test_update_item_quantity_zero_removes(self, mock_repo):
        mock_repo.get_item_by_id.return_value = {"id": 1, "product_id": 1, "quantity": 2, "stock": 15}
        result = cart_service.update_item(1, 0)
        assert result is None
        mock_repo.delete_item.assert_called_once_with(1)

    @patch("src.services.cart_service.cart_repository")
    def test_update_item_not_found(self, mock_repo):
        mock_repo.get_item_by_id.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            cart_service.update_item(999, 1)
        assert exc_info.value.status_code == 404

    @patch("src.services.cart_service.cart_repository")
    def test_update_item_insufficient_stock(self, mock_repo):
        mock_repo.get_item_by_id.return_value = {"id": 1, "product_id": 1, "quantity": 2, "stock": 3}
        with pytest.raises(HTTPException) as exc_info:
            cart_service.update_item(1, 5)
        assert exc_info.value.status_code == 409


class TestCartServiceRemoveItem:
    @patch("src.services.cart_service.cart_repository")
    def test_remove_item(self, mock_repo):
        mock_repo.get_item_by_id.return_value = {"id": 1, "product_id": 1, "quantity": 2, "stock": 15}
        cart_service.remove_item(1)
        mock_repo.delete_item.assert_called_once_with(1)

    @patch("src.services.cart_service.cart_repository")
    def test_remove_item_not_found(self, mock_repo):
        mock_repo.get_item_by_id.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            cart_service.remove_item(999)
        assert exc_info.value.status_code == 404


class TestCartServiceCoupon:
    @patch("src.services.cart_service.cart_repository")
    def test_apply_percentage_coupon(self, mock_repo, sample_cart_items, valid_coupon_percentage):
        mock_repo.get_coupon_by_code.return_value = valid_coupon_percentage
        mock_repo.get_all_items.return_value = sample_cart_items

        result = cart_service.apply_coupon("DESCONTO10")
        assert result["coupon"]["coupon_code"] == "DESCONTO10"
        assert result["discount"] == Decimal("39.97")
        assert result["total"] == Decimal("359.73")

    @patch("src.services.cart_service.cart_repository")
    def test_apply_fixed_coupon(self, mock_repo, sample_cart_items, valid_coupon_fixed):
        mock_repo.get_coupon_by_code.return_value = valid_coupon_fixed
        mock_repo.get_all_items.return_value = sample_cart_items

        result = cart_service.apply_coupon("VALE15")
        assert result["coupon"]["coupon_code"] == "VALE15"
        assert result["discount"] == Decimal("15.00")
        assert result["total"] == Decimal("384.70")

    @patch("src.services.cart_service.cart_repository")
    def test_apply_expired_coupon(self, mock_repo, expired_coupon):
        mock_repo.get_coupon_by_code.return_value = expired_coupon
        with pytest.raises(HTTPException) as exc_info:
            cart_service.apply_coupon("EXPIRADO20")
        assert exc_info.value.status_code == 400

    @patch("src.services.cart_service.cart_repository")
    def test_apply_nonexistent_coupon(self, mock_repo):
        mock_repo.get_coupon_by_code.return_value = None
        with pytest.raises(HTTPException) as exc_info:
            cart_service.apply_coupon("INVALIDO")
        assert exc_info.value.status_code == 400

    @patch("src.services.cart_service.cart_repository")
    def test_apply_inactive_coupon(self, mock_repo):
        mock_repo.get_coupon_by_code.return_value = {
            "id": 1,
            "code": "INATIVO",
            "discount_type": "percentage",
            "discount_value": Decimal("10.00"),
            "active": False,
            "expires_at": datetime(2099, 12, 31, tzinfo=timezone.utc),
        }
        with pytest.raises(HTTPException) as exc_info:
            cart_service.apply_coupon("INATIVO")
        assert exc_info.value.status_code == 400

    @patch("src.services.cart_service.cart_repository")
    def test_discount_never_exceeds_subtotal(self, mock_repo):
        small_items = [
            {
                "id": 1,
                "product_id": 1,
                "name": "Item Barato",
                "unit_price": Decimal("5.00"),
                "quantity": 1,
                "subtotal": Decimal("5.00"),
            }
        ]
        big_coupon = {
            "id": 1,
            "code": "VALE50",
            "discount_type": "fixed",
            "discount_value": Decimal("50.00"),
            "active": True,
            "expires_at": datetime(2099, 12, 31, tzinfo=timezone.utc),
        }
        mock_repo.get_coupon_by_code.return_value = big_coupon
        mock_repo.get_all_items.return_value = small_items

        result = cart_service.apply_coupon("VALE50")
        assert result["discount"] == Decimal("5.00")
        assert result["total"] == Decimal("0.00")

    def test_remove_coupon(self):
        cart_service._applied_coupon = {"code": "TEST"}
        cart_service.remove_coupon()
        assert cart_service._applied_coupon is None


class TestCartRouteIntegration:
    @patch("src.repositories.cart_repository.get_connection")
    def test_get_cart_endpoint(self, mock_get_conn, client, mock_pool, sample_cart_items):
        mock_conn, mock_cursor, fake_conn = mock_pool
        mock_get_conn.side_effect = fake_conn
        mock_cursor.fetchall.return_value = sample_cart_items

        response = client.get("/cart")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data

    @patch("src.repositories.cart_repository.get_connection")
    @patch("src.repositories.product_repository.get_connection")
    def test_add_item_endpoint_product_not_found(self, mock_prod_conn, mock_cart_conn, client, mock_pool):
        mock_conn, mock_cursor, fake_conn = mock_pool
        mock_prod_conn.side_effect = fake_conn
        mock_cart_conn.side_effect = fake_conn
        mock_cursor.fetchone.return_value = None

        response = client.post("/cart/items", json={"product_id": 999, "quantity": 1})
        assert response.status_code == 404
