-- Marcob. catalog products (JPA-managed; mirrors ProductEntity)
create table if not exists public.products (
  id varchar(120) primary key,
  name varchar(255) not null,
  ref varchar(32) not null,
  price bigint not null,
  tone varchar(20) not null,
  kind varchar(20) not null,
  cat varchar(40) not null,
  mat varchar(255) not null,
  edition varchar(40) not null,
  stock_new boolean,
  visible boolean not null default true,
  image_url varchar(1024),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_sizes (
  product_id varchar(120) not null references public.products(id) on delete cascade,
  sort_order int not null,
  size_label varchar(32) not null,
  primary key (product_id, sort_order)
);

create index if not exists idx_products_visible on public.products(visible);
