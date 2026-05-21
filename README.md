# OBJET Jewelry

React(Vite) 프론트엔드와 Spring Boot API 서버를 `client` / `server`로 분리한 모노레포입니다.

## 구조

```
.
├── client/          # Vite + React 정적 사이트
├── server/          # Spring Boot REST API
├── package.json     # 루트 편의 스크립트
└── render.yml       # Render 정적 배포 (client)
```

## 요구 사항

- **Client**: Node.js 18+
- **Server**: Java 17+

## 실행

### API 서버 (포트 8080)

```bash
npm run dev:server
```

또는

```bash
cd server && ./mvnw spring-boot:run
```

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

## 빌드

```bash
npm run build:client
npm run build:server
```
