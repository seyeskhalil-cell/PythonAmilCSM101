# How It Becomes: Channel Rulebook (v2, CLAY)

Faceless animated YouTube channel explaining how everyday things are made.
Longform 2–3 min (16:9, 1920×1080, 30fps) + Shorts (9:16, 1080×1920, 30fps, ≤60s).
Everything is animated in Remotion (this folder). `checklist.md` tracks progress.
Chosen style: **Clay** (step 4). Reference render: `renders/style-clay_v1.mp4`.
Previous rulebook: `docs/CLAUDE_v1.md`.

## 0. Non-negotiables
- **Facts first.** Every manufacturing step, number, temperature and machine name is checked
  against real sources. Each video has `videos/<slug>/sources.md`. Where sources differ, use a
  range ("typically 5–7 days") or the most common process.
- **Ours only.** Own name, characters, palette, music and SFX. Never copy another channel's
  mascot, thumbnail layout, lettering, or footage. References = principles, not looks.
- **Never overwrite.** New versions get `_v2`, `_v3`… (compositions, scripts, renders,
  thumbnails). Old versions stay. Finished renders are copied to `renders/`.
- **Safe assets only.** SFX are synthesized by `tools/make_sfx.py`; any other audio/font must be
  royalty-free or open-licensed and listed in `assets/LICENSES.md`.
- **No narration for now.** Story is carried by on-screen text, character acting, music and
  SFX. Keep text short enough to read twice.

## 1. The clay look
It should feel like a tabletop stop-motion set filmed under one warm lamp.
- **No outlines.** Shapes are defined by color, light and shadow only (`outline: 0`).
  Facial features (eyes, mouths, arm "rolls") are the only dark lines, as if pressed into clay.
- **Light:** one warm key light from the **top-left** (the `fx-clay` filter's point light).
  Every object gets a soft highlight top-left and a soft contact shadow below (dy ≈ 14px).
  Never add a second light direction.
- **Surface:** slightly lumpy edges plus faint thumbprint texture (built into `fx-clay`).
  The lumps "boil" (change) on every new drawing, which is part of the charm. Never perfectly smooth.
- **Shapes:** chunky, rounded, a little imperfect. Thick parts (≥ 20px). Nothing hairline-thin:
  it wouldn't survive being made of clay.
- **Stage:** deep warm-brown backdrop with a soft spotlight pool behind the action; a darker
  "tabletop" floor at y ≈ 880. The material being made is the brightest thing on screen.
- **Palette** (from `src/videos/style-test/looks.tsx` → `clay`):
  - Backdrop `#3A2E2A`, spotlight `#5A463C`, heat glow `#8A4A22`
  - Forge Amber `#FF8C2E` (heat, molten, highlights) · Coolant Teal `#38B2A6` (water, cooling, machines)
  - Hard-hat yellow `#FFC93C` / `#E0A21A` · eye white `#FFF8EE` · features `#2A1C16`
  - Metal `#7E8C92` · tray/machine dark `#5C5550`
  - Product colors are picked per video but stay warm and saturated, like real modelling clay.
- **Text:** Inter Display Black (bundled), hard-hat yellow, run through the same clay filter
  so the letters look like they're made of clay too. 1–3 words, top of frame, never over the action.
- **Thumbnails:** one clay "set" photo-look, Nub mid-transformation with a big reaction,
  1–2 clay words, brand arrow "→" bottom-right.

## 2. Characters
- **Nub** (mascot): a lump of the video's raw material with big eyes, stubby rolled-clay arms
  and a tiny yellow hard hat. Nub goes through the process, reacts, and becomes the product.
  - Never a human head, never pale/round-faced. Nub is a material.
  - Expressions: big and readable. Squash on landings, sweat beads when hot, dizzy spirals
    when spun, proud arms-up at the end.
- **Machines:** chunky clay machines in metal/teal with "faces" implied by gauges and lights,
  no mouths. They're precise and neutral; Nub supplies the emotion.
- **Humans:** only clay hands/gloves entering the frame, never full faces.

## 3. Motion
- **On twos.** Animation updates every 2 frames (`step: 2`, so 15 drawings/s on a 30fps
  timeline). This is the stop-motion feel; do not animate on ones. Audio stays frame-accurate.
- **Weight:** clay is heavy and soft. Springs with damping 12–15, generous squash & stretch,
  small settle wobble after every stop.
- **Machines** use `Easing.inOut(Easing.cubic)`: mechanical and exact, contrasting with Nub.
- **Process steps are transformations:** material morphs, heats (shifts toward amber), cools
  (toward teal), changes shape. No hard jump cuts between material states.
- **Camera:** slow push-ins (1.0 → 1.08) during explanations, small punch-in on reveals; camera
  moves are smooth (not stepped) like a motion-control rig.
- **Pacing:** something changes every 2–4 s (longform), every 1–2 s (Shorts). Hold key text ≥ 1.5 s.

## 4. Sound
- **Every action has a sound** starting on its exact frame. SFX timings live in the same
  timing table as the animation (see `T`/`SFX` in the style test) so they can't drift.
- **Layers:** factory hum ambience (low) → SFX (clear, punchy) → light music bed.
  No narration for now; music can sit a bit higher, but never masks SFX.
- **Levels:** peaks below −3 dBFS; check with `ffmpeg -af volumedetect` after each render.
- **Signature:** the rising **ding-whoosh** when Nub becomes the product (end of every video).
- Clay-friendly SFX: soft squishes, thuds and pops suit the material; add them to
  `tools/make_sfx.py` as needed (regenerate, never hand-edit WAVs).

## 5. Video structure
Longform: **Hook** (0–10 s: finished object → "it started as… this?") → **raw material** (Nub
appears) → **3–6+ process steps** (what happens → why → one surprising fact, as short text)
→ **reveal** (Nub becomes the product + signature sound) → **outro** (≤ 5 s, next-video tease).
Shorts: one step or one surprising fact, hook in the first second.

## 6. Code & files
- Clay look tokens + filter: `src/videos/style-test/looks.tsx` (`LOOKS` → `clay`, `fx-clay`).
  New videos import these instead of redefining them (move them into `src/lib/` when the
  first full video is built).
- One component per scene in `src/videos/<slug>/scenes/`; one timing table per video.
- All animation from `useCurrentFrame()` (no CSS animations); apply `step` holds via
  `Math.floor(frame / 2) * 2`.
- Rendering uses the preinstalled Chromium in the cloud container (`remotion.config.ts`).
- `videos/<slug>/script_v<N>.md`, `sources.md`, `thumbnails/`; renders `out/<slug>_v<N>.mp4`
  (git-ignored) and copied to `renders/`.
