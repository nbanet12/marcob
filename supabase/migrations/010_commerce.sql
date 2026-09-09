-- E-commerce schema: sort order, collections, display placements,
-- orders/cart/wishlist, inquiries & custom requests.
-- Tables are JPA-managed (ddl-auto=update); this migration exists so the
-- schema can be reviewed/replayed independently of the app boot process.

-- ---------------------------------------------------------------------------
-- Products: explicit sort order
-- ---------------------------------------------------------------------------
alter table public.products
  add column if not exists sort_order int not null default 0;

create index if not exists idx_products_sort_order on public.products(sort_order);

-- ---------------------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------------------
create table if not exists public.collections (
  id varchar(60) primary key,
  n varchar(10),
  year varchar(10),
  season varchar(10),
  title varchar(255) not null,
  pieces int not null default 0,
  tone varchar(20),
  kind varchar(20),
  palette text[],
  status varchar(20),
  sub varchar(1024),
  sort_order int not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_collections_visible on public.collections(visible);

create table if not exists public.collection_products (
  collection_id varchar(60) not null references public.collections(id) on delete cascade,
  product_id varchar(120) not null references public.products(id) on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, product_id)
);

create index if not exists idx_collection_products_collection on public.collection_products(collection_id);

-- ---------------------------------------------------------------------------
-- Display placements (curated slots on MAIN / RECOMMEND / SHOP pages)
-- ---------------------------------------------------------------------------
create table if not exists public.display_placements (
  id uuid primary key default gen_random_uuid(),
  page varchar(20) not null check (page in ('MAIN', 'RECOMMEND', 'SHOP')),
  layer varchar(40) not null,
  product_id varchar(120) not null references public.products(id) on delete cascade,
  sort_order int not null default 0,
  unique (page, layer, product_id)
);

create index if not exists idx_display_placements_page on public.display_placements(page);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  ref varchar(40) not null unique,
  user_id uuid not null references public.app_users(id),
  customer_name varchar(255) not null,
  customer_email varchar(320),
  customer_phone varchar(40),
  shipping_name varchar(255) not null,
  shipping_phone varchar(40) not null,
  shipping_address varchar(1024) not null,
  shipping_memo varchar(1024),
  status varchar(20) not null default 'PLACED'
    check (status in ('PLACED', 'ACCEPTED', 'IN_PRODUCTION', 'SHIPPING', 'DELIVERED', 'CANCELLED', 'REFUNDED')),
  payment_status varchar(20) not null default 'PENDING'
    check (payment_status in ('PENDING', 'PAID', 'REFUNDED')),
  tracking_number varchar(60),
  carrier varchar(60),
  shipped_at timestamptz,
  notified_shipped boolean not null default false,
  note varchar(1024),
  total_amount bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id varchar(120) not null,
  product_idx bigint,
  product_name varchar(255) not null,
  product_ref varchar(32),
  size_label varchar(32),
  unit_price bigint not null,
  quantity int not null
);

create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_product on public.order_items(product_id);

-- ---------------------------------------------------------------------------
-- Cart & wishlist
-- ---------------------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  product_id varchar(120) not null references public.products(id) on delete cascade,
  size_label varchar(32),
  quantity int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, size_label)
);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  product_id varchar(120) not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- ---------------------------------------------------------------------------
-- Inquiries & custom requests
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  type varchar(20) not null check (type in ('GENERAL', 'PRODUCT', 'REFUND', 'CANCEL', 'EXCHANGE', 'AS')),
  product_id varchar(120) references public.products(id),
  order_id uuid references public.orders(id),
  subject varchar(255) not null,
  body varchar(4000) not null,
  status varchar(20) not null default 'OPEN' check (status in ('OPEN', 'ANSWERED', 'CLOSED')),
  admin_reply varchar(4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inquiries_user on public.inquiries(user_id);

create table if not exists public.custom_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  title varchar(255) not null,
  description varchar(4000) not null,
  status varchar(20) not null default 'SUBMITTED'
    check (status in ('SUBMITTED', 'REVIEWING', 'IN_PROGRESS', 'DONE', 'REJECTED')),
  admin_note varchar(4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_custom_requests_user on public.custom_requests(user_id);
