"use client";

import { useState } from "react";
import type { SessionData, OrderItem, SettlementSummary } from "@/types";
import { formatForStore, formatFullOrder, copyToClipboard } from "@/lib/copy-utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface CopyButtonProps {
  session: SessionData;
  orders: OrderItem[];
  settlement: SettlementSummary;
  cafeName: string;
}

export function CopyButton({ session, orders, settlement, cafeName }: CopyButtonProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCopy = async (type: "store" | "full") => {
    const text =
      type === "store"
        ? formatForStore(orders, cafeName)
        : formatFullOrder(session, orders, settlement, cafeName);

    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(type);
      toast(type === "store" ? "매장용 주문서 복사 완료!" : "전체 주문서 복사 완료!", "success");
      setTimeout(() => setCopied(null), 2000);
    } else {
      toast("복사에 실패했습니다", "error");
    }
  };

  return (
    <div className="flex gap-3">
      <Button
        variant="outline"
        className="h-14 flex-1 rounded-2xl border-zinc-200 bg-white font-bold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 hover:shadow-md active:scale-[0.98]"
        onClick={() => handleCopy("store")}
      >
        {copied === "store" ? "✅ 복사됨!" : "📋 매장용 복사"}
      </Button>
      <Button
        className="h-14 flex-1 rounded-2xl bg-zinc-900 font-bold text-white shadow-md transition-all hover:bg-zinc-800 hover:shadow-lg active:scale-[0.98]"
        onClick={() => handleCopy("full")}
      >
        {copied === "full" ? "✅ 복사됨!" : "📋 전체 주문서 복사"}
      </Button>
    </div>
  );
}
