-- VideoMelo AI initial schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,email text,role text default 'user',is_blocked boolean default false,created_at timestamptz default now());
create table if not exists public.credit_wallets(user_id uuid primary key references auth.users(id) on delete cascade,balance int not null default 0 check(balance>=0),updated_at timestamptz default now());
create table if not exists public.credit_transactions(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,amount int not null,type text not null,note text,created_at timestamptz default now());
create table if not exists public.video_generations(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,prompt text not null,negative_prompt text,mode text default 'text',model text default 'demo',duration_seconds int default 10,aspect_ratio text default '9:16',status text default 'demo',credits_charged int default 0,video_url text,error text,created_at timestamptz default now());
create table if not exists public.subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,plan text default 'free',status text default 'inactive',created_at timestamptz default now());
create table if not exists public.payment_transactions(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id),amount numeric,currency text,status text,provider text,created_at timestamptz default now());
create table if not exists public.ai_providers(id uuid primary key default gen_random_uuid(),name text,enabled boolean default false,spending_limit numeric,created_at timestamptz default now());
create table if not exists public.system_settings(key text primary key,value jsonb,updated_at timestamptz default now());
create table if not exists public.admin_audit_logs(id uuid primary key default gen_random_uuid(),actor_id uuid,action text,detail jsonb,created_at timestamptz default now());
create table if not exists public.ai_manager_logs(id uuid primary key default gen_random_uuid(),level text,message text,detail jsonb,created_at timestamptz default now());
create table if not exists public.notifications(id uuid primary key default gen_random_uuid(),type text,message text,sent boolean default false,created_at timestamptz default now());
create table if not exists public.ad_revenue(id uuid primary key default gen_random_uuid(),day date unique,impressions int default 0,revenue numeric default 0,created_at timestamptz default now());
create table if not exists public.page_views(id uuid primary key default gen_random_uuid(),day date default current_date,path text,views int default 1,unique(day,path));
alter table public.profiles enable row level security;
alter table public.credit_wallets enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.video_generations enable row level security;
-- Owner check by verified auth email claim
create or replace function public.is_admin() returns boolean language sql stable as $$ select coalesce((auth.jwt()->>'email')='skaliajam12345@gmail.com',false) $$;
create policy "own profile" on public.profiles for select using(auth.uid()=id or public.is_admin());
create policy "own wallet" on public.credit_wallets for select using(auth.uid()=user_id or public.is_admin());
create policy "own tx" on public.credit_transactions for select using(auth.uid()=user_id or public.is_admin());
create policy "own generations select" on public.video_generations for select using(auth.uid()=user_id or public.is_admin());
create policy "own generations insert" on public.video_generations for insert with check(auth.uid()=user_id and credits_charged=0);
-- Signup: profile + wallet + one-time 10 credits
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email,role) values(new.id,new.email,case when new.email='skaliajam12345@gmail.com' then 'admin' else 'user' end) on conflict(id) do nothing;
 insert into public.credit_wallets(user_id,balance) values(new.id,10) on conflict(user_id) do nothing;
 insert into public.credit_transactions(user_id,amount,type,note) select new.id,10,'signup_bonus','10 free signup credits'
  where not exists(select 1 from public.credit_transactions where user_id=new.id and type='signup_bonus');
 return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
