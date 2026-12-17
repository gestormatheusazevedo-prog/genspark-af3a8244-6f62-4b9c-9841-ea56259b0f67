"""Proposta 5 · Moderna — bento, próxima e jovem: blocos arredondados, letra sem serifa forte, descoberta em 2 toques."""
from common import *

FONTS = 'family=DM+Sans:opsz,wght@9..40,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400..500'
CSS = '''
:root{--bg:#f8f4ee;--ink:#24140d;--mut:#7a6858;--choc:#3a2219;--gold:#d3a062;--blush:#efd9c8;--sand:#eadfce;--r:28px}
body{background:var(--bg);color:var(--ink);font:400 16.5px/1.55 "DM Sans",system-ui,sans-serif}
.it{font-family:Newsreader,serif;font-style:italic;font-weight:400;letter-spacing:-.01em}
.wrap{max-width:1280px;margin:0 auto;padding:0 clamp(14px,3vw,32px)}
.nav{display:flex;align-items:center;gap:20px;height:72px}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:-.02em;font-size:19px}.logo .mono{width:36px}.mono__dot{fill:var(--gold)}
.nav nav{margin-left:auto;display:flex;gap:6px}.nav nav a{padding:9px 14px;border-radius:99px;font-weight:500;font-size:15px}.nav nav a:hover{background:var(--sand)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:54px;padding:0 24px;border-radius:99px;background:var(--ink);color:var(--bg);font-weight:700;transition:transform .16s,background .2s}
.btn:hover{background:var(--choc)}.btn:active{transform:scale(.97)}.btn--sm{height:44px;padding:0 18px;font-size:15px}
.btn--gold{background:var(--gold);color:var(--ink)}.btn--gold:hover{background:#e2b57d}
.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(150px,auto);gap:12px;margin-top:8px}
.tile{border-radius:var(--r);overflow:hidden;position:relative;background:var(--sand);padding:26px}
.t-h{grid-column:span 2;grid-row:span 2;background:var(--blush);display:flex;flex-direction:column;justify-content:flex-end}
.t-h h1{font-size:clamp(3rem,5.6vw,5.6rem);line-height:.92;letter-spacing:-.045em;font-weight:800;margin:0}
.t-h h1 .it{font-weight:400;color:var(--choc);font-size:1.08em}
.t-h p{margin:18px 0 22px;color:var(--choc);max-width:30em;font-size:17px}.t-h .row{display:flex;gap:10px;flex-wrap:wrap}
.t-p{grid-column:span 2;grid-row:span 2;padding:0}.t-p img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.t-p .tag{position:absolute;left:16px;bottom:16px;background:rgba(248,244,238,.9);backdrop-filter:blur(8px);border-radius:99px;padding:8px 14px;font-size:13px;font-weight:600}
.t-n{background:var(--choc);color:var(--bg);display:flex;flex-direction:column;justify-content:space-between}
.t-n b{font-size:72px;line-height:.9;font-weight:800;letter-spacing:-.05em;color:var(--gold)}.t-n span{font-weight:500}
.t-c{grid-column:span 2;background:#fff;display:flex;flex-direction:column;gap:8px;justify-content:center}
.bb{max-width:85%;padding:10px 14px;border-radius:18px;font-size:15px;margin:0}.bb.me{align-self:flex-end;background:var(--ink);color:var(--bg);border-bottom-right-radius:6px}
.bb.al{background:var(--sand);border-bottom-left-radius:6px}.bb.al i{display:block;font:italic 500 13px Newsreader,serif;color:var(--choc)}
.lab{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin:0 0 4px}
.t-q{background:var(--gold);display:flex;flex-direction:column;justify-content:space-between;color:var(--ink)}
.t-q b{font-size:26px;line-height:1.05;letter-spacing:-.03em}.t-q span{font-weight:700;display:flex;align-items:center;gap:6px}
.sec{padding:clamp(70px,10vh,110px) 0 0}
.h2{font-size:clamp(2.4rem,4.6vw,4.2rem);line-height:.95;letter-spacing:-.04em;font-weight:800;margin:0 0 28px}.h2 .it{font-weight:400;color:var(--choc)}
.quiz{background:#fff;border-radius:var(--r);padding:clamp(18px,3vw,36px)}
.qn{font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin:0 0 16px;display:flex;gap:14px;align-items:center}
.qn button{font-weight:600;text-transform:none;letter-spacing:0;color:var(--ink);text-decoration:underline}
.qa{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.qa button{border-radius:22px;overflow:hidden;background:var(--sand);text-align:left;transition:transform .16s}.qa button:active{transform:scale(.98)}
.qa img{width:100%;aspect-ratio:16/10;object-fit:cover;transition:transform .7s cubic-bezier(.22,1,.36,1)}.qa button:hover img{transform:scale(1.05)}
.qa span{display:block;padding:14px 18px;font-weight:800;font-size:22px;letter-spacing:-.02em}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{padding:13px 20px;border-radius:99px;background:var(--sand);font-weight:600;transition:background .2s,transform .16s}
.chip:hover{background:var(--blush)}.chip:active{transform:scale(.97)}
.res{display:grid;grid-template-columns:1fr 1.2fr;gap:28px;align-items:center}.res img{border-radius:22px;aspect-ratio:5/4;object-fit:cover;width:100%}
.res h3{font-size:clamp(30px,3vw,42px);letter-spacing:-.035em;line-height:1;margin:0 0 10px;font-weight:800}.res p{color:var(--mut);margin:0 0 20px}
.cats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cat{border-radius:var(--r);background:var(--sand);overflow:hidden;display:flex;flex-direction:column}
.cat>img{aspect-ratio:4/3;object-fit:cover;width:100%}.cat__b{padding:22px;display:flex;flex-direction:column;gap:6px;flex:1}
.cat h3{margin:0 0 4px;font-size:30px;letter-spacing:-.03em;font-weight:800}.cat h3 .it{font-weight:400;font-size:.9em;color:var(--choc)}
.svc{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--bg);border-radius:16px;padding:12px 12px 12px 16px;transition:background .2s}
.svc:hover{background:#fff}.svc b{display:block;font-size:16px}.svc small{color:var(--mut)}
.svc em{font-style:normal;font-weight:700;font-size:13px;background:var(--ink);color:var(--bg);border-radius:99px;padding:7px 12px;white-space:nowrap}
.why{display:grid;grid-template-columns:1.1fr 1fr 1fr 1fr;gap:12px}
.why .ph{padding:0;grid-row:span 2}.why .ph img{width:100%;height:100%;object-fit:cover}
.why .tile h3{font-size:24px;letter-spacing:-.03em;margin:0 0 6px;font-weight:800;line-height:1.05}.why .tile p{margin:0;color:var(--mut)}
.why .dots{grid-column:span 3;background:var(--choc);color:var(--bg)}.why .dots h3{font-size:clamp(30px,3.4vw,46px)}.why .dots h3 .it{color:var(--gold);font-weight:400}
.why .dots p{color:rgba(248,244,238,.72);font-size:18px;max-width:36em}
.how{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.how .tile b{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--bg);font-weight:800;margin-bottom:28px}
.how h3{margin:0 0 4px;font-size:24px;letter-spacing:-.02em}.how p{margin:0;color:var(--mut)}
.todo{display:inline-block;border:1.5px dashed var(--choc);border-radius:99px;padding:6px 14px;font-weight:700;font-size:14px;margin:6px 6px 0 0;color:var(--choc)}
.faq{display:grid;grid-template-columns:1fr 1fr;gap:12px}.faq details{background:#fff;border-radius:20px;padding:18px 22px}
.faq summary{cursor:pointer;font-weight:700;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq p{color:var(--mut);margin:10px 0 0}
.end{margin:clamp(70px,10vh,110px) 0 16px;border-radius:36px;background:var(--choc);color:var(--bg);text-align:center;padding:clamp(60px,10vh,110px) 20px}
.end h2{font-size:clamp(3rem,8vw,7rem);line-height:.9;letter-spacing:-.05em;font-weight:800;margin:0}.end h2 .it{color:var(--gold);font-weight:400}
.end p{color:rgba(248,244,238,.7);margin:18px 0 28px}
.foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13px;color:var(--mut);padding:16px 0 40px}
@media (max-width:900px){.nav nav{display:none}.nav .btn{margin-left:auto}.bento{grid-template-columns:1fr 1fr}.t-h,.t-p,.t-c{grid-column:span 2}.t-p{min-height:420px}
.qa,.cats,.how,.faq,.res{grid-template-columns:1fr}.why{grid-template-columns:1fr 1fr}.why .ph{grid-row:auto;grid-column:span 2;min-height:360px}.why .dots{grid-column:span 2}
.bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9}.bar .btn{width:100%;box-shadow:0 10px 30px rgba(36,20,13,.3)}}
@media (min-width:901px){.bar{display:none}}
'''

FEEL = {'rosto': [('Poros ou pontos negros', 'limpeza'), ('Pele baça, cansada', 'limpeza'), ('Repuxa depois de lavar', 'hidratacao-facial'), ('Castigada pelo frio ou sol', 'hidratacao-facial')],
        'corpo': [('Ombros e pescoço tensos', 'massagem'), ('Preciso de silêncio', 'massagem'), ('Pernas pesadas', 'drenagem'), ('Sensação de inchaço', 'drenagem'), ('Pele áspera', 'esfoliacao'), ('Pele seca', 'hidratacao-corporal')],
        'olhar': [('Manter o desenho natural', 'design'), ('Perderam a forma', 'design'), ('Claras ou com falhas', 'coloracao'), ('Pelos brancos', 'coloracao')]}

def build():
  qa = ''.join(f'<button type="button" data-a="{k}">{img(ph)}<span>{n} →</span></button>' for k, n, t, ph, *_ in AREAS)
  feels = ''.join(f'<div class="chips" data-f="{k}" hidden>' + ''.join(f'<button type="button" class="chip" data-s="{sid}">{e(t)}</button>' for t, sid in v) + '</div>' for k, v in FEEL.items())
  data = {sid: dict(n=s['name'], l=s['lead'], p=PHOTO[sid]) for sid, s in BY.items()}
  cats = ''
  for k, n, (a, b), ph, post, ids, line in AREAS:
    svcs = ''.join(f'<a class="svc" href="{e(wa(msg(BY[sid])))}" target="_blank" rel="noopener"><span><b>{e(BY[sid]["name"])}</b><small>{e(SHORT[sid])}</small></span><em>Marcar</em></a>' for sid in ids)
    cats += f'<div class="cat" data-in>{img(post)}<div class="cat__b"><h3>{n} <span class="it">· {e(a)} {e(b)}</span></h3>{svcs}</div></div>'
  why = ''.join(f'<div class="tile" data-in><h3>{e(a)}</h3><p>{e(b)}</p></div>' for a, b in PROMISES)
  how = ''.join(f'<div class="tile" data-in><b>{i+1}</b><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(HOW))
  pend = ''.join(f'<span class="todo">{b}: a confirmar</span>' for a, b in PENDING)
  faq = ''.join(f'<details data-in><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in FAQ)
  body = f'''<div class="wrap">
<header class="nav"><a class="logo" href="#">{mono()}Aline Rodrigues</a><nav><a href="#descobrir">Descobrir</a><a href="#cuidados">Cuidados</a><a href="#aline">A Aline</a><a href="#perguntas">Perguntas</a></nav>
  <a class="btn btn--sm" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar</a></header>
<main>
<section class="bento">
  <div class="tile t-h" data-in><p class="lab">Esteticista · por marcação</p><h1>A sua pele, <span class="it">a sua luz.</span></h1>
    <p>Rosto, corpo e sobrancelhas. Antes de começar, conversamos sobre a sua pele e o que quer manter.</p>
    <div class="row"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></div></div>
  <div class="tile t-p" data-in>{img('hero-facial', '', False)}<span class="tag">Imagem ilustrativa da campanha</span></div>
  <div class="tile t-n" data-in><b>8</b><span>cuidados de rosto, corpo e sobrancelhas</span></div>
  <a class="tile t-q" href="#descobrir" data-in><b>Não sabe qual escolher?</b><span>Descobrir em 2 toques →</span></a>
  <div class="tile t-c" data-in><p class="lab">Exemplo de conversa</p><p class="bb me">Sinto a pele a repuxar depois de a lavar.</p>
    <p class="bb al"><i>Aline</i>Que produtos usa? Uma hidratação facial pode ser o ideal. Que dia lhe dá jeito?</p></div>
</section>
<section class="sec" id="descobrir"><h2 class="h2">Qual é o cuidado <span class="it">para si?</span></h2>
  <div class="quiz" data-quiz>
    <div data-q="1"><p class="qn">1/2 · Onde quer cuidar?</p><div class="qa">{qa}</div></div>
    <div data-q="2" hidden><p class="qn"><button type="button" data-back>← Voltar</button>2/2 · O que sente?</p>{feels}</div>
    <div data-q="3" hidden><div class="res"><img data-r="p" alt=""><div><p class="qn"><button type="button" data-back>← Recomeçar</button>O seu cuidado</p>
      <h3 data-r="n"></h3><p data-r="l"></p><a class="btn btn--gold" data-r="h" target="_blank" rel="noopener">{CHAT}Marcar este cuidado</a></div></div></div>
  </div></section>
<section class="sec" id="cuidados"><h2 class="h2">Os 8 <span class="it">cuidados.</span></h2><div class="cats">{cats}</div></section>
<section class="sec" id="aline"><h2 class="h2">Porquê <span class="it">a Aline.</span></h2>
  <div class="why"><div class="tile ph" data-in>{img('aline')}</div>
  <div class="tile dots" data-in><h3>Dois pontos. <span class="it">Dois nomes.</span></h3><p>{e(DOTS)}</p></div>{why}</div></section>
<section class="sec"><h2 class="h2">Como <span class="it">marcar.</span></h2><div class="how">{how}</div><p>{pend}</p></section>
<section class="sec" id="perguntas"><h2 class="h2">Perguntas <span class="it">rápidas.</span></h2><div class="faq">{faq}</div></section>
<section class="end"><h2>Que dia lhe <span class="it">dá jeito?</span></h2><p>Valor, local e horário por mensagem, antes de reservar.</p>
  <a class="btn btn--gold" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></section>
</main>
<footer class="foot"><span>© 2026 Aline Rodrigues · <a href="{IG}" style="text-decoration:underline">Instagram</a></span><span>{LEGAL}</span></footer>
</div>
<div class="bar"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></div>
<script type="application/json" id="qd">{json.dumps(data, ensure_ascii=False)}</script>'''
  js = f'''(()=>{{const q=document.querySelector('[data-quiz]'),D=JSON.parse(document.getElementById('qd').textContent);
const show=n=>q.querySelectorAll('[data-q]').forEach(s=>s.hidden=s.dataset.q!=n);
q.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{{q.querySelectorAll('[data-f]').forEach(f=>f.hidden=f.dataset.f!==b.dataset.a);show(2)}});
q.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>show(1));
q.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{{const s=D[c.dataset.s],r=k=>q.querySelector('[data-r="'+k+'"]');
r('p').src='assets/img/'+s.p+'.jpg';r('n').textContent=s.n;r('l').textContent=s.l;
r('h').href='https://wa.me/{WA}?text='+encodeURIComponent('Olá, Aline! '+c.textContent+'. Pensei em '+s.n.toLowerCase()+'. Pode dizer-me o valor, a duração e os próximos horários?');show(3)}});}})();'''
  return page('Aline Rodrigues · Proposta 5 · Moderna', FONTS, CSS, body, js)
