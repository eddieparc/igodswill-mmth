"use client";

import { Input } from "@/components/ui/input";

interface MenuSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MenuSearch({ value, onChange }: MenuSearchProps) {
  return (
    <Input
      type="search"
      placeholder="메뉴 검색..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-white"
    />
  );
}
