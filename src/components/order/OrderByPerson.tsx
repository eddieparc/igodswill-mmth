"use client";

import type { OrderItem, ParticipantData } from "@/types";
import { Button } from "@/components/ui/button";

interface OrderByPersonProps {
  orders: OrderItem[];
  participants: ParticipantData[];
  myName: string;
  onDelete: (orderId: number) => void;
}

export function OrderByPerson({ orders, participants, myName, onDelete }: OrderByPersonProps) {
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
            <div key={name} className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold text-zinc-900 text-lg">
                  {name}
                  {isMe && (
                    <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">나</span>
                  )}
                </span>
                <span className="font-bold text-primary">
                  {personTotal.toLocaleString()}원
                </span>
              </div>
              <div className="space-y-2">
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

        {/* 참여했지만 아직 주문하지 않은 사람들 */}
        {participants.map((p) => (
          <div key={p.id} className="rounded-2xl bg-white/60 p-5 ring-1 ring-zinc-100/60">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-zinc-400 text-lg">
                {p.name}
                {p.name === myName && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">나</span>
                )}
              </span>
              <span className="text-sm text-zinc-400">메뉴 골라보는 중 🤔</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
