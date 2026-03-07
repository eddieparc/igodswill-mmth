"use client";

import { useState } from "react";
import type { SessionData, OrderItem, SettlementSummary } from "@/types";
import { formatSettlementRequest, formatFullOrder, copyToClipboard } from "@/lib/copy-utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface CopyButtonProps {
  session: SessionData;
  settlement: SettlementSummary;
  cafeName: string;
  variant: "order" | "settlement";
  orders?: OrderItem[];
}

const config = {
  order: { icon: "📋", label: "주문 내역 복사", successMsg: "주문 내역 복사 완료!" },
  settlement: { icon: "💰", label: "정산 내역 복사", successMsg: "정산 내역 복사 완료!" },
} as const;

export function CopyButton({ session, settlement, cafeName, variant, orders }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { icon, label, successMsg } = config[variant];

  const handleCopy = async () => {
    const text =
      variant === "order" && orders
        ? formatFullOrder(session, orders, settlement, cafeName)
        : formatSettlementRequest(session, settlement, cafeName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      toast(successMsg, "success");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast("복사에 실패했습니다", "error");
    }
  };

  return (
    <Button
      className="h-14 w-full rounded-2xl bg-zinc-900 font-bold text-white shadow-md transition-all hover:bg-zinc-800 hover:shadow-lg active:scale-[0.98]"
      onClick={handleCopy}
    >
      {copied ? "✅ 복사됨!" : `${icon} ${label}`}
    </Button>
  );
}
