import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import Badge from "../UI/Badge";
import Button from "../UI/Button";
import { useCart } from "../../context/CartContext";

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function getStockBadge(stock) {
  if (stock === 0) return { label: "Fora de estoque", variant: "danger" };
  if (stock <= 5) return { label: "Últimas unidades", variant: "warning" };
  return null;
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const stockBadge = getStockBadge(product.stock);
  const outOfStock = product.stock === 0;
  const imageUrl = `https://placehold.co/400x300/1B3A2D/FFFFFF?text=${encodeURIComponent(product.name)}`;

  async function handleAdd() {
    try {
      setIsAdding(true);
      await addItem(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch {
      // error handled by context
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 ease-in-out hover:shadow-md">
      <div className="relative">
        <img src={imageUrl} alt={product.name} className="h-48 w-full object-cover" loading="lazy" />
        {stockBadge && (
          <div className="absolute right-2 top-2">
            <Badge variant={stockBadge.variant}>{stockBadge.label}</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <Badge variant="default" className="mb-2 self-start">
          {product.category}
        </Badge>
        <h3 className="mb-1 text-lg font-bold tracking-tight text-text-primary">{product.name}</h3>
        <p className="mb-4 mt-auto text-2xl font-bold text-primary">{formatBRL(product.price)}</p>

        <Button onClick={handleAdd} disabled={outOfStock} loading={isAdding} className="w-full">
          {added ? (
            <>
              <Check className="h-4 w-4" /> Adicionado
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" /> Adicionar ao carrinho
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
