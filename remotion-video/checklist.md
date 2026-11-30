# How It Becomes: Production Checklist

Faceless animated YouTube channel: informative "how everyday things are made" videos,
2–3 min longform + Shorts. Animated with Remotion.

## Setup
- [x] 1. Install Remotion in this folder and give the Remotion Studio link
  - Remotion 4.0.547 installed in `remotion-video/`; all package versions check out.
  - Studio runs with `npx remotion studio src/index.ts` → http://localhost:3000
  - Rendering uses the preinstalled headless Chromium (`remotion.config.ts`), because the
    cloud container can't download Remotion's own browser.
  - No computer available, so reviews (step 9) happen via rendered MP4s and still frames
    sent in chat instead of Studio.
- [x] 2. Create CLAUDE.md rulebook (look, characters, motion, sound)
  - v1 written from reference thumbnails (principles only: one big word, one emotion,
    dark scene + single glowing light). Original mascot "Nub", a living chunk of raw material.
- [x] 3. Make a 10-second test video with synced sound effects
  - Chocolate: bean → roasted → cracked → ground → moulded → bar. `renders/chocolate-test_v1.mp4`
  - SFX generated from scratch (`tools/make_sfx.py`), timed from the same table as the animation.
  - Sources: `videos/chocolate-test/sources.md`

## Make it ours
- [x] 4. Remake the test in 5 styles (pixel art, paper cutout, ink wash, 1930s cartoon, clay); pick one
  - All 5 rendered: `renders/style-<look>_v1.mp4`. Picked Clay, then **switched to Paper cutout** (v2).
- [x] 5. Rewrite CLAUDE.md around the chosen style
  - CLAUDE.md v2 (clay), now v3 (paper). Older versions in `docs/`.
- [ ] 6. Screenshots of high-view/low-sub "how it's made" channels → 10 video ideas

## Each video
- [ ] 7. Write the story scene by scene; wait for "go"
  - How Chocolate Is Made: `videos/how-chocolate-is-made/script_v1.md` written (13 scenes, ~2:40), sources in `sources.md`. **Waiting for go + narration choice.**
  - Note: step 4 (style pick) skipped for now at your request; this video uses the v1 look.
- [x] 8. Animate it in Remotion
  - Chocolate (clay): in progress. Shared clay toolkit `src/lib/clay.tsx`, scenes 1–6 drafted.
  - Narration added: `videos/how-chocolate-is-made/narration_v1.md` → you voice it in ElevenLabs; scene lengths will follow the audio.
- [ ] 9. Review in Remotion Studio; apply plain-English fixes
  - Chocolate v1 rendered (3:34, clay). Note: voice read the scene labels aloud.
  - Chocolate v2: paper style, labels cut from the voice (verified by transcription), 15 fps.
    Preview rendered in ~2 min (v1 took 108 min). **Waiting for your notes.**
- [ ] 10. Export MP4
- [ ] 11. 3 thumbnails + 5 titles

## Rules
- Fact-check every manufacturing step against real sources (cite them per video).
- Own name, style and visuals only; never copy another channel's branding or footage.
- Brief on progress while working.
- Keep previous versions: new files get a version suffix (`_v1`, `_v2`, …); nothing is overwritten.

## Log
- 2026-11-29: Step 1 done. Studio verified running (screenshot check).
  Pushed to GitHub: branch `remotion-video` in seyeskhalil-cell/PythonAmilCSM101.
- 2026-11-29: Step 2 done. CLAUDE.md v1 rulebook created.
- 2026-11-29: Step 3 done. Chocolate test v1 rendered. Channel name: keeping "How It Becomes" ("How It's Made" is a TV trademark; "Raw to Ready" is a PBS show).
- 2026-11-29: Step 7 started for How Chocolate Is Made. Script v1 + sources written.
- 2026-11-29: Step 4 renders done (5 looks). Clay picked.
- 2026-11-29: Step 5 done. CLAUDE.md rewritten for clay (v2).
- 2026-11-29: Step 8 started (clay). Narration script written for ElevenLabs.
- 2026-11-29: Step 8 done. Chocolate v1 rendered (108 min render on 4 cores).
- 2026-11-30: v2: switched to paper, removed spoken labels, faster rendering (15 fps, cheaper filter, half-res preview).
- 2026-11-30: Chocolate v5 + Newton v2: 1.2 s pauses between paragraphs, speaker-aimed bubble tails, fast classical (Bach Brandenburg No. 4). Calm mix rules in CLAUDE.md.

## Backlog / ideas
- **Battles format (new):** specific historical battles ("The Battle of X"), comedic lines,
  bridging fun-cartoon storytelling and detailed military history. Same pipeline (script → go →
  animate → review → export). Open: same channel or a second channel? Own look and characters,
  no copying of existing history channels. Fact-check against real historical sources.
- **Finance channel: "How to Actually Trade"** (saved): full outline in `ideas/finance-how-to-actually-trade.md`.
- **Newton: how he discovered gravity** (sketch/blueprint style, separate video): style test `renders/sketch-test_v1.mp4`. Style approved. Script v1 (story) → **v2 in-depth with the derivation** (~5:00–5:30) + clean `narration_v2.md` + sources in `videos/newton-gravity/`. Voice recorded for the short v1 cut → **Newton v1 rendered (2:40)**: `renders/newton-gravity_v1.mp4`. In-depth v2 narration still available for a part 2. Waiting for review notes.
