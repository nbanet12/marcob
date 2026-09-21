# 로그인·휴대폰 확인·관리자 운영 적용 내용

대상: `docs/prompt.md` 1, 2, 6, 11, 15번. 실제 계정 로그인이나 카카오톡 발송은 외부 앱/계약의 자격 증명이 제공되지 않아 수행하지 않았습니다. 아래 코드는 연결 준비를 마쳤으며, 미설정 서비스는 준비 중으로 표시하고 발송 성공을 가장하지 않습니다.

## 1. 네이버·카카오 로그인

- 로그인/가입 화면에 네이버·카카오 버튼을 추가했습니다. `/api/auth/oauth/providers`가 준비된 제공자만 활성화합니다.
- 서버가 인가 코드 교환 및 프로필 조회를 수행합니다. 제공자 토큰·Client Secret을 브라우저에 전달하거나 URL에 넣지 않습니다.
- 로그인 시도는 10분, 일회용 state, HttpOnly 브라우저 쿠키, 제공자 구분, DB 잠금으로 검증합니다. callback 이후 `/login`으로 이동하여 세션을 복원합니다.
- 회원은 제공자+고유 사용자 ID로 식별합니다. 같은 이메일의 기존 계정에 자동 연결하지 않습니다. 기존 이메일과 충돌하면 기존 로그인 방법을 안내합니다. 이메일 제공을 거절하면 내부 식별용 `@social.invalid` 주소를 생성합니다.
- 신규 소셜 계정은 USER 권한이며 서비스 약관 동의 화면으로 안내합니다. 약관에 동의한 것으로 임의 기록하지 않습니다.

네이버 공식 API에 맞춰 `nid.naver.com/oauth2.0/authorize`, `/token`, `openapi.naver.com/v1/nid/me`를 사용했습니다. 네이버의 `id`는 앱별 고유 식별자입니다. [네이버 로그인 API](https://developers.naver.com/docs/login/api/api.md), [프로필 API](https://developers.naver.com/docs/login/profile/profile.md)

카카오 REST API의 인가 코드 → 토큰 → `/v2/user/me` 흐름을 사용했습니다. 앱 설정의 동의 항목에 따라 이메일/닉네임 제공 여부가 달라집니다. [카카오 로그인 REST API](https://developers.kakao.com/docs/en/kakaologin/rest-api)

### 필요한 설정

| 서버 환경변수 | 설정 |
| --- | --- |
| `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` | 네이버 개발자센터 앱 키 |
| `NAVER_REDIRECT_URI` | `https://쇼핑몰도메인/api/auth/oauth/naver/callback` |
| `KAKAO_CLIENT_ID` | 카카오 앱의 REST API 키 |
| `KAKAO_CLIENT_SECRET` | 카카오 Client Secret을 활성화했을 때 입력 |
| `KAKAO_REDIRECT_URI` | `https://쇼핑몰도메인/api/auth/oauth/kakao/callback` |
| `WEB_CLIENT_URL` | 단일 프런트엔드 origin, 예: `https://shop.example.com` |
| `CORS_ALLOWED_ORIGINS` | 쉼표로 구분한 명시적 프런트엔드 origin. `*` 사용 불가 |

1. 각 개발자센터에 앱과 서비스 웹 URL을 등록하고 위 callback을 정확히 등록합니다.
2. 네이버 로그인 사용 API·제공 정보를 설정하고, 배포 전 필요한 검수를 진행합니다. 개발 단계에는 허용된 테스트 계정을 사용합니다.
3. 카카오 로그인을 활성화하고 필요한 동의 항목을 설정합니다. 본인 카카오 계정을 앱 팀/테스트 대상에 등록한 뒤 로그인합니다. 현재 구현에는 카카오 JavaScript 키가 필요하지 않습니다.
4. 브라우저의 서비스 origin에서 `/api/*`를 백엔드로 전달하도록 프록시를 설정합니다. 시작 URL과 callback URL의 호스트가 달라 쿠키가 유실되지 않도록 합니다.
5. 로그인 성공/취소, 이메일 미제공, 기존 이메일 충돌, 두 번 누른 callback을 각각 확인합니다. 제공자별 버튼 디자인/표시 정책은 운영 검수 전에 확인합니다.

로컬 예시: Vite의 `/api` 프록시 사용 시 callback도 `http://localhost:5173/api/auth/oauth/{provider}/callback`, `WEB_CLIENT_URL=http://localhost:5173`, `AUTH_COOKIE_SECURE=false`로 통일합니다. 제공자 콘솔에서 해당 로컬 URL을 등록할 수 있어야 합니다. 실서비스는 HTTPS와 `AUTH_COOKIE_SECURE=true`를 사용합니다.

## 2. 로그인 상태 유지와 SSO 범위

- Access JWT 기본 수명을 15분으로 줄이고 브라우저 메모리에만 저장합니다. 종전 `localStorage` bearer token은 제거합니다.
- refresh token은 서버에는 SHA-256 해시로, 브라우저에는 HttpOnly·SameSite=Lax 쿠키로 저장하며 갱신마다 교체합니다. DB 행 잠금으로 같은 토큰의 재사용을 거부합니다.
- 로그인 상태 유지 선택 시 기본 30일의 고정 만료일을 가진 persistent cookie, 미선택 시 브라우저 세션 쿠키(서버 최대 1일)를 사용합니다. 브라우저의 세션 복원 기능이 세션 쿠키도 복원할 수 있으므로 공용 기기에서는 명시적 로그아웃이 필요합니다.
- 새로고침, 탭 재방문, 보호된 API 요청 전에 세션을 갱신합니다. React StrictMode의 중복 갱신은 Promise로 합치고, 지원 브라우저는 Web Locks로 여러 탭의 쿠키 회전을 직렬화합니다.
- `/refresh`, `/logout`은 `X-Auth-Request: 1`을 요구하여 외부 사이트의 단순 폼 요청을 차단합니다. CORS도 정확한 origin과 credentials로 제한합니다.
- 로그아웃은 해당 refresh 세션을 폐기합니다. 비밀번호 변경/재설정/탈퇴는 해당 계정의 전체 refresh 세션을 폐기합니다. 이미 발급된 Access JWT는 만료까지 최대 15분 유효할 수 있으며 탈퇴 계정은 즉시 서버에서 거부합니다.

환경변수: `JWT_SECRET`(32바이트 이상 무작위 값), `JWT_TTL_SECONDS=900`, `AUTH_REFRESH_DAYS=30`, `AUTH_COOKIE_SECURE=true`.

카카오·네이버의 기존 로그인 세션을 활용한 간편 로그인과 이 쇼핑몰의 로그인 유지까지 구현한 것입니다. 여러 독립 도메인 사이의 기업용 SSO/통합 로그아웃 서버를 구현한 것은 아닙니다. 서로 다른 사이트인 Vercel 프런트엔드와 백엔드 도메인에 직접 credentialed 요청을 하면 SameSite/제3자 쿠키 제한을 받으므로 **동일 origin `/api` 프록시**를 사용하세요. Web Locks 미지원 환경에서는 동시에 여러 탭이 갱신할 때 한 탭이 재로그인을 요구할 수 있습니다.

## 3. 카카오톡 휴대폰 번호 확인

마이페이지 Profile에서 인증번호 요청/검증 UI를 추가했습니다. 서버 메서드는 `PhoneVerificationService.request`, `verify`, 전송 확장 지점은 `PhoneMessageGateway.sendCode`입니다.

| API | 동작 |
| --- | --- |
| `GET /api/auth/phone/config` | 실제 발송 연결 설정 여부 |
| `POST /api/auth/phone/request` | `{ "phone": "01012345678" }` → challenge ID, 만료 시각, 재요청 대기시간 |
| `POST /api/auth/phone/verify` | `{ "challengeId": "UUID", "code": "6자리" }` → 갱신된 회원 정보 |

로그인한 계정만 요청할 수 있습니다. 6자리 난수, 5분 만료, BCrypt 해시 저장, 60초 재발송 간격, 계정/번호별 24시간 10회 제한, challenge당 최대 5회 시도, 일회용 성공 처리를 구현했습니다. 코드 오류 횟수도 롤백되지 않고 DB에 남습니다. 확인한 번호가 변경되면 확인 상태를 해제합니다. 발송 자격 증명이나 코드 원문은 로그/API 응답으로 내보내지 않습니다.

**이는 연락처 번호 접근 확인입니다.** 실명·생년월일·CI/DI 또는 통신사 가입자 일치를 확인하지 않으며, 법적 본인확인 서비스라고 표시하지 않습니다. 해당 수준의 본인확인이 필요하면 별도 본인확인 공급자와 계약·연동 범위를 결정해야 합니다.

알림톡은 카카오 비즈니스 채널과 공식 딜러사 계약, 승인된 정보성 템플릿이 필요합니다. 카카오 로그인 REST 키만으로 임의 전화번호에 인증번호를 보낼 수 있는 구조가 아닙니다. [카카오 알림톡 공식 가이드](https://kakaobusiness.gitbook.io/main/ad/infotalk), [템플릿 유형/보안 템플릿](https://kakaobusiness.gitbook.io/main/ad/infotalk/content-guide)

### 외부 발송 연결에 남은 사항

1. 공식 딜러사 선택/계약, 비즈니스 채널, 인증번호 템플릿 승인, 발송 요금/실패 정책을 결정합니다.
2. 딜러사의 API에 맞는 어댑터를 준비합니다. 현재 `KakaoAlimtalkGateway`는 아래 **자체 어댑터 계약**을 호출하며, 특정 딜러사의 실제 API와 같다고 가정하지 않습니다. 실제 딜러를 정하면 이 구현체를 직접 교체해도 됩니다.
3. 서버 환경변수 `KAKAO_ALIMTALK_GATEWAY_URL`(HTTPS), `KAKAO_ALIMTALK_GATEWAY_TOKEN`, `KAKAO_ALIMTALK_TEMPLATE_ID`를 설정합니다.
4. 실기기 수신, 만료/오입력/재전송/발송거부를 확인합니다. 대규모 운영에는 IP 단위 제한, 봇 방지, 딜러 발송 한도·비용 알림도 추가합니다. 서로 다른 계정의 동일 번호 동시 요청에는 현재 번호별 카운트 검사만 있어 완전한 분산 비용 제한을 보장하지 않습니다.

어댑터 요청: Bearer 인증 + `Idempotency-Key: challengeId`, JSON 아래 형식. 정상 접수 시에만 HTTP 2xx와 `{ "accepted": true }`를 반환해야 합니다. `accepted`는 접수 상태이며 실제 기기 수신 여부는 딜러의 전달 결과를 별도 모니터링해야 합니다.

```json
{
  "requestId": "challenge-uuid",
  "channel": "KAKAO_ALIMTALK",
  "templateId": "approved-template",
  "phone": "01012345678",
  "variables": { "code": "6-digit-code", "expiresInSeconds": 300 }
}
```

## 4. 관리자 2명 운영

관리자 계정 수 제한은 없습니다. 기존 관리자가 Customers 화면에서 검증한 두 번째 회원의 역할을 ADMIN으로 바꿀 수 있습니다. 새 계정 2개를 서버 설정으로 생성할 때는 다음을 사용합니다.

- `BOOTSTRAP_ADMIN_ID`, `BOOTSTRAP_ADMIN_PASSWORD`
- `BOOTSTRAP_ADMIN2_ID`, `BOOTSTRAP_ADMIN2_PASSWORD`

각 password는 12자 이상이어야 합니다. 계정별로 다른 값을 사용하고 생성 확인 후 bootstrap 비밀번호 환경변수는 제거해도 됩니다. 설정이 없으면 기본 비밀번호로 계정을 만들지 않습니다. 이미 존재하는 계정의 비밀번호/권한은 이 과정에서 덮어쓰지 않습니다. 관리자 본인의 약관은 본인이 동의합니다.

기존의 첫 회원가입자 또는 `ADMIN_EMAILS` 문자열과 일치하는 가입자에게 관리자 권한을 자동 부여하던 동작은 제거했습니다. 이메일만 입력해 관리자 권한을 획득할 수 있었기 때문입니다. 기존 DB의 ADMIN 역할은 그대로 유지됩니다. `ADMIN_EMAILS`만 설정해 권한을 부여하는 운영 방식은 더 이상 사용하지 마세요.

## 5. 배포 및 남은 이슈

- 신규 테이블 4개와 `app_users.phone_verified_at`이 필요합니다. [MySQL 변경 SQL](sql/auth-integrations.sql)을 검토해 운영 DB에 먼저 반영하세요. 이 작업에서는 실제 운영 DB에 접속하거나 변경하지 않았습니다. 기존 개발 DB에서 Hibernate update로 생성했다면 SQL의 `ADD COLUMN`을 중복 실행하지 마세요.
- 만료 refresh/OAuth 시도와 오래된 인증 요청의 정리 작업이 필요합니다. SQL에 예시를 포함했습니다. 인증 발송의 24시간 제한을 위해 challenge 기록은 최소 24시간 유지합니다.
- 소셜 계정에 기존 비밀번호 계정을 연결하거나, 소셜 재인증을 통한 탈퇴/연결 해제 UI는 이번 로그인 범위에 포함하지 않았습니다. 소셜 계정의 비밀번호 변경 UI는 숨겼으며 탈퇴는 고객센터 문의 안내로 연결합니다. 운영 전 계정 연결/탈퇴 정책과 제공자 unlink 절차를 확정해야 합니다.
- 기존 비밀번호 재설정 이메일은 아직 실제 이메일 발송기가 아닌 로그 기반 구현입니다. 이메일 전달 공급자 연결과 민감한 재설정 링크의 로그 제거가 별도 필요합니다.
- 실제 네이버·카카오 계정 로그인, 실제 알림톡 발송, 운영 도메인 쿠키 정책 검증은 키·외부 설정을 마친 후 진행해야 합니다.

검증: `./gradlew test --tests com.objet.jewelry.auth.AuthFlowsIntegrationTest` 7개 통과. 관리자 bootstrap 별도 단위 테스트 2개도 통과. OAuth state/제공자/브라우저 바인딩과 재사용, 이메일 자동 연결 차단, refresh 회전·재사용·로그아웃·요청 헤더, 관리자 이메일 회원가입의 권한 상승 차단, OTP 일회용·실패 횟수 지속·미설정 발송 차단을 확인했습니다. 클라이언트 production build도 통과했습니다.
