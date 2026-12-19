-- VideoMelo AI final admin fix. Run AFTER 001-004. Idempotent; preserves data.
-- Root cause of "No users found": the admin UI read public.profiles directly and
-- silently swallowed query errors; any auth user missing a profile row (signed up
-- before the trigger existed / trigger missed) was invisible, and an RLS/grant
-- error looked identical to an empty list. Fix: backfill + security-definer RPC
-- joining auth.users, and the UI now surfaces errors.

-- Case-insensitive owner check (JWT email casing must never lock the owner out)
create or replace function public.is_admin() returns boolean language sql stable
as $$ select coalesce(lower(auth.jwt()->>'email')='skaliajam12345@gmail.com',false) $$;

-- Backfill profile + wallet + owed 50-credit signup bonus for any auth user missing them
insert into public.profiles(id,email,role,last_active_at)
 select u.id,u.email,case when lower(u.email)='skaliajam12345@gmail.com' then 'admin' else 'user' end,now()
 from auth.users u on conflict(id) do nothing;
update public.profiles p set email=u.email from auth.users u
 where p.id=u.id and (p.email is null or p.email='');
insert into public.credit_wallets(user_id,balance)
 select u.id,50 from auth.users u
 where not exists(select 1 from public.credit_wallets w where w.user_id=u.id)
 on conflict(user_id) do nothing;
insert into public.credit_transactions(user_id,amount,type,note)
 select u.id,50,'signup_bonus','50 free signup credits'
 from auth.users u
 where not exists(select 1 from public.credit_transactions t
   where t.user_id=u.id and t.type='signup_bonus');

-- Ensure grants + RLS policies exist (SQL-editor-created tables can miss these)
grant select on public.profiles,public.credit_wallets,public.credit_transactions to authenticated;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select
  using(auth.uid()=id or public.is_admin());
drop policy if exists "own wallet" on public.credit_wallets;
create policy "own wallet" on public.credit_wallets for select
  using(auth.uid()=user_id or public.is_admin());
drop policy if exists "own tx" on public.credit_transactions;
create policy "own tx" on public.credit_transactions for select
  using(auth.uid()=user_id or public.is_admin());

-- Admin user list: every registered user, search + pagination, server-side only
create or replace function public.admin_list_users(
  p_search text default '',p_limit int default 20,p_offset int default 0)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare result jsonb;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  p_limit:=least(greatest(coalesce(p_limit,20),1),100);
  p_offset:=greatest(coalesce(p_offset,0),0);
  select jsonb_build_object(
    'total',(select count(*) from auth.users u
      where coalesce(p_search,'')='' or u.email ilike '%'||p_search||'%'),
    'users',coalesce((select jsonb_agg(row_to_json(x) order by x.created_at desc) from (
      select u.id,coalesce(p.email,u.email) as email,
        coalesce(p.role,'user') as role,coalesce(p.is_blocked,false) as is_blocked,
        coalesce(w.balance,0) as balance,
        coalesce(p.membership_plan,'free') as membership_plan,
        p.membership_expires_at,p.last_daily_reward_at,p.last_active_at,
        (u.email_confirmed_at is not null) as email_verified,
        u.created_at
      from auth.users u
      left join public.profiles p on p.id=u.id
      left join public.credit_wallets w on w.user_id=u.id
      where coalesce(p_search,'')='' or u.email ilike '%'||p_search||'%'
      order by u.created_at desc limit p_limit offset p_offset) x),'[]'::jsonb))
  into result;
  return result;
end $$;
revoke all on function public.admin_list_users(text,int,int) from public,anon;
grant execute on function public.admin_list_users(text,int,int) to authenticated;

-- Credit adjustment: note is now REQUIRED (server-enforced), still idempotent
create or replace function public.admin_adjust_credits(
  target uuid,delta int,reason text default '',p_idempotency_key text default null)
returns int language plpgsql security definer set search_path=public as $$
declare bal int;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  if coalesce(trim(reason),'')='' then raise exception 'A note is required for every credit adjustment'; end if;
  if delta=0 or abs(delta)>100000 then raise exception 'Invalid amount'; end if;
  if not exists(select 1 from auth.users where id=target) then
    raise exception 'User not found'; end if;
  insert into public.profiles(id,email,role)
    select id,email,'user' from auth.users where id=target on conflict(id) do nothing;
  if p_idempotency_key is not null and exists(
      select 1 from public.credit_transactions where idempotency_key=p_idempotency_key) then
    return (select balance from public.credit_wallets where user_id=target);
  end if;
  insert into public.credit_wallets(user_id,balance) values(target,0)
    on conflict(user_id) do nothing;
  update public.credit_wallets set balance=balance+delta,updated_at=now()
    where user_id=target and balance+delta>=0 returning balance into bal;
  if bal is null then raise exception 'Insufficient balance'; end if;
  insert into public.credit_transactions(user_id,amount,type,note,idempotency_key)
    values(target,delta,'admin_adjustment',trim(reason),p_idempotency_key);
  insert into public.admin_audit_logs(actor_id,action,detail)
    values(auth.uid(),'adjust_credits',
      jsonb_build_object('target',target,'delta',delta,'reason',trim(reason)));
  return bal;
exception when unique_violation then
  return (select balance from public.credit_wallets where user_id=target);
end $$;
revoke all on function public.admin_adjust_credits(uuid,int,text,text) from public,anon;
grant execute on function public.admin_adjust_credits(uuid,int,text,text) to authenticated;

-- Manual revenue must be labelled as manual, never confused with verified payments
alter table public.revenue_ledger add column if not exists entry_type text not null default 'system'
  check(entry_type in ('system','manual'));

-- Package / plan validation at the database (existing rows untouched)
do $$ begin
  alter table public.credit_packages add constraint credit_packages_name_nonempty
    check (length(trim(name))>0) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.credit_packages add constraint credit_packages_price_positive
    check (price_cents>0) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.membership_plans add constraint membership_plans_name_nonempty
    check (length(trim(name))>0) not valid;
exception when duplicate_object then null; end $$;
