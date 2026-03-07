"use client";

import { useState } from "react";
import { MENU_DATA } from "@/lib/menu-data";
import type { CreateOrderRequest, MenuItem } from "@/types";
import { MenuCard } from "./MenuCard";
import { OptionSheet } from "./OptionSheet";
import { MenuSearch } from "./MenuSearch";
import { CategoryTabs } from "./CategoryTabs";

interface MenuTabProps {
  onAddOrder: (order: CreateOrderRequest) => Promise<unknown>;
  myName: string;
  isClosed: boolean;
}

export function MenuTab({ onAddOrder, myName, isClosed }: MenuTabProps) {
  const [selectedCategory, setSelectedCategory] = useState(MENU_DATA[0].id);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const currentCategory = MENU_DATA.find((c) => c.id === selectedCategory);

  const filteredItems = searchQuery
    ? MENU_DATA.flatMap((c) => c.items).filter((item) =>
        item.name.includes(searchQuery)
      )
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
      <MenuSearch value={searchQuery} onChange={setSearchQuery} />

      {!searchQuery && (
        <CategoryTabs
          categories={MENU_DATA}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      )}

      <div className="grid gap-2">
        {filteredItems.map((item) => (
          <MenuCard
            key={item.id}
            item={item}
            onClick={() => setSelectedItem(item)}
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
          item={selectedItem}
          myName={myName}
          onClose={() => setSelectedItem(null)}
          onAdd={async (order) => {
            await onAddOrder(order);
            setSelectedItem(null);
          }}
        />
      )}
    </div>
  );
}
