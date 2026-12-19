-- VideoMelo AI admin functionality + security hardening.
-- Run AFTER 001, 002, 003 in Supabase SQL Editor. Idempotent; preserves data.

-- ---------- Idempotency for credit transactions (duplicate-click / retry safe) ----------
alter table public.credit_transactions add column if not exists idempotency_key text;
create unique index if not exists credit_tx_idempotency_idx
  on public.credit_transactions(idempotency_key) where idempotency_key is not null;
create index if not exists credit_tx_user_created_idx
  on public.credit_transactions(user_id,created_at desc);
create index if not exists credit_tx_type_created_idx
  on public.credit_transactions(type,created_at desc);

-- ---------- URL + date validation at the database (server-side, RLS-independent) ----------
-- NOT VALID: existing rows are preserved untouched; new/updated rows must comply.
do $$ begin
  alter table public.affiliate_products add constraint affiliate_tracking_url_https
    check (tracking_url ~ '^https://[^[:space:]]+$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.affiliate_products add constraint affiliate_logo_url_https
    check (logo_url is null or logo_url='' or logo_url ~ '^https://[^[:space:]]+$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.sponsored_campaigns add constraint sponsored_destination_url_https
    check (destination_url ~ '^https://[^[:space:]]+$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.sponsored_campaigns add constraint sponsored_image_url_https
    check (image_url is null or image_url='' or image_url ~ '^https://[^[:space:]]+$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.sponsored_campaigns add constraint sponsored_logo_url_https
    check (logo_url is null or logo_url='' or logo_url ~ '^https://[^[:space:]]+$') not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.sponsored_campaigns add constraint sponsored_dates_order
    check (starts_at is null or ends_at is null or ends_at>=starts_at) not valid;
exception when duplicate_object then null; end $$;

-- ---------- Admin credit adjust: idempotent + target must exist ----------
drop function if exists public.admin_adjust_credits(uuid,int,text);
create or replace function public.admin_adjust_credits(
  target uuid,delta int,reason text default '',p_idempotency_key text default null)
returns int language plpgsql security definer set search_path=public as $$
declare bal int;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  if delta=0 or abs(delta)>100000 then raise exception 'Invalid amount'; end if;
  if not exists(select 1 from public.profiles where id=target) then
    raise exception 'User not found'; end if;
  -- Same key submitted twice (double click / network retry) = applied once.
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
    values(target,delta,'admin_adjustment',
      coalesce(nullif(reason,''),'Admin adjustment'),p_idempotency_key);
  insert into public.admin_audit_logs(actor_id,action,detail)
    values(auth.uid(),'adjust_credits',
      jsonb_build_object('target',target,'delta',delta,'reason',reason));
  return bal;
exception when unique_violation then
  -- Concurrent duplicate with same key: the other call already applied it.
  return (select balance from public.credit_wallets where user_id=target);
end $$;
revoke all on function public.admin_adjust_credits(uuid,int,text,text) from public,anon;
grant execute on function public.admin_adjust_credits(uuid,int,text,text) to authenticated;

-- ---------- Daily reward: record idempotency key per claim (audit/history) ----------
create or replace function public.claim_daily_reward() returns jsonb
language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); claimed timestamptz; bal int;
begin
  if uid is null then raise exception 'Login required'; end if;
  if exists(select 1 from public.profiles where id=uid and is_blocked) then
    raise exception 'Account suspended'; end if;
  update public.profiles set last_daily_reward_at=now(),last_active_at=now()
    where id=uid and (last_daily_reward_at is null
      or last_daily_reward_at<=now()-interval '24 hours')
    returning last_daily_reward_at into claimed;
  if claimed is null then
    return jsonb_build_object('claimed',false,
      'next_at',(select last_daily_reward_at+interval '24 hours'
                 from public.profiles where id=uid),
      'balance',(select balance from public.credit_wallets where user_id=uid));
  end if;
  insert into public.credit_wallets(user_id,balance) values(uid,10)
    on conflict(user_id) do update
      set balance=public.credit_wallets.balance+10,updated_at=now()
    returning balance into bal;
  insert into public.credit_transactions(user_id,amount,type,note,idempotency_key)
    values(uid,10,'daily_reward','Daily login reward',
      'daily:'||uid::text||':'||to_char(claimed at time zone 'utc','YYYYMMDDHH24MISS'))
    on conflict(idempotency_key) where idempotency_key is not null do nothing;
  return jsonb_build_object('claimed',true,'amount',10,'balance',bal,
    'next_at',claimed+interval '24 hours');
end $$;
revoke all on function public.claim_daily_reward() from public,anon;
grant execute on function public.claim_daily_reward() to authenticated;
