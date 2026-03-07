"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Info, Clock, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getAllCafes } from "@/lib/cafes/registry";
import type { CafeProvider } from "@/lib/cafes/types";
import {
  getUserToken,
  setMyName,
  setCreatorToken,
  getRecentSessions,
  addRecentSession,
  removeRecentSession,
  type RecentSession,
} from "@/lib/storage";

const cafes = getAllCafes();

const BIBLE_NAMES = [
  "모세", "다윗", "아브라함", "요셉", "야곱",
  "사라", "루듬", "에스더", "노아", "삼손",
  "솔로몬", "엘리야", "이삭", "라헬", "마리아",
  "베드로", "요나", "기드온", "사무엘", "다니엘",
  "엘리사벗", "마르다", "요슈아", "나오미", "한나",
];

function getRandomName(): string {
  const name = BIBLE_NAMES[Math.floor(Math.random() * BIBLE_NAMES.length)];
  const num = Math.floor(Math.random() * 900) + 100;
  return `${name}${num}`;
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;
  return new Date(isoString).toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
  });
}

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedCafe, setSelectedCafe] = useState<CafeProvider | null>(
    cafes.length === 1 ? cafes[0] : null
  );
  const [creatorName, setCreatorName] = useState("");
  const [title, setTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);

  const regenerateTitle = useCallback(() => {
    setTitle(getRandomName());
  }, []);

  useEffect(() => {
    setTitle(getRandomName());
    setRecentSessions(getRecentSessions());
    fetch("/api/sessions")
      .then((res) => res.json())
      .then((data) => setTotalCount(data.count))
      .catch(() => {});
  }, []);

  const today = new Date().toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
  });
  const defaultTitle = selectedCafe
    ? `${selectedCafe.displayName} 주문 ${today}`
    : `주문 ${today}`;

  const handleCreate = async () => {
    if (!creatorName.trim() || !selectedCafe) return;
    setIsCreating(true);

    try {
      const userToken = getUserToken();
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: creatorName.trim(),
          title: title.trim() || defaultTitle,
          cafeId: selectedCafe.id,
          userToken,
        }),
      });

      if (!res.ok) throw new Error("세션 생성 실패");
      const session = await res.json();

      // localStorage에 저장: 이름, 생성자 토큰, 최근 세션
      setMyName(session.id, creatorName.trim());
      if (session.creatorToken) {
        setCreatorToken(session.id, session.creatorToken);
      }
      addRecentSession({
        id: session.id,
        title: session.title,
        cafeId: session.cafeId,
        myName: creatorName.trim(),
        isCreator: true,
      });

      router.push(`/${session.id}`);
    } catch {
      toast("세션 생성에 실패했습니다. 다시 시도해주세요.", "error");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRemoveRecent = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    e.preventDefault();
    removeRecentSession(sessionId);
    setRecentSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 p-6 selection:bg-primary/20">
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="mb-10 text-center">
          {selectedCafe?.logo ? (
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-zinc-100">
              <Image src={selectedCafe.logo} alt={selectedCafe.brand} width={80} height={80} className="h-full w-full object-contain p-2" />
            </div>
          ) : (
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-zinc-100">
              {selectedCafe ? selectedCafe.emoji : "\u2615"}
            </div>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            {selectedCafe ? <>{selectedCafe.brand}에서<br />함께 주문</> : "오더오더"}
          </h1>
          {!selectedCafe && (
            <>
              <div className="mt-3 flex items-center justify-center gap-1">
                <p className="text-[13px] font-medium text-zinc-400">
                  주문 취합 실수 방지 솔루션
                </p>
                <Dialog>
                  <DialogTrigger className="inline-flex h-5 w-5 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-500">
                    <Info className="h-3.5 w-3.5" />
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>어쩌다 이런 서비스를 만들었냐면요..</DialogTitle>
                      <DialogDescription>
                        다량의 음료를 취합하다가 실수로 추운 날 친구의 핫 음료 한 잔을 아이스로 바꿔서 취합해버린 충격실화 사건 발생..
                        <br /><br />
                        미안한 일이 더 이상 있으면 안되니까 서비스를 만들어버렸습니다
                        <br /><br />
                        늘 서울고 밖 카페를 찾아 헤메는 모두를 응원합니다.
                        <br />
                        보이지 않는 성전을 지어요 💜
                      </DialogDescription>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
              </div>
              {totalCount !== null && (
                <p className="mt-2.5 text-xs tabular-nums text-zinc-300">
                  지금까지 <span className="font-semibold text-zinc-400">{totalCount.toLocaleString()}</span>번의 주문방이 열렸어요
                </p>
              )}
            </>
          )}
        </div>

        {/* 카페 선택 */}
        {!selectedCafe && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <p className="mb-3 ml-1 text-sm font-semibold text-zinc-700">
              카페 선택
            </p>
            <div className="grid gap-2">
              {cafes.map((cafe) => (
                <button
                  key={cafe.id}
                  onClick={() => setSelectedCafe(cafe)}
                  className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 text-left shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100/80 transition-all duration-200 hover:bg-zinc-50 hover:shadow-md active:scale-[0.98] active:bg-zinc-100"
                >
                  {cafe.logo ? (
                    <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-zinc-50">
                      <Image src={cafe.logo} alt={cafe.brand} width={48} height={48} className="h-full w-full object-contain p-1" />
                    </span>
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-50 text-2xl">
                      {cafe.emoji}
                    </span>
                  )}
                  <div>
                    <p className="font-semibold text-zinc-900">{cafe.brand}</p>
                    <p className="text-sm text-zinc-500">{cafe.branchName}</p>
                  </div>
                  <span className="ml-auto text-xl font-light text-zinc-300">›</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 세션 생성 폼 */}
        {selectedCafe && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {cafes.length > 1 && (
              <button
                onClick={() => setSelectedCafe(null)}
                className="mb-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-500 shadow-sm ring-1 ring-zinc-100 transition-all hover:bg-zinc-50 hover:text-zinc-700 active:scale-[0.97]"
              >
                ‹ 다른 곳으로 변경하기
              </button>
            )}

            <div className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreate();
                }}
                className="flex flex-col gap-6"
              >
                <div>
                  <label className="mb-1.5 ml-1 block text-xs font-medium text-zinc-400">
                    주문방 이름
                  </label>
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder={defaultTitle}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full border-b-2 border-dashed border-zinc-200 bg-transparent pb-2 pr-7 text-center text-[15px] font-semibold text-zinc-700 outline-none placeholder:text-zinc-300 focus:border-primary/40 transition-colors"
                      />
                      {title && (
                        <button
                          type="button"
                          onClick={() => setTitle("")}
                          className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-500 active:scale-95"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={regenerateTitle}
                      className="shrink-0 rounded-full p-1.5 text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-500 active:scale-95"
                    >
                      🎲
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="name" className="mb-1.5 ml-1 block text-xs font-medium text-zinc-400">
                    내 이름
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="이름을 입력하세요"
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    required
                    autoFocus
                    className="w-full border-b-2 border-dashed border-zinc-200 bg-transparent pb-2 text-center text-[15px] font-semibold text-zinc-700 outline-none placeholder:text-zinc-300 focus:border-primary/40 transition-colors"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]"
                  disabled={!creatorName.trim() || isCreating}
                >
                  {isCreating ? "방 만드는 중..." : "새 주문방 만들기"}
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* 최근 참여한 주문방 */}
        {recentSessions.length > 0 && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
            <div className="mb-3 ml-1 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              <p className="text-sm font-semibold text-zinc-500">
                최근 주문방
              </p>
            </div>
            <div className="grid gap-1.5">
              {recentSessions.map((rs) => (
                <button
                  key={rs.id}
                  onClick={() => router.push(`/${rs.id}`)}
                  className="group flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-[0_1px_4px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100/80 transition-all hover:bg-zinc-50 hover:shadow-sm active:scale-[0.99]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-800">
                      {rs.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                      <span>{rs.myName}</span>
                      {rs.isCreator && (
                        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                          주문장
                        </span>
                      )}
                      <span>·</span>
                      <span>{formatRelativeTime(rs.visitedAt)}</span>
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleRemoveRecent(e, rs.id)}
                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-zinc-300 opacity-0 transition-all hover:bg-zinc-100 hover:text-zinc-500 group-hover:opacity-100"
                    aria-label="삭제"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <ChevronRight className="h-4 w-4 flex-shrink-0 text-zinc-300" />
                </button>
              ))}
            </div>
          </div>
        )}

        {!selectedCafe && (
          <a
            href="https://maeil1dok.app"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 flex items-center justify-center gap-1.5 rounded-2xl bg-white px-5 py-4 text-sm font-semibold text-zinc-500 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-zinc-100/80 transition-all hover:bg-zinc-50 hover:shadow-md hover:text-zinc-700 active:scale-[0.98]"
          >
            <span className="text-lg">📖</span>
            성경통독도 해보실래요?
            <ChevronRight className="h-4 w-4 text-zinc-300" />
          </a>
        )}

        <div className="mt-8 flex flex-col items-center gap-1.5">
          <p className="text-xs text-zinc-400">
            만든사람 LIKE{" "}
            <a
              href="https://instagram.com/jgp.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-2 transition-colors hover:text-zinc-600"
            >
              박지건
            </a>
          </p>
          <a
            href="https://open.kakao.com/o/sU2iTeki"
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-xs text-zinc-400 underline underline-offset-2 transition-colors hover:text-zinc-600"
          >
            문의 · 버그 제보 · 개선 요청
          </a>
        </div>
      </div>
    </div>
  );
}
