"use client";

import type { OrderItem } from "@/types";

interface MyOrderBarProps {
  orders: OrderItem[];
  onViewOrders: () => void;
}

export function MyOrderBar({ orders, onViewOrders }: MyOrderBarProps) {
  if (orders.length === 0) return null;

  const totalQty = orders.reduce((sum, o) => sum + o.quantity, 0);
  const totalPrice = orders.reduce(
    (sum, o) => sum + o.unitPrice * o.quantity,
    0
  );

  return (
    <button
      onClick={onViewOrders}
      className="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between border-t border-amber-700 bg-amber-600 px-5 py-3.5 text-white shadow-[0_-4px_12px_rgba(0,0,0,0.15)] transition-all active:bg-amber-700"
      style={{ paddingBottom: "calc(0.875rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <span className="font-medium">
        🛒 내 주문: {totalQty}개
      </span>
      <span className="font-bold text-lg">{totalPrice.toLocaleString()}원 →</span>
    </button>
  );
}
