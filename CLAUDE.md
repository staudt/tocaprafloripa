# Toca pra Floripa — contexto do projeto

Jogo de dirigir estilo **OutRun / Horizon Chase / Top Gear** sobre a viagem de
carro de Porto Alegre até Florianópolis, com uma família gaúcha dentro do Uno.
Three.js + Vite, publicado no GitHub Pages. **Tudo em português do Brasil** —
código, identificadores, comentários e interface.

## O que o jogo é (e o que não é)

É uma viagem gostosa e engraçada, não um desafio. **Não tem como perder**: sem
posição, sem volta, sem cronômetro, sem bater. Sair da pista custa velocidade e
nada mais. A graça está em dirigir rápido, ver as cidades passando e ouvir a
família conversando.

O visual é o das imagens em `assets/concept/`: low-poly facetado, céu em
degradê com sol listrado, névoa quente ao longe, câmera logo atrás do carro e
HUD amarelo/quase-preto.

## Regras de ouro

1. **Asset externo só com licença livre e registrado.** Pode usar, de
   preferência CC0, anotando a origem num `CREDITOS.md` ao lado. Hoje o 3D é
   construído em código e as texturas saem de `<canvas>` (é isso que dá o
   visual low-poly); o som vem de gravações CC0 em `public/sfx/`, em WAV
   (MP3/AAC põem enchimento e o laço soluça). Os scripts que cortaram os laços
   estão em `dev/sfx/`.
2. **Tudo vive em `(s, x)`** — distância ao longo da pista e desvio lateral em
   metros. Posição de mundo só na hora de desenhar, via `track.getFrame(s)`.
3. **Ângulo**: use sempre `anguloDoRumo(rumo)` de `src/world/track.js` para
   alinhar um modelo com a pista. O rumo cresce anti-horário e o `rotateY` do
   three vai ao contrário; é fácil errar o sinal.
4. **Convenção dos modelos**: nariz em −Z, traseira em +Z, +X é a direita do
   carro, chão em y = 0.
5. **Cenário é dado, não código.** Peças novas entram em `src/world/props.js`;
   onde elas ficam é o array `cenario` da etapa.
6. **As constantes de condução ficam todas em `TUNING`** (`src/entities/player.js`).
   Nada de número mágico espalhado.
7. Cor por vértice + `flatShading` em tudo que é cenário, pra cair em dois
   materiais só (um fosco, um emissivo) e poucos draw calls.

## Como conferir o que se mexeu

Não dá pra julgar este jogo lendo o código. Sempre:

- `npm run dev`, e tire foto com o puppeteer-core instalado no scratchpad
  (`shot.mjs`, `garagem.mjs` — veja o histórico de sessões).
- `?s=10200` pula pro metro da etapa · `?auto=1` pilota sozinho ·
  `?cor=d2322c` pinta o Uno · `?cam=3` abre numa câmera ·
  `F3` mostra os números crus.
- `dev/carro.html?carro=uno&ang=22&elev=12&dist=6` é a garagem. `ang=0` é por
  trás, `180` de frente.
- Mexeu na física? Rode o teste headless de física antes de olhar na tela —
  ele mede 0–100, topo, resposta do volante, centrífuga, ladeira e fora-de-pista.

## O caminho (ordem definitiva)

A ideia é que cada trecho tenha cara própria — estrada, trânsito, cenário e
conversa diferentes.

| # | Trecho | Ideia |
|---|---|---|
| 1 | **Porto Alegre** | cidade funda, prédios colados, saída pelo Guaíba |
| 2 | **Viamão** | a curva errada; deserto Mad Max, estrada de terra, pouco trânsito |
| 3 | **volta pra Porto Alegre** | engarrafamento pesado, pare-e-siga |
| 4 | **Canoas** | pista estreita, obra eterna |
| 5 | **Cachoeirinha** | — |
| 6 | **Freeway (Gravataí → Osório)** | várias faixas, rápido e cheio de carro |
| 7 | **Maquiné** | serra, curvas, mata |
| 8 | **Tramandaí e as praias** | litoral norte, reta, veraneio |
| 9 | **Torres** | as torres de pedra, fronteira |
| 10 | **Sombrio** | entra em SC |
| 11 | **Tubarão** | — |
| 12 | **Praia do Rosa** | costa bonita, curvas |
| 13 | **Palhoça** | — |
| 14 | **ponte pra Florianópolis** | chegada |

Dá pra agrupar vários num mesmo "etapa" enquanto o jogo é pequeno; o que não
pode é perder a ordem nem o caráter de cada um.

## A família

Quem viaja é uma família de quatro, e os balões de fala saem de dentro do carro,
cada um da sua posição:

| quem | lugar | jeito |
|---|---|---|
| **pai** | dirigindo | o jogador; confiante, teimoso, nunca admite que errou o caminho |
| **mãe** | banco da frente | prática, vigia o mapa, lembra de comer e de ligar pra vó |
| **guri** | banco de trás, esquerda | ~10 anos, pergunta tudo, repara nas coisas erradas |
| **guria** | banco de trás, direita | ~7 anos, enjoa, canta, quer parar no banheiro |
| **rádio** | — | locução e música de fundo |
| **vó** | telefone | liga do nada |

As conversas são **sorteadas**, não fixas: cada região tem um conjunto de
diálogos e o jogo escolha outros a cada partida, pra nunca repetir a viagem.
Uma fala pode ter resposta (`resposta`), formando um bate-papo curto.

## Onde está cada coisa

```
src/
  core/      laço de passo fixo, entrada, debug
  world/     track.js (matemática) · trackBuilder.js (malhas) · scenery.js
             props.js (39 peças) · sky.js (céu + clima) · stages/
  entities/  player.js (condução) · traffic.js · car/ (Uno + populares)
  render/    camera.js (as quatro câmeras) · particulas.js
  ui/        hud.js · dialogue.js · hud.css
  audio/     engine.js (mistura os laços gravados pelo giro, piso, pneu e chuva)
  data/      falas.js
```

## Decisões já tomadas (não refaça a discussão)

- Pista 3D de verdade a partir de spline, **não** projeção pseudo-3D.
- Trânsito é só companhia, nunca adversário.
- Condução estilo Horizon Chase **com derrapagem** por cima: dá pra brincar,
  mas continua impossível de perder o controle de vez.
- `Shift` / `espaço` é o "pisa fundo" — o usuário gosta especificamente disso.
- Quatro câmeras, no `C` ou nos números `1`–`4`: perseguição (rodinha do mouse
  aproxima), cabine (mouse olha em volta), roda (presa no flanco esquerdo) e
  cinema (câmeras de beira de estrada que pegam o carro passando). As duas
  presas no carro leem `uno.matrixWorld`, então ela precisa estar atualizada
  antes de `camRig.update`.
- O dia passa: amanhecer → dia → entardecer → noite, com chuva de vez em quando.
