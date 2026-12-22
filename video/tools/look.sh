#!/bin/zsh
# Stills at given seconds on one sheet: tools/look.sh NAME cols cellWidth scale t1 t2 ...  -> out/look/NAME.jpg   (never two at once: the bundler races)
cd "$(dirname $0)/.."; n=$1; c=$2; w=$3; x=$4; shift 4; mkdir -p out/look; rm -rf out/look/$n
F=$(python3 -c "import sys;print(','.join(str(round(float(a)*60)) for a in sys.argv[1:]))" $@)
node tools/shots.mjs main out/look/$n $x $F 2>&1 | grep -v "^bundle" | head -20; .venv/bin/python tools/mosaic.py out/look/$n.jpg $c $w out/look/$n/*.jpg; echo out/look/$n.jpg
