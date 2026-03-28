import { render, screen, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { CartProvider, useCart } from "./CartContext";
import * as api from "../services/api";

vi.mock("../services/api");

function TestConsumer() {
  const { items, total, subtotal, discount, coupon, addItem, removeItem, applyCoupon } = useCart();
  return (
    <div>
      <span data-testid="items-count">{items.length}</span>
      <span data-testid="subtotal">{subtotal}</span>
      <span data-testid="discount">{discount}</span>
      <span data-testid="total">{total}</span>
      <span data-testid="coupon">{coupon ? coupon.coupon_code : "none"}</span>
      <button data-testid="add" onClick={() => addItem(1, 1)}>Add</button>
      <button data-testid="remove" onClick={() => removeItem(1)}>Remove</button>
      <button data-testid="apply-coupon" onClick={() => applyCoupon("DESCONTO10")}>Coupon</button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <CartProvider>
      <TestConsumer />
    </CartProvider>,
  );
}

describe("CartContext", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.getCart.mockResolvedValue({ items: [], total_items: 0, subtotal: 0, discount: 0, total: 0, coupon: null });
  });

  it("loads cart on mount", async () => {
    api.getCart.mockResolvedValue({
      items: [{ id: 1, product_id: 1, name: "Test", unit_price: 10, quantity: 2, subtotal: 20 }],
      total_items: 2,
      subtotal: 20,
      discount: 0,
      total: 20,
      coupon: null,
    });

    renderWithProvider();
    await waitFor(() => {
      expect(screen.getByTestId("items-count").textContent).toBe("1");
    });
  });

  it("calls addItem and refreshes cart", async () => {
    api.addCartItem.mockResolvedValue({});
    api.getCart
      .mockResolvedValueOnce({ items: [], total_items: 0, subtotal: 0, discount: 0, total: 0, coupon: null })
      .mockResolvedValueOnce({
        items: [{ id: 1, product_id: 1, name: "Test", unit_price: 10, quantity: 1, subtotal: 10 }],
        total_items: 1,
        subtotal: 10,
        discount: 0,
        total: 10,
        coupon: null,
      });

    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId("items-count").textContent).toBe("0"));

    await act(async () => {
      screen.getByTestId("add").click();
    });

    await waitFor(() => expect(screen.getByTestId("items-count").textContent).toBe("1"));
  });

  it("calls removeItem and refreshes cart", async () => {
    api.getCart.mockResolvedValueOnce({
      items: [{ id: 1, product_id: 1, name: "Test", unit_price: 10, quantity: 1, subtotal: 10 }],
      total_items: 1,
      subtotal: 10,
      discount: 0,
      total: 10,
      coupon: null,
    });
    api.removeCartItem.mockResolvedValue({});
    api.getCart.mockResolvedValueOnce({ items: [], total_items: 0, subtotal: 0, discount: 0, total: 0, coupon: null });

    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId("items-count").textContent).toBe("1"));

    await act(async () => {
      screen.getByTestId("remove").click();
    });

    await waitFor(() => expect(screen.getByTestId("items-count").textContent).toBe("0"));
  });

  it("applies coupon and updates state", async () => {
    api.applyCoupon.mockResolvedValue({
      items: [],
      total_items: 0,
      subtotal: 100,
      discount: 10,
      total: 90,
      coupon: { coupon_code: "DESCONTO10", discount_type: "percentage", discount_value: 10, discount_amount: 10 },
    });

    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId("coupon").textContent).toBe("none"));

    await act(async () => {
      screen.getByTestId("apply-coupon").click();
    });

    await waitFor(() => expect(screen.getByTestId("coupon").textContent).toBe("DESCONTO10"));
    expect(screen.getByTestId("discount").textContent).toBe("10");
  });
});
