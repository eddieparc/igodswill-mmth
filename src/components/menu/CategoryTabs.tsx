"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import type { MenuCategory } from "@/types";

interface CategoryTabsProps {
  categories: MenuCategory[];
  selected: string;
  onSelect: (id: string) => void;
}

export function CategoryTabs({ categories, selected, onSelect }: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeft(el.scrollLeft > 8);
    setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    el?.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el?.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  return (
    <div className="relative">
      {/* Left fade */}
      {showLeft && (
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-8 bg-gradient-to-r from-zinc-50 to-transparent" />
      )}

      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide px-1 pt-1"
      >
        <button
          onClick={() => onSelect("__all__")}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-[0.97] ${selected === "__all__"
              ? "bg-zinc-900 text-white shadow-md shadow-zinc-900/20"
              : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100 hover:bg-zinc-50 hover:text-zinc-900 active:bg-zinc-100"
            }`}
        >
          📋 전체보기
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-[0.97] ${selected === cat.id
                ? "bg-zinc-900 text-white shadow-md shadow-zinc-900/20"
                : "bg-white text-zinc-600 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100 hover:bg-zinc-50 hover:text-zinc-900 active:bg-zinc-100"
              }`}
          >
            {cat.emoji} {cat.name}
          </button>
        ))}
      </div>

      {/* Right fade */}
      {showRight && (
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-8 bg-gradient-to-l from-zinc-50 to-transparent" />
      )}
    </div>
  );
}
