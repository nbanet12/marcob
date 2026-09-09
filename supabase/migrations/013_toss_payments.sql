-- Toss Payments fields on orders
alter table public.orders
  add column if not exists from_cart boolean not null default false,
  add column if not exists payment_key varchar(200),
  add column if not exists payment_method varchar(40),
  add column if not exists paid_at timestamptz;

alter table public.orders drop constraint if exists orders_payment_status_check;

alter table public.orders
  add constraint orders_payment_status_check
  check (payment_status in ('PENDING', 'PAID', 'FAILED', 'CANCELED', 'REFUNDED'));
