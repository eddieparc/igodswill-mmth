import { nanoid } from "nanoid";

// ===== Constants =====
const USER_TOKEN_KEY = "mmth-user-token";
const RECENT_SESSIONS_KEY = "mmth-recent-sessions";
const CREATOR_TOKEN_PREFIX = "mmth-creator-";
const NAME_PREFIX = "mmth-name-";
const MAX_RECENT_SESSIONS = 10;

// ===== Types =====
export interface RecentSession {
  id: string;
  title: string;
  cafeId: string;
  myName: string;
  isCreator: boolean;
  visitedAt: string; // ISO 8601
}

// ===== User Token =====
// 브라우저당 고유 ID. 최초 방문 시 생성, 이후 영구 유지.
// 로그인 없이 "같은 사람" 식별에 사용.

export function getUserToken(): string {
  if (typeof window === "undefined") return "";
  let token = localStorage.getItem(USER_TOKEN_KEY);
  if (!token) {
    token = nanoid(16);
    localStorage.setItem(USER_TOKEN_KEY, token);
  }
  return token;
}

// ===== Recent Sessions =====
// 홈 화면에서 "최근 참여한 주문방" 목록 표시용

export function getRecentSessions(): RecentSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_SESSIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RecentSession[];
  } catch {
    return [];
  }
}

export function addRecentSession(session: Omit<RecentSession, "visitedAt">): void {
  if (typeof window === "undefined") return;
  const sessions = getRecentSessions().filter((s) => s.id !== session.id);
  sessions.unshift({ ...session, visitedAt: new Date().toISOString() });
  if (sessions.length > MAX_RECENT_SESSIONS) sessions.length = MAX_RECENT_SESSIONS;
  localStorage.setItem(RECENT_SESSIONS_KEY, JSON.stringify(sessions));
}

export function removeRecentSession(sessionId: string): void {
  if (typeof window === "undefined") return;
  const sessions = getRecentSessions().filter((s) => s.id !== sessionId);
  localStorage.setItem(RECENT_SESSIONS_KEY, JSON.stringify(sessions));
}

export function updateRecentSessionName(sessionId: string, newName: string): void {
  if (typeof window === "undefined") return;
  const sessions = getRecentSessions();
  const target = sessions.find((s) => s.id === sessionId);
  if (target) {
    target.myName = newName;
    localStorage.setItem(RECENT_SESSIONS_KEY, JSON.stringify(sessions));
  }
}

// ===== Creator Token =====
// 세션 생성자 증명용. 세션 생성 시 서버에서 발급, 클라이언트에 저장.

export function getCreatorToken(sessionId: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(`${CREATOR_TOKEN_PREFIX}${sessionId}`);
}

export function setCreatorToken(sessionId: string, token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${CREATOR_TOKEN_PREFIX}${sessionId}`, token);
}

// ===== Name (기존 호환) =====
// 세션별 내 이름 저장. 기존 mmth-name-{sessionId} 유지.

export function getMyName(sessionId: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(`${NAME_PREFIX}${sessionId}`);
}

export function setMyName(sessionId: string, name: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${NAME_PREFIX}${sessionId}`, name);
}

export function removeMyName(sessionId: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(`${NAME_PREFIX}${sessionId}`);
}
