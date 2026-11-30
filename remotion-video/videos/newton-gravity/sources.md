# How Newton Discovered Gravity: sources

| Claim (scene) | Sources |
|---|---|
| Apple-on-head is a myth; the real account is Stukeley's memoir (conversation 15 Apr 1726, published 1752); Conduitt also heard it from Newton (1, 3) | [Scientific American](https://www.scientificamerican.com/blog/observations/whats-the-real-story-with-newton-and-the-apple-see-for-yourself/), [History.com](https://www.history.com/news/did-an-apple-really-fall-on-isaac-newtons-head), [Royal Society manuscript via NBC](https://www.nbcnews.com/id/wbna34944738), [Stukeley text (physics.info)](https://physics.info/gravitation/quote-newton.shtml) |
| Plague closed Cambridge 1665; Newton at Woolsthorpe 1665–67 (2) | [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/isaac-newton-4/), [Physics World](https://physicsworld.com/a/newtons-apple-the-birth-of-a/) (Stukeley writes 1666 for his retreat; sources differ on exact months) |
| "Why not sideways or upwards… toward the centre of the Earth" (3) | Stukeley's memoir ([physics.info transcription](https://physics.info/gravitation/quote-newton.shtml)) |
| Newton's cannon thought experiment → orbit (5) | Newton, *A Treatise of the System of the World* (1728); [NASA Stargaze](https://pwg.gsfc.nasa.gov/stargaze/Sgravity.htm) |
| Moon ≈ 60 Earth radii; inverse square → 1/3600; Moon's acceleration ≈ 0.0027 m/s² matches (6) | [Britannica: Newton's law of gravity](https://www.britannica.com/science/gravity-physics/Newtons-law-of-gravity), [Newton's two Moon-tests (DIO)](https://www.dioi.org/kn/newtonmoontest.htm) (historians debate how precise his first test was) |
| Halley's 1684 visit, "an ellipse", couldn't find the calculation, sent proof in Nov (De motu) (7) | [APS: This Month in Physics History](https://www.aps.org/apsnews/2000/07/isaac-newton-principia), [Britannica: Halley](https://www.britannica.com/biography/Edmond-Halley) |
| Principia 1687; Halley paid printing costs; Hooke claimed priority on inverse square (8) | [Cambridge University Library](https://exhibitions.lib.cam.ac.uk/linesofthought/?p=164), [Britannica: Halley](https://www.britannica.com/biography/Edmond-Halley), [APS](https://www.aps.org/apsnews/2000/07/isaac-newton-principia) |
| F = G·m₁m₂/r² is modern notation; G was measured later (Cavendish 1798) (9) | [Britannica: Newton's law of gravity](https://www.britannica.com/science/gravity-physics/Newtons-law-of-gravity) |

## Added for v2 (derivation)
| Claim (v2 scene) | Sources / check |
|---|---|
| Kepler's third law T² ∝ r³, published 1619 (*Harmonices Mundi*) (6) | [Britannica: Kepler's laws](https://www.britannica.com/science/Keplers-laws-of-planetary-motion) |
| Circular orbit: a = v²/r, v = 2πr/T → a = 4π²r/T²; with T² ∝ r³ → a ∝ 1/r² (7–8) | Standard derivation (simplified to circles); Newton proved the general elliptical case in the Principia ([Britannica: Newton's law of gravity](https://www.britannica.com/science/gravity-physics/Newtons-law-of-gravity)) |
| Moon test numbers: r ≈ 384,400 km (≈ 60.3 Earth radii), T ≈ 27.32 d → 4π²r/T² ≈ 0.00272 m/s²; 9.81/3600 ≈ 0.00273 m/s² (9) | Computed in `tools`-free check (Python): 0.002724 vs 0.002725. [Britannica](https://www.britannica.com/science/gravity-physics/Newtons-law-of-gravity) |
| Objects fall at the same rate without air (feather & hammer) (10) | Galileo; demonstrated on the Moon by Apollo 15 (1971) ([NASA](https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html)) |
| Cavendish torsion balance, 1798; measured Earth's density (5.448, printed 5.48 due to an arithmetic slip); implies G ≈ 6.74×10⁻¹¹ vs modern 6.674×10⁻¹¹; "G" symbol came later (12) | [APS: Cavendish weighs the world](https://aps.org/apsnews/2008/06/1798-cavendish-weighs-world), [Wikipedia: Cavendish experiment](https://en.wikipedia.org/wiki/Cavendish_experiment) |
| Earth's mass M = gR²/G ≈ 5.97×10²⁴ kg (12) | Computed: 9.81 × (6.371×10⁶ m)² / 6.674×10⁻¹¹ = 5.97×10²⁴ kg |
