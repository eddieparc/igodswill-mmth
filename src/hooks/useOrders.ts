import { useCallback } from "react";
import type { KeyedMutator } from "swr";
import type { CreateOrderRequest, SessionWithOrders, OrderItem } from "@/types";

/**
 * 주문 CRUD — SWR의 mutate를 통해 낙관적 업데이트 + 캐시 갱신합니다.
 * 세션 데이터에 orders가 포함되어 있으므로 별도 SWR 키 불필요.
 */
export function useOrders(
  sessionId: string,
  session: SessionWithOrders | undefined,
  mutate: KeyedMutator<SessionWithOrders>
) {
  const addOrder = useCallback(
    async (order: CreateOrderRequest) => {
      const res = await fetch(`/api/sessions/${sessionId}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "주문 추가 실패");
      }
      const created = await res.json();
      // 서버 응답으로 캐시 즉시 갱신
      if (session) {
        mutate({ ...session, orders: [...session.orders, created] }, { revalidate: true });
      } else {
        mutate();
      }
      return created;
    },
    [sessionId, session, mutate]
  );

  const deleteOrder = useCallback(
    async (orderId: number) => {
      // 낙관적 업데이트: 즉시 UI에서 제거
      const optimisticData = session
        ? { ...session, orders: session.orders.filter((o) => o.id !== orderId) }
        : undefined;

      await mutate(
        async () => {
          const res = await fetch(`/api/orders/${orderId}?sessionId=${encodeURIComponent(sessionId)}`, { method: "DELETE" });
          if (!res.ok) throw new Error("주문 삭제 실패");
          return optimisticData ?? session!;
        },
        { optimisticData, rollbackOnError: true }
      );
    },
    [sessionId, session, mutate]
  );

  const updateOrder = useCallback(
    async (orderId: number, updates: Record<string, unknown>) => {
      // 낙관적 업데이트: 즉시 UI에 반영
      const optimisticData = session
        ? {
            ...session,
            orders: session.orders.map((o) =>
              o.id === orderId ? { ...o, ...updates } as OrderItem : o
            ),
          }
        : undefined;

      const result = await mutate(
        async () => {
          const res = await fetch(`/api/orders/${orderId}?sessionId=${encodeURIComponent(sessionId)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates),
          });
          if (!res.ok) throw new Error("주문 수정 실패");
          const updated = await res.json();
          return session
            ? { ...session, orders: session.orders.map((o) => (o.id === orderId ? updated : o)) }
            : session!;
        },
        { optimisticData, rollbackOnError: true }
      );
      return result;
    },
    [sessionId, session, mutate]
  );

  return { addOrder, deleteOrder, updateOrder };
}
