"use client";

import { useMemo, useState, useEffect } from "react";
import type { SessionData, OrderItem, UpdateSessionRequest, SettlementSummary } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CopyButton } from "./CopyButton";
import { getCafe } from "@/lib/cafes/registry";

interface SettlementTabProps {
  session: SessionData;
  orders: OrderItem[];
  onUpdateSession: (updates: UpdateSessionRequest) => void;
  cafeId: string;
}

export function SettlementTab({ session, orders, onUpdateSession, cafeId }: SettlementTabProps) {
  // 로컬 입력 상태 (타이핑 중 SWR 폴링에 의한 값 리셋 방지)
  const [localSubsidy, setLocalSubsidy] = useState(String(session.subsidy || ""));
  const [isFocused, setIsFocused] = useState(false);

  // SWR 외부 변경 반영 (입력 중이 아닐 때만)
  useEffect(() => {
    if (!isFocused) {
      setLocalSubsidy(String(session.subsidy || ""));
    }
  }, [session.subsidy, isFocused]);

  const subsidyMode = session.subsidyMode ?? "total";
  const participantCount = new Set(orders.map((o) => o.personName)).size;

  const settlement = useMemo((): SettlementSummary => {
    const totalAmount = orders.reduce(
      (sum, o) => sum + o.unitPrice * o.quantity,
      0
    );

    // 인당 모드: 지원금 = 입력값 × 참여인원
    const totalSubsidy =
      subsidyMode === "perPerson"
        ? session.subsidy * participantCount
        : session.subsidy;
    const selfPayTotal = Math.max(0, totalAmount - totalSubsidy);

    // 사람별 그룹
    const personMap = new Map<string, OrderItem[]>();
    for (const order of orders) {
      const list = personMap.get(order.personName) || [];
      list.push(order);
      personMap.set(order.personName, list);
    }

    const perPersonSelfPay =
      participantCount > 0 ? Math.ceil(selfPayTotal / participantCount) : 0;

    const persons = Array.from(personMap.entries()).map(([name, items]) => {
      const personTotal = items.reduce(
        (sum, o) => sum + o.unitPrice * o.quantity,
        0
      );
      let selfPay: number;
      if (session.splitMode === "proportional" && totalAmount > 0) {
        selfPay = Math.ceil((personTotal / totalAmount) * selfPayTotal);
      } else {
        selfPay = perPersonSelfPay;
      }
      return { name, totalAmount: personTotal, selfPay, items };
    });

    return {
      totalAmount,
      subsidy: totalSubsidy,
      selfPayTotal,
      perPersonSelfPay,
      participantCount,
      persons,
    };
  }, [orders, session.subsidy, session.splitMode, subsidyMode, participantCount]);

  const handleSubsidyBlur = () => {
    setIsFocused(false);
    const value = Number(localSubsidy) || 0;
    if (value !== session.subsidy) {
      onUpdateSession({ subsidy: value });
    }
  };

  const handleSubsidyKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="flex flex-col gap-4 pt-3">
      {/* 총 금액 */}
      <div className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100">
        <div className="flex justify-between text-lg font-bold">
          <span className="text-zinc-900">총 주문금액</span>
          <span className="text-primary">
            {settlement.totalAmount.toLocaleString()}원
          </span>
        </div>
        <p className="mt-1 text-sm font-medium text-zinc-500">
          {settlement.participantCount}명 · {orders.length}개 메뉴
        </p>
      </div>

      {/* 교회 지원금 */}
      <div className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm font-semibold text-zinc-900">교회 지원금</label>
          <div className="flex gap-1">
            <Button
              variant={subsidyMode === "total" ? "default" : "outline"}
              size="sm"
              className={
                subsidyMode === "total"
                  ? "h-8 rounded-full px-3 text-xs font-bold bg-zinc-900 text-white"
                  : "h-8 rounded-full px-3 text-xs font-semibold bg-white text-zinc-500 ring-1 ring-zinc-200"
              }
              onClick={() => onUpdateSession({ subsidyMode: "total" })}
            >
              총액
            </Button>
            <Button
              variant={subsidyMode === "perPerson" ? "default" : "outline"}
              size="sm"
              className={
                subsidyMode === "perPerson"
                  ? "h-8 rounded-full px-3 text-xs font-bold bg-zinc-900 text-white"
                  : "h-8 rounded-full px-3 text-xs font-semibold bg-white text-zinc-500 ring-1 ring-zinc-200"
              }
              onClick={() => onUpdateSession({ subsidyMode: "perPerson" })}
            >
              인당
            </Button>
          </div>
        </div>
        <Input
          type="number"
          value={localSubsidy}
          onChange={(e) => setLocalSubsidy(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleSubsidyBlur}
          onKeyDown={handleSubsidyKeyDown}
          placeholder="0"
          className="h-14 rounded-xl border-none bg-zinc-50 px-4 text-right text-xl font-bold text-zinc-900 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
        />
        {subsidyMode === "perPerson" && participantCount > 0 && (
          <p className="mt-2 text-right text-xs font-medium text-zinc-400">
            {participantCount}명 × {(Number(localSubsidy) || 0).toLocaleString()}원 ={" "}
            <span className="font-bold text-primary">
              {(participantCount * (Number(localSubsidy) || 0)).toLocaleString()}원
            </span>
          </p>
        )}
      </div>

      {/* 정산 방식 */}
      <div className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100">
        <p className="mb-3 text-sm font-semibold text-zinc-900">정산 방식</p>
        <div className="flex gap-2">
          <Button
            variant={session.splitMode === "equal" ? "default" : "outline"}
            size="sm"
            className={
              session.splitMode === "equal"
                ? "h-9 rounded-full px-4 text-sm font-bold bg-zinc-900 text-white"
                : "h-9 rounded-full px-4 text-sm font-semibold bg-white text-zinc-500 ring-1 ring-zinc-200"
            }
            onClick={() => onUpdateSession({ splitMode: "equal" })}
          >
            균등 분할
          </Button>
          <Button
            variant={session.splitMode === "proportional" ? "default" : "outline"}
            size="sm"
            className={
              session.splitMode === "proportional"
                ? "h-9 rounded-full px-4 text-sm font-bold bg-zinc-900 text-white"
                : "h-9 rounded-full px-4 text-sm font-semibold bg-white text-zinc-500 ring-1 ring-zinc-200"
            }
            onClick={() => onUpdateSession({ splitMode: "proportional" })}
          >
            주문 비례
          </Button>
        </div>
      </div>

      <Separator />

      {/* 자부담 요약 */}
      <div className="rounded-3xl bg-primary p-6 text-white shadow-xl shadow-primary/20">
        <div className="flex items-center justify-between text-lg font-extrabold tracking-tight">
          <span>💰 자부담 총액</span>
          <span>{settlement.selfPayTotal.toLocaleString()}원</span>
        </div>
        {session.splitMode === "equal" && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-white/20 px-4 py-3 text-sm font-semibold backdrop-blur-md">
            <span>1인당</span>
            <span>{settlement.perPersonSelfPay.toLocaleString()}원</span>
          </div>
        )}
      </div>

      {/* 개인별 자부담 */}
      {settlement.persons.length > 0 && (
        <div className="space-y-3">
          <h3 className="ml-1 font-bold text-zinc-900">개인별 정산</h3>
          {settlement.persons.map((person) => (
            <div
              key={person.name}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm shadow-[0_2px_8px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100"
            >
              <span className="font-semibold text-zinc-800">{person.name}</span>
              <div className="text-right">
                <span className="mr-2 text-xs font-medium text-zinc-400">
                  주문 {person.totalAmount.toLocaleString()}원
                </span>
                <span className="font-bold text-primary">
                  자부담 {person.selfPay.toLocaleString()}원
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Separator />

      {/* 복사 버튼 */}
      <CopyButton session={session} orders={orders} settlement={settlement} cafeName={getCafe(cafeId)?.displayName ?? "주문서"} />
    </div>
  );
}
