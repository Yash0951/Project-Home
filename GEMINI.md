# Project Home — 1-Year Anniversary Build Rules

## Tech Stack & Repo Context
- Framework: React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion.
- Preserve the existing 12-section site (`src/App.tsx`, `src/data.ts`, `src/context/AppContext.tsx`, `src/components/`) at `/classic`.
- Do NOT break existing assets in `public/` (especially `public/Chahun Main Ya Naa (full).mp3` and `public/images/`).

## Git & Vercel Rules
- Work on a feature branch (`anniversary-v2`), NOT directly on `main`.
- Add `vercel.json` in the repo root with a Vite SPA rewrite (`"/(.*)" -> "/index.html"`) so `/classic` works on direct load and refresh.

## Visual Design System (Blush Stationery — Tactile Scrapbook)
- Anti-AI handcrafted aesthetic: NO glowing SaaS gradients, NO stat boxes (`365 | 8,760 | ∞`), NO emojis in headings, NO traditional top navbar.
- Palette:
  - Page background: `#FBF2F3` with subtle rose grid-paper lines (`24px` grid).
  - Primary ink: `#2E1F24` (body `#4A353C` / `#5C434B`).
  - Dusty rose accents: `#9E475B`, `#7A3B4B`, `#B85D70`.
  - Cards/notes: `#FFFDFB` ruled notebook paper; masking tape `#F4CBD4/75` with `#D8A7B1/60` border.
- Typography: `Cormorant Garamond` (headings/serif), `Caveat` (handwritten notes/Polaroid captions), `IBM Plex Mono` (dates/labels), `Inter` (`16px–18px` readable body).
- Animations: Smooth Framer Motion transitions throughout (`easeOut` / soft springs).

## Performance & Verification
- Optimize new photos to `.webp` (max `1200px` wide) and use `loading="lazy"` on below-the-fold images.
- Always run `npm run build` and verify both desktop and mobile layouts in the browser before committing.