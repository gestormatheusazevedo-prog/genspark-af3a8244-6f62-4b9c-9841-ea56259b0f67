# Análise dos 3 vídeos de referência → "Mãe, joga comigo"

Medido nos ficheiros enviados (720×1280, 30 fps): deteção de cortes (ffmpeg scdet), transcrição com tempos (Whisper large-v3),
loudness (EBU R128), cores dominantes (quantização de frames) e leitura frame a frame.

## 1. Números

| | "Não apaga meu save" | Pai e filho (corridas) | Casal (filme × jogo) |
|---|---|---|---|
| Duração | 88,6 s | 154,7 s | 82,3 s |
| Planos | 40 | 51 | 51 |
| Plano médio / mediano | 2,2 s / 1,7 s | 3,0 s / 2,2 s | 1,6 s / 1,2 s |
| Plano mais longo | 9,9 s (o clímax) | 12,1 s (o luto) | 5,9 s |
| Pico de áudio | −1,5 dBFS | −2,0 dBFS | −1,6 dBFS |
| Primeira fala | 0,0 s ("Não apaga meu save!") | 0,0 s ("Passei você na última curva…") | 0,0 s (narração) |

O ritmo não é constante: cortes de 0,4–1,5 s nas montagens (repetição, passagem do tempo) e planos de 6–12 s nos momentos
de peso (a revelação, o luto, o reencontro). Mais de metade do tempo não tem voz.

## 2. Estrutura (igual nos três)
1. **Fala-gancho de personagem** em 0 s, com conflito ("Não apaga meu save!") ou carinho.
2. **Verdade universal** dita pelo narrador ("Todo irmão mais novo já apagou um save que não era dele.").
3. **Ritual / padrão** com o jogo como fio (a corrida de sábado, o sofá toda a noite).
4. **Segredo** (o pai corria sozinho de noite; cada um começou o mundo do outro).
5. **Salto no tempo** com cartão de ano grande ("2010", "2014", "2016", "2025", "2026").
6. **Sinal de distância**: telemóvel com chamadas perdidas, "irmãos que só se falam no aniversário".
7. **Gatilho**: um objeto ou ecrã traz o passado (avaliação na app, memory card, caixa da PS2).
8. **Reencontro / escolha** num plano longo.
9. **Frase-moral** em fundo claro, 2 linhas, palavra-chave em magenta ("Save a gente **perde.**").
10. **Fecho de marca** em fundo escuro: logo, "link na bio", CTA de partilha ("marca seu irmão").

## 3. Narração e falas
- Narrador masculino, grave, calmo, 3.ª pessoa; conta, não vende. 182–198 palavras/min dentro da frase,
  mas 75–116 ppm no total por causa das pausas (0,6–3 s entre frases).
- Frases de 7–10 palavras, cada uma com um objeto concreto (memory card, segundo controle na gaveta, caderno).
- Personagens com vozes próprias (criança, adulto, pai): abrem o vídeo e marcam as viragens.
- As referências estão em português do Brasil; a Pixel Zone fala pt-PT, por isso o nosso guião é pt-PT.

## 4. Imagem
- **Personagens**: bonecos sem cara, de "manequim" branco-acinzentado com sombra suave (quase 3D), cabeça oval lisa;
  quem é quem diz-se pelo cabelo (rabo-de-cavalo, caracóis, barba) e pela cor da roupa. Mãos em luva redonda.
- **Cenários**: interiores aconchegantes em perspetiva frontal, paredes bege-quente com textura de papel, quadros,
  sofá, escadas, tapete azul-marinho às riscas, chão de tábuas; à noite tudo em azul (#121931, #18203a) com a TV a iluminar.
- **Cores medidas**: dia #c69e79 / #cfa279 / #b7906d (bege-caramelo); tapete #495973; noite #090d1d–#18203a;
  ecrãs de app #05000c / #291e2f com magenta; moral #f3f2f9 (quase branco).
- **Carimbo de data VHS** no canto superior direito em mono, discreto ("14 MAR 2006").
- **Ecrãs inseridos**: menu de save, HUD de corrida, telemóvel com chamadas perdidas e chamada da "Mãe", perfil e avaliações na app.
- **Ecrã dividido** com uma linha fina vertical para comparar dois mundos (irmão/irmão, ela/ele).
- **Legendas**: sans arredondada a negrito, branca, centrada a ~77 % da altura, com sombra; nas falas o nome vem em cor
  ("Rafa: …" a coral, "Júlia: …" a amarelo).
- **Cartão de ano**: algarismos grandes, brancos, ao centro do topo, com um traço magenta por baixo.
- **Grão** leve em todo o vídeo e vinheta suave.

## 5. Som
- Piano/lo-fi calmo que cresce no reencontro e cai antes da moral; um acorde na moral.
- Sons da situação: botões do comando, consola, porta, notificações, relógio.
- Voz sempre à frente da música; mistura a −14 LUFS, picos abaixo de −1,5 dBFS.

## 6. O que levamos para a Pixel Zone (e o que não)
- **Levamos**: a estrutura de beats, o ritmo em ondas, os bonecos sem cara, os interiores quentes / noite azul, os cartões de ano,
  os ecrãs inseridos, a moral em fundo claro, o grão e o carimbo de data.
- **Trocamos**: a marca e o fecho (logo Pixel Zone, "Sai do sofá. O jogo é aqui.", ciano #00e5ff e magenta #ff00c8,
  Barlow Condensed itálica e JetBrains Mono), a língua (pt-PT) e o lugar do reencontro (a Pixel Zone, com função na história).
- **Não copiamos**: personagens, frases, ecrãs da app Já Zerei, logótipos ou música das referências.
- **Vozes**: as vozes das referências pertencem a outra marca e não são clonadas (regra da skill pz-story-reel).
  Usamos vozes de biblioteca pt-PT (Microsoft Edge TTS): narrador Duarte (grave, mais lento), mãe e Inês na voz Raquel
  com afinações diferentes. Quando houver uma gravação da voz do Matheus, o fecho pode passar para o clone dele.

## 7. Mapa das 11 técnicas obrigatórias → "Mãe, joga comigo"
| Técnica | Momento | Função |
|---|---|---|
| Easing | todas as entradas e movimentos de câmara | movimento natural, sem escala 0 |
| Pullback | 0–5 s (comando → Inês), 28–33 s (mão → mãe), 53–64 s (sofá na Pixel Zone) | do pormenor ao contexto |
| Repetição | 5–8 s, o mesmo plano dia / fim de tarde / noite | o "não" como padrão |
| Aproximação + glow | 8–15 s, câmara ao segundo comando, brilho azul | o objeto-fio da história |
| Wipe + motion blur | 15–17 s (magenta, "2019"), 41–42 s (ciano, "2026") | o tempo empurra a cena |
| Mask reveal | os anos sobem por trás de uma linha; o caderno escreve-se linha a linha | revelar sem cortar |
| Parallax (3 camadas) | quarto da adolescente, corredor, sala da Inês adulta, Pixel Zone | profundidade e distância |
| Match cut | 26–28 s, o mesmo comando no mesmo sítio, agora de noite | a mãe ocupa o lugar da filha |
| Glitch | 29–30 s, a TV liga | a virada da história (3–4 frames) |
| Split text | 65–71 s, a moral palavra a palavra no tempo da voz | leitura e peso |
| Track matte | "convite." cheio com a Pixel Zone; "SAI DO SOFÁ." como janela no fecho | a resposta é o lugar |
| Grão + glow + som | grão mais forte no passado, menos na Pixel Zone; glow só no comando e na marca; piano, botões, porta, relógio, notificações | coerência e clima |
