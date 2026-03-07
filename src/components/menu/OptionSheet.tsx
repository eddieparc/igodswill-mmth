"use client";

import { useState, useMemo } from "react";
import type { MenuItem, CreateOrderRequest, OrderOption } from "@/types";
import { ADDON_OPTIONS } from "@/lib/menu-data";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface OptionSheetProps {
  item: MenuItem;
  myName: string;
  onClose: () => void;
  onAdd: (order: CreateOrderRequest) => Promise<void>;
}

export function OptionSheet({ item, myName, onClose, onAdd }: OptionSheetProps) {
  const sizes = Object.keys(item.prices) as ("S" | "M" | "L")[];
  const defaultSize = sizes.includes("M") ? "M" : sizes[0];

  const [temperature, setTemperature] = useState<string>(
    item.hasHot && item.hasIce ? "ICE" : item.hasIce ? "ICE" : "HOT"
  );
  const [size, setSize] = useState<string>(defaultSize);
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set());
  const [isAdding, setIsAdding] = useState(false);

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
      const opt = ADDON_OPTIONS[key as keyof typeof ADDON_OPTIONS];
      return sum + (opt?.price ?? 0);
    }, 0);
    return basePrice + addonPrice;
  }, [item.prices, size, selectedAddons]);

  const handleAdd = async () => {
    setIsAdding(true);
    const options: OrderOption[] = Array.from(selectedAddons).map((key) => {
      const opt = ADDON_OPTIONS[key as keyof typeof ADDON_OPTIONS];
      return { type: key, label: opt.label, price: opt.price };
    });

    await onAdd({
      personName: myName,
      menuItemId: item.id,
      menuName: item.name,
      temperature: item.isFood ? undefined : temperature,
      size: item.isFood ? undefined : size,
      options,
      quantity: 1,
      unitPrice,
    });
    setIsAdding(false);
  };

  return (
    <Sheet open onOpenChange={() => onClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{item.name}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-4 py-4">
          {/* 온도 선택 */}
          {!item.isFood && (item.hasHot || item.hasIce) && (
            <div>
              <p className="mb-2 text-sm font-medium">온도</p>
              <div className="flex gap-2">
                {item.hasHot && (
                  <button
                    onClick={() => setTemperature("HOT")}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      temperature === "HOT"
                        ? "bg-red-500 text-white"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    🔥 HOT
                  </button>
                )}
                {item.hasIce && (
                  <button
                    onClick={() => setTemperature("ICE")}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      temperature === "ICE"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-700"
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
              <p className="mb-2 text-sm font-medium">사이즈</p>
              <div className="flex gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                      size === s
                        ? "bg-amber-600 text-white"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {s}
                    <span className="ml-1 text-xs opacity-75">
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
              <p className="mb-2 text-sm font-medium">추가 옵션</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ADDON_OPTIONS).map(([key, opt]) => (
                  <button
                    key={key}
                    onClick={() => toggleAddon(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedAddons.has(key)
                        ? "bg-amber-600 text-white"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {opt.label} +{opt.price.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 담기 버튼 */}
          <Button
            size="lg"
            className="mt-2 w-full"
            onClick={handleAdd}
            disabled={isAdding}
          >
            {isAdding
              ? "담는 중..."
              : `${unitPrice.toLocaleString()}원 담기`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
