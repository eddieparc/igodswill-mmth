"use client";

import { useState } from "react";
import type { SessionData, SettlementSummary } from "@/types";
import { formatSettlementRequest, copyToClipboard } from "@/lib/copy-utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface CopyButtonProps {
  session: SessionData;
  settlement: SettlementSummary;
  cafeName: string;
}

export function CopyButton({ session, settlement, cafeName }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    const text = formatSettlementRequest(session, settlement, cafeName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      toast("정산 요청 내역 복사 완료!", "success");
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
      {copied ? "✅ 복사됨!" : "💰 정산 요청 복사"}
    </Button>
  );
}
