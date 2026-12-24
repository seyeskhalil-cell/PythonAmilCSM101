#!/bin/bash
# bash render.sh <python with bpy> -> out/nimrod-toy.mp4   (finished frames are kept, so it can be stopped and resumed)
cd "$(dirname "$0")"; mkdir -p out/frames
"$1" toy.py 960 14 out/frames > out/render.log 2>&1 && python3 sound.py &&
ffmpeg -v error -y -framerate 24 -i out/frames/%05d.jpg -i out/sound.wav -vf "scale=1920:1080:flags=lanczos,fade=in:d=0.25" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/nimrod-toy.mp4
