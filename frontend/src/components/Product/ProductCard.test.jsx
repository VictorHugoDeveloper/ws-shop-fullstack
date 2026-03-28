import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import ProductCard from "./ProductCard";

vi.mock("../../context/CartContext", () => ({
  useCart: () => ({ addItem: vi.fn(), totalItems: 0 }),
}));

function renderCard(overrides = {}) {
  const product = {
    id: 1,
    name: "Camiseta Básica",
    category: "roupas",
    price: 49.9,
    stock: 15,
    image_url: null,
    ...overrides,
  };

  return render(
    <BrowserRouter>
      <ProductCard product={product} />
    </BrowserRouter>,
  );
}

describe("ProductCard", () => {
  it("renders product name and price", () => {
    renderCard();
    expect(screen.getByText("Camiseta Básica")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s?49,90/)).toBeInTheDocument();
  });

  it("disables add button when out of stock", () => {
    renderCard({ stock: 0 });
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
  });

  it("shows out of stock badge when stock is 0", () => {
    renderCard({ stock: 0 });
    expect(screen.getByText("Fora de estoque")).toBeInTheDocument();
  });

  it("shows low stock badge when stock <= 5", () => {
    renderCard({ stock: 3 });
    expect(screen.getByText("Últimas unidades")).toBeInTheDocument();
  });

  it("does not show stock badge when stock > 5", () => {
    renderCard({ stock: 15 });
    expect(screen.queryByText("Fora de estoque")).not.toBeInTheDocument();
    expect(screen.queryByText("Últimas unidades")).not.toBeInTheDocument();
  });

  it("shows category badge", () => {
    renderCard({ category: "calçados" });
    expect(screen.getByText("calçados")).toBeInTheDocument();
  });
});
