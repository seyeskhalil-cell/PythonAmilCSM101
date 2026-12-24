# Operation Nimrod (low poly)

`film.json` holds the shots, captions and narration. `film.html` draws them, one function per shot id.

    cd .claude/kit && npm ci --ignore-scripts          # three.js, once
    node render.mjs --snap 3,20                        # quick stills
    python narrate.py                                  # voice -> out/vo (optional)
    node render.mjs --film raid                        # the action film: raid.json + raid.js (narrate.py raid)
    node render.mjs --film full                        # the full film: full.json + full.js (narrate.py full first)
    node render.mjs                                    # -> out/film.mp4

Narration is Kokoro: free, offline, no key. Once: `pip install kokoro-onnx soundfile`, then put
`kokoro-v1.0.onnx` and `voices-v1.0.bin` from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 in `.claude/kit/models/`.
British voices: bm_george, bm_lewis, bm_daniel, bm_fable, bf_emma, bf_alice, bf_isabella, bf_lily.

In `full.json`, `vo` holds several timed lines per shot. `narrate.py` moves lines apart and lengthens shots so they fit.
A shot with `keep` plays only those parts of itself, at `pace` times normal speed: use these to tighten or loosen a scene.

## The long film with a recorded narrator (`nimrod.json`)

`build_nimrod.py` holds the script, captions and scene list, and writes `nimrod.json`. `nimrod.js` adds three scenes to `full.js`.

    python3 build_nimrod.py --script       # the narration, one block per chapter
    # record each block as out/nimrod/take/1.mp3 ... 4.mp3
    python3 split_voice.py                 # cut into lines -> out/nimrod/vo
    python3 build_nimrod.py                # fit the scenes to the voice
    node render.mjs --film nimrod          # -> out/nimrod/film.mp4

Narrator: ElevenLabs "Jacob L. - Documentary, Factual Narrator", model eleven_v4. The recordings are not in the repo.

`build_story.py` makes the version told like the first film: one short line per shot, no chapters, the first film's music.
Same steps, with `story` in place of `nimrod` (two recordings: take/1.mp3 and take/2.mp3). `--subtitles` adds the spoken words as subtitles, `--captions` short summaries. `story.json` is saved with subtitles.
