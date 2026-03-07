import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, participants } from "@/lib/db/schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { name, userToken } = body;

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

  // upsert — 이미 참여 중이면 userToken 업데이트
  const [participant] = await db
    .insert(participants)
    .values({ sessionId: id, name: name.trim(), userToken: userToken || null })
    .onConflictDoNothing()
    .returning();

  // 이미 존재하는 경우 userToken 갱신 후 기존 데이터 반환
  if (!participant) {
    if (userToken) {
      await db
        .update(participants)
        .set({ userToken })
        .where(and(eq(participants.sessionId, id), eq(participants.name, name.trim())));
    }
    const existing = await db.query.participants.findFirst({
      where: (p, { and, eq }) =>
        and(eq(p.sessionId, id), eq(p.name, name.trim())),
    });
    return NextResponse.json(existing);
  }

  return NextResponse.json(participant, { status: 201 });
}

// GET: userToken으로 이 세션에서 내 이름 복원
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const userToken = searchParams.get("userToken");

  if (!userToken) {
    return NextResponse.json({ name: null });
  }

  // 이 세션에서 해당 userToken으로 참여한 기록 찾기
  const participant = await db.query.participants.findFirst({
    where: (p, { and, eq }) =>
      and(eq(p.sessionId, id), eq(p.userToken, userToken)),
  });

  return NextResponse.json({ name: participant?.name ?? null });
}
