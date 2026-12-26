"""Monta um meme vertical da Pixel Zone a partir de um ficheiro JSON.

    python3 meme.py roteiro.json saida.mp4

Formato do roteiro: ver SKILL.md (secção "Roteiro JSON") e examples/.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "assets", "fonts")
ANTON = os.path.join(FONTS, "Anton.ttf")
SERIF_B = os.path.join(FONTS, "LiberationSerif-Bold.ttf")
SERIF_I = os.path.join(FONTS, "LiberationSerif-Italic.ttf")
W, H, FPS = 1080, 1920, 30
CYAN, WHITE, YELLOW, RED, GREEN = (64, 226, 240), (255, 255, 255), (255, 226, 74), (255, 59, 79), (88, 230, 120)
COLORS = {"cyan": CYAN, "white": WHITE, "yellow": YELLOW, "red": RED, "green": GREEN}
BAR_MIN = 330        # altura mínima da faixa preta do layout "bar" (cresce com o texto)


def font(path, size): return ImageFont.truetype(path, size)


def text(d, xy, s, size, fill, stroke=8, path=ANTON, anchor="ma"):
    f = font(path, size)
    kw = dict(font=f, anchor=anchor, align="center", spacing=int(size * .06), stroke_width=stroke)
    d.multiline_text(xy, s, fill=fill, stroke_fill=(0, 0, 0), **kw)
    return d.multiline_textbbox(xy, s, **kw)[3]


def fit_size(s, size, maxw, path=ANTON, stroke=8):
    """Reduz o tamanho até a linha mais larga caber em maxw."""
    while size > 30:
        f = font(path, size)
        w = max(f.getbbox(l, stroke_width=stroke)[2] for l in s.split("\n"))
        if w <= maxw: return size
        size -= 4
    return size


def overlay(shot, i, tmp):
    """Gera o PNG transparente com todos os textos do plano."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bar = shot.get("layout", "full") == "bar"
    end = shot.get("end", False)
    y = 120 if bar else 300
    if end: y = shot.get("end_y", 1180)
    if shot.get("kicker"):                     # linha pequena por cima (PASSO 1)
        y = text(d, (W // 2, y), shot["kicker"], 78, COLORS[shot.get("kicker_color", "cyan")], 6) + 4
    if shot.get("title"):                      # título grande branco
        base = 150 if end else (104 if shot.get("kicker") else 120)
        sz = fit_size(shot["title"], base, W - 110)
        y = text(d, (W // 2, y), shot["title"], sz, WHITE, 9) + 14
    if shot.get("quote"):                      # frase entre aspas, amarela
        sz = fit_size(shot["quote"], 52, W - 160, stroke=5)
        y = text(d, (W // 2, y), shot["quote"], sz, COLORS[shot.get("quote_color", "yellow")], 5) + 10
    if shot.get("sub"):                        # (nota entre parênteses)
        y = text(d, (W // 2, y), shot["sub"], 60, COLORS[shot.get("sub_color", "cyan" if bar else "white")], 5) + 10
    if end:                                    # fecho de marca
        y = text(d, (W // 2, y + 6), shot.get("price", "6€/hora por consola"), 58, WHITE, 5) + 2
        text(d, (W // 2, y), shot.get("site", "pixelzone.pt"), 58, CYAN, 5)
    if shot.get("label"):                      # rodapé de documentário
        lab, sci = shot["label"], shot.get("label_sub", "")
        x0, y0 = 70, shot.get("label_y", 1080)
        fb, fi = font(SERIF_B, 50), font(SERIF_I, 38)
        wb = fb.getbbox(lab.upper())[2]; wi = fi.getbbox(sci)[2] if sci else 0
        bw, bh = max(wb, wi) + 60, 150 if sci else 90
        box = Image.new("RGBA", (bw, bh), (0, 0, 0, 150)); im.alpha_composite(box, (x0, y0))
        d.rectangle([x0, y0, x0 + 8, y0 + bh], fill=CYAN + (255,))
        d.text((x0 + 34, y0 + 18), lab.upper(), font=fb, fill=WHITE)
        if sci: d.text((x0 + 34, y0 + 88), sci, font=fi, fill=(220, 220, 220))
    if shot.get("caption"):                    # legenda de fala, palavras-chave coloridas: "LUCAS,|red SIM VAMO LÁ.|green"
        words = shot["caption"].split()
        f = font(ANTON, 64)
        parts = [(w.split("|")[0], COLORS.get(w.split("|")[1], WHITE) if "|" in w else WHITE) for w in words]
        total = sum(f.getbbox(p + " ", stroke_width=6)[2] for p, _ in parts)
        x = (W - total) // 2; yy = shot.get("caption_y", 1480)
        for p, c in parts:
            d.text((x, yy), p, font=f, fill=c, stroke_width=6, stroke_fill=(0, 0, 0))
            x += f.getbbox(p + " ", stroke_width=6)[2]
    p = os.path.join(tmp, f"ov{i}.png"); im.save(p); return p, y


def run(cmd): subprocess.run(cmd, check=True)


def has_audio(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path],
                       capture_output=True, text=True)
    return bool(r.stdout.strip())


def shot_video(shot, i, tmp, srcdir):
    src = shot["clip"] if os.path.isabs(shot["clip"]) else os.path.join(srcdir, shot["clip"])
    ss, dur = float(shot.get("ss", 0)), float(shot["dur"])
    z, ay = float(shot.get("zoom", 1.0)), float(shot.get("anchor", .5))
    png, text_bottom = overlay(shot, i, tmp)
    out = os.path.join(tmp, f"s{i}.mp4")
    if shot.get("layout", "full") == "bar":
        bh = int(shot.get("bar_h") or max(BAR_MIN, text_bottom + 36)); vh = H - bh
        # clipe por baixo da faixa: cobre 1080 x (H-bh), recorte centrado
        vf = (f"[0:v]fps={FPS},scale={W}:{vh}:force_original_aspect_ratio=increase,"
              f"crop={W}:{vh}:(iw-ow)/2:(ih-oh)*{ay},scale=iw*{z}:ih*{z},crop={W}:{vh},setsar=1[c];"
              f"color=black:s={W}x{H}:r={FPS}:d={dur}[bg];[bg][c]overlay=0:{bh}[v];[v][1:v]overlay=0:0,format=yuv420p")
    else:
        cw, ch = f"iw*min(1\\,(ih*{W}/{H})/iw)/{z}", f"ih*min(1\\,(iw*{H}/{W})/ih)/{z}"
        vf = (f"[0:v]fps={FPS},crop=w='{cw}':h='{ch}':x='(iw-ow)/2':y='(ih-oh)*{ay}',"
              f"scale={W}:{H}:flags=lanczos,setsar=1,eq=contrast=1.05:saturation=1.1[v];[v][1:v]overlay=0:0,format=yuv420p")
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", src, "-loop", "1", "-t", str(dur), "-i", png,
         "-filter_complex", vf, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS), out])
    a = os.path.join(tmp, f"a{i}.wav")
    if has_audio(src):
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", src, "-vn", "-ac", "2", "-ar", "48000",
             "-af", f"apad,atrim=0:{dur}", a])
    else:
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=48000:cl=stereo", a])
    return out, a, dur


def main(spec_path, out):
    spec = json.load(open(spec_path))
    srcdir = spec.get("clips_dir", os.path.dirname(os.path.abspath(spec_path)))
    tmp = os.path.join(os.path.dirname(os.path.abspath(out)), "tmp_" + os.path.splitext(os.path.basename(out))[0])
    os.makedirs(tmp, exist_ok=True)
    parts, cues, t = [], [], 0.0
    for i, sh in enumerate(spec["shots"]):
        v, a, d = shot_video(sh, i, tmp, srcdir)
        parts.append((v, a, sh)); cues.append(t); t += d
    total = t
    with open(os.path.join(tmp, "list.txt"), "w") as f:
        for v, _, _ in parts: f.write(f"file '{v}'\n")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "list.txt"), "-c", "copy",
         os.path.join(tmp, "video.mp4")])

    # ---- som ----
    sfxdir = os.path.join(HERE, "assets", "sfx")
    ins, fl = [], []
    def add(path, at, gain, pre=None):
        if pre: ins.extend(pre)
        ins.extend(["-i", path]); n = ins.count("-i") - 1
        fl.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={gain}dB,"
                  f"adelay={int(max(at, 0) * 1000)}|{int(max(at, 0) * 1000)}[x{n}]")
        return n
    for (v, a, sh), at in zip(parts, cues):     # som original: baixo por defeito, alto se o plano tem fala
        add(a, at, sh.get("clip_gain", spec.get("clip_gain", -14)))
    music = spec.get("music", os.path.join(sfxdir, "bed.wav"))
    stops = [cues[i] for i, (_, _, sh) in enumerate(parts) if sh.get("music_stop")]
    if music:
        ins.extend(["-stream_loop", "-1", "-i", music]); m = ins.count("-i") - 1
        vol = "*".join(f"if(between(t,{c - .35:.3f},{c:.3f}),0.03,1)" for c in stops) or "1"
        duck = [(cues[i], cues[i] + sh["dur"]) for i, (_, _, sh) in enumerate(parts) if sh.get("speech")]
        if duck: vol += "*" + "*".join(f"if(between(t,{a:.3f},{b:.3f}),0.3,1)" for a, b in duck)
        fl.append(f"[{m}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{total},"
                  f"volume='{vol}':eval=frame,volume={spec.get('music_gain', -3)}dB,"
                  f"afade=t=out:st={total - .8:.2f}:d=0.8[x{m}]")
    sfx_auto = spec.get("auto_sfx", True)
    for i, (_, _, sh) in enumerate(parts):
        c = cues[i]
        for s in sh.get("sfx", []):             # [{"file": "whoosh.wav", "at": 0.0, "gain": 4}]
            f = s["file"] if os.path.isabs(s["file"]) else os.path.join(sfxdir, s["file"])
            add(f, c + s.get("at", 0), s.get("gain", 2))
        if not sfx_auto or i == 0: continue
        if sh.get("music_stop"):
            add(os.path.join(sfxdir, "drop.wav"), c - .02, 4); add(os.path.join(sfxdir, "hit.wav"), c - .24, 2)
        elif sh.get("end"):
            add(os.path.join(sfxdir, "logo.wav"), c - .3, 4)
        elif sh.get("kicker") or sh.get("title"):
            add(os.path.join(sfxdir, "pop.wav"), c, 2)
    n = ins.count("-i")
    fl.append("".join(f"[x{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0,atrim=0:{total},"
              "alimiter=limit=0.89:level=false,loudnorm=I=-14:TP=-1.5:LRA=9[mix]")
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[mix]", "-ar", "48000",
         os.path.join(tmp, "mix.wav")])
    run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(tmp, "video.mp4"), "-i", os.path.join(tmp, "mix.wav"),
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
         "-shortest", out])
    json.dump({"cues": cues, "total": total}, open(os.path.join(tmp, "cues.json"), "w"))
    print(f"ok {out} {total:.2f} s, {len(parts)} planos")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
