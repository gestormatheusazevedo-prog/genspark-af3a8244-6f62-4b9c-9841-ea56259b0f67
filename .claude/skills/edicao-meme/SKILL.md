---
name: edicao-meme
description: Edição de memes verticais da Pixel Zone (@pixelzone.pt) para Reels/TikTok - legendas em Anton com contorno, "PASSO N" em ciano, faixa preta com título, rodapés de documentário, cortes de reação, música com paragem antes da piada e fecho "6€/hora por consola · pixelzone.pt". Usar quando pedirem um meme, "edição meme", um vídeo no estilo dos memes da Pixel Zone, ou para montar clipes da sala numa piada curta.
---

# Edição meme — Pixel Zone

Memes 9:16 de 15 a 30 s feitos com clipes da sala da Pixel Zone
(Caldas da Rainha). A piada é sempre: **o texto promete uma coisa, a imagem mostra outra**.
O fecho vende a sala sem parecer anúncio.

Motor: `meme.py` (Python + PIL + ffmpeg). `python3 meme.py roteiro.json saida.mp4`.
Exemplos prontos em `examples/`.

## Os 4 formatos da página (dos 9 vídeos de referência)

| Formato | Estrutura | Exemplo de referência |
|---|---|---|
| **Expectativa × realidade** | "MEU GOL CONTADO POR MIM:" (épico) → "O GOL:" (ridículo) → reviravolta "(foi gol contra)" → fecho seco | Meu gol (15 s) |
| **Tutorial que dá errado** | "COMO FAZER X" → PASSO 1…5 (cada um falha ou é mentira) → "N HORAS DEPOIS" → "PERFEITO." / "FOI SÓ 1 HORINHA." | Copo gamer (28 s), Só 1 horinha (24 s) |
| **Documentário de natureza** | Rodapés tipo BBC: HABITAT NATURAL · *Caldas da Rainha* / LUCAS · *Gamerus sofanicus* / A ARMA · *carregada a 100%* / O BANDO · *em dia de torneio* → "PERIGO: A VIDA REAL" → "5 MINUTOS DEPOIS" (voltou) → "PRESERVE A ESPÉCIE" | Habitat natural (28 s) |
| **Sequência de piadas / história curta** | Título por cima ("ELE 1 x 0 EU", "SORTEIO DE TIMES", "CONVITE EDUCADO") + frase entre aspas → reação → próxima piada; fecho com CTA ("TRAGA UM AMIGO (nem que seja no colo)", "O AZAR É POR CONTA DA CASA") | Sábado à noite (versão final 29 s, cortada de 80 s), Barbearia (25 s), Sorteio de times (30 s) |

## Regras de estilo (medidas nos vídeos)

- **Tela:** 1080×1920, 30 fps. Dois layouts:
  - `full`: clipe em ecrã inteiro, texto por cima a ~300 px do topo.
  - `bar`: faixa preta no topo (≈330–470 px, cresce com o texto) com o título; o clipe ocupa o resto.
    É o layout dos vídeos mais recentes e dos cortes de reação.
- **Título:** Anton, branco, contorno preto grosso, maiúsculas, centrado, 1–2 linhas.
- **Kicker** por cima do título: "PASSO 1" em **ciano** (#40E2F0).
- **Frase/fala entre aspas** por baixo do título: menor, **amarelo** (#FFE24A). Nota entre parênteses: ciano ou branco ("(calma)", "(acompanhado)", "(nem que seja no colo)").
- **Rodapé de documentário:** serifada, nome em maiúsculas + linha em itálico, caixa escura semitransparente com barra ciano à esquerda, terço inferior esquerdo.
- **Fala real** (quando o clipe tem voz): legenda palavra a palavra em baixo, palavras-chave a vermelho/verde.
- **Emblemas** de clubes sobre as cabeças nos vídeos de torneio (fase de grupos, sorteio).
- **Fecho (sempre):** frase seca de remate + `6€/hora por consola` (branco) + `pixelzone.pt` (ciano), sobre a placa PIXEL ZONE, a sala de nuvens ou a PS5.
- **Língua:** português do Brasil coloquial nas piadas ("controle", "lanche pra 1 hora", "chame só 1 amigo", "vamo") — é a voz da página, mesmo sendo uma sala em Portugal. Preço e site iguais sempre.
- **Duração:** a versão publicada fica entre 18 e 30 s. Uma compilação longa (80 s) é cortada para ~30 s: fica só com as 8–10 piadas mais fortes, cada uma com 2–3 s, e o fecho.
- **CTA do fecho** (varia por vídeo): "PRESERVE A ESPÉCIE", "FOI SÓ 1 HORINHA.", "VEM PERDER AQUI", "VEM PASSAR VERGONHA (acompanhado)", "TRAGA UM AMIGO (nem que seja no colo)", "O AZAR É POR CONTA DA CASA".
- **Ritmo:** um corte a cada 1,5–2,5 s (13–15 cortes em 25–30 s). Planos de reação 1–1,5 s. O remate fica 2,5–3 s.
- **Som:** música leve em loop por baixo; som original dos clipes baixo (-14 dB) exceto quando há fala (aí a música baixa). **Paragem da música 0,35 s antes da reviravolta** e volta com pancada ("3 HORAS DEPOIS", "5 MINUTOS DEPOIS"). Pop leve nas legendas novas, whoosh nos cortes rápidos, batida no fecho. Mistura final -14 a -16 LUFS (as referências estão entre -13,8 e -16).

## Cortes de reação

As referências usam muitos clipes virais e de filmes (Willem Dafoe, Gus Fring, The Rock, Silvio Santos, Homelander, Saul Goodman, CJ do GTA…). Funcionam, mas são de terceiros: podem levar a bloqueio de áudio ou denúncia.
- Por defeito, usa **só material da Pixel Zone** (closes dos clientes, do Lagzilla, zoom rápido, tarja "CENSURADO").
- Se o utilizador mandar os clipes de reação, encaixa-os com `layout: "bar"` (a reação fica por baixo da faixa).
- Não descarregar clipes de reação da internet por iniciativa própria.

## Fluxo

1. Ver os clipes: contact sheet de cada um (`ffmpeg -vf "fps=8/DUR,scale=-2:300,tile=8x1"`), duração, se tem áudio e se já tem texto queimado (evitar ou cortar com `zoom`/`anchor`).
2. Escolher o formato e escrever a piada: promessa → falha → reviravolta → fecho. Cada legenda curta (≤ 4 palavras no título).
3. Escrever o roteiro JSON (abaixo) e correr `meme.py`.
4. Verificar: frames de cada plano (texto não tapa caras nem o ponto da piada), `ebur128` (-14 a -16 LUFS).
5. Copiar o MP4 final para a pasta do projeto, commit, enviar ao utilizador. Nunca publicar sem aprovação.

## Roteiro JSON

```json
{
  "clips_dir": "/pasta/dos/clipes",
  "music": "opcional: caminho de outra música (por defeito assets/sfx/bed.wav)",
  "music_gain": -3, "clip_gain": -14, "auto_sfx": true,
  "shots": [
    {"clip": "IMG_0572.mp4", "ss": 0.4, "dur": 2.2,
     "layout": "full | bar",
     "kicker": "PASSO 1", "title": "ESCOLHA O CONTROLE",
     "quote": "“Só 5 minutinhos”", "sub": "(calma)",
     "label": "Lucas", "label_sub": "Gamerus sofanicus",
     "caption": "LUCAS,|red SIM VAMO LÁ.|green", "speech": true, "clip_gain": -2,
     "zoom": 1.0, "anchor": 0.5,
     "music_stop": true,
     "end": true, "end_y": 1120, "price": "6€/hora por consola", "site": "pixelzone.pt",
     "sfx": [{"file": "whoosh.wav", "at": -0.04, "gain": 4}]}
  ]
}
```
- `ss`/`dur`: início e duração no clipe (s). `zoom` > 1 recorta mais (bom para tirar texto queimado); `anchor` 0 = recorte em cima, 1 = em baixo.
- `music_stop`: para a música antes deste plano e põe a pancada no corte.
- `speech`: baixa a música durante o plano (usar com `clip_gain` alto e `caption`).
- `end`: fecho com preço e site. Efeitos automáticos: pop nas legendas, pancada no `music_stop`, batida no `end`; extra com `sfx` (ficheiros em `assets/sfx/`: whoosh, pop, hit, drop, logo, tick).

Assets: fonte Anton (OFL, Google Fonts), Liberation Serif (OFL) para os rodapés, música e efeitos gerados com earshot (uso comercial livre).
