"use client";

import { Search } from "lucide-react";

interface MenuSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MenuSearch({ value, onChange }: MenuSearchProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-4 shadow-[0_2px_8px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100 transition-all focus-within:ring-2 focus-within:ring-primary/30">
      <Search className="size-4 shrink-0 text-zinc-300" />
      <input
        type="search"
        placeholder="메뉴 검색..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-300"
      />
    </div>
  );
}
