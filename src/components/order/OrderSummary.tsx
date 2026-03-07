"use client";

import type { OrderItem, OrderOption } from "@/types";

interface OrderSummaryProps {
  orders: OrderItem[];
}

export function OrderSummary({ orders }: OrderSummaryProps) {
  // 메뉴명+온도+사이즈 기준 그룹핑
  const grouped = new Map<string, { label: string; totalQty: number; unitPrice: number }>();

  for (const order of orders) {
    const parts = [order.menuName];
    if (order.temperature) parts.push(order.temperature);
    if (order.size) parts.push(order.size);
    const optionLabels = (order.options as OrderOption[] ?? []).map((o) => o.label).sort().join(", ");
    if (optionLabels) parts.push(`(${optionLabels})`);
    const key = parts.join(" ");

    const existing = grouped.get(key);
    if (existing) {
      existing.totalQty += order.quantity;
    } else {
      grouped.set(key, { label: key, totalQty: order.quantity, unitPrice: order.unitPrice });
    }
  }

  const totalAmount = orders.reduce(
    (sum, o) => sum + o.unitPrice * o.quantity,
    0
  );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-bold">메뉴별 수량</h3>
        <span className="text-sm font-medium text-amber-700">
          총 {totalAmount.toLocaleString()}원
        </span>
      </div>
      <div className="space-y-1">
        {Array.from(grouped.values()).map((item) => (
          <div
            key={item.label}
            className="flex justify-between rounded-lg bg-white px-3 py-2 text-sm"
          >
            <span>
              {item.label} × {item.totalQty}
            </span>
            <span className="text-muted-foreground">
              {(item.unitPrice * item.totalQty).toLocaleString()}원
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
