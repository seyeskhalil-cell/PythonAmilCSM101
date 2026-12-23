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
