"""Gera o site v2 da Aline Rodrigues (kit do taste-skill): index, 3 páginas de área e 8 de cuidado.

Deal (taste-skill): service · hero split (re-dealt: no wide photo for hero-photo) · nav-centre ·
close-type · footer-columns (footer-visit re-dealt: no address in the brief) · rhythm space ·
buttons tonal · mark: the client's own monogram · moments picture-develops + word-highlight.
"""
import json, pathlib, html, urllib.parse

R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((R / 'tools/data.json').read_text())
LOGO = json.loads((R / 'tools/logo.json').read_text())
WA = '351911503985'          # confirmar com a Aline
IG = 'https://www.instagram.com/alinerodrigues.estetica/'
e = lambda s: html.escape(str(s), quote=True)

CATS = {
  'rosto': dict(name='Rosto', file='rosto.html', h1='Limpeza de pele e hidratação facial', hero='rosto', list='creme',
                count='Dois cuidados', label='Cuidados de rosto'),
  'corpo': dict(name='Corpo', file='corpo.html', h1='Massagem, drenagem e cuidados do corpo', hero='massagem', list='corpo',
                count='Quatro cuidados', label='Cuidados do corpo'),
  'olhar': dict(name='Sobrancelhas', file='sobrancelhas.html', h1='Design e coloração de sobrancelhas', hero='sobrancelhas-fio', list='pincel',
                count='Dois cuidados', label='Sobrancelhas'),
}
PHOTOS = {  # cuidado: (hero, como decorre)
  'limpeza': ('creme', 'conversa'), 'hidratacao-facial': ('brilho', 'rosto'),
  'drenagem': ('corpo', 'toalha'), 'massagem': ('massagem', 'toque'),
  'esfoliacao': ('toalha', 'despedida'), 'hidratacao-corporal': ('despedida', 'toalha'),
  'design': ('pincel', 'sobrancelhas'), 'coloracao': ('espelho', 'sobrancelhas-fio'),
}
ALT = {
  'hero-facial': 'A Aline aplica uma máscara com pincel no rosto de uma cliente deitada',
  'massagem': 'A Aline faz uma massagem no braço de uma cliente, com as mãos sobre uma toalha',
  'rosto': 'Creme aplicado na maçã do rosto de uma cliente de olhos fechados',
  'corpo': 'Mãos a deslizar óleo pela perna de uma cliente deitada numa toalha',
  'sobrancelhas': 'Grande plano de um olho com um fio a marcar a linha da sobrancelha',
  'sobrancelhas-fio': 'Olho e sobrancelha com um fio de medida esticado por cima',
  'conversa': 'A Aline conversa com uma cliente em frente ao espelho',
  'toque': 'A Aline sorri durante uma sessão de cuidado do rosto',
  'despedida': 'A Aline verte leite de banho numa taça, ao lado de toalhas enroladas',
  'aline': 'Retrato da Aline Rodrigues a sorrir, com a mão no cabelo',
  'creme': 'Creme espalhado numa superfície de pedra, com um pincel de máscara',
  'brilho': 'Rosto a sorrir com pontos de creme ao lado do olho',
  'toalha': 'Toalha enrolada com o monograma e uma taça de óleo',
  'pincel': 'Mulher a pentear a sobrancelha com uma escova',
  'espelho': 'Espelho de mão com o monograma, uma escova de sobrancelhas e um fio',
  'ig-rosto': 'Publicação de lançamento no Instagram sobre os cuidados de rosto',
  'ig-corpo': 'Publicação de lançamento no Instagram sobre os cuidados do corpo',
  'ig-olhar': 'Publicação de lançamento no Instagram sobre sobrancelhas',
}
SERV = D['SERVICES']
byid = {s['id']: s for s in SERV}

def wa(text):
  return f'https://wa.me/{WA}?text=' + urllib.parse.quote(text)
def msg_for(s=None):
  if s: return f'Olá, Aline! Gostava de marcar {s["name"].lower()}. Pode dizer-me o valor, a duração, o local e os próximos horários?'
  return 'Olá, Aline! Gostava de marcar um cuidado. Pode dizer-me o valor, o local e os próximos horários?'
DOUBT = 'Olá, Aline! Tenho uma pergunta antes de marcar: '

ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>'
MONO = (f'<svg class="logo-mono" viewBox="238 205 114 84" aria-hidden="true"><path d="{LOGO["ink"]}"/>'
        f'<path class="logo-dot" d="{LOGO["dotA"]}"/><path class="logo-dot" d="{LOGO["dotM"]}"/></svg>')

def book(s=None, cls='btn btn--primary', arrow=True):
  return f'<a class="{cls}" href="{e(wa(msg_for(s)))}" target="_blank" rel="noopener">Pedir horário{ARROW if arrow else ""}</a>'

def img(k, extra='', lazy=True):
  return f'<img class="frame__img" src="assets/img/{k}.jpg" alt="{e(ALT[k])}"{" loading=\"lazy\"" if lazy else ""}{extra}>'

def head(title, desc, moments=()):
  pre = ''.join(f'<link rel="modulepreload" href="assets/moments/{m}/moment.js">' for m in moments)
  mo = ('<script>document.documentElement.classList.add(\'mo-js\');setTimeout(()=>document.documentElement.classList.add(\'mo-safe\'),2500)</script>'
        '<link rel="modulepreload" href="assets/moments/moments.js"><link rel="modulepreload" href="assets/moments/lib.js">' + pre) if moments else ''
  return f'''<!doctype html>
<html lang="pt-PT" data-type="service" data-radius="soft" data-buttons="tonal" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#f7f1e9">
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400..700&family=Figtree:wght@400..600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/system.css">
<link rel="stylesheet" href="assets/ui/cards.css">
<link rel="stylesheet" href="assets/motion/motion.css">
<link rel="stylesheet" href="assets/backgrounds/backgrounds.css">
<link rel="stylesheet" href="assets/layout/layout.css">
<link rel="stylesheet" href="assets/icons/icon.css">
<style>
:root {{
  --p-bg: #f7f1e9; --p-surface: #ece2d6; --p-ink: #2a1c14; --p-muted: #6b5a4d;
  --p-accent: #8a5a2e; --p-accent-ink: #f7f1e9; --p-action: #8a5a2e; --p-action-ink: #f7f1e9;
  --p-inv-bg: #2a1c14; --p-inv-surface: #362820; --p-inv-ink: #f7f1e9; --p-inv-muted: #a39890;
  --p-inv-accent: #f7f1e9; --p-inv-accent-ink: #2a1c14; --p-inv-action: #f7f1e9; --p-inv-action-ink: #2a1c14;
  --font-display: "Literata", Georgia, serif;
  --font-text: "Figtree", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.02em;
  --display-tracking-xl: -0.026em;
}}
</style>
<link rel="stylesheet" href="assets/page.css">
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
<script src="assets/backgrounds/backgrounds.js"></script>
{mo}
</head>
'''

def nav(home=''):
  h = home  # '' on the index, 'index.html' on the other pages
  cols = ''.join(
    f'<div class="menu-col span-4"><p class="t-label">{c["name"]}</p>'
    + ''.join(f'<a href="{s["id"]}.html">{e(s["name"])}<span>{e(short(s))}</span></a>' for s in SERV if s['cat'] == k)
    + '</div>' for k, c in CATS.items())
  return f'''<header class="nav nav--centre">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Saltar para o conteúdo</a>
    <a class="nav__logo" href="{h or '#top'}" aria-label="Aline Rodrigues, início">{MONO}Aline Rodrigues</a>
    <nav class="nav__links" aria-label="Principal">
      <div class="nav__item">
        <a class="nav__link" href="{h}#cuidados">Cuidados <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
        <div class="nav__menu"><div class="wrap grid">{cols}</div></div>
      </div>
      <div class="nav__item"><a class="nav__link" href="{h}#visita">Primeira visita</a></div>
      <div class="nav__item"><a class="nav__link" href="{h}#aline">A Aline</a></div>
      <div class="nav__item"><a class="nav__link" href="{h}#perguntas">Perguntas</a></div>
    </nav>
    <div class="nav__actions">{book(arrow=False)}</div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
  </div>
</header>
'''

def short(s):
  return {'limpeza': 'Poros, pontos negros, pele baça', 'hidratacao-facial': 'Para a pele que repuxa',
          'drenagem': 'Toque leve, pernas pesadas', 'massagem': 'Ombros e pescoço tensos',
          'esfoliacao': 'Pele áspera ou sem brilho', 'hidratacao-corporal': 'Pele seca, uma pausa leve',
          'design': 'Mantém o seu arco natural', 'coloracao': 'Um tom que acompanha o seu'}[s['id']]

def footer(home='', s=None, line='Diga-me o cuidado que procura. Confirmo consigo o dia, a hora e o valor antes de reservar.'):
  h = home
  return f'''<footer class="footer closing" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--type">
      <div class="section-head">
        <h2 id="close-h">Pedir horário pelo WhatsApp</h2>
        <p class="t-small muted">{e(line)}</p>
      </div>
      {book(s, 'btn btn--primary btn--xl btn--wide')}
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4">
          <a class="nav__logo" href="{h or '#top'}" aria-label="Aline Rodrigues, início">{MONO}Aline Rodrigues</a>
          <p class="footer__lede">Estética e bem-estar, por marcação.</p>
        </div>
        <div class="span-2 footer__col"><h3>Cuidados</h3><ul><li><a href="rosto.html">Rosto</a></li><li><a href="corpo.html">Corpo</a></li><li><a href="sobrancelhas.html">Sobrancelhas</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Primeira visita</h3><ul><li><a href="{h}#visita">Os 3 passos</a></li><li><a href="{h}#conversa">A conversa</a></li></ul></div>
        <div class="span-2 footer__col"><h3>A Aline</h3><ul><li><a href="{h}#aline">Quem é</a></li><li><a href="{IG}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Perguntas</h3><ul><li><a href="{h}#perguntas">Antes de marcar</a></li><li><a href="{e(wa(DOUBT))}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; 2026 Aline Rodrigues</span>
        <span class="credits">Imagens ilustrativas da campanha, criadas com IA. Não mostram resultados de clientes.</span>
      </div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="Ação rápida">{book(s, arrow=False)}</nav>
<script type="module" src="assets/system.js"></script>
<script type="module" src="assets/motion/motion.js"></script>
<script type="module" src="assets/layout/layout.js"></script>
</body>
</html>
'''

def faq(items, h2, line, link_text, link_href, sid='perguntas', photo=None):
  its = ''.join(f'<div class="faq__item"><h3>{e(q)}</h3><p>{e(a)}</p></div>' for q, a in items)
  link = f'<p><a class="link" href="{e(link_href)}"{' target="_blank" rel="noopener"' if link_href.startswith('http') else ''}>{e(link_text)}</a></p>'
  if photo:  # split: the questions on the left, the photograph on the right line
    return f'''  <section class="section" id="{sid}" aria-labelledby="{sid}-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="{sid}-h">{e(h2)}</h2>
        <div class="faq">{its}</div>
        {link}
      </div>
      <div class="frame frame--photo frame--fill faq-photo span-6 start-7">{img(photo)}</div>
    </div>
  </section>
'''
  return f'''  <section class="section" id="{sid}" aria-labelledby="{sid}-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="{sid}-h">{e(h2)}</h2>
        <p class="muted">{e(line)}</p>
        {link}
      </div>
      <div class="faq span-6 start-7">{its}</div>
    </div>
  </section>
'''

PRICE = ('Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.')
HOLD = ('O meu horário fica logo reservado?', 'Só depois de combinarmos. Confirmo consigo o dia, a hora e o cuidado antes de reservar.')
WHERE = ('Onde é o atendimento?', 'Digo-lhe a morada e como chegar quando combinarmos o horário.')
AI = ('As fotografias são de clientes?', 'Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.')
CHOOSE = ('E se eu não souber o que escolher?', 'Pode pedir uma conversa sem escolher um cuidado. Diga-me o que sente e ajudo-a a comparar as opções.')

def statement(sid, label, text, strong):
  t = e(text).replace(e(strong), f'<strong>{e(strong)}</strong>', 1)
  return f'''  <section class="section statement" id="{sid}" data-moment="word-highlight" aria-label="{e(label)}">
    <div class="wrap">
      <p class="t-label">{e(label)}</p>
      <p class="mo-wh__text">{t}</p>
    </div>
  </section>
'''

# ---------------------------------------------------------------- index
def index():
  rows = ''.join(
    f'<li data-peek-to="{k}" tabindex="0"><a class="rows__name" href="{c["file"]}">{c["name"]}</a>'
    f'<p>{e(", ".join(s["name"] for s in SERV if s["cat"] == k))}.</p><span class="rows__value">{c["count"]}</span></li>'
    for k, c in CATS.items())
  peeks = ''.join(f'<img class="frame__img" data-peek-for="{k}" src="assets/img/{p}.jpg" alt="{e(ALT[p])}"{"" if i == 0 else " hidden"}>'
                  for i, (k, p) in enumerate([('rosto', 'rosto'), ('corpo', 'corpo'), ('olhar', 'sobrancelhas')]))
  steps = [('conversa', 'Conversar sobre a pele', 'Conte-me o que a traz e o que gostaria de manter. Mostro-lhe as opções.'),
           ('toque', 'Combinar o toque', 'Acertamos a pressão no início e ajusto ao longo da sessão.'),
           ('despedida', 'Levar o cuidado para casa', 'No fim, digo-lhe como cuidar da pele em casa, sem lhe vender nada.')]
  st = ''.join(f'''<article class="card card--row card--open span-4">
            <span class="step-num">{i + 1}</span>
            <h3>{e(t)}</h3>
            <p>{e(d)}</p>
            <div class="panel">{img(p)}</div>
          </article>''' for i, (p, t, d) in enumerate(steps))
  ig = ''.join(f'<a class="frame frame--photo ig span-4" href="{IG}" target="_blank" rel="noopener" aria-label="Ver no Instagram">{img(k)}</a>'
               for k in ('ig-rosto', 'ig-corpo', 'ig-olhar'))
  body = f'''<body>
<!-- type: service
     deal: hero split (hero-photo re-dealt: no photograph wide enough), nav nav-centre, close close-type,
     footer footer-columns (footer-visit re-dealt: the brief gives no address), rhythm space, buttons tonal,
     mark: the client's monogram. palette: the client's own linen and coffee (start.mjs brand), type literata.
     moments: picture-develops (#aline), word-highlight (#conversa) -->
{nav()}
<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <p class="hero__kicker"><span class="dot" aria-hidden="true"></span>Atendimento por marcação · 8 cuidados</p>
        <h1 id="hero-h">Esteticista para rosto, corpo e sobrancelhas</h1>
        <p class="hero__lead">Oito cuidados de estética e bem-estar, marcados por mensagem no WhatsApp. Antes de começar, conversamos sobre a sua pele.</p>
        <div class="btn-row">{book()}<a class="btn btn--secondary" href="#cuidados">Ver os cuidados</a></div>
      </div>
      <div class="hero__media span-6 start-7">
        <img src="assets/img/hero-facial.jpg" alt="{e(ALT['hero-facial'])}" style="--ly-pos: 40% 30%" fetchpriority="high">
      </div>
    </div></div>
  </section>

  <section class="section" id="cuidados" aria-labelledby="cuidados-h">
    <div class="wrap">
      <div class="section-head"><h2 id="cuidados-h">Cuidados de rosto, corpo e sobrancelhas</h2><p>O valor e a duração de cada cuidado seguem por mensagem.</p></div>
      <div class="grid grid--top fill" data-peek>
        <ul class="rows span-5">{rows}</ul>
        <div class="frame frame--photo frame--fill span-6 start-7">{peeks}</div>
      </div>
    </div>
  </section>

{statement('conversa', 'A conversa', 'Antes da máscara, conversamos. Diga-me como sente a pele depois de a lavar e o que gostaria de manter. Escolhemos juntas o cuidado e explico-lhe cada passo antes de começar.', 'a pele')}
  <section class="section" id="visita" aria-labelledby="visita-h">
    <div class="wrap">
      <div class="section-head"><h2 id="visita-h">A primeira visita em 3 passos</h2></div>
      <div class="grid">{st}</div>
    </div>
  </section>

  <section class="section" id="aline" aria-labelledby="aline-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-5">
        <h2 id="aline-h">Aline Rodrigues, esteticista</h2>
        <p class="t-lead">«O que gostaria de manter?» é a primeira pergunta que faço. Gosto de começar pelo que já é seu.</p>
        <p>Os dois pontos do logótipo são um «i» de Aline e outro de Rodrigues: um sou eu, o outro é o meu marido.</p>
      </div>
      <figure class="develop span-6 start-7" data-moment="picture-develops"><img src="assets/img/aline.jpg" alt="{e(ALT['aline'])}" width="1122" height="1251" loading="lazy"></figure>
    </div>
  </section>

  <section class="section" id="instagram" aria-labelledby="instagram-h">
    <div class="wrap">
      <div class="section-head section-head--row"><h2 id="instagram-h">Publicações de lançamento no Instagram</h2><a class="link" href="{IG}" target="_blank" rel="noopener">Seguir no Instagram</a></div>
      <div class="grid">{ig}</div>
    </div>
  </section>

{faq([PRICE, CHOOSE, HOLD, AI], 'Perguntas antes de marcar', 'Se a sua pergunta não está aqui, envie-a por mensagem.', 'Enviar uma pergunta', wa(DOUBT), photo='toalha')}
</main>
{footer()}'''
  return head('Aline Rodrigues: esteticista para rosto, corpo e sobrancelhas',
              'Limpeza de pele, hidratação, massagem, drenagem e sobrancelhas com a Aline Rodrigues. Oito cuidados, marcados por mensagem no WhatsApp.',
              ('picture-develops', 'word-highlight')) + body

# ---------------------------------------------------------------- área
def cat_page(k):
  c = CATS[k]; d = D['CATS'][k]; ss = [s for s in SERV if s['cat'] == k]
  rows = ''.join(f'<li><a class="rows__name" href="{s["id"]}.html">{e(s["name"])}</a><p>{e(s["lead"])}</p><span class="rows__value">Ver o cuidado</span></li>' for s in ss)
  body = f'''<body>
{nav('index.html')}
<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <p class="hero__kicker"><a href="index.html#cuidados">Cuidados</a> · {c["count"]}</p>
        <h1 id="hero-h">{e(c["h1"])}</h1>
        <p class="hero__lead">{e(d["intro"])}</p>
        <div class="btn-row">{book()}<a class="btn btn--secondary" href="#lista">Ver os cuidados</a></div>
      </div>
      <div class="hero__media span-6 start-7"><img src="assets/img/{c["hero"]}.jpg" alt="{e(ALT[c["hero"]])}" style="--ly-pos: 50% 35%" fetchpriority="high"></div>
    </div></div>
  </section>
  <section class="section" id="lista" aria-labelledby="lista-h">
    <div class="wrap grid grid--top">
      <div class="span-5">
        <div class="section-head"><h2 id="lista-h">{e(c["label"])}</h2><p>Escolha um cuidado para ver como decorre e para quem é.</p></div>
        <ul class="rows">{rows}</ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">{img(c["list"])}</div>
    </div>
  </section>
{statement('pergunta', 'A pergunta da Aline', d["quote"] + ' ' + {'rosto': 'Conte-me antes de marcar, e explico-lhe como funciona cada sessão.', 'corpo': 'É assim em cada cuidado do corpo: o ritmo e a pressão são os seus.', 'olhar': 'Podemos manter o desenho e tirar apenas o excesso.'}[k], {'rosto': 'lavar o rosto', 'corpo': 'pressão do toque', 'olhar': 'arco natural'}[k])}
</main>
{footer('index.html')}'''
  return head(f'{c["label"]}: {c["h1"].lower()} · Aline Rodrigues', d['intro'][:155], ('word-highlight',)) + body

# ---------------------------------------------------------------- cuidado
def svc_page(s):
  c = CATS[s['cat']]; hp, cp = PHOTOS[s['id']]
  steps = ''.join(f'<li><span class="rows__name">{e(t)}</span><p>{e(d)}</p></li>' for t, d in s['steps'])
  sibs = [x for x in SERV if x['cat'] == s['cat'] and x is not s]
  body = f'''<body>
{nav('index.html')}
<main id="top">
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <p class="hero__kicker"><a href="{c["file"]}">{e(c["label"])}</a></p>
        <h1 id="hero-h">{e(s["name"])}</h1>
        <p class="hero__lead">{e(s["lead"])} O valor e a duração seguem por mensagem.</p>
        <div class="btn-row">{book(s)}<a class="btn btn--secondary" href="#como">Ver como decorre</a></div>
      </div>
      <div class="hero__media span-6 start-7"><img src="assets/img/{hp}.jpg" alt="{e(ALT[hp])}" style="--ly-pos: 50% 35%" fetchpriority="high"></div>
    </div></div>
  </section>
  <section class="section" id="como" aria-labelledby="como-h">
    <div class="wrap grid grid--top">
      <div class="span-5">
        <div class="section-head"><h2 id="como-h">Como decorre a sessão</h2><p>Para quem é: {e("; ".join(w[0].lower() + w[1:] for w in s["who"]))}.</p></div>
        <ol class="rows steps-rows">{steps}</ol>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">{img(cp)}</div>
    </div>
  </section>
{faq([tuple(s["faq"]), ('E depois da sessão?', s["after"]), PRICE], f'Perguntas sobre {s["name"].lower()}',
     'Também pode ver ' + ' e '.join(x["name"].lower() for x in sibs[:2]) + '.' if sibs else '', f'Ver os {c["label"].lower()}' if s['cat'] != 'olhar' else 'Ver os cuidados de sobrancelhas', c['file'], photo=PHOTOS[s['id']][0] if False else {'rosto':'brilho','corpo':'despedida','olhar':'espelho'}[s['cat']] if PHOTOS[s['id']][0] != {'rosto':'brilho','corpo':'despedida','olhar':'espelho'}[s['cat']] else 'aline')}
</main>
{footer('index.html', s, f'Diga-me que procura {s["name"].lower()}. Confirmo consigo o dia, a hora e o valor antes de reservar.')}'''
  return head(f'{s["name"]} · Aline Rodrigues, esteticista', f'{s["name"]} com a Aline Rodrigues. {s["lead"]}', ()) + body

(R / 'index.html').write_text(index())
for k in CATS: (R / CATS[k]['file']).write_text(cat_page(k))
for s in SERV: (R / f'{s["id"]}.html').write_text(svc_page(s))
print('ok', 1 + len(CATS) + len(SERV), 'páginas')
