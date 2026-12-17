"""Conteúdo partilhado pelas 5 propostas: só factos que a Aline deu (Textos.txt e campanha)."""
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
ASK = wa('Olá, Aline! Tenho uma pergunta antes de marcar: ')

AREAS = [  # chave, nome, título da campanha (direita, itálico), foto limpa, post do feed, cuidados
  ('rosto', 'Rosto', ('Antes da', 'máscara.'), 'rosto', 'ig-rosto', ['limpeza', 'hidratacao-facial'],
   'Antes da máscara, conversamos. Como sente a pele depois de lavar o rosto?'),
  ('corpo', 'Corpo', ('Uma pausa', 'para si.'), 'massagem', 'ig-corpo', ['massagem', 'drenagem', 'esfoliacao', 'hidratacao-corporal'],
   'Combinamos a pressão do toque e ajustamos ao longo da sessão.'),
  ('olhar', 'Sobrancelhas', ('O arco é', 'seu.'), 'sobrancelhas-fio', 'ig-olhar', ['design', 'coloracao'],
   'Podemos manter o desenho e tirar apenas o excesso. Se procura coloração, combinamos o tom antes.'),
]
PHOTO = {'limpeza': 'creme', 'hidratacao-facial': 'brilho', 'drenagem': 'corpo', 'massagem': 'massagem',
         'esfoliacao': 'toalha', 'hidratacao-corporal': 'despedida', 'design': 'pincel', 'coloracao': 'espelho'}
SHORT = {'limpeza': 'Poros, pontos negros, pele baça', 'hidratacao-facial': 'Para a pele que repuxa',
         'drenagem': 'Pernas pesadas, toque leve', 'massagem': 'Ombros e pescoço tensos',
         'esfoliacao': 'Pele áspera ou sem brilho', 'hidratacao-corporal': 'Pele seca, uma pausa leve',
         'design': 'Mantém o seu arco natural', 'coloracao': 'Um tom que acompanha o seu'}
ALT = {
  'hero-facial': 'A Aline aplica uma máscara com pincel no rosto de uma cliente deitada',
  'massagem': 'A Aline faz uma massagem no braço de uma cliente', 'rosto': 'Creme aplicado na maçã do rosto',
  'corpo': 'Mãos a deslizar óleo pela perna de uma cliente', 'sobrancelhas': 'Grande plano de um olho e da sobrancelha',
  'sobrancelhas-fio': 'Olho e sobrancelha com um fio esticado por cima', 'conversa': 'A Aline conversa com uma cliente',
  'toque': 'A Aline sorri durante uma sessão', 'despedida': 'A Aline verte leite de banho numa taça',
  'aline': 'Retrato da Aline Rodrigues a sorrir', 'creme': 'Creme espalhado com um pincel de máscara',
  'brilho': 'Rosto a sorrir com pontos de creme', 'toalha': 'Toalha enrolada com o monograma e uma taça de óleo',
  'pincel': 'Mulher a pentear a sobrancelha', 'espelho': 'Espelho de mão com o monograma e um fio',
  'ig-rosto': 'Post «Antes da máscara.»', 'ig-corpo': 'Post «Uma pausa para si.»', 'ig-olhar': 'Post «O arco é seu.»',
  'story-pontos': 'Story «Dois pontos. Dois nomes.»', 'story-traco': 'Story «O meu traço?»',
  'story-espelho': 'Story «E o seu traço?»', 'story-pele': 'Story «Como sente a sua pele?»',
}
PROMISES = [('Antes da máscara, conversamos.', 'Vejo a pele consigo antes de escolher o cuidado.'),
            ('A pressão é a sua.', 'Combinamos o toque e ajusto ao longo da sessão.'),
            ('O arco é seu.', 'Mantemos o desenho, tiramos apenas o excesso.')]
HOW = [('Escreva-me', 'Diga o que sente ou o cuidado que procura.'),
       ('Combinamos', 'Valor, duração, dia e hora. Sem compromisso até lá.'),
       ('O seu momento', 'Conversamos antes, ajusto durante, explico o depois.')]
DOTS = 'Um «i» de Aline, outro de Rodrigues. Os dois pontos do meu monograma somos eu e o meu marido.'
FAQ = [('Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.'),
       ('Pedir informação compromete-me a marcar?', 'Não. Só reservo depois de combinarmos o cuidado, o dia e a hora consigo.'),
       ('E se eu não souber o que escolher?', 'Escreva-me o que sente. Ajudo-a a comparar as opções.'),
       ('As fotografias são de clientes?', 'Não. São imagens ilustrativas da campanha de lançamento, criadas com IA.')]
PENDING = [('Onde', 'Zona / morada'), ('Quando', 'Dias e horário'), ('Valores', 'Preços «desde»')]
LEGAL = 'As imagens são ilustrativas, criadas com IA para a campanha de lançamento, e não mostram resultados de clientes.'

def mono(cls='mono'):
  return (f'<svg class="{cls}" viewBox="238 205 114 84" aria-hidden="true"><path class="mono__ink" d="{LOGO["ink"]}"/>'
          f'<path class="mono__dot" d="{LOGO["dotA"]}"/><path class="mono__dot" d="{LOGO["dotM"]}"/></svg>')
def img(k, cls='', lazy=True):
  return f'<img class="{cls}" src="assets/img/{k}.jpg" alt="{e(ALT[k])}"{" loading=\"lazy\"" if lazy else ""}>'
CHAT = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c-4.4 0-7.5 3-7.5 6.8 0 1.6.6 3 1.6 4.1L3.5 17l3.9-1.3c.8.3 1.7.4 2.6.4 4.4 0 7.5-3 7.5-6.8S14.4 2.5 10 2.5Z"/></svg>'
ARROW = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'

def page(title, fonts, css, body, js=''):
  return f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="Esteticista Aline Rodrigues: rosto, corpo e sobrancelhas, por marcação. Antes de começar, conversamos sobre a sua pele.">
<meta property="og:image" content="share.jpg">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{{box-sizing:border-box}}html{{scroll-behavior:smooth;-webkit-text-size-adjust:100%}}
body{{margin:0;overflow-x:clip;-webkit-font-smoothing:antialiased}}img{{display:block;max-width:100%}}
a{{color:inherit;text-decoration:none}}button{{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}}
[hidden]{{display:none!important}}.ic{{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}}
.mono{{height:auto;flex:none}}.mono__ink{{fill:currentColor}}
:focus-visible{{outline:2px solid currentColor;outline-offset:3px}}
.js [data-in]{{opacity:0;transform:translateY(20px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1)}}
.js [data-in].in{{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition-duration:.01ms!important}}.js [data-in]{{opacity:1;transform:none}}}}
{css}
</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
{body}
{'' if 'propostas de site' in title else '<a href="index.html" style="position:fixed;left:12px;top:50%;z-index:99;background:#2b1810;color:#f6efe5;font:600 12px/1 system-ui,sans-serif;padding:10px 12px;border-radius:99px;box-shadow:0 6px 20px rgba(0,0,0,.25);writing-mode:vertical-rl;transform:rotate(180deg) translateY(50%)">← Propostas</a>'}
<script>
(()=>{{const io=new IntersectionObserver(es=>es.forEach(x=>{{if(x.isIntersecting){{x.target.classList.add('in');io.unobserve(x.target)}}}}),{{rootMargin:'0px 0px -8% 0px'}});
document.querySelectorAll('[data-in]').forEach(el=>io.observe(el));}})();
{js}
</script>
</body>
</html>
'''
