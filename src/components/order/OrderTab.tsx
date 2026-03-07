"use client";

import type { OrderItem } from "@/types";
import { OrderSummary } from "./OrderSummary";
import { OrderByPerson } from "./OrderByPerson";
import { Separator } from "@/components/ui/separator";

interface OrderTabProps {
  orders: OrderItem[];
  myName: string;
  onDelete: (orderId: number) => void;
}

export function OrderTab({ orders, myName, onDelete }: OrderTabProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-2 text-4xl">📋</div>
        <p className="font-medium">아직 주문이 없습니다</p>
        <p className="mt-1 text-sm text-muted-foreground">
          메뉴 탭에서 주문을 추가해보세요
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-3">
      <OrderSummary orders={orders} />
      <Separator />
      <OrderByPerson orders={orders} myName={myName} onDelete={onDelete} />
    </div>
  );
}
