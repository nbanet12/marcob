-- Public product number for URLs (/shop/{idx})
alter table public.products add column if not exists idx bigint;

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
alter table public.products alter column idx set not null;

create unique index if not exists idx_products_idx on public.products(idx);
