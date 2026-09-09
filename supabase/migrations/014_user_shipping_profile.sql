-- Member contact + default shipping address used at checkout.
alter table public.app_users add column if not exists phone varchar(40);
alter table public.app_users add column if not exists default_zip varchar(10);
alter table public.app_users add column if not exists default_address varchar(512);
alter table public.app_users add column if not exists default_address_detail varchar(255);
