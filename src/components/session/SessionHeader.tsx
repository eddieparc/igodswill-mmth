"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { SessionData, UpdateSessionRequest } from "@/types";
import { useToast } from "@/components/ui/toast";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getCafe } from "@/lib/cafes/registry";
import {
  Share2,
  EllipsisVertical,
  Lock,
  LockOpen,
  Trash2,
  Pencil,
  MessageCircleMore,
  LogOut,
} from "lucide-react";

interface SessionHeaderProps {
  session: SessionData;
  myName: string;
  isCreator: boolean;
  onToggleClose: () => void;
  onDelete: () => Promise<void>;
  onLeave: () => Promise<void>;
  onUpdateSession: (updates: UpdateSessionRequest) => void;
}

export function SessionHeader({
  session,
  myName,
  isCreator,
  onToggleClose,
  onDelete,
  onLeave,
  onUpdateSession,
}: SessionHeaderProps) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const cafe = getCafe(session.cafeId);

  const [showMenu, setShowMenu] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(session.title);

  const titleInputRef = useRef<HTMLInputElement>(null);

  // sync title from server when not editing
  useEffect(() => {
    if (!isEditingTitle) setEditTitle(session.title);
  }, [session.title, isEditingTitle]);

  // auto-focus title input
  useEffect(() => {
    if (isEditingTitle) titleInputRef.current?.select();
  }, [isEditingTitle]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast("링크가 복사되었습니다! 📋", "success");
    } catch {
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
    setShowMenu(false);
    const ok = await confirm("정말 주문방을 삭제할까요?\n모든 주문이 사라집니다.");
    if (ok) {
      try {
        await onDelete();
        router.push("/");
      } catch (e) {
        toast(e instanceof Error ? e.message : "삭제에 실패했습니다", "error");
      }
    }
  };

  const handleLeave = async () => {
    setShowMenu(false);
    const ok = await confirm("주문방을 나가시겠습니까?\n주문한 메뉴도 함께 삭제됩니다.");
    if (ok) {
      try {
        await onLeave();
      } catch (e) {
        toast(e instanceof Error ? e.message : "나가기에 실패했습니다", "error");
      }
    }
  };

  const startEditingTitle = () => {
    setEditTitle(session.title);
    setIsEditingTitle(true);
  };

  const handleTitleSave = () => {
    setIsEditingTitle(false);
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== session.title) {
      onUpdateSession({ title: trimmed });
      toast("세션 이름이 변경되었습니다", "success");
    } else {
      setEditTitle(session.title);
    }
  };

  const handleToggleClose = () => {
    onToggleClose();
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-xl">
        {/* Top: Service brand + Action icons */}
        <div className="flex items-center justify-between px-4 pt-3 pb-0.5">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-1.5 rounded-lg -ml-1 px-1 py-0.5 transition-colors hover:bg-zinc-50 active:bg-zinc-100"
          >
            <span className="text-base leading-none">{cafe?.emoji ?? "☕"}</span>
            <span className="text-[13px] font-bold tracking-tight text-zinc-300">
              {cafe?.displayName ?? "카페"}에서 함께 주문
            </span>
          </button>
          <div className="flex items-center gap-0.5">
            <button
              onClick={handleShare}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 active:bg-zinc-200"
              aria-label="공유"
            >
              <Share2 className="size-[18px]" />
            </button>
            <button
              onClick={() => setShowMenu(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 active:bg-zinc-200"
              aria-label="메뉴"
            >
              <EllipsisVertical className="size-[18px]" />
            </button>
          </div>
        </div>

        {/* Session info: title + inline actions */}
        <div className="px-4 pb-3 pt-0.5">
          <div className="flex items-center gap-1.5">
            <div className="flex min-w-0 flex-1 items-center gap-1">
              {isEditingTitle ? (
                <input
                  ref={titleInputRef}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={handleTitleSave}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    if (e.key === "Escape") {
                      setEditTitle(session.title);
                      setIsEditingTitle(false);
                    }
                  }}
                  className="min-w-0 flex-1 truncate rounded-lg bg-transparent px-1.5 -mx-1.5 text-lg font-extrabold tracking-tight text-zinc-900 outline-none ring-2 ring-primary/40"
                />
              ) : (
                <>
                  <h1 className="min-w-0 truncate text-lg font-extrabold tracking-tight text-zinc-900">
                    {session.title}
                  </h1>
                  {isCreator && (
                    <button
                      onClick={startEditingTitle}
                      className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-500 active:bg-zinc-200"
                      aria-label="세션 이름 변경"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* 마감/재오픈 버튼: 생성자만 */}
            {isCreator && (
              <button
                onClick={handleToggleClose}
                className={cn(
                  "flex h-7 flex-shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors active:scale-[0.97]",
                  session.isClosed
                    ? "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                    : "bg-red-50 text-red-500 hover:bg-red-100"
                )}
              >
                {session.isClosed ? (
                  <>
                    <LockOpen className="size-3" />
                    재오픈
                  </>
                ) : (
                  <>
                    <Lock className="size-3" />
                    마감
                  </>
                )}
              </button>
            )}
          </div>

          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">
              주문장 {session.creatorName}
            </span>
            {isCreator && (
              <span className="inline-flex items-center rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                나
              </span>
            )}
            {session.isClosed && !isCreator && (
              <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                마감됨
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Action Sheet — 문의 + 삭제(생성자만) */}
      <Sheet open={showMenu} onOpenChange={setShowMenu}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="rounded-t-3xl px-0 pb-8"
        >
          {/* Handle bar */}
          <div className="flex justify-center pb-2 pt-3">
            <div className="h-1 w-10 rounded-full bg-zinc-200" />
          </div>

          <nav className="flex flex-col">
            <ActionMenuItem
              icon={<MessageCircleMore className="size-[18px]" />}
              label="문의하기"
              subtitle="버그 제보 · 개선 요청"
              onClick={() => {
                setShowMenu(false);
                window.open("https://open.kakao.com/o/sU2iTeki", "_blank");
              }}
            />

            <div className="mx-6 my-1">
              <Separator />
            </div>

            <ActionMenuItem
              icon={<LogOut className="size-[18px]" />}
              label="주문방 나가기"
              danger
              onClick={handleLeave}
            />

            {isCreator && (
              <>
                <div className="mx-6 my-1">
                  <Separator />
                </div>

                <ActionMenuItem
                  icon={<Trash2 className="size-[18px]" />}
                  label="주문방 삭제"
                  danger
                  onClick={handleDelete}
                />
              </>
            )}
          </nav>

          <div className="mx-6 mt-4">
            <button
              onClick={() => setShowMenu(false)}
              className="w-full rounded-2xl bg-zinc-100 py-3.5 text-sm font-semibold text-zinc-600 transition-colors active:bg-zinc-200"
            >
              닫기
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/* ───── Action menu item ───── */

function ActionMenuItem({
  icon,
  label,
  subtitle,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3.5 px-6 py-3.5 text-left transition-colors active:bg-zinc-50",
        danger ? "text-red-500" : "text-zinc-700"
      )}
    >
      <span
        className={cn(
          "flex-shrink-0",
          danger ? "text-red-400" : "text-zinc-400"
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <span className="text-[15px] font-semibold">{label}</span>
        {subtitle && (
          <p className="mt-0.5 truncate text-xs text-zinc-400">{subtitle}</p>
        )}
      </div>
    </button>
  );
}
