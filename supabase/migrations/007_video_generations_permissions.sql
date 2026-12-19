-- VideoMelo AI fix: "permission denied for table video_generations".
-- Run AFTER 001-006 in Supabase SQL Editor. Idempotent; preserves all data.
--
-- Root cause: video_generations was created in 001 via the SQL Editor
-- without table privileges for the `authenticated` role. Migration 005
-- restored grants for profiles/credit_wallets/credit_transactions but
-- omitted video_generations, so signed-in users were denied at the grant
-- level before RLS policies were even evaluated (Studio demo insert and
-- My Videos select both failed). RLS itself was already enabled in 001.
--
-- This migration does NOT disable RLS and does NOT make the table public:
-- anon gets nothing, authenticated users can only insert their own
-- zero-credit demo rows and read their own rows, only the owner-admin
-- (public.is_admin(), JWT email check from 005) can read/update/delete
-- across users, and the server-side service_role (Shotstack routes in
-- src/app/api/video/*, key only in Vercel server env, never in frontend
-- code) keeps full access for status polling/refunds.

alter table public.video_generations enable row level security;

-- Table privileges (RLS policies below still restrict every row)
revoke all on public.video_generations from public, anon;
grant select, insert, update, delete on public.video_generations to authenticated;
grant all on public.video_generations to service_role;

-- Policies: own records only; admin across users; no user update/delete.
drop policy if exists "own generations select" on public.video_generations;
create policy "own generations select" on public.video_generations
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "own generations insert" on public.video_generations;
create policy "own generations insert" on public.video_generations
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and coalesce(credits_charged, 0) = 0
    and coalesce(status, 'demo') = 'demo'
    and video_url is null
  );

drop policy if exists "admin generations update" on public.video_generations;
create policy "admin generations update" on public.video_generations
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin generations delete" on public.video_generations;
create policy "admin generations delete" on public.video_generations
  for delete to authenticated
  using (public.is_admin());

-- My Videos / dashboard lookup
create index if not exists video_gen_user_created_idx
  on public.video_generations(user_id, created_at desc);

-- Verify after running (expect: authenticated select/insert/update/delete,
-- service_role all, no anon; relrowsecurity = true; 4 policies above):
--   select grantee, privilege_type from information_schema.role_table_grants
--    where table_schema='public' and table_name='video_generations'
--    order by grantee, privilege_type;
--   select relrowsecurity from pg_class where oid='public.video_generations'::regclass;
--   select policyname, cmd, roles from pg_policies
--    where schemaname='public' and tablename='video_generations';
