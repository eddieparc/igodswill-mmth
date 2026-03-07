import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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
    .where(eq(orders.id, Number(id)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "주문을 찾을 수 없습니다" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [deleted] = await db
    .delete(orders)
    .where(eq(orders.id, Number(id)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "주문을 찾을 수 없습니다" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
