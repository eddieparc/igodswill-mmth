"use client";

import { useState } from "react";
import { getCafe } from "@/lib/cafes/registry";
import type { CreateOrderRequest, MenuItem } from "@/types";
import { MenuCard } from "./MenuCard";
import { OptionSheet } from "./OptionSheet";
import { MenuSearch } from "./MenuSearch";
import { CategoryTabs } from "./CategoryTabs";

interface MenuTabProps {
  onAddOrder: (order: CreateOrderRequest) => Promise<unknown>;
  myName: string;
  isClosed: boolean;
  cafeId: string;
}

export function MenuTab({ onAddOrder, myName, isClosed, cafeId }: MenuTabProps) {
  const cafe = getCafe(cafeId);
  const menuData = cafe?.menu ?? [];
  const addonOptions = cafe?.addonOptions ?? {};

  const [selectedCategory, setSelectedCategory] = useState(menuData[0]?.id ?? "");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const currentCategory = menuData.find((c) => c.id === selectedCategory);

  const filteredItems = searchQuery
    ? menuData.flatMap((c) => c.items).filter((item) =>
        item.name.includes(searchQuery)
      )
    : selectedCategory === "__all__"
      ? menuData.flatMap((c) => c.items)
      : currentCategory?.items ?? [];

  if (isClosed) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-2 text-4xl">🔒</div>
        <p className="font-medium">주문이 마감되었습니다</p>
        <p className="mt-1 text-sm text-muted-foreground">
          주문현황 또는 정산 탭을 확인하세요
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 pt-3">
      <div className="flex items-start gap-2 rounded-xl bg-amber-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-amber-700/80">
        <span className="mt-px">ℹ️</span>
        <span>메뉴와 가격은 참고용이며 실제와 다를 수 있습니다</span>
      </div>

      <MenuSearch value={searchQuery} onChange={setSearchQuery} />

      {!searchQuery && (
        <CategoryTabs
          categories={menuData}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      )}

      <div className="grid gap-2">
        {filteredItems.map((item) => (
          <MenuCard
            key={item.id}
            item={item}
            onClick={() => { setSelectedItem(item); setIsSheetOpen(true); }}
          />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          검색 결과가 없습니다
        </p>
      )}

      {selectedItem && (
        <OptionSheet
          key={selectedItem.id}
          item={selectedItem}
          myName={myName}
          addonOptions={addonOptions}
          open={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          onAdd={async (order) => {
            await onAddOrder(order);
            setIsSheetOpen(false);
          }}
        />
      )}
    </div>
  );
}
