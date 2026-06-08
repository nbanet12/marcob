# Marcob.

React(Vite) 프론트엔드와 Spring Boot API 서버를 `client` / `server`로 분리한 모노레포입니다.

## 구조

```
.
├── client/          # Vite + React 정적 사이트
├── server/          # Spring Boot REST API (Gradle)
├── run.sh           # API 서버 실행
├── package.json     # 루트 편의 스크립트
└── render.yml       # Render Blueprint (API + client)
```

## 요구 사항

- **Client**: Node.js 18+
- **Server**: Java 17+, Gradle 8+ (wrapper 포함)

## 실행

### API 서버 (포트 8080)

```bash
./run.sh
```

또는

```bash
npm run dev:server
```

루트 `.env`를 읽은 뒤 `server`에서 `./gradlew bootRun`을 실행합니다.

### 프론트엔드 (포트 5173)

```bash
npm run dev:client
```

개발 중 `/api/*` 요청은 Vite 프록시를 통해 `http://localhost:8080`으로 전달됩니다.

## API

| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/health` | 헬스 체크 |
| GET | `/api/products` | 상품 목록 |
| GET | `/api/products/{id}` | 상품 상세 |
| GET | `/api/collections` | 컬렉션 목록 |
| GET | `/api/collections/{id}` | 컬렉션 상세 |
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| GET | `/api/auth/me` | 내 정보 (Bearer) |

## 빌드

```bash
npm run build:client
npm run build:server   # server/build/libs/*.jar
```

## Render 배포

`render.yml` Blueprint — **marcob-api** (Docker) + **marcob-client** (static).

### marcob-api (Docker)

| 항목 | 값 |
|------|-----|
| Runtime | Docker |
| Root Directory | `server` |
| Dockerfile | `server/Dockerfile` |
| Health Check | `/api/health` |

로컬에서 이미지 빌드·실행:

```bash
cd server
docker build -t marcob-api .
docker run --rm -p 8080:8080 --env-file ../.env marcob-api
```

Dashboard에서 시크릿 env 설정:

| 변수 | 예시 |
|------|------|
| `SUPABASE_DB_URL` | `jdbc:postgresql://aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| `SUPABASE_DB_USER` | `postgres.<project-ref>` |
| `SUPABASE_DB_PASSWORD` | Supabase DB 비밀번호 |
| `VITE_SUPABASE_URL` | `https://<project>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon key |
| `VITE_SUPABASE_SECRET_KEY` | service_role key |
| `CORS_ALLOWED_ORIGINS` | `https://marcob-client.onrender.com` |
| `ADMIN_EMAILS` | (선택) `admin@marcob.studio` |
| `AUTH_EMAIL_DOMAIN` | (선택) `marcob.studio` |

배포 전 Supabase 마이그레이션: `./scripts/apply-supabase-migrations.sh`

클라이언트 빌드 시 `VITE_API_BASE_URL`은 API 서비스 URL로 자동 연결됩니다.
