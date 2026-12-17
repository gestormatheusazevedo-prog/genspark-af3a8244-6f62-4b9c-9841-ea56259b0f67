"""Gera o site v4 da Aline Rodrigues: uma página que vende, com a voz da marca.

Percurso: perceber (hero) → confiar (como marcar, sem compromisso) → escolher (descobrir o cuidado,
menu dos 8 cuidados) → conhecer a Aline (o traço dela) → tirar dúvidas → marcar.
Cada passo termina numa mensagem de WhatsApp já escrita.
"""
import json, pathlib, html, urllib.parse

R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((R / 'tools/data.json').read_text())
LOGO = json.loads((R / 'tools/logo.json').read_text())
WA = '351911503985'          # confirmar com a Aline
IG = 'https://www.instagram.com/alinerodrigues.estetica/'
e = lambda s: html.escape(str(s), quote=True)
SERV = D['SERVICES']; BY = {s['id']: s for s in SERV}

def wa(t): return f'https://wa.me/{WA}?text=' + urllib.parse.quote(t)
def msg(s=None):
  if s: return f'Olá, Aline! Gostava de marcar {s["name"].lower()}. Pode dizer-me o valor, a duração, o local e os próximos horários?'
  return 'Olá, Aline! Gostava de marcar um cuidado. Pode dizer-me o valor, o local e os próximos horários?'

AREAS = [
  ('rosto', 'Rosto', 'ig-rosto', 'Publicação «Antes da máscara.»', ['limpeza', 'hidratacao-facial']),
  ('corpo', 'Corpo', 'ig-corpo', 'Publicação «Uma pausa para si.»', ['massagem', 'drenagem', 'esfoliacao', 'hidratacao-corporal']),
  ('olhar', 'Sobrancelhas', 'ig-olhar', 'Publicação «O arco é seu.»', ['design', 'coloracao']),
]
QUIZ_PHOTO = {'rosto': ('rosto', 'Creme aplicado na maçã do rosto'), 'corpo': ('corpo', 'Mãos a deslizar óleo pela perna'),
              'olhar': ('sobrancelhas', 'Olho e sobrancelha com um fio por cima')}
PHOTO = {'limpeza': 'creme', 'hidratacao-facial': 'brilho', 'drenagem': 'corpo', 'massagem': 'massagem',
         'esfoliacao': 'toalha', 'hidratacao-corporal': 'despedida', 'design': 'pincel', 'coloracao': 'espelho'}
SHORT = {'limpeza': 'Poros, pontos negros, pele baça', 'hidratacao-facial': 'Para a pele que repuxa',
         'drenagem': 'Pernas pesadas, toque leve', 'massagem': 'Ombros e pescoço tensos',
         'esfoliacao': 'Pele áspera ou sem brilho', 'hidratacao-corporal': 'Pele seca, uma pausa leve',
         'design': 'Mantém o seu arco natural', 'coloracao': 'Um tom que acompanha o seu'}
# o que a pessoa sente → o cuidado (tirado de «para quem é» de cada cuidado)
FEEL = {
  'rosto': [('Tenho poros visíveis ou pontos negros', 'limpeza'), ('Tenho a pele baça, cansada', 'limpeza'),
            ('A pele repuxa depois de a lavar', 'hidratacao-facial'), ('Sinto a pele castigada pelo frio, sol ou ar condicionado', 'hidratacao-facial')],
  'corpo': [('Tenho os ombros e o pescoço tensos', 'massagem'), ('Preciso de um momento em silêncio', 'massagem'),
            ('Sinto as pernas pesadas ao fim do dia', 'drenagem'), ('Sinto o corpo inchado', 'drenagem'),
            ('Tenho a pele áspera ou sem brilho', 'esfoliacao'), ('Tenho a pele do corpo seca', 'hidratacao-corporal')],
  'olhar': [('Quero manter o desenho natural', 'design'), ('As sobrancelhas perderam a forma', 'design'), ('Tenho um dia especial', 'design'),
            ('São claras ou têm falhas', 'coloracao'), ('Tenho pelos brancos nas sobrancelhas', 'coloracao'), ('Quero um olhar mais definido', 'coloracao')],
}

ARROW = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
CHAT = '<svg class="ic ic--chat" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c-4.4 0-7.5 3-7.5 6.8 0 1.6.6 3 1.6 4.1L3.5 17l3.9-1.3c.8.3 1.7.4 2.6.4 4.4 0 7.5-3 7.5-6.8S14.4 2.5 10 2.5Z"/></svg>'
def mono(cls='mono'):
  return (f'<svg class="{cls}" viewBox="238 205 114 84" aria-hidden="true"><path class="mono__ink" d="{LOGO["ink"]}"/>'
          f'<path class="mono__dot" d="{LOGO["dotA"]}"/><path class="mono__dot" d="{LOGO["dotM"]}"/></svg>')
def btn(s=None, label='Marcar pelo WhatsApp', cls='btn', ic=True):
  return f'<a class="{cls}" href="{e(wa(msg(s)))}" target="_blank" rel="noopener">{CHAT if ic else ""}<span>{e(label)}</span></a>'
def img(k, alt, cls='', lazy=True):
  return f'<img class="{cls}" src="assets/img/{k}.jpg" alt="{e(alt)}"{" loading=\"lazy\"" if lazy else ""}>'

# ---------- secções
def menu():
  out = ''
  for k, name, post, alt, ids in AREAS:
    rows = ''
    for sid in ids:
      s = BY[sid]
      steps = ''.join(f'<li><b>{e(t)}</b> {e(d)}</li>' for t, d in s['steps'])
      who = ''.join(f'<li>{e(w)}</li>' for w in s['who'])
      rows += f'''<details class="svc" id="{sid}">
        <summary><span class="svc__name">{e(s['name'])}</span><span class="svc__short">{e(SHORT[sid])}</span><i class="pm" aria-hidden="true"></i></summary>
        <div class="svc__body">
          <p class="svc__lead">{e(s['lead'])}</p>
          <div class="svc__cols">
            <div><h4>Para quem é</h4><ul class="dots-list">{who}</ul></div>
            <div><h4>Como decorre</h4><ol class="steps-list">{steps}</ol></div>
          </div>
          <p class="svc__after"><b>Depois:</b> {e(s['after'])}</p>
          {btn(s, 'Marcar ' + s['name'].lower(), 'btn btn--sm')}
        </div>
      </details>'''
    out += f'''<div class="area" data-in>
      <a class="area__post" href="{IG}" target="_blank" rel="noopener" aria-label="Ver no Instagram">{img(post, alt)}</a>
      <div class="area__list"><h3 class="area__name">{name} <small>{len(ids)} cuidados</small></h3>{rows}</div>
    </div>'''
  return out

def quiz():
  areas = ''.join(f'''<button type="button" class="q-area" data-area="{k}">
      <span class="q-area__img">{img(QUIZ_PHOTO[k][0], QUIZ_PHOTO[k][1])}</span><span class="q-area__t">{name}</span></button>'''
      for k, name, *_ in AREAS)
  feels = ''.join(f'<div class="q-feels" data-feels="{k}" hidden>' + ''.join(
      f'<button type="button" class="chip" data-svc="{sid}">{e(t)}</button>' for t, sid in FEEL[k]) + '</div>' for k in FEEL)
  data = {sid: dict(name=s['name'], lead=s['lead'], photo=PHOTO[sid], steps=[t for t, _ in s['steps']], who=s['who'][0], href=wa(msg(s)))
          for sid, s in BY.items()}
  return f'''<div class="quiz" data-quiz>
    <div class="q-step" data-q="1"><p class="q-n">1 de 2 · Onde quer cuidar?</p><div class="q-areas">{areas}</div></div>
    <div class="q-step" data-q="2" hidden><p class="q-n"><button type="button" class="q-back" data-back>← Voltar</button> 2 de 2 · O que sente?</p>{feels}</div>
    <div class="q-step q-res" data-q="3" hidden aria-live="polite">
      <div class="q-res__img"><img data-r="photo" alt=""></div>
      <div class="q-res__t">
        <p class="q-n"><button type="button" class="q-back" data-restart>← Recomeçar</button> O cuidado para si</p>
        <h3 class="q-res__name" data-r="name"></h3>
        <p data-r="lead"></p>
        <ol class="q-res__steps" data-r="steps"></ol>
        <a class="btn" data-r="href" target="_blank" rel="noopener">{CHAT}<span>Marcar este cuidado</span></a>
        <a class="ul" href="#" data-r="more">Ver como decorre</a>
      </div>
    </div>
    <script type="application/json" id="quiz-data">{json.dumps(data, ensure_ascii=False)}</script>
  </div>'''

FAQ = [
  ('Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.'),
  ('Pedir informação compromete-me a marcar?', 'Não. Só reservo depois de combinarmos o cuidado, o dia e a hora consigo.'),
  ('E se eu não souber o que escolher?', 'Escreva-me o que sente. Ajudo-a a comparar as opções e explico-lhe como decorre cada sessão.'),
  ('Onde é o atendimento?', 'Digo-lhe a morada e como chegar quando combinarmos o horário.'),
  ('As fotografias são de clientes?', 'Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.'),
]

def page():
  faq = ''.join(f'<details class="faq__it"><summary>{e(q)}<i class="pm" aria-hidden="true"></i></summary><p>{e(a)}</p></details>' for q, a in FAQ)
  return f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Aline Rodrigues · Estética &amp; Bem-estar · Rosto, corpo e sobrancelhas</title>
<meta name="description" content="Esteticista Aline Rodrigues: limpeza de pele, hidratação facial, massagem, drenagem e sobrancelhas. Antes de começar, conversamos sobre a sua pele. Marcação pelo WhatsApp.">
<meta property="og:title" content="Aline Rodrigues · A sua pele, a sua luz.">
<meta property="og:description" content="Cuidados de rosto, corpo e sobrancelhas, por marcação. Antes de começar, conversamos.">
<meta property="og:image" content="share.jpg">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#f4ece1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#top">Saltar para o conteúdo</a>
<header class="nav" data-nav>
  <a class="nav__logo" href="#top" aria-label="Aline Rodrigues, início">{mono()}<span>Aline Rodrigues<small>Estética &amp; Bem-estar</small></span></a>
  <nav class="nav__links" aria-label="Principal">
    <a href="#descobrir">Descobrir o meu cuidado</a><a href="#cuidados">Cuidados</a><a href="#aline">A Aline</a><a href="#perguntas">Perguntas</a>
  </nav>
  {btn(label='Marcar', cls='btn btn--sm nav__cta')}
</header>

<main id="top">
<section class="hero" aria-labelledby="hero-h">
  <div class="hero__text">
    <p class="eyebrow">Esteticista · Rosto, corpo e sobrancelhas</p>
    <h1 id="hero-h" class="h1">A sua pele, <em>a sua <span class="thread-word">luz.<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M3 18 C 40 6, 80 26, 120 14 S 180 8, 197 16"/></svg></span></em></h1>
    <p class="lede">Limpeza de pele, hidratação, massagem, drenagem e sobrancelhas. <strong>Antes de começar, conversamos</strong> sobre a sua pele e sobre o que quer manter.</p>
    <div class="hero__cta">
      {btn()}
      <a class="btn btn--ghost" href="#descobrir"><span>Descobrir o meu cuidado</span>{ARROW}</a>
    </div>
    <ul class="promise">
      <li>Pedir informação não a compromete</li>
      <li>Só reservo depois de combinarmos</li>
      <li>Valor e duração antes de marcar</li>
    </ul>
  </div>
  <div class="hero__visual">
    <figure class="hero__photo">{img('hero-facial', 'A Aline aplica uma máscara com pincel no rosto de uma cliente deitada', '', False)}</figure>
    <div class="chat" data-chat aria-label="Exemplo de conversa com a Aline">
      <p class="chat__label">Exemplo de conversa</p>
      <p class="bub bub--me">Olá, Aline! Sinto a pele a repuxar depois de a lavar.</p>
      <p class="bub bub--al"><span class="bub__who">Aline</span>Olá! Que produtos usa? Pelo que me diz, uma hidratação facial pode ser o ideal.</p>
      <p class="bub bub--me">Quanto custa?</p>
      <p class="bub bub--al"><span class="bub__who">Aline</span>Digo-lhe já o valor e a duração. Que dia lhe dá jeito?</p>
      <p class="typing" aria-hidden="true"><i></i><i></i><i></i></p>
    </div>
  </div>
</section>

<section class="how" aria-labelledby="how-h">
  <h2 id="how-h" class="sr">Como marcar</h2>
  <ol class="how__list">
    <li data-in><span class="how__n">1</span><div><h3>Escreva-me</h3><p>Diga o que sente ou o cuidado que procura.</p></div></li>
    <li data-in><span class="how__n">2</span><div><h3>Combinamos</h3><p>Valor, duração, dia e hora. Sem compromisso até lá.</p></div></li>
    <li data-in><span class="how__n">3</span><div><h3>O seu momento</h3><p>Conversamos antes, ajusto durante, explico o depois.</p></div></li>
  </ol>
</section>

<section class="sec sec--sand" id="descobrir" aria-labelledby="q-h">
  <div class="sec__head" data-in>
    <p class="eyebrow">Em 2 toques</p>
    <h2 id="q-h" class="h2">Qual é o cuidado <em>para si?</em></h2>
    <p>Responda como responderia à Aline. No fim, a mensagem já vai escrita.</p>
  </div>
  {quiz()}
</section>

<section class="sec" id="cuidados" aria-labelledby="c-h">
  <div class="sec__head" data-in>
    <p class="eyebrow">Os 8 cuidados</p>
    <h2 id="c-h" class="h2">Rosto, corpo <em>e olhar.</em></h2>
    <p>Abra cada cuidado para ver para quem é e como decorre a sessão.</p>
  </div>
  <div class="areas">{menu()}</div>
</section>

<section class="sec sec--dark trait" id="aline" aria-labelledby="a-h">
  <div class="trait__grid">
    <figure class="trait__photo" data-in>{img('aline', 'Retrato da Aline Rodrigues a sorrir, com a mão no cabelo')}</figure>
    <div class="trait__text" data-in>
      <p class="eyebrow">Quem a recebe</p>
      <h2 id="a-h" class="h2">Dois pontos. <em>Dois nomes.</em></h2>
      <p class="trait__story">{mono('mono mono--inline')} Um «i» de Aline, outro de Rodrigues. Os dois pontos do meu monograma somos eu e o meu marido.</p>
      <p class="trait__q">«O que gostaria de manter?» é a primeira pergunta que faço.</p>
      <ul class="traits">
        <li><b>Antes da máscara, conversamos.</b> Vejo a pele consigo antes de escolher o cuidado.</li>
        <li><b>A pressão é a sua.</b> Combinamos o toque e ajusto ao longo da sessão.</li>
        <li><b>O arco é seu.</b> Mantemos o desenho, tiramos apenas o excesso.</li>
      </ul>
      {btn(label='Falar com a Aline')}
    </div>
  </div>
</section>

<section class="sec practical" aria-labelledby="p-h">
  <div class="sec__head" data-in><h2 id="p-h" class="h2">Onde, quando <em>e quanto.</em></h2></div>
  <div class="practical__grid" data-in>
    <div class="card"><h3>Onde</h3><p class="todo">Zona / morada: a Aline confirma</p><p>A morada exata segue com a marcação.</p></div>
    <div class="card"><h3>Quando</h3><p class="todo">Dias e horário: a Aline confirma</p><p>Atendimento só por marcação.</p></div>
    <div class="card"><h3>Valores</h3><p class="todo">Preços «desde»: a Aline confirma</p><p>O valor exato é dito antes de reservar.</p></div>
  </div>
</section>

<section class="sec sec--sand" id="perguntas" aria-labelledby="f-h">
  <div class="faq">
    <div class="sec__head" data-in><h2 id="f-h" class="h2">Antes <em>de marcar.</em></h2><p>Outra dúvida? <a class="ul" href="{e(wa('Olá, Aline! Tenho uma pergunta antes de marcar: '))}" target="_blank" rel="noopener">Pergunte por mensagem</a>.</p></div>
    <div class="faq__list" data-in>{faq}</div>
  </div>
</section>

<section class="close sec--dark" aria-labelledby="close-h">
  {mono('mono mono--close')}
  <h2 id="close-h" class="h2 h2--xl">Que dia lhe <em>dá jeito?</em></h2>
  <p>Envie-me uma mensagem. Digo-lhe o valor, o local e os horários.</p>
  {btn(cls='btn btn--lg')}
</section>
</main>

<footer class="foot">
  <a class="nav__logo" href="#top">{mono()}<span>Aline Rodrigues<small>A sua pele, a sua luz.</small></span></a>
  <p><a class="ul" href="{IG}" target="_blank" rel="noopener">Instagram</a> · <a class="ul" href="{e(wa(msg()))}" target="_blank" rel="noopener">WhatsApp</a></p>
  <p class="foot__legal">© 2026 Aline Rodrigues. As imagens são ilustrativas, criadas com IA para a campanha de lançamento, e não mostram resultados de clientes.</p>
</footer>
<div class="bar" data-bar>{btn()}</div>
<script src="assets/site.js"></script>
</body>
</html>
'''

(R / 'index.html').write_text(page())
print('ok')
