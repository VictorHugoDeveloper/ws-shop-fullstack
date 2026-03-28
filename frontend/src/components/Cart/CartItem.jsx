import { useState } from "react";
import { Trash2, Minus, Plus } from "lucide-react";
import { useCart } from "../../context/CartContext";

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export default function CartItem({ item }) {
  const { updateItem, removeItem } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);

  const imageUrl = `https://placehold.co/120x120/1B3A2D/FFFFFF?text=${encodeURIComponent(item.name)}`;

  async function handleQuantityChange(newQuantity) {
    try {
      setIsUpdating(true);
      await updateItem(item.id, newQuantity);
    } catch {
      // reverts via fetchCart
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleRemove() {
    try {
      setIsUpdating(true);
      await removeItem(item.id);
    } catch {
      // handled by context
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 sm:p-6">
      <img src={imageUrl} alt={item.name} className="h-20 w-20 flex-shrink-0 rounded-lg object-cover" />

      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <h3 className="font-bold tracking-tight text-text-primary">{item.name}</h3>
          <p className="text-sm text-text-secondary">{formatBRL(item.unit_price)} cada</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-border">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={item.quantity <= 1 || isUpdating}
              className="p-2 text-text-secondary transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[2rem] text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={isUpdating}
              className="p-2 text-text-secondary transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <p className="min-w-[5rem] text-right font-bold text-primary">{formatBRL(item.subtotal)}</p>

          <button
            onClick={handleRemove}
            disabled={isUpdating}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-badge-out hover:text-danger disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
