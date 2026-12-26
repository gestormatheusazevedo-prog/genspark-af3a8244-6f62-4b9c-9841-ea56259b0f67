"""Meme Pixel Zone: "COMO JOGAR SO 1 HORINHA" (9:16, ~18 s).
python3 build.py <pasta_dos_clipes> <saida.mp4>
Os clipes sao os ficheiros enviados (nomes em CLIPS)."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
TMP = os.path.join(os.path.dirname(os.path.abspath(OUT)), "tmp"); os.makedirs(TMP, exist_ok=True)
FONT = os.path.join(HERE, "fonts", "Anton.ttf")
W, H, FPS = 1080, 1920, 30
CYAN, WHITE = (64, 226, 240), (255, 255, 255)

CLIPS = {
 "sozinho": "ee68e13f-IMG_0572.mp4", "sala": "df33f4e7-IMG_0571.mp4",
 "malta": "ce89abae-EA75B45B-CE6B-4DC5-B394-330C90CC1958.mp4",
 "comando": "2cadd23f-IMG_9849.mp4", "gta": "4018574a-IMG_9846.mp4",
 "comandos": "1ae0e31d-IMG_9566.mp4", "placa": "87402a11-IMG_9562.mp4",
 "lays": "ec437640-IMG_9563.mp4", "fc": "1443ccfc-IMG_9305.mp4",
 "cheio": "c1d42fa6-3A4A8371-84DE-4DBE-AD68-2402856B5D27.mov",
}
# (clipe, inicio, duracao, legenda, zoom, ancoragem vertical do recorte 0..1)
# legenda: (linha ciano pequena, linha branca grande, linha branca pequena)
SHOTS = [
 ("sozinho", 0.4, 2.2, (None, "COMO JOGAR\nSÓ 1 HORINHA", None), 1.0, .5),
 ("comando", 0.6, 1.9, ("PASSO 1", "ESCOLHE O COMANDO", None), 1.0, .5),
 ("lays",    0.2, 1.9, ("PASSO 2", "SNACKS PARA 1 HORA", None), 1.0, .5),
 ("gta",     0.6, 1.9, ("PASSO 3", "SÓ UMA MISSÃO", None), 1.0, .5),
 ("comandos",0.3, 1.3, ("PASSO 4", "CONVIDA SÓ 1 AMIGO", None), 1.0, .5),
 ("malta",   2.0, 2.0, ("PASSO 4", "CONVIDA SÓ 1 AMIGO", "(vieram todos)"), 1.0, .5),
 ("fc",      0.3, 1.9, ("PASSO 5", "SAI À HORA CERTA", None), 1.0, .5),
 ("cheio",   0.5, 2.6, (None, "3 HORAS DEPOIS:", None), 1.28, 0.0),
 ("placa",   1.2, 2.8, (None, "FOI SÓ\n1 HORINHA.", "pixelzone.pt"), 1.0, .5),
]

def text(draw, xy, s, size, fill, stroke):
    f = ImageFont.truetype(FONT, size)
    draw.multiline_text(xy, s, font=f, fill=fill, anchor="ma", align="center",
                        spacing=int(size*.08), stroke_width=stroke, stroke_fill=(0, 0, 0))
    return draw.multiline_textbbox(xy, s, font=f, anchor="ma", align="center",
                                   spacing=int(size*.08), stroke_width=stroke)[3]

def caption(i, cap, end=False):
    small, big, sub = cap
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    y = 1180 if end else 300
    if small: y = text(d, (W//2, y), small, 78, CYAN, 6) + 6
    if big: y = text(d, (W//2, y), big, 150 if end else (104 if small else 128), WHITE, 9) + 18
    if sub: text(d, (W//2, y), sub, 66 if not end else 58, WHITE, 5)
    p = os.path.join(TMP, f"cap{i}.png"); im.save(p); return p

def run(cmd): subprocess.run(cmd, check=True)

parts, t, cues = [], 0.0, []
for i, (k, ss, dur, cap, z, ay) in enumerate(SHOTS):
    png = caption(i, cap, end=(i == len(SHOTS)-1))
    out = os.path.join(TMP, f"s{i}.mp4")
    cw, ch = f"iw*min(1\\,(ih*{W}/{H})/iw)/{z}", f"ih*min(1\\,(iw*{H}/{W})/ih)/{z}"
    vf = (f"[0:v]fps={FPS},crop=w='{cw}':h='{ch}':x='(iw-ow)/2':y='(ih-oh)*{ay}',"
          f"scale={W}:{H}:flags=lanczos,setsar=1,eq=contrast=1.06:saturation=1.12[v];"
          f"[v][1:v]overlay=0:0,format=yuv420p")
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", os.path.join(SRC, CLIPS[k]),
         "-loop", "1", "-t", str(dur), "-i", png, "-filter_complex", vf, "-an",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS), out])
    # som ambiente do proprio clipe, baixo
    a = os.path.join(TMP, f"a{i}.wav")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", os.path.join(SRC, CLIPS[k]),
         "-vn", "-ac", "2", "-ar", "48000", "-af", f"apad,atrim=0:{dur}", a])
    if r.returncode: run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=48000:cl=stereo", a])
    parts.append((out, a)); cues.append(t); t += dur

with open(os.path.join(TMP, "list.txt"), "w") as f:
    for p, _ in parts: f.write(f"file '{p}'\n")
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(TMP, "list.txt"), "-c", "copy", os.path.join(TMP, "video.mp4")])
TOTAL = t
json.dump({"cues": cues, "total": TOTAL}, open(os.path.join(TMP, "cues.json"), "w"))

# ---- mistura ----
sfx = lambda n: os.path.join(HERE, "sfx", n)
REVEAL = cues[7]           # "3 HORAS DEPOIS"
ins, fl = [], []
def add(path, at, gain_db, extra=""):
    ins.extend(["-i", path]); n = ins.count("-i") - 1
    fl.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={gain_db}dB{extra},adelay={int(at*1000)}|{int(at*1000)}[x{n}]")
# ambiente dos clipes
amb = [p[1] for p in parts]
for p, at in zip(amb, cues): add(p, at, -14)
# musica: loop, para 0.35 s antes do reveal e volta no hit, fade no fim
ins.extend(["-stream_loop", "-1", "-i", sfx("bed.wav")]); m = ins.count("-i") - 1
fl.append(f"[{m}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{TOTAL},"
          f"volume='if(between(t,{REVEAL-0.35:.3f},{REVEAL:.3f}),0.03,1)':eval=frame,volume=-3dB,"
          f"afade=t=out:st={TOTAL-0.8:.2f}:d=0.8[x{m}]")
# efeitos: whoosh nos cortes principais, pop nas legendas PASSO, hit no reveal, logo no fim
for c in cues[1:7]:
    if c != cues[5]: add(sfx("pop.wav"), c, +2)
add(sfx("whoosh.wav"), cues[5]-0.04, +4)        # corte para a malta
add(sfx("drop.wav"), REVEAL-0.02, +4)
add(sfx("hit.wav"), REVEAL-0.24, +2)
add(sfx("logo.wav"), cues[8]-0.3, +4)
nin = len([x for x in ins if x == "-i"])
fl.append("".join(f"[x{i}]" for i in range(nin)) + f"amix=inputs={nin}:normalize=0,atrim=0:{TOTAL},"
          "alimiter=limit=0.89:level=false,loudnorm=I=-14:TP=-1.5:LRA=9[mix]")
run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[mix]", "-ar", "48000", os.path.join(TMP, "mix.wav")])
run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(TMP, "video.mp4"), "-i", os.path.join(TMP, "mix.wav"),
     "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT])
print("ok", OUT, round(TOTAL, 2), "s")
