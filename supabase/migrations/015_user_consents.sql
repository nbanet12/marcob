-- Signup consent timestamps (service terms, privacy collection, third-party sharing).
alter table public.app_users add column if not exists agreed_terms_at timestamptz;
alter table public.app_users add column if not exists agreed_privacy_at timestamptz;
alter table public.app_users add column if not exists agreed_third_party_at timestamptz;
