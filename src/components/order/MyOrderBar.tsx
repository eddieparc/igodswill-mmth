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
    <div className="fixed bottom-3 left-0 right-0 z-10 flex justify-center pointer-events-none px-4">
      <button
        onClick={onViewOrders}
        className="pointer-events-auto flex w-full max-w-xs items-center justify-between rounded-full bg-zinc-900/90 px-4 py-2.5 text-sm text-white shadow-lg backdrop-blur-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        <span>
          <span className="font-semibold">내 주문</span> {totalQty}개
        </span>
        <span className="font-semibold">{totalPrice.toLocaleString()}원 →</span>
      </button>
    </div>
  );
}
