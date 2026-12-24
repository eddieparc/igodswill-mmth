import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // 주문 번호는 순서대로라 추측할 수 있다. 모임 링크를 아는 사람만 고칠 수 있게 한다.
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "sessionId는 필수입니다" }, { status: 400 });
  const body = await request.json();

  const updateData: Record<string, unknown> = {};
  if (body.quantity !== undefined) updateData.quantity = body.quantity;
  if (body.temperature !== undefined) updateData.temperature = body.temperature;
  if (body.size !== undefined) updateData.size = body.size;
  if (body.options !== undefined) updateData.options = body.options;
  if (body.unitPrice !== undefined) updateData.unitPrice = body.unitPrice;

  const [updated] = await db
    .update(orders)
    .set(updateData)
    .where(and(eq(orders.id, Number(id)), eq(orders.sessionId, sessionId)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "주문을 찾을 수 없습니다" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // 주문 번호는 순서대로라 추측할 수 있다. 모임 링크를 아는 사람만 고칠 수 있게 한다.
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "sessionId는 필수입니다" }, { status: 400 });

  const [deleted] = await db
    .delete(orders)
    .where(and(eq(orders.id, Number(id)), eq(orders.sessionId, sessionId)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "주문을 찾을 수 없습니다" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
