"""Proposta 4 · Carta de cuidados — clássica e simétrica, como a carta impressa de um spa: calma e muito clara."""
from common import *

FONTS = 'family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Figtree:wght@400;500;600'
CSS = '''
:root{--bg:#f7f2ea;--card:#fffdf9;--ink:#2b1810;--mut:#7a6656;--gold:#a8743c;--line:rgba(43,24,16,.16)}
body{background:var(--bg);color:var(--ink);font:400 16.5px/1.65 Figtree,system-ui,sans-serif}
.serif,h1,h2,h3{font-family:"Cormorant Garamond",serif;font-weight:400}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(20px,4vw,48px);font-size:14px}
.top a{border-bottom:1px solid transparent}.top a:hover{border-color:currentColor}
.hero{text-align:center;padding:24px 20px 0;max-width:980px;margin:0 auto}
.hero .mono{width:92px;color:var(--ink)}.mono__dot{fill:var(--gold)}
.orn{display:flex;align-items:center;gap:16px;justify-content:center;color:var(--gold);margin:22px auto;max-width:420px}
.orn::before,.orn::after{content:"";flex:1;height:1px;background:currentColor;opacity:.5}
.orn i{width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:12px 0 0 currentColor;margin-right:12px}
.cap{font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin:0}
h1{font-size:clamp(3.6rem,9vw,7.6rem);line-height:.92;margin:10px 0 0;letter-spacing:-.01em}h1 em,h2 em{color:var(--gold)}
.lede{max-width:34em;margin:22px auto 30px;color:var(--mut);font-size:18px}
.btn{display:inline-flex;align-items:center;gap:10px;height:54px;padding:0 30px;border-radius:2px;background:var(--ink);color:var(--bg);font-weight:600;letter-spacing:.06em;transition:background .2s,transform .16s}
.btn:hover{background:var(--gold)}.btn:active{transform:scale(.97)}
.trip{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:18px;max-width:1100px;margin:56px auto 0;padding:0 20px;align-items:end}
.trip figure{margin:0;overflow:hidden;border-radius:999px 999px 6px 6px}.trip img{width:100%;aspect-ratio:3/4;object-fit:cover}
.trip figure:nth-child(2) img{aspect-ratio:4/5}
.note{text-align:center;font-size:12px;color:var(--mut);margin:10px 0 0}
.menu{max-width:860px;margin:100px auto 0;padding:clamp(28px,5vw,64px);background:var(--card);border:1px solid var(--line);outline:1px solid var(--line);outline-offset:-10px;text-align:center}
.menu h2{font-size:clamp(2.6rem,5vw,4rem);line-height:1;margin:8px 0 0}
.grp{margin-top:52px}.grp h3{font-size:30px;font-style:italic;color:var(--gold);margin:0}
.grp p.l{color:var(--mut);font-size:15px;margin:4px 0 18px}
.it{text-align:left;border-top:1px solid var(--line)}
.it summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:12px;padding:16px 0}
.it summary::-webkit-details-marker{display:none}
.it__n{font:500 24px/1.2 "Cormorant Garamond",serif}
.it__d{flex:1;border-bottom:1px dotted var(--mut);transform:translateY(-5px);min-width:24px}
.it__p{font-size:13px;color:var(--gold);font-weight:600;white-space:nowrap;border:1px dashed var(--gold);padding:1px 8px;border-radius:4px}
.it summary:hover .it__n{font-style:italic;color:var(--gold)}
.it__s{display:block;font-size:14px;color:var(--mut);margin-top:-12px;padding-bottom:14px}
.it[open] .it__s{display:none}
.it__b{padding:0 0 20px;color:var(--mut);font-size:15.5px}.it__b p{margin:0 0 10px}
.it__b a{color:var(--ink);font-weight:600;border-bottom:1px solid currentColor}
.menu__foot{margin-top:36px;font-size:14px;color:var(--mut)}
.sec{max-width:1000px;margin:0 auto;padding:clamp(80px,12vh,130px) 20px;text-align:center}
.sec h2{font-size:clamp(2.6rem,5vw,4.2rem);line-height:1;margin:10px 0 0}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:36px;margin-top:44px;text-align:center}
.three b{font:italic 400 44px/1 "Cormorant Garamond",serif;color:var(--gold)}.three h3{font-size:28px;margin:8px 0 6px}.three p{color:var(--mut);margin:0}
.aline{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;text-align:left}
.aline figure{margin:0;border-radius:999px 999px 6px 6px;overflow:hidden}.aline img{aspect-ratio:4/5;object-fit:cover;width:100%}
.aline blockquote{font:italic 400 30px/1.25 "Cormorant Garamond",serif;margin:22px 0;color:var(--gold)}
.aline p{color:var(--mut)}
.todo{display:inline-block;border:1.5px dashed var(--gold);color:var(--gold);padding:3px 10px;border-radius:4px;font-size:14px;font-weight:600}
.faq{text-align:left;max-width:720px;margin:36px auto 0}.faq dt{font:500 24px "Cormorant Garamond",serif;margin-top:22px}.faq dd{margin:4px 0 0;color:var(--mut)}
.end{background:var(--ink);color:var(--bg);max-width:none}.end h2 em{color:#d6a866}.end p{color:rgba(247,242,234,.7)}
.end .btn{background:var(--bg);color:var(--ink)}.end .mono{width:70px;color:var(--bg)}
.foot{text-align:center;font-size:13px;color:var(--mut);padding:28px 20px 40px}
@media (max-width:800px){.trip{grid-template-columns:1fr 1fr}.trip figure:nth-child(3){display:none}.three,.aline{grid-template-columns:1fr}.aline{text-align:center}.aline figure{max-width:320px;margin:0 auto}
.it__p{display:none}.menu{margin-top:64px;outline-offset:-6px}.bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9}.bar .btn{width:100%;justify-content:center}}
@media (min-width:801px){.bar{display:none}}
'''

def build():
  grps = ''
  for k, n, t, ph, post, ids, line in AREAS:
    its = ''
    for sid in ids:
      s = BY[sid]
      st = ' · '.join(a for a, _ in s['steps'])
      its += f'''<details class="it"><summary><span class="it__n">{e(s['name'])}</span><span class="it__d"></span><span class="it__p">desde — €</span></summary>
        <span class="it__s">{e(SHORT[sid])}</span>
        <div class="it__b"><p>{e(s['lead'])}</p><p><b>A sessão:</b> {e(st)}. <b>Depois:</b> {e(s['after'])}</p>
        <a href="{e(wa(msg(s)))}" target="_blank" rel="noopener">Marcar {e(s['name'].lower())}</a></div></details>'''
    grps += f'<div class="grp" data-in><h3>{n}</h3><p class="l">{e(line)}</p>{its}</div>'
  three = ''.join(f'<div data-in><b>{i+1}</b><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(HOW))
  prom = ''.join(f'<p><b style="color:var(--ink)">{e(a)}</b> {e(b)}</p>' for a, b in PROMISES)
  pend = ' '.join(f'<span class="todo">{b}: a Aline confirma</span>' for a, b in PENDING)
  faq = ''.join(f'<dt>{e(q)}</dt><dd>{e(a)}</dd>' for q, a in FAQ)
  body = f'''<header class="top"><a href="#carta">Carta de cuidados</a><a href="{e(wa(msg()))}" target="_blank" rel="noopener">Marcar pelo WhatsApp</a></header>
<main>
<section class="hero">{mono()}
  <div class="orn"><i></i></div><p class="cap">Aline Rodrigues · Estética &amp; Bem-estar</p>
  <h1>A sua pele,<br><em>a sua luz.</em></h1>
  <p class="lede">Rosto, corpo e sobrancelhas, por marcação. Antes de começar, conversamos sobre a sua pele e sobre o que quer manter.</p>
  <a class="btn" href="#carta">Ver a carta de cuidados</a>
</section>
<div class="trip"><figure data-in>{img('creme', '', False)}</figure><figure data-in>{img('hero-facial', '', False)}</figure><figure data-in>{img('sobrancelhas-fio', '', False)}</figure></div>
<p class="note">Imagens ilustrativas da campanha</p>
<section class="menu" id="carta"><p class="cap">Carta de cuidados</p><h2>Oito cuidados, <em>três momentos.</em></h2>
  <div class="orn"><i></i></div>{grps}
  <p class="menu__foot">Valores e duração confirmados por mensagem, antes de marcar. {pend}</p></section>
<section class="sec"><p class="cap">Como marcar</p><h2>Simples, <em>sem compromisso.</em></h2><div class="three">{three}</div>
  <p style="margin-top:40px"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></p></section>
<section class="sec aline"><figure data-in>{img('aline')}</figure><div data-in><p class="cap">Quem a recebe</p><h2>Dois pontos. <em>Dois nomes.</em></h2>
  <p>{e(DOTS)}</p><blockquote>«O que gostaria de manter?» é a primeira pergunta que faço.</blockquote>{prom}</div></section>
<section class="sec"><p class="cap">Perguntas</p><h2>Antes <em>de marcar.</em></h2><dl class="faq">{faq}</dl></section>
<section class="sec end">{mono()}<h2>Que dia lhe <em>dá jeito?</em></h2><p>Envie mensagem. Valor, local e horário antes de reservar.</p>
  <a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></section>
</main>
<footer class="foot">© 2026 Aline Rodrigues · <a href="{IG}" style="text-decoration:underline">Instagram</a><br>{LEGAL}</footer>
<div class="bar"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></div>'''
  return page('Aline Rodrigues · Proposta 4 · Carta de cuidados', FONTS, CSS, body)
