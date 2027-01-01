# Clean canvas + compact assistant (2027-01-01, local only, not pushed)

Rohan asked for the site to feel like the clean canvas workspace he
showed (original design, not a copy) and for the AI assistant to be
much smaller.

## Assistant widget
- The assistant is the external Chatzy widget; defaults were an 80px
  launcher, a 530x704 panel, and fullscreen on mobile.
- New `src/components/ChatWidgetSizer.tsx` restyles only that widget
  (its open shadow DOM): 48px floating button (44px open), compact
  340x500 panel, smaller greeting bubble, and on mobile a compact
  bottom panel instead of fullscreen.
- While the cookie banner is on screen the widget sits above it
  (bottom offset 278px mobile / 188px desktop); after consent it
  returns to 14-16px from the corner.
- Chatzy script/account, AdSense, auth and APIs untouched.

## Homepage / workspace
- Flatter neutral charcoal (#0b0b0f), hero glow and gradient headline
  removed, smaller hero, flat cards with no hover lift, dotted-grid
  canvas in the homepage preview and the real workspace, narrower
  workspace sidebar (12.5rem) and right panel (19rem), solid accent
  buttons instead of gradients.
- Files: `src/app/globals.css` (appended refinement block),
  `src/app/page.tsx` (hero spacing/size), `src/components/Nav.tsx`
  (neutral bar), `src/app/layout.tsx` (renders ChatWidgetSizer).

## Verified
- `npx tsc --noEmit` clean, `npm run build` passes.
- Production smoke: `/`, `/workspace`, `/studio`, `/login`,
  `/free-generator`, `/ads.txt` all HTTP 200; homepage HTML still
  contains the AdSense publisher ID and the Chatzy script.
- Not pushed to GitHub; show Rohan first.
