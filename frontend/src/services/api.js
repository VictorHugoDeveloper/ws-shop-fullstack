const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Erro inesperado" }));
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

export function getProducts(category) {
  const params = category ? `?category=${encodeURIComponent(category)}` : "";
  return request(`/products${params}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function getCart() {
  return request("/cart");
}

export function addCartItem(productId, quantity) {
  return request("/cart/items", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, quantity }),
  });
}

export function updateCartItem(id, quantity) {
  return request(`/cart/items/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(id) {
  return request(`/cart/items/${id}`, { method: "DELETE" });
}

export function applyCoupon(code) {
  return request("/cart/coupon", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export function removeCoupon() {
  return request("/cart/coupon", { method: "DELETE" });
}
