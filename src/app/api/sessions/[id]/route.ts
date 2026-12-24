import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, orders, participants } from "@/lib/db/schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, id),
  });

  if (!session) {
    return NextResponse.json({ error: "세션을 찾을 수 없습니다" }, { status: 404 });
  }

  const [sessionOrders, sessionParticipants] = await Promise.all([
    db.query.orders.findMany({
      where: eq(orders.sessionId, id),
      orderBy: (orders, { asc }) => [asc(orders.createdAt)],
    }),
    db.query.participants.findMany({
      where: eq(participants.sessionId, id),
      orderBy: (participants, { asc }) => [asc(participants.joinedAt)],
    }),
  ]);

  // creatorToken은 클라이언트에 노출하지 않음 (GET 응답에서 제외)
  const { creatorToken: _, ...sessionData } = session;
  return NextResponse.json({ ...sessionData, orders: sessionOrders, participants: sessionParticipants.map(({ userToken: _token, ...p }) => p) });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const updateData: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) {
    updateData.title = body.title.trim();
  }
  if (typeof body.isClosed === "boolean") updateData.isClosed = body.isClosed;
  if (typeof body.subsidy === "number") updateData.subsidy = body.subsidy;
  if (body.splitMode === "equal" || body.splitMode === "proportional" || body.splitMode === "individual") {
    updateData.splitMode = body.splitMode;
  }
  if (body.subsidyMode === "total" || body.subsidyMode === "perPerson") {
    updateData.subsidyMode = body.subsidyMode;
  }

  const [updated] = await db
    .update(sessions)
    .set(updateData)
    .where(eq(sessions.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "세션을 찾을 수 없습니다" }, { status: 404 });
  }

  const { creatorToken: _creator, ...sessionData } = updated;
  return NextResponse.json(sessionData);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const creatorToken = searchParams.get("creatorToken");

  // 세션 조회
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, id),
  });

  if (!session) {
    return NextResponse.json({ error: "세션을 찾을 수 없습니다" }, { status: 404 });
  }

  // creatorToken이 존재하는 세션은 토큰 검증 필수
  if (session.creatorToken && session.creatorToken !== creatorToken) {
    return NextResponse.json(
      { error: "세션 생성자만 삭제할 수 있습니다" },
      { status: 403 }
    );
  }

  await db.delete(sessions).where(eq(sessions.id, id));

  return NextResponse.json({ success: true });
}
