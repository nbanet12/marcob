-- 상품 목록 조회·정렬 가속 (visible + name, name 단독)

create index if not exists idx_products_name on public.products(name);

create index if not exists idx_products_visible_name on public.products(visible, name);
