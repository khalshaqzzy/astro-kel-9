#!/bin/zsh
# whole film with sound, small and at 60 fps, in six parts at once: tools/preview.sh [scale=0.4] -> out/preview.mp4   (env REMOTION_SAMPLES, default 6)
cd "$(dirname $0)/.."; X=${1:-0.4}; P=6; export REMOTION_SAMPLES=${REMOTION_SAMPLES:-6}; [[ -n $KEEP ]] || rm -rf out/pvseq; mkdir -p out/pvseq out/pv
node tools/bundle.mjs out/bundle >/dev/null; export BUNDLE=$PWD/out/bundle; N=$(node -e "console.log(Math.round(JSON.parse(require('fs').readFileSync('data/clock.json')).END*60))")
for ((k = 0; k < P; k++)); do node tools/seq.mjs out/pvseq $((N * k / P)) $((N * (k + 1) / P - 1)) $X 1 88 > out/pv/$k.log 2>&1 & sleep 1; done; wait
ffmpeg -v error -y -framerate 60 -i out/pvseq/%05d.jpg -i out/mix.wav -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest out/preview.mp4; ls -la out/preview.mp4
