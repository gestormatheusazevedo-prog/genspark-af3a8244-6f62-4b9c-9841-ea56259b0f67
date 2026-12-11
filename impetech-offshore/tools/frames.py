"""Resumable frame render: python3 tools/frames.py <worker> <workers> [fps] [dur]
Renders frames f ≡ worker (mod workers) as out/frames/t_<f/fps>.jpg, skipping those already on disk,
in batches (one browser per batch), so a restart loses at most one batch."""
import os, sys, subprocess
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
w, W = int(sys.argv[1]), int(sys.argv[2]); fps = int(sys.argv[3]) if len(sys.argv) > 3 else 24; dur = float(sys.argv[4]) if len(sys.argv) > 4 else 135.0
out = os.path.join(HERE, 'out', 'frames'); os.makedirs(out, exist_ok=True)
N = int(round(dur * fps)); ts = lambda f: '%.6f' % (f / fps)
while True:
    todo = [f for f in range(w, N, W) if not os.path.exists(os.path.join(out, f't_{ts(f)}.jpg'))]
    if not todo: break
    r = subprocess.run(['node', 'core/render/still.mjs', HERE, *[ts(f) for f in todo[:30]], '--size', '1080x1920', '--out', out], cwd=LIB, capture_output=True, text=True)
    done = sum(os.path.exists(os.path.join(out, f't_{ts(f)}.jpg')) for f in range(w, N, W))
    print(f'w{w} {done}/{len(range(w, N, W))}', 'rc', r.returncode, flush=True)
    if r.returncode: print(r.stderr[-600:], flush=True)
