# 구현 체크리스트

- [x] Supabase Postgres 연동 (USE_LOCAL_DB 제거)
- [x] products / product_sizes / product_images / publish_at
- [x] 사이즈 쉼표 입력 (sizesInput raw 문자열)
- [x] PDP 슬롯별 다중 이미지 (4/5, 1/1, 16/9)
- [x] 오픈 예약 publish_at — 미래 시각이면 샵 비노출

## Supabase SQL (순서대로 실행)
1. `001_app_users.sql`
2. `002_products.sql`
3. `003_storage_product_images.sql`
4. `004_product_images_publish.sql`