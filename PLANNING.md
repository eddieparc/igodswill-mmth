# 매머드커피 효령로점 — 교회 단체주문 서비스

## 1. 프로젝트 개요

**서비스명**: 매머드 같이주문 (MMTH - Mammoth Together)

교회 소그룹/셀에서 매머드커피 효령로점 메뉴를 함께 주문할 때,
한 사람이 **세션(주문방)을 생성** → URL을 카톡에 공유 → 누구나 **이름만 쓰고** 메뉴를 담으면
→ 자동으로 **메뉴별 수량 요약 + 인당 금액 + 총액 + 교회지원금/자부담비 정산**까지 계산해주는 웹앱.

### 설계 철학
- **완전 인스턴트**: 로그인 없음. 회원가입 없음. 이름만 치면 끝
- **3초 안에 주문 참여**: URL 클릭 → 이름 입력 → 메뉴 선택 → 끝
- **정산 자동화**: 교회 지원금 반영한 자부담금 자동 계산
- **준실시간 동기화**: 3초 폴링으로 다른 사람 주문 자동 반영 (새로고침 불필요)

---

## 2. 사용자 시나리오

### 시나리오: 주일 예배 후 셀모임 커피타임

```
1. 셀리더 지은: 앱 접속 → "새 주문방 만들기" → 세션 생성
2. 지은: 생성된 URL을 셀 카톡방에 공유
3. 멤버 민수: URL 클릭 → "민수" 입력 → 아메리카노 ICE M 선택 → 담기
4. 멤버 하영: URL 클릭 → "하영" 입력 → 카페라떼 HOT S + 소금빵 선택 → 담기
5. 지은: 본인도 메뉴 담기 → "주문 마감" 클릭 (선택적)
6. 지은: 요약 화면에서 "복사" 클릭 → 매장에 전달
   
   복사 결과 예시:
   ────────────────────────
   📋 매머드커피 효령로점 주문서
   2024.03.07 (일) 셀모임
   
   [메뉴별 수량]
   • 아메리카노 ICE M × 3
   • 카페라떼 HOT S × 2  
   • 초코라떼 ICE M × 1
   • 소금빵 × 2
   
   [개인별 주문]
   • 민수: 아메리카노 ICE M (1,600원)
   • 하영: 카페라떼 HOT S, 소금빵 (4,800원)
   • 지은: 아메리카노 ICE M, 초코라떼 ICE M (5,000원)
   
   총 금액: 11,400원
   교회 지원금: 5,000원
   자부담 총액: 6,400원
   1인당 자부담: 2,134원
   ────────────────────────
```

---

## 3. 기능 명세

### 3.1 세션(주문방) 관리

| 기능 | 설명 |
|------|------|
| 세션 생성 | 이름 + (선택) 제목 입력 → 고유 URL 생성 |
| 세션 참여 | URL 접속 → 이름만 입력하면 참여 완료 |
| 주문 마감 | 누구나 마감/재오픈 가능 (토글) |
| 세션 삭제 | 누구나 삭제 가능. 수동 삭제 전까지 데이터 유지 |

> **인증 없음**: 교회 셀 단위 신뢰 기반. 누구나 모든 동작 가능.

### 3.2 메뉴 주문

| 기능 | 설명 |
|------|------|
| 메뉴 탐색 | 카테고리별 메뉴 목록. 검색 지원 |
| 옵션 선택 | 온도(HOT/ICE), 사이즈(S/M/L), 추가옵션(샷추가, 우유변경 등) |
| 담기 | 메뉴 + 옵션 선택 → 내 주문에 추가 |
| 수정/삭제 | 누구나 수정/삭제 가능 (마감 전) |
| 수량 | 같은 메뉴 여러 잔 가능 |

### 3.3 실시간 주문 현황

| 기능 | 설명 |
|------|------|
| 준실시간 동기화 | SWR 3초 폴링. 다른 사람이 담으면 자동 반영 |
| 메뉴별 수량 요약 | 아메리카노 ICE M × 3 형태 |
| 개인별 주문 목록 | 누가 뭘 시켰는지 전체 목록 |
| 총 금액 | 전체 주문 합계 |
| 인당 금액 | 각 사람별 주문 금액 |

### 3.4 정산

| 기능 | 설명 |
|------|------|
| 교회 지원금 입력 | 지원금 금액 입력 (기본값 0원) |
| 자부담 계산 | (총액 - 지원금) / 인원수 = 1인당 자부담 |
| 개인별 자부담 | 균등분할 or 각자 주문금액 비례 분할 선택 |

### 3.5 주문서 내보내기

| 기능 | 설명 |
|------|------|
| 클립보드 복사 | 메뉴별 요약 + 개인별 목록 + 정산 정보를 텍스트로 복사 |
| 매장용 복사 | 메뉴별 수량만 간결하게 복사 (매장 전달용) |

---

## 4. 화면 구성

```
[홈] → [세션생성] → [주문방 메인]
                         ├── 메뉴탭: 카테고리별 메뉴 선택
                         ├── 주문현황탭: 전체 주문 + 요약
                         └── 정산탭: 금액 계산 + 복사
```

### 4.1 홈 화면
- 서비스 소개 (한 줄)
- **"새 주문방 만들기"** 버튼 (크고 명확하게)
- 기존 세션 참여는 URL 직접 접속

### 4.2 세션 생성 화면
- 내 이름 (필수)
- 주문방 제목 (선택, 기본값: "매머드커피 주문 3/7")
- 생성 → 주문방으로 이동 + URL 복사 안내

### 4.3 세션 참여 (URL 접속 시)
- 닉네임 입력 모달 → 입력 후 바로 주문방 진입

### 4.4 주문방 메인 (탭 구조)

**[메뉴] 탭**
- 상단: 카테고리 가로 스크롤 (커피 | 콜드브루 | 논커피 | 티·에이드 | 프라페 | 푸드)
- 검색바
- 메뉴 카드 목록 (이름 + 가격 범위)
- 메뉴 클릭 → 바텀시트: 옵션 선택 (온도, 사이즈, 추가옵션) → 담기

**[주문현황] 탭**
- 상단: 참여인원 수, 총 금액 뱃지
- 메뉴별 수량 요약 섹션
- 구분선
- 개인별 주문 목록 (아코디언, 본인 것은 수정/삭제 가능)

**[정산] 탭**
- 총 주문금액 (자동)
- 교회 지원금 입력 필드
- 자부담 총액 (자동계산)
- 정산방식 토글: 균등분할 / 주문비례
- 1인당 자부담 금액
- **"매장용 복사"** 버튼
- **"전체 주문서 복사"** 버튼

### 4.5 하단 플로팅 바
- 내 주문: 2개 · 4,500원 (항상 보이는 요약)
- 마감 버튼

---

## 5. 기술 스택

### 선정 기준
1. Vercel 서버리스 배포 최적화
2. **전부 무료** (교회 규모 10~30명에 과분할 정도)
3. 설정 최소화, 의존성 최소화, 빠른 개발
4. 토이 프로젝트 적합 — 오버엔지니어링 금지

### 최종 스택

| 영역 | 기술 | 선정 이유 |
|------|------|-----------|
| **프레임워크** | Next.js 15 (App Router) | Vercel 네이티브, 서버리스 API Routes |
| **언어** | TypeScript | 타입 안전성 |
| **스타일링** | Tailwind CSS v4 + shadcn/ui | 빠른 UI 개발, 모바일 최적화 |
| **DB** | Neon (서버리스 PostgreSQL) | 무료: 0.5GB, 자동 스케일투제로, Vercel 통합 |
| **ORM** | Drizzle ORM | 경량 타입세이프 ORM, SQL 친화적 |
| **데이터 페칭** | SWR | 3초 폴링으로 준실시간 + 캐시 + 낙관적 업데이트 |
| **배포** | Vercel | 서버리스, 자동 배포, 프리뷰 |
| **ID 생성** | nanoid | 세션 URL용 짧은 고유 ID |

### Neon + SWR 선정 이유

| 대안 | 장점 | 탈락 사유 |
|------|------|-----------|
| Supabase | DB+실시간+인증 올인원 | 토이앱에 과도한 구조. 인증 불필요. SDK 무거움 |
| Vercel KV | 설정 간단 | 무료 티어 일 요청 3만건 제한, 관계형 쿼리 불가 |
| PartyKit | 진짜 실시간 | Cloudflare 별도 배포, 추가 복잡도 |
| Convex | 실시간 + ORM | 별도 플랫폼 의존, 러닝커브 |

**Neon = 무료 서버리스 PostgreSQL. 3초 SWR 폴링이면 교회 단체주문에 충분. 심플 이즈 베스트.**

---

## 6. 데이터 모델

### sessions 테이블
```sql
CREATE TABLE sessions (
  id          TEXT PRIMARY KEY,        -- nanoid (URL용, e.g. "abc123xy")
  title       TEXT NOT NULL,           -- "매머드커피 주문 3/7"
  creator_name TEXT NOT NULL,          -- 생성자 이름
  subsidy     INTEGER DEFAULT 0,      -- 교회 지원금 (원)
  split_mode  TEXT DEFAULT 'equal',   -- 'equal' | 'proportional'
  is_closed   BOOLEAN DEFAULT FALSE,  -- 주문 마감 여부
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### orders 테이블
```sql
CREATE TABLE orders (
  id              SERIAL PRIMARY KEY,
  session_id      TEXT REFERENCES sessions(id) ON DELETE CASCADE,
  person_name     TEXT NOT NULL,        -- 주문자 이름 (로그인 없으므로 이름으로 식별)
  menu_item_id    TEXT NOT NULL,        -- 메뉴 JSON의 id
  menu_name       TEXT NOT NULL,        -- 표시용 이름
  temperature     TEXT,                 -- 'HOT' | 'ICE' | null (푸드)
  size            TEXT,                 -- 'S' | 'M' | 'L' | null (푸드)
  options         JSONB DEFAULT '[]',   -- [{type: "shot", label: "샷추가", price: 500}]
  quantity        INTEGER DEFAULT 1,
  unit_price      INTEGER NOT NULL,     -- 옵션 포함 단가
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

> **participants 테이블 제거**: 로그인 없이 이름만 쓰므로 orders.person_name으로 충분.
> 참여자 목록 = `SELECT DISTINCT person_name FROM orders WHERE session_id = ?`

### 실시간 동기화 방식
```
SWR: useSWR(`/api/sessions/${id}/orders`, fetcher, { refreshInterval: 3000 })
→ 3초마다 자동 갱신. 본인 추가 시 mutate()로 즉시 반영 (낙관적 업데이트)
```

---

## 7. API 설계 (Next.js Route Handlers)

```
POST   /api/sessions              — 세션 생성
GET    /api/sessions/[id]         — 세션 정보 + 전체 주문 조회
PATCH  /api/sessions/[id]         — 세션 수정 (마감, 지원금, 정산방식)
DELETE /api/sessions/[id]         — 세션 삭제 (CASCADE로 주문도 삭제)

POST   /api/sessions/[id]/orders  — 주문 추가
PATCH  /api/orders/[id]           — 주문 수정
DELETE /api/orders/[id]           — 주문 삭제
```

- 실시간: SWR `refreshInterval: 3000`으로 클라이언트 폴링
- 낙관적 업데이트: 주문 추가/삭제 시 `mutate()`로 UI 즉시 반영

---

## 8. 프로젝트 구조

```
igodswill-mmth/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 -- 루트 레이아웃 + SWR Provider
│   │   ├── page.tsx                   -- 홈 (세션 생성)
│   │   ├── [sessionId]/
│   │   │   └── page.tsx               -- 주문방 메인 (이름입력 → 메뉴 → 주문현황 → 정산)
│   │   ├── globals.css
│   │   └── api/
│   │       ├── sessions/
│   │       │   ├── route.ts           -- POST: 세션 생성
│   │       │   └── [id]/
│   │       │       ├── route.ts       -- GET/PATCH/DELETE: 세션 조회/수정/삭제
│   │       │       └── orders/
│   │       │           └── route.ts   -- POST: 주문 추가
│   │       └── orders/
│   │           └── [id]/
│   │               └── route.ts       -- PATCH/DELETE: 주문 수정/삭제
│   ├── components/
│   │   ├── ui/                        -- shadcn/ui 컴포넌트
│   │   ├── menu/
│   │   │   ├── CategoryTabs.tsx       -- 카테고리 탭
│   │   │   ├── MenuCard.tsx           -- 메뉴 카드
│   │   │   ├── MenuSearch.tsx         -- 검색바
│   │   │   └── OptionSheet.tsx        -- 옵션 선택 바텀시트
│   │   ├── order/
│   │   │   ├── OrderSummary.tsx       -- 메뉴별 수량 요약
│   │   │   ├── OrderByPerson.tsx      -- 개인별 주문 목록
│   │   │   ├── MyOrderBar.tsx         -- 하단 플로팅 바
│   │   │   └── OrderItem.tsx          -- 주문 아이템 (수정/삭제)
│   │   ├── settlement/
│   │   │   ├── SettlementPanel.tsx    -- 정산 패널
│   │   │   └── CopyButton.tsx         -- 클립보드 복사
│   │   └── session/
│   │       ├── CreateSession.tsx      -- 세션 생성 폼
│   │       ├── JoinModal.tsx          -- 이름 입력 모달
│   │       └── SessionHeader.tsx      -- 세션 정보 헤더
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts              -- Neon + Drizzle 클라이언트
│   │   │   └── schema.ts             -- Drizzle 스키마 정의
│   │   ├── menu-data.ts              -- 매머드커피 메뉴 JSON
│   │   ├── copy-utils.ts             -- 주문서 텍스트 포맷 + 복사
│   │   └── utils.ts                  -- 공통 유틸 (cn 등)
│   ├── hooks/
│   │   ├── useSession.ts             -- 세션 SWR + mutations
│   │   └── useOrders.ts              -- 주문 SWR + mutations
│   └── types/
│       └── index.ts                  -- 메뉴/세션/주문 타입 정의
├── drizzle/
│   └── 0000_init.sql                 -- 마이그레이션 SQL
├── drizzle.config.ts
├── .env.local                         -- DATABASE_URL
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── PLANNING.md
```

---

## 9. 메뉴 데이터 요약

매머드커피 체인 공통 메뉴 기반. 총 **6개 카테고리, 약 120+ 메뉴**.

| 카테고리 | 대표 메뉴 | 가격대 |
|----------|-----------|--------|
| 커피 | 아메리카노, 카페라떼, 바닐라라떼, 카페모카 | 1,200 ~ 4,900원 |
| 콜드브루 | 콜드브루, 돌체콜드브루라떼, 달고나콜드브루 | 2,200 ~ 6,000원 |
| 논커피 | 초코라떼, 그린티라떼, 딸기라떼, 밀크티 | 2,600 ~ 5,600원 |
| 티·에이드 | 복숭아아이스티, 자몽에이드, 레몬밤민트티 | 3,000 ~ 4,500원 |
| 프라페·블렌디드 | 자바칩프라페, 딸기밀크쉐이크, 망고스무디 | 3,900 ~ 4,500원 |
| 푸드 | 소금빵, 에그타르트, 크로플, 샌드위치 | 별도 |

### 사이즈 (음료)
- **S**: HOT 12oz / ICE 14oz
- **M**: HOT 16oz / ICE 20oz  
- **L**: HOT 22oz / ICE 32oz

### 추가옵션
- 샷 추가 +500원 / 디카페인 샷 +600원 / 휘핑 +400원
- 디카페인 변경 +700원
- 우유변경: 저지방/두유 +400원, 아몬드브리즈 +500원, 오트사이드 +800원

---

## 10. 비기능 요구사항

| 항목 | 요구사항 |
|------|----------|
| 모바일 최적화 | 카톡에서 열리므로 모바일 퍼스트 필수 |
| 로딩 속도 | 첫 로딩 2초 이내 (LCP) |
| 오프라인 | 미지원 (온라인 필수) |
| 브라우저 | Chrome, Safari, Samsung Internet (카톡 인앱브라우저) |
| 동시 접속 | 30명 이상 안정적 동작 |
| 데이터 보존 | 생성자 수동 삭제 전까지 영구 보존 |
| SEO | 불필요 (공유 URL 직접 접속) |
| 접근성 | 기본 수준 (색상 대비, 터치 타겟 48px) |

---

## 11. 구현 우선순위

### Phase 1: MVP (핵심 플로우)
1. 프로젝트 스캐폴딩 + Neon DB 연동
2. 메뉴 데이터 JSON 구축
3. 세션 생성 → URL 공유
4. 세션 참여 (이름 입력)
5. 메뉴 탐색 + 옵션 선택 + 담기
6. SWR 폴링 주문 현황
7. 메뉴별 수량 요약 + 개인별 목록
8. 총 금액 / 인당 금액

### Phase 2: 정산 + 마감
9. 주문 마감/재오픈
10. 교회 지원금 입력
11. 균등분할 / 주문비례 정산
12. 주문서 클립보드 복사 (매장용 + 전체용)

### Phase 3: 편의기능
13. 메뉴 검색
14. 주문 수정/삭제
15. 세션 삭제
16. UI 폴리싱 + 애니메이션

---

## 12. 환경 변수

```env
# .env.local
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

Neon 대시보드 > Connection Details에서 확인.

---

## 13. 개발 시작 명령어

```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# 2. 의존성 설치
npm install @neondatabase/serverless drizzle-orm nanoid swr
npm install -D drizzle-kit

# 3. shadcn/ui 초기화
npx shadcn@latest init

# 4. 필요한 shadcn 컴포넌트
npx shadcn@latest add button input dialog sheet tabs badge card separator

# 5. DB 마이그레이션
npx drizzle-kit push

# 6. 개발 서버
npm run dev
```
