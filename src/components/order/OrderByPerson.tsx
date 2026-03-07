"use client";

import type { OrderItem } from "@/types";
import { Button } from "@/components/ui/button";

interface OrderByPersonProps {
  orders: OrderItem[];
  myName: string;
  onDelete: (orderId: number) => void;
}

export function OrderByPerson({ orders, myName, onDelete }: OrderByPersonProps) {
  // 사람별 그룹핑
  const byPerson = new Map<string, OrderItem[]>();
  for (const order of orders) {
    const list = byPerson.get(order.personName) || [];
    list.push(order);
    byPerson.set(order.personName, list);
  }

  return (
    <div>
      <h3 className="mb-2 font-bold">개인별 주문</h3>
      <div className="space-y-3">
        {Array.from(byPerson.entries()).map(([name, personOrders]) => {
          const personTotal = personOrders.reduce(
            (sum, o) => sum + o.unitPrice * o.quantity,
            0
          );
          const isMe = name === myName;

          return (
            <div key={name} className="rounded-xl bg-white p-3 shadow-sm">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-medium">
                  {name}
                  {isMe && (
                    <span className="ml-1 text-xs text-amber-600">(나)</span>
                  )}
                </span>
                <span className="text-sm text-amber-700">
                  {personTotal.toLocaleString()}원
                </span>
              </div>
              <div className="space-y-1">
                {personOrders.map((order) => {
                  const label = [
                    order.menuName,
                    order.temperature,
                    order.size,
                  ]
                    .filter(Boolean)
                    .join(" ");
                  const optionLabels = (order.options ?? []).map((o) => o.label).join(", ");

                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground">
                        • {label}
                        {optionLabels && (
                          <span className="text-xs"> ({optionLabels})</span>
                        )}
                        {order.quantity > 1 && ` ×${order.quantity}`}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {(order.unitPrice * order.quantity).toLocaleString()}원
                        </span>
                        {isMe && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-destructive"
                            onClick={() => onDelete(order.id)}
                          >
                            삭제
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
