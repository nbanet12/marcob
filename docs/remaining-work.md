# 아직 진행이 필요한 작업

코드로 끝나지 않고, 콘솔·키·계약·운영 확인이 남은 항목만 모았다. 상세 절차는 [적용 가이드](requirements-setup.md).

로컬에서 이미 확인된 것: 네이버·카카오 로그인, 사업자·통신판매 푸터 표시(`2026-경기양주-2948`), 비회원 구매·주문조회.

## 콘솔·환경변수만 넣으면 켜지는 것

| 항목 | 지금 | 해야 할 일 |
| --- | --- | --- |
| 네이버·카카오 로그인 (운영) | 로컬 로그인 확인됨. 운영 callback은 아직 별도 | 개발자센터에 `https://www.marcobco.com/api/auth/oauth/{naver\|kakao}/callback` 등록. API env의 Client ID·Secret·Redirect URI·`WEB_CLIENT_URL`을 그 주소로 맞추고 재시작. 네이버는 실서비스 전 검수 |
| Google Analytics | 측정 ID 없음. 코드는 ID가 있을 때만 로드 | GA4 웹 스트림(`https://www.marcobco.com`) 생성. Vercel `VITE_GA_MEASUREMENT_ID=G-…` 후 재배포. 향상된 측정 자동 수집은 끔 |
| 검색 등록 | sitemap·robots·메타는 구현됨 | origin 맞춘 뒤 배포본에서 `/sitemap.xml`·상품 HTML 확인. Search Console·네이버 서치어드바이저에 사이트맵 제출 |
| 관리자 2명 | 두 번째 bootstrap 계정은 비어 있음 | `BOOTSTRAP_ADMIN2_*` 로 생성하거나, 기존 회원을 `/admin/customers`에서 ADMIN으로 승격 |
| 자동로그인 (운영) | 코드 있음 | 운영 HTTPS에서 `AUTH_COOKIE_SECURE=true`, `JWT_SECRET` 유지. 「로그인 유지」 후 탭을 닫았다 열어 확인 |
| 토스 테스트 → 라이브 | 테스트 키 사용 중. 사업자·통신판매 표시는 채워짐 | 대시보드 웹훅 `https://www.marcobco.com/api/payments/webhook`. 테스트 결제·실패·취소 후 라이브 키로 교체 |
| 기존 상품 이미지 | 새 업로드만 자동 압축 | `/admin/products`에서 큰 원본을 다시 올려 교체 |
| 운영 DB | 로컬은 기동 시 일부 패치. 운영 SQL은 아직 안 돌림 | 백업 후 [인증 SQL](sql/auth-integrations.sql), [상품·장바구니](../server/db/20260918_product_options.sql), [비회원](../server/db/20260923_guest_checkout.sql) |

## 코드나 계약이 더 필요한 것

| 항목 | 이유 |
| --- | --- |
| 카카오톡 인증번호 | 로그인 키로는 발송 불가. 알림톡 채널·딜러·승인 템플릿이 필요하고, 딜러 API가 우리 JSON과 다르면 `KakaoAlimtalkGateway` 수정 |
| 비밀번호 재설정·주문 메일 | `MAIL_*` 자리만 있음. 실제 발송은 서버 로그 |
| 비회원 주문번호 안내 | 이메일·알림톡 발송은 아직 없음. 조회는 주문번호·이름·연락처로 가능 |
| API HTTPS | 프런트는 Vercel HTTPS. API rewrite는 아직 EC2 HTTP. 인증서 후 `vercel.json` 변경 |

## 정책이 정해져야 하는 것

예약 만료, 서버를 늘릴 때의 SSE, 동시 편집 충돌, 실명 본인확인, 소셜 계정 셀프 탈퇴, 재질·보석별 재고. 내용은 [남은 이슈](requirements-issues.md)에 있다. 오픈 전에 꼭 정할 항목은 아니다.
