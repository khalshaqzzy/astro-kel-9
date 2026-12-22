#!/bin/zsh
# Working copies of the raw material, into data/src (not in git): tools/sources.sh
#   jpg/  every HEIC as JPEG     sdr/  the HDR phone videos as SDR (macOS avconvert)     pdf/h/  report pages for the desk scene
cd "$(dirname $0)/.."; D=../documentations; O=data/src; mkdir -p $O/jpg $O/sdr $O/pdf/h
for f in $D/*.(HEIC|heic); do sips -s format jpeg -s formatOptions 92 "$f" --out $O/jpg/${${f:t}:r}.jpg >/dev/null; done
for n in 4493 4494 4495 4496 4497 4506 4507 4508; do [[ -f $O/sdr/$n.mov ]] || avconvert -s $D/IMG_$n.MOV -o $O/sdr/$n.mov -p PresetHighestQuality; done
P=(../materials/*.pdf); pdftoppm -r 88 -png "$P[1]" $O/pdf/h/p; for p in 1 28 29 33 39 40; do pdftoppm -r 220 -jpeg -f $p -l $p "$P[1]" $O/pdf/h/big; done
echo "next: tools/build-booth.sh $O/sdr ; .venv/bin/python tools/cut.py $O/jpg/IMG_4488.jpg ; .venv/bin/python tools/award.py $O/jpg ; .venv/bin/python tools/wallspots.py"
