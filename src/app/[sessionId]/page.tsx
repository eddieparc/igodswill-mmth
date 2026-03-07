"use client";

import { use, useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { useOrders } from "@/hooks/useOrders";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SessionHeader } from "@/components/session/SessionHeader";
import { JoinModal } from "@/components/session/JoinModal";
import { MenuTab } from "@/components/menu/MenuTab";
import { OrderTab } from "@/components/order/OrderTab";
import { SettlementTab } from "@/components/settlement/SettlementTab";
import { MyOrderBar } from "@/components/order/MyOrderBar";

export default function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { session, isLoading, isError, mutate, updateSession, deleteSession } =
    useSession(sessionId);
  const { addOrder, deleteOrder } = useOrders(sessionId, () => mutate());

  const [myName, setMyName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("menu");

  // localStorage에서 이름 복원
  useEffect(() => {
    const stored = localStorage.getItem(`mmth-name-${sessionId}`);
    if (stored) setMyName(stored);
  }, [sessionId]);

  const handleJoin = (name: string) => {
    localStorage.setItem(`mmth-name-${sessionId}`, name);
    setMyName(name);
  };

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-amber-50">
        {/* Skeleton header */}
        <div className="border-b bg-amber-600 px-4 py-3">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-white/20" />
          <div className="mt-2 h-4 w-24 animate-pulse rounded bg-white/10" />
        </div>
        {/* Skeleton tabs */}
        <div className="mx-4 mt-3 grid grid-cols-3 gap-1 rounded-lg bg-gray-100 p-1">
          <div className="h-8 animate-pulse rounded-md bg-white" />
          <div className="h-8 animate-pulse rounded-md bg-gray-200" />
          <div className="h-8 animate-pulse rounded-md bg-gray-200" />
        </div>
        {/* Skeleton menu cards */}
        <div className="space-y-2 p-4">
          <div className="h-10 animate-pulse rounded-xl bg-white" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-amber-50">
        <div className="text-center">
          <div className="mb-2 text-4xl">😵</div>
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
    return <JoinModal onJoin={handleJoin} sessionTitle={session.title} />;
  }

  const myOrders = session.orders.filter((o) => o.personName === myName);

  return (
    <div className="flex min-h-dvh flex-col bg-amber-50">
      <SessionHeader
        session={session}
        onToggleClose={() => updateSession({ isClosed: !session.isClosed })}
        onDelete={deleteSession}
      />

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-1 flex-col"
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
          />
        </TabsContent>

        <TabsContent value="orders" className="flex-1 px-4 pb-24">
          <OrderTab orders={session.orders} myName={myName} onDelete={deleteOrder} />
        </TabsContent>

        <TabsContent value="settlement" className="flex-1 px-4 pb-24">
          <SettlementTab
            session={session}
            orders={session.orders}
            onUpdateSession={updateSession}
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
