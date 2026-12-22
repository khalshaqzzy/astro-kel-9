#!/bin/zsh
# whole film, small and at 30 fps, in four parts at once: tools/preview.sh [scale] -> out/preview.mp4 (silent)
cd "$(dirname $0)/.."; mkdir -p out/pv; X=${1:-0.4}
for p in "0 3772" "3774 7546" "7548 11322" "11324 15056"; do a=(${=p}); node tools/render.mjs out/pv/p$a[1].mp4 $a[1] $a[2] $X 2 2 19 & sleep 2; done; wait
for a in 0 3774 7548 11324; do echo "file 'pv/p$a.mp4'"; done > out/pv.txt; ffmpeg -v error -y -f concat -i out/pv.txt -c copy out/preview.mp4; ffprobe -v error -show_entries stream=nb_frames,duration out/preview.mp4
