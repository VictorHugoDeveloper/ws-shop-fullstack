import { Link, useLocation } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../../context/CartContext";

export default function Header() {
  const { totalItems } = useCart();
  const location = useLocation();

  const navLinks = [
    { to: "/catalog", label: "Catálogo" },
    { to: "/cart", label: "Carrinho" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/catalog" className="text-xl font-bold tracking-tight text-primary">
          WS Shop
        </Link>

        <nav className="flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm font-medium transition-colors duration-200 ${location.pathname === link.to ? "text-primary" : "text-text-secondary hover:text-primary"}`}
            >
              {link.label}
            </Link>
          ))}

          <Link to="/cart" className="relative">
            <ShoppingCart className="h-6 w-6 text-text-secondary transition-colors duration-200 hover:text-primary" />
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
