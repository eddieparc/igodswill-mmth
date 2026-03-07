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
}

export function CopyButton({ session, orders, settlement }: CopyButtonProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCopy = async (type: "store" | "full") => {
    const text =
      type === "store"
        ? formatForStore(orders)
        : formatFullOrder(session, orders, settlement);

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
    <div className="flex gap-2">
      <Button
        variant="outline"
        className="flex-1"
        onClick={() => handleCopy("store")}
      >
        {copied === "store" ? "✅ 복사됨!" : "📋 매장용 복사"}
      </Button>
      <Button
        className="flex-1"
        onClick={() => handleCopy("full")}
      >
        {copied === "full" ? "✅ 복사됨!" : "📋 전체 주문서 복사"}
      </Button>
    </div>
  );
}
