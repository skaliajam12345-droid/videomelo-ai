# AI Movie Maker Workspace redesign — 2027-01-01 (NOT pushed, show Rohan first)

New route `/workspace` (nav link added). Existing routes/auth/Supabase/API untouched.

## Files
- `src/components/Workspace.tsx` (new) — whole workspace UI
- `src/app/workspace/page.tsx` (new) — route + metadata
- `src/app/globals.css` — appended scoped `vm-ws-*` dark workspace styles
- `src/components/Nav.tsx` — added Workspace link only

## What works (wired to existing functionality)
- 3-panel layout: collapsible left sidebar (Dashboard, Movie Canvas, Story
  Generator, Character Library, Media Assets, Video History, AI Editor,
  Settings), center canvas, right scene-settings panel, bottom timeline.
- Canvas: chapter groups, scene cards with video preview/status, select,
  zoom +/-, fit, drag empty canvas to pan, branch alternative version.
- Timeline: drag-and-drop reorder, add/duplicate/branch/delete, duration,
  rendered progress bar, export script.
- Story Generator: paste story/script -> scenes (paragraph = scene, else
  sentence = scene), scenes-per-chapter grouping, cap 15 chapters / 450 clips.
  Local breakdown, labelled as such (no fake AI claim).
- Character Library: reference image upload (resized in browser), fixed
  description, per-scene character selection written into the prompt.
- Scene panel: title, chapter, prompt + enhance, negative, background,
  camera, dialogue, music note, start-image URL (image-to-video), model
  (PixVerse V6), duration, aspect ratio.
- Generation: REAL existing flow — /api/video/quote -> explicit confirm ->
  /api/video/generate -> /api/video/status polling, progress, refund message
  on failure, result saved to scene + account history. Nothing charged
  before confirm; sandbox only, same as Studio.
- Dashboard: credits balance (Supabase credit_wallets), generated count and
  Media/History from real video_generations, project search/filter, progress,
  last edited, create/open/delete.
- Export project JSON + plain-text script. Autosave with timestamp.
- Mobile: hamburger workspace menu, panels stack, right panel below canvas,
  touch-size controls, no horizontal overflow (canvas/timeline scroll inside).

## Honest limits / needs backend
- Projects/scenes/characters autosave in the browser (localStorage) — there
  is no projects/scenes/characters table in Supabase yet. UI says so.
  Cross-device sync needs new tables + RLS migration (not done, no schema
  change without Rohan's approval).
- Character reference images are prompt-consistency aids stored locally;
  image-to-video still needs a public image URL (existing API requirement).
- Resolution is provider-set (shown honestly in panel); music/voice are
  notes — finish audio in the free AI Editor / at upload, as before.
- Local build has no env vars, so /api/video/config returns configured:false
  locally; live site keeps its existing env/config.

## Verified
- `npx tsc --noEmit` clean. `npm run build` passes, /workspace 9.61 kB.
- Production server smoke test: /, /workspace, /studio, /dashboard,
  /editor, /free-generator, /login all HTTP 200.
- NOT pushed to GitHub. Show Rohan first.
