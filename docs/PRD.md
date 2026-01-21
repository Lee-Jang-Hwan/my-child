# PRD: 아이 건강 관리 서비스

## 📋 프로젝트 개요

5살 아이와 곧 태어날 둘째의 건강을 관리하는 모바일 전용 웹 애플리케이션입니다.

### 핵심 요구사항
- **모바일 전용**: 최대 480px 고정 레이아웃 (반응형 X)
- **주요 기능**: 사진 + 짧은 코멘트 기록
- **타임라인**: 아이별로 분리된 타임라인
- **건강 기록**: 신체 정보, 병원 방문, 예방접종, 일상 메모
- **가족 공유**: 소유자/멤버 권한 구분하여 가족 구성원 초대
- **네비게이션**: 하단 탭 네비게이션
- **인증/DB**: Clerk + Supabase (이미 구축됨)

---

## 🗄️ 데이터베이스 설계

### 테이블 구조

```
families (가족)
├── id (UUID, PK)
├── name (가족 이름)
├── owner_clerk_id (소유자)
├── created_at, updated_at

family_members (가족 구성원)
├── id (UUID, PK)
├── family_id (FK → families)
├── clerk_id (FK → users)
├── role (owner/member)
├── joined_at
└── invited_by

children (아이 프로필)
├── id (UUID, PK)
├── family_id (FK → families)
├── name, birth_date, gender
├── profile_image_path
├── notes
├── created_by
└── created_at, updated_at

timeline_posts (타임라인 게시물)
├── id (UUID, PK)
├── child_id (FK → children)
├── author_clerk_id
├── content (텍스트)
├── post_type (photo/measurement/hospital/vaccination/memo/milestone)
├── posted_at
└── created_at, updated_at

post_attachments (첨부 사진)
├── id (UUID, PK)
├── post_id (FK → timeline_posts)
├── storage_path
├── file_name, file_size, mime_type
├── display_order
└── created_at

health_records (건강 기록)
├── id (UUID, PK)
├── post_id (FK → timeline_posts)
├── record_type (measurement/hospital_visit/vaccination/medication)
├── data (JSONB: 유연한 구조)
├── recorded_at
└── created_at, updated_at
```

### RLS 정책
- **가족 기반 접근 제어**: `auth.jwt()->>'sub'` (Clerk user ID)로 family_members 확인
- **소유자 권한**: 가족 삭제, 아이 삭제, 멤버 관리
- **멤버 권한**: 아이 추가/수정, 게시물 작성/조회
- **작성자 권한**: 본인 게시물만 수정/삭제

### Storage 구조
```
uploads/
└── families/{family_id}/
    └── children/{child_id}/
        ├── profile/{filename}
        └── posts/{post_id}/{filename}
```

---

## 📁 파일 구조

### 새로 생성할 주요 파일

**마이그레이션 (4개)**
- `supabase/migrations/20260121000000_create_families_and_children.sql`
- `supabase/migrations/20260121000001_create_timeline_posts.sql`
- `supabase/migrations/20260121000002_create_health_records.sql`
- `supabase/migrations/20260121000003_update_storage_policies.sql`

**타입 정의 (5개)**
- `types/database.ts` - Supabase 자동 생성 타입
- `types/family.ts` - Family, FamilyMember 타입
- `types/child.ts` - Child 타입
- `types/timeline.ts` - TimelinePost, PostAttachment 타입
- `types/health.ts` - HealthRecord JSONB 구조 타입

**Server Actions (5개)**
- `actions/families.ts` - 가족 CRUD, 멤버 관리
- `actions/children.ts` - 아이 CRUD
- `actions/timeline.ts` - 게시물 CRUD, 페이지네이션
- `actions/health-records.ts` - 건강 기록 CRUD
- `actions/storage.ts` - 파일 업로드/삭제 헬퍼

**Hooks (5개)**
- `hooks/use-current-family.ts` - 현재 사용자의 가족 조회
- `hooks/use-children.ts` - 아이 목록 조회
- `hooks/use-timeline.ts` - 타임라인 조회 (무한 스크롤)
- `hooks/use-upload.ts` - 파일 업로드 (진행률 표시)
- `hooks/use-mobile-detect.ts` - 모바일 뷰포트 감지

**레이아웃 & 네비게이션 (3개)**
- `app/(mobile)/layout.tsx` - 모바일 전용 레이아웃 (하단 네비)
- `components/mobile/bottom-nav.tsx` - 하단 탭 네비게이션
- `components/mobile/mobile-header.tsx` - 모바일 헤더
- `components/mobile/fab-button.tsx` - 플로팅 액션 버튼

**페이지 라우트 (11개)**
- `app/(mobile)/dashboard/page.tsx` - 대시보드 (홈)
- `app/(mobile)/children/page.tsx` - 아이 목록
- `app/(mobile)/children/new/page.tsx` - 아이 추가
- `app/(mobile)/children/[childId]/page.tsx` - 아이 타임라인
- `app/(mobile)/children/[childId]/edit/page.tsx` - 아이 수정
- `app/(mobile)/children/[childId]/health/page.tsx` - 건강 기록
- `app/(mobile)/posts/new/page.tsx` - 게시물 작성
- `app/(mobile)/posts/[postId]/page.tsx` - 게시물 상세
- `app/(mobile)/posts/[postId]/edit/page.tsx` - 게시물 수정
- `app/(mobile)/family/page.tsx` - 가족 관리
- `app/(mobile)/settings/page.tsx` - 설정

**컴포넌트 (17개)**
- Children: child-card, child-form, child-selector, age-display
- Timeline: timeline-post, timeline-list, post-form, photo-upload, post-type-selector
- Health: measurement-form, hospital-visit-form, vaccination-form, health-chart, health-summary
- Family: family-member-list, invite-member-form, role-badge

**shadcn/ui 추가 설치 (6개)**
- avatar, card, select, tabs, badge, calendar

---

## 🚀 구현 단계

### Phase 1: 기반 구축 (1-2일)
1. ✅ 마이그레이션 4개 생성 및 적용
2. ✅ TypeScript 타입 생성 (`pnpm supabase gen types typescript`)
3. ✅ 타입 정의 파일 작성 (types/*.ts)
4. ✅ Zod 검증 스키마 작성 (lib/validations.ts)
5. ✅ 가족 초기화 시스템:
   - actions/families.ts (createFamily, getFamilyByOwner)
   - app/api/families/init/route.ts (첫 로그인 시 자동 생성)
   - hooks/use-current-family.ts
6. ✅ SyncUserProvider 업데이트 (가족 자동 생성)
7. ✅ 모바일 레이아웃 구조:
   - app/(mobile)/layout.tsx
   - components/mobile/bottom-nav.tsx (Home, Children, Add, Settings 탭)
   - components/mobile/mobile-header.tsx
8. ✅ shadcn 컴포넌트 6개 설치
9. ✅ 기본 대시보드 생성
10. ✅ globals.css 업데이트 (모바일 전용 스타일)

**테스트**: 마이그레이션 적용 확인, 가족 자동 생성, RLS 정책 검증, 모바일 레이아웃 렌더링

---

### Phase 2: 아이 관리 (1-2일)
1. ✅ actions/children.ts 작성 (CRUD 함수)
2. ✅ hooks/use-children.ts 작성
3. ✅ 아이 컴포넌트 4개 작성
4. ✅ 아이 관련 페이지 4개 작성
5. ✅ 프로필 이미지 업로드:
   - actions/storage.ts (업로드/삭제 헬퍼)
   - hooks/use-upload.ts (진행률 추적)
   - child-form에 이미지 업로드 통합

**테스트**: 아이 추가/수정/삭제, 가족 구성원만 접근 가능, 프로필 이미지 업로드

---

### Phase 3: 타임라인 & 사진 게시물 (2-3일)
1. ✅ actions/timeline.ts 작성 (CRUD, 페이지네이션)
2. ✅ hooks/use-timeline.ts 작성 (무한 스크롤)
3. ✅ 타임라인 컴포넌트 5개 작성
4. ✅ 게시물 관련 페이지 3개 작성
5. ✅ children/[childId]/page.tsx 업데이트 (타임라인 표시)
6. ✅ FAB 버튼 추가 (빠른 게시물 작성)
7. ✅ 다중 사진 업로드 구현 (최대 10장)

**테스트**: 사진 게시물 작성, 타임라인 조회, 페이지네이션, RLS 검증, 이미지 최적화

---

### Phase 4: 건강 기록 (1-2일)
1. ✅ actions/health-records.ts 작성
2. ✅ 건강 기록 컴포넌트 5개 작성
3. ✅ children/[childId]/health/page.tsx 작성
4. ✅ post-form에 건강 기록 타입 통합
5. ✅ JSONB 검증 구현

**테스트**: 신체 측정, 병원 방문, 예방접종 기록 작성 및 조회, 성장 차트 렌더링

---

### Phase 5: 가족 초대 (1일)
1. ✅ 초대 테이블 마이그레이션 (family_invitations)
2. ✅ actions/families.ts에 멤버 관리 함수 추가
3. ✅ 가족 컴포넌트 3개 작성
4. ✅ 가족 관련 페이지 2개 작성
5. ✅ 역할 기반 UI (소유자만 삭제 버튼 표시)

**테스트**: 멤버 초대, 역할 권한 검증, RLS 정책 확인

---

### Phase 6: 마무리 (1-2일)
1. ✅ 로딩 상태 및 스켈레톤
2. ✅ Optimistic UI 업데이트
3. ✅ 빈 상태 컴포넌트
4. ✅ 온보딩 플로우
5. ✅ 테스트 및 버그 수정

---

## 🔑 핵심 기술 결정

### 1. Storage 경로 전략
- **경로**: `families/{family_id}/children/{child_id}/posts/{post_id}/{filename}`
- **이유**: 가족 기반 접근 제어, 데이터 모델과 일치, 게시물 삭제 시 파일 정리 용이

### 2. RLS 정책 접근 방식
- **방식**: `auth.jwt()->>'sub'`로 Clerk user ID 확인 → family_members 조인
- **이유**: Clerk 네이티브 통합 (JWT 템플릿 불필요), 데이터베이스 수준 보안

### 3. 모바일 뷰포트 고정
- **설정**: max-width 480px, 데스크톱에서 중앙 정렬
- **이유**: 개발 단순화, 일관된 테스트, 모바일 우선 사고 유도

### 4. 이미지 최적화
- **방식**: 클라이언트 사이드 리사이징 (업로드 전) + lazy loading
- **이유**: 대역폭 절약, 빠른 페이지 로드, Supabase 6MB 제한 준수

### 5. Server Actions 우선
- **방식**: 모든 CRUD를 Server Actions로 구현 (API Routes 최소화)
- **이유**: Next.js 15 권장, 타입 안전성, revalidatePath() 자동 갱신

### 6. 타임라인 페이지네이션
- **방식**: Cursor-based pagination (posted_at 기준)
- **이유**: 중복/누락 방지, 인덱스 효율적, 무한 스크롤 UX

### 7. 건강 기록 JSONB
- **방식**: 단일 data 컬럼에 JSONB 저장
- **이유**: 유연한 스키마, 레코드 타입별 다른 필드, PostgreSQL JSONB 성능

### 8. 가족 자동 생성
- **방식**: SyncUserProvider에서 첫 로그인 시 자동 생성
- **이유**: 심리스 UX, 모든 사용자는 정확히 하나의 가족 소유

---

## ⚠️ 주의사항

1. **기존 사용자 마이그레이션**: 첫 로그인 시 가족 없으면 /onboarding 리다이렉트
2. **Storage 용량 관리**: 게시물당 최대 10장, 리사이징 후 각 2MB 제한
3. **대용량 타임라인 성능**: cursor 페이지네이션, 인덱스, lazy loading
4. **동시 수정 충돌**: updated_at으로 낙관적 동시성 제어, 마지막 쓰기 승리
5. **초대 보안**: 단기 토큰 (7일), family_invitations 테이블
6. **이미지 업로드 안정성**: 진행률 표시, 3회 재시도, 취소 기능
7. **타임존 처리**: UTC 저장, 표시 시 로컬 변환, toLocaleString('ko-KR')
8. **소프트 삭제**: children, timeline_posts에 deleted_at 추가 고려 (Phase 6)
9. **모바일 브라우저 호환성**: iOS Safari 15+, Chrome Mobile 90+ 테스트
10. **한국어 로컬라이제이션**: 모든 UI 텍스트 한국어, Clerk koKR 사용

---

## 📦 구현할 파일 목록

### 즉시 구현 필요 (Phase 1)
1. `supabase/migrations/20260121000000_create_families_and_children.sql`
2. `supabase/migrations/20260121000001_create_timeline_posts.sql`
3. `supabase/migrations/20260121000002_create_health_records.sql`
4. `supabase/migrations/20260121000003_update_storage_policies.sql`
5. `types/database.ts` (Supabase 자동 생성)
6. `types/family.ts`
7. `types/child.ts`
8. `types/timeline.ts`
9. `types/health.ts`
10. `lib/validations.ts`
11. `actions/families.ts`
12. `app/api/families/init/route.ts`
13. `hooks/use-current-family.ts`
14. `app/(mobile)/layout.tsx`
15. `components/mobile/bottom-nav.tsx`
16. `components/mobile/mobile-header.tsx`
17. `app/(mobile)/dashboard/page.tsx`
18. `app/globals.css` (업데이트)

### Phase 2 (아이 관리)
19. `actions/children.ts`
20. `actions/storage.ts`
21. `hooks/use-children.ts`
22. `hooks/use-upload.ts`
23. `components/children/child-card.tsx`
24. `components/children/child-form.tsx`
25. `components/children/child-selector.tsx`
26. `components/children/age-display.tsx`
27. `app/(mobile)/children/page.tsx`
28. `app/(mobile)/children/new/page.tsx`
29. `app/(mobile)/children/[childId]/page.tsx`
30. `app/(mobile)/children/[childId]/edit/page.tsx`

### Phase 3 (타임라인)
31. `actions/timeline.ts`
32. `hooks/use-timeline.ts`
33. `components/timeline/timeline-post.tsx`
34. `components/timeline/timeline-list.tsx`
35. `components/timeline/post-form.tsx`
36. `components/timeline/photo-upload.tsx`
37. `components/timeline/post-type-selector.tsx`
38. `components/mobile/fab-button.tsx`
39. `app/(mobile)/posts/new/page.tsx`
40. `app/(mobile)/posts/[postId]/page.tsx`
41. `app/(mobile)/posts/[postId]/edit/page.tsx`

### Phase 4 (건강 기록)
42. `actions/health-records.ts`
43. `components/health/measurement-form.tsx`
44. `components/health/hospital-visit-form.tsx`
45. `components/health/vaccination-form.tsx`
46. `components/health/health-chart.tsx`
47. `components/health/health-summary.tsx`
48. `app/(mobile)/children/[childId]/health/page.tsx`

### Phase 5 (가족 초대)
49. `supabase/migrations/20260121000004_create_family_invitations.sql`
50. `components/family/family-member-list.tsx`
51. `components/family/invite-member-form.tsx`
52. `components/family/role-badge.tsx`
53. `app/(mobile)/family/page.tsx`
54. `app/(mobile)/settings/page.tsx`

---

## ✅ 검증 방법

### 데이터베이스
```bash
# 로컬 Supabase에 마이그레이션 적용
pnpm supabase migration up

# 타입 생성
pnpm supabase gen types typescript --local > types/database.ts

# RLS 정책 테스트
# Supabase Studio에서 다른 사용자로 로그인하여 접근 시도
```

### 모바일 레이아웃
- Chrome DevTools → 모바일 시뮬레이션 (375px, 414px, 480px)
- iOS Safari 15+ 실제 기기 테스트
- 하단 네비게이션이 safe area 고려하는지 확인

### 성능
- Lighthouse 모바일 점수 (Performance > 80)
- 타임라인 20개 게시물 로드 < 1초
- 이미지 업로드 (4G 환경) < 5초

### 보안
- 다른 가족의 데이터 접근 시도 (401/403 확인)
- Storage 파일 직접 URL 접근 (인증 토큰 없이)
- SQL injection 취약점 검사

---

## 🎯 성공 기준

1. ✅ 회원가입 후 2분 이내에 첫 아이 추가 완료
2. ✅ 사진 게시물 1분 이내에 작성 완료
3. ✅ 페이지 전환 300ms 이내
4. ✅ 폼 실시간 검증 및 에러 메시지 표시
5. ✅ 모든 RLS 정책 통과 (무단 접근 차단)
6. ✅ 프로덕션 빌드 콘솔 에러 0개

---

## 📝 참고사항

- **Supabase 프로젝트**: 로컬 개발 후 프로덕션 마이그레이션 적용
- **Clerk 설정**: Korean localization 이미 적용됨
- **Next.js 15 패턴**: Async Request APIs 사용 (cookies, headers, params 모두 await)
- **Server Components 우선**: 'use client'는 필요한 경우에만
- **shadcn/ui 설치 전 확인**: components/ui/ 디렉토리 체크
- **타입 안전성**: 모든 코드에 타입 정의 필수
