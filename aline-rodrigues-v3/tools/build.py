"""Gera o site v3 da Aline Rodrigues: «O fio e os dois pontos».

A identidade vem da campanha de lançamento: chocolate e linho, luz dourada, títulos em serifa
com a segunda linha em itálico, o monograma com os dois pontos (Aline e o marido) e o fio
da sobrancelha, que aqui atravessa a página e cose as secções.
"""
import json, pathlib, html, urllib.parse

R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((R / 'tools/data.json').read_text())
LOGO = json.loads((R / 'tools/logo.json').read_text())
WA = '351911503985'          # confirmar com a Aline
IG = 'https://www.instagram.com/alinerodrigues.estetica/'
e = lambda s: html.escape(str(s), quote=True)
SERV = D['SERVICES']

CATS = {
  'rosto': dict(name='Rosto', file='rosto.html', n='01', t1='Antes da', t2='máscara.', photo='hero-facial', alt_photo='creme',
                intro='Antes da máscara, conversamos. Como sente a pele depois de lavar o rosto? Se tem dúvidas entre uma limpeza de pele profunda e uma hidratação facial, escreva-me. Explico-lhe como funciona cada sessão.'),
  'corpo': dict(name='Corpo', file='corpo.html', n='02', t1='Uma pausa', t2='para si.', photo='massagem', alt_photo='toalha',
                intro='Na massagem relaxante, combinamos a pressão do toque e ajustamos ao longo da sessão. Em cada cuidado do corpo, o ritmo é o seu.'),
  'olhar': dict(name='Sobrancelhas', file='sobrancelhas.html', n='03', t1='O arco é', t2='seu.', photo='sobrancelhas-fio', alt_photo='espelho',
                intro='Gosta do arco natural das suas sobrancelhas? Podemos manter o desenho e tirar apenas o excesso. Se procura coloração, também combinamos o tom antes de começar.'),
}
PHOTOS = {'limpeza': 'creme', 'hidratacao-facial': 'brilho', 'drenagem': 'corpo', 'massagem': 'massagem',
          'esfoliacao': 'toalha', 'hidratacao-corporal': 'despedida', 'design': 'pincel', 'coloracao': 'espelho'}
ALT = {
  'hero-facial': 'A Aline aplica uma máscara com pincel no rosto de uma cliente deitada',
  'massagem': 'A Aline faz uma massagem no braço de uma cliente',
  'rosto': 'Creme aplicado na maçã do rosto de uma cliente de olhos fechados',
  'corpo': 'Mãos a deslizar óleo pela perna de uma cliente deitada numa toalha',
  'sobrancelhas': 'Grande plano de um olho com um fio a marcar a linha da sobrancelha',
  'sobrancelhas-fio': 'Olho e sobrancelha com um fio esticado por cima',
  'conversa': 'A Aline conversa com uma cliente em frente ao espelho',
  'toque': 'A Aline sorri durante uma sessão de cuidado do rosto',
  'despedida': 'A Aline verte leite de banho numa taça, ao lado de toalhas enroladas',
  'aline': 'Retrato da Aline Rodrigues a sorrir, com a mão no cabelo',
  'creme': 'Creme espalhado numa superfície de pedra, com um pincel de máscara',
  'brilho': 'Rosto a sorrir com pontos de creme ao lado do olho',
  'toalha': 'Toalha enrolada com o monograma e uma taça de óleo',
  'pincel': 'Mulher a pentear a sobrancelha com uma escova',
  'espelho': 'Espelho de mão com o monograma, uma escova de sobrancelhas e um fio',
  'ig-rosto': 'Publicação «Antes da máscara»', 'ig-corpo': 'Publicação «Uma pausa para si»', 'ig-olhar': 'Publicação «O arco é seu»',
  'story-pontos': 'Story «Dois pontos. Dois nomes.»', 'story-traco': 'Story «O meu traço? O delineado.»',
  'story-espelho': 'Story «E o seu traço?»', 'story-pele': 'Story «Como sente a sua pele?»',
}
SHORT = {'limpeza': 'Poros, pontos negros, pele baça', 'hidratacao-facial': 'Para a pele que repuxa',
         'drenagem': 'Toque leve, pernas pesadas', 'massagem': 'Ombros e pescoço tensos',
         'esfoliacao': 'Pele áspera ou sem brilho', 'hidratacao-corporal': 'Pele seca, uma pausa leve',
         'design': 'Mantém o seu arco natural', 'coloracao': 'Um tom que acompanha o seu'}
# o nome de cada cuidado em duas linhas: direita + itálico (o padrão da campanha)
SPLIT = {'limpeza': ('Limpeza de pele', 'profunda.'), 'hidratacao-facial': ('Hidratação', 'facial.'),
         'drenagem': ('Drenagem linfática', 'manual.'), 'massagem': ('Massagem', 'relaxante.'),
         'esfoliacao': ('Esfoliação', 'corporal.'), 'hidratacao-corporal': ('Hidratação', 'corporal.'),
         'design': ('Design de', 'sobrancelhas.'), 'coloracao': ('Coloração de', 'sobrancelhas.')}

def wa(text): return f'https://wa.me/{WA}?text=' + urllib.parse.quote(text)
def msg_for(s=None):
  if s: return f'Olá, Aline! Gostava de marcar {s["name"].lower()}. Pode dizer-me o valor, a duração, o local e os próximos horários?'
  return 'Olá, Aline! Gostava de marcar um cuidado. Pode dizer-me o valor, o local e os próximos horários?'

ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
def mono(cls='mono'):
  return (f'<svg class="{cls}" viewBox="238 205 114 84" aria-hidden="true"><path class="mono__ink" d="{LOGO["ink"]}"/>'
          f'<path class="mono__dot mono__dot--a" d="{LOGO["dotA"]}"/><path class="mono__dot mono__dot--m" d="{LOGO["dotM"]}"/></svg>')

def book(s=None, cls='btn btn--gold', label='Pedir horário'):
  return f'<a class="{cls}" href="{e(wa(msg_for(s)))}" target="_blank" rel="noopener"><span>{label}</span>{ARROW}</a>'
def img(k, cls='', lazy=True, extra=''):
  return f'<img class="{cls}" src="assets/img/{k}.jpg" alt="{e(ALT[k])}"{" loading=\"lazy\"" if lazy else ""}{extra}>'
def title(a, b, tag='h2', cls='', id=''):
  i = f' id="{id}"' if id else ''
  return f'<{tag} class="ttl {cls}"{i} data-split><span class="ln"><span>{e(a)}</span></span> <span class="ln"><em>{e(b)}</em></span></{tag}>'

def head(t, desc):
  return f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(t)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(t)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="share.jpg">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#2b1810">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
'''

def nav(h=''):
  menu = ''.join(
    f'<div class="menu__col"><a class="menu__cat" href="{c["file"]}"><small>{c["n"]}</small>{c["name"]}</a>'
    + ''.join(f'<a href="{s["id"]}.html">{e(s["name"])}<span>{e(SHORT[s["id"]])}</span></a>' for s in SERV if s['cat'] == k)
    + '</div>' for k, c in CATS.items())
  return f'''<a class="skip" href="#top">Saltar para o conteúdo</a>
<header class="nav" data-nav>
  <a class="nav__logo" href="{h or '#top'}" aria-label="Aline Rodrigues, início">{mono()}<span>Aline Rodrigues</span></a>
  <nav class="nav__links" aria-label="Principal">
    <button class="nav__link" type="button" aria-expanded="false" data-menu-btn>Cuidados</button>
    <a class="nav__link" href="{h}#visita">A primeira visita</a>
    <a class="nav__link" href="{h}#aline">A Aline</a>
    <a class="nav__link" href="{h}#perguntas">Perguntas</a>
  </nav>
  {book(cls='btn btn--line nav__cta')}
  <button class="nav__burger" type="button" aria-label="Menu" aria-expanded="false" data-burger><i></i><i></i></button>
  <div class="menu" data-menu><div class="menu__in">{menu}
    <div class="menu__col menu__more"><a href="{h}#visita">A primeira visita</a><a href="{h}#aline">A Aline</a><a href="{h}#perguntas">Perguntas</a>{book()}</div>
  </div></div>
</header>
'''

def close(s=None, a='Que dia lhe', b='dá jeito?', line='Envie-me uma mensagem. Digo-lhe o valor, o local e os horários, e só reservo depois de combinarmos.', h=''):
  return f'''<footer class="close dark" id="contacto" aria-labelledby="close-h">
  <div class="close__in">
    <span class="thread-pt" data-thread="50,0"></span>
    {mono('mono mono--close')}
    {title(a, b, 'h2', 'ttl--xl', 'close-h')}
    <p class="close__line" data-rise>{e(line)}</p>
    <div data-rise>{book(s, 'btn btn--gold btn--xl')}</div>
  </div>
  <div class="foot">
    <div class="foot__brand"><a class="nav__logo" href="{h or '#top'}">{mono()}<span>Aline Rodrigues</span></a><p>Estética &amp; Bem-estar.<br>A sua pele, a sua luz.</p></div>
    <div class="foot__col"><h3>Cuidados</h3><a href="rosto.html">Rosto</a><a href="corpo.html">Corpo</a><a href="sobrancelhas.html">Sobrancelhas</a></div>
    <div class="foot__col"><h3>Conversar</h3><a href="{e(wa('Olá, Aline! Tenho uma pergunta antes de marcar: '))}" target="_blank" rel="noopener">WhatsApp</a><a href="{IG}" target="_blank" rel="noopener">Instagram</a></div>
    <p class="foot__legal">© 2026 Aline Rodrigues · Atendimento por marcação · As imagens são ilustrativas, criadas com IA para a campanha de lançamento, e não mostram resultados de clientes.</p>
  </div>
</footer>
<a class="fab" href="{e(wa(msg_for(s)))}" target="_blank" rel="noopener" aria-label="Pedir horário pelo WhatsApp">Pedir horário</a>
<script src="assets/vendor/gsap.min.js"></script>
<script src="assets/vendor/ScrollTrigger.min.js"></script>
<script src="assets/vendor/lenis.min.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
'''

def faq_block(items, sid='perguntas'):
  its = ''.join(f'<details class="faq__it"><summary><span>{e(q)}</span><i aria-hidden="true"></i></summary><div><p>{e(a)}</p></div></details>' for q, a in items)
  return f'''<section class="sec faq" id="{sid}" aria-labelledby="{sid}-h">
  <div class="faq__head">
    {title('Antes de', 'marcar.', 'h2', '', sid + '-h')}
    <p data-rise>Não encontra a sua dúvida? <a class="ul" href="{e(wa('Olá, Aline! Tenho uma pergunta antes de marcar: '))}" target="_blank" rel="noopener">Pergunte-me por mensagem</a>.</p>
  </div>
  <div class="faq__list" data-rise>{its}</div>
  <span class="thread-pt" data-thread="48,12"></span><span class="thread-pt" data-thread="48,92"></span>
</section>
'''

PRICE = ('Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.')
HOLD = ('O meu horário fica logo reservado?', 'Só depois de combinarmos. Confirmo consigo o dia, a hora e o cuidado antes de reservar.')
WHERE = ('Onde é o atendimento?', 'Digo-lhe a morada e como chegar quando combinarmos o horário.')
AI = ('As fotografias são de clientes?', 'Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.')
CHOOSE = ('E se eu não souber o que escolher?', 'Pode pedir uma conversa sem escolher um cuidado. Diga-me o que sente e ajudo-a a comparar as opções.')

CHIPS = [('Seca', 'Sinto a pele seca'), ('A repuxar', 'Sinto a pele a repuxar depois de a lavar'), ('Oleosa', 'Sinto a pele oleosa'),
         ('Sensível', 'Tenho a pele sensível'), ('Baça', 'Sinto a pele baça, sem brilho'), ('Não sei dizer', 'Não sei bem descrever a minha pele')]

# ---------------------------------------------------------------- index
def index():
  chapters = ''
  for i, (k, c) in enumerate(CATS.items()):
    lst = ''.join(f'<li><a href="{s["id"]}.html"><span class="ch__name">{e(s["name"])}</span><span class="ch__short">{e(SHORT[s["id"]])}</span>{ARROW}</a></li>'
                  for s in SERV if s['cat'] == k)
    tone = 'dark' if i % 2 == 0 else 'linen'
    chapters += f'''<article class="ch {tone}" style="--i:{i}" aria-labelledby="ch-{k}">
      <div class="ch__photo" data-reveal>{img(c['photo'])}</div>
      <div class="ch__text">
        <p class="kick"><span class="kick__n">{c['n']}</span>{c['name']}</p>
        {title(c['t1'], c['t2'], 'h3', 'ttl--l', 'ch-' + k)}
        <p class="ch__intro">{e(c['intro'])}</p>
        <ul class="ch__list">{lst}</ul>
        <a class="ul" href="{c['file']}">Ver os cuidados de {c['name'].lower()}</a>
      </div>
    </article>'''
  chips = ''.join(f'<button type="button" class="chip" data-msg="{e(m)}" aria-pressed="false">{e(w)}</button>' for w, m in CHIPS)
  steps = [('Conversar sobre a pele', 'Conte-me o que a traz e o que gostaria de manter. Mostro-lhe as opções.', 'conversa'),
           ('Combinar o toque', 'Acertamos a pressão no início e ajusto ao longo da sessão.', 'toque'),
           ('Levar o cuidado para casa', 'No fim, digo-lhe como cuidar da pele em casa, sem lhe vender nada.', 'despedida')]
  st = ''.join(f'''<li class="step" data-rise>
        <span class="step__dot" data-thread-dot></span>
        <div class="step__img">{img(p)}</div>
        <p class="step__n">0{i+1}</p><h3>{e(t)}</h3><p>{e(d)}</p></li>''' for i, (t, d, p) in enumerate(steps))
  feed = ''.join(f'<a class="post" href="{IG}" target="_blank" rel="noopener">{img(k)}</a>'
                 for k in ('ig-rosto', 'story-pontos', 'ig-corpo', 'story-traco', 'ig-olhar', 'story-espelho', 'story-pele'))
  return head('Aline Rodrigues · Estética & Bem-estar', 'A sua pele, a sua luz. Cuidados de rosto, corpo e sobrancelhas, por marcação, com a esteticista Aline Rodrigues.') + nav() + f'''<main id="top">
<svg class="thread" aria-hidden="true" data-thread-svg><path/><circle r="4"/></svg>

<section class="hero dark" aria-labelledby="hero-h">
  <div class="hero__text">
    <p class="kick" data-hero>Aline Rodrigues · Estética &amp; Bem-estar</p>
    <h1 class="ttl ttl--hero" id="hero-h" data-split><span class="ln"><span>A sua pele,</span></span> <span class="ln"><em>a sua luz.</em></span></h1>
    <p class="hero__lede" data-hero>Cuidados de rosto, corpo e sobrancelhas, por marcação. Antes de começar, conversamos sobre a sua pele.</p>
    <div class="hero__cta" data-hero>{book()}<a class="ul ul--light" href="#pele">Conte-me como está a sua pele</a></div>
  </div>
  <figure class="hero__photo">
    {img('hero-facial', 'hero__img', False, ' fetchpriority="high"')}
    <span class="thread-pt" data-thread="30,40"></span>
  </figure>
  <span class="hero__scroll" aria-hidden="true">Deslize</span>
</section>

<section class="sec dots linen" id="aline-pontos" aria-labelledby="dots-h">
  <span class="thread-pt" data-thread="56,4"></span>
  <div class="dots__mark" data-dots>{mono('mono mono--big')}</div>
  <div class="dots__text">
    {title('Dois pontos.', 'Dois nomes.', 'h2', '', 'dots-h')}
    <p data-rise>Um «i» de Aline, outro de Rodrigues. Os dois pontos somos eu e o meu marido.</p>
    <p class="muted" data-rise>Foi assim que nasceu o monograma, e é assim que trabalho: com tempo, perto de quem chega.</p>
  </div>
  <span class="thread-pt" data-thread="56,97"></span>
</section>

<section class="chapters" id="cuidados" aria-label="Cuidados">
  {chapters}
</section>

<section class="sec skin dark" id="pele" aria-labelledby="pele-h">
  <span class="thread-pt" data-thread="88,4"></span>
  <div class="skin__photo" data-reveal>{img('despedida')}</div>
  <div class="skin__box">
    {title('Como sente a', 'sua pele?', 'h2', 'ttl--l', 'pele-h')}
    <p class="skin__hint" data-rise>Responda com uma palavra. Eu respondo-lhe com o cuidado certo.</p>
    <div class="chips" data-rise role="group" aria-label="Como sente a sua pele">{chips}</div>
    <div class="bubble" data-bubble aria-live="polite">
      <p class="bubble__to">Para a Aline · WhatsApp</p>
      <p class="bubble__msg" data-bubble-msg>Escolha uma palavra acima…</p>
      <a class="btn btn--gold" data-bubble-send href="{e(wa('Olá, Aline! Gostava de conversar sobre a minha pele.'))}" target="_blank" rel="noopener"><span>Enviar à Aline</span>{ARROW}</a>
    </div>
  </div>
</section>

<section class="sec visit linen" id="visita" aria-labelledby="visita-h">
  <div class="visit__head">
    <p class="kick">A primeira visita</p>
    {title('Três momentos,', 'sem pressa.', 'h2', '', 'visita-h')}
  </div>
  <ol class="steps">{st}</ol>
  <span class="thread-pt" data-thread="50,100"></span>
</section>

<section class="sec about dark" id="aline" aria-labelledby="aline-h">
  <figure class="about__photo" data-reveal>{img('aline')}</figure>
  <div class="about__text">
    <p class="kick">Quem a recebe</p>
    {title('Aline', 'Rodrigues.', 'h2', 'ttl--l', 'aline-h')}
    <blockquote data-rise><p>«O que gostaria de manter?» é a primeira pergunta que faço. Gosto de começar pelo que já é seu.</p></blockquote>
    <p data-rise>Antes de tocar nas suas sobrancelhas, pergunto o que quer manter. Antes da máscara, pergunto como sente a pele. É o meu traço.</p>
  </div>
  <span class="thread-pt" data-thread="53,6"></span><span class="thread-pt" data-thread="53,96"></span>
</section>

<section class="sec feed linen" id="instagram" aria-labelledby="ig-h">
  <div class="feed__head">
    {title('Também no', 'Instagram.', 'h2', '', 'ig-h')}
    <a class="ul" href="{IG}" target="_blank" rel="noopener">@alinerodrigues.estetica</a>
  </div>
  <div class="feed__row" data-drag>{feed}</div>
</section>

''' + faq_block([PRICE, CHOOSE, HOLD, WHERE, AI]) + '</main>\n' + close()

# ---------------------------------------------------------------- área
def cat_page(k):
  c = CATS[k]
  items = [s for s in SERV if s['cat'] == k]
  cards = ''.join(f'''<a class="svc" href="{s['id']}.html" data-rise>
      <div class="svc__img">{img(PHOTOS[s['id']])}</div>
      <div class="svc__t"><h2 class="ttl ttl--s"><span>{e(SPLIT[s['id']][0])}</span> <em>{e(SPLIT[s['id']][1])}</em></h2>
      <p>{e(s['lead'])}</p><span class="ul">Como decorre {ARROW}</span></div></a>''' for s in items)
  return head(f'{c["name"]} · Aline Rodrigues', c['intro']) + nav('index.html') + f'''<main id="top">
<svg class="thread" aria-hidden="true" data-thread-svg><path/><circle r="4"/></svg>
<section class="hero hero--page dark" aria-labelledby="hero-h">
  <div class="hero__text">
    <p class="kick" data-hero><a href="index.html#cuidados">Cuidados</a> · <span class="kick__n">{c['n']}</span>{c['name']}</p>
    <h1 class="ttl ttl--hero" id="hero-h" data-split><span class="ln"><span>{e(c['t1'])}</span></span> <span class="ln"><em>{e(c['t2'])}</em></span></h1>
    <p class="hero__lede" data-hero>{e(c['intro'])}</p>
    <div class="hero__cta" data-hero>{book()}</div>
  </div>
  <figure class="hero__photo">{img(c['photo'], 'hero__img', False)}<span class="thread-pt" data-thread="30,50"></span></figure>
</section>
<section class="sec svcs linen" aria-label="Os cuidados de {c['name'].lower()}">
  <span class="thread-pt" data-thread="50,0"></span>
  {cards}
  <span class="thread-pt" data-thread="50,100"></span>
</section>
''' + faq_block([PRICE, CHOOSE, HOLD]) + '</main>\n' + close(h='index.html')

# ---------------------------------------------------------------- cuidado
def svc_page(s):
  c = CATS[s['cat']]
  a, b = SPLIT[s['id']]
  who = ''.join(f'<li data-rise>{e(w)}</li>' for w in s['who'])
  steps = ''.join(f'<li class="row" data-rise><span class="row__dot" data-thread-dot></span><p class="step__n">0{i+1}</p><h3>{e(t)}</h3><p>{e(d)}</p></li>'
                  for i, (t, d) in enumerate(s['steps']))
  others = ''.join(f'<a href="{o["id"]}.html">{e(o["name"])}{ARROW}</a>' for o in SERV if o['cat'] == s['cat'] and o['id'] != s['id'])
  return head(f'{s["name"]} · Aline Rodrigues', s['lead']) + nav('index.html') + f'''<main id="top">
<svg class="thread" aria-hidden="true" data-thread-svg><path/><circle r="4"/></svg>
<section class="hero hero--page dark" aria-labelledby="hero-h">
  <div class="hero__text">
    <p class="kick" data-hero><a href="{c['file']}">{c['name']}</a> · {e(SHORT[s['id']])}</p>
    <h1 class="ttl ttl--hero ttl--svc" id="hero-h" data-split><span class="ln"><span>{e(a)}</span></span> <span class="ln"><em>{e(b)}</em></span></h1>
    <p class="hero__lede" data-hero>{e(s['lead'])}</p>
    <div class="hero__cta" data-hero>{book(s)}<a class="ul ul--light" href="#como">Como decorre</a></div>
  </div>
  <figure class="hero__photo">{img(PHOTOS[s['id']], 'hero__img', False)}<span class="thread-pt" data-thread="30,50"></span></figure>
</section>
<section class="sec who linen" aria-labelledby="who-h">
  <span class="thread-pt" data-thread="47,0"></span>
  {title('Para quem', 'é.', 'h2', '', 'who-h')}
  <ul class="who__list">{who}</ul>
</section>
<section class="sec how dark" id="como" aria-labelledby="como-h">
  {title('Como decorre', 'a sessão.', 'h2', '', 'como-h')}
  <ol class="rows">{steps}</ol>
  <div class="after" data-rise><p class="kick">E depois da sessão?</p><p>{e(s['after'])}</p></div>
  <span class="thread-pt" data-thread="92,100"></span>
</section>
''' + faq_block([tuple(s['faq']), PRICE, HOLD]) + f'''<section class="sec more linen" aria-label="Outros cuidados">
  <p class="kick">Também em {c['name'].lower()}</p><div class="more__list">{others}<a href="{c['file']}">Todos os cuidados de {c['name'].lower()}{ARROW}</a></div>
</section>
</main>
''' + close(s, 'Marcamos', 'a sua sessão?', 'Diga-me que dias lhe dão jeito. Confirmo consigo a hora e o valor antes de reservar.', 'index.html')

(R / 'index.html').write_text(index())
for k, c in CATS.items(): (R / c['file']).write_text(cat_page(k))
for s in SERV: (R / f'{s["id"]}.html').write_text(svc_page(s))
print('ok', 1 + len(CATS) + len(SERV), 'páginas')
