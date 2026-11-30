# Sketch / Blueprint style (for explainer videos)

Approved from `renders/sketch-test_v1.mp4` (Newton test). Use for science/history explainers.
Code: `src/videos/sketch-test/SketchTest_v1.tsx` (Ink, Note, Dim helpers).

- **Black ink only** on off-white paper `#F3F0E8` with a faint blueprint grid (120px major / 24px minor).
- **Lines draw themselves on** (pathLength + dash offset); filled shapes fill only once drawn.
- **Boil:** light displacement wobble that changes every 2 frames (hand-redrawn feel). Cheap filter.
- **Lettering:** Caveat Bold for titles, Architects Daughter for notes; notes write letter by letter.
- **Blueprint vocabulary:** measurement arrows with ticks, dashed orbits/guides, hatched ground,
  labels in caps, equations written in and underlined.
- **Sound:** pencil scribble on every draw, pencil tap/thud on impacts, calm music bed
  ("Wallpaper", Kevin MacLeod, CC BY 4.0, credit in description).
- Renders at 15 fps.
