-- 프리오더 접수 기간

alter table public.products
  add column if not exists pre_order_start_at timestamptz;

alter table public.products
  add column if not exists pre_order_end_at timestamptz;

create index if not exists idx_products_pre_order_end on public.products(pre_order_end_at);
