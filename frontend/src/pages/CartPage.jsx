import { useCart } from "../context/CartContext";
import CartItem from "../components/Cart/CartItem";
import CartSummary from "../components/Cart/CartSummary";
import EmptyState from "../components/UI/EmptyState";
import { ShoppingBag } from "lucide-react";

export default function CartPage() {
  const { items, isLoading } = useCart();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState icon={ShoppingBag} />;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-text-primary">Carrinho de Compras</h1>

      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex flex-1 flex-col gap-4 lg:w-2/3">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <div className="lg:w-1/3">
          <div className="sticky top-24">
            <CartSummary />
          </div>
        </div>
      </div>
    </div>
  );
}
