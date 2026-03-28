import { useState } from "react";
import { Tag, X, Loader2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import Button from "../UI/Button";
import Input from "../UI/Input";

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDiscount(coupon) {
  if (coupon.discount_type === "percentage") return `${coupon.discount_value}%`;
  return formatBRL(coupon.discount_value);
}

export default function CartSummary() {
  const { subtotal, discount, total, coupon, applyCoupon, removeCoupon } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    try {
      setCouponLoading(true);
      setCouponError("");
      setCouponSuccess("");
      await applyCoupon(couponCode.trim());
      setCouponSuccess(`Cupom aplicado! Desconto de ${couponCode.trim()}`);
      setCouponCode("");
    } catch (err) {
      setCouponError(err.detail || "Erro ao aplicar cupom");
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleRemoveCoupon() {
    await removeCoupon();
    setCouponSuccess("");
    setCouponError("");
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="mb-6 text-lg font-bold tracking-tight text-text-primary">Resumo do pedido</h2>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">Subtotal</span>
          <span className="font-medium">{formatBRL(subtotal)}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-sm text-accent">
            <span>Desconto {coupon && `(${formatDiscount(coupon)})`}</span>
            <span className="font-medium">- {formatBRL(discount)}</span>
          </div>
        )}

        <div className="border-t border-border pt-3">
          <div className="flex justify-between">
            <span className="text-lg font-bold text-text-primary">Total</span>
            <span className="text-lg font-bold text-primary">{formatBRL(total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-border pt-6">
        {coupon ? (
          <div className="flex items-center justify-between rounded-lg border border-accent bg-green-50 px-3 py-2">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-accent">{coupon.coupon_code}</span>
            </div>
            <button onClick={handleRemoveCoupon} className="text-text-muted hover:text-danger">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Código do cupom"
                error={couponError}
                onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
              />
              <Button onClick={handleApplyCoupon} variant="outline" loading={couponLoading} className="flex-shrink-0">
                {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Aplicar"}
              </Button>
            </div>
            {couponError && <p className="text-xs text-danger">{couponError}</p>}
            {couponSuccess && <p className="text-xs text-accent">{couponSuccess}</p>}
          </div>
        )}
      </div>

      <Button className="mt-6 w-full" disabled>
        Finalizar Compra
      </Button>
    </div>
  );
}
