"""Site v5 da Aline Rodrigues: «Os pontos da Aline».

Pontos: os dois do monograma, as missangas dos brincos que usa em todas as fotografias,
os pontos de uma conversa. O logótipo desenha-se, cai em padrão gravado, abre-se num ponto que revela o cuidado.
A conversa ao vivo mostra o cuidado passo a passo e acaba na marcação.
"""
import json, pathlib, html, urllib.parse

R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((R / 'tools/data.json').read_text())
L = json.loads((R / 'tools/logo.json').read_text())
WA = '351911503985'          # confirmar com a Aline
IG = 'https://www.instagram.com/alinerodriguesestetica.pt/'
e = lambda s: html.escape(str(s), quote=True)
SERV = D['SERVICES']; BY = {s['id']: s for s in SERV}
def wa(t): return f'https://wa.me/{WA}?text=' + urllib.parse.quote(t)
BOOK = wa('Olá, Aline! Gostaria de marcar um cuidado. Pode informar o valor, o local e os próximos horários?')

PHOTO = {'limpeza': 'creme', 'hidratacao-facial': 'brilho', 'drenagem': 'corpo', 'massagem': 'massagem',
         'esfoliacao': 'toalha', 'hidratacao-corporal': 'despedida', 'design': 'pincel', 'coloracao': 'espelho'}
SHORT = {'limpeza': 'Poros dilatados, pele opaca', 'hidratacao-facial': 'Para a pele que repuxa',
         'drenagem': 'Pernas pesadas, toque leve', 'massagem': 'Ombros e pescoço tensos',
         'esfoliacao': 'Pele áspera ou sem brilho', 'hidratacao-corporal': 'Pele seca, uma pausa leve',
         'design': 'Mantém o seu arco natural', 'coloracao': 'Um tom que acompanha o seu'}
AREAS = [
  ('rosto', 'Rosto', 'Antes da', 'máscara.', 'ig-rosto', ['limpeza', 'hidratacao-facial'], 'Como sente a pele depois de lavar?',
   [('Repuxa', 'hidratacao-facial', 'Sinto a pele repuxar depois de lavar'), ('Opaca, cansada', 'limpeza', 'Sinto a pele opaca e cansada'),
    ('Poros dilatados', 'limpeza', 'Tenho poros dilatados e obstruídos'), ('Castigada pelo frio ou sol', 'hidratacao-facial', 'Sinto a pele castigada pelo frio e pelo sol')]),
  ('corpo', 'Corpo', 'Uma pausa', 'só sua.', 'ig-corpo', ['massagem', 'drenagem', 'esfoliacao', 'hidratacao-corporal'], 'O que o seu corpo pede agora?',
   [('Soltar os ombros', 'massagem', 'Tenho os ombros e o pescoço tensos'), ('Pernas leves', 'drenagem', 'Sinto as pernas pesadas ao fim do dia'),
    ('Pele macia', 'esfoliacao', 'Tenho a pele do corpo áspera, sem brilho'), ('Pele hidratada', 'hidratacao-corporal', 'Tenho a pele do corpo seca')]),
  ('olhar', 'Sobrancelhas', 'O arco é', 'seu.', 'ig-olhar', ['design', 'coloracao'], 'Gosta do arco natural das suas sobrancelhas?',
   [('Sim, quero manter', 'design', 'Gosto do meu arco natural e quero mantê-lo'), ('Perderam a forma', 'design', 'As minhas sobrancelhas perderam a forma'),
    ('Quero mais cor', 'coloracao', 'As minhas sobrancelhas são claras ou têm falhas'), ('Tenho pelos brancos', 'coloracao', 'Tenho pelos brancos nas sobrancelhas')]),
]
CHAT = {
  'areas': [{'k': k, 'n': n, 'q': q, 'opts': [{'t': t, 's': s, 'm': m} for t, s, m in opts]} for k, n, a, b, post, ids, q, opts in AREAS],
  'svc': {sid: {'n': s['name'], 'lead': s['lead'], 'p': PHOTO[sid], 'steps': s['steps'], 'after': s['after']} for sid, s in BY.items()},
  'wa': WA,
}

def ROS(cx, cy):  # roseta do cartão de visita: o monograma quatro vezes, a rodar à volta de um centro
  return ''.join(f'<g transform="translate({cx} {cy}) rotate({r})"><use href="#mono" x="-19" y="-36" width="38" height="28"/></g>' for r in (0, 90, 180, 270))
def sym():  # o monograma como símbolo, para o padrão e para os desenhos
  return (f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
          f'<symbol id="mono" viewBox="238 205 114 84"><path d="{L["ink"]}"/><path style="fill:var(--dot,currentColor)" d="{L["dotA"]}"/><path style="fill:var(--dot,currentColor)" d="{L["dotM"]}"/></symbol>'
          f'<pattern id="pat" width="200" height="200" patternUnits="userSpaceOnUse"><g fill="#f8f3ec" fill-opacity=".13" style="--dot:rgba(248,243,236,.18)">' + ROS(50, 50) + ROS(150, 150) + '</g></pattern>'
          f'</defs></svg>')
def pattern(cls=''):
  return f'<svg class="pat {cls}" aria-hidden="true"><rect width="100%" height="100%" fill="url(#pat)"/></svg>'
def draw_mono(cls):  # traço desenhado pela «caneta» (máscara) + dois pontos que caem
  pens = ''.join(f'<path class="pen" pathLength="1" d="{L[k]}"/>' for k in ('penA', 'penB', 'penC'))
  mid = 'm' + cls.replace(' ', '')
  return (f'<svg class="dm {cls}" viewBox="236 200 118 92" aria-hidden="true"><defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="230" y="195" width="130" height="100">{pens}</mask></defs>'
          f'<path class="dm__ink" mask="url(#{mid})" d="{L["ink"]}"/>'
          f'<path class="dm__dot dm__dot--a" d="{L["dotA"]}"/><path class="dm__dot dm__dot--m" d="{L["dotM"]}"/></svg>')
def mono_use(cls=''):
  return f'<svg class="{cls}" viewBox="0 0 114 84" aria-hidden="true"><use href="#mono" width="114" height="84"/></svg>'
def beads(n=9):
  return '<span class="beads" aria-hidden="true">' + ''.join(f'<i style="--d:{i}"></i>' for i in range(n)) + '</span>'
WAI = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c-4.4 0-7.5 3-7.5 6.8 0 1.6.6 3 1.6 4.1L3.5 17l3.9-1.3c.8.3 1.7.4 2.6.4 4.4 0 7.5-3 7.5-6.8S14.4 2.5 10 2.5Z"/></svg>'

AREA_IMG = {'rosto': 'hero-facial', 'corpo': 'massagem', 'olhar': 'sobrancelhas'}
TAB = {'rosto': 'Facial', 'corpo': 'Corporal', 'olhar': 'Sobrancelhas'}
def area_imgs():
  return ''.join(f'<img src="assets/img/{AREA_IMG[k]}.jpg" alt="" loading="lazy" data-area-img="{k}"{" class=on" if i == 0 else ""}>' for i, (k, *_r) in enumerate(AREAS))
def tabs_html():
  return ''.join(f'<button type="button" role="tab" id="tab-{k}" aria-controls="list-{k}" aria-selected="{"true" if i == 0 else "false"}" data-tab="{k}" data-t="{e(a)} <em>{e(b)}</em>" data-k="{n}">{TAB[k]}</button>'
                 for i, (k, n, a, b, *_r) in enumerate(AREAS))
def lists_html():
  out = ''
  for i, (k, n, a, b, post, ids, q, opts) in enumerate(AREAS):
    rows = ''.join(f"""<li><button type="button" class="svc" data-book="{sid}" data-img="assets/img/{PHOTO[sid]}.jpg">
        <small>{j + 1:02d}</small><img src="assets/img/{PHOTO[sid]}.jpg" alt="" loading="lazy"><span><b>{e(BY[sid]['name'])}</b><span>{e(SHORT[sid])}</span></span><i aria-hidden="true">→</i></button></li>"""
                   for j, sid in enumerate(ids))
    out += f'<ol class="svcs" role="tabpanel" id="list-{k}" aria-labelledby="tab-{k}"{"" if i == 0 else " hidden"}>{rows}</ol>'
  return out

FAQ = [('Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Informo o valor e a duração por mensagem, antes de marcar.'),
       ('Pedir informação obriga a marcar?', 'Não. Só reservo depois de combinarmos juntas o cuidado, o dia e a hora.'),
       ('Onde é o atendimento?', 'Envio a morada e como chegar quando combinarmos o horário.'),
       ('As fotografias são de clientes?', 'Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.')]

def page():
  faq = ''.join(f'<details><summary>{e(q)}<i aria-hidden="true"></i></summary><p>{e(a)}</p></details>' for q, a in FAQ)
  hl = ''.join(f'<span class="ig__hl"><i>{mono_use()}</i>{h}</span>' for h in ('Aline', 'Rosto', 'Corpo', 'Olhar', 'Marcar'))
  grid = ''.join(f'<img src="assets/img/{k}.jpg" alt="" loading="lazy">' for k in ('ig-rosto', 'ig-corpo', 'ig-olhar', 'story-pontos', 'story-traco', 'story-pele'))
  return f"""<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Aline Rodrigues · Estética &amp; Bem-estar</title>
<meta name="description" content="A sua pele, a sua luz. Rosto, corpo e sobrancelhas com a esteticista Aline Rodrigues. Antes da máscara, conversamos. Horário marcado pelo WhatsApp.">
<meta property="og:title" content="Aline Rodrigues · A sua pele, a sua luz.">
<meta property="og:image" content="share.jpg">
<meta name="theme-color" content="#f8f3ec">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..500,50;1,9..144,300..500,50&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
{sym()}
<header class="nav" data-nav>
  <a class="nav__logo" href="#top" aria-label="Aline Rodrigues, início">{mono_use('nav__mono')}<span>Aline Rodrigues<small>Estética &amp; Bem-estar</small></span></a>
  <nav class="nav__links" aria-label="Principal"><a href="#cuidados">Cuidados</a><a href="#conversa">A conversa</a><a href="#aline">A Aline</a><a href="#perguntas">Perguntas</a></nav>
  <a class="btn btn--sm" href="{e(BOOK)}" target="_blank" rel="noopener" data-wa>Marcar horário</a>
</header>
<main id="top">

<section class="hero" aria-labelledby="hero-h">
  <div class="hero__mark" aria-hidden="true">{draw_mono('dm--hero')}</div>
  <figure class="hero__cut"><img src="assets/img/cut-massagem.webp" alt="A Aline, com os seus brincos de missangas, faz uma massagem no braço de uma cliente" fetchpriority="high"></figure>
  <p class="hero__bubble" data-h><span>Aline</span>Antes de começar, conte: onde sente mais tensão?</p>
  <div class="hero__text">
    <p class="kick" data-h>Estética · Rosto, corpo e sobrancelhas {beads(5)}</p>
    <h1 id="hero-h" class="t t--xl"><span class="ln"><span>A sua pele,</span></span> <span class="ln"><em>a sua luz.</em></span></h1>
    <p class="hero__lede" data-h>Atendimento com hora marcada e <mark>tempo para conversar.</mark> A Aline pergunta como sente a pele e o que quer manter, e <mark>só depois começa.</mark></p>
    <div class="hero__cta" data-h><a class="btn" href="{e(BOOK)}" target="_blank" rel="noopener" data-wa>Marcar o meu horário</a><a class="ul" href="#cuidados">Ver os cuidados</a></div>
  </div>
</section>

<section class="say" aria-label="Como trabalho">
  <p class="kick">Como trabalho {beads(5)}</p>
  <p class="say__t" data-read>Antes de cuidar da sua pele, <em>pergunto como a sente.</em> Combinamos o toque, explico cada passo e só depois começo. <em>Sem pressa, à sua medida.</em></p>
</section>

<section class="care" id="cuidados" aria-labelledby="care-h" data-area="rosto">
  <div class="care__head">
    <p class="kick">Os cuidados</p>
    <h2 id="care-h" class="t t--l" data-split><span class="ln"><span>Cada cuidado começa</span></span> <span class="ln"><em>numa conversa.</em></span></h2>
  </div>
  <div class="care__media" aria-hidden="true">{area_imgs()}
    <p class="care__cap"><small data-area-k>Rosto</small><span data-area-t>Antes da <em>máscara.</em></span></p>
  </div>
  <div class="care__list">
    <p class="kick">Escolha o que quer conhecer</p>
    <div class="tabs" role="tablist" aria-label="Tipo de cuidado">{tabs_html()}<span class="tabs__bar" aria-hidden="true"></span></div>
    {lists_html()}
    <a class="ul care__help" href="#conversa" data-go-chat>Aline, qual cuidado escolho? →</a>
  </div>
  <img class="care__peek" data-peek alt="" aria-hidden="true">
</section>

<section class="talk" id="conversa" aria-labelledby="talk-h">
  <div class="talk__mark" aria-hidden="true">{mono_use()}</div>
  <div class="phone" data-in>
    <div class="phone__top"><span class="phone__av">{mono_use()}</span><div><b>Aline Rodrigues</b><small data-status>esteticista</small></div><button type="button" class="phone__re" data-restart aria-label="Recomeçar a conversa">↺</button></div>
    <div class="phone__body" data-chat aria-live="polite"></div>
    <p class="phone__note">Simulação: a resposta real chega da Aline, por mensagem.</p>
  </div>
  <div class="talk__text">
    <p class="kick">A conversa {beads(5)}</p>
    <h2 id="talk-h" class="t t--l" data-split><span class="ln"><span>Antes da máscara,</span></span> <span class="ln"><em>conversamos.</em></span></h2>
    <p data-in>Experimente: responda como responderia à Aline. Ela mostra, passo a passo, como é o cuidado, e o seu pedido segue <mark>pronta para o WhatsApp.</mark></p>
    <ul class="ok" data-in><li>Sem compromisso até combinarem</li><li>Valor e duração antes de reservar</li><li>Quem responde é a própria Aline</li></ul>
  </div>
</section>

<section class="dots" id="aline" aria-labelledby="dots-h">
  <figure class="dots__photo" data-in><img src="assets/img/aline-sepia.jpg" alt="Retrato da Aline Rodrigues a sorrir" loading="lazy"></figure>
  <div class="dots__mark" data-dots aria-hidden="true">{draw_mono('dm--story')}</div>
  <div class="dots__text">
    <p class="kick">Quem sou eu</p>
    <h2 id="dots-h" class="t t--l" data-split><span class="ln"><span>Olá! Sou</span></span> <span class="ln"><em>a Aline.</em></span></h2>
    <p class="dots__story" data-in>Sou profissional de estética, formada pelo SENAC RJ, no Brasil. Ao longo da minha trajetória trabalhei com <mark>grandes marcas do universo da beleza</mark>, experiências que ampliaram o meu conhecimento e a minha paixão pelo cuidado e pela autoestima.</p>
    <p class="dots__p" data-in>Hoje, o meu propósito é proporcionar momentos de cuidado, bem-estar e valorização da beleza de cada pessoa, <mark>respeitando a individualidade e as necessidades de cada pele.</mark></p>
    <ul class="promise cred" data-in>
      <li><small>Formação</small><b>Estética pelo SENAC RJ</b>Rio de Janeiro, Brasil.</li>
      <li><small>Experiência</small><b>Maybelline New York e Quem Disse, Berenice?</b>Grandes marcas do universo da beleza.</li>
      <li><small>Sempre em formação</small><b>Formações contínuas</b>Para um atendimento cada vez mais qualificado e atualizado.</li>
    </ul>
    <blockquote class="dots__q" data-in><p>«Estou aqui para cuidar de cada pessoa, da sua pele e da sua autoestima, com dedicação, conhecimento e carinho.»</p><footer>Aline Rodrigues · <em>A sua pele, a sua luz.</em></footer></blockquote>
  </div>
</section>

<section class="band" aria-labelledby="band-h">
  {pattern()}
  <div class="band__in">
    <div><p class="kick kick--light">Um momento só seu</p><h2 id="band-h" class="t t--l" data-split><span class="ln"><span>Uma pausa</span></span> <span class="ln"><em>só sua.</em></span></h2></div>
    <div><p>Conte o que sente. Explico as opções, o valor e a duração, e <mark>só reservo depois de combinarmos.</mark></p>
    <a class="btn btn--light" href="{e(BOOK)}" target="_blank" rel="noopener" data-wa>Marcar o meu horário</a></div>
  </div>
  <img class="band__cut" src="assets/img/cut-facial.webp" alt="" loading="lazy">
</section>

<section class="social" aria-labelledby="ig-h">
  <div class="ig" data-in>
    <div class="ig__head"><span class="ig__av">{mono_use()}</span><div><b>alinerodriguesestetica.pt</b><small>Aline Rodrigues | Esteticista em Caldas da Rainha</small></div></div>
    <p class="ig__bio">A sua pele, a sua luz.<br>Rosto, corpo e sobrancelhas<br>📍 Caldas da Rainha<br>Cada cuidado começa numa conversa.<br>↓ Marque o seu horário</p>
    <div class="ig__hls">{hl}</div>
    <div class="ig__grid">{grid}</div>
  </div>
  <div class="social__text">
    <p class="kick">À sua disposição</p>
    <h2 id="ig-h" class="t t--m" data-split><span class="ln"><span>Siga o dia a dia</span></span> <span class="ln"><em>no Instagram.</em></span></h2>
    <p data-in>Novidades, cuidados e a conversa de cada semana.</p>
    <a class="ul" href="{IG}" target="_blank" rel="noopener">Seguir @alinerodriguesestetica.pt →</a>
    <h3 class="social__h3" data-in>Prefere escrever agora?</h3>
    <p data-in>Mande uma mensagem com a sua dúvida. Quem responde é <mark>a própria Aline.</mark></p>
    <a class="ul" href="{e(wa('Olá, Aline! Tenho uma pergunta: '))}" target="_blank" rel="noopener">Enviar mensagem no WhatsApp →</a>
  </div>
</section>

<section class="info" id="perguntas" aria-labelledby="info-h">
  <div class="info__prac" data-in><p class="kick">Informações</p><h2 id="info-h" class="t t--m" data-split><span class="ln"><span>Onde, quando</span></span> <span class="ln"><em>e quanto.</em></span></h2>
    <dl><dt>Onde</dt><dd>Caldas da Rainha.<br>A morada exata segue com a confirmação.</dd>
    <dt>Quando</dt><dd><span class="todo">Dias e horário: a Aline confirma</span>Só com hora marcada.</dd>
    <dt>Valores</dt><dd><span class="todo">Preços «desde»: a Aline confirma</span>O valor exato antes de reservar.</dd></dl></div>
  <div class="info__faq" data-in><p class="kick">Perguntas</p>{faq}</div>
</section>
</main>

<footer class="foot">
  {pattern()}
  <div class="foot__cta">
    {mono_use('foot__mono')}
    <h2 class="t t--xl" data-split><span class="ln"><span>Escolha o</span></span> <span class="ln"><em>seu dia.</em></span></h2>
    <a class="btn btn--light" href="{e(BOOK)}" target="_blank" rel="noopener" data-wa>Marcar o meu horário</a>
  </div>
  <div class="foot__cols">
    <div><b>Aline Rodrigues</b><p>Estética &amp; Bem-estar<br>A sua pele, a sua luz.</p></div>
    <div><b>Cuidados</b><a href="#cuidados">Rosto</a><a href="#cuidados">Corpo</a><a href="#cuidados">Sobrancelhas</a></div>
    <div><b>Fale comigo</b><a href="{e(BOOK)}" target="_blank" rel="noopener">WhatsApp</a><a href="{IG}" target="_blank" rel="noopener">Instagram</a></div>
  </div>
  <p class="foot__legal">© 2026 Aline Rodrigues · As imagens são ilustrativas, criadas com IA para a campanha de lançamento, e não mostram resultados de clientes.</p>
</footer>
<a class="fab" href="{e(BOOK)}" target="_blank" rel="noopener" data-wa data-fab>{WAI}Marcar horário</a>
<script type="application/json" id="chat-data">{json.dumps(CHAT, ensure_ascii=False)}</script>
<script src="assets/vendor/gsap.min.js"></script>
<script src="assets/vendor/ScrollTrigger.min.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
"""

def sized(h):  # largura e altura em todas as imagens: sem saltos de layout, animações no momento certo
  import re
  from PIL import Image
  def f(m):
    tag = m.group(0)
    if ' width=' in tag: return tag
    w, hh = Image.open(R / m.group(1)).size
    return tag[:-1] + f' width="{w}" height="{hh}" decoding="async">'
  return re.sub(r'<img[^>]*?src="(assets/img/[^"]+)"[^>]*>', f, h)
(R / 'index.html').write_text(sized(page()))
print('ok')
