"use client";

import { useRouter } from "next/navigation";
import type { SessionData } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

interface SessionHeaderProps {
  session: SessionData;
  onToggleClose: () => void;
  onDelete: () => void;
}

export function SessionHeader({ session, onToggleClose, onDelete }: SessionHeaderProps) {
  const router = useRouter();
  const { toast, confirm } = useToast();

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast("링크가 복사되었습니다! 카톡에 붙여넣기 하세요 📋", "success");
    } catch {
      // Clipboard API 미지원 시 fallback (카톡 인앱브라우저 등)
      const textArea = document.createElement("textarea");
      textArea.value = url;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      toast("링크가 복사되었습니다!", "success");
    }
  };

  const handleDelete = async () => {
    const ok = await confirm("정말 주문방을 삭제할까요?\n모든 주문이 사라집니다.");
    if (ok) {
      onDelete();
      router.push("/");
    }
  };

  return (
    <header className="border-b border-amber-200 bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-3 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold">{session.title}</h1>
          <p className="text-sm text-amber-100">
            만든 사람: {session.creatorName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {session.isClosed && (
            <Badge className="border-white/30 bg-white/20 text-white">마감</Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="border-white/30 bg-white/10 text-white hover:bg-white/20"
          >
            📤 공유
          </Button>
        </div>
      </div>
      <div className="mt-2 flex gap-2">
        <Button
          size="sm"
          onClick={onToggleClose}
          className={
            session.isClosed
              ? "bg-white text-amber-700 hover:bg-amber-50"
              : "border-white/30 bg-white/10 text-white hover:bg-white/20"
          }
          variant={session.isClosed ? "default" : "outline"}
        >
          {session.isClosed ? "🔓 주문 재오픈" : "🔒 주문 마감"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="text-amber-200 hover:bg-white/10 hover:text-white"
        >
          삭제
        </Button>
      </div>
    </header>
  );
}
