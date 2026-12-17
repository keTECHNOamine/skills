# Particle portrait and dither explosion: how to build it

Contents: the idea · preparing each look · the scroll timeline · rendering each phase · the hero · wiring to scroll · performance checklist · fallback · testing

## The idea

Scrolling through the looks section breaks the current cut-out into an ordered dither, blows the dither cells apart into particles, and reassembles them into the next cut-out, which then resolves into the real photo. It is scrubbed by scroll: scrolling back plays it backwards. At both ends of every transition the visitor sees the real `<img>`, not the canvas, so the hair is shown at full quality.

## Preparing each look

- Input: a transparent WebP/PNG cut-out about 2400px tall.
- Draw it to an offscreen canvas at a sample size that yields the target particle count (about 30–40k desktop, 8–12k phone). Pick the sample width by trial: count opaque pixels at a small size, then scale the stride to hit the target.
- Keep only pixels with alpha > 0.5. For each, store:
  - position, normalized so the figure is centered and sized exactly like the `<img>` with `object-fit: contain` in the same box (if the two framings differ, the swap at the end jumps);
  - color (the pixel's real RGB);
  - an `edge` value: 1 if a neighbor is transparent or alpha is between 0.5 and 0.95. Edges are mostly flyaways and hair outline, used to make hair form last;
  - a random seed.
- Do the sampling off the main thread where possible (`createImageBitmap` plus an `OffscreenCanvas` in a Web Worker) and cache the result per look. Pre-sample the next look while the current one is on screen.

## Two looks into one particle buffer

Look A and look B rarely have the same particle count. Use N = max(countA, countB) and fill the shorter list by repeating random points from it. Store per-particle attributes: `posA`, `colA`, `posB`, `colB`, `edgeB`, `seed`. One `THREE.Points` mesh with a custom `ShaderMaterial` handles every phase; only uniforms change per frame.

Uniforms: `uProgress` (0–1 for this transition), `uTime`, `uCell` (dither cell size), `uAccent` (vec3), `uPointer` (hero only), `uPixelRatio`.

## The scroll timeline (per transition)

| Progress | Phase | What the visitor sees |
|---|---|---|
| 0–15% | Hold | Real `<img>` of look A. Canvas hidden. |
| 15–35% | Dither | Canvas replaces the image. Look A as an ordered Bayer 8×8 dither in its own colors; the cells grow from 1px to about 12px; one or two frames of RGB-split stutter. |
| 35–55% | Explosion | The cells become particles that burst outward and drift on curl noise. About 1–2% of particles flash the accent color. The blackletter title behind the figure scrambles to the next look's name. |
| 55–85% | Reassembly | Particles fly to look B's positions, color morphing A→B. Hair (edge particles) arrives last. |
| 85–100% | Resolve | Particles settle; the real `<img>` of look B fades in over them, then the canvas fades out. |

## Rendering each phase

**Dither (15–35%).** Easiest as a full-screen quad textured with look A, before switching to points: in the fragment shader, snap UVs to a grid of `uCell` pixels, sample the color, quantize each channel to about 4 levels using a Bayer 8×8 threshold matrix, and discard where alpha < 0.5. Grow `uCell` with progress. For the stutter, offset the R and B channel samples by a few pixels for 1–2 frames around 25%.

**Hand-off to particles (at 35%).** Start every particle at its look-A position snapped to the same `uCell` grid, drawn as a square point the size of one cell, with the quantized color. The first frame of the explosion then looks exactly like the last dither frame, so the change can't be seen.

**Explosion (35–55%).** Offset = outward direction from the figure's center × force × easeOutExpo(t) + curlNoise(pos × freq + uTime × speed) × drift. Shrink points from cell size to about 1.5px. Accent flash: if `fract(seed × 91.7) < 0.015`, mix the color toward `uAccent` with a pulse that respects the 3-flashes-a-second limit.

**Reassembly (55–85%).** Per-particle delay = `seed × 0.3 + edgeB × 0.4`, so the face and body settle first and the hair strands last. Position = mix(explodedPos, posB, easeInOutCubic(clamp((t − delay) / (1 − delay)))). Color = mix(colA, colB, the same eased value).

**Resolve (85–100%).** Particles are at `posB` with `colB`. Fade the `<img>` of look B from 0 to 1 opacity over 85–95%, then fade the canvas out over 95–100%. Check the final frame against the image file: it must match pixel for pixel.

## The hero

The same system with one look. On page load, particles start scattered (random positions in a sphere) and assemble into his portrait over about 1.8s, edges last; then the real `<img>` fades in. While idle, the canvas stays mounted but hidden; on pointer move (desktop only), show the particles and push away any within about 80px of the cursor, springing back with damping, then fade back to the image after about 1.5s still. Keep the breathing subtle (a 1–2px noise drift).

## Wiring to scroll

- The looks section is pinned; its height is about 150vh per look. Map overall progress to a transition index and a local 0–1 progress.
- Use Motion's `useScroll({ target })` (or GSAP ScrollTrigger) synced with Lenis. Write progress into a ref and read it inside `useFrame`. Never put per-frame values in React state: re-rendering 60 times a second will stutter.
- The spec caption, counter ("03 / 08") and blackletter title change at the 50% point of each transition.

## Performance checklist

- One Points mesh and one material; update uniforms, not geometry, per frame. Rebuild buffers only when the transition index changes.
- Cap the pixel ratio at 2 (`dpr={[1, 2]}`). Phones: the lower particle count and no cursor effects.
- Pause rendering when the section is off-screen (IntersectionObserver, plus `frameloop="demand"` and `invalidate()` on scroll).
- Preload the next two cut-outs; decode with `img.decode()` before the swap.
- Test on a mid-range phone, not only a laptop. Aim for a steady 60fps on desktop and at least 30 on phones; if it drops, lower the particle count before cutting effects.

## Fallback

If WebGL isn't available, or `prefers-reduced-motion: reduce` is set: no canvas at all. Crossfade the cut-outs over 400ms at the midpoint of each transition and swap the text without scrambling. The page must read fully in this mode.

## Testing the transition

- Scrub slowly forward and back through every transition: no jumps at 15%, 35% or 85%.
- At 0% and 100%, take a screenshot and compare it with the image file: identical.
- Try a look with a lot of fine flyaways and one with a sleek shape: both should read clearly mid-reassembly.
- Check flashing with a screen recording at normal speed: never more than 3 a second.
