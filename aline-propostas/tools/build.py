"""Gera as 5 propostas e a página de escolha."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import *
import p1_revista, p2_conversa, p3_stories, p4_carta, p5_moderna

P = [('1-revista', p1_revista, 'Revista', 'Editorial, como a capa de uma revista de beleza.',
      'Letra didone, índice dos cuidados com linhas pontilhadas, a Aline em formato de entrevista.', 'Transmite prestígio e cuidado ao detalhe.'),
     ('2-conversa', p2_conversa, 'Conversa', 'O site inteiro é uma conversa de WhatsApp com a Aline.',
      'Quem visita escolhe respostas e a Aline mostra os cuidados. No fundo há uma caixa de escrita real que abre o WhatsApp.', 'A mais diferente e a mais próxima da forma como ela trabalha.'),
     ('3-stories', p3_stories, 'Stories', 'Imersivo e escuro, no formato do Instagram.',
      'Abre com Stories em ecrã inteiro (barras de progresso, toque para avançar) e os cuidados em cartões verticais.', 'Ideal para quem chega do Instagram ou de anúncios.'),
     ('4-carta', p4_carta, 'Carta de cuidados', 'Clássica e simétrica, como a carta impressa de um spa.',
      'Monograma ao centro, três fotografias em arco e a carta dos 8 cuidados com espaço para o preço «desde».', 'A mais calma e a mais clara para escolher e comparar.'),
     ('5-moderna', p5_moderna, 'Moderna', 'Blocos arredondados, letra forte, próxima e jovem.',
      'Grelha bento no topo, descoberta do cuidado em 2 toques e cartões por área.', 'Fala com um público mais novo e é muito rápida de ler.')]

for slug, mod, *_ in P:
  (R / f'{slug}.html').write_text(mod.build())

cards = ''.join(f'''<a class="pc" href="{slug}.html">
  <div class="pc__shots"><img class="d" src="assets/thumbs/{slug}-d.jpg" alt="Proposta {i+1} em computador" loading="lazy"><img class="m" src="assets/thumbs/{slug}-m.jpg" alt="Proposta {i+1} em telemóvel" loading="lazy"></div>
  <div class="pc__t"><span class="pc__n">{i+1}</span><div><h2>{e(name)}</h2><p class="pc__l">{e(l1)}</p><p>{e(l2)}</p><p class="pc__w">{e(l3)}</p></div><span class="pc__go">Abrir →</span></div></a>'''
  for i, (slug, mod, name, l1, l2, l3) in enumerate(P))
CSS = '''
body{background:#f4ede3;color:#2b1810;font:400 16px/1.55 Figtree,system-ui,sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:48px clamp(16px,4vw,40px) 80px}
header{display:flex;align-items:center;gap:16px;margin-bottom:12px}header .mono{width:48px}.mono__dot{fill:#c99a5b}
h1{font:300 clamp(2.6rem,5vw,4.2rem)/1 Newsreader,serif;margin:16px 0 10px;letter-spacing:-.02em}h1 em{color:#93602d}
.intro{color:#6f5b4c;max-width:44em;font-size:18px;margin:0 0 40px}
.list{display:flex;flex-direction:column;gap:20px}
.pc{display:grid;grid-template-columns:1.5fr 1fr;gap:28px;background:#fffaf3;border-radius:26px;padding:18px;align-items:center;transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .3s}
.pc:hover{box-shadow:0 30px 60px -30px rgba(43,24,16,.45)}.pc:active{transform:scale(.99)}
.pc__shots{position:relative;border-radius:16px;overflow:hidden;background:#e9dccb;aspect-ratio:16/10}
.pc__shots .d{width:100%;height:100%;object-fit:cover;object-position:top}
.pc__shots .m{position:absolute;right:14px;bottom:-30px;width:22%;border-radius:14px;box-shadow:0 14px 30px rgba(43,24,16,.35);border:3px solid #2b1810}
.pc__t{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;align-content:center}
.pc__n{font:italic 400 44px/1 Newsreader,serif;color:#93602d}
.pc h2{font:400 34px/1.05 Newsreader,serif;margin:0 0 8px}.pc p{margin:0 0 8px;color:#6f5b4c}.pc .pc__l{color:#2b1810;font-weight:600}
.pc__w{font-style:italic;font-family:Newsreader,serif;font-size:18px;color:#93602d!important}
.pc__go{grid-column:2;font-weight:700;margin-top:8px}
.note{margin-top:36px;color:#6f5b4c;font-size:14px}
@media (max-width:820px){.pc{grid-template-columns:1fr}}
'''
body = f'''<div class="wrap"><header>{mono()}<b>Aline Rodrigues · propostas de site</b></header>
<h1>Cinco caminhos, <em>escolha um.</em></h1>
<p class="intro">Todas usam o mesmo conteúdo real da Aline, levam ao WhatsApp com a mensagem já escrita e funcionam bem no telemóvel. Muda o conceito, a composição e a letra. Abra cada uma e diga-me o número da que prefere. Também pode juntar partes de duas.</p>
<div class="list">{cards}</div>
<p class="note">Os blocos tracejados (zona, horário, preços «desde») aguardam os dados da Aline. {LEGAL}</p></div>'''
(R / 'index.html').write_text(page('Aline Rodrigues · 5 propostas de site', 'family=Figtree:wght@400;600;700&family=Newsreader:ital,opsz,wght@0,6..72,300..400;1,6..72,400', CSS, body))
print('ok')
