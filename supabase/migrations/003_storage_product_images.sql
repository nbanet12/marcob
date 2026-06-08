-- Supabase Storage bucket for product images
-- Run in Supabase Dashboard → SQL Editor (전체 선택 후 Run)

-- 1) 버킷 생성 (public = 스토어프론트에서 이미지 URL 직접 로드)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

-- 2) 공개 읽기 정책
--    ※ CREATE POLICY IF NOT EXISTS 는 PostgreSQL에서 지원하지 않음 → DROP 후 CREATE
drop policy if exists "Public read product images" on storage.objects;

create policy "Public read product images"
on storage.objects
for select
to public
using (bucket_id = 'product-images');

-- 업로드는 Spring Boot가 service_role 키(VITE_SUPABASE_SECRET_KEY)로 수행 → RLS 우회
-- 별도 INSERT 정책 불필요
