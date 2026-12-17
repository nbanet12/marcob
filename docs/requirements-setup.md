# 외부 서비스 적용 가이드

구현 코드는 이미 있다. 여기서는 **콘솔에서 무엇을 만들고, 값을 어디에 넣고, 서비스를 어떻게 켜는지**만 정리한다. 비밀 키·비밀번호는 이 파일에 적지 않는다.

구현 설명: [인증](requirements-auth.md), [웹](requirements-web.md). 정책·후속 개발: [이슈](requirements-issues.md). 인프라 백로그: [infra](infra.md).

공개 쇼핑몰 주소는 `https://www.marcobco.com` 을 기준으로 적는다. apex(`https://marcobco.com`)로도 열리게 두면 CORS와 검색 콘솔에 둘 다 넣는다. Vercel에서 apex → www 리다이렉트만 켜면 www 하나만 유지해도 된다.

---

## 값을 넣는 위치

| 위치 | 대상 | 반영 방법 |
| --- | --- | --- |
| **API 서버 (EC2)** | `WEB_CLIENT_URL`, CORS, OAuth, 알림톡, Toss, 관리자 bootstrap, `AUTH_COOKIE_SECURE` | 컨테이너/호스트 env 또는 서버 `.env`. **API 재시작** |
| **Vercel Production** | `VITE_PUBLIC_ORIGIN`, `VITE_GA_MEASUREMENT_ID` | Project → Settings → Environment Variables → Production. **다시 배포** (Vite 값은 빌드 시 박힘) |
| **로컬** | 루트 `.env` (`.env.example` 복사) | `./run.sh` 와 `client`의 `npm run dev` 재시작. 로컬 OAuth는 개발자센터에 localhost callback을 따로 등록 |
| **Git** | 넣지 않음 | `.env`, 라이브 키, Client Secret 커밋 금지 |

브라우저 → `/api/*` 는 Vercel rewrite로 EC2에 전달된다. 소셜 callback·쿠키가 같은 호스트(`www.marcobco.com`)를 타야 한다. API를 브라우저에서 `http://ec2-…:8080`으로 직접 치면 로그인이 깨진다.

변수 자리는 `.env.example`에 있다.

---

## 1. 공개 도메인 · CORS

**어디서.** Vercel 도메인 설정, EC2 env.

**무엇을.** 쇼핑몰이 `https://www.marcobco.com` 으로 열린다. API는 그 origin만 허용해야 로그인·장바구니가 동작한다.

**프로젝트에.** API 서버:

```
WEB_CLIENT_URL=https://www.marcobco.com
CORS_ALLOWED_ORIGINS=https://www.marcobco.com
AUTH_COOKIE_SECURE=true
```

apex도 쓰면 `CORS_ALLOWED_ORIGINS`에 `,https://marcobco.com` 을 붙인다. Origin에는 끝 슬래시를 넣지 않는다.

Vercel:

```
VITE_PUBLIC_ORIGIN=https://www.marcobco.com
```

재시작(API) + 재배포(Vercel). 사이트맵·OG·비밀번호 재설정 링크·OAuth 성공 후 이동 URL이 `WEB_CLIENT_URL`을 쓴다.

`client/vercel.json`의 EC2 `http://…:8080` rewrite는 프론트 도메인과 별개다. API에 TLS를 붙인 뒤에만 HTTPS로 바꾼다. [infra §1.2](infra.md#12-공개-https--api-도메인)

---

## 2. 네이버 로그인

코드: 로그인 화면 버튼, `/api/auth/oauth/naver/start` · `/callback`. 키가 없으면 버튼이 **준비 중**으로 비활성이다.

**어디서.** [네이버 개발자센터](https://developers.naver.com/) → Application.

**무엇을.**

1. 애플리케이션 등록. 사용 API에 **네아로(네이버 로그인)** 를 켠다.
2. 제공 정보는 이메일·별명 정도. 검수 전에는 **멤버/테스트 계정**만 로그인된다. 실서비스 전에 검수를 넣는다.
3. Service URL: `https://www.marcobco.com`
4. Callback URL을 **아래 문자열과 한 글자도 같게** 등록한다.

```
https://www.marcobco.com/api/auth/oauth/naver/callback
```

로컬 검증이면 같은 앱(또는 개발 앱)에 `http://localhost:5173/api/auth/oauth/naver/callback` 을 추가하고, 로컬 `.env`의 `NAVER_REDIRECT_URI`·`WEB_CLIENT_URL`을 localhost로 맞춘다. `AUTH_COOKIE_SECURE=false`.

**프로젝트에.** API 서버:

```
NAVER_CLIENT_ID=…
NAVER_CLIENT_SECRET=…
NAVER_REDIRECT_URI=https://www.marcobco.com/api/auth/oauth/naver/callback
WEB_CLIENT_URL=https://www.marcobco.com
```

재시작 후 `/login`에서 네이버 버튼이 활성화된다. 취소, 이메일 미제공, 이미 이메일 가입된 계정과의 충돌, 버튼을 두 번 누른 callback을 확인한다. 기존 이메일 계정에 자동 연결하지 않는다.

공식: [로그인 API](https://developers.naver.com/docs/login/api/api.md), [프로필](https://developers.naver.com/docs/login/profile/profile.md)

---

## 3. 카카오 로그인

코드: 동일 OAuth 경로의 `kakao`. JavaScript 키는 쓰지 않는다. **REST API 키**만 쓴다.

**어디서.** [Kakao Developers](https://developers.kakao.com/) → 내 애플리케이션.

**무엇을.**

1. 앱 생성. **카카오 로그인** 활성화.
2. Redirect URI:

```
https://www.marcobco.com/api/auth/oauth/kakao/callback
```

3. 동의 항목: 닉네임. 이메일은 카카오 콘솔에서 사용 설정한 뒤에만 받을 수 있다. 인가 요청에 콘솔에 없는 scope를 넣지 않는다(KOE205).
4. 개발 단계에서는 자신의 카카오 계정을 앱의 팀원/테스트 사용자로 넣는다.
5. Client Secret을 앱에서 켰으면 서버에도 넣는다. 끄면 `KAKAO_CLIENT_SECRET`은 비워 둔다.

로컬은 `http://localhost:5173/api/auth/oauth/kakao/callback` 을 Redirect URI에 추가.

**프로젝트에.** API 서버:

```
KAKAO_CLIENT_ID=…          # REST API 키
KAKAO_CLIENT_SECRET=…      # Secret을 켠 경우만
KAKAO_REDIRECT_URI=https://www.marcobco.com/api/auth/oauth/kakao/callback
WEB_CLIENT_URL=https://www.marcobco.com
```

재시작. `/api/auth/oauth/providers`의 `kakao: true`와 로그인 화면 버튼을 확인한다.

공식: [카카오 로그인 REST API](https://developers.kakao.com/docs/latest/ko/kakaologin/rest-api)

---

## 3.1 구글 로그인

코드: 동일 OAuth 경로의 `google`. 최초 로그인에서 계정을 만들고, 이름·이메일·필수 동의가 비어 있으면 동의 화면에서 받는다. 비밀번호는 만들지 않고, 같은 이메일의 기존 계정에 자동 연결하지 않는다.

**어디서.** [Google Cloud Console](https://console.cloud.google.com/) → 만든 프로젝트 → Google Auth Platform.

**무엇을.**

1. Branding. 앱 이름 `마르콥`, 사용자 지원 이메일, 승인된 도메인 `marcobco.com`.
2. Audience는 외부(External). 테스트 중이면 로그인할 구글 계정을 테스트 사용자로 넣는다. 공개 전에는 게시(Publish)한다. 범위는 `openid`, `email`, `profile`만 쓴다.
3. Clients → Create client → 애플리케이션 유형 **웹 애플리케이션**.
4. 승인된 자바스크립트 원본:

```
https://www.marcobco.com
http://localhost:5173
```

5. 승인된 리디렉션 URI. 아래와 한 글자도 같게.

```
https://www.marcobco.com/api/auth/oauth/google/callback
http://localhost:5173/api/auth/oauth/google/callback
```

**프로젝트에.** API 서버. 로컬 `.env`의 리디렉션은 localhost, 운영은 www.

```
GOOGLE_CLIENT_ID=…
GOOGLE_CLIENT_SECRET=…
GOOGLE_REDIRECT_URI=https://www.marcobco.com/api/auth/oauth/google/callback
WEB_CLIENT_URL=https://www.marcobco.com
```

재시작 후 `/api/auth/oauth/providers`의 `google: true`와 로그인 화면의 `Google로 로그인` 버튼을 확인한다.

---

## 4. 카카오톡 인증번호 (알림톡)

코드: 마이페이지 Profile UI, 요청/검증 API, 만료·재발송·실패 횟수 제한. 발송은 `KakaoAlimtalkGateway`가 **자체 HTTPS 어댑터**를 호출한다.

카카오 로그인 REST 키만으로는 임의의 번호에 인증번호를 보낼 수 없다. [알림톡](https://kakaobusiness.gitbook.io/main/ad/infotalk)은 비즈니스 채널 + 공식 딜러 계약 + 승인 템플릿이 필요하다.

**어디서.**

1. 카카오 비즈니스 채널·알림톡 발신 프로필
2. 공식 딜러(솔라피, 알리고, NHN 등) 계약·콘솔
3. 인증번호용 **정보성 템플릿** 심사 (`#{code}` 등)

**무엇을.**

1. 딜러를 정하고 템플릿을 승인받는다.
2. 딜러 API가 아래 계약과 같으면 env만 넣으면 된다. **다르면** `KakaoAlimtalkGateway.java`를 그 API에 맞게 바꾸거나, 계약대로 변환하는 작은 HTTPS 게이트웨이를 앞에 둔다.

우리 서버가 보내는 요청:

- `POST {KAKAO_ALIMTALK_GATEWAY_URL}`
- `Authorization: Bearer {KAKAO_ALIMTALK_GATEWAY_TOKEN}`
- `Idempotency-Key: {challengeId}`
- Body:

```json
{
  "requestId": "challenge-uuid",
  "channel": "KAKAO_ALIMTALK",
  "templateId": "approved-template",
  "phone": "01012345678",
  "variables": { "code": "6-digit-code", "expiresInSeconds": 300 }
}
```

- 성공: HTTP 2xx 와 `{ "accepted": true }`
- URL은 `https://` 여야 한다. 세 값이 비어 있으면 Profile에서 「준비 중」이고 발송을 가장하지 않는다.

**프로젝트에.** API 서버:

```
KAKAO_ALIMTALK_GATEWAY_URL=https://딜러-또는-게이트웨이
KAKAO_ALIMTALK_GATEWAY_TOKEN=…
KAKAO_ALIMTALK_TEMPLATE_ID=승인된-템플릿-ID
```

재시작 후 로그인 → `/account/profile` → 번호 요청. 실기기 수신, 오입력 5회, 60초 재발송, 만료를 확인한다. 이는 번호 접근 확인이지 실명 본인확인이 아니다.

운영 DB에 `auth_phone_challenges`와 `app_users.phone_verified_at`이 있어야 한다. [§8](#8-운영-db-스키마)

---

## 5. Google Analytics 4

코드: `VITE_GA_MEASUREMENT_ID`가 `G-…`일 때만 gtag 로드. SPA 경로마다 `page_view` 1회. 관리자·로그인·계정·주문·결제·문의는 제외. 쿼리·hash는 보내지 않는다.

**어디서.** [Google Analytics](https://analytics.google.com/) → 관리 → 데이터 스트림.

**무엇을.**

1. GA4 속성 + 웹 스트림. 스트림 URL: `https://www.marcobco.com`
2. 측정 ID `G-XXXXXXXX` 복사
3. 스트림의 **향상된 측정 자동 수집을 끈다** (페이지 로드·브라우저 기록 변경). 이 구현은 수동 page_view다. GTM을 또 넣지 않는다.

**프로젝트에.** Vercel Production (API 서버가 아님):

```
VITE_GA_MEASUREMENT_ID=G-XXXXXXXX
VITE_GA_DEBUG=false
```

재배포. Preview에서 볼 때는 테스트 속성과 `VITE_GA_DEBUG=true`. DebugView에서 홈→샵→상품마다 page_view 1건, 로그인 URL이 안 나가는지 확인한다.

상세 순서: [requirements-web.md](requirements-web.md#ga-연결-순서)

---

## 6. SEO · 검색 등록

코드: 페이지 메타, canonical, OG, JSON-LD, sitemap, robots, 상품 초기 HTML(`client/api/storefront.mjs`). 공개 origin은 `VITE_PUBLIC_ORIGIN` / `WEB_CLIENT_URL`.

**어디서.** Vercel env, [Google Search Console](https://search.google.com/search-console), [네이버 서치어드바이저](https://searchadvisor.naver.com/).

**무엇을.**

1. [§1](#1-공개-도메인--cors)의 origin을 맞추고 프런트를 다시 빌드한다.
2. 배포 후 `https://www.marcobco.com/sitemap.xml`, `/robots.txt`가 200인지 본다.
3. 상품 페이지 HTML 원본에 title·canonical·og:image가 있는지, 없는 상품이 404인지 본다.
4. Search Console / 서치어드바이저에 사이트 소유권을 인증하고 사이트맵 URL을 제출한다.

Vercel Root Directory는 `client`, Build Command `npm run build`. `vercel.json` rewrite·함수가 같이 배포돼야 홈 이외 초기 HTML이 나온다.

선택: API origin을 rewrite와 다르게 둘 때만 `SEO_API_ORIGIN`.

---

## 7. 관리자 2명

코드: 부트스트랩 계정 생성, Customers에서 기존 회원을 ADMIN으로 승격. 가입 시 `ADMIN_EMAILS`로 권한이 올라가는 경로는 **제거됨**.

**어디서.** EC2 env, 또는 이미 있는 관리자의 `/admin/customers`.

**무엇을. 둘 중 하나.**

A. 서버가 계정을 만들게 하려면 API 기동 전에:

```
BOOTSTRAP_ADMIN_ID=…
BOOTSTRAP_ADMIN_PASSWORD=…     # 12자 이상, 계정마다 다른 값
BOOTSTRAP_ADMIN2_ID=…
BOOTSTRAP_ADMIN2_PASSWORD=…
```

로그인 ID는 `AUTH_EMAIL_DOMAIN`(기본 `marcob.studio`)이 붙는다. 예: `admin` → `admin@marcob.studio`. 이미 있는 계정의 비밀번호/역할은 덮지 않는다. 확인 후 bootstrap 비밀번호 env는 지워도 된다.

B. 두 번째 사람이 이미 회원이면 `/admin/customers`에서 역할을 ADMIN으로 바꾼다.

**프로젝트에.** env 변경 후 API 재시작. 두 브라우저에서 `/admin` 로그인, SSE로 상대 저장이 반영되는지 본다. Nginx가 있다면 `/api/admin/events` 버퍼링을 끈다.

---

## 8. 운영 DB 스키마

로컬 `ddl-auto=update`로 이미 열이 있으면 SQL의 `ADD COLUMN`을 다시 돌리지 않는다. 운영은 백업 후, API를 잠시 멈춘 뒤 한 번만 적용한다.

**어디서.** RDS/MySQL 클라이언트.

**무엇을.**

1. 스냅샷/백업
2. [인증 SQL](sql/auth-integrations.sql) — refresh 세션, 소셜 identity, OAuth state, 휴대폰 challenge, `phone_verified_at`
3. [상품·장바구니 SQL](../server/db/20260918_product_options.sql) — 옵션 추가금, 무한 재고 플래그, 장바구니 unique 교체

**프로젝트에.** SQL 적용 → 새 API 배포. 그 다음 소셜·알림톡·옵션 상품을 검증한다. UUID/boolean 타입과 `products.id` 문자셋이 SQL과 맞는지 먼저 본다.

---

## 9. 자동로그인 (세션 쿠키)

코드: 로그인 유지 체크, HttpOnly refresh 쿠키, 15분 access. 여러 사이트 통합 SSO는 없다.

**어디서.** EC2 env, Vercel rewrite(이미 `/api` 프록시).

**무엇을.** 운영은 HTTPS + 같은 호스트의 `/api`.

```
AUTH_COOKIE_SECURE=true
JWT_TTL_SECONDS=900
AUTH_REFRESH_DAYS=30
JWT_SECRET=32바이트-이상-난수
```

로컬 HTTP만 `AUTH_COOKIE_SECURE=false`. 적용 후 재시작. 「로그인 유지」로 로그인 → 탭 닫기 → 다시 열기. 로그아웃은 해당 refresh만 폐기한다.

---

## 10. 토스 결제

코드: 브라우저 origin으로 success/fail URL을 만들고, `POST /api/payments/webhook`이 있다.

**어디서.** [토스 개발자센터](https://developers.tosspayments.com/) 대시보드.

**무엇을.**

1. 테스트 키를 API에 넣는다. (`TOSS_CLIENT_KEY`, `TOSS_SECRET_KEY`)
2. 웹훅 URL은 **API가 받는 주소**다. 지금은 Vercel이 `/api`를 EC2로 넘기므로 우선 `https://www.marcobco.com/api/payments/webhook` 등록을 시도한다. 토스가 그 경로로 POST 할 수 있어야 한다.
3. 테스트 결제·실패·취소 후, 사업자·통신판매 표시가 채워지면 라이브 키로 교체한다.

프론트 도메인만 바꿔도 success/fail은 따라간다. 웹훅은 대시보드 URL을 직접 고쳐야 한다.

---

## 11. 기존 이미지 재압축

새 업로드는 이미 압축된다. 예전에 Blob에 올라간 큰 파일은 자동 변환하지 않는다.

**어디서.** `/admin/products` (원본 파일은 로컬/드라이브).

**무엇을.** 원본을 다시 업로드해 교체한다. 스토리지를 GCS로 옮기지 않는다. Vercel Blob 유지.

---

## 아직 env만으로는 안 켜지는 것

| 항목 | 이유 |
| --- | --- |
| 비밀번호 재설정·주문 메일 | `MAIL_*` 자리는 있으나 발송 구현은 서버 로그(`LoggingNotificationService`) |
| 알림톡 딜러 실API | 우리 JSON 계약과 다르면 게이트웨이 코드 수정 필요 |
| 토스 라이브 | 사업자 표시 + 대시보드 라이브 키 |
| API HTTPS | 인증서·`vercel.json` rewrite. [infra](infra.md) |

---

## 적용 순서

1. DB SQL ([§8](#8-운영-db-스키마))
2. 도메인·CORS·쿠키 ([§1](#1-공개-도메인--cors), [§9](#9-자동로그인-세션-쿠키)) — API 재시작, Vercel 재배포
3. 관리자 2명 ([§7](#7-관리자-2명))
4. 네이버·카카오 앱 + env ([§2](#2-네이버-로그인), [§3](#3-카카오-로그인))
5. (계약 후) 알림톡 ([§4](#4-카카오톡-인증번호-알림톡))
6. GA·검색 ([§5](#5-google-analytics-4), [§6](#6-seo--검색-등록))
7. Toss 테스트 ([§10](#10-토스-결제))
8. 큰 상품 이미지 재업로드 ([§11](#11-기존-이미지-재압축))

확인: `/login` 소셜 버튼, Profile 번호 요청, 홈→상품 page_view, `보기 소스`의 canonical, 테스트 결제.
