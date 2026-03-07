"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { SessionData, UpdateSessionRequest } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  Share2,
  EllipsisVertical,
  Lock,
  Unlock,
  Trash2,
  Pencil,
  UserRoundPen,
  MessageCircleMore,
} from "lucide-react";

interface SessionHeaderProps {
  session: SessionData;
  myName: string;
  sessionId: string;
  onToggleClose: () => void;
  onDelete: () => void;
  onUpdateSession: (updates: UpdateSessionRequest) => void;
  onChangeName: (newName: string) => Promise<void>;
}

export function SessionHeader({
  session,
  myName,
  sessionId,
  onToggleClose,
  onDelete,
  onUpdateSession,
  onChangeName,
}: SessionHeaderProps) {
  const router = useRouter();
  const { toast, confirm } = useToast();

  const [showMenu, setShowMenu] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(session.title);
  const [showNameDialog, setShowNameDialog] = useState(false);
  const [newName, setNewName] = useState("");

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
      onDelete();
      router.push("/");
    }
  };

  const startEditingTitle = () => {
    setShowMenu(false);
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

  const openNameDialog = () => {
    setShowMenu(false);
    setNewName(myName);
    setShowNameDialog(true);
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || trimmed === myName) return;
    await onChangeName(trimmed);
    setShowNameDialog(false);
    toast("이름이 변경되었습니다", "success");
  };

  const handleToggleClose = () => {
    setShowMenu(false);
    onToggleClose();
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-xl">
        {/* Top: Service brand + Action icons */}
        <div className="flex items-center justify-between px-4 pt-3 pb-0.5">
          <div className="flex items-center gap-1.5">
            <span className="text-base leading-none">🦣</span>
            <span className="text-[13px] font-bold tracking-tight text-zinc-300">
              같이주문
            </span>
          </div>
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

        {/* Session info */}
        <div className="px-4 pb-3 pt-0.5">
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
              className="w-full truncate rounded-lg bg-transparent px-1.5 -mx-1.5 text-lg font-extrabold tracking-tight text-zinc-900 outline-none ring-2 ring-primary/40"
            />
          ) : (
            <h1 className="truncate text-lg font-extrabold tracking-tight text-zinc-900">
              {session.title}
            </h1>
          )}
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">
              주문장 {session.creatorName}
            </span>
            {session.isClosed && (
              <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                마감됨
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Action Sheet */}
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
              icon={<Pencil className="size-[18px]" />}
              label="세션 이름 변경"
              onClick={startEditingTitle}
            />
            <ActionMenuItem
              icon={<UserRoundPen className="size-[18px]" />}
              label="내 이름 변경"
              subtitle={myName}
              onClick={openNameDialog}
            />
            <ActionMenuItem
              icon={
                session.isClosed ? (
                  <Unlock className="size-[18px]" />
                ) : (
                  <Lock className="size-[18px]" />
                )
              }
              label={session.isClosed ? "주문 재오픈" : "주문 마감하기"}
              onClick={handleToggleClose}
            />

            <div className="mx-6 my-1">
              <Separator />
            </div>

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
              icon={<Trash2 className="size-[18px]" />}
              label="주문방 삭제"
              danger
              onClick={handleDelete}
            />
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

      {/* Name Change Dialog */}
      <Dialog open={showNameDialog} onOpenChange={setShowNameDialog}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>이름 변경</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleNameSubmit} className="flex flex-col gap-4">
            <Input
              placeholder="새 이름을 입력하세요"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
              className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 px-4 text-base focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-xl font-semibold"
                onClick={() => setShowNameDialog(false)}
              >
                취소
              </Button>
              <Button
                type="submit"
                className="h-11 flex-1 rounded-xl font-semibold"
                disabled={!newName.trim() || newName.trim() === myName}
              >
                변경
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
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
