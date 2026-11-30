# How It Becomes: Channel Rulebook (v3, PAPER CUTOUT)

Faceless animated YouTube channel explaining how everyday things are made.
Longform 2–3 min (16:9, 1920×1080, 30fps) + Shorts (9:16, 1080×1920, 30fps, ≤60s).
Everything is animated in Remotion (this folder). `checklist.md` tracks progress.
Chosen style: **Paper cutout** (switched from clay). Reference: `renders/how-chocolate-is-made_v2.mp4`.
Previous rulebooks: `docs/CLAUDE_v1.md` (pre-style), `docs/CLAUDE_v2_clay.md` (clay).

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
- **Narration:** ElevenLabs voice supplied by the owner. Give them narration text with NO labels,
  headings or notes in it (anything pasted gets read aloud). Bottom fact boxes act as subtitles.

## 1. The paper cutout look
It should feel like cut-paper shapes moved by hand on a cardboard table under a soft lamp.
- **No outlines.** Shapes are flat colored paper. Separation comes from color and the drop
  shadow each piece casts (`fx-paperlite`: torn-edge wobble + shadow dx 6 / dy 9).
- **Edges:** slightly torn/uneven, and the wobble changes with every drawing (it "boils").
  Never perfectly clean vector edges.
- **Stage:** cardboard background (`public/textures/cardboard.jpg`, a pre-made image, never a
  per-frame texture filter) + a brown cardboard "table" strip at y ≈ 870. Heat/light is a soft
  colored glow laid over the cardboard.
- **Palette** (`looks.tsx` → `paper`): cardboard `#C9A57A`/`#D8B98F`, kraft table `#8C6A48`,
  amber `#F08A24`, teal `#3FA7A0`, hard-hat yellow `#F7C948`, cream paper `#FBF6EC`,
  dark ink-brown `#4A3426`. Product colors per video: flat, warm, like construction paper.
- **Text:** captions are **letter tiles**, each letter on its own little paper square
  (cream/yellow/teal/amber), slightly rotated, with the same drop shadow. Labels drawn on the
  cardboard use dark brown (`K.label` = `#3A2A1E`), never light text on the tan background.
- **Thumbnails:** a cut-paper scene, Nub mid-transformation with a big reaction, 1–2 tile words,
  amber "→" bottom-right.

## 2. Characters
- **Nub** (mascot): a lump of the video's raw material with big eyes, stubby paper-strip arms
  and a tiny yellow hard hat. Nub goes through the process, reacts, and becomes the product.
  - Never a human head, never pale/round-faced. Nub is a material.
  - Expressions: big and readable. Squash on landings, sweat beads when hot, dizzy spirals
    when spun, proud arms-up at the end.
- **Machines:** chunky cut-paper machines in metal/teal with "faces" implied by gauges and lights,
  no mouths. They're precise and neutral; Nub supplies the emotion.
- **Humans:** only paper-cut hands/gloves entering the frame, never full faces.

## 3. Motion
- **Render at 15 fps.** Scenes are authored in 30 fps frames; compositions render at 15 fps
  (`ThemeRoot rate=2`), so every rendered frame is a new paper "drawing". Stop-motion feel, half
  the render time. Audio stays sample-accurate.
- **Weight:** paper is light: quick springs (damping 11–14), small squash & stretch, pieces
  flutter and settle.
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
- **Mix (owner feedback, Nov 30):** go LIGHT on SFX. Narration is the loudest thing.
  - Voice normalized to about −16 LUFS (`ffmpeg -af loudnorm=I=-16:TP=-1.5`), volume 1.
  - SFX master gain 0.35 (`ThemeRoot sfxGain`), and no constant hum/ambience.
  - Music: calm/serene piano by default, ~0.28 under the voice, up to ~0.5 in intro/outro, fade out at the end.
  - Peaks below −1.5 dBFS; check with `ffmpeg -af volumedetect` after each render.
- **Signature:** the rising **ding-whoosh** when Nub becomes the product (end of every video).
- Paper-friendly SFX: rustles, flaps, pops and thuds suit the material; add them to
  `tools/make_sfx.py` as needed (regenerate, never hand-edit WAVs).

## 5. Video structure
Longform: **Hook** (0–10 s: finished object → "it started as… this?") → **raw material** (Nub
appears) → **3–6+ process steps** (what happens → why → one surprising fact, as short text)
→ **reveal** (Nub becomes the product + signature sound) → **outro** (≤ 5 s, next-video tease).
Shorts: one step or one surprising fact, hook in the first second.

## 6. Code & files
- Rendering: preview at half resolution (`--scale=0.5`, ~2 min) for review rounds, then full HD
  for the final export.
- Toolkit: `src/lib/clay.tsx` (ThemeRoot, Backdrop, Caption, Fact, Bubble, Sfx…) works for both
  looks; `PAPER` is the paper look used for videos. Look tokens/filters: `src/videos/style-test/looks.tsx`.
- One component per scene in `src/videos/<slug>/scenes/`; one timing table per video.
- All animation from `useCurrentFrame()` (no CSS animations); apply `step` holds via
  `Math.floor(frame / 2) * 2`.
- Rendering uses the preinstalled Chromium in the cloud container (`remotion.config.ts`).
- `videos/<slug>/script_v<N>.md`, `sources.md`, `thumbnails/`; renders `out/<slug>_v<N>.mp4`
  (git-ignored) and copied to `renders/`.
