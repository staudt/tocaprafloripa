# Toca pra Floripa

Um jogo de dirigir no estilo OutRun / Horizon Chase / Top Gear, sobre a viagem
de Porto Alegre até o litoral de Santa Catarina. Exagerado, engraçado e
carinhoso — e, principalmente, **sem como perder**: não tem posição, não tem
volta, não tem cronômetro. É só sentar, acelerar e ouvir a família no telefone.

Feito em Three.js + Vite, sem nenhum asset externo: todo o 3D é construído em
código, as texturas saem de `<canvas>` e o som é WebAudio puro.

## Rodando

```bash
npm install
npm run dev
```

## Controles

| | |
|---|---|
| `←` `→` ou `A` `D` | guiar |
| `↑` / `W` | acelerar |
| `↓` / `S` | frear |
| `espaço` | turbo |
| `F3` | painel de debug |

Também funciona com gamepad e no toque.

## Parâmetros de URL

- `?s=10200` — começa a etapa naquele metro (bom pra conferir cenário e falas)
- `?cor=d2322c` — cor do Uno em hex

## Ferramentas de dev

- `dev/carro.html?carro=uno&ang=22&elev=12&dist=6` — garagem pra olhar os
  modelos de perto. `ang=0` é por trás, `180` é de frente.

## Como está organizado

```
src/
  core/      laço de passo fixo, entrada, debug
  world/     pista (matemática), malhas, cenário, céu, etapas
  entities/  modelo de condução, trânsito, carros
  render/    câmera de perseguição
  ui/        HUD e balões de fala
  audio/     motor e vento em WebAudio
  data/      as falas da viagem
```

O coração é `src/world/track.js` e `src/entities/player.js`. Tudo no jogo vive
em `(s, x)` — distância ao longo da pista e desvio lateral em metros; a posição
no mundo só aparece na hora de desenhar.

As constantes de condução estão todas em `TUNING`, em `src/entities/player.js`.

## Etapas

1. **Porto Alegre → Viamão** — cidade, Canoas, coxilhas e o deserto de Viamão.

(as próximas: Maquiné, Tramandaí, Torres, litoral de SC, Florianópolis)
