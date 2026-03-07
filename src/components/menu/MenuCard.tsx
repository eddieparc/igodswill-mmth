"use client";

import type { MenuItem } from "@/types";

interface MenuCardProps {
  item: MenuItem;
  onClick: () => void;
}

export function MenuCard({ item, onClick }: MenuCardProps) {
  const prices = Object.values(item.prices).filter(Boolean);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceText =
    minPrice === maxPrice
      ? `${minPrice.toLocaleString()}원`
      : `${minPrice.toLocaleString()} ~ ${maxPrice.toLocaleString()}원`;

  const tempTags: string[] = [];
  if (item.hasHot) tempTags.push("HOT");
  if (item.hasIce) tempTags.push("ICE");

  return (
    <button
      onClick={onClick}
      className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 text-left shadow-sm transition-all duration-150 hover:bg-amber-50 hover:shadow-md active:scale-[0.98] active:bg-amber-100"
    >
      <div className="min-w-0 flex-1">
        <p className="font-medium text-gray-900">{item.name}</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-semibold text-amber-700">{priceText}</span>
          {!item.isFood && tempTags.length > 0 && (
            <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-600">
              {tempTags.join("/")}
            </span>
          )}
        </div>
      </div>
      <span className="ml-2 text-lg text-amber-400">›</span>
    </button>
  );
}
