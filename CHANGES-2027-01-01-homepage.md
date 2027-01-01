# Homepage redesign — 2027-01-01

Rohan asked for the whole site in the new Workspace style ("পুরো স্টাইলটাই চাই,
হোমপেজও ওরকমই চাই"), inspired by MindHub's clean workspace look — original
design, not a copy. Local only, NOT pushed yet; show Rohan first.

## Files changed
- `src/app/page.tsx` — homepage rewritten in the Workspace design language
- `src/app/globals.css` — appended scoped `vm-hp-*` styles only
- `CHANGES-2027-01-01-homepage.md` — this note

## What changed
- Charcoal `#0a0a12` background matching `/workspace`, subtle purple/blue
  accents, rainbow gradients and floating cards removed.
- Clean centred hero: "Plan the movie. Generate every scene. Publish it."
  Primary CTA **Open the Workspace** (`/workspace`), secondary
  **Make a free slideshow** (`/free-generator`).
- Honest Workspace preview illustration (sidebar / scene canvas / prompt
  panel / timeline), labelled "Preview" — not a fake demo or fake video.
- Features now lead with AI Movie Workspace + Character Library, then
  Text/Image to Video, Free Slideshow, Free Editor.
- How-it-works, use cases, prompt ideas and templates kept, restyled muted.
- Pricing + free limits merged into one honest section: free tools,
  Studio/Workspace credits (50 signup + 10/day, quote-first, refund on
  failure), memberships/credit packs linking to `/pricing` (no invented
  prices). No fake "unlimited free".
- Creator guides expanded to 6 guide cards + "Browse all" (`/guides`).
- FAQ kept and extended with a Workspace question (incl. honest note that
  projects currently save in the browser).
- Final CTA repeats Workspace + Free Generator.

## Preserved (untouched)
- `src/app/layout.tsx`: metadata, Open Graph, JSON-LD, AdSense script
  (`ca-pub-4672383580038679`), footer legal links, cookie consent, analytics.
- Homepage `AdSlot` + `SponsoredSlot` placements kept.
- Guides, legal pages, sitemap, robots, ads.txt, auth, Supabase, APIs,
  Studio/Editor/Free Generator/Workspace routes — all untouched.

## Verified
- `npx tsc --noEmit` clean; `npm run build` passes.
- Production smoke test: `/`, `/workspace`, `/free-generator`, `/studio`,
  `/editor`, `/guides`, `/pricing`, `/privacy`, `/terms`, `/sitemap.xml`,
  `/ads.txt` all HTTP 200.
- Homepage HTML contains Workspace CTA, free-generator links, AdSense
  publisher ID and Creator guides section.
