# VideoMelo AI
Create Amazing Videos With AI. Zero-budget initial version: honest DEMO MODE studio (no fake generation, 0 credits charged), Supabase Auth, credit wallet, admin, ad placements ready for AdSense after approval.
## Stack
Next.js + TypeScript + Tailwind CSS, Supabase (Auth/Postgres), Vercel hosting.
## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local`, fill Supabase URL + publishable/anon key.
3. In Supabase SQL Editor run `supabase/migrations/001_init.sql`.
4. Supabase Auth: enable Email, set Site URL to your Vercel domain, add redirect URLs.
5. `npm run dev`
## Deploy (Vercel)
Import this GitHub repo in Vercel, add the same env vars (Production), deploy. Never commit `.env.local` or service-role/video-provider keys.
## Admin
User whose email equals `NEXT_PUBLIC_ADMIN_EMAIL` (default skaliajam12345@gmail.com) sees Admin. Server/RLS policies in migration enforce data access; verify email ownership in Supabase Auth before trusting admin.
## Monetization
Ads off by default. After AdSense approval set `NEXT_PUBLIC_ADS_ENABLED=true` + client/slot IDs. No ads in Studio, no click encouragement. Premium (coming soon, $2.99/mo) planned ad-free.
## License
MIT

## Update (migration 002)
Run `supabase/migrations/002_credits_daily_admin.sql` after 001: 50 signup credits (existing 10-credit users topped up +40 once), daily +10 reward once/24h (`claim_daily_reward` RPC), admin stats/search/credit adjust/suspend RPCs, Privacy/Terms/Contact/Settings pages, studio progress indicator. Demo Mode unchanged: no fake videos, 0 credits charged, no ads in Studio.

## Ultimate monetization (migration 003)
Run `supabase/migrations/003_ultimate_monetization.sql` after 002. Adds, preserving all data:
- **AdSense**: admin-configured publisher ID + per-placement toggles (Admin → Monetization), cookie-consent gate, Pro ad-free, no ads in Studio, no click encouragement. Ads load only after approval + valid config.
- **Membership**: Free / Basic ($2.99) / Pro ($6.99), admin-editable price/credits/duration (`membership_plans`).
- **Credit store**: admin-managed packages (`/store`); credits added only after verified payment.
- **Affiliate marketplace** (`/affiliate`): admin products, disclosure, click tracking (no IP/fingerprint).
- **Sponsored ads**: admin campaigns (pending→approved/paused/rejected/removed), labelled Sponsored, impression/click counts.
- **Referrals** (`/referrals`, `?ref=CODE`): reward both sides after referred email verification, once only, admin-configurable amount.
- **Revenue analytics**: verified vs AdSense-estimated kept separate, 7/30/90-day, CSV export. No fake revenue.
- **Legal pages**: Privacy, Terms, Refund, Cookie, Affiliate Disclosure, About, Contact — editable in Admin (`legal_pages`).
- **Payments placeholder (secure)**: `POST /api/payments/checkout` validates item/price server-side and returns honest 503 until `PAYMENT_PROVIDER`+`PAYMENT_SECRET_KEY` (Vercel env, server-only) and a tested adapter exist — nothing is charged. `POST /api/payments/webhook` verifies HMAC-SHA256 (`x-videomelo-signature`, `PAYMENT_WEBHOOK_SECRET`) and calls service-role-only `process_verified_payment` (idempotent; handles paid/failed/refunded, membership + credits + verified revenue). Frontend success is never trusted.
Remaining owner config: run migration 003, AdSense approval + publisher/slot IDs, payment provider account + adapter + webhook secret + `SUPABASE_SERVICE_ROLE_KEY` in Vercel, affiliate/sponsor content.


## Admin functionality + mobile fix (migration 004)
Run `supabase/migrations/004_admin_functionality_mobile.sql` after 003. Affiliate edit/delete/enable with https URL validation (UI + DB check constraints), sponsored edit/delete/approve/pause/reject/remove with start/end dates, admin credit transaction + daily-reward history with type filters, idempotent admin credit adjustment (duplicate clicks/retries apply once), revenue CSV export scoped to the selected 7/30/90-day range, responsive hamburger mobile navigation (no horizontal overflow), 16px inputs. Existing data/features preserved; no fake revenue/users/transactions.

## Migration 005 (admin users fix)
Run `supabase/migrations/005_admin_users_fix.sql` after 001-004: backfills missing profiles/wallets, adds `admin_list_users` RPC (search/pagination), requires a note for credit adjustments, labels manual revenue (`entry_type='manual'`).

## Shotstack sandbox video generation (migration 006)
Run `supabase/migrations/006_shotstack_sandbox.sql` after 001-005. Server routes: `POST /api/video/quote` (free quote, nothing charged), `POST /api/video/generate` (auth + explicit confirm + fresh quote + provider-credit cap + atomic VideoMelo credit charge with idempotency + refund on failure), `GET /api/video/status?id=` (poll, save video URL, refund on failure), `GET /api/video/config` (Studio configured/demo flag; full status for admin only, never the key). Models: PixVerse V6 text/image-to-video (cheap default, 720p, audio off, 5/10/15s, 9:16/16:9/1:1 for text; image clip takes the start image's shape, public https URL required). **Sandbox only**: base URL is hard-coded to `https://api.shotstack.io/edit/stage`, production/v1 is never called and paid billing is never enabled. Owner config in Vercel env (server-only, then redeploy): `SHOTSTACK_API_KEY` (stage key), `SUPABASE_SERVICE_ROLE_KEY`, optional `SHOTSTACK_MAX_CREDITS_PER_GENERATION` (default 2) and `VIDEOMELO_VIDEO_CREDIT_COST` (default 10). Without the key the Studio stays in honest Demo Mode (0 credits, no fake video). Note: AI generation consumes Shotstack credits even in sandbox; test with the quote first (5s PixVerse ≈ 1.25 credits; new accounts get 10 free).

## Migration 007 (video_generations permission fix)
Run `supabase/migrations/007_video_generations_permissions.sql` after 001-006. Fixes "permission denied for table video_generations": the table (created in 001 via SQL Editor) lacked grants for the `authenticated` role and migration 005 restored grants for profiles/wallets/transactions but omitted this table. 007 grants select/insert/update/delete to `authenticated` (RLS still restricts: users insert only their own zero-credit demo rows and read only their own rows; only the owner-admin can read/update/delete across users; anon gets nothing), full access to server-side `service_role` only, RLS stays enabled, data preserved. Demo Mode labelling is unchanged until a real provider key is configured server-side.
