/**
 * Etapa 4 — Passo de Torres → Laguna.
 * Santa Catarina já, na BR-101 duplicada, com o sol baixando. O arrozal de
 * Sombrio vai até o paredão da Serra Geral, lá no fundo à esquerda, e a
 * Lagoa do Sombrio aparece à direita. Araranguá tem rio e pedágio; Tubarão,
 * o morro, a termelétrica soltando fumaça e o trem do carvão do lado. Acaba
 * em Laguna na boca da noite: o sambaqui, a Ponte Anita Garibaldi por cima
 * da lagoa, os botos pescando junto com o pessoal da tarrafa e o casario.
 *
 * Pista dupla a etapa inteira: a do outro sentido (`contramao`) fica do
 * outro lado do canteiro.
 *
 * Segmento: { len, curva, subida } — ver etapa1.js.
 */

const PI = Math.PI

// a Ponte Anita Garibaldi: o meio dela e o comprimento (reta e chata)
const PONTE = { s: 20000, comp: 1400 }

// pista de duas faixas, acostamento e canteiro: a mesma conta vale pras pontes
const LARG = 5.0, ACOST = 2.5, CANTEIRO = 3
const CONTRA = (densidade, max) => ({ canteiro: CANTEIRO, faixas: 2, densidade, ritmo: 1.15, max })
const PONTE_RIO = { largura: LARG + ACOST, canteiro: CANTEIRO, contra: LARG }

export const etapa4 = {
  id: 'sombrio-laguna',
  nome: 'PASSO DE TORRES → LAGUNA',
  nomeCurto: 'SUL DE SC',
  semente: 4242,
  horaInicial: 17.8,         // atravessou o Mampituba com o sol baixo
  horaFinal: 20.3,           // chega em Laguna na boca da noite
  comecaEm: 0,

  cartaoFim: {
    titulo: 'Laguna',
    sub: 'o sol se pôs atrás da serra',
    subFinal: 'boca da noite em Laguna · a viagem continua na próxima versão',
  },

  marcos: [
    { s: 0, nome: 'SC' },
    { s: 2600, nome: 'SOMBRIO' },
    { s: 8400, nome: 'ARARANGUÁ' },
    { s: 12700, nome: 'TUBARÃO' },
    { s: 19300, nome: 'LAGUNA' },
  ],

  entradas: [
    { s: 120, titulo: 'Santa Catarina', sub: 'BR-101 DUPLICADA' },
    { s: 2700, titulo: 'Sombrio', sub: 'ARROZ ATÉ A SERRA' },
    { s: 8500, titulo: 'Araranguá', sub: 'RIO, PONTE E PEDÁGIO' },
    { s: 11600, titulo: 'Tubarão', sub: 'NÃO TEM TUBARÃO' },
    { s: 16900, titulo: 'Laguna', sub: 'TERRA DA ANITA' },
    { s: 19350, titulo: 'Ponte Anita Garibaldi', sub: 'POR CIMA DA LAGOA' },
  ],

  aguas: [
    // a Lagoa do Sombrio, à direita, entre o arrozal e o mar
    { nome: 'lagoaDoSombrio', lado: 'dir', de: 4300, ate: 7600, tipo: 'lago', largura: 2400, rampa: 420,
      off: [[4300, 420], [4900, 170], [6900, 170], [7600, 420]] },
    // o Rio Araranguá, atravessando por baixo da ponte
    { nome: 'araranguaDir', lado: 'dir', de: 9020, ate: 9380, tipo: 'rio', largura: 900, rampa: 90, off: 16 },
    { nome: 'araranguaEsq', lado: 'esq', de: 9020, ate: 9380, tipo: 'rio', largura: 900, rampa: 90, off: 24 },
    // o Rio Tubarão
    { nome: 'tubaraoDir', lado: 'dir', de: 14970, ate: 15330, tipo: 'rio', largura: 900, rampa: 90, off: 16 },
    { nome: 'tubaraoEsq', lado: 'esq', de: 14970, ate: 15330, tipo: 'rio', largura: 900, rampa: 90, off: 24 },
    // a lagoa de Laguna: a ponte passa por cima, e à direita ela vai abrindo
    // em direção ao canal, onde pescam os botos
    { nome: 'lagoaSantoAntonio', lado: 'dir', de: 18600, ate: 22700, tipo: 'lago', largura: 2600, rampa: 400,
      off: [[18600, 320], [19100, 16], [20900, 16], [21400, 46], [22000, 60], [22700, 400]] },
    { nome: 'lagoaImarui', lado: 'esq', de: 18600, ate: 21300, tipo: 'lago', largura: 2600, rampa: 400,
      off: [[18600, 320], [19100, 24], [20900, 24], [21300, 320]] },
  ],

  zonas: [
    // recém-chegado: Passo de Torres e o começo do arrozal
    { ate: 2600, tema: 'sc', chao: 0x7a9a55, relevo: 0.1, morros: 0.3, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 2.4, transitoMax: 18, transitoRitmo: 1.15, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 2, caminhao: 3 },
      contramao: CONTRA(2.6, 16),
      conversa: 'sc' },

    // Sombrio: arrozal a perder de vista, a lagoa e a serra lá no fundo
    { ate: 8400, tema: 'sombrio', chao: 0x6f9a48, relevo: 0.06, morros: 0.25, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 2.2, transitoMax: 16, transitoRitmo: 1.2, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 2, caminhao: 3 },
      contramao: CONTRA(2.4, 15),
      conversa: 'sombrio' },

    // Araranguá: rio, cidade e pedágio
    { ate: 11000, tema: 'ararangua', chao: 0x737a58, relevo: 0.08, morros: 0.3, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 3.0, transitoMax: 22, transitoRitmo: 1.0, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 2, caminhao: 3 },
      contramao: CONTRA(3.0, 18),
      conversa: 'sc' },

    // Tubarão: morro, usina, carvão e caminhão
    { ate: 12300, tema: 'tubarao', chao: 0x667a4c, relevo: 0.3, morros: 0.8, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 3.2, transitoMax: 24, transitoRitmo: 1.05, faixas: 2,
      frota: { caminhao: 5, opala: 2, chevette: 2, brasilia: 2, fusca: 1, kombi: 2 },
      contramao: CONTRA(3.2, 20),
      conversa: 'tubarao' },

    // a várzea da usina: chata, que o trilho do carvão é comprido e reto
    { ate: 14300, tema: 'usina', chao: 0x6a7a4c, relevo: 0.02, morros: 0.6, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 3.2, transitoMax: 24, transitoRitmo: 1.05, faixas: 2,
      frota: { caminhao: 5, opala: 2, chevette: 2, brasilia: 2, fusca: 1, kombi: 2 },
      contramao: CONTRA(3.2, 20),
      conversa: 'tubarao' },

    // a cidade e o rio
    { ate: 16500, tema: 'tubarao', chao: 0x667a4c, relevo: 0.2, morros: 0.8, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 3.2, transitoMax: 24, transitoRitmo: 1.05, faixas: 2,
      frota: { caminhao: 5, opala: 2, chevette: 2, brasilia: 2, fusca: 1, kombi: 2 },
      contramao: CONTRA(3.2, 20),
      conversa: 'tubarao' },

    // chegando em Laguna: Jaguaruna, o sambaqui, a lagoa aparecendo
    { ate: PONTE.s - PONTE.comp / 2 - 100, tema: 'laguna', chao: 0x7c9658, relevo: 0.12, morros: 0.5,
      largura: LARG, acostamento: ACOST, guardrail: true,
      transito: 2.6, transitoMax: 20, transitoRitmo: 1.1, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 3, caminhao: 2 },
      contramao: CONTRA(2.6, 16),
      conversa: 'laguna' },

    // a ponte: chão chato, que ela é reta e passa rente à lagoa
    { ate: PONTE.s + PONTE.comp / 2 + 100, tema: 'ponte', chao: 0x7c9658, relevo: 0.02, morros: 0.2,
      largura: LARG, acostamento: ACOST, guardrail: true,
      transito: 2.6, transitoMax: 20, transitoRitmo: 1.1, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 3, caminhao: 2 },
      contramao: CONTRA(2.6, 16),
      conversa: 'laguna' },

    // Laguna: o canal dos botos, o casario e a matriz
    { ate: 99999, tema: 'laguna', chao: 0x7c8f58, relevo: 0.1, morros: 0.5, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 2.4, transitoMax: 18, transitoRitmo: 1.0, faixas: 2,
      frota: { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 3, caminhao: 2 },
      contramao: CONTRA(2.4, 15),
      conversa: 'laguna' },
  ],

  cenario: [
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 1000, ate: 24000 },

    // ============================ PASSO DE TORRES (0 – 2600)
    { prop: 'placaRodovia', s: 220, lado: 'dir', off: 14,
      texto: { linhas: ['Sombrio 30 km', 'Florianópolis 270 km'] } },
    { prop: 'casaVeraneio', lado: 'dir', off: 24, espalha: 20, cada: 40, de: 0, ate: 900,
      jitter: 0.4, fachadaPraPista: true, chance: 0.55 },
    { prop: 'palmeira', lado: 'dir', off: 18, espalha: 6, cada: 70, de: 0, ate: 1100,
      escala: [0.8, 1.05], chance: 0.6 },
    { prop: 'arvore', lado: 'ambos', off: 40, espalha: 40, cada: 60, de: 300, ate: 1500,
      escala: [0.8, 1.2], chance: 0.5, giroAleatorio: true },
    { prop: 'outdoor', s: 1300, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['CAMARÃO FRESCO', 'DIRETO DO BARCO'],
               fundo: '#e0602a', cor: '#ffffff', cor2: '#ffe15a' } },
    { prop: 'posto', s: 2150, lado: 'dir', off: 30, giro: -PI / 2 },

    // ============================ SOMBRIO (1200 – 8400): arrozal até a serra
    { prop: 'arrozal', lado: 'ambos', off: 62, espalha: 6, cada: 52, de: 1200, ate: 8300, chance: 0.92 },
    { prop: 'arrozal', lado: 'ambos', off: 118, espalha: 8, cada: 52, de: 1200, ate: 8300, chance: 0.85 },
    { prop: 'arrozal', lado: 'esq', off: 174, espalha: 8, cada: 52, de: 2600, ate: 8300, chance: 0.8 },
    { prop: 'arrozal', s: 3300, lado: 'esq', off: 62, marco: 'arrozalSombrio' },
    { prop: 'cerca', lado: 'ambos', off: 24, cada: 8, de: 1300, ate: 8300, apontaPista: true },
    { prop: 'eucalipto', lado: 'esq', off: 250, espalha: 4, cada: 12, de: 3000, ate: 3900,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'eucalipto', lado: 'esq', off: 240, espalha: 4, cada: 12, de: 6200, ate: 7000,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'eucalipto', lado: 'dir', off: 210, espalha: 4, cada: 12, de: 2700, ate: 3600,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'casebre', lado: 'ambos', off: 140, espalha: 40, cada: 650, de: 1800, ate: 8200,
      chance: 0.7, fachadaPraPista: true },
    { prop: 'galpao', lado: 'esq', off: 150, espalha: 30, cada: 1400, de: 2500, ate: 8200, chance: 0.8,
      giroAleatorio: true },
    { prop: 'garca', lado: 'ambos', off: 70, espalha: 60, cada: 120, de: 1500, ate: 8200,
      chance: 0.4, giroAleatorio: true },
    { prop: 'vaca', lado: 'esq', off: 60, espalha: 40, cada: 160, de: 7000, ate: 8300,
      chance: 0.5, giroAleatorio: true },
    { prop: 'outdoor', s: 3900, lado: 'esq', off: 28,
      texto: { estilo: 'outdoor', linhas: ['ARROZ DO SUL', 'SOLTINHO · DESDE 1972'],
               fundo: '#f2efe2', cor: '#2f6b3a', cor2: '#c8322c' } },
    { prop: 'placaRodovia', s: 4100, lado: 'dir', off: 14,
      texto: { linhas: ['LAGOA DO SOMBRIO', 'Balneário Gaivota →'] } },
    // a lagoa: junco na beira, barquinho, garça
    { prop: 'junco', lado: 'dir', off: 176, espalha: 16, cada: 10, de: 4900, ate: 6900,
      jitter: 0.6, chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'barco', lado: 'dir', off: 260, espalha: 140, cada: 280, de: 4900, ate: 7000,
      chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'barco', s: 5600, lado: 'dir', off: 215, giro: 0.6, agua: true, marco: 'barcoSombrio' },
    { prop: 'garca', lado: 'dir', off: 184, espalha: 16, cada: 150, de: 5000, ate: 6800,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'palmeira', lado: 'dir', off: 150, espalha: 10, cada: 180, de: 4700, ate: 7100,
      escala: [0.8, 1.0], chance: 0.4 },
    { prop: 'outdoor', s: 7200, lado: 'esq', off: 28,
      texto: { estilo: 'outdoor', linhas: ['CÂNIONS DO SUL', 'SUBA A SERRA ←'],
               fundo: '#3a5a2a', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 7900, lado: 'dir', off: 14,
      texto: { linhas: ['Araranguá 6 km', 'Criciúma ←'] } },

    // o paredão da Serra Geral, lá no fundo à esquerda, de ponta a ponta
    { prop: 'serraGeral', s: 3300, lado: 'esq', off: 1550, params: { comp: 3400, alt: 290 }, marco: 'serraGeral' },
    { prop: 'serraGeral', s: 6500, lado: 'esq', off: 1500, params: { comp: 3400, alt: 320 }, marco: 'serraGeral2' },
    { prop: 'serraGeral', s: 9700, lado: 'esq', off: 1650, params: { comp: 3400, alt: 300 }, marco: 'serraGeral3' },

    // ============================ ARARANGUÁ (8400 – 11000)
    { prop: 'poste', lado: 'dir', off: 12.5, cada: 56, de: 8500, ate: 10900, apontaPista: true },
    { prop: 'casebre', lado: 'ambos', off: 40, espalha: 30, cada: 90, de: 8450, ate: 8950,
      chance: 0.6, fachadaPraPista: true },
    { prop: 'predio', lado: 'dir', off: 70, espalha: 40, cada: 70, de: 9450, ate: 10200,
      jitter: 0.6, giroAleatorio: true, chance: 0.55 },
    { prop: 'casebre', lado: 'ambos', off: 45, espalha: 30, cada: 80, de: 9450, ate: 10200,
      chance: 0.55, fachadaPraPista: true },
    { prop: 'arvore', lado: 'ambos', off: 34, espalha: 20, cada: 55, de: 8400, ate: 11000,
      escala: [0.8, 1.15], chance: 0.45, giroAleatorio: true },
    { prop: 'placaRodovia', s: 8800, lado: 'dir', off: 16,
      texto: { linhas: ['RIO ARARANGUÁ', 'Araranguá · Centro →'] } },
    { prop: 'ponteRio', s: 9200, lado: 'centro', off: 0, params: PONTE_RIO, marco: 'ponteArarangua' },
    { prop: 'barco', lado: 'dir', off: 70, espalha: 60, cada: 60, de: 9090, ate: 9310,
      chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'garca', lado: 'esq', off: 50, espalha: 20, cada: 70, de: 9090, ate: 9310,
      chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'placaRodovia', s: 10050, lado: 'dir', off: 15,
      texto: { linhas: ['PEDÁGIO 500 m', 'tenha o trocado'] } },
    { prop: 'pedagio', s: 10550, lado: 'centro', off: 0, params: { largura: LARG, faixas: 2 },
      marco: 'pedagioArarangua' },

    // ============================ TUBARÃO (11000 – 16500)
    { prop: 'morroMata', lado: 'esq', off: 480, espalha: 160, cada: 300, de: 11000, ate: 12300,
      escala: [1.0, 1.5], chance: 0.8 },
    { prop: 'morroMata', lado: 'esq', off: 460, espalha: 160, cada: 300, de: 14700, ate: 16400,
      escala: [1.0, 1.6], chance: 0.8 },
    { prop: 'morroMata', lado: 'dir', off: 560, espalha: 200, cada: 380, de: 11000, ate: 16400,
      escala: [0.8, 1.3], chance: 0.6 },
    { prop: 'arvore', lado: 'ambos', off: 36, espalha: 40, cada: 50, de: 11000, ate: 14600,
      escala: [0.8, 1.2], chance: 0.55, giroAleatorio: true },
    { prop: 'eucalipto', lado: 'dir', off: 90, espalha: 4, cada: 12, de: 11400, ate: 12200,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'posto', s: 11800, lado: 'dir', off: 30, giro: -PI / 2 },
    { prop: 'outdoor', s: 12150, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['TUBARÃO', 'A CIDADE AZUL'],
               fundo: '#1f5f8c', cor: '#ffffff', cor2: '#7df0ff' } },
    // a usina e o trem do carvão, no meio do campo à esquerda
    { prop: 'termeletrica', s: 13550, lado: 'esq', off: 560, marco: 'termeletrica' },
    { prop: 'tremCarvao', s: 13300, lado: 'esq', off: 120, marco: 'tremCarvao' },
    { prop: 'vaca', lado: 'dir', off: 60, espalha: 50, cada: 110, de: 12600, ate: 14400,
      chance: 0.5, giroAleatorio: true },
    { prop: 'cerca', lado: 'dir', off: 24, cada: 8, de: 12600, ate: 14400, apontaPista: true },
    { prop: 'outdoor', s: 14250, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['TELHA · TIJOLO · LAJOTA', 'CERÂMICA DO SUL'],
               fundo: '#b5532c', cor: '#ffffff', cor2: '#ffd9a0' } },
    // a cidade, na beira do rio
    { prop: 'poste', lado: 'dir', off: 12.5, cada: 56, de: 14500, ate: 16000, apontaPista: true },
    { prop: 'predio', lado: 'ambos', off: 75, espalha: 40, cada: 60, de: 14550, ate: 14900,
      jitter: 0.6, giroAleatorio: true, chance: 0.55 },
    { prop: 'predio', lado: 'ambos', off: 75, espalha: 40, cada: 60, de: 15400, ate: 16000,
      jitter: 0.6, giroAleatorio: true, chance: 0.55 },
    { prop: 'casebre', lado: 'ambos', off: 42, espalha: 20, cada: 70, de: 14550, ate: 16100,
      chance: 0.5, fachadaPraPista: true },
    { prop: 'placaRodovia', s: 14700, lado: 'dir', off: 16,
      texto: { linhas: ['RIO TUBARÃO', 'Tubarão · Centro →'] } },
    { prop: 'ponteRio', s: 15150, lado: 'centro', off: 0, params: PONTE_RIO, marco: 'ponteTubarao' },
    { prop: 'barco', lado: 'esq', off: 70, espalha: 60, cada: 70, de: 15040, ate: 15260,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'placaRodovia', s: 16050, lado: 'dir', off: 15,
      texto: { linhas: ['Laguna 15 km', 'Florianópolis 120 km'] } },

    // ============================ LAGUNA (16500 – fim)
    { prop: 'arvore', lado: 'ambos', off: 34, espalha: 40, cada: 55, de: 16500, ate: 18700,
      escala: [0.8, 1.2], chance: 0.5, giroAleatorio: true },
    { prop: 'palmeira', lado: 'ambos', off: 22, espalha: 8, cada: 140, de: 16500, ate: 18700,
      escala: [0.8, 1.0], chance: 0.45 },
    { prop: 'morroMata', lado: 'esq', off: 520, espalha: 200, cada: 340, de: 16500, ate: 18200,
      escala: [0.9, 1.4], chance: 0.7 },
    { prop: 'casebre', lado: 'dir', off: 60, espalha: 40, cada: 420, de: 16600, ate: 18500,
      chance: 0.6, fachadaPraPista: true },
    { prop: 'sambaqui', s: 17650, lado: 'esq', off: 95, marco: 'sambaqui' },
    { prop: 'outdoor', s: 18250, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['FAROL DE SANTA MARTA', 'CAMARÃO · PASTEL · SIRI'],
               fundo: '#c23a2a', cor: '#ffffff', cor2: '#ffd21e' } },

    // a ponte por cima da lagoa
    { prop: 'ponteAnita', s: PONTE.s, lado: 'centro', off: 0, marco: 'ponteAnita',
      params: { meia: LARG + ACOST, canteiro: CANTEIRO, contra: LARG, comp: PONTE.comp },
      texto: { linhas: ['PONTE ANITA GARIBALDI', 'Laguna'] } },
    { prop: 'barco', lado: 'ambos', off: 120, espalha: 160, cada: 160, de: 19200, ate: 20800,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'garca', lado: 'dir', off: 40, espalha: 30, cada: 180, de: 19200, ate: 20800,
      chance: 0.5, giroAleatorio: true, agua: true },

    // o canal dos botos e a cidade
    { prop: 'botos', s: 21500, lado: 'dir', off: 57, escala: 1.6, agua: true, marco: 'botos' },
    { prop: 'barco', lado: 'dir', off: 90, espalha: 40, cada: 70, de: 21100, ate: 22300,
      chance: 0.5, giroAleatorio: true, agua: true },
    { prop: 'posteLuz', lado: 'ambos', off: 13.5, cada: 100, de: 21000, ate: 24200, apontaPista: true },
    { prop: 'arvore', lado: 'esq', off: 40, espalha: 40, cada: 60, de: 21300, ate: 24200,
      escala: [0.8, 1.2], chance: 0.5, giroAleatorio: true },
    { prop: 'casebre', lado: 'esq', off: 50, espalha: 30, cada: 110, de: 21400, ate: 24200,
      chance: 0.55, fachadaPraPista: true },
    { prop: 'casarioAcoriano', lado: 'dir', off: 26, espalha: 3, cada: 18, de: 22500, ate: 24200,
      jitter: 0.25, fachadaPraPista: true, chance: 0.75 },
    { prop: 'casarioAcoriano', lado: 'dir', off: 52, espalha: 6, cada: 22, de: 22600, ate: 24200,
      jitter: 0.4, fachadaPraPista: true, chance: 0.5 },
    { prop: 'igrejaMatriz', s: 23250, lado: 'dir', off: 95, giro: -PI / 2, marco: 'matrizLaguna' },
    { prop: 'morroMata', s: 23500, lado: 'dir', off: 420, escala: 1.9, marco: 'morroGloria' },
    { prop: 'outdoor', s: 22300, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['CARNAVAL DE LAGUNA', 'O MELHOR DE SC'],
               fundo: '#7a2a8a', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 23900, lado: 'dir', off: 15,
      texto: { linhas: ['Imbituba 30 km', 'Florianópolis 100 km'] } },
  ],

  segmentos: [
    // ---------- Passo de Torres ----------
    { len: 400, curva: 0, subida: 0 },
    { len: 600, curva: 0.4, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    { len: 800, curva: -0.3, subida: 0 },
    // ---------- Sombrio: arrozal, a lagoa à direita ----------
    { len: 1200, curva: 0.15, subida: 0 },
    { len: 900, curva: -0.25, subida: 0 },
    { len: 1400, curva: 0, subida: 0 },
    { len: 1000, curva: 0.3, subida: 0 },
    { len: 1300, curva: -0.1, subida: 0 },
    // ---------- Araranguá (o rio em 9200, o pedágio em 10550) ----------
    { len: 500, curva: 0.6, subida: 0 },
    { len: 600, curva: 0, subida: 0 },
    { len: 700, curva: -0.5, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    // ---------- Tubarão: morro, a usina na reta, o rio em 15150 ----------
    { len: 900, curva: 0.9, subida: 0.012 },
    { len: 700, curva: -1.2, subida: -0.012 },
    { len: 1400, curva: 0, subida: 0 },
    { len: 800, curva: 0.5, subida: 0 },
    { len: 700, curva: 0, subida: 0 },
    { len: 1000, curva: -0.3, subida: 0 },
    // ---------- Laguna: o sambaqui, a ponte (19300 – 20700), os botos, a cidade ----------
    { len: 800, curva: 0.8, subida: 0 },
    { len: 900, curva: -1.0, subida: 0 },
    { len: 1000, curva: 0, subida: 0 },
    { len: 1600, curva: 0, subida: 0 },
    { len: 700, curva: 0.5, subida: 0 },
    { len: 900, curva: -0.3, subida: 0 },
    { len: 1200, curva: 0, subida: 0 },
    { len: 700, curva: 0, subida: 0 },
  ],
}
