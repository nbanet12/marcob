-- products 테이블·관련 스키마 일괄 동기화 (004~007 누락 시 복구)

alter table public.products
  add column if not exists publish_at timestamptz;

alter table public.products
  add column if not exists pre_order boolean not null default false;

alter table public.products
  add column if not exists show_before_open boolean not null default false;

alter table public.products
  add column if not exists pre_order_start_at timestamptz;

alter table public.products
  add column if not exists pre_order_end_at timestamptz;

alter table public.products
  add column if not exists idx bigint;

update public.products p
set idx = sub.row_num
from (
  select id, row_number() over (order by name asc, id asc) as row_num
  from public.products
) sub
where p.id = sub.id and p.idx is null;

create sequence if not exists products_idx_seq;
select setval(
  'products_idx_seq',
  coalesce((select max(idx) from public.products), 0)
);

alter table public.products alter column idx set default nextval('products_idx_seq');

do $$
begin
  if exists (
    select 1 from public.products where idx is null limit 1
  ) then
    raise exception 'products.idx backfill incomplete';
  end if;
  alter table public.products alter column idx set not null;
exception
  when others then
    null;
end $$;

create unique index if not exists idx_products_idx on public.products(idx);
create index if not exists idx_products_publish_at on public.products(publish_at);
create index if not exists idx_products_pre_order_end on public.products(pre_order_end_at);

create table if not exists public.product_images (
  product_id varchar(120) not null references public.products(id) on delete cascade,
  sort_order int not null,
  url varchar(1024) not null,
  ratio varchar(16) default '4/5',
  label varchar(64) default '',
  primary key (product_id, sort_order)
);

alter table public.product_sizes
  add column if not exists quantity int not null default 0;
