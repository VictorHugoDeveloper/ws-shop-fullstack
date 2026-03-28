from contextlib import contextmanager
from datetime import datetime, timezone
from decimal import Decimal
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def sample_products():
    return [
        {
            "id": 1,
            "name": "Camiseta Básica Preta",
            "category": "roupas",
            "price": Decimal("49.90"),
            "stock": 15,
            "image_url": None,
            "description": None,
        },
        {
            "id": 2,
            "name": "Calça Jeans Slim",
            "category": "roupas",
            "price": Decimal("129.90"),
            "stock": 8,
            "image_url": None,
            "description": None,
        },
        {
            "id": 3,
            "name": "Tênis Corrida Pro",
            "category": "calçados",
            "price": Decimal("299.90"),
            "stock": 3,
            "image_url": None,
            "description": None,
        },
        {
            "id": 4,
            "name": "Mochila Notebook 15\"",
            "category": "acessórios",
            "price": Decimal("89.90"),
            "stock": 0,
            "image_url": None,
            "description": None,
        },
    ]


@pytest.fixture
def sample_cart_items():
    return [
        {
            "id": 1,
            "product_id": 1,
            "name": "Camiseta Básica Preta",
            "unit_price": Decimal("49.90"),
            "quantity": 2,
            "subtotal": Decimal("99.80"),
        },
        {
            "id": 2,
            "product_id": 3,
            "name": "Tênis Corrida Pro",
            "unit_price": Decimal("299.90"),
            "quantity": 1,
            "subtotal": Decimal("299.90"),
        },
    ]


@pytest.fixture
def valid_coupon_percentage():
    return {
        "id": 1,
        "code": "DESCONTO10",
        "discount_type": "percentage",
        "discount_value": Decimal("10.00"),
        "active": True,
        "expires_at": datetime(2099, 12, 31, 23, 59, 59, tzinfo=timezone.utc),
    }


@pytest.fixture
def valid_coupon_fixed():
    return {
        "id": 2,
        "code": "VALE15",
        "discount_type": "fixed",
        "discount_value": Decimal("15.00"),
        "active": True,
        "expires_at": datetime(2099, 12, 31, 23, 59, 59, tzinfo=timezone.utc),
    }


@pytest.fixture
def expired_coupon():
    return {
        "id": 3,
        "code": "EXPIRADO20",
        "discount_type": "percentage",
        "discount_value": Decimal("20.00"),
        "active": True,
        "expires_at": datetime(2024, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
    }


@pytest.fixture
def mock_pool():
    mock_conn = MagicMock()
    mock_cursor = MagicMock()
    mock_conn.cursor.return_value.__enter__ = MagicMock(return_value=mock_cursor)
    mock_conn.cursor.return_value.__exit__ = MagicMock(return_value=False)

    @contextmanager
    def fake_get_connection():
        yield mock_conn

    return mock_conn, mock_cursor, fake_get_connection


@pytest.fixture
def client():
    with patch("src.database.init_pool"), patch("src.database.close_pool"):
        from src.main import app

        with TestClient(app) as c:
            yield c
