# Marcob. 프로젝트 진행 현황 & 요구사항

> 작성 기준: 2026-06-08  
> Marcob. 주얼리 DTC — React(Vite) + Spring Boot + Supabase 모노레포

---

## 1. 프로젝트 개요


| 항목         | 내용                                   |
| ---------- | ------------------------------------ |
| **목표**     | 조용한 럭셔리 주얼리 브랜드 스토어프론트 + 운영 어드민      |
| **프론트**    | React 18, Vite 6, 해시 라우팅 SPA         |
| **백엔드**    | Spring Boot 3.5, Java 17, JPA        |
| **인프라**    | Supabase (Postgres, Auth, Storage)   |
| **배포**     | Render — API(Docker) + 클라이언트(Static) |
| **운영 URL** | 클라이언트 `https://marcob.onrender.com`  |


```
jewelry/
├── client/          # 스토어프론트 + /test 어드민
├── server/          # REST API (Dockerfile 포함)
├── supabase/migrations/
├── scripts/         # DB 마이그레이션, ADMIN 계정 생성
├── render.yml       # Render Blueprint
└── .env             # 로컬·공통 환경 변수
```

---



## 2. 완료된 작업



### 2.1 인프라 & 배포

- [x] 모노레포 구조 (`client` / `server` 분리)
- [x] Supabase Postgres 연동 (pooler JDBC, IPv4 대응)
- [x] Supabase Auth 연동 (회원가입·로그인·JWT Bearer)
- [x] Supabase Storage `product-images` 버킷 + 업로드 API
- [x] Render Blueprint (`render.yml`) — marcob-api(Docker) + marcob-client(Static)
- [x] Docker 멀티 스테이지 빌드 (`server/Dockerfile`)
- [x] prod 프로필: `ddl-auto=validate`, `PORT` 바인딩
- [x] CORS — `WEB_CLIENT_URL` / `CORS_ALLOWED_ORIGINS` env 기반
- [x] DB 마이그레이션 스크립트 (`scripts/apply-supabase-migrations.sh`)
- [x] ADMIN 계정 부트스트랩 (`scripts/create-admin.sh`, `ADMIN_EMAILS`)



### 2.2 인증 & 권한

- [x] `app_users` 테이블 (역할 `USER` / `ADMIN`)
- [x] 첫 가입자 또는 `ADMIN_EMAILS` 지정 이메일 → ADMIN
- [x] 로그인 ID 단축 입력 (`admin` → `admin@marcob.studio`)
- [x] `/api/admin/**` Spring Security ADMIN 역할 필수
- [x] 클라이언트 Auth 컨텍스트, 토큰 localStorage, 로그인/회원가입/계정 페이지



### 2.3 상품 (Products) — **DB 완전 연동**

- [x] `products`, `product_sizes`, `product_images` JPA 엔티티
- [x] 공개 번호 `idx` (시퀀스, auto-increment) — URL `/shop/{idx}`
- [x] slug 제거, 내부 UUID는 서버 자동 생성
- [x] 공개 API: `GET /api/products`, `GET /api/products/{idx}`
- [x] 어드민 API: CRUD + 이미지 업로드 (`POST /api/admin/upload/product-image/{idx}`)
- [x] PDP 슬롯별 다중 이미지 (HERO 4/5, DETAIL 01–05, ratio/label)
- [x] 사이즈 쉼표 입력 (`sizesInput` raw 문자열)
- [x] **오픈 예약** `publish_at` — 미래 시각이면 샵 비노출 (`show_before_open` 시 Coming Soon)
- [x] **프리오더** `pre_order`, `pre_order_start_at/end_at`, 카운트다운 UI
- [x] 목록 쿼리 최적화 (인덱스 009, `@EntityGraph` N+1 완화)
- [x] 어드민 상품 관리 로딩 UI (`AdminLoading` 스피너)
- [x] DB 스키마 동기화 마이그레이션 (008)



### 2.4 컬렉션 & 에디션 — **FE 중심 (부분 완료)**

- [x] 컬렉션 페이지 `/collections`, `/collections/{id}` (에디터ial 레이아웃)
- [x] 어드민 컬렉션 UI — 상품(idx) 선택, **상품당 1개 에디션** 배타 규칙 (`lib/edition.js`)
- [x] 상품 폼에서 edition 필드 제거 → 컬렉션에서 연동
- [x] PDP·홈에서 `getProductEditionLabel()`로 에디션 표시
- [x] 서버 공개 API `GET /api/collections` — **인메모리 시드** (`CatalogSeedData`)



### 2.5 스토어프론트 UI/UX

- [x] 홈 — 히어로, 스티키 쇼케이스, featured, marquee, journal preview
- [x] 샵 — 그리드, 필터, aligned/editorial 레이아웃
- [x] PDP — 갤러리, 상세 스택, 모바일 CTA 바
- [x] 스토리 페이지 (`/story`)
- [x] **스플래시** — 4초 페이드, 첫 진입만 (`sessionStorage` + navigation type)
- [x] **반응형** — 900px / 600px / 1024px 브레이크포인트, featured 2열→1열
- [x] 메인 상품 카드 보더 미세 조정
- [x] Pretendard 폰트 어드민 통일
- [x] TweaksPanel — 개발용 스타일 조정 (localStorage)
- [x] HomeImageEdit — 메인 이미지 편집 모드



### 2.6 어드민 UI (`/test`)

- [x] 10개 섹션 UI 골격 (대시보드, 상품, 컬렉션, 홈, 스토리, 주문, 재고, 회원, 뉴스레터, 설정)
- [x] **상품 관리** — API CRUD + Supabase Storage 업로드 연동
- [x] AdminSplit + ProductAdminPreview (데스크톱/모바일 미리보기)
- [x] `features.js` — FE↔BE API 매핑 설계 문서

---



## 3. 데이터 연동 현황


| 영역          | 스토어프론트                | 어드민          | 백엔드 API            | DB           |
| ----------- | --------------------- | ------------ | ------------------ | ------------ |
| **상품**      | API 우선                | API CRUD     | ✅ 구현               | ✅            |
| **이미지 업로드** | —                     | API          | ✅ Storage          | ✅            |
| **인증/회원**   | API                   | —            | ✅ Auth + app_users | ✅            |
| **컬렉션**     | localStorage + API 시드 | localStorage | ⚠️ GET만 (시드)       | ❌            |
| **홈 콘텐츠**   | localStorage          | localStorage | ❌                  | ❌            |
| **스토리**     | localStorage          | localStorage | ❌                  | ❌            |
| **주문·예약**   | —                     | localStorage | ❌                  | ❌            |
| **재고**      | DB quantity (표시)      | localStorage | ❌                  | ⚠️ 컬럼만       |
| **회원 관리**   | —                     | localStorage | ❌                  | ⚠️ app_users |
| **뉴스레터**    | localStorage          | localStorage | ❌                  | ❌            |
| **사이트 설정**  | localStorage          | localStorage | ❌                  | ❌            |


**CatalogContext 로딩 우선순위 (상품)**

1. API 성공 → 서버 데이터
2. API 로딩 중 → `data/index.js` 정적 12개 (폴백)
3. API 실패 → localStorage

---



## 4. API 엔드포인트 현황



### 구현됨


| Method              | Path                                    | 인증     |
| ------------------- | --------------------------------------- | ------ |
| GET                 | `/api/health`                           | 없음     |
| GET                 | `/api/products`                         | 없음     |
| GET                 | `/api/products/{idx}`                   | 없음     |
| GET                 | `/api/collections`                      | 없음     |
| GET                 | `/api/collections/{id}`                 | 없음     |
| POST                | `/api/auth/register`                    | 없음     |
| POST                | `/api/auth/login`                       | 없음     |
| GET                 | `/api/auth/me`                          | Bearer |
| GET/POST/PUT/DELETE | `/api/admin/products`                   | ADMIN  |
| POST                | `/api/admin/upload/product-image/{idx}` | ADMIN  |




### 미구현 (`features.js` 기준)


| API                                          | 어드민 섹션 |
| -------------------------------------------- | ------ |
| `GET /api/admin/dashboard`                   | 대시보드   |
| `GET/POST/PUT/DELETE /api/admin/collections` | 컬렉션    |
| `GET/PUT /api/admin/home`                    | 홈 콘텐츠  |
| `GET/PUT /api/admin/story`                   | 스토리    |
| `GET/PUT /api/admin/orders`                  | 주문·예약  |
| `GET/PUT /api/admin/inventory`               | 재고     |
| `GET/PUT /api/admin/users`                   | 회원     |
| `GET/POST/DELETE /api/admin/newsletter`      | 뉴스레터   |
| `GET/PUT /api/admin/settings`                | 사이트 설정 |


---



## 5. DB 마이그레이션


| 파일                               | 내용                                    |
| -------------------------------- | ------------------------------------- |
| `001_app_users.sql`              | 회원 프로필·역할                             |
| `002_products.sql`               | 상품·사이즈 기본 스키마                         |
| `003_storage_product_images.sql` | Storage 버킷 + RLS                      |
| `004_product_images_publish.sql` | `publish_at`, `product_images`        |
| `005_product_sizes_preorder.sql` | quantity, pre_order, show_before_open |
| `006_preorder_period.sql`        | pre_order_start/end_at                |
| `007_product_idx.sql`            | 공개 번호 `idx` 시퀀스                       |
| `008_sync_product_schema.sql`    | 004–007 누락 일괄 복구                      |
| `009_product_list_indexes.sql`   | name, (visible, name) 인덱스             |


적용: `./scripts/apply-supabase-migrations.sh`

---



## 6. 배포 & 환경 변수



### Render 서비스


| 서비스             | 타입     | URL                           |
| --------------- | ------ | ----------------------------- |
| marcob-api      | Docker | `https://<api>.onrender.com`  |
| marcob (client) | Static | `https://marcob.onrender.com` |




### 필수 env (API)


| 변수                         | 용도                                          |
| -------------------------- | ------------------------------------------- |
| `SPRING_PROFILES_ACTIVE`   | `prod`                                      |
| `VITE_SUPABASE_URL`        | Supabase API                                |
| `VITE_SUPABASE_ANON_KEY`   | anon key                                    |
| `VITE_SUPABASE_SECRET_KEY` | service_role (서버 전용)                        |
| `SUPABASE_DB_URL`          | JDBC pooler URL                             |
| `SUPABASE_DB_USER`         | `postgres.<project-ref>`                    |
| `SUPABASE_DB_PASSWORD`     | DB 비밀번호                                     |
| `WEB_CLIENT_URL`           | CORS origin (`https://marcob.onrender.com`) |




### 필수 env (Client)


| 변수                       | 용도         |
| ------------------------ | ---------- |
| `VITE_API_BASE_URL`      | API 서버 URL |
| `VITE_SUPABASE_URL`      | Supabase   |
| `VITE_SUPABASE_ANON_KEY` | anon key   |




### 로컬 `.env` (현재)

```
WEB_CLIENT_URL=http://localhost:5173
```

---



## 7. 앞으로 해야 할 요구사항

우선순위는 **운영 안정성 → 데이터 일관성 → 기능 확장 → 품질** 순입니다.

### P0 — 운영·보안 (즉시)


| #   | 요구사항                          | 배경                                                              |
| --- | ----------------------------- | --------------------------------------------------------------- |
| 1   | **어드민 UI 인증 가드**              | `/test` URL만 알면 누구나 UI 접근 가능. ADMIN 로그인 필수 + 비인가 리다이렉트          |
| 2   | **CORS / env Render 동기화**     | `WEB_CLIENT_URL=https://marcob.onrender.com` API 서비스에 설정·재배포    |
| 3   | **클라이언트** `VITE_API_BASE_URL` | Static 빌드 시 Render API URL 주입 확인                                |
| 4   | **prod 시드 데이터 비활성화**          | `CatalogSeedRunner`가 빈 DB에 데모 12개 자동 삽입 — prod에서 끄거나 profile 분리 |
| 5   | **service_role 키 노출 방지**      | `VITE_SUPABASE_SECRET_KEY`는 API 서비스에만, 클라이언트 빌드 env에 포함 금지      |




### P1 — 데이터 백엔드 연동 (핵심 기능)


| #   | 요구사항                      | 상세                                                                               |
| --- | ------------------------- | -------------------------------------------------------------------------------- |
| 6   | **컬렉션 DB + API**          | `collections` 테이블, 상품-컬렉션 M:N 또는 FK, CRUD API. localStorage → DB 마이그레이션          |
| 7   | **컬렉션 FE↔BE 통합**          | 공개 `GET /api/collections`를 시드가 아닌 DB에서. 어드민 CollectionsAdmin API 연동              |
| 8   | **에디션 slug → idx 마이그레이션** | 기존 localStorage 컬렉션의 상품 참조를 idx 기준으로 정리                                          |
| 9   | **재고 API**                | `product_sizes.quantity` 어드민 InventoryAdmin과 연동 (`GET/PUT /api/admin/inventory`) |
| 10  | **회원 관리 API**             | `GET/PUT /api/admin/users` — app_users 역할 변경, 목록                                 |




### P2 — 커머스 & CMS


| #   | 요구사항            | 상세                                                      |
| --- | --------------- | ------------------------------------------------------- |
| 11  | **주문·예약 API**   | Place reservation / Save to bag 플로우, OrdersAdmin 연동     |
| 12  | **홈 콘텐츠 API**   | 히어로, featured, sticky showcase, marquee — DB 또는 CMS 테이블 |
| 13  | **스토리 콘텐츠 API** | 브랜드 내러티브, 저널, 방문 안내                                     |
| 14  | **사이트 설정 API**  | 푸터, 연락처, 기능 토글 (장바구니/예약 on/off)                         |
| 15  | **뉴스레터 API**    | 구독자 저장, 발송 연동 (또는 Supabase/외부 ESP)                      |
| 16  | **대시보드 API**    | 매출·주문·재고·회원 요약 집계                                       |




### P3 — UX & FE 품질


| #   | 요구사항                               | 상세                                              |
| --- | ---------------------------------- | ----------------------------------------------- |
| 17  | **Hash routing → History routing** | SEO, 공유 URL 개선 (Render SPA rewrite는 이미 지원)      |
| 18  | **PDP 하드코딩 제거**                    | "N° 037 of 240" 등 데모 텍스트 → 실제 데이터               |
| 19  | **상품 없음 처리**                       | Detail fallback `PRODUCTS[0]` → 404/empty state |
| 20  | **정적 폴백 데이터 정리**                   | API 안정화 후 `data/index.js` 12개 데모 역할 축소          |
| 21  | **TweaksPanel prod 분리**            | 운영 빌드에서 개발 도구 숨김                                |
| 22  | **어드민 경로 변경**                      | `/test` → `/admin` 등 + 인증 연동                    |




### P4 — 품질 & 문서


| #   | 요구사항                | 상세                                                  |
| --- | ------------------- | --------------------------------------------------- |
| 23  | **서버 테스트 확장**       | Auth, Product CRUD, CORS, Admin 권한 통합 테스트           |
| 24  | **클라이언트 테스트**       | catalogApi, edition 규칙, productAvailability         |
| 25  | **문서 동기화**          | `docs/prompt.md` 005–009 반영, README admin API 목록 추가 |
| 26  | **USE_LOCAL_DB 정리** | prompt "제거" vs `run.sh` H2 폴백 — dev 전용 명확화          |
| 27  | **커스텀 도메인**         | marcob.studio 등 연결 시 CORS·VITE env 업데이트             |


---



## 8. 권장 진행 순서 (로드맵)

```
Phase 1 — 운영 안정화 (1–2일)
  ├── Render env/CORS/API URL 점검
  ├── 어드민 인증 가드
  └── prod 시드·시크릿 정리

Phase 2 — 컬렉션 백엔드 (3–5일)
  ├── collections 스키마 + 마이그레이션
  ├── Admin/Public Collections API
  └── localStorage → DB 이전

Phase 3 — 운영 필수 CMS (1–2주)
  ├── 재고·회원 API
  ├── 홈/스토리/설정 API
  └── 주문·예약 (비즈니스 요구 확정 후)

Phase 4 — polish (ongoing)
  ├── 라우팅·SEO
  ├── 테스트·문서
  └── 커스텀 도메인
```

---



## 9. 알려진 기술 부채

- **FE/BE 컬렉션 불일치**: 서버는 하드코딩 시드, 클라는 localStorage — 동일 데이터 보장 안 됨
- `productToApiBody`: edition 필드 미전송 → DB `products.edition`과 컬렉션 매핑 이중 관리
- **어드민 localStorage**: 브라우저·기기마다 다른 데이터 — 협업·운영 불가
- **Hash routing**: `#/shop/1` — 검색·SNS 미리보기 불리
- **artboards/**: 디자인 목업, 운영 번들 미포함

---



## 10. 관련 파일 빠른 참조


| 용도               | 경로                                      |
| ---------------- | --------------------------------------- |
| 어드민 기능 정의        | `client/src/admin/features.js`          |
| localStorage 스토어 | `client/src/admin/store.js`             |
| 에디션 규칙           | `client/src/lib/edition.js`             |
| 상품 API 클라이언트     | `client/src/api/catalogApi.js`          |
| 인증 서비스           | `server/.../auth/AuthService.java`      |
| Security         | `server/.../config/SecurityConfig.java` |
| Render Blueprint | `render.yml`                            |
| Docker           | `server/Dockerfile`                     |
| env 템플릿          | `.env.example`                          |


---

*이 문서는 코드베이스·대화 기록·*`features.js` *설계를 바탕으로 자동 도출되었습니다. 우선순위는 팀 상황에 맞게 조정하세요.*

*#F5EFEO*

*#1A1A1A*

- 재고 -> 시작페이지
- 상품진열,컬렉션
  - 메인, 추천, 샵페이지
    - 레이어별로 상품노출 정리
- 상품
  - 그리드없이 일자로
  - 상품 좌측고정
  - 스와이프 - 전체 페이지 두개다 한번 해보기
- *송장 생성 가능 판단*

->결제 붙이기

- 유져
  - 구매
  - 장바구니
  - 마이페이지
  - 찜
  - 구매 상세
- 유져 구매 흐름 
- 문의 페이지
  - 1:1문의
  - 상품문의
    - 구매한 상품의
- sms/카톡 연동확인

색상설정

*#F5EFEO -> 메인*

*#1A1A1A -> 아주 약간 첨가*