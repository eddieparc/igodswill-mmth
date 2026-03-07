import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, orders, participants } from "@/lib/db/schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { oldName, newName } = body;

  if (!oldName?.trim() || !newName?.trim()) {
    return NextResponse.json(
      { error: "oldName과 newName은 필수입니다" },
      { status: 400 }
    );
  }

  // 세션 존재 확인
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, id),
  });

  if (!session) {
    return NextResponse.json(
      { error: "세션을 찾을 수 없습니다" },
      { status: 404 }
    );
  }

  // 주문 + 참여자 테이블 동시 업데이트
  const [updatedOrders] = await Promise.all([
    db
      .update(orders)
      .set({ personName: newName.trim() })
      .where(and(eq(orders.sessionId, id), eq(orders.personName, oldName.trim())))
      .returning(),
    db
      .update(participants)
      .set({ name: newName.trim() })
      .where(and(eq(participants.sessionId, id), eq(participants.name, oldName.trim()))),
  ]);

  return NextResponse.json({ updated: updatedOrders.length });
}
