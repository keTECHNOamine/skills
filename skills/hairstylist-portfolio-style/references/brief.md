# Hairstylist portfolio: master brief

This is the full, current brief for the site. When the person changes a decision, update this file (and give them the new section) so it stays the source of truth.

---

Build a portfolio website for [HIS NAME], a high-end hairstylist in [CITY]. His look is
avant-garde goth with an edge of punk. The site should feel like a luxury fashion house
built inside a concrete bunker: severe, dark, precise and a little dangerous. His work is
the only full-color thing on the page. Every portfolio image is a cut-out (background
removed), with the subject standing directly on the site's own concrete-and-grain surface.

## The blend (how each style shows up)

- Brutalism / acid-brutalism: raw, visible grid lines; oversized type that runs off the
  edge of the screen; hard rectangular blocks; buttons with no rounded corners; one acid
  accent color used sparingly but at full strength.
- Micro-industrial: tiny monospace spec labels ("LOOK_014 / PLATINUM SHAG / 2026"),
  crosshair and registration marks at section corners, thin 1px rules, numbered sections
  (01 — 07), coordinates and timestamps.
- Future medieval: a modern blackletter display face for big headlines; thin
  ornamental dividers drawn as clean vector lines; an occasional pointed-arch frame
  drawn as a 1px outline behind a cut-out.
- Cyberpunk & glitch goth: brief RGB-split and scramble effects on type; the particle and
  dither transitions below carry the digital, glitchy energy.
- Gothic luxury: generous spacing, slow and deliberate pacing, very large images.
- Gothic minimalism / neo-minimalism: few elements per screen, strict alignment, lots of
  black space. When in doubt, take something away.

## Color

- Base: true black #0A0A0A, charcoal #1C1C1E, concrete grey #6E6E73, bone white #F2F2F2
  (cool, not warm).
- One accent color: [pick one: acid green #3DFF8F / electric violet #8B3DFF /
  blood red #D1001F / ice cyan #00E5FF]. Use it only for the booking button, hover states,
  active links, a few stray particles and the occasional glitch flash.
- BANNED: cream, beige, tan, yellow, orange, gold, warm off-whites, and any gradient that
  runs through those.

## Surface and cut-outs (the contrast of textures is the whole point)

- The stage behind every image has three layers:
  1. a concrete surface texture (desaturated, cool grey, subtle);
  2. a grainy gradient on top (charcoal to black, blended with multiply/overlay), with an
     SVG feTurbulence noise layer at ~6–10% opacity; the gradient's angle shifts slowly
     from one look to the next;
  3. the cut-out subject (transparent WebP/PNG) on top, sharp and full color, with a very
     soft contact shadow so it sits on the concrete rather than floating.
- Depth: a look's name in giant blackletter can sit BEHIND the subject, with the cut-out
  overlapping the letters, like a magazine cover.
- Rough concrete and grain against razor-clean 1px lines and sharp type.
- RULE: no grain, tint, filter or overlay is ever placed on top of the subject. At rest,
  every image is the original high-res file, full color and untouched.

## Typography

- Display: a modern blackletter (e.g. Grenze Gotisch or Pirata One), very large, used
  only for his name, look names and section titles.
- Headings/UI: a tight grotesk (e.g. Inter Tight or Space Grotesk), uppercase, wide
  letter-spacing for small labels.
- Micro labels: a monospace font (e.g. JetBrains Mono or IBM Plex Mono) at 10–12px.

## Signature motion: particle portrait + dither explosion

Build this with WebGL (three.js / react-three-fiber, using a Points cloud with a custom
shader), not DOM elements.

- Particle portrait: sample each cut-out's pixels onto a hidden canvas, keeping only
  pixels where alpha > 0.5, so only the person and the hair become particles and the
  background never does. Each particle keeps its pixel's real color.
- The transition from one look to the next is tied to scroll progress (it scrubs
  forwards and backwards with the scroll wheel; it is not a timed animation):
  - 0–15%: Look A holds, crisp, as the real `<img>`.
  - 15–35%, dither: Look A swaps to its canvas version and breaks into an ordered
    (Bayer 8×8) dither in its own colors. The dither cells grow coarser and blockier,
    with a 1–2 frame RGB-split stutter.
  - 35–55%, explosion: the dither cells burst outward into thousands of particles that
    drift on curl noise. A few particles flash the accent color. The blackletter title
    behind the subject scrambles to the next look's name.
  - 55–85%, reassembly: the particles fly into Look B's silhouette, morphing from A's
    colors to B's, with the hair strands forming last.
  - 85–100%, resolve: the particles settle, the real high-res `<img>` of Look B fades in
    on top, and the canvas fades out. The final frame must be pixel-perfect.
- Hero: his own portrait (or his signature look) builds itself out of particles on page
  load. At rest it breathes slightly; the cursor pushes particles away within a small
  radius, and they spring back.
- Performance: about 30–40k particles on desktop and 8–12k on phones; cap
  devicePixelRatio at 2; preload and pre-sample the next look while the current one is
  on screen; pause rendering when the section is off-screen.
- Fallback: when WebGL isn't available or prefers-reduced-motion is on, replace the
  whole effect with a simple crossfade between the cut-outs.

## Other motion

- Smooth, weighted page scrolling (Lenis-style) against hard, sudden UI transitions.
- Headlines: a scramble/decode effect, or a 150ms RGB-split glitch that resolves cleanly.
- Use Motion / Framer Motion (useScroll + useTransform) for parallax on crosshair marks,
  labels and the gradient angle.
- Easing: cubic-bezier(0.83, 0, 0.17, 1). Animate only transform, opacity and
  clip-path in the DOM.
- Custom cursor: a small crosshair that becomes a circle reading "VIEW" over a look.
- Safety: nothing flashes more than 3 times per second. With prefers-reduced-motion
  on, turn off glitch, particles, parallax, pinning, smooth scrolling and the marquee,
  and use simple fades instead.

## Page structure (one long scrolling page)

1. **Hero**: the particle-portrait figure on the concrete stage. His name in huge
   blackletter bleeds off the edges behind him. Monospace labels sit in the corners
   (location, "EST. [YEAR]", "SCROLL ↓").
2. **Manifesto**: 2–3 short, sharp lines about his approach, on bare concrete. Each line
   reveals with a scramble-to-text effect.
3. **The looks**: a pinned, full-screen sequence of 6–10 cut-out looks, connected by the
   particle/dither transition above. Each look has a spec-sheet caption (LOOK number,
   technique, products) in one corner and a progress counter ("03 / 08") in another.
   Read the looks from `/data/looks.json` (the file `public/data/looks.json`): `[{ id, title, technique, products, image }]`,
   with the images in `public/looks/` as transparent WebP files about 2400px tall.
4. **Services**: a brutalist table with thin rules (service / duration / from price). The
   row under the cursor fills with the accent color, with the text switching to black.
5. **Live Instagram feed**: an asymmetric masonry grid of his latest posts, shown as
   normal rectangular photos in thin 1px frames (details below).
6. **Press / testimonials**: one quote at a time, large, with a dither-dissolve between
   quotes.
7. **Book**: a full-width black block with a huge accent-colored "BOOK" button linking to
   [BOOKING URL]. Studio address, hours and @[instagram handle] in monospace.

A slow, endless marquee strip ("CUT — COLOR — CONSTRUCT — DESTROY —") runs between a
few sections.

## Instagram auto-sync (new posts appear on the site automatically)

- The gallery reads from `/data/instagram.json` (the file `public/data/instagram.json`) shaped like
  `[{ id, caption, mediaType, imageUrl, permalink, timestamp }]`.
- Show the newest 12, newest first. Clicking one opens a full-screen black lightbox
  with the caption in monospace and a "VIEW ON INSTAGRAM →" link. Show videos and
  carousels using their cover image.
- Until real data arrives, use 12 placeholder posts.
- Loading state: dark skeleton blocks with a faint scanline shimmer.
- If the feed is empty or fails, show a "FOLLOW @[handle]" block instead of an error.
- Requires an Instagram Business or Creator account.

## GitHub

- React + Vite project that can be connected to a GitHub repository and deployed from
  (Vercel or Netlify, which redeploy on every commit).
- `.github/workflows/instagram-sync.yml` (copy it from `assets/`, with `assets/instagram-sync.mjs`) runs every 6 hours and can also be started by
  hand. It should:
  1. call the Instagram API with Instagram Login (`graph.instagram.com/me/media`) using
     the `IG_ACCESS_TOKEN` repository secret;
  2. download each image into `public/instagram/` (Instagram's own image links expire);
  3. rewrite `public/data/instagram.json` and commit only when something is new, which triggers
     a redeploy;
  4. refresh the long-lived token so it doesn't expire after 60 days.
- Never put the token in front-end code. Include a README with setup steps, including
  how to add a new look to `public/data/looks.json`.

## Responsive

- Mobile-first, since most visitors come from Instagram.
- On phones: the looks sequence stays pinned and full-screen with fewer particles; the
  giant type still bleeds off-screen but stays readable; the Instagram grid becomes 2
  columns; the custom cursor and cursor-repel are off; tap targets are at least 44px.
- The site should feel just as severe and premium on a phone as on a big screen.

## Asset notes

- Cut-outs: hair is the hardest thing to cut out. Use a tool with hair refinement, keep
  the flyaways, check every edge against black, and export transparent WebP/PNG about
  2400px tall.
- Instagram posts are not cut out; only the curated looks get the particle treatment.
