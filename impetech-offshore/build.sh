#!/bin/sh
# Impetech · Manutenção de embarcações de apoio offshore: voices → events → picture → mix → master → mux.
set -e
LIB=${LIB:-/root/lemo-opuscar}; HERE=$(cd "$(dirname "$0")" && pwd); export LIB; PY="$LIB/.venv/bin/python"; cd "$LIB"
sh tools/fetch.sh hdri
"$PY" "$HERE/tools/tts_proxy.py" "$HERE/lines.json" "$HERE/voices"
"$PY" "$HERE/tools/words.py" "$HERE/voices"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
LIB="$LIB" "$PY" "$HERE/mix.py"
ffmpeg -y -loglevel error -i "$HERE/out/mix.wav" -af "volume=-0.5dB,alimiter=limit=0.8:attack=3:release=60:level=disabled" -ar 48000 "$HERE/out/master.wav"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/master.wav" "$HERE/Impetech-Manutencao-Offshore.mp4" 24 0
