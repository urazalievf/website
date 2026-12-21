# Design rules

How the site looks, moves and is built. The `design-rules` GitHub Action
checks the load-bearing responsive rules on every PR; the rest live here
so reviewers have something concrete to point at.

## Building and previewing

Page components are JSX, compiled to `build/*.js` by esbuild. There is
no bundler: each page loads vendored React (`vendor/`), `site-shell.js`,
and its own script, all `defer` + `blocking="render"`, and mounts with
`mountApp()` (a synchronous render). The first painted frame is the
finished page: no blank flash, no pop-in.

```sh
npm run dev     # esbuild --watch + http://127.0.0.1:8123
npm run build   # one-off compile into build/ (git-ignored)
```

The Pages deploy compiles with the same esbuild version before upload.
Never load Babel in the browser again; it cost about two seconds of
blank page on every visit.

## Type

One typeface, self-hosted: **Instrument Sans** (variable, weight
400–700, width 75–100), in `fonts/`. Every device renders the same
letters; nothing falls back to Helvetica or Arial unless the font file
fails to load.

- Headlines: weight 600 at the font's normal width. Never set
  `font-stretch` below 100%: condensed letters read as stretched
  vertically. Tracking tightens as size grows (`--tr-hero` … `--tr-h3`).
- Body: weight 400, 16px / 1.6, `--text-2`.
- Small text (dates, counts, sources): 13–14px, sentence case,
  `--text-3`. No tracked all-caps labels, no numbered section stamps.
- Numbers that line up (money, ratings, counts) get `.num` for tabular
  figures.
- Arrows and icons are inline SVG (`<Arrow />`), never Unicode glyphs:
  a glyph the font lacks renders in a different typeface.

## Color

Defined once in `colors_and_type.css`: the original deep-space palette.

| Token | Use |
|-------|-----|
| `--canvas` `#07070b` | page, under a slow aurora and a starfield (`body::before/::after`) |
| `--raised` / `--raised-2` / `--raised-3` | panels, hover, pressed |
| `--line` / `--line-strong` | borders |
| `--text` … `--text-4` | primary, body, supporting, faint |
| `--accent` `#8b5cff` | violet: links, buttons, live state |
| `--amber` `#ffb454` | money figures, ratings, highlights |
| `--ice` `#6ee7ff` | data visuals |

The one ornament is the tile band (`TileBand`, `.tile-band`): a 6px
thread of violet eight-point stars under the home hero and along the
footer's top edge. Keep it that thin; don't add other decoration
around it.

Panels share `.surface` / `.panel`: a faint lit gradient and a top
bevel, the old glass look without backdrop blur (blur on many panels
made scrolling stutter). The nav is the only blurred surface.

## Components

`site.css` holds the shared kit: `.btn` (`-primary`, `-secondary`,
`-ghost`, `-sm`), `.panel`, `.tag`, `.chip`, `.live-dot`,
`.page-head`, `.sec-head`, `.fineprint`. React helpers in
`site-shell.jsx`: `PageHead` (pass `art` for a picture beside the
title), `SectionHead`, `OfferRow` (every referral row), `CopyCode`,
`CardFan`, `LogoWall`, `Arrow`. Reach for these before writing new CSS.

Referrals are tickets. `OfferRow` draws each offer with a perforated
stub that holds the offer (or the code) and the button, and two notches
punched where the stub meets the body. The stub sits on the right on
wide screens and underneath on narrow ones (`layout="tile"` keeps it
underneath, as on the coupon grid). The row measures where its stub
landed and places the notches there, so don't position them by hand.
The referrals hub uses the same real pictures as the list pages: a
`CardFan` of card images and `LogoWall`s of brand tiles. Use images
from `images/cards` and `images/logos`, never made-up brands.

Radii follow size: 6px tags, 10px buttons and rows, 16px panels.

## Motion and effects

All of it lives in `site-shell.jsx` + `site.css`, and every piece
respects `prefers-reduced-motion` (fades only, no movement).

- `SplitText`: the home headline blurs in letter by letter.
- `.reveal`: sections rise into place the first time they scroll into
  view (`installReveal`, one IntersectionObserver for the page).
- `.spot`: a light follows the cursor across cards and their edges
  (`installSpotlight`, one pointer listener; mouse only).
- `Ticker`: numbers count up once, with tabular figures.
- `SplineScene`: Spline 3D scenes, loaded near the viewport and stopped
  off screen. Pinned to the 1.x runtime, which renders with WebGL; 2.x
  needs WebGPU for these scenes and shows nothing in many browsers.
- Nav: a floating glass pill. A highlight slides to the link under the
  cursor and rests on the current page; the pill firms up once the page
  scrolls under it, and its lower edge shows reading progress. Every
  item inside the pill (FU monogram, links, Subscribe) is 40px tall with a
  6px inset, so the CTA sits nested in the bar instead of boxed on it.
- Socials: the original strip; the mark under the cursor grows to 1.2×
  and shows its name.
- On repeat: the last play as a card (cover in front of a record), then
  recent plays, from ListenBrainz. The Last.fm version adds a live state
  (the record spins) and top charts with play-count bars. It needs a
  `LASTFM_API_KEY` (in `globals.jsx`) from an account with Last.fm Pro,
  because since 1 December 2026 Last.fm answers other read calls with
  error 33. If the feed fails or has no plays, the tile shows its off-air
  card, which links to the history on Last.fm.
- `FlipWords` cycles words; primary buttons catch a sheen on hover; the
  hero gets one light sweep on load; the nav shows reading progress
  (scroll-driven animation).
- Pages cross-fade (`@view-transition`); the nav stays still.
- The globe loads its 1.8 MB library after first paint and pauses off
  screen. Land is ~11,000 evenly spaced dots sampled from the Natural
  Earth country outlines (`land_dots.json`, `[lat, lng]` pairs), drawn
  as one particle cloud.

Hover changes are gated behind `(hover: hover) and (pointer: fine)`.
Buttons scale to 0.97 on press.

## Payments

`pay.html` is the one place for money: Stripe (settle a bill), GitHub
Sponsors and Patreon (the open-source apps). Home, Projects and the
footer link there; nothing else links to the payment services directly.

## Live data

- **Chess.com, GitHub**: called from the browser (they allow it). The
  Chess.com username is `CHESS_USER` in `globals.jsx`.
- **Music**: ListenBrainz (open API, no key) for the user in `LB_USER` in
  `globals.jsx`: recent listens with cover art. If `LB_USER` is empty, the
  tile uses Last.fm, whose API answers "Pro Required" for this key. While
  `LASTFM_PRO` is `false` the page makes no Last.fm calls and the stats
  strip skips the scrobble count. Set it to `true` once the key's account
  has Pro.
- **Stats strip**: shows the first four numbers that load, in order of
  preference, so a failed source never leaves a dash.
- **Goodreads**: `scripts/fetch-live.mjs` reads Goodreads' official shelf
  widget and writes `data/live.json`. The deploy runs it on every push
  and every 6 hours; `npm run live` builds it locally. Chrome won't let
  the page load that widget itself.
- **Vivino and Untappd**: hand-updated `wine.json` and `beer.json`.
  Neither offers a public feed; their pages are login-walled or
  disallowed for automated reading.

## Breakpoints

Mobile-first. Default styles target phones; media queries widen the
layout. Use one of the canonical max-width breakpoints below — adding
a new value should be a deliberate, page-wide choice, not a one-off.

| Token       | Max-width | Use for                                        |
|-------------|-----------|------------------------------------------------|
| `phone-sm`  | 480px     | Tiny phones; single-column collapse            |
| `phone`     | 540px     | Standard phones; primary mobile breakpoint     |
| `phone-lg`  | 720px     | Large phones / small tablets in portrait       |
| `tablet`    | 760px     | Tablets / small landscape                      |
| `tablet-lg` | 880px     | Bigger tablets, narrow laptops                 |
| `desktop`   | 980px     | Hero-grid collapses below this                 |
| `wide`      | 1100px    | Multi-column → two-column for tiles/grids      |

Every page-scoped CSS file (`home.css`, `projects.css`, `writing.css`,
`rewards.css`) must declare **at least one** rule at
`≤760px` so the page has *something* for tablet/mobile.

`560px` and `900px` are grandfathered from code that predates PR #76
and remain in the script's allowed set so existing files keep passing.
New media queries should pick from the primary table above.

## Global overflow guards (site.css)

These keep accidental child overflow from producing a sideways scroll
on phones. The check script verifies all three exist.

```css
html, body {
  overflow-x: hidden;   /* fallback */
  overflow-x: clip;     /* preferred — no scroll container */
}
img, video, picture, svg:not([width]) {
  max-width: 100%;
  height: auto;
}
```

`html` carries the guard *as well as* `body` because body's overflow
doesn't reliably propagate to `documentElement.scrollWidth` on every
engine — without the root guard, an oversize child (a wide canvas, a
fixed parallax layer that escapes its clipping container, an inline
SVG with a width attribute) can still push the document width past
the viewport on mobile.

Long-content containers (rows with emails, URLs, tile bodies) get
`min-width: 0` so flex/grid children can shrink below their content
min-size. The list is in `site.css` under the "Mobile-friendly
defaults" comment; add to it when you introduce a new long-content
row. A grid panel that holds something wide (the GitHub graph) needs
`grid-template-columns: minmax(0, 1fr)` so its scroller can shrink.

## Viewport-bucketed scenes

WebGL scenes are sized off `window.innerWidth` buckets, not the raw
pixel value, so the canvas isn't rebuilt on every resize tick. See
`pickGlobeSize` in `home.jsx`.

## Mobile navigation

`SiteNav` (in `site-shell.jsx`) collapses to a hamburger drawer below
860px. The drawer locks body scroll, dismisses on Escape and on
resize past the breakpoint, and is z-ordered below the close button so
it stays tappable. Links come from one `NAV_LINKS` list, so the bar
and the drawer can't drift apart.

## Typography that scales

Display headings use `clamp(min, vw, max)` so they shrink on phones
without media queries. Don't set inline `font-size` on hero headings
— bind to a class so media queries can override. (PR #76 had to
unwind this exact mistake on `.hero-name`.)

## When in doubt

If you're touching CSS and aren't sure whether your change is
mobile-safe, open the dev tools, resize to 360px, and scroll. If the
page scrolls horizontally, something is leaking width — usually a
fixed `min-width`, an unsized image, or a flex/grid child without
`min-width: 0`.
