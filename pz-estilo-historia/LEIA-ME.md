# Estilo "história" Pixel Zone (nível das referências)

Kit para o próximo vídeo do formato história emocional (skill pz-story-reel). Não altera o "Mãe, joga comigo", que fica na v3.

O que aproxima o acabamento das referências (estrutura e ritmo apenas; sem copiar personagens, frases, ecrãs ou logo de outra marca):

1. **Bonecos com volume** (`draw.js`): pele branca-fria (#fbfbfd → #a9a7b8), membros em 4 camadas (sombra, meio-tom, cor, brilho),
   cabeça com luz principal em cima à esquerda, sombra fria em baixo à direita, rim light e reflexo; roupa com dobras, bainha e luz lateral;
   mãos-luva com reflexo.
2. **Profundidade de campo** (`layer(fn, { blur })` em `melhorias-main.patch`): o fundo de cada cenário desenha-se numa camada e desfoca-se
   em função do zoom da câmara (1,5 px no plano geral, até ~14 px nos grandes planos). As personagens e o chão ficam nítidos.
3. **Sombra de contacto suave** (`soft(fn)`): cada personagem projeta uma sombra difusa no cenário.
4. **Cenários cheios**: prateleira com livros, fotografia e planta; candeeiro de pé com luz quente ao fim do dia; plantas; cama e fita LED no
   quarto da adolescente; reflexo no ecrã da TV.
5. **Telemóvel realista**: aro metálico, botões, ilha dinâmica, barra de estado, campo "Mensagem", reflexo de vidro.
6. **Pós-produção** (`post(c)`): bloom nas zonas claras (ecrãs, candeeiros, glow), contraste +6 %, saturação +8 %, vinheta suave.
7. **Fontes**: pré-carregar todos os pesos usados (Outfit 600/700, Montserrat 900), senão o texto cai para serifa.

Mantém-se do guia: Montserrat 900 nas legendas, até 6 palavras por cartão, nome da personagem em cor, zona segura, moral em creme,
fecho azul-noite com a animação do logo (12 quadros) a terminar no quadro 11.

Aplicar: copiar `draw.js` para o novo projeto e aplicar as funções `layer`, `soft`, `post` e o `phoneUI` do patch
(`git apply` funciona sobre `pixel-zone-historia-mae/main.js` como modelo).
