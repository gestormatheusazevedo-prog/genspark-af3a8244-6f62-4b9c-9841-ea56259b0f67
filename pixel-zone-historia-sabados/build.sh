#!/bin/sh
# Pixel Zone · Histórias — "Mãe, joga comigo": voices → events → picture → mix → master.
set -e
LIB=${LIB:-/root/lemo-opuscar}; HERE=$(cd "$(dirname "$0")" && pwd); export LIB; PY="$LIB/.venv/bin/python"; cd "$LIB"
"$PY" "$HERE/tools/tts_proxy.py" "$HERE/lines.json" "$HERE/voices"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
LIB="$LIB" "$PY" "$HERE/mix.py"
ffmpeg -y -loglevel error -i "$HERE/out/mix.wav" -af "alimiter=limit=0.5:attack=3:release=60:level=disabled,volume=4dB" -ar 48000 "$HERE/out/mix_lim.wav"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix_lim.wav" "$HERE/PixelZone-MaeJogaComigo-v3.mp4" 30 0
