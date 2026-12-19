-- VideoMelo AI Shotstack Create API (SANDBOX/stage only) integration.
-- Run AFTER 001-005 in Supabase SQL Editor. Idempotent; preserves data.
-- No provider key is stored in the database; SHOTSTACK_API_KEY lives only in
-- Vercel server env. These RPCs are service-role only: the Next.js server
-- route authenticates the user, quotes Shotstack, then charges/refunds here.

alter table public.video_generations add column if not exists provider text;
alter table public.video_generations add column if not exists provider_job_id text;
alter table public.video_generations add column if not exists provider_credits numeric;
alter table public.video_generations add column if not exists source_image_url text;
alter table public.video_generations add column if not exists idempotency_key text;
alter table public.video_generations add column if not exists refunded_at timestamptz;
alter table public.video_generations add column if not exists updated_at timestamptz default now();
create unique index if not exists video_gen_idempotency_idx
  on public.video_generations(idempotency_key) where idempotency_key is not null;
create index if not exists video_gen_provider_job_idx
  on public.video_generations(provider_job_id) where provider_job_id is not null;

-- Atomically: reuse an existing row for the same idempotency key (no second
-- charge), otherwise check balance, deduct VideoMelo credits, record the
-- transaction and insert the generation row. Raises on insufficient balance.
create or replace function public.start_video_generation(
  p_user uuid,p_prompt text,p_negative text,p_mode text,p_model text,
  p_duration int,p_ratio text,p_source_image text,p_provider_credits numeric,
  p_credits int,p_idempotency_key text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare gen public.video_generations; bal int;
begin
  if p_credits<0 then raise exception 'Invalid credit cost'; end if;
  if p_idempotency_key is not null then
    select * into gen from public.video_generations
      where idempotency_key=p_idempotency_key and user_id=p_user;
    if found then return jsonb_build_object('generation',to_jsonb(gen),'duplicate',true); end if;
  end if;
  insert into public.credit_wallets(user_id,balance) values(p_user,0)
    on conflict(user_id) do nothing;
  update public.credit_wallets set balance=balance-p_credits,updated_at=now()
    where user_id=p_user and balance>=p_credits returning balance into bal;
  if bal is null then raise exception 'Insufficient VideoMelo credits'; end if;
  insert into public.video_generations(user_id,prompt,negative_prompt,mode,model,
    duration_seconds,aspect_ratio,status,credits_charged,provider,provider_credits,
    source_image_url,idempotency_key)
  values(p_user,p_prompt,p_negative,p_mode,p_model,p_duration,p_ratio,'queued',
    p_credits,'shotstack-stage',p_provider_credits,p_source_image,p_idempotency_key)
  returning * into gen;
  if p_credits>0 then
    insert into public.credit_transactions(user_id,amount,type,note,idempotency_key)
    values(p_user,-p_credits,'video_generation',
      'Shotstack sandbox generation '||gen.id::text,
      case when p_idempotency_key is null then null else 'video:'||p_idempotency_key end);
  end if;
  return jsonb_build_object('generation',to_jsonb(gen),'duplicate',false,'balance',bal);
end $$;

-- Refund exactly once: only a not-yet-refunded, not-done generation is
-- refunded, and the row is marked failed in the same transaction.
create or replace function public.fail_video_generation(p_id uuid,p_error text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare gen public.video_generations; refunded int:=0;
begin
  select * into gen from public.video_generations where id=p_id for update;
  if not found then raise exception 'Generation not found'; end if;
  if gen.status='done' then return jsonb_build_object('generation',to_jsonb(gen),'refunded',0); end if;
  if gen.credits_charged>0 and gen.refunded_at is null then
    refunded:=gen.credits_charged;
    insert into public.credit_wallets(user_id,balance) values(gen.user_id,refunded)
      on conflict(user_id) do update
        set balance=public.credit_wallets.balance+refunded,updated_at=now();
    insert into public.credit_transactions(user_id,amount,type,note,idempotency_key)
    values(gen.user_id,refunded,'video_refund',
      'Refund: generation failed '||gen.id::text,'video-refund:'||gen.id::text)
    on conflict(idempotency_key) where idempotency_key is not null do nothing;
  end if;
  update public.video_generations
    set status='failed',error=left(coalesce(p_error,'Generation failed'),500),
        refunded_at=case when refunded>0 then now() else refunded_at end,
        updated_at=now()
    where id=p_id returning * into gen;
  return jsonb_build_object('generation',to_jsonb(gen),'refunded',refunded);
end $$;

revoke all on function public.start_video_generation(uuid,text,text,text,text,int,text,text,numeric,int,text),
  public.fail_video_generation(uuid,text) from public,anon,authenticated;
grant execute on function public.start_video_generation(uuid,text,text,text,text,int,text,text,numeric,int,text),
  public.fail_video_generation(uuid,text) to service_role;
