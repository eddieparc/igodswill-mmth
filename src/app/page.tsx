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
    <div className="flex min-h-dvh items-center justify-center bg-amber-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 text-5xl">🦣</div>
          <CardTitle className="text-2xl font-bold">매머드 같이주문</CardTitle>
          <p className="text-sm text-muted-foreground">
            매머드커피 효령로점 · 교회 단체주문
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreate();
            }}
            className="flex flex-col gap-4"
          >
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                내 이름
              </label>
              <Input
                id="name"
                placeholder="이름을 입력하세요"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
                주문방 제목{" "}
                <span className="text-muted-foreground">(선택)</span>
              </label>
              <Input
                id="title"
                placeholder={defaultTitle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full"
              disabled={!creatorName.trim() || isCreating}
            >
              {isCreating ? "생성 중..." : "새 주문방 만들기"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
