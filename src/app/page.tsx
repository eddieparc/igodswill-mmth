"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Info } from "lucide-react";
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

const cafes = getAllCafes();

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedCafe, setSelectedCafe] = useState<CafeProvider | null>(
    cafes.length === 1 ? cafes[0] : null
  );
  const [creatorName, setCreatorName] = useState("");
  const [title, setTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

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
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: creatorName.trim(),
          title: title.trim() || defaultTitle,
          cafeId: selectedCafe.id,
        }),
      });

      if (!res.ok) throw new Error("세션 생성 실패");
      const session = await res.json();
      localStorage.setItem(`mmth-name-${session.id}`, creatorName.trim());
      router.push(`/${session.id}`);
    } catch {
      toast("세션 생성에 실패했습니다. 다시 시도해주세요.", "error");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 p-6 selection:bg-primary/20">
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-zinc-100">
            {selectedCafe ? selectedCafe.emoji : "☕"}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            오더오더
          </h1>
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
                    음료 14잔을 취합하다가 실수로 추운 날 친구의 핫 음료 한 잔을 아이스로 바꿔서 취합해버린 충격실화 사건 발생..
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
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-50 text-2xl">
                    {cafe.emoji}
                  </span>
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
                ‹ {selectedCafe.emoji} {selectedCafe.displayName} 변경
              </button>
            )}

            <div className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreate();
                }}
                className="flex flex-col gap-5"
              >
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-semibold text-zinc-700 ml-1">
                    내 이름
                  </label>
                  <Input
                    id="name"
                    placeholder="이름을 입력하세요"
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    required
                    autoFocus
                    className="h-14 rounded-2xl border-zinc-200 bg-zinc-50/50 px-4 text-base transition-colors focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="title" className="text-sm font-semibold text-zinc-700 ml-1">
                    주문방 제목{" "}
                    <span className="font-normal text-zinc-400">(선택)</span>
                  </label>
                  <Input
                    id="title"
                    placeholder={defaultTitle}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-14 rounded-2xl border-zinc-200 bg-zinc-50/50 px-4 text-base transition-colors focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="mt-4 h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]"
                  disabled={!creatorName.trim() || isCreating}
                >
                  {isCreating ? "방 만드는 중..." : "새 주문방 만들기"}
                </Button>
              </form>
            </div>
          </div>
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
            className="text-xs text-zinc-400 underline underline-offset-2 transition-colors hover:text-zinc-600"
          >
            문의 · 버그 제보 · 개선 요청
          </a>
        </div>
      </div>
    </div>
  );
}
