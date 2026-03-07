"use client";

import type { MenuItem } from "@/types";
import Image from "next/image";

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
      className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 text-left shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100/80 transition-all duration-200 hover:bg-zinc-50 hover:shadow-md active:scale-[0.98] active:bg-zinc-100"
    >
      {item.imageUrl && (
        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-zinc-50">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-zinc-900">{item.name}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-sm font-bold text-primary">{priceText}</span>
          {!item.isFood && tempTags.length > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary">
              {tempTags.join("/")}
            </span>
          )}
        </div>
      </div>
      <span className="ml-3 text-xl font-light text-zinc-300 transition-transform group-hover:translate-x-1">›</span>
    </button>
  );
}
