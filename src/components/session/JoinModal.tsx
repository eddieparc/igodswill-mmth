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
    <div className="flex min-h-dvh items-center justify-center bg-amber-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 text-4xl">🦣</div>
          <CardTitle className="text-xl">{sessionTitle}</CardTitle>
          <p className="text-sm text-muted-foreground">
            이름을 입력하고 주문에 참여하세요
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) onJoin(name.trim());
            }}
            className="flex flex-col gap-4"
          >
            <Input
              placeholder="이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
            />
            <Button type="submit" size="lg" disabled={!name.trim()}>
              주문 참여하기
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
