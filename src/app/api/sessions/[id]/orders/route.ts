import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, sessions } from "@/lib/db/schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const body = await request.json();

  // 세션 존재 + 마감 여부 확인
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, sessionId),
  });

  if (!session) {
    return NextResponse.json({ error: "세션을 찾을 수 없습니다" }, { status: 404 });
  }

  if (session.isClosed) {
    return NextResponse.json({ error: "주문이 마감되었습니다" }, { status: 400 });
  }

  const { personName, menuItemId, menuName, temperature, size, options, quantity, unitPrice } = body;

  if (!personName || !menuItemId || !menuName || !unitPrice) {
    return NextResponse.json(
      { error: "필수 필드가 누락되었습니다" },
      { status: 400 }
    );
  }

  const [order] = await db
    .insert(orders)
    .values({
      sessionId,
      personName,
      menuItemId,
      menuName,
      temperature: temperature || null,
      size: size || null,
      options: options || [],
      quantity: quantity || 1,
      unitPrice,
    })
    .returning();

  return NextResponse.json(order, { status: 201 });
}
