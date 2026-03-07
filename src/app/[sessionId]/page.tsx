"use client";

import { use, useState, useEffect, useRef, useMemo } from "react";
import type { OrderItem } from "@/types";
import { useSession } from "@/hooks/useSession";
import { useOrders } from "@/hooks/useOrders";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SessionHeader } from "@/components/session/SessionHeader";
import { JoinModal } from "@/components/session/JoinModal";
import { MenuTab } from "@/components/menu/MenuTab";
import { OptionSheet } from "@/components/menu/OptionSheet";
import { getCafe } from "@/lib/cafes/registry";
import { OrderTab } from "@/components/order/OrderTab";
import { SettlementTab } from "@/components/settlement/SettlementTab";
import { CopyButton } from "@/components/settlement/CopyButton";
import { calculateSettlement } from "@/lib/settlement";
import { MyOrderBar } from "@/components/order/MyOrderBar";
import { useToast } from "@/components/ui/toast";
import {
  getUserToken,
  getMyName,
  setMyName as storeMyName,
  addRecentSession,
  updateRecentSessionName,
  getCreatorToken,
  removeMyName,
  removeRecentSession,
} from "@/lib/storage";

export default function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { session, isLoading, isError, mutate, updateSession } =
    useSession(sessionId);
  const { addOrder, deleteOrder, updateOrder } = useOrders(sessionId, session, mutate);
  const { toast } = useToast();

  const [myName, setMyName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("menu");
  const [isRestoringName, setIsRestoringName] = useState(true);
  const knownParticipantsRef = useRef<Set<string>>(new Set());
  const [editingOrder, setEditingOrder] = useState<OrderItem | null>(null);
  const [mergedOrderIds, setMergedOrderIds] = useState<number[]>([]);

  const userToken = getUserToken();
  const isCreator = !!getCreatorToken(sessionId);

  // 이름 복원: localStorage → userToken 기반 서버 조회
  useEffect(() => {
    const restoreName = async () => {
      // 1. localStorage에서 이름 복원 시도
      const stored = getMyName(sessionId);
      if (stored) {
        setMyName(stored);
        // 서버에 참여자 등록 (userToken 포함)
        fetch(`/api/sessions/${sessionId}/participants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: stored, userToken }),
        });
        setIsRestoringName(false);
        return;
      }

      // 2. localStorage에 없으면 userToken으로 서버에서 복원 시도
      if (userToken) {
        try {
          const res = await fetch(
            `/api/sessions/${sessionId}/participants?userToken=${encodeURIComponent(userToken)}`
          );
          const data = await res.json();
          if (data.name) {
            storeMyName(sessionId, data.name);
            setMyName(data.name);
            setIsRestoringName(false);
            return;
          }
        } catch {
          // 서버 조회 실패 시 JoinModal로 폴백
        }
      }

      setIsRestoringName(false);
    };

    restoreName();
  }, [sessionId, userToken]);

  // 세션 데이터 로드 후 최근 세션에 기록
  useEffect(() => {
    if (session && myName) {
      addRecentSession({
        id: sessionId,
        title: session.title,
        cafeId: session.cafeId,
        myName,
        isCreator,
      });
    }
  }, [session?.id, myName]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleJoin = async (name: string) => {
    storeMyName(sessionId, name);
    setMyName(name);
    // 서버에 참여자 등록 (userToken 포함)
    await fetch(`/api/sessions/${sessionId}/participants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, userToken }),
    });
    // 최근 세션에 기록
    if (session) {
      addRecentSession({
        id: sessionId,
        title: session.title,
        cafeId: session.cafeId,
        myName: name,
        isCreator,
      });
    }
    mutate();
  };

  const handleChangeName = async (newName: string) => {
    if (!myName || !newName.trim() || newName.trim() === myName) return;
    await fetch(`/api/sessions/${sessionId}/rename-participant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldName: myName, newName: newName.trim() }),
    });
    storeMyName(sessionId, newName.trim());
    setMyName(newName.trim());
    updateRecentSessionName(sessionId, newName.trim());
    mutate();
  };

  const handleDelete = async () => {
    const creatorToken = getCreatorToken(sessionId);
    const url = creatorToken
      ? `/api/sessions/${sessionId}?creatorToken=${encodeURIComponent(creatorToken)}`
      : `/api/sessions/${sessionId}`;
    const res = await fetch(url, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "삭제 실패");
    }
    removeMyName(sessionId);
    removeRecentSession(sessionId);
  };

  const handleLeave = async () => {
    if (!myName) return;
    const res = await fetch(
      `/api/sessions/${sessionId}/participants?name=${encodeURIComponent(myName)}&userToken=${encodeURIComponent(userToken)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "나가기 실패");
    }
    removeMyName(sessionId);
    removeRecentSession(sessionId);
    setMyName(null);
    mutate();
  };

  const handleKickParticipant = async (name: string) => {
    const creatorToken = getCreatorToken(sessionId);
    if (!creatorToken) return;
    const res = await fetch(
      `/api/sessions/${sessionId}/participants?name=${encodeURIComponent(name)}&creatorToken=${encodeURIComponent(creatorToken)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const data = await res.json();
      toast(data.error || "내보내기 실패", "error");
      return;
    }
    toast(`${name}님을 내보냈습니다`);
    mutate();
  };

  const handleTogglePass = async (isPass: boolean) => {
    if (!myName || !session) return;
    const optimisticData = {
      ...session,
      participants: session.participants.map((p) =>
        p.name === myName ? { ...p, isPass } : p
      ),
    };
    await mutate(
      async () => {
        const res = await fetch(`/api/sessions/${sessionId}/participants`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: myName, userToken, isPass }),
        });
        if (!res.ok) throw new Error("상태 변경 실패");
        return optimisticData;
      },
      { optimisticData, rollbackOnError: true }
    );
  };

  // 새 참여자 감지 → 토스트
  useEffect(() => {
    if (!session || !myName) return;
    const currentNames = new Set(session.participants.map((p) => p.name));
    const prev = knownParticipantsRef.current;

    // 초기 로드 시에는 토스트 없이 세팅만
    if (prev.size === 0) {
      knownParticipantsRef.current = currentNames;
      return;
    }

    for (const name of currentNames) {
      if (!prev.has(name) && name !== myName) {
        toast(`${name}님이 참여했습니다`);
      }
    }
    knownParticipantsRef.current = currentNames;
  }, [session?.participants, myName, toast]);

  const settlement = useMemo(
    () => session ? calculateSettlement(session, session.orders) : null,
    [session?.subsidy, session?.splitMode, session?.subsidyMode, session?.orders]
  );

  if (isLoading || isRestoringName) {
    return (
      <div className="min-h-dvh bg-zinc-50">
        {/* Skeleton header */}
        <div className="border-b border-zinc-100 bg-white/80 backdrop-blur-xl px-4 py-3">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-zinc-200" />
          <div className="mt-2 h-4 w-24 animate-pulse rounded bg-zinc-100" />
        </div>
        {/* Skeleton tabs */}
        <div className="mx-4 mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-zinc-100/80 p-1">
          <div className="h-10 animate-pulse rounded-xl bg-white shadow-sm ring-1 ring-black/5" />
          <div className="h-10 animate-pulse rounded-xl bg-transparent" />
          <div className="h-10 animate-pulse rounded-xl bg-transparent" />
        </div>
        {/* Skeleton menu cards */}
        <div className="space-y-3 p-4">
          <div className="h-12 w-32 animate-pulse rounded-full bg-zinc-200" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50">
        <div className="text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-4 flex h-20 w-20 mx-auto items-center justify-center rounded-3xl bg-white text-4xl shadow-sm ring-1 ring-zinc-100">😵</div>
          <p className="font-medium">주문방을 찾을 수 없습니다</p>
          <p className="mt-1 text-sm text-muted-foreground">
            링크가 올바른지 확인해주세요
          </p>
        </div>
      </div>
    );
  }

  // 이름 입력 전이면 JoinModal
  if (!myName) {
    return <JoinModal onJoin={handleJoin} sessionTitle={session.title} participantCount={session.participants.length} />;
  }

  const myOrders = session.orders.filter((o) => o.personName === myName);

  const handleCopyOrder = async (order: OrderItem) => {
    try {
      await addOrder({
        personName: myName,
        menuItemId: order.menuItemId,
        menuName: order.menuName,
        temperature: order.temperature ?? undefined,
        size: order.size ?? undefined,
        options: order.options,
        quantity: 1,
        unitPrice: order.unitPrice,
      });
      toast(`${order.menuName} 추가 완료!`, "success");
    } catch {
      toast("주문 추가에 실패했습니다.", "error");
    }
  };

  // 주문 수정: MenuItem을 찾아 OptionSheet 열기
  const handleEditOrder = (order: OrderItem, mergedOrderIds?: number[]) => {
    setEditingOrder(order);
    setMergedOrderIds(mergedOrderIds ?? []);
  };

  const handleUpdateOrder = async (orderId: number, updates: Record<string, unknown>) => {
    try {
      await updateOrder(orderId, updates);
      // 병합된 중복 주문 삭제 (대표 주문에 수량 통합)
      for (const id of mergedOrderIds) {
        await deleteOrder(id);
      }
      setEditingOrder(null);
      setMergedOrderIds([]);
      toast("주문이 변경되었습니다", "success");
    } catch {
      toast("주문 변경에 실패했습니다", "error");
    }
  };


  return (
    <div className="flex min-h-dvh flex-col bg-zinc-50">
      <SessionHeader
        session={session}
        myName={myName}
        isCreator={isCreator}
        onToggleClose={() => updateSession({ isClosed: !session.isClosed })}
        onDelete={handleDelete}
        onLeave={handleLeave}
        onUpdateSession={updateSession}
      />

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-1 flex-col mt-4"
      >
        <TabsList className="mx-4 grid w-auto grid-cols-3">
          <TabsTrigger value="menu">메뉴</TabsTrigger>
          <TabsTrigger value="orders">
            주문현황
            {session.orders.length > 0 && (
              <span className="ml-1 text-xs">({session.orders.length})</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="settlement">정산</TabsTrigger>
        </TabsList>

        <TabsContent value="menu" className="flex-1 px-4 pb-24">
          <MenuTab
            onAddOrder={addOrder}
            myName={myName}
            isClosed={session.isClosed}
            cafeId={session.cafeId}
          />
        </TabsContent>

        <TabsContent value="orders" className="flex-1 px-4 pb-24">
          <OrderTab session={session} orders={session.orders} participants={session.participants} myName={myName} cafeId={session.cafeId} onDelete={deleteOrder} onCopyOrder={handleCopyOrder} onEditOrder={handleEditOrder} onChangeName={handleChangeName} onTogglePass={handleTogglePass} onKick={handleKickParticipant} isCreator={isCreator} isClosed={session.isClosed} />
        </TabsContent>

        <TabsContent value="settlement" className="flex-1 px-4 pb-24">
          <SettlementTab
            session={session}
            orders={session.orders}
            onUpdateSession={updateSession}
            cafeId={session.cafeId}
          />
        </TabsContent>
      </Tabs>

      {activeTab === "menu" && (
        <MyOrderBar
          orders={myOrders}
          onViewOrders={() => setActiveTab("orders")}
        />
      )}

      {(activeTab === "orders" || activeTab === "settlement") && settlement && session.orders.length > 0 && (
        <div className="sticky bottom-0 z-30 border-t border-zinc-100 bg-white/80 px-4 pb-[env(safe-area-inset-bottom,8px)] pt-3 backdrop-blur-xl">
          <CopyButton
            session={session}
            settlement={settlement}
            cafeName={getCafe(session.cafeId)?.displayName ?? "주문서"}
            variant={activeTab === "orders" ? "order" : "settlement"}
            orders={session.orders}
          />
        </div>
      )}

      {/* 주문 수정 OptionSheet */}
      {editingOrder && (() => {
        const cafe = getCafe(session.cafeId);
        const menuItem = cafe?.menu.flatMap((c) => c.items).find((i) => i.id === editingOrder.menuItemId);
        if (!menuItem) return null;
        return (
          <OptionSheet
            item={menuItem}
            myName={myName}
            addonOptions={cafe?.addonOptions ?? {}}
            open={true}
            onClose={() => setEditingOrder(null)}
            onAdd={async () => {}}
            editOrder={editingOrder}
            onEdit={handleUpdateOrder}
          />
        );
      })()}

    </div>
  );
}
