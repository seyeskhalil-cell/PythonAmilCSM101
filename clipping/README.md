# Clipping toolkit

```bash
pip install -r requirements.txt     # also needs ffmpeg installed
```

| Step | Command |
|---|---|
| Grab a VOD / YouTube video | `python clip.py download "<url>"` → `sources/` |
| Cut one clip | `python clip.py cut "sources/vod.mp4" 1:02:10 1:02:45 -n clutch` |
| Vertical 9:16 (TikTok/Shorts/Reels) | add `--vertical` (1080x1920, blurred background fill) |
| Auto-captions (burned in) | add `--captions` (needs `faster-whisper`) |
| Many clips at once | list them in `clips.csv`, then `python clip.py batch clips.csv` |

Output goes to `clips/`. `sources/` and `clips/` are git-ignored so videos never get committed.

Workflow tip: while watching a VOD, jot timestamps into `clips.csv`, then batch-export everything in one go.
Only clip content you have rights to or that the creator allows clipping of.
