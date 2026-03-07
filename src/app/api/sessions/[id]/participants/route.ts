import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, participants, orders } from "@/lib/db/schema";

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

// DELETE: 주문방 나가기 (본인) 또는 내보내기 (주문장)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const userToken = searchParams.get("userToken");
  const creatorToken = searchParams.get("creatorToken");
  const name = searchParams.get("name");

  if (!name) {
    return NextResponse.json({ error: "name은 필수입니다" }, { status: 400 });
  }

  // 주문장이 내보내기하는 경우: creatorToken 검증
  if (creatorToken) {
    const session = await db.query.sessions.findFirst({
      where: eq(sessions.id, id),
    });

    if (!session || session.creatorToken !== creatorToken) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    // 주문장 본인은 내보낼 수 없음
    if (name === session.creatorName) {
      return NextResponse.json({ error: "주문장은 내보낼 수 없습니다" }, { status: 400 });
    }
  } else {
    // 본인이 나가는 경우: userToken 검증
    if (!userToken) {
      return NextResponse.json({ error: "userToken 또는 creatorToken이 필요합니다" }, { status: 400 });
    }

    const participant = await db.query.participants.findFirst({
      where: (p, { and, eq }) =>
        and(eq(p.sessionId, id), eq(p.name, name), eq(p.userToken, userToken)),
    });

    if (!participant) {
      return NextResponse.json({ error: "본인의 참여 기록만 삭제할 수 있습니다" }, { status: 403 });
    }
  }

  // 참여자의 주문도 함께 삭제
  await db
    .delete(orders)
    .where(and(eq(orders.sessionId, id), eq(orders.personName, name)));

  // 참여자 삭제
  await db
    .delete(participants)
    .where(and(eq(participants.sessionId, id), eq(participants.name, name)));

  return NextResponse.json({ success: true });
}

// PATCH: 참여자 상태 변경 (isPass 토글)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { name, userToken, isPass } = body;

  if (!name || !userToken || typeof isPass !== "boolean") {
    return NextResponse.json({ error: "name, userToken, isPass는 필수입니다" }, { status: 400 });
  }

  // 본인 확인
  const participant = await db.query.participants.findFirst({
    where: (p, { and, eq }) =>
      and(eq(p.sessionId, id), eq(p.name, name), eq(p.userToken, userToken)),
  });

  if (!participant) {
    return NextResponse.json({ error: "본인의 참여 기록만 수정할 수 있습니다" }, { status: 403 });
  }

  const [updated] = await db
    .update(participants)
    .set({ isPass })
    .where(and(eq(participants.sessionId, id), eq(participants.name, name)))
    .returning();

  return NextResponse.json(updated);
}
