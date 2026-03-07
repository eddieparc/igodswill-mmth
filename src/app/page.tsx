"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const [creatorName, setCreatorName] = useState("");
  const [title, setTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const today = new Date().toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
  });
  const defaultTitle = `매머드커피 주문 ${today}`;

  const handleCreate = async () => {
    if (!creatorName.trim()) return;
    setIsCreating(true);

    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: creatorName.trim(),
          title: title.trim() || defaultTitle,
        }),
      });

      if (!res.ok) throw new Error("세션 생성 실패");
      const session = await res.json();
      // 세션 생성자 이름을 localStorage에 저장 (JoinModal 재입력 방지)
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
            🦣
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            매머드 같이주문
          </h1>
        </div>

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
        <div className="mt-8 space-y-2 text-center text-xs text-zinc-400">
          <p>
            가격은 참고용이에요. 메뉴 추가·가격 수정·버그 제보는{" "}
            <a
              href="https://open.kakao.com/o/sU2iTeki"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-yellow-600 underline underline-offset-2 hover:text-yellow-700"
            >
              카카오톡 오픈채팅
            </a>
            으로 알려주세요!
          </p>
          <p>만든사람: LIKE 박지건</p>
      </div>
    </div>
  );
}
