#!/bin/bash
# bash render.sh <python with bpy> <rope|toy> -> out/<name>.mp4   (finished frames are kept, so it can be stopped and resumed)
cd "$(dirname "$0")"; mkdir -p out/$2
"$1" $2.py 960 14 out/$2 > out/$2.log 2>&1 && python3 sound.py $2 &&
ffmpeg -v error -y -framerate 24 -i out/$2/%05d.jpg -i out/sound.wav -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/$2.mp4
