/**
 * O rádio do Uno: estações, ritmos e músicas.
 *
 * Música é dado, como o cenário. Quem toca é o `src/audio/radio.js`, que
 * sintetiza tudo em WebAudio — nenhuma gravação, nenhum arquivo.
 *
 * O que é tradicional aqui são os RITMOS (vanerão, rancheira, milonga,
 * chamamé, xote): o desenho do baixo, da gaita e da percussão de cada um.
 * As melodias são do projeto, "à moda de", com nome de lugar da viagem.
 * Melodia tradicional de verdade só entra transcrita de partitura em domínio
 * público (ex.: Mário de Andrade, *Ensaio sobre música brasileira*, 1928, no
 * IMSLP), com a fonte em `fonte` e registrada em public/sfx/CREDITOS.md.
 * Nunca de memória, nunca de transcrição moderna protegida.
 *
 * ---- notação ----
 * melodia: 'NOTA:DUR' separados por espaço; `|` marca o compasso (o
 *   `node dev/musicas.mjs` confere se cada um fecha). NOTA é C4, F#5, Bb4…
 *   ou `-` pra pausa. DUR é em tempos (semínima = 1).
 * acordes: um por compasso, ou dois (metade cada), separados por `|`.
 *   Tipos: '' (maior), m, 7, m7, maj7, dim, 6, sus4.
 * forma: seções separadas por espaço, 'parte[:voz[:bateria]]'.
 *   parte: intro (4 compassos dos acordes da A, sem melodia), A, B…, fim
 *   voz: principal (padrão), solo, dobra (principal + solo uma oitava acima),
 *     nada. Quem é o principal e quem é o solo depende da BANDA da estação.
 *   bateria: cheia (padrão), leve, so (só baixo e acompanhamento), nada
 */

/**
 * Cada estação tem a sua banda: o mesmo papel (melodia, solo, acompanhamento…)
 * tocado por outro instrumento, outra bateria e outro alto-falante. É isso
 * que faz uma estação não soar como a outra. Os instrumentos e as baterias
 * moram no src/audio/radio.js (INSTRUMENTOS, KITS).
 *   falante: [passa-alta, passa-baixa, saturação] do som da estação
 *   eco: quanto o eco realimenta
 */
export const BANDAS = {
  // baile de CTG ligado na tomada: gaita, lead de fliperama, bateria eletrônica
  baile: {
    principal: 'gaita', solo: 'quadrada', acomp: 'gaitaMao', baixo: 'baixoSynth',
    pad: 'padSerra', arpejo: 'arpQuadrada', kit: 'eletronica',
    falante: [110, 6500, 1.6], eco: 0.3,
  },
  // estrada de noite: violão, synth sonhador, sino, leguero e chocalho, muito eco
  noturna: {
    principal: 'violao', solo: 'leadNoite', acomp: 'violaoAbafado', baixo: 'baixoRedondo',
    pad: 'padEscuro', arpejo: 'arpSino', kit: 'noturna',
    falante: [90, 5200, 1.3], eco: 0.45,
  },
  // roda do litoral numa AM chiada: rabeca, viola, pandeiro, triângulo e 8 bits
  litoral: {
    principal: 'rabeca', solo: 'chip', acomp: 'violaRasgueado', baixo: 'baixoRedondo',
    pad: null, arpejo: 'arpChip', kit: 'litoral',
    falante: [260, 4300, 2.2], eco: 0.2,
  },
}

/**
 * O desenho de cada ritmo, por compasso. Tudo em tempos a partir do começo
 * do compasso. baixo: [tempo, grau, duração] — grau R (tônica), 5 (quinta),
 * 8 (tônica uma oitava acima), 3 (terça). acomp: [tempo, duração] — a mão
 * esquerda da gaita picando o acorde.
 */
export const RITMOS = {
  // 2/4 ligeiro: baixo "tum—tu-tum", gaita picando no contratempo
  vanerao: {
    compasso: 2,
    bumbo: [0, 1],
    caixa: [1],
    chimbal: [0.5, 1.5],
    chimbalFraco: [0.25, 0.75, 1.25, 1.75],
    baixo: [[0, 'R', 0.6], [0.75, '5', 0.22], [1, 'R', 0.45], [1.5, '5', 0.45]],
    acomp: [[0.5, 0.22], [1.25, 0.15], [1.5, 0.22]],
  },
  // 3/4 de baile: tônica no um, acorde no dois e no três, palma no três
  rancheira: {
    compasso: 3,
    bumbo: [0],
    caixa: [2],
    chimbal: [1, 2],
    chimbalFraco: [0.5, 1.5, 2.5],
    baixo: [[0, 'R', 0.9]],
    baixoAlterna: true,           // compasso par: quinta no lugar da tônica
    acomp: [[1, 0.35], [2, 0.35]],
  },
  // 2/4 em 3-3-2: o bordão do violão e o bombo leguero marcando junto
  milonga: {
    compasso: 2,
    bumbo: [0],
    leguero: [0, 0.75, 1.5],
    aro: [1],
    chimbalFraco: [0, 0.5, 1, 1.5],
    baixo: [[0, 'R', 0.7], [0.75, '5', 0.7], [1.5, '8', 0.45]],
    acomp: [[0.75, 0.3], [1.5, 0.3]],
    menor: true,
  },
  // sesquiáltera: a gaita em 3/4 por cima do baixo e do leguero em 6/8
  chamame: {
    compasso: 3,
    bumbo: [0],
    leguero: [0, 1.5],
    aro: [1, 2],
    chimbalFraco: [0.5, 1.5, 2.5],
    baixo: [[0, 'R', 1.4], [1.5, '5', 1.4]],
    acomp: [[1, 0.3], [2, 0.3]],
  },
  // 2/4 balanceado: contratempo atrasado (swing), caixa no dois
  xote: {
    compasso: 2,
    bumbo: [0, 1],
    caixa: [1],
    chimbal: [0, 0.5, 1, 1.5],
    baixo: [[0, 'R', 0.45], [1, '5', 0.45]],
    acomp: [[0.5, 0.25], [1.5, 0.25]],
    aro: [0.5, 1.5],
    swing: 0.09,
  },
}

export const MUSICAS = {
  // ------------------------------------------------ CHIMARRÃO FM
  vaneraoDaFreeway: {
    nome: 'Vanerão da Freeway',
    origem: 'vanerão · melodia do jogo',
    ritmo: 'vanerao', bpm: 132,
    partes: {
      A: {
        acordes: 'G | G | D7 | D7 | D7 | D7 | G | G',
        melodia: `D5:.5 B4:.25 D5:.25 G5:.5 F#5:.5 | E5:.5 D5:.5 B4:1 |
                  C5:.5 A4:.25 C5:.25 F#5:.5 E5:.5 | D5:.5 C5:.5 A4:1 |
                  A4:.25 B4:.25 C5:.5 D5:.5 E5:.5 | F#5:.5 E5:.5 D5:.5 C5:.5 |
                  B4:.5 D5:.5 G5:.5 B4:.5 | G4:1 -:1`,
      },
      B: {
        acordes: 'C | C | G | E7 | Am | D7 | G | G',
        melodia: `E5:.5 G5:.5 E5:.5 C5:.5 | E5:.75 D5:.25 C5:1 |
                  D5:.5 B4:.25 D5:.25 G5:1 | G#4:.5 B4:.5 E5:.5 D5:.5 |
                  C5:.5 A4:.5 E5:.5 C5:.5 | D5:.5 F#5:.5 A5:.5 F#5:.5 |
                  G5:.5 D5:.25 B4:.25 G4:.5 B4:.5 | G4:1.5 -:.5`,
      },
    },
    forma: 'intro:nada:leve A A B B A:solo A:dobra B:solo B:dobra A A:dobra fim',
  },

  vaneiraDoUno: {
    nome: 'Vaneira do Uno',
    origem: 'vaneira · melodia do jogo',
    ritmo: 'vanerao', bpm: 140,
    partes: {
      A: {
        acordes: 'A | A | E7 | E7 | E7 | E7 | A | A',
        melodia: `E5:.25 F#5:.25 E5:.25 C#5:.25 A4:.5 C#5:.5 | E5:.5 A5:.5 G#5:.5 F#5:.5 |
                  E5:.25 F#5:.25 E5:.25 D5:.25 B4:.5 D5:.5 | G#5:.5 B5:.5 G#5:1 |
                  B4:.25 C#5:.25 D5:.5 E5:.5 G#5:.5 | B5:.5 A5:.5 G#5:.5 E5:.5 |
                  C#5:.5 E5:.5 A5:.5 C#5:.5 | A4:1 -:1`,
      },
      B: {
        acordes: 'D | D | A | A | B7 | E7 | A | A',
        melodia: `F#5:.5 D5:.5 A4:.5 D5:.5 | F#5:.75 E5:.25 D5:1 |
                  E5:.5 C#5:.5 A4:.5 C#5:.5 | E5:.75 D5:.25 C#5:1 |
                  D#5:.5 F#5:.5 A5:.5 F#5:.5 | G#5:.5 E5:.5 D5:.5 B4:.5 |
                  C#5:.5 E5:.25 C#5:.25 A4:.5 E4:.5 | A4:1.5 -:.5`,
      },
    },
    forma: 'intro:nada:so A A B B A:dobra A:solo B:solo B:dobra A A:dobra fim',
  },

  rancheiraDoPedagio: {
    nome: 'Rancheira do Pedágio',
    origem: 'rancheira · melodia do jogo',
    ritmo: 'rancheira', bpm: 168,
    partes: {
      A: {
        acordes: 'D | D | A7 | A7 | A7 | A7 | D | D',
        melodia: `F#4:1 A4:1 D5:1 | F#5:1.5 E5:.5 D5:1 |
                  C#5:1 E5:1 A5:1 | G5:2 -:1 |
                  E5:1 C#5:.5 E5:.5 G5:1 | F#5:1 E5:1 C#5:1 |
                  D5:1 F#5:.5 E5:.5 D5:1 | D5:2 -:1`,
      },
      B: {
        acordes: 'G | G | D | D | E7 | E7 | A7 | A7',
        melodia: `B4:1 D5:1 G5:1 | B5:1.5 A5:.5 G5:1 |
                  F#5:1 D5:1 A4:1 | D5:2 -:1 |
                  E5:1 G#5:1 B5:1 | D6:1.5 B5:.5 G#5:1 |
                  A5:1 G5:1 E5:1 | C#5:2 A4:1`,
      },
    },
    forma: 'intro:nada:leve A A B B A:solo A B:dobra B:solo A:dobra A:dobra fim',
  },

  // ------------------------------------------------ MINUANO FM
  milongaDoMinuano: {
    nome: 'Milonga do Minuano',
    origem: 'milonga · melodia do jogo',
    ritmo: 'milonga', bpm: 92,
    partes: {
      A: {
        acordes: 'Em | Em | B7 | B7 | B7 | B7 | Em | Em',
        melodia: `B4:.75 B4:.75 E5:.5 | G5:.75 F#5:.25 E5:1 |
                  D#5:.75 F#5:.75 A5:.5 | G5:.75 F#5:.25 F#5:1 |
                  A5:.75 G5:.75 F#5:.5 | E5:.75 D#5:.25 C5:.5 B4:.5 |
                  E5:.75 G5:.75 B5:.5 | E5:1.5 -:.5`,
      },
      B: {
        acordes: 'Am | Am | Em | Em | C | B7 | Em | Em',
        melodia: `C5:.75 E5:.75 A5:.5 | A5:.75 G5:.25 E5:1 |
                  G5:.75 F#5:.75 E5:.5 | B4:1.5 -:.5 |
                  C5:.5 E5:.5 G5:.5 E5:.5 | D#5:.75 F#5:.25 A5:.5 F#5:.5 |
                  G5:.75 F#5:.25 E5:.5 D#5:.5 | E5:2`,
      },
    },
    forma: 'intro:nada:so A:principal:leve A B B A:solo B:solo A:dobra B:dobra A:principal:leve fim',
  },

  milongaDoFarol: {
    nome: 'Milonga do Farol',
    origem: 'milonga · melodia do jogo',
    ritmo: 'milonga', bpm: 88,
    partes: {
      A: {
        acordes: 'Dm | Dm | A7 | A7 | A7 | A7 | Dm | Dm',
        melodia: `A4:.75 D5:.75 F5:.5 | A5:.75 G5:.25 F5:1 |
                  E5:.75 G5:.75 Bb5:.5 | A5:1.5 -:.5 |
                  C#5:.75 E5:.75 G5:.5 | F5:.75 E5:.25 D5:.5 C#5:.5 |
                  D5:.75 F5:.75 A5:.5 | D5:2`,
      },
      B: {
        acordes: 'Gm | Gm | Dm | Dm | Bb | A7 | Dm | Dm',
        melodia: `Bb4:.75 D5:.75 G5:.5 | Bb5:.75 A5:.25 G5:1 |
                  F5:.75 A5:.75 D6:.5 | A5:1.5 -:.5 |
                  D5:.5 F5:.5 Bb5:.5 F5:.5 | E5:.75 G5:.25 C#5:.5 E5:.5 |
                  F5:.75 E5:.25 D5:.5 C#5:.5 | D5:2`,
      },
    },
    forma: 'intro:nada:so A:principal:leve A B B A:solo A:dobra B:dobra B:solo A:principal:leve fim',
  },

  chamameDaLagoa: {
    nome: 'Chamamé da Lagoa dos Barros',
    origem: 'chamamé · melodia do jogo',
    ritmo: 'chamame', bpm: 104,
    partes: {
      A: {
        acordes: 'Am | Dm | G7 | C | F | Dm | E7 | Am',
        melodia: `E5:1.5 C5:1.5 | D5:1 F5:1 A5:1 |
                  G5:1.5 F5:1.5 | E5:2 -:1 |
                  A4:1 C5:1 F5:1 | F5:1.5 E5:.5 D5:1 |
                  B4:1 G#4:1 E5:1 | A4:2 -:1`,
      },
      B: {
        acordes: 'C | G7 | C | E7 | Am | Dm | E7 | Am',
        melodia: `G5:1.5 E5:1.5 | F5:1 D5:1 B4:1 |
                  C5:1.5 E5:1.5 | D5:1 B4:1 G#4:1 |
                  A4:1.5 C5:1.5 | F5:1 E5:1 D5:1 |
                  E5:1.5 G#5:1.5 | A5:2 -:1`,
      },
    },
    forma: 'intro:nada:so A A B B A:solo A:dobra B:dobra B:solo A A:principal:leve fim',
  },

  // ------------------------------------------------ RÁDIO RATOEIRA
  xoteDaIlha: {
    nome: 'Xote da Ilha',
    origem: 'xote · melodia do jogo',
    ritmo: 'xote', bpm: 108,
    partes: {
      A: {
        acordes: 'F | F | C7 | C7 | C7 | C7 | F | F',
        melodia: `C5:.75 A4:.25 C5:.75 F5:.25 | A5:.75 G5:.25 F5:1 |
                  E5:.75 G5:.25 Bb5:.75 G5:.25 | E5:1 C5:1 |
                  G4:.75 Bb4:.25 C5:.75 E5:.25 | G5:.75 F5:.25 E5:.5 D5:.5 |
                  C5:.75 F5:.25 A5:.75 F5:.25 | F5:1.5 -:.5`,
      },
      B: {
        acordes: 'Bb | Bb | F | F | G7 | C7 | F | F',
        melodia: `D5:.75 F5:.25 Bb5:1 | A5:.75 G5:.25 F5:.5 D5:.5 |
                  C5:.75 F5:.25 A5:1 | G5:.75 F5:.25 C5:1 |
                  B4:.75 D5:.25 G5:.75 F5:.25 | E5:.75 G5:.25 Bb5:.5 G5:.5 |
                  A5:.75 G5:.25 F5:.5 C5:.5 | F5:2`,
      },
    },
    forma: 'intro:nada:leve A A B B A:solo A:dobra B:solo B:dobra A A:dobra fim',
  },

  xoteDoBoiDeMamao: {
    nome: 'Xote do Boi de Mamão',
    origem: 'xote · melodia do jogo',
    ritmo: 'xote', bpm: 112,
    partes: {
      A: {
        acordes: 'G | G | C | C | D7 | D7 | G | G',
        melodia: `B4:.75 D5:.25 G5:.75 D5:.25 | B5:.75 A5:.25 G5:1 |
                  E5:.75 G5:.25 C6:.75 G5:.25 | E5:1 C5:1 |
                  D5:.75 F#5:.25 A5:.75 C6:.25 | B5:.75 A5:.25 F#5:.5 D5:.5 |
                  G5:.75 B5:.25 D6:.75 B5:.25 | G5:1.5 -:.5`,
      },
      B: {
        acordes: 'Em | Em | Am | Am | D7 | D7 | G | G',
        melodia: `E5:.75 G5:.25 B5:1 | A5:.75 G5:.25 E5:1 |
                  C5:.75 E5:.25 A5:1 | G5:.75 E5:.25 C5:1 |
                  A4:.75 D5:.25 F#5:.75 A5:.25 | C6:.75 A5:.25 F#5:.5 A5:.5 |
                  G5:.75 D5:.25 B4:.5 D5:.5 | G4:2`,
      },
    },
    forma: 'intro:nada:so A A B B A:dobra A:solo B:solo B:dobra A A:dobra fim',
  },

  ratoeiraDaLagoa: {
    nome: 'Ratoeira da Lagoa',
    origem: 'valsinha de roda · melodia do jogo',
    ritmo: 'rancheira', bpm: 138,
    partes: {
      A: {
        acordes: 'C | C | G7 | G7 | G7 | G7 | C | C',
        melodia: `G4:1 C5:1 E5:1 | E5:1.5 D5:.5 C5:1 |
                  B4:1 D5:1 G5:1 | F5:2 -:1 |
                  D5:1 F5:1 G5:1 | B5:1.5 A5:.5 G5:1 |
                  E5:1 G5:.5 F5:.5 E5:1 | C5:2 -:1`,
      },
      B: {
        acordes: 'F | F | C | C | D7 | D7 | G7 | G7',
        melodia: `A4:1 C5:1 F5:1 | A5:1.5 G5:.5 F5:1 |
                  E5:1 G5:1 C6:1 | G5:2 -:1 |
                  F#5:1 D5:1 A4:1 | C5:1.5 D5:.5 F#5:1 |
                  G5:1 F5:1 D5:1 | B4:2 G4:1`,
      },
    },
    forma: 'intro:nada:leve A:principal:leve A B B A:solo A:dobra B:dobra B:solo A A:principal:leve fim',
  },
}

/**
 * As estações, na ordem do botão. O nome é inventado (nenhuma rádio de
 * verdade); `fala` é a vinheta do locutor quando sintoniza.
 */
export const ESTACOES = [
  {
    id: 'chimarrao', nome: 'CHIMARRÃO FM', freq: '98,1',
    jeito: 'vanerão e rancheira', banda: 'baile',
    musicas: ['vaneraoDaFreeway', 'vaneiraDoUno', 'rancheiraDoPedagio'],
  },
  {
    id: 'minuano', nome: 'MINUANO FM', freq: '91,7',
    jeito: 'milonga e chamamé', banda: 'noturna',
    musicas: ['milongaDoMinuano', 'milongaDoFarol', 'chamameDaLagoa'],
  },
  {
    id: 'ratoeira', nome: 'RÁDIO RATOEIRA', freq: '104,3',
    jeito: 'xote e roda do litoral', banda: 'litoral',
    musicas: ['xoteDaIlha', 'xoteDoBoiDeMamao', 'ratoeiraDaLagoa'],
  },
]
