# Marcob. 개발 로드맵 (기획 확정 후)

> 작성: 2026-09-10  
> 기준: [`docs/planning.md`](planning.md)  
> 빈칸 원장: [`docs/gaps-and-planning.md`](gaps-and-planning.md)  
> 인프라(SMTP·HTTPS·라이브 키): [`docs/infra.md`](infra.md)

한 스프린트가 끝나야 다음으로 간다. 2단계(알림톡, 송장 API, 커스텀 결제 등)는 이 문서 맨 아래만 적는다.

---

## 스프린트 1 — 돈·법·죽은 UI

결제 누락과 허위 카피·가짜 버튼을 먼저 없앤다.

| 순서 | 개발 | 기획 | 할 일 | 완료 기준 |
| --- | --- | --- | --- | --- |
| 1.1 | O1 | P-A1 | 토스 **웹훅** `POST /api/payments/webhook`. paymentKey로 주문 찾아 confirm과 동일하게 PAID·재고 유지. 시크릿 검증 | 성공 URL을 안 타도 PAID |
| 1.2 | O1 | P-A1 | 웹훅·confirm **멱등**. 이미 PAID면 그대로 반환 | 두 번 호출해도 재고 이중 차감 없음 |
| 1.3 | O4 O5 | P-E1 P-E3 P-B1 | 페이지 `/terms` `/privacy` `/shipping-returns`. 약관에서 Supabase 삭제, 수탁·취소 정책을 기획문 문장으로 | 푸터에서 열림 |
| 1.4 | O5 | P-E1 | 설정 CMS에 사업자 필드. 푸터 하단 법무 노출 | 값 넣으면 사이트에 보임 |
| 1.5 | C1 U5 | P-C3 P-C1 | 카카오·네이버 버튼·AuthCallback·supabase-js 제거. 푸터 KO·EN·JP 삭제 | 로그인에 이메일만 |
| 1.6 | U6 C8 P-B | P-B2–B4 P-B3 | PDP trust: 14 business days / KR free ship / 24개월 폴리싱 1회. Worldwide·Lifetime 삭제. 배송 국내만 카피 | PDP·체크아웃 요약이 정책과 같음 |
| 1.7 | U6 | P-B5 P-B1 | 각인 입력: 허용 문자만. 각인 시 체크아웃 「교환 불가」 동의 | 한글 각인 저장 안 됨 |
| 1.8 | O7 Q5 | — | `.env.example` 실비밀 제거. 소셜 패키지 정리 | example에 비밀번호 없음 |
| 1.9 | O3 | P-E2 | sitemap·robots·canonical을 `WEB_CLIENT_URL`로 | Render URL 없음 |

## 스프린트 2 — 출고 · 계정 · 탐색

토스 라이브 키·웹훅 대시보드 등록은 **테스트 키가 유지되는 동안 보류**. 코드의 결제 승인 시 `ACCEPTED`만 넣고, PG 실연동은 나중에 한다.

고객이 송장을 따라가고, 비밀번호를 찾을 수 있게 한다.

| 순서 | 개발 | 기획 | 할 일 | 완료 기준 |
| --- | --- | --- | --- | --- |
| 2.1 | C2 | P-A2 | 택배사 코드(CJ/한진/우체국/롯데/로젠) + 운송장으로 **조회 URL** 생성. 주문 상세·어드민에 링크 | 클릭 시 택배 사이트 |
| 2.2 | P-A5 | P-A5 | 결제 승인 시 주문 `ACCEPTED`. 운송장 저장 시 `SHIPPING` | 어드민이 상태만 따로 안 바꿔도 됨 |
| 2.3 | C3 C4 | P-A3 P-A4 | `NotificationService`에 메일 이벤트 3종(결제·출고·취소). **로그.** SMTP는 [`docs/infra.md`](infra.md) | 출고 시 로그에 송장·이메일 |
| 2.4 | P-C4 O8 | P-C4 | `POST /api/auth/forgot` · `POST /api/auth/reset`. 토큰 메일(또는 개발 로그에 링크) | 비밀번호 재설정 가능 |
| 2.5 | U3 U2 | P-D3 | 푸터를 기획 구조로. `/care` 페이지. 홈 저널 섹션 제거 또는 Story만 링크 | 빈 링크 없음 |
| 2.6 | U4 | — | 알 수 없는 경로는 홈이 아니라 **404**. 상품 없음과 동일 톤 | `/no-such` 가 404 |
| 2.7 | C7 | — | 재고 차감 `@Lock(PESSIMISTIC_WRITE)` 또는 동등 | 동시 주문에 음수 재고 없음 |

## 스프린트 3 — 고시 · 커스텀 메모 · 운영 다듬기

코드로 끝나는 일. HTTPS destination·SMTP·토스 라이브는 [`docs/infra.md`](infra.md)로 빼 두었다.

| 순서 | 개발 | 기획 | 할 일 | 완료 기준 |
| --- | --- | --- | --- | --- |
| 3.1 | 고시 | P-E 상품고시 | 상품에 중량·순도 등 선택 필드. PDP 고시 표. 기본값 「수작업으로 피스별 상이」 | PDP 하단에 표 |
| 3.2 | C6 | P-D1 | 커스텀 어드민에 견적 금액·기간 메모. 고객 화면은 상태만 | 결제 연결 없음 |
| 3.3 | U1 P-D4 | P-D4 | 뉴스레터 어드민 **CSV 내보내기** | 구독 이메일을 받음 |
| 3.4 | O2 | P-E2 | `vercel.json`에 가짜 https 도메인을 넣지 않음. IP 제거 절차는 README·infra | 문서와 현재 http IP가 일치 |
| 3.5 | O6 Q2 | — | 웹훅 페이로드·재고 락 어노테이션·고시 기본값·CSV 이스케이프 테스트 | `./gradlew test` 통과 |
| 3.6 | Q1 | — | README를 JWT·Vercel·EC2·로드맵으로 갱신 | 구 Render/Supabase 절차 삭제 |

## 스프린트 4 — 품질

| 순서 | 개발 | 할 일 | 완료 기준 |
| --- | --- | --- | --- |
| 4.1 | Q3 | GitHub Actions: client build + server test | `.github/workflows/ci.yml` |
| 4.2 | Q4 | 앱 로그에 결제/웹훅 실패 경고. 외부 APM은 선택 | confirm·웹훅 실패가 warn/error |
| 4.3 | Q6 | 어드민 localStorage는 **마지막 성공 API 스냅샷**(실패 폴백). 쓰기 경로는 API | 비로그인 로컬 저장이 스토어에 안 섞임 |
| 4.4 | O6 | prod `ddl-auto=validate`는 **백업 확인 후** env로. 지금은 update + 기동 경고 | 문서·로그. 기본값 유지 |

---

## 화면 · API 추가분 (스프린트와 맞춤)

### 신규 라우트

| 경로 | 스프린트 | 내용 |
| --- | --- | --- |
| `/terms` | 1 | 이용약관 |
| `/privacy` | 1 | 개인정보 |
| `/shipping-returns` | 1 | 배송·취소·교환 |
| `/care` | 2 | 착용·폴리싱·A/S |
| `/auth/reset` | 2 | 비밀번호 재설정 |
| 404 | 2 | 없는 경로 |

### 신규·변경 API

| API | 스프린트 |
| --- | --- |
| `POST /api/payments/webhook` | 1 |
| `POST /api/auth/forgot`, `POST /api/auth/reset` | 2 |
| 설정 CMS 필드 확장 (사업자, 호스팅명) | 1 |
| `GET /api/admin/newsletter.csv` | 3 |
| 커스텀 PATCH에 `quoteAmount`, `etaNote` | 3 |
| 상품 고시 필드 | 3 |

### 설정(`settings`)에 추가할 키

`legalName`, `ceoName`, `businessAddress`, `businessPhone`, `businessNumber`, `mailOrderNumber`, `mailOrderOffice`, `hostingProvider`, `asPhone`

---

## 명시적으로 하지 않는 개발 (2단계)

기획서 §4와 같음. 요청이 오기 전에는 구현하지 않는다.

- 카카오 알림톡, 솔라피/알리고
- 대한통운 전자송장 API
- 카카오 로그인, 게스트 체크아웃
- 커스텀 계약금 토스 결제
- 저널 CMS, 뉴스레터 자동 발송
- 해외 배송비, 세트 할인
- 가입 이메일 인증, SSR

---

## 권장 착수 순서 (바로 다음 커밋부터)

1. 약관·정책 페이지 + 푸터 링크 + 소셜/언어 가짜 UI 제거 (코드만으로 가능)  
2. 토스 웹훅  
3. 사업자 설정 필드  
4. 송장 조회 링크 + 상태 자동화  
5. 비밀번호 찾기  
6. 고시·CSV·README (스프린트 3)  
7. CI·결제 로그·어드민 캐시 (스프린트 4)

SMTP·API HTTPS·토스 라이브 키·`ddl-auto=validate` 전환은 [`docs/infra.md`](infra.md).
