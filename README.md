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
