"""Proposta 2 · Conversa — o site inteiro é uma conversa com a Aline; termina numa caixa de escrita real."""
from common import *

FONTS = 'family=Figtree:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500'
CSS = '''
:root{--bg:#efe6da;--panel:#2b1810;--ink:#2b1810;--mut:#76614f;--me:#2b1810;--al:#fffaf3;--gold:#c99a5b;--gd:#93602d}
body{background:var(--bg);color:var(--ink);font:400 16px/1.5 Figtree,system-ui,sans-serif}
.app{display:grid;grid-template-columns:minmax(320px,38%) 1fr;min-height:100svh}
.side{position:sticky;top:0;height:100svh;background:var(--panel);color:#f6efe5;display:flex;flex-direction:column;overflow:hidden}
.side__photo{flex:1;position:relative;overflow:hidden}.side__photo img{width:100%;height:100%;object-fit:cover;object-position:50% 25%}
.side__photo::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,var(--panel) 0%,rgba(43,24,16,0) 45%)}
.side__id{padding:0 36px 36px;margin-top:-120px;position:relative}
.side__id .mono{width:56px;color:#f6efe5;margin-bottom:16px}.mono__dot{fill:var(--gold)}
.side h1{font:300 clamp(40px,4vw,60px)/1 Newsreader,serif;margin:0;letter-spacing:-.02em}.side h1 em{color:var(--gold)}
.side p{color:rgba(246,239,229,.72);margin:14px 0 0}
.thread{max-width:640px;width:100%;margin:0 auto;padding:28px 20px 150px;display:flex;flex-direction:column;gap:10px}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:12px 20px;background:rgba(239,230,218,.92);backdrop-filter:blur(10px);border-bottom:1px solid rgba(43,24,16,.1)}
.top img{width:40px;height:40px;border-radius:50%;object-fit:cover}.top b{display:block;font-weight:600}.top small{color:var(--mut)}
.day{align-self:center;font-size:12px;background:rgba(255,255,255,.6);padding:4px 12px;border-radius:99px;color:var(--mut);margin:6px 0}
.b{max-width:82%;padding:11px 15px;border-radius:20px;font-size:16px;line-height:1.45;margin:0;box-shadow:0 1px 1px rgba(43,24,16,.06)}
.al{align-self:flex-start;background:var(--al);border-bottom-left-radius:6px}
.me{align-self:flex-end;background:var(--me);color:#f6efe5;border-bottom-right-radius:6px}
.b em{font-family:Newsreader,serif;font-size:1.15em}
.b--img{padding:6px;overflow:hidden}.b--img img{border-radius:15px;width:100%;max-width:380px;aspect-ratio:4/5;object-fit:cover}
.b--img figcaption{font-size:12px;color:var(--mut);padding:6px 8px 2px}
.big{font:300 clamp(30px,3.4vw,44px)/1.05 Newsreader,serif;letter-spacing:-.02em}.big em{color:var(--gd);font-weight:400}
.js .thread>[data-in]{transform:translateY(14px) scale(.98)}
.replies{display:flex;flex-wrap:wrap;gap:8px;align-self:flex-end;justify-content:flex-end;max-width:92%;margin:4px 0 8px}
.rp{border:1.5px solid var(--ink);border-radius:99px;padding:10px 18px;font-weight:600;font-size:15px;transition:background .2s,color .2s,transform .16s}
.rp:hover{background:var(--ink);color:#f6efe5}.rp:active{transform:scale(.97)}.rp[aria-pressed=true]{background:var(--ink);color:#f6efe5}
.cards{display:flex;flex-direction:column;gap:8px;width:100%}
.card{display:grid;grid-template-columns:72px 1fr auto;gap:12px;align-items:center;background:#fff;border-radius:14px;padding:8px 12px 8px 8px}
.card img{width:72px;height:72px;border-radius:10px;object-fit:cover}.card b{display:block;font:400 19px/1.2 Newsreader,serif}.card small{color:var(--mut)}
.card a{font-weight:600;font-size:14px;color:var(--gd);white-space:nowrap}.card a:hover{text-decoration:underline}
.typing{display:flex;gap:4px;padding:14px 16px}.typing i{width:7px;height:7px;border-radius:50%;background:var(--mut);animation:bl 1s infinite}
.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes bl{50%{opacity:.25;transform:translateY(-2px)}}
.list{margin:6px 0 0;padding-left:20px}.list li{margin:4px 0}
.todo{display:inline-block;border:1.5px dashed var(--gold);color:var(--gd);padding:2px 8px;border-radius:6px;font-weight:600;font-size:14px;margin:2px 0}
.compose{position:fixed;right:0;bottom:0;width:62%;padding:14px 20px max(14px,env(safe-area-inset-bottom));background:linear-gradient(0deg,var(--bg) 70%,rgba(239,230,218,0));z-index:9}
.compose form{max-width:640px;margin:0 auto;display:flex;gap:10px;align-items:end}
.compose textarea{flex:1;resize:none;border:0;border-radius:24px;padding:15px 20px;font:inherit;font-size:16px;background:#fff;box-shadow:0 8px 30px -12px rgba(43,24,16,.35);max-height:140px;color:var(--ink)}
.compose textarea:focus{outline:2px solid var(--gold)}
.send{width:54px;height:54px;border-radius:50%;background:var(--ink);color:#f6efe5;display:grid;place-items:center;flex:none;transition:transform .16s,background .2s}
.send:hover{background:var(--gd)}.send:active{transform:scale(.94)}
.compose small{display:block;text-align:center;color:var(--mut);font-size:12px;margin-top:6px}
.legal{font-size:12px;color:var(--mut);text-align:center;margin-top:24px}
@media (max-width:900px){.app{grid-template-columns:1fr}.side{position:relative;height:auto}.side__photo{height:52svh;flex:none}
.side__id{margin-top:-90px;padding:0 20px 28px}.compose{width:100%}.b{max-width:90%}}
'''

def build():
  chips = ''.join(f'<button type="button" class="rp" data-area="{k}">{n}</button>' for k, n, *_ in AREAS)
  tpl = ''
  for k, n, t, ph, post, ids, line in AREAS:
    cards = ''.join(f'''<div class="card">{img(PHOTO[sid])}<div><b>{e(BY[sid]['name'])}</b><small>{e(SHORT[sid])}</small></div>
      <a href="{e(wa(msg(BY[sid])))}" target="_blank" rel="noopener">Marcar</a></div>''' for sid in ids)
    tpl += f'''<template id="t-{k}"><p class="b me">{n}</p><p class="b al">{e(line)} Estes são os cuidados de {n.lower()}:</p>
      <div class="b al cards">{cards}</div><p class="b al">Toque em «Marcar» e a mensagem já vai escrita. Ou escreva-me em baixo.</p></template>'''
  how = ''.join(f'<li><b>{e(a)}.</b> {e(b)}</li>' for a, b in HOW)
  body = f'''<div class="app">
<aside class="side"><div class="side__photo">{img('aline', '', False)}</div>
  <div class="side__id">{mono()}<h1>A sua pele,<br><em>a sua luz.</em></h1><p>Aline Rodrigues · Estética &amp; Bem-estar<br>Rosto, corpo e sobrancelhas, por marcação.</p></div></aside>
<main>
  <div class="top">{img('aline')}<div><b>Aline Rodrigues</b><small>Esteticista · responde por mensagem</small></div></div>
  <div class="thread" data-thread>
    <span class="day">Comece aqui</span>
    <p class="b al" data-in>Olá! Sou a Aline, esteticista. Cuido de rosto, corpo e sobrancelhas, por marcação.</p>
    <figure class="b al b--img" data-in style="margin:0">{img('hero-facial')}<figcaption>Imagem ilustrativa da campanha</figcaption></figure>
    <p class="b al big" data-in>Antes de começar, conversamos. <em>Como sente a sua pele?</em></p>
    <p class="b al" data-in>Diga-me por onde quer começar:</p>
    <div class="replies" data-in>{chips}<a class="rp" href="{e(wa(msg()))}" target="_blank" rel="noopener">Só quero marcar</a></div>
    <div data-slot></div>
    <div class="b al" data-in>Como funciona:<ol class="list">{how}</ol></div>
    <figure class="b al b--img" data-in style="margin:0">{img('story-pontos')}</figure>
    <p class="b al" data-in>{e(DOTS)} «O que gostaria de manter?» é sempre a minha primeira pergunta.</p>
    <p class="b me" data-in>Onde é e quanto custa?</p>
    <p class="b al" data-in>Digo-lhe o valor e a duração antes de marcar, e só reservo depois de combinarmos.<br>
      <span class="todo">Zona: a Aline confirma</span> <span class="todo">Horário: a Aline confirma</span> <span class="todo">Preços «desde»: a Aline confirma</span></p>
    <p class="b me" data-in>As fotografias são de clientes?</p>
    <p class="b al" data-in>Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.</p>
    <p class="b al big" data-in>Que dia lhe <em>dá jeito?</em> Escreva-me aqui em baixo.</p>
    <p class="legal">© 2026 Aline Rodrigues · <a href="{IG}" style="text-decoration:underline">Instagram</a></p>
  </div>
</main></div>
{tpl}
<div class="compose"><form data-compose><textarea rows="1" placeholder="Escreva à Aline…" aria-label="Mensagem para a Aline"></textarea>
<button class="send" type="submit" aria-label="Enviar pelo WhatsApp"><svg class="ic" viewBox="0 0 20 20"><path d="M3 10l14-7-5 15-2.5-6.5L3 10Z"/></svg></button></form>
<small>Abre o WhatsApp com a sua mensagem</small></div>'''
  js = f'''(()=>{{const slot=document.querySelector('[data-slot]');const WA='https://wa.me/{WA}?text=';
document.querySelectorAll('.rp[data-area]').forEach(b=>b.addEventListener('click',async()=>{{
 document.querySelectorAll('.rp[data-area]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 slot.innerHTML='';const nodes=[...document.getElementById('t-'+b.dataset.area).content.cloneNode(true).children];
 const w=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms));
 for(const n of nodes){{if(n.classList.contains('al')){{const t=document.createElement('p');t.className='b al typing';t.innerHTML='<i></i><i></i><i></i>';slot.append(t);
 t.scrollIntoView({{block:'nearest',behavior:'smooth'}});await w(700);t.remove()}}n.animate([{{opacity:0,transform:'translateY(10px)'}},{{opacity:1,transform:'none'}}],{{duration:350,easing:'cubic-bezier(.22,1,.36,1)'}});slot.append(n);
 n.style.display=n.classList.contains('cards')?'flex':'';await w(250)}}
 slot.lastElementChild.scrollIntoView({{block:'center',behavior:'smooth'}});}}));
const f=document.querySelector('[data-compose]'),ta=f.querySelector('textarea');
ta.addEventListener('input',()=>{{ta.style.height='auto';ta.style.height=ta.scrollHeight+'px'}});
ta.addEventListener('keydown',ev=>{{if(ev.key==='Enter'&&!ev.shiftKey){{ev.preventDefault();f.requestSubmit()}}}});
f.addEventListener('submit',ev=>{{ev.preventDefault();const t=ta.value.trim()||'Olá, Aline! Gostava de marcar um cuidado.';window.open(WA+encodeURIComponent(t),'_blank','noopener')}});}})();'''
  return page('Aline Rodrigues · Proposta 2 · Conversa', FONTS, CSS, body, js)
