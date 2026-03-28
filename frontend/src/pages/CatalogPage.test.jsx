import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CatalogPage from "./CatalogPage";
import * as api from "../services/api";

vi.mock("../services/api");

vi.mock("../context/CartContext", () => ({
  useCart: () => ({ addItem: vi.fn(), totalItems: 0 }),
}));

const mockProducts = [
  { id: 1, name: "Camiseta", category: "roupas", price: 49.9, stock: 15, image_url: null },
  { id: 2, name: "Calça", category: "roupas", price: 129.9, stock: 8, image_url: null },
  { id: 3, name: "Tênis", category: "calçados", price: 299.9, stock: 3, image_url: null },
];

function renderPage() {
  return render(
    <BrowserRouter>
      <CatalogPage />
    </BrowserRouter>,
  );
}

describe("CatalogPage", () => {
  beforeEach(() => {
    api.getProducts.mockResolvedValue(mockProducts);
  });

  it("renders page title", async () => {
    renderPage();
    expect(screen.getByText("Catálogo de Produtos")).toBeInTheDocument();
  });

  it("shows all products after loading", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Camiseta")).toBeInTheDocument();
      expect(screen.getByText("Calça")).toBeInTheDocument();
      expect(screen.getByText("Tênis")).toBeInTheDocument();
    });
  });

  it("shows category filter buttons", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Todos" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "roupas" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "calçados" })).toBeInTheDocument();
    });
  });

  it("filters products by category", async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => expect(screen.getByText("Camiseta")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "calçados" }));

    expect(screen.getByText("Tênis")).toBeInTheDocument();
    expect(screen.queryByText("Camiseta")).not.toBeInTheDocument();
    expect(screen.queryByText("Calça")).not.toBeInTheDocument();
  });

  it("shows all products when Todos is clicked after filtering", async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => expect(screen.getByText("Camiseta")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "calçados" }));
    expect(screen.queryByText("Camiseta")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todos" }));
    expect(screen.getByText("Camiseta")).toBeInTheDocument();
    expect(screen.getByText("Tênis")).toBeInTheDocument();
  });
});
