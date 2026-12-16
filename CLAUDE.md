# Toca pra Floripa — contexto do projeto

Jogo de dirigir estilo **OutRun / Horizon Chase / Top Gear** sobre a viagem de
carro de Porto Alegre até Florianópolis, com uma família gaúcha dentro do Uno.
Three.js + Vite, publicado no GitHub Pages. **Tudo em português do Brasil** —
código, identificadores, comentários e interface.

## O que o jogo é (e o que não é)

É uma viagem gostosa e engraçada com pegada de fliperama (Cruis'n USA).
**Não tem como perder**: sem posição, sem volta, sem cronômetro. Mas tem
desafio: entrar na traseira de alguém rápido demais (ou pegar a quina dele)
joga o Uno atravessado e come a embalagem, motorista que você fechou ou bateu fica brabo e vem atrás, e tem
quem queira apostar racha. Tudo isso só custa tempo — o carro se recupera
sozinho. A graça está em dirigir rápido, derrapar, ver as cidades passando e
ouvir a família conversando (e reagindo ao que acontece).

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
   pode ter `vivos` (partes que se mexem; o `ctx` do `update` traz o `sJogador`, pra
   coisa que reage a quem chega, como o trem do carvão). Prop só entra n'água com `agua: true`.
   Lago, rio e mar são o array `aguas` da etapa; o trânsito é `frota`, `onda`
   e `contramao` na zona, e as faixas pintadas também (`faixas`: 2 na
   cidade, 3 na orla, 4–5 na freeway; o tracejado é malha, não textura). Prédio tem a fachada em +Z: `fachadaPraPista: true`
   vira ela pra estrada dos dois lados. Os ajudantes de modelagem (`barra`,
   `ripa`, `pano`, `janelasAcesas`, `morroGirado`…) ficam em `src/world/kit.js`.
   Túnel é a peça `tunel` no `centro`, numa reta chata e com folga de uns
   150 m em cada boca, mais `tuneis: [{ de, ate }]` na etapa: lá dentro o
   clima apaga o céu e o farol acende sozinho.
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
  `?toque=1` liga os controles de celular no desktop · `F3` mostra os números crus · `N` (ou o ⏩ ao lado da barra de
  progresso) pula pro próximo marco.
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
- Mexeu na física? Rode `node dev/fisica.mjs` antes de olhar na tela — ele
  mede 0–100, 100→140, senta o pé, volante cheio por velocidade, curva por
  raio (com e sem tirar o pé), derrapada, "ninguém roda sozinho", meia-volta,
  ré, contramão, guard-rail, ladeira, acidente e a etapa 1 no piloto automático.
  Mexeu na derrapada? `node dev/saida-derrapada.mjs` mede a saída: chicote pro
  outro lado, derrapada nova do lado oposto e tempo pra assentar.
  Mexeu na batida? `node dev/batida.mjs` entra na traseira de cada carro, do
  meio até a quina, e diz quanto cada um gira e escorrega, quanto tempo o Uno
  fica sem controle e pra onde aponta quando volta; mais guard-rail e a volta
  pro rumo acelerando.
- Mexeu numa música? `node dev/musicas.mjs` confere se cada compasso fecha a
  conta, e `dev/radio.html` é a jukebox (cala voz por voz; `window.grava(id)`
  devolve o WAV pra ouvir fora). `?radio=2` abre o jogo na segunda estação,
  `?radio=0` desligado.

## O caminho (ordem definitiva)

A ideia é que cada trecho tenha cara própria — estrada, trânsito, cenário e
conversa diferentes.

| # | Trecho | Ideia | Marcos |
|---|---|---|---|
| 1 | **Porto Alegre** | cidade funda e variada, saída pela orla do Guaíba | Beira-Rio na beira d'água, Gasômetro, Mercado, Catedral, Casa de Cultura, Viaduto da Borges, antenas do Morro Santa Teresa |
| 2 | **Viamão** | a curva errada; deserto Mad Max, estrada de terra, quase ninguém — curto, é erro, não passeio | Igreja Matriz, Lagoa dos Patos e Farol de Itapuã ("o mar!") |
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
pode é perder a ordem nem o caráter de cada um. Hoje são cinco etapas, e a
viagem está completa: a 5 (Laguna → Florianópolis, toda de noite) tem o porto
de Imbituba, o atalho do pai pela Praia do Rosa, o engarrafamento de Palhoça
e a ponte, e acaba no Centro.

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
Uma conversa é uma lista de `falas`, formando um bate-papo curto.

Por cima disso, as **reações** (`src/data/reacoes.js`): bateu, rodou, derrapou,
sentou o pé, alguém quer racha, alguém ficou brabo — a família larga o assunto
na hora e reage. Cada reação tem prioridade e tempo de espera no `REACAO` do
dialogue.js; conversa do roteiro interrompida volta depois do susto. Os outros
motoristas gritam pela janela (`FALAS_DE_FORA`), num balão em cima do carro
deles, chamados pelo carro ("O DO OPALA", "CAMINHONEIRO").

## O rádio

Três estações no estilo do seletor do OutRun — **Chimarrão FM** (vanerão e
rancheira), **Minuano FM** (milonga e chamamé) e **Rádio Ratoeira** (xote e
roda do litoral catarinense) — mais o desligado. No menu, `←`/`→` giram o
dial e já tocam; no jogo, `R` (ou o botão 2 do controle) troca, o visor
aparece ao lado do mapa e o locutor entra com a vinheta (`radio_<id>` no
reacoes.js). Por ora a viagem sempre começa com o rádio desligado (não guarda
a escolha).

Estação é **ao vivo**: cada uma tem a sua grade correndo desde que o rádio
ligou. Sintonizou, cai no meio da música que está no ar; saiu e voltou, ela
andou. Nunca começa do começo.

É tudo sintetizado (`src/audio/radio.js`), e **cada estação tem a sua banda**
(`BANDAS` no musicas.js) — a mesma música muda de cara conforme quem toca:
Chimarrão é baile ligado na tomada (gaita, lead de fliperama, bateria
eletrônica); Minuano é estrada de noite (violão, synth sonhador, sino, leguero
e chocalho, muito eco); Ratoeira é roda do litoral numa AM chiada (rabeca,
viola rasgueada, pandeiro, triângulo e 8 bits). Instrumentos e baterias
moram em `INSTRUMENTOS` e `KITS` no radio.js. No túnel o sinal cai e chia. **Música é dado** (`src/data/musicas.js`): melodia e acordes
em texto, a forma da música e o `ritmo`, que é o que dá a cara regional
(`RITMOS`). As melodias de hoje são originais do projeto, "à moda de".
Melodia tradicional só entra transcrita de partitura em domínio público, com
a fonte no `CREDITOS.md` — nunca de memória nem de transcrição moderna.

## Onde está cada coisa

```
src/
  core/      laço de passo fixo, entrada, debug
  world/     track.js (matemática) · trackBuilder.js (malhas) · scenery.js
             props.js (peças) · marcos/ (marcos por região) · clima.js · stages/
  entities/  player.js (condução) · traffic.js · car/ (Uno + populares)
  render/    camera.js (as quatro câmeras) · particulas.js · farois.js
  ui/        hud.js · dialogue.js · hud.css
  audio/     engine.js (mistura os laços gravados pelo giro, piso, pneu e chuva)
             radio.js (sintetizador e agenda) · partitura.js (lê as músicas)
  data/      conversas.js (conversa e roteiro) · reacoes.js (sustos e gritaria)
             musicas.js (estações, ritmos e músicas do rádio)
```

## Decisões já tomadas (não refaça a discussão)

- Pista 3D de verdade a partir de spline, **não** projeção pseudo-3D.
- Trânsito tem jeito (`jeito` no traffic.js): calmo (às vezes educado, abre
  passagem), medroso (abre e grita), corredor (topa racha; sentando o pé
  sempre dá pra ganhar) e, de vez em quando, um apressado que nasce atrás
  e costura o trânsito buzinando, sem bater em ninguém. Ninguém nasce brabo: fica brabo quem o Uno bate ou
  fecha, e então persegue, buzina, xinga e dá pancada de lado até cansar.
- Colisão é entre caixas giradas (eixos separadores em `(s, x)`, `_invasao`
  no traffic.js), cada uma no ângulo em que é desenhada; a do Uno é o rumo de
  verdade (`psi`). Quem bate mexe na velocidade do Uno pela pista
  (`player.mudaVel(vs, vx)`), nunca direto em `vf`/`vl`.
- Farol é luz de verdade (dois SpotLights presos no Uno), com a fonte acima do
  capô: na altura da lente ela bate rasante e não acende o asfalto.
- Batida é física de corpo rígido (`src/entities/impacto.js`): chegou rápido
  (`pancada`), os dois trocam um impulso no ponto onde as latarias se tocam,
  com a massa de cada um (`MASSA`, em Unos). No meio só freia; na quina, os
  dois saem girando pro lado que a física manda. Guard-rail e poste são o
  mesmo impulso contra o que não se mexe. Acima de `batidaForte` (ou girando
  mais que `giroPerde`) o Uno perde o controle (`rodopio`) e quem manda é o
  pneu escorregando (`forcasDeslize`) — sem capotar, sem pulo, sem volta de
  enfeite; o outro carro faz o mesmo (`batida` no traffic.js) e depois
  endireita. Acelerando de novo, o pai traz o Uno pro rumo da viagem (fase
  `volta`); parado atravessado, freio ou volante devolvem o carro. Raspão e
  encostão devagar continuam empurrando. O que acontece vira
  `player.evento(tipo)`, e o main distribui pro letreiro do HUD, falas e som.
- O velocímetro mente de propósito (`escalaVel`): o mundo anda ~30% mais
  rápido que o número. 0–100 é ligeiro; de 100 a 140 é sentar o pé e esperar
  (uns 30 s). 140 é o topo honesto de um Uno.
- `Shift` é o "senta o pé" — o usuário gosta especificamente
  disso: força o motor (segura a marcha, urro saturado no som), acelera mais e
  passa do topo até ~160. A barra enche devagar sozinha; quem enche mesmo é
  a derrapada.
- Condução de **corrida 3D, não pseudo-3D**: o Uno é um modelo de bicicleta
  (eixo da frente e de trás, pneu que agarra até o pico e depois escorrega)
  com rumo próprio `psi` em relação à pista. Sem volante ele vai reto e a
  estrada curva embaixo dele. A aderência depende da velocidade (`fatorGrip`):
  devagar o pneu agarra ~1,75× (manobra fácil), a toda ~0,95 g — a curva
  fechada a toda pede tirar o pé (ou atravessar), e curva come velocidade.
  Esse extra some de lado, derrapando, de freio de mão e raspando no
  guard-rail, e volta aos poucos (`agarre`), nos dois eixos juntos. O curso do volante
  encolhe com a velocidade, de modo que tecla cheia é o pneu no pico, nunca
  além; a traseira agarra um tanto mais que a frente (`gripTraseira`), então
  no limite o carro abre de frente em vez de rodar.
- Derrapada: tapinha no freio (ou freio de mão, no `espaço`) com o volante virado, acima
  de ~47 no painel, atravessa o carro (o freio joga peso pra frente e alivia a
  traseira). Daí um segura-ângulo mantém ele atravessado enquanto o volante
  estiver pra dentro; as rodas contra-esterçam sozinhas e o volante só fecha
  ou abre a linha. Segurando o freio de mão ela é pesada: atravessa mais,
  fecha mais a linha e não desfaz com o volante no meio. Na saída o carro
  endireita sozinho por ~1 s (`endireita` no TUNING): amortece, as rodas
  seguem o caminho e escorregada não vira derrapada nova do outro lado. Enche o senta o pé e solta um estilingue na saída. A toda,
  ninguém roda sozinho (`betaMax`) — rodar é só batendo.
- Dá pra dar meia-volta, andar de ré (freio segurado parado engata a ré) e ir
  na contramão: a câmera vira junto, a família reclama (`contramao`,
  `desvirou`). Freio de mão devagar (abaixo de ~50) é cavalo de pau. O
  guard-rail deita o carro paralelo a ele, pra frente ou pra trás: ninguém fica
  preso de nariz na defensa.
- O que é duro na beira (poste, árvore, placa, muro, tambor...) vira caixa em
  `src/world/obstaculos.js` quando o cenário monta: só a parte abaixo de
  1,2 m conta (tronco sim, copa não; pé do poste sim, braço não). Mato e
  plantação (`MOLE`) não. O guard-rail e as caixas param a LATARIA do Uno
  (`meioComp`/`meiaLarg` girados pelo `psi`), não o meio dele.
- Quatro câmeras, no `C` ou nos números `1`–`4`: perseguição (rodinha do mouse
  aproxima), cabine (mouse olha em volta), roda (presa no flanco esquerdo) e
  cinema (câmeras de beira de estrada que pegam o carro passando). As duas
  presas no carro leem `uno.matrixWorld`, então ela precisa estar atualizada
  antes de `camRig.update`.
- Celular (`src/ui/toque.js`): volante de arrastar na metade esquerda (só o
  primeiro dedo manda, analógico, centra ao soltar) e pedaleira 2×2 na direita —
  ACELERA, FREIO, MÃO, SENTA O PÉ — onde o dedo desliza de um pro outro sem
  levantar (rolar do acelerador pro freio com o volante virado é o tapinha da
  derrapada). Escreve só no `input._touch`. **Em pé é o padrão** (o usuário
  gosta): layout próprio, e a câmera guarda o campo horizontal (`fovNaTela` no
  camera.js). Ao lado do FM/CAM tem o botão de tela cheia, que no Android também
  deita a tela; no iPhone ele nem aparece. No celular deitado a rota do topo
  some (tapava o ▶▶, que mora na caixa da etapa). O painel é `.toque-painel`:
  `.toque` é a classe do body, e o `pointer-events: none` do painel já
  travou o menu inteiro uma vez. Pra testar sem
  celular, o puppeteer emula toque (`page.emulate` com `hasTouch`).
- O dia passa: amanhecer → dia → entardecer → noite, com chuva de vez em quando.
- A parada pra comer em Maquiné acontece **entre etapas**: a 2 termina entrando
  na parada, a 3 começa saindo dela de barriga cheia. Ninguém para dirigindo.
- Estádio aparece com nome e cor do clube, nunca escudo; piada de Gre-Nal é
  sempre espelhada (o pai é "da Suíça").
- Pista contrária (`contramao`) é só paisagem: ninguém bate em quem vem.
- Densidade do trânsito (`transito` na zona): 0 vazia, ~3 cheia, ~10
  trancada; `transitoMax` e `contramao.max` são o teto por zona. O carro nasce
  numa faixa livre, troca de faixa só pra uma livre e ultrapassa quem está
  devagar na frente, então dá pra encher a freeway sem ninguém parar. Longe
  (`LONGE_RODAS`/`LONGE_SOMBRA` no traffic.js) as rodas viram uma malha só e a
  sombra some, pra segurar os draw calls. O engarrafamento de verdade é o funil
  da saída pra Canoas, no fim da etapa 1, e o de chegada, em Palhoça (etapa 5).
- O trilho do HUD é só a etapa atual; a faixa VIAGEM embaixo dele mostra todas
  as etapas (feitas, a atual enchendo, as que faltam), pra ninguém achar que o
  fim do trilho é o fim da viagem.
- A chegada: no fim da última etapa o cartão fica na tela, com um resumo de
  lembrança (derrapadas, pancadas, rachas — não é placar) e o VIAJAR DE NOVO,
  que volta pra Porto Alegre de manhã.
