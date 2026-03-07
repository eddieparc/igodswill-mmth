"use client";

import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import type { MenuItem, CreateOrderRequest, OrderOption, OrderItem } from "@/types";
import type { AddonOptions } from "@/lib/cafes/types";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface OptionSheetProps {
  item: MenuItem;
  myName: string;
  addonOptions: AddonOptions;
  open: boolean;
  onClose: () => void;
  onAdd: (order: CreateOrderRequest) => Promise<void>;
  editOrder?: OrderItem;
  onEdit?: (orderId: number, updates: Record<string, unknown>) => Promise<void>;
}

export function OptionSheet({ item, myName, addonOptions, open, onClose, onAdd, editOrder, onEdit }: OptionSheetProps) {
  const isEditMode = !!editOrder;
  const sizes = Object.keys(item.prices) as ("S" | "M" | "L")[];
  const defaultSize = sizes.includes("M") ? "M" : sizes[0];

  const [temperature, setTemperature] = useState<string>(
    editOrder?.temperature ?? (item.hasHot && item.hasIce ? "ICE" : item.hasIce ? "ICE" : "HOT")
  );
  const [size, setSize] = useState<string>(
    editOrder?.size ?? defaultSize
  );
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(
    new Set(editOrder?.options?.map((o) => o.type) ?? [])
  );
  const [isAdding, setIsAdding] = useState(false);
  const [quantity, setQuantity] = useState(editOrder?.quantity ?? 1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showBottomFade, setShowBottomFade] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setShowBottomFade(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Delay check to allow sheet animation to complete
    const timer = setTimeout(checkScroll, 150);
    const el = scrollRef.current;
    el?.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      clearTimeout(timer);
      el?.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [open, checkScroll]);

  const toggleAddon = (key: string) => {
    setSelectedAddons((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const unitPrice = useMemo(() => {
    const basePrice = item.prices[size as "S" | "M" | "L"] ?? 0;
    const addonPrice = Array.from(selectedAddons).reduce((sum, key) => {
      const opt = addonOptions[key];
      return sum + (opt?.price ?? 0);
    }, 0);
    return basePrice + addonPrice;
  }, [item.prices, size, selectedAddons]);

  const handleSubmit = async () => {
    setIsAdding(true);
    const options: OrderOption[] = Array.from(selectedAddons).map((key) => {
      const opt = addonOptions[key];
      return { type: key, label: opt.label, price: opt.price };
    });

    if (isEditMode && onEdit) {
      await onEdit(editOrder.id, {
        temperature: item.isFood ? undefined : temperature,
        size: item.isFood ? undefined : size,
        options,
        quantity,
        unitPrice,
      });
    } else {
      await onAdd({
        personName: myName,
        menuItemId: item.id,
        menuName: item.name,
        temperature: item.isFood ? undefined : temperature,
        size: item.isFood ? undefined : size,
        options,
        quantity,
        unitPrice,
      });
    }
    setIsAdding(false);
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-3xl px-6 pb-8 pt-6">
        {/* Scrollable area: header + options */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollRef}
            className="overflow-y-auto overscroll-contain max-h-[calc(85dvh-180px)]"
          >
          <SheetHeader className="mb-4 text-left">
            {item.imageUrl && (
              <div className="relative mx-auto mb-4 h-32 w-32 overflow-hidden rounded-2xl bg-zinc-50">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>
            )}
            <SheetTitle className="text-2xl font-bold text-zinc-900">{item.name}</SheetTitle>
          </SheetHeader>

          <div className="flex flex-col gap-6 py-2">
            {/* 온도 선택 */}
            {!item.isFood && (item.hasHot || item.hasIce) && (
              <div>
                <p className="mb-3 text-sm font-bold text-zinc-900">온도</p>
                <div className="flex gap-2">
                  {item.hasHot && (
                    <button
                      onClick={() => setTemperature("HOT")}
                      className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:scale-[0.98] active:scale-95 ${temperature === "HOT"
                          ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                          : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100"
                        }`}
                    >
                      🔥 HOT
                    </button>
                  )}
                  {item.hasIce && (
                    <button
                      onClick={() => setTemperature("ICE")}
                      className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:scale-[0.98] active:scale-95 ${temperature === "ICE"
                          ? "bg-blue-500 text-white shadow-md shadow-blue-500/20"
                          : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100"
                        }`}
                    >
                      🧊 ICE
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 사이즈 선택 */}
            {!item.isFood && sizes.length > 1 && (
              <div>
                <p className="mb-3 text-sm font-bold text-zinc-900">사이즈</p>
                <div className="flex gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`flex-1 rounded-2xl py-3.5 text-sm font-bold transition-all hover:scale-[0.98] active:scale-95 ${size === s
                          ? "bg-primary text-white shadow-md shadow-primary/20"
                          : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100"
                        }`}
                    >
                      {s === "S" ? "Small " : s === "M" ? "Medium " : "Large "}
                      <span className="ml-1 text-[11px] opacity-80">
                        {item.prices[s]?.toLocaleString()}원
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 추가 옵션 */}
            {!item.isFood && (
              <div>
                <p className="mb-3 text-sm font-bold text-zinc-900">추가 옵션</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(addonOptions).map(([key, opt]) => (
                    <button
                      key={key}
                      onClick={() => toggleAddon(key)}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition-all hover:scale-[0.98] active:scale-95 ${selectedAddons.has(key)
                          ? "bg-zinc-900 text-white shadow-md"
                          : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100"
                        }`}
                    >
                      {opt.label} +{opt.price.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

          {/* Bottom scroll fade */}
          {showBottomFade && (
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white to-transparent" />
          )}
        </div>

        {/* 수량 선택 */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm font-bold text-zinc-900">수량</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-lg font-bold text-zinc-600 transition-all hover:bg-zinc-200 active:scale-95 disabled:opacity-30"
            >
              −
            </button>
            <span className="w-8 text-center text-lg font-bold tabular-nums text-zinc-900">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-lg font-bold text-zinc-600 transition-all hover:bg-zinc-200 active:scale-95"
            >
              +
            </button>
          </div>
        </div>

        {/* 담기/변경 버튼 — 항상 하단에 고정 */}
        <Button
          size="lg"
          className={`mt-4 h-14 w-full shrink-0 rounded-2xl text-lg font-bold text-white shadow-xl transition-all active:scale-[0.98] ${isEditMode ? "bg-zinc-900 hover:bg-zinc-800 shadow-zinc-900/20" : "bg-primary hover:bg-orange-600 shadow-primary/30"}`}
          onClick={handleSubmit}
          disabled={isAdding}
        >
          {isAdding
            ? (isEditMode ? "변경 중..." : "담는 중...")
            : (isEditMode
              ? `${(unitPrice * quantity).toLocaleString()}원 변경`
              : `${(unitPrice * quantity).toLocaleString()}원 담기`)}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
