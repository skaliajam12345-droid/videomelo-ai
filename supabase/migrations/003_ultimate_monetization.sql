-- VideoMelo AI ultimate monetization. Run AFTER 001 and 002 in Supabase SQL Editor.
-- Idempotent; preserves users/data. No revenue is seeded or fabricated.

-- ---------- Profiles: membership + referral ----------
alter table public.profiles add column if not exists membership_plan text not null default 'free';
alter table public.profiles add column if not exists membership_expires_at timestamptz;
alter table public.profiles add column if not exists referral_code text;
alter table public.profiles add column if not exists referred_by uuid references public.profiles(id);
update public.profiles set referral_code='VM'||upper(substr(md5(id::text),1,8)) where referral_code is null;
create unique index if not exists profiles_referral_code_idx on public.profiles(referral_code);

-- ---------- Configurable catalogues ----------
create table if not exists public.membership_plans(
 slug text primary key, name text not null, price_cents int not null default 0 check(price_cents>=0),
 currency text not null default 'USD', credits_per_month int not null default 0 check(credits_per_month>=0),
 duration_days int not null default 30 check(duration_days>0), features jsonb not null default '[]'::jsonb,
 ad_free boolean not null default false, enabled boolean not null default true, sort int not null default 0,
 created_at timestamptz default now(), updated_at timestamptz default now());
insert into public.membership_plans(slug,name,price_cents,credits_per_month,duration_days,features,ad_free,sort) values
 ('free','Free',0,0,30,'["50 signup credits","10 daily reward credits","Basic platform access","Supported by ads"]',false,0),
 ('basic','Basic',299,300,30,'["300 credits / month","Higher usage limits","Additional features","Fewer ads"]',false,1),
 ('pro','Pro',699,1000,30,'["1000 credits / month","Priority generation when supported","Higher usage limits","Premium features","Ad-free"]',true,2)
on conflict(slug) do nothing;

create table if not exists public.credit_packages(
 id uuid primary key default gen_random_uuid(), name text not null, credits int not null check(credits>0),
 bonus_credits int not null default 0 check(bonus_credits>=0), price_cents int not null check(price_cents>=0),
 currency text not null default 'USD', enabled boolean not null default true, sort int not null default 0,
 created_at timestamptz default now(), updated_at timestamptz default now());
insert into public.credit_packages(name,credits,bonus_credits,price_cents,sort)
select * from (values ('Starter',100,0,199,0),('Creator',300,30,499,1),('Studio',1000,200,1299,2)) v
where not exists(select 1 from public.credit_packages);

create table if not exists public.affiliate_products(
 id uuid primary key default gen_random_uuid(), name text not null, description text, logo_url text,
 category text, tracking_url text not null, commission_note text, enabled boolean not null default true,
 clicks int not null default 0, created_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists public.affiliate_clicks(
 id uuid primary key default gen_random_uuid(), product_id uuid references public.affiliate_products(id) on delete cascade,
 user_id uuid references auth.users(id) on delete set null, created_at timestamptz default now());

create table if not exists public.sponsored_campaigns(
 id uuid primary key default gen_random_uuid(), sponsor_name text not null, logo_url text, image_url text,
 title text not null, description text, destination_url text not null,
 starts_at timestamptz, ends_at timestamptz,
 status text not null default 'pending' check(status in ('pending','approved','paused','rejected','removed')),
 impressions int not null default 0, clicks int not null default 0,
 created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.referral_events(
 id uuid primary key default gen_random_uuid(), referrer_id uuid not null references public.profiles(id) on delete cascade,
 referred_id uuid not null unique references public.profiles(id) on delete cascade,
 reward_credits int not null default 0, status text not null default 'pending' check(status in ('pending','rewarded','rejected')),
 created_at timestamptz default now(), rewarded_at timestamptz);

-- Revenue ledger: estimated (AdSense) is NEVER mixed into verified totals.
create table if not exists public.revenue_ledger(
 id uuid primary key default gen_random_uuid(),
 source text not null check(source in ('adsense','membership','credit_sale','affiliate','sponsored')),
 amount_cents int not null, currency text not null default 'USD',
 status text not null default 'pending' check(status in ('estimated','pending','verified','refunded')),
 reference text unique, note text, occurred_at timestamptz not null default now(), created_at timestamptz default now());

create table if not exists public.monetization_settings(
 id int primary key check(id=1), config jsonb not null default '{}'::jsonb, updated_at timestamptz default now());
insert into public.monetization_settings(id,config) values(1,jsonb_build_object(
 'adsense',jsonb_build_object('enabled',false,'publisher_id','','placements',
   jsonb_build_object('home',true,'pricing',true,'dashboard',true,'content',true,'store',true,'affiliate',true)),
 'referral_reward_credits',20,'payments_enabled',false,'payment_provider',''))
on conflict(id) do nothing;

create table if not exists public.legal_pages(
 slug text primary key, title text not null, body text not null, updated_at timestamptz default now());
insert into public.legal_pages(slug,title,body) values
 ('privacy','Privacy Policy','VideoMelo AI collects only what it needs: email, credits, transactions and saved projects. Data is stored with Supabase; hosting is on Vercel. We do not sell personal data. If AdSense is enabled after approval, Google may use cookies; we never ask users to click ads. Contact the owner for deletion.'),
 ('terms','Terms & Conditions','Use VideoMelo AI lawfully; abuse may suspend your account. Credits have no cash value. The Studio is Demo Mode until a real provider is connected and tested: no fake videos, 0 credits charged. Paid plans activate only after verified payment.'),
 ('refund','Refund Policy','Paid memberships and credit packs activate only after server-verified payment. If a paid generation fails and credits were charged, those credits are refunded. Contact the owner within 14 days for billing errors; unused purchased credits may be refunded at the owner''s discretion, subject to the payment provider''s rules. Free/reward credits are never refundable for cash.'),
 ('cookie','Cookie Policy','We use essential cookies/local storage for login and preferences. Advertising cookies are only loaded after AdSense approval, configuration, and your consent where required. You can decline non-essential cookies in the consent banner.'),
 ('affiliate-disclosure','Affiliate Disclosure','Some links in the Affiliate Marketplace are affiliate links. If you buy through them, VideoMelo AI may earn a commission at no extra cost to you. Sponsored content is always labelled Sponsored. We never fabricate conversions or earnings.'),
 ('about','About Us','VideoMelo AI — Create Amazing Videos With AI. A zero-budget, mobile-first AI video platform in honest Demo Mode until a real generation provider is connected and tested.'),
 ('contact','Contact','Questions, account help, sponsorship or data deletion: email skaliajam12345@gmail.com.')
on conflict(slug) do nothing;

-- ---------- Payments / subscriptions extensions ----------
alter table public.payment_transactions add column if not exists kind text default 'credit_sale';
alter table public.payment_transactions add column if not exists provider_payment_id text;
alter table public.payment_transactions add column if not exists credits int default 0;
alter table public.payment_transactions add column if not exists plan_slug text;
alter table public.payment_transactions add column if not exists metadata jsonb default '{}'::jsonb;
alter table public.payment_transactions add column if not exists verified_at timestamptz;
create unique index if not exists payment_provider_id_idx on public.payment_transactions(provider,provider_payment_id)
 where provider_payment_id is not null;
alter table public.subscriptions add column if not exists plan_slug text default 'free';
alter table public.subscriptions add column if not exists current_period_end timestamptz;
alter table public.subscriptions add column if not exists provider text;
alter table public.subscriptions add column if not exists provider_subscription_id text;

-- ---------- RLS ----------
alter table public.membership_plans enable row level security;
alter table public.credit_packages enable row level security;
alter table public.affiliate_products enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.sponsored_campaigns enable row level security;
alter table public.referral_events enable row level security;
alter table public.revenue_ledger enable row level security;
alter table public.monetization_settings enable row level security;
alter table public.legal_pages enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "public plans" on public.membership_plans;
create policy "public plans" on public.membership_plans for select using(enabled or public.is_admin());
drop policy if exists "admin plans" on public.membership_plans;
create policy "admin plans" on public.membership_plans for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public packages" on public.credit_packages;
create policy "public packages" on public.credit_packages for select using(enabled or public.is_admin());
drop policy if exists "admin packages" on public.credit_packages;
create policy "admin packages" on public.credit_packages for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public affiliate" on public.affiliate_products;
create policy "public affiliate" on public.affiliate_products for select using(enabled or public.is_admin());
drop policy if exists "admin affiliate" on public.affiliate_products;
create policy "admin affiliate" on public.affiliate_products for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "admin affiliate clicks" on public.affiliate_clicks;
create policy "admin affiliate clicks" on public.affiliate_clicks for select using(public.is_admin());
drop policy if exists "public sponsored" on public.sponsored_campaigns;
create policy "public sponsored" on public.sponsored_campaigns for select using(
 public.is_admin() or (status='approved' and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>=now())));
drop policy if exists "admin sponsored" on public.sponsored_campaigns;
create policy "admin sponsored" on public.sponsored_campaigns for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "own referrals" on public.referral_events;
create policy "own referrals" on public.referral_events for select using(auth.uid() in (referrer_id,referred_id) or public.is_admin());
drop policy if exists "admin revenue" on public.revenue_ledger;
create policy "admin revenue" on public.revenue_ledger for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public monetization settings" on public.monetization_settings;
create policy "public monetization settings" on public.monetization_settings for select using(true);
drop policy if exists "admin monetization settings" on public.monetization_settings;
create policy "admin monetization settings" on public.monetization_settings for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public legal" on public.legal_pages;
create policy "public legal" on public.legal_pages for select using(true);
drop policy if exists "admin legal" on public.legal_pages;
create policy "admin legal" on public.legal_pages for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "own payments" on public.payment_transactions;
create policy "own payments" on public.payment_transactions for select using(auth.uid()=user_id or public.is_admin());
drop policy if exists "own subscriptions" on public.subscriptions;
create policy "own subscriptions" on public.subscriptions for select using(auth.uid()=user_id or public.is_admin());

-- ---------- Signup trigger: 50 credits + referral capture ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
declare ref_code text:=upper(coalesce(new.raw_user_meta_data->>'referral_code','')); referrer uuid;
begin
 select id into referrer from public.profiles where referral_code=ref_code and id<>new.id;
 insert into public.profiles(id,email,role,last_active_at,referral_code,referred_by)
  values(new.id,new.email,case when new.email='skaliajam12345@gmail.com' then 'admin' else 'user' end,
   now(),'VM'||upper(substr(md5(new.id::text),1,8)),referrer)
  on conflict(id) do nothing;
 insert into public.credit_wallets(user_id,balance) values(new.id,50) on conflict(user_id) do nothing;
 insert into public.credit_transactions(user_id,amount,type,note)
  select new.id,50,'signup_bonus','50 free signup credits'
  where not exists(select 1 from public.credit_transactions where user_id=new.id and type='signup_bonus');
 if referrer is not null then
  insert into public.referral_events(referrer_id,referred_id) values(referrer,new.id)
  on conflict(referred_id) do nothing;
 end if;
 return new;
end $$;

-- Reward only after the referred account's email is verified; once only.
create or replace function public.claim_referral_reward() returns jsonb
language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); ev public.referral_events; reward int; confirmed timestamptz;
begin
 if uid is null then raise exception 'Login required'; end if;
 select email_confirmed_at into confirmed from auth.users where id=uid;
 if confirmed is null then return jsonb_build_object('rewarded',false,'reason','email_not_verified'); end if;
 select coalesce((config->>'referral_reward_credits')::int,20) into reward from public.monetization_settings where id=1;
 update public.referral_events set status='rewarded',reward_credits=reward,rewarded_at=now()
  where referred_id=uid and status='pending' returning * into ev;
 if ev.id is null then return jsonb_build_object('rewarded',false,'reason','none_pending'); end if;
 insert into public.credit_wallets(user_id,balance) values(ev.referrer_id,reward)
  on conflict(user_id) do update set balance=public.credit_wallets.balance+reward,updated_at=now();
 insert into public.credit_wallets(user_id,balance) values(uid,reward)
  on conflict(user_id) do update set balance=public.credit_wallets.balance+reward,updated_at=now();
 insert into public.credit_transactions(user_id,amount,type,note) values
  (ev.referrer_id,reward,'referral_reward','Referral reward: verified signup'),
  (uid,reward,'referral_reward','Referral welcome reward');
 return jsonb_build_object('rewarded',true,'amount',reward);
end $$;

-- ---------- Click / impression tracking (no IP, no fingerprint) ----------
create or replace function public.track_affiliate_click(product uuid) returns void
language plpgsql security definer set search_path=public as $$
begin
 update public.affiliate_products set clicks=clicks+1 where id=product and enabled;
 if found then insert into public.affiliate_clicks(product_id,user_id) values(product,auth.uid()); end if;
end $$;
create or replace function public.track_sponsored(campaign uuid,event text) returns void
language plpgsql security definer set search_path=public as $$
begin
 if event='impression' then
  update public.sponsored_campaigns set impressions=impressions+1 where id=campaign and status='approved'
   and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>=now());
 elsif event='click' then
  update public.sponsored_campaigns set clicks=clicks+1 where id=campaign and status='approved'
   and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>=now());
 end if;
end $$;

-- ---------- Verified payment processing: SERVICE ROLE ONLY (webhook) ----------
create or replace function public.process_verified_payment(
 p_provider text,p_payment_id text,p_user uuid,p_kind text,p_amount_cents int,p_currency text,
 p_credits int default 0,p_plan_slug text default null,p_status text default 'paid')
returns jsonb language plpgsql security definer set search_path=public as $$
declare existing public.payment_transactions; plan public.membership_plans; deduct int;
begin
 if p_payment_id is null or p_user is null then raise exception 'payment id and user required'; end if;
 select * into existing from public.payment_transactions where provider=p_provider and provider_payment_id=p_payment_id;
 if existing.id is not null and existing.status=p_status then
  return jsonb_build_object('duplicate',true,'status',existing.status); end if;
 if p_status='refunded' and existing.id is not null then
  update public.payment_transactions set status='refunded' where id=existing.id;
  insert into public.revenue_ledger(source,amount_cents,currency,status,reference,note)
   values(case when existing.kind='membership' then 'membership' else 'credit_sale' end,
    -existing.amount*100,existing.currency,'refunded',p_provider||':'||p_payment_id||':refund','Payment refunded')
   on conflict(reference) do nothing;
  if coalesce(existing.credits,0)>0 then
   select least(balance,existing.credits) into deduct from public.credit_wallets where user_id=p_user;
   update public.credit_wallets set balance=balance-coalesce(deduct,0),updated_at=now() where user_id=p_user;
   insert into public.credit_transactions(user_id,amount,type,note)
    values(p_user,-coalesce(deduct,0),'purchase_refund','Refund: purchased credits removed');
  end if;
  if existing.kind='membership' then
   update public.profiles set membership_plan='free',membership_expires_at=null where id=p_user;
   update public.subscriptions set status='refunded' where user_id=p_user and provider_subscription_id=p_payment_id;
  end if;
  return jsonb_build_object('duplicate',false,'status','refunded');
 end if;
 if p_status<>'paid' then
  insert into public.payment_transactions(user_id,amount,currency,status,provider,kind,provider_payment_id,credits,plan_slug)
   values(p_user,p_amount_cents/100.0,p_currency,p_status,p_provider,p_kind,p_payment_id,p_credits,p_plan_slug)
   on conflict(provider,provider_payment_id) where provider_payment_id is not null
   do update set status=excluded.status;
  return jsonb_build_object('duplicate',false,'status',p_status);
 end if;
 insert into public.payment_transactions(user_id,amount,currency,status,provider,kind,provider_payment_id,credits,plan_slug,verified_at)
  values(p_user,p_amount_cents/100.0,p_currency,'paid',p_provider,p_kind,p_payment_id,p_credits,p_plan_slug,now())
  on conflict(provider,provider_payment_id) where provider_payment_id is not null
  do update set status='paid',verified_at=now();
 insert into public.revenue_ledger(source,amount_cents,currency,status,reference,note)
  values(case when p_kind='membership' then 'membership' else 'credit_sale' end,
   p_amount_cents,p_currency,'verified',p_provider||':'||p_payment_id,'Server-verified payment')
  on conflict(reference) do nothing;
 if p_kind='membership' and p_plan_slug is not null then
  select * into plan from public.membership_plans where slug=p_plan_slug;
  update public.profiles set membership_plan=p_plan_slug,
   membership_expires_at=now()+make_interval(days=>coalesce(plan.duration_days,30)) where id=p_user;
  insert into public.subscriptions(user_id,plan,plan_slug,status,provider,provider_subscription_id,current_period_end)
   values(p_user,p_plan_slug,p_plan_slug,'active',p_provider,p_payment_id,
    now()+make_interval(days=>coalesce(plan.duration_days,30)));
  p_credits:=coalesce(plan.credits_per_month,0);
 end if;
 if coalesce(p_credits,0)>0 then
  insert into public.credit_wallets(user_id,balance) values(p_user,p_credits)
   on conflict(user_id) do update set balance=public.credit_wallets.balance+p_credits,updated_at=now();
  insert into public.credit_transactions(user_id,amount,type,note)
   values(p_user,p_credits,'purchase','Verified payment '||p_provider);
 end if;
 return jsonb_build_object('duplicate',false,'status','paid','credits',p_credits);
end $$;
revoke all on function public.process_verified_payment(text,text,uuid,text,int,text,int,text,text) from public,anon,authenticated;
grant execute on function public.process_verified_payment(text,text,uuid,text,int,text,int,text,text) to service_role;

-- ---------- Revenue analytics: verified vs estimated kept separate ----------
create or replace function public.admin_revenue_stats(p_from timestamptz default now()-interval '30 days',
 p_to timestamptz default now()) returns jsonb
language plpgsql security definer set search_path=public as $$
declare result jsonb;
begin
 if not public.is_admin() then raise exception 'Admin only'; end if;
 select jsonb_build_object(
  'from',p_from,'to',p_to,
  'adsense_estimated_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where source='adsense' and status='estimated' and occurred_at between p_from and p_to),
  'affiliate_verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where source='affiliate' and status='verified' and occurred_at between p_from and p_to),
  'membership_verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where source='membership' and status='verified' and occurred_at between p_from and p_to),
  'credit_sales_verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where source='credit_sale' and status='verified' and occurred_at between p_from and p_to),
  'sponsored_verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where source='sponsored' and status='verified' and occurred_at between p_from and p_to),
  'total_verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where status='verified' and occurred_at between p_from and p_to),
  'pending_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where status='pending' and occurred_at between p_from and p_to),
  'refunds_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
    where status='refunded' and occurred_at between p_from and p_to),
  'credits_purchased',(select coalesce(sum(credits),0) from public.payment_transactions
    where status='paid' and created_at between p_from and p_to),
  'daily',(select coalesce(jsonb_agg(jsonb_build_object('day',d::date,
     'verified_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
       where status='verified' and occurred_at::date=d::date),
     'estimated_cents',(select coalesce(sum(amount_cents),0) from public.revenue_ledger
       where status='estimated' and occurred_at::date=d::date)) order by d),'[]'::jsonb)
    from generate_series(p_from::date,p_to::date,interval '1 day') d)
 ) into result;
 return result;
end $$;

revoke all on function public.claim_referral_reward(),public.track_affiliate_click(uuid),
 public.track_sponsored(uuid,text),public.admin_revenue_stats(timestamptz,timestamptz) from public;
grant execute on function public.track_affiliate_click(uuid),public.track_sponsored(uuid,text) to anon,authenticated;
grant execute on function public.claim_referral_reward(),public.admin_revenue_stats(timestamptz,timestamptz) to authenticated;
