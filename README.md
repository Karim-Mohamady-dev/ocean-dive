# Ocean Dive — Scroll to Dive

An original rebuild, created from a video description of a Facebook reel by
"Umair Web app developer" showing an ocean exploration scroll site. All code,
text, and visuals in this project were written from scratch for this rebuild —
no source code from the video, the seller, or any other site was copied.

## What it is

An immersive, dark-blue scroll experience that takes the visitor from the
ocean surface down to 50 metres:

- **Hero** — "SCROLL TO DIVE" with rising CSS bubbles and a button that
  starts the descent.
- **Live depth gauge** — a sticky gauge on the side shows the current depth
  (0–50 M) updating as you scroll, with a progress track, marker, max depth,
  and a creatures-spotted counter.
- **Three depth zones** — Sunlight Zone (0–10 m), Twilight Zone (10–30 m),
  and Midnight Zone (30–50 m). The page background deepens progressively
  with scroll, and each zone's creatures (drawn with original CSS/SVG
  shapes) fade and slide in via IntersectionObserver.
- **Descending submersible** — a small submersible visual travels down the
  page driven by scroll progress.
- **Creatures spotted checklist** — tap a creature in any zone to mark it
  spotted; the state persists in `localStorage`.
- **Zone nav dots** — jump to any zone and highlight the current one.
- **The Deep (50 m)** — a dive log summary (max depth reached, creatures
  spotted, time on the dive — all persisted in `localStorage`) plus a
  "Resurface" button that scrolls back to the top.

## Tech

React + TypeScript + Vite + Tailwind CSS v4. Bilingual English/Arabic with a
language toggle that saves the preference (`ocean-dive-lang` in
`localStorage`); RTL layout via the `dir` attribute when Arabic is selected.
Respects `prefers-reduced-motion` (scroll animations disabled, content shown
statically). All demo content is labelled as demo, and depths use a
simplified demo scale — real ocean zones run far deeper.

## Run

```bash
npm run build   # type-check + production build
npm run dev     # local dev server
```
