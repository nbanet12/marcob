# Marcob. 인프라 · 운영 계정 백로그

> 작성: 2026-09-10  
> 코드 스프린트와 분리한다. 여기는 **DNS, TLS, 벤더 계약, 대시보드, 시크릿**처럼 저장소만으로는 끝나지 않는 일.

앱 기능은 [`docs/dev-roadmap.md`](dev-roadmap.md). 기획 문장은 [`docs/planning.md`](planning.md).

스프린트 2까지 알림·비밀번호 재설정·웹훅 **코드는 있다.** 아래가 비어 있으면 그 코드는 로그이거나 테스트 키로만 돈다.

---

## 지금 코드가 하는 일 / 인프라가 해야 하는 일

| 영역 | 코드 | 인프라가 없으면 |
| --- | --- | --- |
| 비밀번호 재설정 | `POST /api/auth/forgot` · `/auth/reset` | 재설정 링크가 **서버 로그**에만 찍힘 |
| 결제·출고·취소 안내 | `NotificationService` | 동일, 로그뿐. 고객 메일 없음 |
| 토스 웹훅 | `POST /api/payments/webhook` (조회 검증·멱등) | 테스트 키. 대시보드 URL·라이브 키 없음 |
| API 프록시 | `client/vercel.json`이 EC2 `http://` IP | 브라우저·혼합콘텐츠·인증서 이슈 |
| 뉴스레터 | 구독 저장 + 어드민 CSV | 발송 도구(ESP) 없음 |
| 송장 | 택배사 선택 + 조회 링크 | 전자송장 계약·API 없음 |
| 상품고시 A/S 전화 | 설정 `asPhone` | 운영자가 번호를 넣기 전엔 이메일만 |

---

## 1. 반드시 운영에서 풀 것 (판매 오픈 전)

가짜 도메인·가짜 사업자번호를 코드에 넣지 않는다. 값이 생기면 env와 어드민 설정에만 넣는다.

### 1.1 SMTP (트랜잭셔널 메일)

**왜 인프라인가.** 발신 도메인, SPF/DKIM, 벤더 계정, 일일 한도가 앱 코드보다 먼저다.

| 항목 | 권장 |
| --- | --- |
| 용도 | 비밀번호 재설정, 결제 완료, 출고(송장), 취소 |
| 후보 | Amazon SES (같은 AWS), Resend, 네이버 클라우드 아웃바운드 |
| 발신 | `noreply@<공개도메인>` 또는 `hello@<공개도메인>` |
| DNS | SPF, DKIM, (가능하면) DMARC |
| env (아직 미배선) | `MAIL_HOST` `MAIL_PORT` `MAIL_USERNAME` `MAIL_PASSWORD` `MAIL_FROM` |

코드 연결은 SMTP 계정이 생긴 뒤 한 스프린트. 그 전까지 `LoggingNotificationService`와 forgot 로그를 유지한다.

알림톡/SMS는 이 항목이 아니다. 아래 2.1.

### 1.2 공개 HTTPS · API 도메인

**왜 인프라인가.** 인증서, DNS, 보안그룹, Vercel rewrite 실값이 필요하다.

현재 `client/vercel.json` destination은 EC2 퍼블릭 DNS의 **`:8080` HTTP** 이다. 공개 스토어 주소가 정해지기 전에 https 호스트를 가정해 넣지 않는다.

오픈 체크리스트:

1. API용 호스트 (`api.<도메인>` 또는 동일 호스트 리버스 프록시)
2. TLS (Caddy / nginx / ALB). HTTP 80은 443으로만
3. `vercel.json` rewrite를 `https://<api-host>/api/:path*` 로 교체 (sitemap·robots 포함)
4. `WEB_CLIENT_URL` = 공개 프론트 오리진 하나
5. `CORS_ALLOWED_ORIGINS`에 그 오리진
6. EC2 보안그룹: 80/443만 공개, 8080은 로컬/프록시 뒤

로컬 Vite는 `/api`를 `localhost:8080`으로 프록시하므로 vercel.json을 안 탄다.

### 1.3 토스 라이브 키 · 웹훅 등록

**왜 인프라인가.** 사업자·통신판매 표시, 토스 계약, 대시보드 URL 등록.

| 항목 | 상태 |
| --- | --- |
| 웹훅 코드 | 있음. paymentKey 조회 검증, 이미 PAID면 재고 유지 |
| 테스트 키 | `.env` / 토스 개발자센터. 실결제 검증 보류 |
| 라이브 키 | 푸터 사업자·통신판매가 채워진 뒤 |
| 대시보드 | 공개 API가 HTTPS인 뒤 `https://<api>/api/payments/webhook` 등록 |

라이브 전환 시 `TOSS_CLIENT_KEY` `TOSS_SECRET_KEY`만 교체한다. 웹훅 시크릿 헤더가 필요하면 그때 env를 추가한다.

### 1.4 사업자 · 통신판매 실값

어드민 설정 필드는 있다. 빈칸이면 카피에 「등록 준비 중」을 쓰지 않고, **라이브 키를 넣지 않는다.**

- 상호, 대표, 사업장 주소, 전화, 이메일
- 사업자등록번호
- 통신판매업 신고번호 · 신고기관
- 상품고시 A/S 전화 (`asPhone`). 없으면 이메일만

### 1.5 시크릿 · 백업

| 항목 | 할 일 |
| --- | --- |
| `JWT_SECRET` | 32바이트 이상 난수. 기본값으로 프로덕션 금지. 순환 시 기존 세션 무효 |
| `BOOTSTRAP_ADMIN_PASSWORD` | 최초 부트스트랩 후 폐기·순환 |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob. 레포·이미지에 커밋 금지 |
| RDS | 자동 백업·유지 기간, 스냅샷 복구 한 번 확인 |
| prod `ddl-auto` | 코드 기본은 `update`. 백업 확인 후 env로 `validate` |
| `.env` | gitignore. example만 커밋 |

`ddl-auto=validate`로 바꾸는 절차 (앱 기본값을 바꾸지 않는다):

1. RDS 스냅샷이 있고, 한 번 복구해 본 적 있는지 확인
2. 스테이징에서 `SPRING_JPA_HIBERNATE_DDL_AUTO=validate`로 기동, 스키마 오류 없으면
3. 프로덕션에 같은 env를 넣고 재시작
4. 기동 로그에 `prod ddl-auto=update` warn이 사라지는지 확인

아직 백업을 안 봤으면 `update`를 유지한다. prod 프로필에서 validate가 아니면 서버가 기동 시 warn을 남긴다.

---

## 2. 나중에 (계약·심사가 선행)

스프린트에 넣지 않는다. 요청이 오면 기획서 §4와 맞춰 연다.

### 2.1 알림톡 / SMS

카카오 비즈니스 채널, 템플릿 심사, 솔라피·알리고 등. 단가·발신번호. 메일(1.1)과 별개.

### 2.2 전자송장 API

대한통운 등 계약 후 운송장 자동 발행. 지금은 어드민 수동 입력 + 조회 URL.

### 2.3 뉴스레터 ESP

스티비·메일리 등. CSV는 앱에서보낸다. 구독 수집을 유지한 채 외부로 보내면 된다.

### 2.4 커스텀 계약금 결제

견적 금액은 어드민 메모다. 토스 결제 파이프는 계약금 정책이 생긴 뒤.

---

## 3. env 자리만 비워 둔 것

코드가 아직 읽지 않는다. 계정이 생기면 여기에 적고 배선 스프린트를 연다.

```
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=

# 공개 전환 시
# WEB_CLIENT_URL=https://<store>
# CORS_ALLOWED_ORIGINS=https://<store>
# TOSS_* 라이브 키
```

`client/vercel.json`의 http IP는 인증서가 붙기 전까지 유지한다.
