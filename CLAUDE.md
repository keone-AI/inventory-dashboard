# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트 개요

의류 재고 대시보드 (학습 프로젝트). Next.js 16 App Router + React 19 + Supabase + Tailwind v4. 카테고리/상품을 Supabase에 두고, 등록·삭제는 Server Actions로 처리.

스택 핵심:
- **Next.js 16 + React 19** — App Router 전제. `cookies()`는 async, `params`도 async (Next 15+에서 변경).
- **`@supabase/ssr`** — SSR/Server Component에서 쿠키 기반 세션을 다루기 위한 헬퍼. `@supabase/supabase-js`만 쓰는 클라이언트-only 패턴과 다름.
- **Tailwind v4** — `@tailwindcss/postcss` 기반. `globals.css` 한 줄(`@import "tailwindcss";`)로 들어옴. `tailwind.config.*` 파일 없음 — v3 시절과 다른 점.

## 자주 쓰는 명령

```powershell
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
npm run lint    # ESLint (eslint-config-next)
```

## 환경 변수

`.env.local` 에 두 개:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

코드에서 `!`로 단언하는 위치들(`utils/supabase/*.ts`)이 있어서 둘 다 없으면 런타임에 터짐. 커밋 금지(`.gitignore`로 빠져있음).

## 아키텍처

### Supabase 클라이언트는 컨텍스트별로 3개

`utils/supabase/`에 `client.ts` / `server.ts` / `middleware.ts` — 같은 `createClient` 이름이지만 셋 다 다른 함수. 임포트 경로로 구분:

- `@/utils/supabase/server` — Server Component / Server Action용. `cookies()` (next/headers)에서 받은 cookie store를 인자로 받아 `createServerClient`로 감쌈. **현재 모든 데이터 접근은 이걸로 통일.**
- `@/utils/supabase/client` — Client Component용. `createBrowserClient`. 지금 코드베이스에서는 아직 안 씀.
- `@/utils/supabase/middleware` — `middleware.ts` (루트에 아직 없음) 에서 세션 리프레시할 때 쓸 용도. 인증 도입 시 사용.

이 3분할은 `@supabase/ssr` 권장 패턴 — 한 군데로 합치지 말 것. 쿠키 컨텍스트가 다름.

### 데이터 흐름

1. `app/page.tsx` (Server Component) — `cookies()` await → `createClient(cookieStore)` → `products`, `categories` 병렬 조회 → 테이블/카테고리/폼 렌더.
2. 새 상품 등록/삭제 → form `action`이 `app/actions.ts`의 Server Action 호출 → `supabase.from(...).insert/delete` → `revalidatePath("/")`로 홈 재검증.
3. 클라이언트 JS는 사실상 없음. 모든 상태는 Supabase + 서버 렌더에 위임.

새 인터랙션을 추가할 때, 먼저 Server Action으로 풀 수 있는지 보고 Client Component는 마지막 수단으로 남길 것 (`"use client"` 파일이 늘어나면 학습 의도와 어긋남).

### 타입

`page.tsx`의 `ProductRow.categories`는 `{ name: string } | null` 단일 객체 — `supabase-js`는 단일 FK join을 `[{ name }]` 배열로 줄 때가 있어서 강제 `as unknown as ProductRow[]`로 캐스팅돼있음. 스키마 바꾸면 이 형태도 같이 점검.

## 자주 막히는 포인트

- `cookies()` 를 await 안 하면 빌드/런타임에 에러 (Next 15+ 변경).
- `'use server'` 가 파일 최상단에 있어야 Server Action으로 인식. 함수 내부에 두면 안 됨.
- Supabase RLS가 꺼져 있어도 ANON 키로 INSERT가 막힐 수 있음 — 정책(`policies`) 확인.
- Tailwind v4는 `tailwind.config.js`가 없어도 동작. v3 자료 보고 config 추가하면 오히려 충돌.

## 학습 컨텍스트

사용자는 코딩 입문에 가까운 학습자. 새 패턴 도입 시 "왜 이게 필요한지"를 한국어로 짧게 짚어주고, 모르는 용어는 한 줄 설명 붙일 것. 부모 폴더 `..\CLAUDE.md` 도 같이 참고.
