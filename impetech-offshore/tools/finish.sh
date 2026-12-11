#!/bin/sh
# Encode out/frames (t_<sec>.jpg, 24 fps) + out/master.wav -> Impetech-Manutencao-Offshore.mp4
set -e
cd "$(dirname "$0")/.."
FF=${FF:-ffmpeg}
ls out/frames | sed -n 's/^t_\(.*\)\.jpg$/\1/p' | sort -g | awk '{print "file '"'"'frames/t_" $1 ".jpg'"'"'\nduration 0.0416667"}' > out/frames.txt
$FF -y -f concat -safe 0 -i out/frames.txt -i out/master.wav -map 0:v -map 1:a \
  -vf "fps=24,scale=in_range=pc:out_range=tv,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset slow -crf 18 -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -shortest Impetech-Manutencao-Offshore.mp4
