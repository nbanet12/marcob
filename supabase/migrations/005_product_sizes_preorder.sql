-- 사이즈별 재고, 프리오더, 오픈 전 샵 노출

alter table public.product_sizes
  add column if not exists quantity int not null default 0;

alter table public.products
  add column if not exists pre_order boolean not null default false;

alter table public.products
  add column if not exists show_before_open boolean not null default false;
