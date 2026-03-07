"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JoinModalProps {
  onJoin: (name: string) => void;
  sessionTitle: string;
}

export function JoinModal({ onJoin, sessionTitle }: JoinModalProps) {
  const [name, setName] = useState("");

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 p-6 selection:bg-primary/20">
      <div className="w-full max-w-sm animate-in fade-in zoom-in-95 duration-500 ease-out">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-zinc-100">
            🦣
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
            {sessionTitle}
          </h1>
          <p className="mt-2 text-sm font-medium text-zinc-500">
            이름을 입력하고 주문에 참여하세요
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-zinc-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) onJoin(name.trim());
            }}
            className="flex flex-col gap-5"
          >
            <div className="space-y-1.5">
              <label htmlFor="join-name" className="text-sm font-semibold text-zinc-700 ml-1">
                내 이름
              </label>
              <Input
                id="join-name"
                placeholder="이름을 입력하세요"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
                className="h-14 rounded-2xl border-zinc-200 bg-zinc-50/50 px-4 text-base transition-colors focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={!name.trim()}
              className="mt-2 h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]"
            >
              주문 참여하기
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
