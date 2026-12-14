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
5. **Cenário é dado, não código.** Peças novas entram em `src/world/props.js`
   (os marcos grandes moram em `src/world/marcos/`, um arquivo por região, e são
   registrados no `FABRICAS` do props.js); onde elas ficam é o array `cenario`
   da etapa. Regra com `marco: 'id'` vira malha própria, com menos névoa, e
   pode ter `vivos` (partes que se mexem). Prop só entra n'água com `agua: true`.
   Lago, rio e mar são o array `aguas` da etapa; o trânsito é `frota`, `onda`
   e `contramao` na zona. Prédio tem a fachada em +Z: `fachadaPraPista: true`
   vira ela pra estrada dos dois lados. Os ajudantes de modelagem (`barra`,
   `ripa`, `pano`, `janelasAcesas`…) ficam em `src/world/kit.js`.
6. **As constantes de condução ficam todas em `TUNING`** (`src/entities/player.js`).
   Nada de número mágico espalhado.
7. Cor por vértice + `flatShading` em tudo que é cenário, pra cair em dois
   materiais só (um fosco, um emissivo) e poucos draw calls.

## Como conferir o que se mexeu

Não dá pra julgar este jogo lendo o código. Sempre:

- `npm run dev`, e tire foto com o puppeteer-core instalado no scratchpad
  (`shot.mjs`, `garagem.mjs` — veja o histórico de sessões).
- `?etapa=2` abre noutra etapa (a ordem está em `src/world/stages/index.js`;
  cada etapa tem `horaInicial`/`horaFinal` e um `cartaoFim` que aparece na
  troca) · `?s=10200` pula pro metro da etapa · `?auto=1` pilota sozinho ·
  `?cor=d2322c` pinta o Uno · `?cam=3` abre numa câmera ·
  `F3` mostra os números crus.
- `dev/carro.html?carro=uno&ang=22&elev=12&dist=6` é a garagem. `ang=0` é por
  trás, `180` de frente.
- `dev/marcos.html?marco=cataVento&ang=200&noite=1` é a vitrine de qualquer
  peça do cenário · `?marco=gasometro` no jogo começa 800 m antes dele.
- `node dev/enquadramento.mjs` diz por quantos metros cada marco fica no
  quadro antes de passar. Abaixo de 600 m a estrada não aponta pra ele: mexa
  nos segmentos, não no marco.
- `node dev/sobreposicao.mjs` acusa chão de um trecho boiando por cima de
  outro. Mexeu nos segmentos? Rode. Sobra só costura (poucos pontos por
  trecho); centenas de pontos é pista passando por cima de pista.
- Mexeu na física? Rode o teste headless de física antes de olhar na tela —
  ele mede 0–100, topo, resposta do volante, centrífuga, ladeira e fora-de-pista.

## O caminho (ordem definitiva)

A ideia é que cada trecho tenha cara própria — estrada, trânsito, cenário e
conversa diferentes.

| # | Trecho | Ideia | Marcos |
|---|---|---|---|
| 1 | **Porto Alegre** | cidade funda e variada, saída pela orla do Guaíba | Beira-Rio na beira d'água, Gasômetro, Mercado, Catedral, Casa de Cultura, Viaduto da Borges, antenas do Morro Santa Teresa |
| 2 | **Viamão** | a curva errada; deserto Mad Max, estrada de terra, quase ninguém | Igreja Matriz, Lagoa dos Patos e Farol de Itapuã ("o mar!") |
| 3 | **volta pra Porto Alegre** | engarrafamento pesado, pare-e-siga | Trensurb do lado, Rodoviária, Arena do Grêmio e Ponte do Guaíba |
| 4 | **Canoas** | BR-116 cheia e lenta, obra eterna | Aeroporto Salgado Filho com avião baixando, Laçador na entrada dele |
| 5 | **Cachoeirinha** | movimentado | ponte do Rio Gravataí, banhado, fábricas, cegonha |
| 6 | **Freeway (Gravataí → Osório)** | várias faixas, cheio mas fluindo | pedágio, arrozais, Lagoa dos Barros, Parque Eólico, Morro de Osório |
| 7 | **Maquiné** | serra, curvas, mata | a parada pra comer (entre etapas), bananal, Lagoa dos Quadros, túnel |
| 8 | **Tramandaí e as praias** | litoral norte, reta, veraneio | plataforma de pesca, barra do rio, dunas, guaritas |
| 9 | **Torres** | as torres de pedra, fronteira | torres de basalto, Morro do Farol, Ilha dos Lobos, ponte do Mampituba |
| 10 | **Sombrio** | entra em SC | arrozais, Lagoa do Sombrio |
| 11 | **Tubarão** | — | termelétrica, Ponte Anita Garibaldi, botos de Laguna |
| 12 | **Praia do Rosa** | costa bonita, curvas | costões, baleia, surfe |
| 13 | **Palhoça** | engarrafamento de chegada | Morro do Cambirela |
| 14 | **ponte pra Florianópolis** | chegada, de noite | Hercílio Luz acesa ao lado |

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
             props.js (peças) · marcos/ (marcos por região) · clima.js · stages/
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
- A parada pra comer em Maquiné acontece **entre etapas**: a 2 termina entrando
  na parada, a 3 começa saindo dela de barriga cheia. Ninguém para dirigindo.
- Estádio aparece com nome e cor do clube, nunca escudo; piada de Gre-Nal é
  sempre espelhada (o pai é "da Suíça").
- Pista contrária (`contramao`) é só paisagem: ninguém bate em quem vem.
