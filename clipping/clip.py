#!/usr/bin/env python3
"""Clipping toolkit: download videos, cut clips, make vertical (9:16) shorts.

Usage:
  python clip.py download <url>                       # saves to sources/
  python clip.py cut <video> <start> <end> [-n name] [--vertical] [--captions]
  python clip.py batch clips.csv [--vertical] [--captions]
  python clip.py join part1.mp4 part2.mp4 ... [-n name]   # stitch screen recordings
  python clip.py narrate <video> <voice.m4a> [-n name] [--vertical] [--captions]

Times can be seconds (95), MM:SS (1:35) or HH:MM:SS (0:01:35).
Requires ffmpeg. `download` needs yt-dlp; `--captions` needs faster-whisper.
"""
import argparse
import csv
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCES = ROOT / "sources"
CLIPS = ROOT / "clips"


def to_seconds(t: str) -> float:
    parts = [float(p) for p in str(t).strip().split(":")]
    secs = 0.0
    for p in parts:
        secs = secs * 60 + p
    return secs


def safe_name(s: str) -> str:
    return re.sub(r"[^\w\-]+", "_", s).strip("_") or "clip"


def run(cmd):
    print("$", " ".join(str(c) for c in cmd))
    subprocess.run(cmd, check=True)


def download(url: str) -> None:
    SOURCES.mkdir(exist_ok=True)
    run([sys.executable, "-m", "yt_dlp",
         "-f", "bv*[height<=1080]+ba/b[height<=1080]/b",
         "--merge-output-format", "mp4",
         "-o", str(SOURCES / "%(title).80s [%(id)s].%(ext)s"), url])


def make_srt(video: Path, srt: Path) -> None:
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("Captions need faster-whisper: pip install faster-whisper")
    model = WhisperModel("small", device="auto", compute_type="int8")
    segments, _ = model.transcribe(str(video), word_timestamps=True)

    def ts(x):
        h, r = divmod(x, 3600); m, s = divmod(r, 60)
        return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"

    # Short 3-word chunks read best on vertical video.
    lines, i = [], 1
    for seg in segments:
        words = list(seg.words or [])
        for k in range(0, len(words), 3):
            chunk = words[k:k + 3]
            text = " ".join(w.word.strip() for w in chunk).upper()
            lines.append(f"{i}\n{ts(chunk[0].start)} --> {ts(chunk[-1].end)}\n{text}\n")
            i += 1
    srt.write_text("\n".join(lines), encoding="utf-8")


def cut(video: str, start: str, end: str, name: str | None = None,
        vertical: bool = False, captions: bool = False) -> Path:
    src = Path(video)
    if not src.exists():
        sys.exit(f"Not found: {src}")
    CLIPS.mkdir(exist_ok=True)
    s, e = to_seconds(start), to_seconds(end)
    if e <= s:
        sys.exit(f"End ({end}) must be after start ({start})")
    base = safe_name(name or f"{src.stem}_{int(s)}-{int(e)}")
    out = CLIPS / f"{base}{'_vertical' if vertical else ''}.mp4"

    filters = []
    if vertical:
        # Blurred background fill + centered original, 1080x1920.
        filters.append(
            "split[a][b];"
            "[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:5[bg];"
            "[b]scale=1080:-2[fg];"
            "[bg][fg]overlay=(W-w)/2:(H-h)/2")

    cmd = ["ffmpeg", "-y", "-ss", str(s), "-to", str(e), "-i", str(src)]
    if captions:
        raw = CLIPS / f"{base}_raw.mp4"
        run(cmd + ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", str(raw)])
        srt = CLIPS / f"{base}.srt"
        make_srt(raw, srt)
        style = ("FontName=Arial,FontSize=14,Bold=1,PrimaryColour=&H00FFFFFF,"
                 "OutlineColour=&H00000000,BorderStyle=1,Outline=2,Alignment=2,MarginV=60")
        srt_path = str(srt).replace("\\", "/").replace(":", "\\:")
        filters.append(f"subtitles='{srt_path}':force_style='{style}'")
        cmd = ["ffmpeg", "-y", "-i", str(raw)]

    if filters:
        cmd += ["-filter_complex", ",".join(filters)]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out)]
    run(cmd)
    if captions:
        raw.unlink(missing_ok=True)
    print(f"\n✅ Saved {out}")
    return out


def join(parts, name=None) -> Path:
    CLIPS.mkdir(exist_ok=True)
    out = CLIPS / f"{safe_name(name or 'joined')}.mp4"
    n = len(parts)
    # Normalise every part to 1280x720 so phone recordings of mixed sizes join cleanly.
    graph = "".join(
        f"[{i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v{i}];"
        f"[{i}:a]aresample=48000[a{i}];" for i in range(n))
    graph += "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]"
    cmd = ["ffmpeg", "-y"]
    for p in parts:
        cmd += ["-i", str(p)]
    run(cmd + ["-filter_complex", graph, "-map", "[v]", "-map", "[a]",
               "-c:v", "libx264", "-crf", "20", "-c:a", "aac", str(out)])
    print(f"\n✅ Saved {out}")
    return out


def narrate(video, voice, name=None, vertical=False, captions=False) -> Path:
    """Lay a voiceover on a clip: movie audio drops to ~15% whenever you talk."""
    src, vo = Path(video), Path(voice)
    CLIPS.mkdir(exist_ok=True)
    base = safe_name(name or f"{src.stem}_narrated")
    mixed = CLIPS / f"{base}_mix.mp4"
    graph = ("[1:a]aresample=48000,loudnorm=I=-14:TP=-1.5,asplit[vo][key];"
             "[0:a]aresample=48000,volume=0.6[bg];"
             "[bg][key]sidechaincompress=threshold=0.02:ratio=12:attack=20:release=400[duck];"
             "[duck][vo]amix=inputs=2:duration=first:normalize=0[a]")
    run(["ffmpeg", "-y", "-i", str(src), "-i", str(vo), "-filter_complex", graph,
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         str(mixed)])
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", str(mixed)], capture_output=True, text=True).stdout)
    out = cut(str(mixed), "0", str(dur), base, vertical, captions)
    mixed.unlink(missing_ok=True)
    return out


def batch(csv_path: str, vertical: bool, captions: bool) -> None:
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if not row.get("video") or row["video"].startswith("#"):
                continue
            cut(row["video"], row["start"], row["end"], row.get("name") or None,
                vertical or row.get("vertical", "").lower() in ("1", "yes", "true"),
                captions)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("download"); d.add_argument("url")
    c = sub.add_parser("cut")
    c.add_argument("video"); c.add_argument("start"); c.add_argument("end")
    c.add_argument("-n", "--name")
    b = sub.add_parser("batch"); b.add_argument("csv")
    j = sub.add_parser("join"); j.add_argument("parts", nargs="+"); j.add_argument("-n", "--name")
    nr = sub.add_parser("narrate"); nr.add_argument("video"); nr.add_argument("voice")
    nr.add_argument("-n", "--name")
    for sp in (c, b, nr):
        sp.add_argument("--vertical", action="store_true", help="1080x1920 for TikTok/Shorts/Reels")
        sp.add_argument("--captions", action="store_true", help="auto-captions via faster-whisper")
    a = p.parse_args()
    if a.cmd == "download":
        download(a.url)
    elif a.cmd == "cut":
        cut(a.video, a.start, a.end, a.name, a.vertical, a.captions)
    elif a.cmd == "join":
        join(a.parts, a.name)
    elif a.cmd == "narrate":
        narrate(a.video, a.voice, a.name, a.vertical, a.captions)
    else:
        batch(a.csv, a.vertical, a.captions)


if __name__ == "__main__":
    main()
