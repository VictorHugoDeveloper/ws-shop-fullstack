import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../services/api";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  const syncCart = useCallback((data) => {
    setItems(data.items || []);
    setSubtotal(data.subtotal || 0);
    setDiscount(data.discount || 0);
    setTotal(data.total || 0);
    setTotalItems(data.total_items || 0);
    setCoupon(data.coupon || null);
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await api.getCart();
      syncCart(data);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [syncCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      await api.addCartItem(productId, quantity);
      await fetchCart();
    },
    [fetchCart],
  );

  const updateItem = useCallback(
    async (cartItemId, quantity) => {
      await api.updateCartItem(cartItemId, quantity);
      await fetchCart();
    },
    [fetchCart],
  );

  const removeItem = useCallback(
    async (cartItemId) => {
      await api.removeCartItem(cartItemId);
      await fetchCart();
    },
    [fetchCart],
  );

  const applyCouponCode = useCallback(
    async (code) => {
      const data = await api.applyCoupon(code);
      syncCart(data);
    },
    [syncCart],
  );

  const removeCouponAction = useCallback(async () => {
    await api.removeCoupon();
    await fetchCart();
  }, [fetchCart]);

  const value = useMemo(
    () => ({
      items,
      coupon,
      subtotal,
      discount,
      total,
      totalItems,
      isLoading,
      addItem,
      updateItem,
      removeItem,
      applyCoupon: applyCouponCode,
      removeCoupon: removeCouponAction,
      fetchCart,
    }),
    [items, coupon, subtotal, discount, total, totalItems, isLoading, addItem, updateItem, removeItem, applyCouponCode, removeCouponAction, fetchCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
