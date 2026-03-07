import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, participants } from "@/lib/db/schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { name } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "name은 필수입니다" }, { status: 400 });
  }

  // 세션 존재 확인
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, id),
  });

  if (!session) {
    return NextResponse.json({ error: "세션을 찾을 수 없습니다" }, { status: 404 });
  }

  // upsert — 이미 참여 중이면 무시
  const [participant] = await db
    .insert(participants)
    .values({ sessionId: id, name: name.trim() })
    .onConflictDoNothing()
    .returning();

  // 이미 존재하는 경우 기존 데이터 반환
  if (!participant) {
    const existing = await db.query.participants.findFirst({
      where: (p, { and, eq }) =>
        and(eq(p.sessionId, id), eq(p.name, name.trim())),
    });
    return NextResponse.json(existing);
  }

  return NextResponse.json(participant, { status: 201 });
}
