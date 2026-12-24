# The Antwerp diamond heist (paper collage)

A two-minute explainer in the `/vox` skill's style. `film.json` has the narration, `scene.js` the eight desks.

    FILM_DIR=$PWD python ../operation-nimrod/narrate.py     # voice (see that folder's README)
    node render.mjs --snap 6,40                             # stills
    node render.mjs                                         # -> out/film.mp4
