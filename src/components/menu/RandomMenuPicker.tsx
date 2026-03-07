"use client";

import { useState, useCallback, useRef } from "react";
import type { MenuItem } from "@/types";
import Image from "next/image";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";

interface RandomMenuPickerProps {
  allItems: MenuItem[];
  onSelect: (item: MenuItem) => void;
}

type Phase = "idle" | "spinning" | "result";

export function RandomMenuPicker({ allItems, onSelect }: RandomMenuPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [displayItem, setDisplayItem] = useState<MenuItem | null>(null);
  const [finalItem, setFinalItem] = useState<MenuItem | null>(null);
  const [pickedIds, setPickedIds] = useState(new Set<string>());
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const remainingItems = allItems.filter((item) => !pickedIds.has(item.id));
  const pool = remainingItems.length > 0 ? remainingItems : allItems;

  const spin = useCallback(() => {
    if (pool.length === 0) return;

    setPhase("spinning");

    // 남은 후보에서만 뽑기
    const result = pool[Math.floor(Math.random() * pool.length)];
    setFinalItem(result);

    let tick = 0;
    const totalTicks = 28;

    const next = () => {
      if (tick >= totalTicks) {
        setDisplayItem(result);
        setPhase("result");
        setPickedIds((prev) => new Set(prev).add(result.id));
        return;
      }

      setDisplayItem(allItems[Math.floor(Math.random() * allItems.length)]);
      tick++;

      // ~2초: 초반 빠르게 → 끝에서 급감속
      const p = tick / totalTicks;
      let delay: number;
      if (p < 0.6) {
        delay = 20;
      } else if (p < 0.85) {
        delay = 20 + ((p - 0.6) / 0.25) * 130;
      } else {
        delay = 150 + ((p - 0.85) / 0.15) * 400;
      }
      timeoutRef.current = setTimeout(next, delay);
    };

    next();
  }, [allItems, pool]);

  const handleOpen = () => {
    setIsOpen(true);
    setPhase("idle");
    setDisplayItem(null);
    setFinalItem(null);
    setTimeout(spin, 300);
  };

  const handleClose = () => {
    setIsOpen(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleRespin = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    spin();
  };

  const handleReset = () => {
    setPickedIds(new Set());
  };

  const handleSelect = () => {
    if (!finalItem) return;
    setIsOpen(false);
    onSelect(finalItem);
  };

  if (allItems.length === 0) return null;

  const priceText = (item: MenuItem) => {
    const prices = Object.values(item.prices).filter(Boolean);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max
      ? `${min.toLocaleString()}원`
      : `${min.toLocaleString()} ~ ${max.toLocaleString()}원`;
  };

  return (
    <>
      {/* 트리거 카드 */}
      <button
        onClick={handleOpen}
        className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-4 text-left text-white shadow-lg shadow-purple-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/30 active:scale-[0.98]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="relative flex items-center gap-3">
          <span className="text-3xl transition-transform duration-300 group-hover:rotate-[30deg] group-hover:scale-110">
            🎲
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-white/70">
              결정 장애 말기 환자인 당신을 위해..
            </p>
            <p className="text-base font-bold tracking-tight">랜덤 메뉴 고르기</p>
          </div>
          <span className="text-lg text-white/40 transition-transform duration-300 group-hover:translate-x-1">
            ›
          </span>
        </div>
      </button>

      {/* 뽑기 시트 */}
      <Sheet open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl px-6 pb-8 pt-6"
          showCloseButton={false}
        >
          <div className="flex flex-col items-center gap-5">
            {/* 핸들 바 */}
            <div className="h-1 w-10 rounded-full bg-zinc-200" />

            {/* 타이틀 + 남은 개수 */}
            <div className="text-center">
              <p className="text-xs text-zinc-400">
                결정 장애 말기 환자인 당신을 위해..
              </p>
              <p className="mt-1 text-lg font-bold text-zinc-900">🎲 랜덤 메뉴 뽑기</p>
              {pickedIds.size > 0 && (
                <p className="mt-1.5 text-[11px] text-zinc-400">
                  {remainingItems.length > 0 ? (
                    <>남은 후보 <span className="font-bold text-violet-500">{remainingItems.length}</span>/{allItems.length}개</>
                  ) : (
                    <button onClick={handleReset} className="text-violet-500 font-bold underline underline-offset-2">
                      전부 뽑았어요! 초기화하기
                    </button>
                  )}
                </p>
              )}
            </div>

            {/* 디스플레이 영역 */}
            <div
              className={`flex w-full flex-col items-center justify-center rounded-2xl px-5 py-8 transition-all duration-500 ${
                phase === "result"
                  ? "bg-gradient-to-b from-violet-50 to-fuchsia-50 ring-1 ring-violet-100"
                  : "bg-zinc-50"
              }`}
            >
              {phase === "idle" && (
                <span className="text-5xl animate-bounce">🎲</span>
              )}

              {phase === "spinning" && displayItem && (
                <p className="text-xl font-bold text-zinc-300">
                  {displayItem.name}
                </p>
              )}

              {phase === "result" && displayItem && (
                <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
                  {displayItem.imageUrl && (
                    <div className="relative h-24 w-24 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100">
                      <Image
                        src={displayItem.imageUrl}
                        alt={displayItem.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="text-center">
                    <p className="text-2xl font-bold text-zinc-900">
                      {displayItem.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-primary">
                      {priceText(displayItem)}
                    </p>
                    {!displayItem.isFood && (
                      <div className="mt-2 flex items-center justify-center gap-1.5">
                        {displayItem.hasHot && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-500">
                            HOT
                          </span>
                        )}
                        {displayItem.hasIce && (
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-500">
                            ICE
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    오늘은 이거다! ✨
                  </p>
                </div>
              )}
            </div>

            {/* 액션 버튼 */}
            <div className="flex w-full gap-3">
              <button
                onClick={handleRespin}
                disabled={phase === "spinning"}
                className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-zinc-100 text-sm font-bold text-zinc-700 transition-all hover:bg-zinc-200 active:scale-[0.98] disabled:opacity-40"
              >
                🎲 다시 돌리기
              </button>
              {phase === "result" && finalItem && (
                <button
                  onClick={handleSelect}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:bg-orange-600 active:scale-[0.98] animate-in fade-in slide-in-from-right-2 duration-300"
                >
                  이걸로 할래! 🙌
                </button>
              )}
            </div>

            {/* 초기화 버튼 */}
            {pickedIds.size > 1 && (
              <button
                onClick={handleReset}
                className="text-xs text-zinc-400 underline underline-offset-2 transition-colors hover:text-zinc-600"
              >
                뽑기 기록 초기화
              </button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
