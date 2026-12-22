#!/bin/zsh
# Every booth clip, matte and track from the SDR sources: tools/build-booth.sh <dir with 4493.mov ...>
cd "$(dirname $0)/.."; V=$1; PY=.venv/bin/python
c(){ $PY tools/clip.py $V/$1.mov $2 $3 public/clip/$4.mp4 zoom=$5 smooth=${6:-45}; }
A(){ c 4493 0 5.5 hai 1.10; $PY tools/matte.py hai; $PY tools/track.py hai hai 2.5 affine 0 0 1920 1080 matte=1 sm=3; c 4495 15.6 3.4 datang 1.12; c 4494 10.7 4.6 salam 1.12; c 4493 16.6 5.0 poster 1.10; }
B(){ c 4497 47.7 8.1 tiga 1.13 32; $PY tools/matte.py tiga 190 420; $PY tools/track.py tiga satu 3.9 affine 0 0 1920 1080 3.2 4.9 matte=1 sm=2; $PY tools/track.py tiga dua 5.0 affine 0 0 1920 1080 4.2 5.8 matte=1 sm=2; $PY tools/track.py tiga tiga 5.9 affine 0 0 1920 1080 5.3 6.7 matte=1 sm=2; c 4497 56.6 4.4 meja 1.12; c 4497 59.9 2.9 pikir 1.12; }
D(){ c 4497 74.1 6.4 tunjuk 1.13 40; $PY tools/matte.py tunjuk 200 384; $PY tools/track.py tunjuk tunjuk 5.4 homo 1180 200 1800 900 4.5 6.4 matte=1 sm=2; c 4496 24.2 3.4 layar 1.10; $PY tools/track.py layar layar 1.2 sim 0 300 1100 1080 sm=3; c 4494 21.8 5.5 pindai 1.10; $PY tools/track.py pindai pindai 1.7 homo 1390 420 1640 860 1.2 3.7 sm=1.5; c 4508 0.7 5.6 tim 1.07 30; }
E(){ c 4493 21.6 9.0 kisah 1.10; c 4494 49.4 6.4 demo 1.10; c 4494 97.2 4.7 bortle 1.10; c 4496 43.6 3.6 objek 1.08; c 4497 37.7 4.2 runding 1.12; c 4497 96.6 9.6 tepuk 1.13 40; }
G(){ c 4494 23.8 3.6 a1 1.10; c 4497 18.4 4.2 jari 1.12; c 4495 20.8 3.9 sqm 1.10; }   # a1, jari, sqm, poster and layar only play inside the six moving prints
A & B & wait; D & E & wait; G; $PY tools/spread.py; echo done
