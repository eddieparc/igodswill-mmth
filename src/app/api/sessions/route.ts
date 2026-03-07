import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { count } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, participants } from "@/lib/db/schema";

export async function GET() {
  const [result] = await db.select({ count: count() }).from(sessions);
  return NextResponse.json({ count: result.count });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { title, creatorName, cafeId, userToken } = body;

  if (!title || !creatorName || !cafeId) {
    return NextResponse.json(
      { error: "title, creatorName, cafeId는 필수입니다" },
      { status: 400 }
    );
  }

  const id = nanoid(8);
  const creatorToken = nanoid(16);

  const [session] = await db
    .insert(sessions)
    .values({ id, title, creatorName, cafeId, creatorToken })
    .returning();

  // 생성자를 자동으로 참여자에 추가
  await db.insert(participants).values({ sessionId: id, name: creatorName, userToken: userToken || null });

  // creatorToken을 응답에 포함 (클라이언트가 localStorage에 저장)
  return NextResponse.json({ ...session, creatorToken }, { status: 201 });
}
