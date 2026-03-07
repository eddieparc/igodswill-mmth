import { useCallback } from "react";
import type { CreateOrderRequest } from "@/types";

/**
 * 주문 CRUD — useSession의 mutate를 통해 SWR 캐시를 갱신합니다.
 * 세션 데이터에 orders가 포함되어 있으므로 별도 SWR 키 불필요.
 */
export function useOrders(sessionId: string, mutateSession: () => void) {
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
      mutateSession();
      return res.json();
    },
    [sessionId, mutateSession]
  );

  const deleteOrder = useCallback(
    async (orderId: number) => {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("주문 삭제 실패");
      mutateSession();
    },
    [mutateSession]
  );

  const updateOrder = useCallback(
    async (orderId: number, updates: Record<string, unknown>) => {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("주문 수정 실패");
      mutateSession();
      return res.json();
    },
    [mutateSession]
  );

  return { addOrder, deleteOrder, updateOrder };
}
