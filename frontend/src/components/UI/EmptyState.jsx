import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import Button from "./Button";

export default function EmptyState({ icon: Icon = ShoppingBag, title = "Carrinho vazio", message = "Adicione produtos ao seu carrinho para continuar.", actionLabel = "Ver catálogo", actionTo = "/catalog" }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="mb-4 h-16 w-16 text-text-muted" />
      <h2 className="mb-2 text-xl font-bold tracking-tight text-text-primary">{title}</h2>
      <p className="mb-6 text-text-secondary">{message}</p>
      <Link to={actionTo}>
        <Button>{actionLabel}</Button>
      </Link>
    </div>
  );
}
