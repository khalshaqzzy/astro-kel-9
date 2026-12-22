#!/bin/zsh
# The final picture: tools/final.sh OUTDIR [parts=6]    (env REMOTION_SAMPLES, default 48)
# Several browsers with one page each. Never two pages in one browser: Remotion switches tabs right before it takes the picture, and the
# tab that comes forward has not drawn all its tiles yet (missing labels and notes, or one tile repeated over the frame).
cd "$(dirname $0)/.."; O=${1:-out/seq}; P=${2:-6}; export REMOTION_SAMPLES=${REMOTION_SAMPLES:-48}
[[ -n $BUNDLE ]] || { node tools/bundle.mjs out/bundle >/dev/null; export BUNDLE=$PWD/out/bundle; }
N=$(node -e "console.log(Math.round(JSON.parse(require('fs').readFileSync('data/clock.json')).END*60))"); mkdir -p $O
for ((k = 0; k < P; k++)); do node tools/seq.mjs $O $((N * k / P)) $((N * (k + 1) / P - 1)) 1.3333333333 1 97 2>/dev/null | grep '^done' & sleep 2; done; wait
echo "$(ls $O | grep -c '\.jpg$') of $N frames"
