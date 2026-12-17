"""Monta index.html a partir de src/index.src.html e gera o padrão, o favicon e a imagem de partilha."""
import json, re, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
L = json.loads((R/'tools/logo.json').read_text())
sym = f'''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="mono" viewBox="238 205 114 84"><path d="{L['ink']}"/><path d="{L['dotA']}"/><path d="{L['dotM']}"/></symbol>
<symbol id="mono-ink" viewBox="238 205 114 84"><path d="{L['ink']}"/></symbol>
<symbol id="mono-dots" viewBox="238 205 114 84"><path d="{L['dotA']}"/><path d="{L['dotM']}"/></symbol>
</defs></svg>'''
def draw(i):
    return (f'<svg class="draw" viewBox="238 205 114 84" aria-hidden="true"><defs><mask id="m-{i}" maskUnits="userSpaceOnUse" x="230" y="200" width="130" height="95">'
            f'<path class="pen pa" pathLength="1" d="{L["penA"]}"/><path class="pen pb" pathLength="1" d="{L["penB"]}"/><path class="pen pc" pathLength="1" d="{L["penC"]}"/></mask></defs>'
            f'<path class="ink" mask="url(#m-{i})" d="{L["ink"]}"/><path class="dot d1" d="{L["dotA"]}"/><path class="dot d2" d="{L["dotM"]}"/></svg>')
src = (R/'src/index.src.html').read_text()
src = src.replace('{{SYMBOL}}', sym)
src = re.sub(r'\{\{DRAW:(\w+)\}\}', lambda m: draw(m.group(1)), src)
(R/'index.html').write_text(src)
g = f'<path d="{L["ink"]}"/><path d="{L["dotA"]}"/><path d="{L["dotM"]}"/>'
(R/'assets/img/pattern.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200"><g fill="#e9ded3">'
    f'<g transform="translate(-218 -195)">{g}</g><g transform="translate(-98 -95)">{g}</g></g></svg>')
(R/'assets/img/favicon.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="234 199 122 96"><rect x="234" y="199" width="122" height="96" rx="18" fill="#1c120d"/><g fill="#f7f1e9">{g}</g></svg>')
src_og = R/'assets/img/og-src.jpg'
if src_og.exists():
  im = Image.open(src_og); w = im.width; h = int(w/1.905)
  im.crop((0, (im.height-h)//2, w, (im.height-h)//2+h)).resize((1200, 630), Image.LANCZOS).save(R/'assets/img/og.jpg', quality=82)
  src_og.unlink()
print('ok', len(src))
