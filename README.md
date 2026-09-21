# Marcob.

Vite React 스토어(`client/`)와 Spring Boot 3 / Java 17 API(`server/`) 모노레포. 인증은 JWT, DB는 MySQL(RDS), 프론트는 Vercel, API는 EC2 Docker, 이미지는 Vercel Blob.

## 문서

- [`docs/requirements-progress.md`](docs/requirements-progress.md) — 9월 요구사항 구현·검증 현황
- [`docs/requirements-setup.md`](docs/requirements-setup.md) — 소셜·알림톡·GA 등 콘솔/환경변수 적용
- [`docs/requirements-issues.md`](docs/requirements-issues.md) — 배포 순서와 후속 이슈
- [`docs/planning.md`](docs/planning.md) — 운영 기획 (배송·취소·케어·법무)
- [`docs/dev-roadmap.md`](docs/dev-roadmap.md) — 스프린트 1–4
- [`docs/infra.md`](docs/infra.md) — SMTP·HTTPS·토스 라이브 키 등 **코드 밖의 인프라**
- [`docs/gaps-and-planning.md`](docs/gaps-and-planning.md) — 미비 목록과 결정 일람
- [`docs/policies/`](docs/policies/) — 고객용 약관·정책 원문

## 구조

```
.
├── client/          # Vite + React SPA
├── server/          # Spring Boot REST API (Gradle)
├── docs/
├── run.sh           # API 서버 실행
└── package.json
```

`render.yml`, `supabase/` 는 이전 스택 잔여물이다. 현재 배포에 쓰지 않는다.

## 요구 사항

- **Client**: Node.js 18+
- **Server**: Java 17+, Gradle 8+ (wrapper 포함)
- **DB**: MySQL 8 (로컬 또는 RDS)

## 실행

루트 `.env`는 `.env.example`을 복사한다. 실비밀·라이브 키를 example에 넣지 않는다.

### API 서버 (포트 8080)

```bash
./run.sh
```

또는 `npm run dev:server` — 루트 `.env`를 읽은 뒤 `server`에서 `./gradlew bootRun`.

### 프론트엔드 (포트 5173)

```bash
npm run dev:client
```

개발 중 `/api/*` 는 Vite가 `http://localhost:8080`으로 프록시한다. `vercel.json` rewrite는 로컬에 적용되지 않는다.

## API (일부)

| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/health` | 헬스 체크 |
| GET | `/api/products` | 상품 목록 |
| POST | `/api/auth/register` · `/login` | 회원가입·로그인 |
| POST | `/api/auth/forgot` · `/reset` | 비밀번호 재설정 (메일 미연결 시 서버 로그) |
| POST | `/api/payments/webhook` | 토스 웹훅 (테스트 키) |
| GET | `/api/admin/events` | 관리자 실시간 변경 알림 (SSE) |
| POST | `/api/auth/refresh` | HttpOnly 쿠키로 로그인 갱신 |
| GET | `/api/auth/oauth/{provider}/start` | 네이버·카카오 로그인 시작 |

## 빌드

```bash
npm test --prefix client
npm run build:client
npm run build:server   # server/build/libs/*.jar
```

서버 테스트:

```bash
cd server && ./gradlew test
```

CI는 `.github/workflows/ci.yml` — 클라이언트 빌드와 서버 테스트를 PR마다 돌린다.

## 배포 (현재)

| 층 | 어디 |
| --- | --- |
| 프론트 | Vercel (`client/`, Vite). `client/vercel.json`이 `/api`·sitemap·robots를 API로 rewrite |
| API | EC2 Docker (`server/Dockerfile`), 포트 8080 |
| DB | AWS RDS MySQL |
| 이미지 | Vercel Blob (`BLOB_READ_WRITE_TOKEN`) |

컨테이너:

```bash
cd server
docker build -t marcob-api .
docker run --rm -p 8080:8080 --env-file ../.env marcob-api
```

운영 env (값은 호스트/시크릿 매니저에만):

| 변수 | 용도 |
| --- | --- |
| `SPRING_DATASOURCE_URL` | JDBC MySQL |
| `SPRING_DATASOURCE_USERNAME` / `PASSWORD` | DB |
| `JWT_SECRET` | 32바이트 이상. 기본값 금지 |
| `BOOTSTRAP_ADMIN_ID` / `PASSWORD` | 최초 관리자 |
| `BOOTSTRAP_ADMIN2_ID` / `PASSWORD` | 두 번째 관리자 (선택) |
| `CORS_ALLOWED_ORIGINS` | 공개 프론트 오리진 |
| `WEB_CLIENT_URL` | sitemap·OG·비밀번호 링크 |
| `TOSS_CLIENT_KEY` / `TOSS_SECRET_KEY` | 지금은 테스트 키 |
| `BLOB_READ_WRITE_TOKEN` | Blob 업로드 |
| `SPRING_PROFILES_ACTIVE` | 운영은 `prod` |

SMTP·토스 라이브·도메인 인증서는 [`docs/infra.md`](docs/infra.md).

### Vercel rewrite를 HTTPS로 바꾸기

지금은 destination이 EC2 `http://…:8080` 이다. 가짜 도메인을 넣지 말고, API에 TLS가 붙은 뒤에만 바꾼다.

1. `api.<도메인>` (또는 리버스 프록시)에 인증서
2. `client/vercel.json` destination을 `https://<api-host>/api/:path*` 로 (sitemap·robots 포함)
3. `WEB_CLIENT_URL` · `CORS_ALLOWED_ORIGINS`를 공개 프론트 URL로
4. 토스 웹훅 URL을 그 HTTPS API로 등록

## 운영 메모

- 비밀번호 재설정·주문 안내는 SMTP가 붙기 전 **서버 로그**다.
- 토스 웹훅 코드는 있다. 라이브 키와 대시보드 등록은 사업자 표시 이후.
- prod `ddl-auto=validate`는 RDS 백업 확인 후 ([`docs/infra.md`](docs/infra.md) §1.5).
