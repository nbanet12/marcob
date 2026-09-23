# 추가 필요사항과 남은 이슈

코드 구현 현황은 [requirements-progress.md](requirements-progress.md)를 참고한다. 비회원 구매 작업 목록은 [guest-checkout-todo.md](guest-checkout-todo.md).

소셜 로그인, 알림톡, GA, SEO처럼 **코드는 있고 콘솔·키·환경변수만 넣으면 되는 작업**은 [적용 가이드](requirements-setup.md)에 모았다. 이 파일에는 배포 순서와, 아직 정책/추가 구현이 필요한 이슈만 둔다.

비밀 키·실제 비밀번호는 Markdown이나 Git에 넣지 않는다.

## 적용 가이드로 옮긴 항목

| 항목 | 문서 |
| --- | --- |
| 공개 도메인 · CORS | [§1](requirements-setup.md#1-공개-도메인--cors) |
| 네이버 로그인 | [§2](requirements-setup.md#2-네이버-로그인) |
| 카카오 로그인 | [§3](requirements-setup.md#3-카카오-로그인) |
| 카카오톡 인증번호 | [§4](requirements-setup.md#4-카카오톡-인증번호-알림톡) |
| GA4 | [§5](requirements-setup.md#5-google-analytics-4) |
| SEO · 검색 등록 | [§6](requirements-setup.md#6-seo--검색-등록) |
| 관리자 2명 | [§7](requirements-setup.md#7-관리자-2명) |
| 운영 DB 스키마 | [§8](requirements-setup.md#8-운영-db-스키마) |
| 자동로그인 · 쿠키 | [§9](requirements-setup.md#9-자동로그인-세션-쿠키) |
| 토스 결제 | [§10](requirements-setup.md#10-토스-결제) |
| 기존 이미지 재압축 | [§11](requirements-setup.md#11-기존-이미지-재압축) |

SMTP 메일 발송, 알림톡 딜러 API가 우리 계약과 다를 때, API HTTPS는 코드 배선 또는 인프라가 더 필요하다. [적용 가이드 하단](requirements-setup.md#아직-env만으로는-안-켜지는-것), [infra.md](infra.md).

## 배포 순서

1. 운영 DB 백업과 현재 스키마를 확인한다. API 쓰기를 멈춘 상태에서 SQL을 적용한다. **이 작업에서는 운영 DB에 적용하지 않았다.** 상세는 [적용 가이드 §8](requirements-setup.md#8-운영-db-스키마).
   - [인증 변경 SQL](sql/auth-integrations.sql)
   - [상품/장바구니/주문 변경 SQL](../server/db/20260918_product_options.sql)
   - [비회원 장바구니·주문 SQL](../server/db/20260923_guest_checkout.sql)
2. SQL은 기존 스키마용 일회성 변경이다. 개발 환경에서 `ddl-auto=update`가 이미 만든 열을 중복 추가하지 않는다. MySQL의 UUID·boolean 타입과 `products.id`의 문자셋/콜레이션도 확인한다.
3. 백엔드와 프런트를 함께 배포한다. 서버 `WEB_CLIENT_URL`, 프런트 `VITE_PUBLIC_ORIGIN`, OAuth callback을 같은 공개 서비스에 맞춘다. `ADMIN_EMAILS`만으로 신규 계정 권한을 부여하던 방식은 제거했으므로 명시적인 관리자 생성을 사용한다.
4. 두 관리자 브라우저에서 변경 반영, 편집 중 보호, 커스텀 OFF 직접 접근 차단, 옵션별 가격, 재고 1개 동시 주문을 확인한다. SSE는 프록시의 buffering/timeout도 검증한다.
5. 실제 소셜 로그인, 실제 카카오톡 수신, Toss 테스트 결제·실패·취소, GA 이벤트, 검색 미리보기·HTTP 상태를 확인한다. 검증 후 운영키로 전환한다.

## 운영 정책 또는 후속 구현이 필요한 이슈

아래는 환경변수만으로 끝나지 않는다. 운영 결정이나 추가 코드가 필요하다.

| 이슈 | 현재 처리 및 영향 | 필요한 결정/후속 작업 |
| --- | --- | --- |
| 미결제 재고 예약 만료 | 주문 생성 때 예약하고 실패/취소/같은 회원의 새 주문에서 복구. 창을 닫은 예약은 자동 만료하지 않음 | 예약 제한시간, 만료 작업, 늦은 결제 승인 경쟁 처리 |
| 엄격한 전역 선착순 | 현재 단일 프로세스 대기열. DB 잠금은 다른 서버와도 초과 판매를 막지만 전역 FIFO는 아님 | 필요 시 공통 시퀀스·내구성 큐·멱등키·워커 복구 설계 |
| 여러 API 인스턴스의 SSE | 현재 같은 프로세스에 연결된 관리자에게 실시간 전파 | 서버 확장 시 공유 pub/sub 필요 |
| 같은 레코드 동시 편집 | 새 소식은 수신하고 작성 중 draft는 유지. 저장 충돌까지 막지는 않음 | version 기반 낙관적 잠금/충돌 안내 필요 |
| 본인확인의 의미 | 구현은 휴대폰 번호 접근 확인. 실명·CI/DI·통신사 가입자 일치를 확인하지 않음 | 실명 본인확인이 필요하면 별도 공급자/범위 결정 |
| 소셜 계정 연결/탈퇴 | 기존 이메일 계정 자동 연결 금지, 소셜 계정 탈퇴는 문의 안내 | 제공자 unlink·재인증·셀프 탈퇴 절차 확정 |
| 장기 세션/인증 이력 | 만료 시 사용은 차단하지만 오래된 DB 기록은 남음 | 문서의 정리 SQL을 운영 스케줄에 연결 |
| 재질/보석별 재고 | 현재 동일 상품·사이즈 재고를 공유 | 조합별 재고가 필요하면 SKU 모델 확장 |
| 기존 메일 발송 | 기존 비밀번호 재설정·주문 알림의 실제 SMTP 연결은 별도 | 기존 [인프라 문서](infra.md)와 인증 문서의 로그 관련 이슈 확인 |

## 검증 범위 제한

H2 기반 자동/HTTP 검증은 통과했지만 운영 MySQL 마이그레이션 실행, 배포된 프록시의 SSE 유지, Vercel 함수 패키징, 실제 OAuth·알림톡·GA·Toss 연결 및 브라우저별 시각 검증은 별도로 필요하다. 콘솔·env 절차는 [적용 가이드](requirements-setup.md)에 있다.
