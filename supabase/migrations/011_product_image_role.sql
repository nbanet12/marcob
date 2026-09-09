-- Swipe(gallery) vs detail image lists on PDP
alter table public.product_images
  add column if not exists role varchar(16);

update public.product_images
set role = case when sort_order = 0 then 'gallery' else 'detail' end
where role is null or role = '';

alter table public.product_images
  alter column role set default 'gallery';

update public.product_images set role = 'gallery' where role is null;

alter table public.product_images
  alter column role set not null;
