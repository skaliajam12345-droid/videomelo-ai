-- VideoMelo AI update: 50 signup credits, daily reward, admin tools.
-- Run AFTER 001_init.sql in Supabase SQL Editor. Idempotent; preserves data.
alter table public.profiles add column if not exists last_daily_reward_at timestamptz;
alter table public.profiles add column if not exists last_active_at timestamptz;

-- New signups: 50 credits (replaces 10-credit trigger function)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email,role,last_active_at) values(new.id,new.email,case when new.email='skaliajam12345@gmail.com' then 'admin' else 'user' end,now()) on conflict(id) do nothing;
 insert into public.credit_wallets(user_id,balance) values(new.id,50) on conflict(user_id) do nothing;
 insert into public.credit_transactions(user_id,amount,type,note) select new.id,50,'signup_bonus','50 free signup credits'
  where not exists(select 1 from public.credit_transactions where user_id=new.id and type='signup_bonus');
 return new;
end $$;

-- One-time top-up: existing users who got the old 10-credit bonus get +40 (once only)
insert into public.credit_wallets(user_id,balance)
 select p.id,0 from public.profiles p on conflict(user_id) do nothing;
with eligible as (
 select distinct t.user_id from public.credit_transactions t
 where t.type='signup_bonus' and t.amount=10
 and not exists(select 1 from public.credit_transactions x where x.user_id=t.user_id and x.type in ('signup_bonus_upgrade'))
), upd as (
 update public.credit_wallets w set balance=w.balance+40,updated_at=now()
 from eligible e where w.user_id=e.user_id returning w.user_id
)
insert into public.credit_transactions(user_id,amount,type,note)
 select user_id,40,'signup_bonus_upgrade','Signup bonus increased to 50 credits' from upd;

-- Daily reward: +10, once per rolling 24h, atomic (no duplicate claims)
create or replace function public.claim_daily_reward() returns jsonb
language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); claimed timestamptz; bal int;
begin
 if uid is null then raise exception 'Login required'; end if;
 if exists(select 1 from public.profiles where id=uid and is_blocked) then raise exception 'Account suspended'; end if;
 update public.profiles set last_daily_reward_at=now(),last_active_at=now()
  where id=uid and (last_daily_reward_at is null or last_daily_reward_at<=now()-interval '24 hours')
  returning last_daily_reward_at into claimed;
 if claimed is null then
  return jsonb_build_object('claimed',false,'next_at',(select last_daily_reward_at+interval '24 hours' from public.profiles where id=uid),
   'balance',(select balance from public.credit_wallets where user_id=uid));
 end if;
 insert into public.credit_wallets(user_id,balance) values(uid,10)
  on conflict(user_id) do update set balance=public.credit_wallets.balance+10,updated_at=now()
  returning balance into bal;
 insert into public.credit_transactions(user_id,amount,type,note) values(uid,10,'daily_reward','Daily login reward');
 return jsonb_build_object('claimed',true,'amount',10,'balance',bal,'next_at',claimed+interval '24 hours');
end $$;

create or replace function public.touch_activity() returns void
language sql security definer set search_path=public as $$
 update public.profiles set last_active_at=now() where id=auth.uid() $$;

-- Admin: adjust credits (server-validated, no negative balance, audit logged)
create or replace function public.admin_adjust_credits(target uuid,delta int,reason text default '')
returns int language plpgsql security definer set search_path=public as $$
declare bal int;
begin
 if not public.is_admin() then raise exception 'Admin only'; end if;
 if delta=0 or abs(delta)>100000 then raise exception 'Invalid amount'; end if;
 insert into public.credit_wallets(user_id,balance) values(target,0) on conflict(user_id) do nothing;
 update public.credit_wallets set balance=balance+delta,updated_at=now()
  where user_id=target and balance+delta>=0 returning balance into bal;
 if bal is null then raise exception 'Insufficient balance'; end if;
 insert into public.credit_transactions(user_id,amount,type,note) values(target,delta,'admin_adjustment',coalesce(nullif(reason,''),'Admin adjustment'));
 insert into public.admin_audit_logs(actor_id,action,detail) values(auth.uid(),'adjust_credits',jsonb_build_object('target',target,'delta',delta,'reason',reason));
 return bal;
end $$;

create or replace function public.admin_set_blocked(target uuid,blocked boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 if not public.is_admin() then raise exception 'Admin only'; end if;
 update public.profiles set is_blocked=blocked where id=target;
 insert into public.admin_audit_logs(actor_id,action,detail) values(auth.uid(),case when blocked then 'suspend_user' else 'activate_user' end,jsonb_build_object('target',target));
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
 if not public.is_admin() then raise exception 'Admin only'; end if;
 select jsonb_build_object(
  'total_users',(select count(*) from public.profiles),
  'active_users_7d',(select count(*) from public.profiles where last_active_at>=now()-interval '7 days'),
  'credits_distributed',(select coalesce(sum(amount),0) from public.credit_transactions where amount>0),
  'total_videos',(select count(*) from public.video_generations),
  'videos_today',(select count(*) from public.video_generations where created_at>=current_date),
  'signups_today',(select count(*) from public.profiles where created_at>=current_date),
  'daily_activity',(select coalesce(jsonb_agg(jsonb_build_object('day',d::date,
     'signups',(select count(*) from public.profiles where created_at::date=d::date),
     'videos',(select count(*) from public.video_generations where created_at::date=d::date)) order by d),'[]'::jsonb)
    from generate_series(current_date-6,current_date,interval '1 day') d)
 ) into result;
 return result;
end $$;

revoke all on function public.claim_daily_reward(),public.touch_activity(),
 public.admin_adjust_credits(uuid,int,text),public.admin_set_blocked(uuid,boolean),public.admin_stats() from public,anon;
grant execute on function public.claim_daily_reward(),public.touch_activity(),
 public.admin_adjust_credits(uuid,int,text),public.admin_set_blocked(uuid,boolean),public.admin_stats() to authenticated;
