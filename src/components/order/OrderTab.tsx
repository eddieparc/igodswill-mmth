"use client";

import { useMemo } from "react";
import type { SessionData, OrderItem, ParticipantData } from "@/types";
import { OrderSummary } from "./OrderSummary";
import { OrderByPerson } from "./OrderByPerson";
import { Separator } from "@/components/ui/separator";
import { CopyButton } from "@/components/settlement/CopyButton";
import { calculateSettlement } from "@/lib/settlement";
import { getCafe } from "@/lib/cafes/registry";

interface OrderTabProps {
  session: SessionData;
  orders: OrderItem[];
  participants: ParticipantData[];
  myName: string;
  cafeId: string;
  onDelete: (orderId: number) => void;
  onCopyOrder: (order: OrderItem) => void;
  onEditOrder: (order: OrderItem, mergedOrderIds?: number[]) => void;
  onChangeName: (newName: string) => Promise<void>;
  onTogglePass: (isPass: boolean) => void;
  onKick: (name: string) => Promise<void>;
  isCreator: boolean;
  isClosed: boolean;
}

export function OrderTab({ session, orders, participants, myName, cafeId, onDelete, onCopyOrder, onEditOrder, onChangeName, onTogglePass, onKick, isCreator, isClosed }: OrderTabProps) {
  const settlement = useMemo(
    () => calculateSettlement(session, orders),
    [session.subsidy, session.splitMode, session.subsidyMode, orders]
  );

  const participantsWithoutOrders = participants.filter(
    (p) => !orders.some((o) => o.personName === p.name)
  );

  if (orders.length === 0 && participantsWithoutOrders.length === 0) {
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
      <OrderByPerson orders={orders} participants={participantsWithoutOrders} myName={myName} onDelete={onDelete} onCopyOrder={onCopyOrder} onEditOrder={onEditOrder} onChangeName={onChangeName} onTogglePass={onTogglePass} onKick={onKick} isCreator={isCreator} isClosed={isClosed} />
      <Separator />
      <CopyButton
        session={session}
        orders={orders}
        settlement={settlement}
        cafeName={getCafe(cafeId)?.displayName ?? "주문서"}
      />
    </div>
  );
}
