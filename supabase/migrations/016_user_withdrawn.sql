-- Soft-close accounts: keep the row for order history, block login.
alter table public.app_users
  add column if not exists withdrawn_at timestamptz;
