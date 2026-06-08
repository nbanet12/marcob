-- 다중 이미지 + 오픈 예약 (JPA ddl-auto=update 와 병행 가능)

alter table public.products
  add column if not exists publish_at timestamptz;

create table if not exists public.product_images (
  product_id varchar(120) not null references public.products(id) on delete cascade,
  sort_order int not null,
  url varchar(1024) not null,
  ratio varchar(16) default '4/5',
  label varchar(64) default '',
  primary key (product_id, sort_order)
);

create index if not exists idx_products_publish_at on public.products(publish_at);
