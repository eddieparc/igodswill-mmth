import useSWR from "swr";
import type { SessionWithOrders, UpdateSessionRequest } from "@/types";

const fetcher = (url: string) => fetch(url, { cache: 'no-store' }).then((res) => res.json());

export function useSession(sessionId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<SessionWithOrders>(
    sessionId ? `/api/sessions/${sessionId}` : null,
    fetcher,
    { refreshInterval: 3000 }
  );

  const updateSession = async (updates: UpdateSessionRequest) => {
    if (!sessionId) return;

    // 낙관적 업데이트
    await mutate(
      async () => {
        const res = await fetch(`/api/sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error("세션 업데이트 실패");
        const updated = await res.json();
        return { ...data!, ...updated };
      },
      {
        optimisticData: data ? { ...data, ...updates } : undefined,
        rollbackOnError: true,
      }
    );
  };

  const deleteSession = async () => {
    if (!sessionId) return;
    const res = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("세션 삭제 실패");
  };

  return {
    session: data,
    isLoading,
    isError: !!error,
    mutate,
    updateSession,
    deleteSession,
  };
}
