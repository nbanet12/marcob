-- Marcob. app profile (roles). Auth users live in Supabase Auth (auth.users).
create table if not exists public.app_users (
  id uuid primary key,
  email varchar(320) not null unique,
  name varchar(255) not null,
  role varchar(20) not null check (role in ('USER', 'ADMIN')),
  created_at timestamptz not null default now()
);

create index if not exists idx_app_users_email on public.app_users (email);
