---
name: hairstylist-portfolio-style
description: "Style and build guide for the avant-garde goth hairstylist portfolio site: brutalist, cyberpunk-glitch, gothic-luxury look on concrete and grainy gradients, cut-out photos, particle-portrait and dither-explosion scroll transitions, live Instagram sync through GitHub. Use it for ANY work on this site, even small ones: previews, sections, code, copy, captions, colors, motion, reviews, Instagram or GitHub setup, or a prompt for another tool."
---

# Hairstylist portfolio: style and build guide

This skill holds everything needed to design, build, write and review one specific site: the portfolio of a high-end hairstylist whose own look is avant-garde goth with an edge of punk. The full brief is in `references/brief.md`; this file holds the rules that matter on every task and the way the work is organized.

The person you're working with is the stylist's collaborator, not a developer. Explain setup steps in plain words, one step at a time, and lead each answer with the thing they can use.

## Before you start any task

1. If the task touches look, layout, structure or content, read `references/brief.md` (it's short). It is the source of truth.
2. If it touches the looks sequence, hero particles or dither, also read `references/particle-transition.md`.
3. If it touches the Instagram feed, GitHub, hosting or the token, read `references/instagram-github.md`.
4. Use `assets/tokens.css` for colors, fonts, easing and grain instead of retyping values.
5. The brief has `[BRACKETS]` (his name, city, accent color, booking link, Instagram handle). If one you need is still a bracket and the person hasn't told you, ask once; if they'd rather not say yet, keep a clearly marked placeholder.

## The rules that never bend

These exist because the site's whole idea is "his work is the only color in a dark, textured world". Each rule protects that.

- **Palette:** true black, charcoal, concrete grey and a cool bone white, plus exactly one accent color (acid green, electric violet, blood red or ice cyan; the person picks). Cream, beige, tan, yellow, orange, gold and warm off-whites are banned, including inside gradients, shadows and hover states. Warm neutrals make the site read as a generic salon, which is exactly what he isn't.
- **Photos are sacred at rest.** Portfolio images are cut-outs (background removed) standing on the site's own surface: concrete texture, then a grainy charcoal-to-black gradient, then the cut-out with a soft contact shadow. Nothing (grain, tint, filter, overlay, glitch, blend mode) ever sits on top of the subject. The particle and dither effects are transitions between looks; every look must start and end as the original high-res file, pixel-perfect. Hair detail is what clients are judging, so a soft or filtered final frame is a failure even if the effect looked cool.
- **One accent, used sparingly:** the booking button, hover states, active links, a few stray particles, the odd glitch flash. If the accent is on more than a small fraction of a screen, it stops being a pop.
- **Texture against precision:** rough concrete and grain set against razor-clean 1px lines and sharp type. Either alone is boring; the contrast is the style.
- **Effects serve the hair.** Glitch, scramble and RGB split go on type and transitions, never on a resting photo. If an effect draws the eye away from the work, cut it back.
- **Safe and fast:** mobile-first (most visitors arrive from Instagram on a phone), `prefers-reduced-motion` gets calm fades, nothing flashes more than 3 times a second (a seizure-safety limit), animate only transform, opacity and clip-path in the DOM.

When a request conflicts with these, say so in one line and ask which wins. If the person decides to change the brief, give them the updated section of `references/brief.md` so the file stays the truth.

## How the style blend translates

The person asked for a blend of brutalism, acid-brutalism, micro-industrial, future medieval, cyberpunk and glitch goth, gothic luxury, gothic minimalism and neo-minimalism. The brief turns each into concrete rules. In short: visible grid, oversized type that runs off the edge, square-cornered blocks (brutalism); tiny monospace spec labels, crosshairs, registration marks, numbered sections (micro-industrial); modern blackletter headlines and pointed-arch outlines (future medieval); scramble and RGB-split on type plus the particle/dither transitions (glitch); slow pacing and huge images (luxury); few elements per screen and lots of black (minimalism). When unsure, take something away.

## The stages of the build

Work in this order, one stage per chat where possible, and don't skip ahead: each stage settles decisions the next one depends on.

1. **Style tile:** one screen showing the palette, the three typefaces, the concrete and grain surfaces, a button, a spec label and a sample cut-out on the stage.
2. **The particle/dither transition alone,** between 2–3 looks. This is the riskiest piece, so prove it before building around it.
3. **The hero:** the particle portrait that builds on load, with his name in blackletter behind it.
4. **The other sections,** one or two at a time: manifesto, the looks sequence, services, Instagram feed, testimonials, booking.
5. **The full page together,** then the real repository, the Instagram sync and hosting.

At the end of each stage, say what's settled and what it adds to the final repository.

## Two ways of building

**Preview (in a chat, as an artifact or single HTML file).** For stages 1–4. Keep it to one file. Load libraries from a CDN the preview environment allows; if react-three-fiber won't load, use plain three.js or raw WebGL. The person's photos usually can't load inside a preview, so draw stand-in cut-outs in code: a head-and-shoulders silhouette with a mass of hair strands on a transparent canvas, in a couple of colors. That gives the particle sampler real transparency and hair-like edges to work with. Keep the same file and data names the real site will use (`/data/looks.json`, `/looks/…`) so the real images drop in later.

**Real site (a repository).** For stage 5 and every change after. React + Vite, three.js through react-three-fiber for particles, Motion (Framer Motion) for scroll-linked DOM motion, Lenis for smooth scroll. Name components after the brief's sections (`Hero`, `Manifesto`, `LooksSequence`, `Services`, `InstagramFeed`, `Testimonials`, `Book`). Data files live in `public/data/`, cut-outs in `public/looks/`, synced Instagram images in `public/instagram/`. Copy the sync workflow and script from `assets/` (details in `references/instagram-github.md`).

## Writing copy

His voice is short, sharp and severe, with a little punk attitude: confident, never salesy. Present tense, few adjectives, no exclamation marks.

- Good: "Hair as architecture. Built to be seen." / "Cut. Color. Construct." / "No trends. No templates."
- Avoid salon clichés: "transform your look", "your hair journey", "pamper yourself", "where beauty meets…".
- Spec labels are monospace and factual: `LOOK_014 / PLATINUM SHAG / 2026`, `TECHNIQUE: FREEHAND BLEACH`.
- Buttons say exactly what happens: "BOOK", "VIEW ON INSTAGRAM →".

Don't invent facts about him (awards, clients, years, prices, press). Leave a marked placeholder and ask.

## Reviewing work

When asked to review a preview, a screenshot or code, check in this order and name concrete fixes:

1. Any banned or warm color anywhere, including shadows and gradients?
2. Anything on top of a resting photo? Does each transition end on the crisp original?
3. More than one accent color, or the accent overused?
4. Texture-against-precision contrast present, or has it gone flat or messy?
5. Does any effect pull the eye from the hair?
6. Phone layout, reduced-motion fallback, flash limit, smoothness (see the performance checklist in `references/particle-transition.md`).

## Writing a prompt for another tool

If the person wants a prompt for another builder (Figma Make, v0, Lovable and the like), give one copy-paste block that covers only the part they're working on, built from the brief's wording, with the never-bend rules included. Those builders don't read this skill, so the rules have to travel inside the prompt.
