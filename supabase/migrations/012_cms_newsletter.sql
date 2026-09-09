-- CMS JSON documents + newsletter subscribers
create table if not exists public.site_content (
  id varchar(40) primary key,
  payload text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key,
  email varchar(320) not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_newsletter_email on public.newsletter_subscribers (email);
