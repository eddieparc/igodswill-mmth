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
    <header className="sticky top-0 z-50 border-b border-zinc-100 bg-white/80 px-4 py-3 backdrop-blur-xl transition-all">
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold text-zinc-900 tracking-tight">{session.title}</h1>
          <p className="text-sm font-medium text-zinc-500">
            주문장: {session.creatorName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {session.isClosed && (
            <Badge className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200 border-none shadow-none font-semibold">마감됨</Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-full border-zinc-200 bg-white font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50 hover:text-zinc-900"
          >
            📤 공유
          </Button>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          onClick={onToggleClose}
          className={
            session.isClosed
              ? "rounded-full bg-zinc-900 font-semibold text-white hover:bg-zinc-800 shadow-md"
              : "rounded-full border-zinc-200 bg-white font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50"
          }
          variant={session.isClosed ? "default" : "outline"}
        >
          {session.isClosed ? "🔓 주문 재오픈" : "🔒 주문 마감하기"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="rounded-full font-medium text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          삭제
        </Button>
      </div>
    </header>
  );
}
