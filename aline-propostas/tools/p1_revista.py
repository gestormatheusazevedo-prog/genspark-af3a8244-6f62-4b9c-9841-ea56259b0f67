"""Proposta 1 · Revista — editorial, como uma capa de revista de beleza: didone, colunas, índice."""
from common import *

FONTS = 'family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..600&family=Jost:wght@400;500;600'
CSS = '''
:root{--bg:#f3ede4;--ink:#1d130e;--mut:#6b5a4c;--acc:#9a6a35;--rule:#1d130e}
body{background:var(--bg);color:var(--ink);font:400 17px/1.6 Jost,system-ui,sans-serif}
.serif{font-family:"Bodoni Moda",serif}
.wrap{max-width:1280px;margin:0 auto;padding:0 clamp(20px,4vw,56px)}
.mast{border-bottom:1px solid var(--rule);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:18px 0;gap:16px;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.mast__name{font:500 clamp(26px,3.4vw,40px)/1 "Bodoni Moda",serif;letter-spacing:.28em;text-transform:uppercase;text-align:center;display:flex;align-items:center;gap:14px}
.mast__name .mono{width:38px}.mono__dot{fill:var(--acc)}
.mast nav{display:flex;gap:22px}.mast nav a:hover{color:var(--acc)}
.mast__r{justify-self:end}
.issue{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.16em;text-transform:uppercase;padding:10px 0;border-bottom:3px double var(--rule)}
.cover{display:grid;grid-template-columns:repeat(12,1fr);gap:24px;padding:40px 0 64px;border-bottom:1px solid var(--rule)}
.cover h1{grid-column:1/-1;margin:0;font:400 clamp(4rem,12.5vw,12.4rem)/.86 "Bodoni Moda",serif;letter-spacing:-.04em}
.cover h1 em{font-style:italic;color:var(--acc)}
.cover__photo{grid-column:1/span 7;margin:0;aspect-ratio:4/3;overflow:hidden}
.cover__photo img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.cover figcaption{font-size:12px;color:var(--mut);margin-top:8px;letter-spacing:.04em}
.cover__text{grid-column:9/span 4;align-self:end}
.drop::first-letter{float:left;font:400 5.4em/.78 "Bodoni Moda",serif;margin:.06em .08em 0 0;color:var(--acc)}
.cover__text p{margin:0 0 24px;font-size:18px}
.btn{display:inline-flex;align-items:center;gap:12px;background:var(--ink);color:var(--bg);height:56px;padding:0 28px;font:500 14px Jost;letter-spacing:.14em;text-transform:uppercase;transition:background .2s,transform .16s}
.btn:hover{background:var(--acc)}.btn:active{transform:scale(.97)}
.kick{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--acc);margin:0 0 14px}
.sec{padding:clamp(72px,11vh,120px) 0;border-bottom:1px solid var(--rule)}
.h2{font:400 clamp(2.8rem,6vw,5.6rem)/.95 "Bodoni Moda",serif;margin:0;letter-spacing:-.03em}.h2 em{color:var(--acc)}
.index{display:grid;grid-template-columns:4fr 8fr;gap:48px}
.toc{list-style:none;margin:0;padding:0;counter-reset:t}
.toc__area{font:italic 400 30px "Bodoni Moda",serif;color:var(--acc);margin:28px 0 6px;padding-bottom:8px;border-bottom:1px solid var(--rule)}
.toc__area:first-child{margin-top:0}
.toc details{border-bottom:1px solid rgba(29,19,14,.18)}
.toc summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:14px;padding:16px 0}
.toc summary::-webkit-details-marker{display:none}
.toc__n{font:400 15px "Bodoni Moda",serif;color:var(--mut);counter-increment:t}
.toc__n::before{content:counter(t,decimal-leading-zero)}
.toc__name{font:400 clamp(22px,2.2vw,28px)/1.15 "Bodoni Moda",serif;display:flex;gap:10px;align-items:baseline}
.toc__name::after{content:"";flex:1;border-bottom:1px dotted rgba(29,19,14,.45);transform:translateY(-6px)}
.toc__s{font-size:14px;color:var(--mut);text-align:right}
.toc summary:hover .toc__name{font-style:italic;color:var(--acc)}
.toc__body{padding:0 0 24px 44px;display:grid;grid-template-columns:1fr 160px;gap:24px;align-items:start}
.toc__body p{margin:0 0 12px}.toc__body ol{margin:0 0 16px;padding-left:18px;color:var(--mut);font-size:15.5px}
.toc__body img{aspect-ratio:4/5;object-fit:cover;width:100%}
.lnk{display:inline-flex;gap:8px;align-items:center;font-weight:500;border-bottom:1px solid currentColor;padding-bottom:2px}.lnk:hover{color:var(--acc)}
.inter{display:grid;grid-template-columns:5fr 7fr;gap:56px;align-items:start}
.inter figure{margin:0}.inter figure img{aspect-ratio:4/5;object-fit:cover;width:100%;filter:sepia(.15)}
.qa dt{font:italic 500 24px/1.3 "Bodoni Moda",serif;color:var(--acc);margin:28px 0 8px}.qa dd{margin:0;font-size:18px}
.pull{font:italic 400 clamp(30px,3.4vw,46px)/1.15 "Bodoni Moda",serif;margin:40px 0 0;padding:24px 0;border-top:3px double var(--rule);border-bottom:3px double var(--rule)}
.cols3{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--rule)}
.cols3>div{padding:28px 28px 8px 0}.cols3>div+div{padding-left:28px;border-left:1px solid var(--rule)}
.cols3 h3{font:400 30px "Bodoni Moda",serif;margin:0 0 6px}.cols3 p{margin:0 0 16px;color:var(--mut)}
.todo{display:inline-block;border:1.5px dashed var(--acc);color:var(--acc);font-size:13px;padding:4px 10px;letter-spacing:.04em}
.faq dt{font:400 22px "Bodoni Moda",serif;margin:22px 0 4px}.faq dd{margin:0;color:var(--mut)}
.end{text-align:center;padding:clamp(80px,14vh,150px) 0}
.end .h2{font-size:clamp(3.4rem,9vw,8.6rem)}
.end p{color:var(--mut);margin:24px 0 32px}
.foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--mut);padding:24px 0 40px;border-top:3px double var(--rule)}
@media (max-width:900px){.mast{grid-template-columns:1fr auto}.mast nav{display:none}.mast__name{justify-self:start;letter-spacing:.16em;font-size:22px}
.issue span:nth-child(2){display:none}
.cover__photo,.cover__text{grid-column:1/-1}.index,.inter,.cols3{grid-template-columns:1fr}.cols3>div+div{padding-left:0;border-left:0;border-top:1px solid var(--rule)}
.toc__s{display:none}.toc__body{grid-template-columns:1fr;padding-left:0}.toc__body img{max-width:200px}
.bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9}.bar .btn{width:100%;justify-content:center}}
@media (min-width:901px){.bar{display:none}}
'''

def build():
  toc = ''
  for k, name, t, ph, post, ids, line in AREAS:
    toc += f'<li class="toc__area">{name}</li>'
    for sid in ids:
      s = BY[sid]
      st = ''.join(f'<li>{e(a)}: {e(b)}</li>' for a, b in s['steps'])
      toc += f'''<li><details><summary><span class="toc__n"></span><span class="toc__name">{e(s['name'])}</span><span class="toc__s">{e(SHORT[sid])}</span></summary>
        <div class="toc__body"><div><p>{e(s['lead'])}</p><ol>{st}</ol><a class="lnk" href="{e(wa(msg(s)))}" target="_blank" rel="noopener">Marcar {e(s['name'].lower())} {ARROW}</a></div>{img(PHOTO[sid])}</div></details></li>'''
  qa = ''.join(f'<dt>{e(a)}</dt><dd>{e(b)}</dd>' for a, b in PROMISES)
  how = ''.join(f'<div><p class="kick">Passo {i+1}</p><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(HOW))
  pend = ''.join(f'<div><p class="kick">{a}</p><p class="todo">{b}: a Aline confirma</p></div>' for a, b in PENDING)
  faq = ''.join(f'<dt>{e(q)}</dt><dd>{e(a)}</dd>' for q, a in FAQ)
  body = f'''<div class="wrap">
<header class="mast"><nav><a href="#indice">Índice</a><a href="#aline">A Aline</a></nav>
  <a class="mast__name" href="#">{mono()}Aline Rodrigues</a>
  <a class="mast__r lnk" href="{e(wa(msg()))}" target="_blank" rel="noopener">Marcações</a></header>
<div class="issue"><span>Nº 01 · Lançamento</span><span>Estética &amp; Bem-estar</span><span>Por marcação</span></div>
<main>
<section class="cover">
  <h1>A sua pele,<br><em>a sua luz.</em></h1>
  <figure class="cover__photo">{img('hero-facial', '', False)}<figcaption>Antes da máscara, conversamos. Imagem ilustrativa.</figcaption></figure>
  <div class="cover__text">
    <p class="drop">Limpeza de pele, hidratação, massagem, drenagem e sobrancelhas. Antes de começar, a Aline pergunta como sente a pele e o que quer manter. Só reserva depois de combinarem.</p>
    <a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a>
  </div>
</section>
<section class="sec index" id="indice">
  <div data-in><p class="kick">Nesta edição</p><h2 class="h2">Índice dos <em>cuidados.</em></h2><p style="color:var(--mut);margin-top:20px">Oito cuidados, três áreas. Abra cada um para ler como decorre.</p></div>
  <ol class="toc" data-in>{toc}</ol>
</section>
<section class="sec inter" id="aline">
  <figure data-in>{img('aline')}</figure>
  <div data-in><p class="kick">Entrevista</p><h2 class="h2">Dois pontos. <em>Dois nomes.</em></h2>
    <p style="font-size:19px;margin-top:24px">{e(DOTS)}</p>
    <dl class="qa">{qa}</dl>
    <p class="pull">«O que gostaria de manter?» é a primeira pergunta que faço.</p></div>
</section>
<section class="sec"><p class="kick">Como marcar</p><div class="cols3" data-in>{how}</div></section>
<section class="sec"><p class="kick">Informações práticas</p><div class="cols3" data-in>{pend}</div></section>
<section class="sec"><p class="kick">Perguntas</p><dl class="faq" data-in>{faq}</dl></section>
<section class="end"><h2 class="h2">Que dia lhe<br><em>dá jeito?</em></h2><p>Envie mensagem. Valor, local e horário antes de reservar.</p>
  <a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></section>
</main>
<footer class="foot"><span>© 2026 Aline Rodrigues · <a class="lnk" href="{IG}">Instagram</a></span><span>{LEGAL}</span></footer>
</div>
<div class="bar"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></div>'''
  return page('Aline Rodrigues · Proposta 1 · Revista', FONTS, CSS, body)
