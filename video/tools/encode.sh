#!/bin/zsh
# Image sequence + mix -> the films, 1920x1080 at 60 fps: tools/encode.sh [master|light|all]   (reads SEQ=out/seq, out/mix.wav, out/film.srt)
#   ../film/Malam Langit Semeru 1080p60 master.mp4   crf 14, 2K picture scaled down with lanczos      (too big for git: goes to the GitHub release)
#   ../film/Malam Langit Semeru 1080p60.mp4          the same film under 95 MB, two passes           (in git)
set -e; cd "$(dirname $0)/.."; w=${1:-all}; O=../film; S=${SEQ:-out/seq}; mkdir -p $O; N=${FRAMES:-$(node -e "console.log(Math.round(JSON.parse(require('fs').readFileSync('data/clock.json')).END*60))")}
have=$(ls $S | grep -c '\.jpg$'); [[ $have == $N ]] || { echo "$S has $have frames, the film has $N"; exit 1; }
IN=(-framerate 60 -i $S/%05d.jpg -i out/mix.wav -map 0:v -map 1:a -shortest)
C="in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int:sws_dither=ed,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709"
T=(-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -metadata title="Malam Langit Semeru" -metadata:s:a:0 language=ind)
if [[ $w != light ]]; then ffmpeg -v error -stats -y $IN -vf "scale=1920:1080:$C" -c:v libx264 -preset slow -crf 14 -profile:v high -level 4.2 -x264-params aq-mode=3:aq-strength=0.9:keyint=120:deblock=-1,-1 -c:a aac -b:a 320k $T "$O/Malam Langit Semeru 1080p60 master.mp4"; fi
if [[ $w != master ]]; then X=(-vf "scale=1920:1080:$C" -c:v libx264 -preset slower -b:v 2250k -maxrate 9000k -bufsize 18000k -profile:v high -x264-params aq-mode=3:keyint=240)
  ffmpeg -v error -y $IN $X -pass 1 -passlogfile out/x264 -an -f null -; ffmpeg -v error -stats -y $IN $X -pass 2 -passlogfile out/x264 -c:a aac -b:a 192k $T "$O/Malam Langit Semeru 1080p60.mp4"; fi
cp out/film.srt "$O/Malam Langit Semeru.srt"; ls -la $O
