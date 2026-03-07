import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { getCafe } from "@/lib/cafes/registry";

interface Props {
  params: Promise<{ sessionId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sessionId } = await params;

  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, sessionId),
  });

  if (!session) {
    return {
      title: "주문방을 찾을 수 없습니다",
    };
  }

  const cafe = getCafe(session.cafeId);

  const title = session.title;
  const description = `${cafe?.emoji ?? "\u2615"} ${cafe?.displayName ?? "\uce74\ud398"} \u2014 \uc624\ub354\uc624\ub354\ub85c \uac19\uc774 \uc8fc\ubb38\ud574\ubcf4\uc138\uc694!`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "오더오더",
      title,
      description,
      locale: "ko_KR",
    },
  };
}

export default function SessionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
