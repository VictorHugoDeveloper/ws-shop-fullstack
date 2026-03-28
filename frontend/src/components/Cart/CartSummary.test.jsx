import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import CartSummary from "./CartSummary";

const mockUseCart = vi.fn();

vi.mock("../../context/CartContext", () => ({
  useCart: () => mockUseCart(),
}));

vi.mock("react-router-dom", () => ({
  Link: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

describe("CartSummary", () => {
  it("shows subtotal and total without coupon", () => {
    mockUseCart.mockReturnValue({
      subtotal: 399.7,
      discount: 0,
      total: 399.7,
      coupon: null,
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    });

    render(<CartSummary />);
    const elements = screen.getAllByText(/R\$\s?399,70/);
    expect(elements.length).toBeGreaterThanOrEqual(2);
  });

  it("shows discount line with percentage coupon", () => {
    mockUseCart.mockReturnValue({
      subtotal: 399.7,
      discount: 39.97,
      total: 359.73,
      coupon: { coupon_code: "DESCONTO10", discount_type: "percentage", discount_value: 10, discount_amount: 39.97 },
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    });

    render(<CartSummary />);
    expect(screen.getByText(/10%/)).toBeInTheDocument();
    expect(screen.getAllByText(/39,97/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("DESCONTO10")).toBeInTheDocument();
  });

  it("shows discount line with fixed coupon", () => {
    mockUseCart.mockReturnValue({
      subtotal: 399.7,
      discount: 15,
      total: 384.7,
      coupon: { coupon_code: "VALE15", discount_type: "fixed", discount_value: 15, discount_amount: 15 },
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    });

    render(<CartSummary />);
    expect(screen.getByText("VALE15")).toBeInTheDocument();
    expect(screen.getAllByText(/15,00/).length).toBeGreaterThanOrEqual(1);
  });

  it("shows correct total with coupon applied", () => {
    mockUseCart.mockReturnValue({
      subtotal: 100,
      discount: 10,
      total: 90,
      coupon: { coupon_code: "DESCONTO10", discount_type: "percentage", discount_value: 10, discount_amount: 10 },
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    });

    render(<CartSummary />);
    expect(screen.getByText(/R\$\s?90,00/)).toBeInTheDocument();
  });
});
