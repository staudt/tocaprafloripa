/**
 * Etapa 3 — Maquiné → Torres.
 * Sai da parada de barriga cheia, sobe a serra no meio do bananal, fura o
 * Morro Alto pelo túnel, desce pra planície ao lado da Lagoa dos Quadros e —
 * em vez de seguir reto pra Torres — o pai entra em Tramandaí "pra mostrar o
 * mar": beira-mar com plataforma de pesca, guarita e guarda-sol, a barra do
 * rio, a Estrada do Mar entre a duna e a lagoa, e Torres no fim da tarde, com
 * as torres de basalto, a Ilha dos Lobos, o Morro do Farol e os balões. Acaba
 * cruzando o Mampituba, na divisa com Santa Catarina.
 *
 * Segmento: { len, curva, subida } — ver etapa1.js.
 */

const PI = Math.PI

// o túnel do Morro Alto: o meio dele, e as bocas (o tubo é reto e chato)
const TUNEL = { s: 4325, comp: 400 }
const BOCA = TUNEL.s - TUNEL.comp / 2, SAIDA = TUNEL.s + TUNEL.comp / 2

export const etapa3 = {
  id: 'maquine-torres',
  nome: 'MAQUINÉ → TORRES',
  nomeCurto: 'LITORAL',
  semente: 3131,
  horaInicial: 13.3,         // sai da parada depois do almoço
  horaFinal: 17.8,           // chega em Torres com o sol baixando
  comecaEm: 0,

  cartaoFim: {
    titulo: 'Santa Catarina',
    sub: 'o Uno atravessou a divisa',
    subFinal: 'pôr do sol em Torres · a viagem continua na próxima versão',
  },

  // pancada de verão no meio da Estrada do Mar: vem e passa
  clima: [
    { de: 16100, ate: 17500, chuva: 0.7, rampa: 300 },
  ],

  // dentro dele o clima apaga o céu e o farol acende sozinho
  tuneis: [{ de: BOCA, ate: SAIDA }],

  marcos: [
    { s: 0, nome: 'MAQUINÉ' },
    { s: 3900, nome: 'TÚNEL' },
    { s: 8900, nome: 'TRAMANDAÍ' },
    { s: 13650, nome: 'PRAIAS' },
    { s: 19600, nome: 'TORRES' },
    { s: 23100, nome: 'DIVISA' },
  ],

  entradas: [
    { s: 120, titulo: 'Maquiné', sub: 'DE BARRIGA CHEIA' },
    { s: 3950, titulo: 'Morro Alto', sub: 'ACENDE O FAROL' },
    { s: 5650, titulo: 'Lagoa dos Quadros', sub: 'TAMBÉM NÃO É O MAR' },
    { s: 8950, titulo: 'Tramandaí', sub: 'O PAI QUIS MOSTRAR O MAR' },
    { s: 13700, titulo: 'Estrada do Mar', sub: 'DUNA, CASA, DUNA, GUARITA' },
    { s: 19650, titulo: 'Torres', sub: 'ONDE O RS VIRA PEDRA' },
    { s: 23150, titulo: 'Rio Mampituba', sub: 'DIVISA RS · SC' },
  ],

  aguas: [
    // a Lagoa dos Quadros, grande, à esquerda na descida do morro
    { nome: 'lagoaDosQuadros', lado: 'esq', de: 5700, ate: 8100, tipo: 'lago', largura: 2600, rampa: 420,
      off: [[5700, 320], [6300, 70], [7400, 80], [8100, 320]] },
    // o mar, à direita, de Tramandaí até a divisa. A praia é a areia entre a
    // pista e a beira; na barra do rio e no Mampituba a água chega na ponte
    { nome: 'atlantico', lado: 'dir', de: 9500, ate: 24300, tipo: 'mar', largura: 3200, rampa: 300, praia: true,
      off: [[9500, 260], [9950, 72], [13100, 72], [13230, 16], [13380, 16], [13520, 90],
        [14100, 175], [19300, 175], [19800, 95], [21000, 90], [22300, 100], [23150, 70],
        [23300, 16], [23500, 16], [23700, 90], [24300, 90]] },
    // o Rio Tramandaí, chegando na barra pela esquerda
    { nome: 'rioTramandai', lado: 'esq', de: 13120, ate: 13490, tipo: 'rio', largura: 900, rampa: 90, off: 16 },
    // a Lagoa Itapeva, comprida, à esquerda antes de Torres
    { nome: 'lagoaItapeva', lado: 'esq', de: 16400, ate: 19100, tipo: 'lago', largura: 2400, rampa: 400,
      off: [[16400, 320], [16900, 130], [18600, 150], [19100, 320]] },
    // o Mampituba, chegando na foz pela esquerda
    { nome: 'mampituba', lado: 'esq', de: 23200, ate: 23590, tipo: 'rio', largura: 1100, rampa: 90, off: 16 },
  ],

  zonas: [
    // serra de Maquiné: duas faixas, curva atrás de curva, bananal e mata
    { ate: 3900, tema: 'maquine', chao: 0x4f7a3a, relevo: 0.8, morros: 1.4, largura: 5.0,
      acostamento: 2.2, guardrail: true,
      transito: 0.9, transitoMax: 9, transitoRitmo: 0.9, faixas: 2,
      frota: { caminhao: 4, kombi: 2, fusca: 2, chevette: 1, brasilia: 1 },
      conversa: 'serra' },

    // o túnel: chão chato, que o tubo é reto e o rail passa por dentro dele
    { ate: SAIDA + 200, tema: 'tunel', chao: 0x4f7a3a, relevo: 0.05, morros: 1.2, largura: 5.0,
      acostamento: 2.0, guardrail: true,
      transito: 0.8, transitoMax: 8, transitoRitmo: 0.95, faixas: 2,
      frota: { caminhao: 4, kombi: 2, fusca: 2, chevette: 1, brasilia: 1 },
      conversa: 'serra' },

    // a planície e a Lagoa dos Quadros: depois do almoço todo mundo amolece
    { ate: 8900, tema: 'quadros', chao: 0x6f9a48, relevo: 0.18, morros: 0.6, largura: 5.0,
      acostamento: 3.0, guardrail: true,
      transito: 1.2, transitoMax: 10, transitoRitmo: 1.0, faixas: 2,
      frota: { kombi: 3, fusca: 2, brasilia: 2, chevette: 2, caminhao: 2, opala: 1 },
      conversa: 'quadros' },

    // entrando em Tramandaí: rua de casa de veraneio
    { ate: 9900, tema: 'tramandai', chao: 0x8c8a68, relevo: 0.05, morros: 0.1, largura: 5.0,
      acostamento: 3.0, guardrail: true,
      transito: 1.8, transitoMax: 13, transitoRitmo: 0.75, faixas: 2,
      frota: { kombi: 3, fusca: 3, brasilia: 2, chevette: 2, opala: 1, caminhao: 1 },
      conversa: 'litoral' },

    // a beira-mar de Tramandaí: três faixas, calçadão, a praia do lado
    { ate: 13650, tema: 'orla', chao: 0xc9b98a, relevo: 0.03, morros: 0.05, largura: 7.5,
      acostamento: 3.2, guardrail: true,
      transito: 2.2, transitoMax: 16, transitoRitmo: 0.8, faixas: 3,
      frota: { kombi: 3, fusca: 3, brasilia: 2, chevette: 2, opala: 2, caminhao: 1 },
      conversa: 'litoral' },

    // a Estrada do Mar: duna à direita, casa e lagoa à esquerda, andando bem
    { ate: 19600, tema: 'praias', chao: 0x8d9a5c, relevo: 0.15, morros: 0.1, largura: 5.0,
      acostamento: 2.8, guardrail: true,
      transito: 1.5, transitoMax: 13, transitoRitmo: 1.1, faixas: 2,
      frota: { kombi: 3, fusca: 3, brasilia: 2, chevette: 2, opala: 2, caminhao: 1 },
      conversa: 'litoral' },

    // Torres: beira-mar de novo, com as pedras e o morro do farol
    { ate: 99999, tema: 'torres', chao: 0x82925c, relevo: 0.12, morros: 0.35, largura: 7.5,
      acostamento: 3.2, guardrail: true,
      transito: 1.9, transitoMax: 15, transitoRitmo: 0.85, faixas: 3,
      frota: { kombi: 3, fusca: 2, brasilia: 2, chevette: 2, opala: 2, caminhao: 1 },
      conversa: 'torres' },
  ],

  cenario: [
    // ============================ MAQUINÉ (0 – 3900)
    { prop: 'paradaMaquine', s: 40, lado: 'dir', off: 62, giro: -PI / 2 },
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 1000, ate: 24000 },
    { prop: 'placaRodovia', s: 260, lado: 'dir', off: 15,
      texto: { linhas: ['BR-101 · Torres ↑', 'Tramandaí ↗'] } },
    { prop: 'morroMata', lado: 'esq', off: 380, espalha: 160, cada: 240, de: 0, ate: 3500,
      escala: [1.4, 2.0], chance: 0.9 },
    { prop: 'morroMata', lado: 'dir', off: 520, espalha: 200, cada: 380, de: 0, ate: 3500,
      escala: [0.8, 1.2], chance: 0.6 },
    { prop: 'bananeira', lado: 'ambos', off: 25, espalha: 40, cada: 14, de: 200, ate: 3400,
      jitter: 0.6, chance: 0.65, giroAleatorio: true },
    { prop: 'arvore', lado: 'ambos', off: 34, espalha: 30, cada: 50, de: 0, ate: 3700,
      escala: [0.8, 1.15], chance: 0.5, giroAleatorio: true },
    { prop: 'bancaBanana', s: 1300, lado: 'esq', off: 14, giro: PI / 2 },
    { prop: 'outdoor', s: 2400, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['MEL · CACHAÇA · SALAME', 'PRODUTO COLONIAL'],
               fundo: '#6b3d1f', cor: '#fff3d6', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 3420, lado: 'dir', off: 15,
      texto: { linhas: ['TÚNEL 700 m', 'ACENDA O FAROL'] } },

    // ============================ O TÚNEL DO MORRO ALTO
    { prop: 'tunel', s: TUNEL.s, lado: 'centro', off: 0, params: { meia: 9, comp: TUNEL.comp },
      marco: 'tunel',
      texto: { estilo: 'outdoor', linhas: ['TÚNEL MORRO ALTO', 'BR-101'],
               fundo: '#2b2f33', cor: '#f2f2ea', cor2: '#ffd21e' } },

    // ============================ LAGOA DOS QUADROS (4700 – 8900)
    { prop: 'arvore', lado: 'ambos', off: 40, espalha: 40, cada: 70, de: SAIDA + 120, ate: 5800,
      escala: [0.8, 1.2], chance: 0.6, giroAleatorio: true },
    { prop: 'palmeira', lado: 'ambos', off: 28, espalha: 12, cada: 150, de: 5000, ate: 8800,
      escala: [0.7, 0.95], chance: 0.5 },
    { prop: 'junco', lado: 'esq', off: 76, espalha: 18, cada: 10, de: 6200, ate: 7600,
      jitter: 0.6, chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'garca', lado: 'esq', off: 84, espalha: 20, cada: 140, de: 6300, ate: 7500,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'barco', lado: 'esq', off: 190, espalha: 120, cada: 230, de: 6200, ate: 7700,
      chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'barco', s: 6900, lado: 'esq', off: 120, giro: 0.7, agua: true, marco: 'barcoQuadros' },
    { prop: 'cerca', lado: 'dir', off: 22, cada: 8, de: 5200, ate: 8300, apontaPista: true },
    { prop: 'vaca', lado: 'dir', off: 55, espalha: 60, cada: 80, de: 5300, ate: 8200,
      chance: 0.45, giroAleatorio: true },
    { prop: 'arvore', lado: 'dir', off: 90, espalha: 70, cada: 130, de: 5300, ate: 8400,
      escala: [1.0, 1.4], chance: 0.6, giroAleatorio: true },
    { prop: 'eucalipto', lado: 'dir', off: 200, espalha: 4, cada: 12, de: 7000, ate: 7900,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'casebre', lado: 'dir', off: 120, espalha: 40, cada: 700, de: 5400, ate: 8400,
      chance: 0.7, fachadaPraPista: true },
    { prop: 'outdoor', s: 7300, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['FESTA DO PEIXE', 'TRAMANDAÍ'],
               fundo: '#1f5f8c', cor: '#ffffff', cor2: '#7df0ff' } },
    { prop: 'placaRodovia', s: 7950, lado: 'dir', off: 15,
      texto: { linhas: ['Torres ↑ 60 km', 'Tramandaí → 20 km'] } },
    { prop: 'posto', s: 8300, lado: 'esq', off: 30, giro: PI / 2 },

    // ============================ TRAMANDAÍ (8900 – 13650)
    { prop: 'casaVeraneio', lado: 'ambos', off: 22, espalha: 5, cada: 24, de: 8800, ate: 9850,
      jitter: 0.3, fachadaPraPista: true, chance: 0.75 },
    { prop: 'arvore', lado: 'ambos', off: 17, espalha: 2, cada: 60, de: 8800, ate: 9850,
      escala: [0.6, 0.85], chance: 0.5, giroAleatorio: true },
    { prop: 'poste', lado: 'ambos', off: 13.5, cada: 56, de: 8800, ate: 13100, apontaPista: true },
    { prop: 'posteLuz', lado: 'esq', off: 14.5, cada: 110, de: 9900, ate: 13100, apontaPista: true },

    // a beira-mar: prédio de veraneio à esquerda, calçadão e areia à direita
    { prop: 'casaVeraneio', lado: 'esq', off: 23, espalha: 4, cada: 26, de: 9900, ate: 13000,
      jitter: 0.3, fachadaPraPista: true, chance: 0.4 },
    { prop: 'predioAnos70', lado: 'esq', off: 42, espalha: 10, cada: 44, de: 9950, ate: 13000,
      jitter: 0.5, fachadaPraPista: true, chance: 0.6 },
    { prop: 'predio', lado: 'esq', off: 80, espalha: 30, cada: 50, de: 9950, ate: 13000,
      jitter: 0.6, giroAleatorio: true, chance: 0.6 },
    { prop: 'palmeira', lado: 'dir', off: 16, cada: 36, de: 9950, ate: 13050, escala: [0.85, 1.1], chance: 0.85 },
    { prop: 'quiosque', lado: 'dir', off: 24, cada: 240, de: 10000, ate: 13000,
      jitter: 0.3, fachadaPraPista: true, chance: 0.8 },
    { prop: 'guardaSois', lado: 'dir', off: 46, espalha: 14, cada: 60, de: 9980, ate: 10950, chance: 0.75 },
    { prop: 'guardaSois', lado: 'dir', off: 46, espalha: 14, cada: 60, de: 11450, ate: 13000, chance: 0.75 },
    { prop: 'guarita', lado: 'dir', off: 58, cada: 420, de: 10100, ate: 13000 },
    { prop: 'outdoor', s: 10300, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['PICOLÉ · MILHO · PASTEL', 'NA BEIRA DA PRAIA'],
               fundo: '#e8a21c', cor: '#3a1f0c', cor2: '#ffffff' } },
    { prop: 'plataformaPesca', s: 11200, lado: 'dir', off: 52, agua: true, marco: 'plataformaPesca' },
    { prop: 'outdoor', s: 12100, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['SALVA-VIDAS', 'NADE PERTO DA GUARITA'],
               fundo: '#c8262b', cor: '#ffffff', cor2: '#ffd21e' } },

    // a barra do rio: ponte, barquinho voltando, garça
    { prop: 'placaRodovia', s: 12950, lado: 'dir', off: 16,
      texto: { linhas: ['BARRA DO RIO', 'Tramandaí · Imbé'] } },
    { prop: 'ponteRio', s: 13300, lado: 'centro', off: 0, params: { largura: 10.7 }, marco: 'barraTramandai' },
    { prop: 'barco', lado: 'esq', off: 70, espalha: 50, cada: 45, de: 13200, ate: 13420,
      chance: 0.8, giroAleatorio: true, agua: true },
    { prop: 'barco', s: 13290, lado: 'dir', off: 60, giro: 1.2, agua: true },
    { prop: 'garca', lado: 'esq', off: 40, espalha: 20, cada: 60, de: 13200, ate: 13420,
      chance: 0.7, giroAleatorio: true, agua: true },

    // ============================ ESTRADA DO MAR (13650 – 19600)
    { prop: 'poste', lado: 'esq', off: 12, cada: 64, de: 13500, ate: 19600, apontaPista: true },
    { prop: 'duna', lado: 'dir', off: 52, espalha: 24, cada: 70, de: 13700, ate: 19400,
      chance: 0.6, giroAleatorio: true },
    { prop: 'duna', lado: 'dir', off: 118, espalha: 20, cada: 90, de: 13700, ate: 19400,
      chance: 0.45, giroAleatorio: true },
    { prop: 'capim', lado: 'dir', off: 22, espalha: 10, cada: 18, de: 13700, ate: 19400,
      chance: 0.6, giroAleatorio: true },
    { prop: 'casaVeraneio', lado: 'esq', off: 26, espalha: 30, cada: 55, de: 13700, ate: 19400,
      jitter: 0.5, fachadaPraPista: true, chance: 0.5 },
    { prop: 'casaVeraneio', lado: 'dir', off: 30, espalha: 6, cada: 160, de: 13800, ate: 19300,
      jitter: 0.4, fachadaPraPista: true, chance: 0.35 },
    { prop: 'palmeira', lado: 'esq', off: 20, espalha: 4, cada: 110, de: 13700, ate: 19400,
      escala: [0.8, 1.05], chance: 0.5 },
    { prop: 'guarita', lado: 'dir', off: 152, cada: 520, de: 13900, ate: 19300 },
    { prop: 'guardaSois', lado: 'dir', off: 145, espalha: 8, cada: 260, de: 14000, ate: 19300, chance: 0.55 },
    { prop: 'junco', lado: 'esq', off: 140, espalha: 14, cada: 14, de: 17000, ate: 18500,
      jitter: 0.6, chance: 0.5, giroAleatorio: true, agua: true },
    { prop: 'barco', lado: 'esq', off: 300, espalha: 150, cada: 400, de: 17000, ate: 18600,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'outdoor', s: 14500, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['IMBÉ · CAPÃO · ATLÂNTIDA', 'TUDO PRAIA'],
               fundo: '#1f8c8c', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'outdoor', s: 16700, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['ALUGA-SE CASA', 'TEMPORADA · 6 PESSOAS'],
               fundo: '#2f6b3a', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 18900, lado: 'esq', off: 15,
      texto: { linhas: ['Torres 6 km', 'Santa Catarina ↑'] } },

    // ============================ TORRES (19600 – fim)
    { prop: 'posteLuz', lado: 'ambos', off: 14.5, cada: 110, de: 19700, ate: 23150, apontaPista: true },
    { prop: 'palmeira', lado: 'dir', off: 16, cada: 42, de: 19750, ate: 23100, escala: [0.85, 1.1], chance: 0.7 },
    { prop: 'casaVeraneio', lado: 'esq', off: 23, espalha: 4, cada: 28, de: 19650, ate: 23100,
      jitter: 0.3, fachadaPraPista: true, chance: 0.45 },
    { prop: 'predioAnos70', lado: 'esq', off: 44, espalha: 10, cada: 52, de: 20100, ate: 23000,
      jitter: 0.5, fachadaPraPista: true, chance: 0.5 },
    { prop: 'predio', lado: 'esq', off: 82, espalha: 30, cada: 55, de: 20100, ate: 23000,
      jitter: 0.6, giroAleatorio: true, chance: 0.55 },
    { prop: 'quiosque', lado: 'dir', off: 24, cada: 280, de: 19800, ate: 23000,
      jitter: 0.3, fachadaPraPista: true, chance: 0.7 },
    // areia ocupada, menos onde a pedra chega na água
    { prop: 'guardaSois', lado: 'dir', off: 60, espalha: 10, cada: 80, de: 19800, ate: 20380, chance: 0.65 },
    { prop: 'guardaSois', lado: 'dir', off: 58, espalha: 10, cada: 80, de: 20680, ate: 20920, chance: 0.65 },
    { prop: 'guardaSois', lado: 'dir', off: 60, espalha: 10, cada: 80, de: 21180, ate: 21760, chance: 0.65 },
    { prop: 'guardaSois', lado: 'dir', off: 60, espalha: 10, cada: 80, de: 22180, ate: 23050, chance: 0.65 },
    { prop: 'guarita', lado: 'dir', off: 72, cada: 480, de: 19850, ate: 20300 },
    { prop: 'guarita', lado: 'dir', off: 72, cada: 480, de: 22250, ate: 23050 },
    { prop: 'outdoor', s: 19900, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['TORRES', 'FESTIVAL DE BALONISMO'],
               fundo: '#c23a2a', cor: '#ffffff', cor2: '#ffd21e' } },

    // as torres, a ilha e o morro do farol, do sul pro norte
    { prop: 'torrePedra', s: 20530, lado: 'dir', off: 150, agua: true, params: { alt: 60, raio: 44 },
      marco: 'torreSul' },
    { prop: 'torrePedra', s: 21050, lado: 'dir', off: 138, agua: true, params: { alt: 44, raio: 34 },
      marco: 'torreMeio' },
    { prop: 'ilhaLobos', s: 21300, lado: 'dir', off: 950, agua: true, marco: 'ilhaLobos' },
    { prop: 'morroFarol', s: 21960, lado: 'dir', off: 210, agua: true, marco: 'morroFarol' },
    { prop: 'baloes', s: 22200, lado: 'esq', off: 260, marco: 'baloes' },

    // o Mampituba e a divisa
    { prop: 'bandeiraRS', s: 23080, lado: 'esq', off: 17 },
    { prop: 'placaRodovia', s: 23020, lado: 'dir', off: 16,
      texto: { linhas: ['RIO MAMPITUBA', 'DIVISA RS · SC'] } },
    { prop: 'ponteRio', s: 23400, lado: 'centro', off: 0, params: { largura: 10.7 }, marco: 'ponteMampituba' },
    { prop: 'barco', lado: 'esq', off: 80, espalha: 60, cada: 60, de: 23290, ate: 23510,
      chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'outdoor', s: 23720, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['BEM-VINDO A', 'SANTA CATARINA'],
               fundo: '#b8262b', cor: '#ffffff', cor2: '#ffffff' } },
    { prop: 'casaVeraneio', lado: 'esq', off: 24, espalha: 6, cada: 34, de: 23650, ate: 24250,
      jitter: 0.3, fachadaPraPista: true, chance: 0.6 },
  ],

  segmentos: [
    // ---------- saída da parada, serra de Maquiné ----------
    { len: 300, curva: 0, subida: 0 },
    { len: 420, curva: -1.6, subida: 0.01 },
    { len: 300, curva: 0, subida: 0.02 },
    { len: 450, curva: 2.0, subida: 0.015 },
    { len: 380, curva: -1.2, subida: 0 },
    { len: 420, curva: 1.5, subida: 0.02 },
    { len: 520, curva: -1.4, subida: 0.01 },
    { len: 330, curva: 0.6, subida: 0 },
    // ---------- a reta do túnel (o tubo vai de 4125 a 4525, chato) ----------
    { len: 830, curva: 0, subida: 0.012 },
    { len: 750, curva: 0, subida: 0 },
    // ---------- descida pra planície, Lagoa dos Quadros ----------
    { len: 450, curva: 1.2, subida: -0.02 },
    { len: 400, curva: -0.8, subida: -0.02 },
    { len: 700, curva: 0, subida: -0.008 },
    { len: 800, curva: -0.5, subida: 0 },
    { len: 900, curva: 0.3, subida: 0 },
    { len: 500, curva: 0, subida: 0 },
    { len: 450, curva: 2.2, subida: 0 },         // o pai vira pra Tramandaí
    // ---------- Tramandaí ----------
    { len: 600, curva: 0, subida: 0 },
    { len: 400, curva: -1.6, subida: 0 },        // dobra na beira-mar
    { len: 1500, curva: 0.15, subida: 0 },       // a plataforma lá na frente, à direita
    { len: 900, curva: -0.2, subida: 0 },
    { len: 700, curva: 0.3, subida: 0 },
    { len: 600, curva: 0, subida: 0 },           // a barra, com a ponte
    // ---------- Estrada do Mar ----------
    { len: 400, curva: -1.0, subida: 0 },
    { len: 1200, curva: 0.2, subida: 0 },
    { len: 800, curva: -0.4, subida: 0 },
    { len: 1300, curva: 0.25, subida: 0 },
    { len: 900, curva: -0.3, subida: 0 },
    { len: 1400, curva: 0.15, subida: 0 },
    // ---------- Torres ----------
    { len: 600, curva: -0.6, subida: 0 },
    { len: 700, curva: 0.4, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    { len: 600, curva: -0.8, subida: 0 },
    { len: 700, curva: 0.3, subida: 0 },
    { len: 900, curva: 0, subida: 0 },           // o Mampituba
    { len: 400, curva: 0, subida: 0 },
  ],
}
