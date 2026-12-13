/**
 * Etapa 1 — Porto Alegre → Viamão.
 * Sai da beira do Guaíba, atravessa a cidade, passa pelo Laçador e pela cuia,
 * pega a estrada, e acaba entrando no deserto maluco de Viamão.
 *
 * Segmento: { len, curva, subida }
 *   curva  — negativo vira pra esquerda. 1 ≈ raio de 900 m, 4 já é uma curva boa.
 *   subida — inclinação. 0.05 é uma ladeira que se sente no acelerador.
 */

export const etapa1 = {
  id: 'poa-viamao',
  nome: 'PORTO ALEGRE → VIAMÃO',
  nomeCurto: 'POA → VIAMÃO',
  semente: 1987,
  paleta: 'entardecer',
  largura: 7.5,
  comecaEm: 0,

  // marcos mostrados no trilho de progresso do HUD
  marcos: [
    { s: 0, nome: 'POA' },
    { s: 2600, nome: 'CANOAS' },
    { s: 5600, nome: 'COXILHAS' },
    { s: 9400, nome: 'VIAMÃO' },
    { s: 13900, nome: 'LITORAL' },
  ],

  // placas de boas-vindas que aparecem em tela cheia
  entradas: [
    { s: 120, titulo: 'Porto Alegre', sub: 'CAPITAL · RS' },
    { s: 2700, titulo: 'Canoas', sub: 'TRÂNSITO ETERNO' },
    { s: 9400, titulo: 'Viamão', sub: 'TERRA DE NINGUÉM' },
  ],

  zonas: [
    {
      ate: 2300, tema: 'urbano', chao: 0x5c5566, relevo: 0.12,
      acostamento: 3.2, guardrail: true,
    },
    {
      ate: 4300, tema: 'avenida', chao: 0x6b6a58, relevo: 0.25,
      acostamento: 4.0, guardrail: true,
    },
    {
      ate: 8300, tema: 'campo', chao: 0x5e7a45, relevo: 1.0,
      acostamento: 5.0, guardrail: true,
    },
    {
      ate: 9300, tema: 'periferia', chao: 0x7a6a4a, relevo: 0.75,
      acostamento: 4.5, guardrail: false,
    },
    {
      ate: 99999, tema: 'deserto', chao: 0xa9793f, relevo: 0.9,
      acostamento: 6.0, guardrail: false, terra: true,
    },
  ],


  /**
   * Roteiro do cenário. Regra com `s` coloca uma peça só; regra com
   * `de`/`ate`/`cada` semeia ao longo do trecho.
   *   lado: 'esq' | 'dir' | 'ambos' | 'centro'   off: metros do eixo da pista
   *   espalha: quanto o off pode variar   jitter: quanto o s pode variar
   */
  cenario: [
    // ============================ POSTES E MOBILIÁRIO (toda a etapa)
    { prop: 'poste', lado: 'ambos', off: 15, cada: 58, de: 0, ate: 4300, apontaPista: true },
    { prop: 'posteLuz', lado: 'centro', off: 0, cada: 90, de: 400, ate: 4300 },
    { prop: 'poste', lado: 'dir', off: 17, cada: 110, de: 4300, ate: 9300, apontaPista: true },
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 1000, ate: 13500 },
    { prop: 'placaSeta', lado: 'esq', off: 14, cada: 420, de: 4600, ate: 8200, chance: 0.6 },

    // ============================ PORTO ALEGRE (0 – 2300) — urbano denso
    { prop: 'predio', lado: 'ambos', off: 34, espalha: 26, cada: 26, de: 0, ate: 2400,
      jitter: 0.5, giroAleatorio: true },
    { prop: 'predio', lado: 'ambos', off: 74, espalha: 38, cada: 34, de: 0, ate: 2400,
      jitter: 0.6, giroAleatorio: true, chance: 0.85 },
    { prop: 'predioAlto', lado: 'ambos', off: 98, espalha: 46, cada: 120, de: 0, ate: 2200,
      jitter: 0.7, giroAleatorio: true },
    { prop: 'muro', lado: 'ambos', off: 19, cada: 8, de: 150, ate: 760, chance: 0.75 },
    { prop: 'galpao', lado: 'dir', off: 40, cada: 190, de: 900, ate: 2300, chance: 0.7,
      giroAleatorio: true },
    { prop: 'viaduto', lado: 'centro', off: 0, cada: 620, de: 700, ate: 2300 },
    { prop: 'arvore', lado: 'ambos', off: 20, espalha: 5, cada: 44, de: 0, ate: 2400,
      escala: [0.7, 1.0], chance: 0.7, giroAleatorio: true },

    // o Guaíba à esquerda, com o Gasômetro e a ponte
    { prop: 'gasometro', s: 520, lado: 'esq', off: 120 },
    { prop: 'ponte', s: 980, lado: 'esq', off: 190, giro: 0.4 },
    { prop: 'ponte', s: 1050, lado: 'esq', off: 215, giro: 0.4 },

    // os dois monumentos, bem na beira pra passar perto
    { prop: 'monumentoCuia', s: 1180, lado: 'esq', off: 36, escala: 1.15 },
    { prop: 'lacador', s: 1620, lado: 'dir', off: 40, escala: 1.5, y: 4 },
    { prop: 'igreja', s: 2050, lado: 'dir', off: 58 },

    { prop: 'outdoor', s: 760, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['VAI PRA PRAIA?', 'LEVA O PROTETOR'],
               fundo: '#1f4fa8', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 2180, lado: 'dir', off: 16,
      texto: { linhas: ['Canoas  12 km', 'Litoral  104 km'] } },

    // ============================ CANOAS / AVENIDA (2300 – 4300)
    { prop: 'galpao', lado: 'ambos', off: 36, espalha: 14, cada: 90, de: 2300, ate: 4300,
      jitter: 0.4, giroAleatorio: true },
    { prop: 'posto', s: 2900, lado: 'dir', off: 30 },
    { prop: 'posto', s: 3850, lado: 'esq', off: 32, giro: Math.PI },
    { prop: 'predio', lado: 'ambos', off: 66, espalha: 34, cada: 60, de: 2300, ate: 4300,
      jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'caixaDagua', s: 3300, lado: 'dir', off: 62 },
    { prop: 'caixaDagua', s: 4050, lado: 'esq', off: 70 },
    { prop: 'telefone', lado: 'dir', off: 14, cada: 300, de: 2400, ate: 4300, chance: 0.6 },
    { prop: 'outdoor', s: 3450, lado: 'esq', off: 28, giro: Math.PI,
      texto: { estilo: 'outdoor', linhas: ['CANOAS TE AMA', 'VOLTE SEMPRE'],
               fundo: '#8c2d4a', cor: '#ffe9c9', cor2: '#ffffff' } },
    { prop: 'placaRodovia', s: 4120, lado: 'dir', off: 16,
      texto: { linhas: ['Viamão  ←', 'Litoral  →'] } },

    // ============================ COXILHAS (4300 – 8300) — campo aberto
    { prop: 'eucalipto', lado: 'ambos', off: 24, espalha: 8, cada: 19, de: 4300, ate: 6600,
      escala: [0.85, 1.25], jitter: 0.4, chance: 0.9 },
    { prop: 'arvore', lado: 'ambos', off: 42, espalha: 40, cada: 30, de: 4300, ate: 8300,
      escala: [0.8, 1.4], jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'arbusto', lado: 'ambos', off: 19, espalha: 7, cada: 16, de: 4300, ate: 8300,
      escala: [0.7, 1.3], chance: 0.6, giroAleatorio: true },
    { prop: 'capim', lado: 'ambos', off: 15, espalha: 4, cada: 9, de: 4300, ate: 9300,
      escala: [0.7, 1.4], chance: 0.75, giroAleatorio: true },
    { prop: 'cerca', lado: 'ambos', off: 21, cada: 6, de: 4400, ate: 8300, chance: 0.9 },
    { prop: 'casebre', lado: 'ambos', off: 70, espalha: 44, cada: 210, de: 4600, ate: 8300,
      jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'igreja', s: 6250, lado: 'esq', off: 76 },
    { prop: 'caixaDagua', s: 5500, lado: 'dir', off: 54 },
    { prop: 'cruz', s: 7100, lado: 'dir', off: 44, escala: 1.3, y: 6 },
    { prop: 'placaRodovia', s: 5450, lado: 'dir', off: 17,
      texto: { linhas: ['Viamão  38 km', 'Tramandaí  96 km'] } },
    { prop: 'outdoor', s: 6900, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['ERVA-MATE', 'DO GAÚCHO'],
               fundo: '#1d6b45', cor: '#ffffff', cor2: '#ffd21e' } },

    // ============================ PERIFERIA (8300 – 9300) — começa a estranhar
    { prop: 'barraco', lado: 'ambos', off: 28, espalha: 16, cada: 42, de: 8300, ate: 9400,
      jitter: 0.5, giroAleatorio: true, chance: 0.85 },
    { prop: 'arvoreSeca', lado: 'ambos', off: 24, espalha: 14, cada: 34, de: 8300, ate: 13900,
      escala: [0.8, 1.3], giroAleatorio: true, chance: 0.7 },
    { prop: 'sucata', lado: 'ambos', off: 23, espalha: 10, cada: 58, de: 8400, ate: 13900,
      giroAleatorio: true, chance: 0.75 },
    { prop: 'casebre', lado: 'esq', off: 90, espalha: 60, cada: 24, de: 8600, ate: 9800,
      jitter: 0.7, giroAleatorio: true, y: 7 },

    // ============================ VIAMÃO (9300 →) — Mad Max
    { prop: 'porticoViamao', s: 9400, lado: 'centro', off: 0,
      texto: { estilo: 'portico', linhas: ['BEM-VINDO A', 'VIAMÃO'] } },
    { prop: 'bandeiraRS', s: 9330, lado: 'esq', off: 24, escala: 1.2 },
    { prop: 'torreVigia', s: 9460, lado: 'dir', off: 26 },
    { prop: 'barrilFogo', lado: 'ambos', off: 19, espalha: 5, cada: 95, de: 9300, ate: 13900,
      chance: 0.8, jitter: 0.5 },
    { prop: 'defensa', lado: 'ambos', off: 18, cada: 4, de: 9300, ate: 9900 },
    { prop: 'pilhaPneus', lado: 'ambos', off: 21, espalha: 7, cada: 48, de: 9300, ate: 13900,
      chance: 0.7, giroAleatorio: true },
    { prop: 'tambor', lado: 'ambos', off: 20, espalha: 9, cada: 37, de: 9400, ate: 13900,
      chance: 0.6, giroAleatorio: true },
    { prop: 'barraco', lado: 'ambos', off: 34, espalha: 22, cada: 70, de: 9400, ate: 13900,
      jitter: 0.6, giroAleatorio: true, chance: 0.75 },
    { prop: 'cactus', lado: 'ambos', off: 28, espalha: 24, cada: 26, de: 9500, ate: 13900,
      escala: [0.8, 1.4], giroAleatorio: true, chance: 0.65 },
    { prop: 'capim', lado: 'ambos', off: 17, espalha: 8, cada: 13, de: 9300, ate: 13900,
      escala: [0.6, 1.1], chance: 0.6, giroAleatorio: true },
    { prop: 'torreVigia', lado: 'ambos', off: 34, cada: 900, de: 10200, ate: 13500, chance: 0.7 },
    { prop: 'casebre', lado: 'dir', off: 95, espalha: 70, cada: 26, de: 10000, ate: 11600,
      jitter: 0.7, giroAleatorio: true, y: 9 },
    { prop: 'caixaDagua', s: 10400, lado: 'dir', off: 78 },
    { prop: 'cruz', s: 11200, lado: 'esq', off: 60, escala: 1.6, y: 10 },
    { prop: 'bandeiraRS', s: 12000, lado: 'dir', off: 26 },
    { prop: 'outdoor', s: 10800, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['ÁGUA  ·  GASOLINA', 'PERGUNTE O PREÇO'],
               fundo: '#7a3b1f', cor: '#ffe9c9', cor2: '#ff7a3d' } },
    { prop: 'placaRodovia', s: 13200, lado: 'dir', off: 18,
      texto: { linhas: ['Litoral SC', 'Torres  142 km'] } },
    { prop: 'palmeira', lado: 'ambos', off: 22, espalha: 7, cada: 30, de: 13300, ate: 13900,
      escala: [0.9, 1.3], giroAleatorio: true },
  ],

  segmentos: [
    // ---------- saída de Porto Alegre, beira do Guaíba ----------
    { len: 260, curva: 0, subida: 0 },
    { len: 320, curva: -1.4, subida: 0 },
    { len: 240, curva: 0, subida: 0.012 },
    { len: 300, curva: 2.0, subida: 0.02 },
    { len: 220, curva: 0, subida: -0.01 },
    { len: 340, curva: -2.4, subida: -0.015 },
    { len: 260, curva: 0, subida: 0 },
    { len: 360, curva: 1.6, subida: 0.025 },

    // ---------- Canoas: reta grande e trânsito ----------
    { len: 520, curva: 0.4, subida: 0 },
    { len: 460, curva: -0.6, subida: 0 },
    { len: 380, curva: 0, subida: -0.02 },
    { len: 420, curva: 2.6, subida: 0 },
    { len: 300, curva: 0, subida: 0.03 },

    // ---------- estrada, campo aberto, coxilhas ----------
    { len: 480, curva: -3.0, subida: 0.04 },
    { len: 300, curva: 0, subida: -0.05 },
    { len: 560, curva: 2.2, subida: -0.03 },
    { len: 340, curva: 0, subida: 0.055 },
    { len: 420, curva: -2.0, subida: 0.02 },
    { len: 380, curva: 3.4, subida: -0.04 },
    { len: 300, curva: 0, subida: -0.02 },
    { len: 520, curva: -1.2, subida: 0.035 },
    { len: 400, curva: 0, subida: 0 },
    { len: 460, curva: 3.8, subida: -0.03 },

    // ---------- periferia, começa a ficar estranho ----------
    { len: 340, curva: -2.6, subida: 0.02 },
    { len: 280, curva: 0, subida: 0.04 },
    { len: 300, curva: 1.8, subida: 0 },

    // ---------- Viamão: terra, poeira e curvas erradas ----------
    { len: 380, curva: -4.2, subida: -0.02 },
    { len: 260, curva: 0, subida: 0.03 },
    { len: 420, curva: 4.6, subida: 0.01 },
    { len: 300, curva: -1.0, subida: -0.045 },
    { len: 480, curva: -3.6, subida: 0 },
    { len: 340, curva: 0, subida: 0.05 },
    { len: 400, curva: 5.0, subida: -0.02 },
    { len: 320, curva: -2.2, subida: -0.03 },
    { len: 560, curva: 1.4, subida: 0.015 },
    { len: 420, curva: -4.8, subida: 0 },
    { len: 600, curva: 0.6, subida: -0.02 },
  ],
}
