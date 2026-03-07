import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";

export async function POST(request: Request) {
  const body = await request.json();
  const { title, creatorName, cafeId } = body;

  if (!title || !creatorName || !cafeId) {
    return NextResponse.json(
      { error: "title, creatorName, cafeId는 필수입니다" },
      { status: 400 }
    );
  }

  const id = nanoid(8);

  const [session] = await db
    .insert(sessions)
    .values({ id, title, creatorName, cafeId })
    .returning();

  return NextResponse.json(session, { status: 201 });
}
