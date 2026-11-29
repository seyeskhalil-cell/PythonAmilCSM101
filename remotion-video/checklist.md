# How It Becomes: Production Checklist

Faceless animated YouTube channel: informative "how everyday things are made" videos,
2–3 min longform + Shorts. Animated with Remotion.

## Setup
- [x] 1. Install Remotion in this folder and give the Remotion Studio link
  - Remotion 4.0.547 installed in `remotion-video/`; all package versions check out.
  - Studio runs with `npx remotion studio src/index.ts` → http://localhost:3000
  - Rendering uses the preinstalled headless Chromium (`remotion.config.ts`), because the
    cloud container can't download Remotion's own browser.
  - Note: in the cloud session the Studio is only reachable inside the container. To use it
    in your own browser, run it on your computer after cloning the repo (`npm install`,
    then `npx remotion studio src/index.ts`).
- [ ] 2. Create CLAUDE.md rulebook (look, characters, motion, sound): waiting for reference thumbnails
- [ ] 3. Make a 10-second test video with synced sound effects

## Make it ours
- [ ] 4. Remake the test in 5 styles (pixel art, paper cutout, ink wash, 1930s cartoon, clay); pick one
- [ ] 5. Rewrite CLAUDE.md around the chosen style
- [ ] 6. Screenshots of high-view/low-sub "how it's made" channels → 10 video ideas

## Each video
- [ ] 7. Write the story scene by scene; wait for "go"
- [ ] 8. Animate it in Remotion
- [ ] 9. Review in Remotion Studio; apply plain-English fixes
- [ ] 10. Export MP4
- [ ] 11. 3 thumbnails + 5 titles

## Rules
- Fact-check every manufacturing step against real sources (cite them per video).
- Own name, style and visuals only; never copy another channel's branding or footage.
- Brief on progress while working.
- Keep previous versions: new files get a version suffix (`_v1`, `_v2`, …); nothing is overwritten.

## Log
- 2026-11-29: Step 1 done. Studio verified running (screenshot check).
  GitHub push still blocked (Claude GitHub App lacks access to the repo); commits are local only.
