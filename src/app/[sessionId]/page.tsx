"use client";

import { use, useState, useEffect, useRef } from "react";
import { useSession } from "@/hooks/useSession";
import { useOrders } from "@/hooks/useOrders";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SessionHeader } from "@/components/session/SessionHeader";
import { JoinModal } from "@/components/session/JoinModal";
import { MenuTab } from "@/components/menu/MenuTab";
import { OrderTab } from "@/components/order/OrderTab";
import { SettlementTab } from "@/components/settlement/SettlementTab";
import { MyOrderBar } from "@/components/order/MyOrderBar";
import { useToast } from "@/components/ui/toast";

export default function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { session, isLoading, isError, mutate, updateSession, deleteSession } =
    useSession(sessionId);
  const { addOrder, deleteOrder } = useOrders(sessionId, () => mutate());
  const { toast } = useToast();

  const [myName, setMyName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("menu");
  const knownParticipantsRef = useRef<Set<string>>(new Set());

  // localStorage에서 이름 복원 + 서버 참여자 등록 (반복 방문 시 upsert)
  useEffect(() => {
    const stored = localStorage.getItem(`mmth-name-${sessionId}`);
    if (stored) {
      setMyName(stored);
      fetch(`/api/sessions/${sessionId}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: stored }),
      });
    }
  }, [sessionId]);

  const handleJoin = async (name: string) => {
    localStorage.setItem(`mmth-name-${sessionId}`, name);
    setMyName(name);
    // 서버에 참여자 등록
    await fetch(`/api/sessions/${sessionId}/participants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    mutate();
  };

  const handleChangeName = async (newName: string) => {
    if (!myName || !newName.trim() || newName.trim() === myName) return;
    await fetch(`/api/sessions/${sessionId}/rename-participant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldName: myName, newName: newName.trim() }),
    });
    localStorage.setItem(`mmth-name-${sessionId}`, newName.trim());
    setMyName(newName.trim());
    mutate();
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

  if (isLoading) {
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

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-50">
      <SessionHeader
        session={session}
        myName={myName}
        sessionId={sessionId}
        onToggleClose={() => updateSession({ isClosed: !session.isClosed })}
        onDelete={deleteSession}
        onUpdateSession={updateSession}
        onChangeName={handleChangeName}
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
          <OrderTab session={session} orders={session.orders} participants={session.participants} myName={myName} cafeId={session.cafeId} onDelete={deleteOrder} />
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

      <MyOrderBar
        orders={myOrders}
        onViewOrders={() => setActiveTab("orders")}
      />
    </div>
  );
}
