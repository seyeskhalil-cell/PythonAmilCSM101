# How Newton Discovered Gravity: Script v2 (in-depth explainer, with the derivation)

Style: sketch / blueprint (`docs/STYLE_sketch.md`). Target ≈ 5:00–5:30 (≈ 830 words). Calm mix (CLAUDE.md §4).
Narration for ElevenLabs: `narration_v2.md` (clean text, no labels). Facts: `sources.md`.
v1 (story-only, ~2:40) kept as `script_v1.md`.

Math is shown as hand-written lines that build up step by step, with each new term circled
or underlined as the voice says it. Numbers are rounded and labelled "≈".

### 1. Hook: the myth (0:00–0:12)
- DRAWN: apple bonks Newton's head, then a big ink ✗ "NOPE". Then: "F = G·Mm/r²" written large with a "?" beside it.
- NOTES: "THE MYTH ✗", "where does THIS come from?"

### 2. 1665: plague (0:12–0:28)
- DRAWN: sketch map Cambridge → Woolsthorpe; calendar "1665"; young Newton with books.

### 3. The real apple (0:28–0:46)
- DRAWN: apple falls straight down; "sideways? ✗ up? ✗ → toward Earth's centre".

### 4. The leap to the Moon (0:46–1:00)
- DRAWN: dotted line from tree top up to the Moon. "same pull?"

### 5. Falling and missing: orbits (1:00–1:20)
- DRAWN: Newton's cannon: slow / faster / fast enough = orbit. Moon on the same curve.

### 6. The clue: Kepler's third law (1:20–1:40)
- DRAWN: Sun with planets on circles; a small hand-drawn table (planet, r, T); then the
  rule written: "T² ∝ r³", "Kepler, 1619".
- NOTES: "farther out → much slower year"

### 7. Step 1: what does it take to go in a circle? (1:40–2:05)
- DRAWN: ball on a circle, velocity arrow v tangent, acceleration arrow a pointing to centre.
  Lines build: "a = v²/r" → "v = 2πr/T" (one lap ÷ one year) → "a = 4π²r / T²".

### 8. Step 2: plug in Kepler (2:05–2:30)
- DRAWN: "T² = k·r³" slides into the denominator: "a = 4π²r / (k r³)" → cancel r → "a = 4π²/(k r²)"
  → boxed: "a ∝ 1/r²". Then a little diagram: distance ×2 → pull ÷4; ×3 → ÷9.
- NOTES: "THE INVERSE SQUARE LAW"

### 9. Step 3: test it on the Moon, with real numbers (2:30–3:00)
- DRAWN: Left column "prediction": g ≈ 9.8 m/s², Moon ≈ 60 Earth radii away → 9.8 / 60² ≈ 0.0027 m/s².
  Right column "measurement": Moon's orbit r ≈ 384,000 km, T ≈ 27.3 days → 4π²r/T² ≈ 0.0027 m/s².
  Big ✓ between the columns: "SAME".

### 10. Step 4: where do the masses come from? (3:00–3:25)
- DRAWN: a feather & hammer (no air) falling together → "every mass falls the same way → pull ∝ m".
  Two bodies pulling each other with equal arrows → "pull is mutual → also ∝ M".
  Assemble: "F ∝ M·m / r²" → "F = G·M·m / r²", with G circled: "a constant… but how big?"

### 11. Halley, the Principia & Hooke (3:25–3:50)
- DRAWN: 1684 Halley at the door: "orbit shape?" → "an ellipse!" (lost notes gag).
  Book "PRINCIPIA 1687 (paid for by Halley)". Hooke: "I said that first!"
- NOTES: "real orbits are ellipses; Newton proved the full case"

### 12. Weighing the Earth: Cavendish (3:50–4:15)
- DRAWN: torsion balance sketch: rod with two small balls on a wire, two big lead balls, tiny twist
  arrow. "1798". Then: "G ≈ 6.67 × 10⁻¹¹" and "g = G·M/R² → M = g·R²/G ≈ 6 × 10²⁴ kg".
- NOTES: "first measurement of gravity between lab objects", "→ mass of the Earth!"

### 13. Outro (4:15–4:30)
- DRAWN: back to the tree; "ground = sky" underlined twice.
