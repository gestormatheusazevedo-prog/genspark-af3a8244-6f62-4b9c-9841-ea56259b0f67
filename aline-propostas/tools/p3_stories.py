"""Proposta 3 · Stories — imersivo e escuro, no formato que a cliente já conhece do Instagram."""
from common import *

FONTS = 'family=Instrument+Serif:ital@0;1&family=Figtree:wght@400;500;600'
CSS = '''
:root{--bg:#1a0f0a;--bg2:#2b1810;--cr:#f6efe5;--mut:rgba(246,239,229,.66);--gold:#d6a866}
body{background:var(--bg);color:var(--cr);font:400 16px/1.55 Figtree,system-ui,sans-serif}
.serif{font-family:"Instrument Serif",serif}
.st{position:relative;height:100svh;min-height:600px;overflow:hidden;user-select:none}
.st__slide{position:absolute;inset:0;opacity:0;transition:opacity .8s ease}
.st__slide.on{opacity:1}
.st__slide img{width:100%;height:100%;object-fit:cover;transform:scale(1.08);transition:transform 6s linear}
.st__slide.on img{transform:scale(1)}
.st::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(26,15,10,.92) 0%,rgba(26,15,10,.2) 50%,rgba(26,15,10,.55) 100%);pointer-events:none}
.bars{position:absolute;top:16px;left:16px;right:16px;display:flex;gap:6px;z-index:3}
.bars i{flex:1;height:3px;border-radius:3px;background:rgba(246,239,229,.3);overflow:hidden}
.bars i b{display:block;height:100%;width:0;background:var(--cr)}
.who{position:absolute;top:34px;left:16px;z-index:3;display:flex;align-items:center;gap:10px;font-weight:600;font-size:14px}
.who .mono{width:34px;color:var(--cr)}.mono__dot{fill:var(--gold)}
.who small{font-weight:400;color:var(--mut)}
.st__txt{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:0 clamp(20px,6vw,96px) clamp(40px,9vh,90px);max-width:1100px}
.st__t{font:400 clamp(4rem,10vw,10rem)/.86 "Instrument Serif",serif;margin:0;letter-spacing:-.01em}
.st__t em{color:var(--gold)}
.st__s{font-size:clamp(17px,1.5vw,20px);color:var(--mut);max-width:30em;margin:18px 0 26px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 26px;border-radius:99px;background:var(--cr);color:var(--bg);font-weight:600;transition:transform .16s,background .2s}
.btn:hover{background:var(--gold)}.btn:active{transform:scale(.97)}
.btn--o{background:transparent;color:var(--cr);box-shadow:inset 0 0 0 1.5px var(--cr)}.btn--o:hover{background:var(--cr);color:var(--bg)}
.tap{position:absolute;top:0;bottom:30%;width:35%;z-index:2}.tap--l{left:0}.tap--r{right:0}
.sec{padding:clamp(80px,12vh,140px) clamp(20px,6vw,96px)}
.h2{font:400 clamp(3rem,6.4vw,6.2rem)/.92 "Instrument Serif",serif;margin:0}.h2 em{color:var(--gold)}
.kick{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold);margin:0 0 16px}
.reel{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:40px clamp(20px,6vw,96px) 20px;margin:0 calc(-1*clamp(20px,6vw,96px));scrollbar-width:none}
.reel::-webkit-scrollbar{display:none}
.rc{flex:none;width:clamp(240px,22vw,300px);aspect-ratio:9/16;border-radius:18px;overflow:hidden;position:relative;scroll-snap-align:start;background:var(--bg2)}
.rc img{width:100%;height:100%;object-fit:cover;transition:transform .9s cubic-bezier(.22,1,.36,1)}
.rc:hover img{transform:scale(1.05)}
.rc::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(26,15,10,.95) 10%,rgba(26,15,10,0) 60%)}
.rc__t{position:absolute;left:18px;right:18px;bottom:18px;z-index:2}
.rc__a{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold)}
.rc__n{font:400 32px/1 "Instrument Serif",serif;margin:6px 0 8px}
.rc__s{font-size:14px;color:var(--mut);margin:0 0 14px}
.rc__b{display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:14px;background:var(--cr);color:var(--bg);padding:8px 14px;border-radius:99px}
.about{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,6vw,96px);align-items:center;background:var(--bg2)}
.about figure{margin:0;border-radius:200px 200px 20px 20px;overflow:hidden;aspect-ratio:4/5}.about figure img{width:100%;height:100%;object-fit:cover}
.about p{color:var(--mut);font-size:18px}
.prom{list-style:none;padding:0;margin:24px 0 0}.prom li{padding:14px 0;border-top:1px solid rgba(246,239,229,.14)}
.prom b{display:block;font:400 28px/1.1 "Instrument Serif",serif;color:var(--cr)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:40px}
.steps div{border:1px solid rgba(246,239,229,.16);border-radius:18px;padding:24px}
.steps b{font:italic 400 40px/1 "Instrument Serif",serif;color:var(--gold)}.steps h3{font:400 30px "Instrument Serif",serif;margin:12px 0 6px}.steps p{color:var(--mut);margin:0}
.todo{display:inline-block;border:1.5px dashed var(--gold);color:var(--gold);padding:4px 10px;border-radius:8px;font-size:14px;font-weight:600;margin:4px 6px 4px 0}
.faq details{border-top:1px solid rgba(246,239,229,.14)}.faq summary{cursor:pointer;list-style:none;padding:18px 0;font:400 26px "Instrument Serif",serif}
.faq summary::-webkit-details-marker{display:none}.faq p{color:var(--mut);margin:0 0 18px}
.end{text-align:center}.end .h2{font-size:clamp(3.4rem,9vw,9rem)}.end p{color:var(--mut);margin:20px 0 30px}
.foot{padding:28px clamp(20px,6vw,96px) 40px;color:var(--mut);font-size:13px;border-top:1px solid rgba(246,239,229,.12)}
@media (max-width:900px){.about,.steps{grid-template-columns:1fr}.about figure{max-width:340px}.cta{flex-direction:column}.cta .btn{width:100%;justify-content:center}.st__t{font-size:clamp(3.6rem,17vw,5rem)}}
'''

SLIDES = [('hero-facial', ('A sua pele,', 'a sua luz.'), 'Esteticista para rosto, corpo e sobrancelhas, por marcação. Antes de começar, conversamos.'),
          ('rosto', ('Antes da', 'máscara.'), 'Como sente a pele depois de lavar o rosto? Limpeza de pele profunda e hidratação facial.'),
          ('massagem', ('Uma pausa', 'para si.'), 'Massagem, drenagem, esfoliação e hidratação. Combinamos a pressão do toque.'),
          ('sobrancelhas-fio', ('O arco é', 'seu.'), 'Design e coloração. Mantemos o desenho, tiramos apenas o excesso.')]

def build():
  sl = ''.join(f'''<div class="st__slide{' on' if i == 0 else ''}">{img(p, '', i > 0)}
    <div class="st__txt"><h{1 if i == 0 else 2} class="st__t">{e(a)}<br><em>{e(b)}</em></h{1 if i == 0 else 2}><p class="st__s">{e(s)}</p>
    <div class="cta"><a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a><a class="btn btn--o" href="#cuidados">Ver os cuidados</a></div></div></div>'''
    for i, (p, (a, b), s) in enumerate(SLIDES))
  bars = ''.join('<i><b></b></i>' for _ in SLIDES)
  reel = ''
  for k, n, t, ph, post, ids, line in AREAS:
    for sid in ids:
      s = BY[sid]
      reel += f'''<a class="rc" href="{e(wa(msg(s)))}" target="_blank" rel="noopener">{img(PHOTO[sid])}<div class="rc__t"><span class="rc__a">{n}</span>
        <p class="rc__n">{e(s['name'])}</p><p class="rc__s">{e(s['lead'])}</p><span class="rc__b">{CHAT}Marcar</span></div></a>'''
  prom = ''.join(f'<li><b>{e(a)}</b>{e(b)}</li>' for a, b in PROMISES)
  steps = ''.join(f'<div data-in><b>0{i+1}</b><h3>{e(a)}</h3><p>{e(b)}</p></div>' for i, (a, b) in enumerate(HOW))
  pend = ''.join(f'<span class="todo">{b}: a Aline confirma</span>' for a, b in PENDING)
  faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in FAQ)
  body = f'''<main>
<section class="st" data-st aria-label="Apresentação">
  <div class="bars">{bars}</div>
  <div class="who">{mono()}<span>Aline Rodrigues <small>· Estética &amp; Bem-estar</small></span></div>
  {sl}
  <button class="tap tap--l" type="button" aria-label="Anterior" data-prev></button><button class="tap tap--r" type="button" aria-label="Seguinte" data-next></button>
</section>
<section class="sec" id="cuidados"><p class="kick">8 cuidados · deslize</p><h2 class="h2" data-in>Escolha o <em>seu momento.</em></h2>
  <div class="reel">{reel}</div></section>
<section class="sec about"><figure data-in>{img('aline')}</figure>
  <div data-in><p class="kick">Quem a recebe</p><h2 class="h2">Dois pontos.<br><em>Dois nomes.</em></h2><p>{e(DOTS)}</p><ul class="prom">{prom}</ul></div></section>
<section class="sec"><p class="kick">Como marcar</p><h2 class="h2" data-in>Três passos, <em>sem compromisso.</em></h2><div class="steps">{steps}</div>
  <p style="margin-top:36px">{pend}</p></section>
<section class="sec faq" style="background:var(--bg2)"><p class="kick">Perguntas</p>{faq}</section>
<section class="sec end"><h2 class="h2">Que dia lhe<br><em>dá jeito?</em></h2><p>Valor, local e horário por mensagem, antes de reservar.</p>
  <a class="btn" href="{e(wa(msg()))}" target="_blank" rel="noopener">{CHAT}Marcar pelo WhatsApp</a></section>
</main>
<footer class="foot">© 2026 Aline Rodrigues · <a href="{IG}" style="text-decoration:underline">Instagram</a> · {LEGAL}</footer>'''
  js = '''(()=>{const st=document.querySelector('[data-st]');const sl=[...st.querySelectorAll('.st__slide')],bars=[...st.querySelectorAll('.bars b')];
const D=6000,red=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,t0=performance.now(),paused=false;
const go=n=>{i=(n+sl.length)%sl.length;sl.forEach((s,k)=>s.classList.toggle('on',k===i));bars.forEach((b,k)=>b.style.width=k<i?'100%':'0');t0=performance.now()};
st.querySelector('[data-next]').onclick=()=>go(i+1);st.querySelector('[data-prev]').onclick=()=>go(i-1);
let held=0;st.addEventListener('pointerdown',ev=>{if(ev.target.closest('a'))return;paused=true;held=performance.now()});addEventListener('pointerup',()=>{if(!paused)return;paused=false;t0+=performance.now()-held});
if(red){bars.forEach(b=>b.style.width='100%');return}
(function f(now){if(!paused){const p=Math.min(1,(now-t0)/D);bars[i].style.width=p*100+'%';if(p>=1)go(i+1)}requestAnimationFrame(f)})(t0);})();'''
  return page('Aline Rodrigues · Proposta 3 · Stories', FONTS, CSS, body, js)
