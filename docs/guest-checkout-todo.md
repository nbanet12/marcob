# 비회원 구매 — 작업 목록

결정된 범위: 장바구니+바로구매, 각인 허용, 로그인해도 카트 유지(합치기), 결제 후 가입 유도 없음. 주문번호는 완료 화면에 표시. 이메일·알림톡 발송은 후속.

## 완료

- [x] 손님 쿠키 `marcob-guest` + `ShopActor`
- [x] `cart_items`/`orders`에 `guest_key`, `user_id` nullable, 로그인 시 카트 합치기
- [x] PDP·세트·장바구니·체크아웃 로그인 강제 제거 (위시리스트는 회원)
- [x] 비회원 주문/결제, Toss `customerKey`, 결제 전 약관 동의
- [x] 결제 완료 화면에 주문번호, `/orders/lookup` 주문번호 조회
- [x] 관리자 주문 목록 비회원 표시

## 후속

- [ ] 주문번호 이메일·알림톡 발송
- [ ] 개인정보 처리방침에 비회원 주문 보관 기간 명시
- [ ] 통신판매업 번호가 생기면 푸터에 추가

운영 DB는 `user_id` NOT NULL을 풀어야 한다. 서버 기동 시 패치를 시도하고, 필요하면 [`server/db/20260923_guest_checkout.sql`](../server/db/20260923_guest_checkout.sql)을 확인한다.
