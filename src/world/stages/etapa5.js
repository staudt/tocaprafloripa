/**
 * Etapa 5 — Laguna → Florianópolis. A última, toda de noite.
 * Sai de Laguna pela BR-101 duplicada, passa o porto de Imbituba aceso e —
 * claro — o pai sai da BR "pra mostrar a Praia do Rosa": estradinha de
 * duas faixas que sobe e desce os costões, pousada acesa no morro, luau na
 * areia e a baleia-franca com o filhote borrifando no escuro. Volta pra BR
 * na Serra do Tabuleiro, cai no engarrafamento de chegada em Palhoça, com o
 * Cambirela por cima, vira pra Ilha em São José e atravessa a ponte da Baía
 * Sul com a Hercílio Luz acesa do lado. Acaba no Centro de Florianópolis.
 *
 * Segmento: { len, curva, subida } — ver etapa1.js.
 */

const PI = Math.PI

// a ponte da Baía Sul: o meio dela e o comprimento (reta e chata, com folga
// nas duas cabeceiras). A Hercílio Luz fica à esquerda, um pouco adiante.
const PONTE = { s: 19700, comp: 1200 }
const HERCILIO = { s: 19800, off: 520, comp: 1000 }

// BR-101 de duas faixas; a Via Expressa e a ponte, de três
const LARG = 5.0, LARG3 = 7.5, ACOST = 2.5, CANTEIRO = 3
const CONTRA = (faixas, densidade, max, extra = {}) =>
  ({ canteiro: CANTEIRO, faixas, densidade, ritmo: 1.1, max, ...extra })

const FROTA = { opala: 2, chevette: 2, brasilia: 2, fusca: 2, kombi: 3, caminhao: 2 }
const FROTA_BR = { caminhao: 4, opala: 2, chevette: 2, brasilia: 2, fusca: 1, kombi: 2 }

export const etapa5 = {
  id: 'laguna-floripa',
  nome: 'LAGUNA → FLORIANÓPOLIS',
  nomeCurto: 'FLORIPA',
  semente: 5151,
  horaInicial: 20.3,         // sai de Laguna na boca da noite
  horaFinal: 22.4,           // chega na Ilha com a lua alta
  comecaEm: 0,

  cartaoFim: {
    titulo: 'Florianópolis',
    sub: 'chegamos!',
    subFinal: 'chegamos! a vó deixou a janta no forno',
  },

  // (Imbituba fica só no letreiro: no trilho ela encavala com o Rosa)
  marcos: [
    { s: 0, nome: 'LAGUNA' },
    { s: 4300, nome: 'PRAIA DO ROSA' },
    { s: 9800, nome: 'TABULEIRO' },
    { s: 13000, nome: 'PALHOÇA' },
    { s: 18300, nome: 'PONTE' },
    { s: 20400, nome: 'ILHA' },
  ],

  entradas: [
    { s: 120, titulo: 'Laguna', sub: 'A ÚLTIMA ETAPA' },
    { s: 2600, titulo: 'Imbituba', sub: 'CAPITAL DA BALEIA-FRANCA' },
    { s: 4400, titulo: 'Praia do Rosa', sub: 'O ATALHO DO PAI' },
    { s: 8100, titulo: 'Garopaba', sub: 'PRANCHA EM CIMA DO CARRO' },
    { s: 9900, titulo: 'Serra do Tabuleiro', sub: 'MATA ATÉ O MAR' },
    { s: 13100, titulo: 'Palhoça', sub: 'TODO MUNDO CHEGANDO JUNTO' },
    { s: 17300, titulo: 'São José', sub: 'A ILHA ALI NA FRENTE' },
    { s: 19150, titulo: 'Ponte Colombo Salles', sub: 'A HERCÍLIO LUZ AO LADO' },
    { s: 20450, titulo: 'Florianópolis', sub: 'ILHA DE SANTA CATARINA' },
  ],

  aguas: [
    // o Atlântico, à direita: longe na BR, o porto de Imbituba, e colado na
    // estradinha da Praia do Rosa, com praia na frente e costão entre elas
    { nome: 'atlantico', lado: 'dir', de: 2500, ate: 9900, tipo: 'mar', largura: 3200, rampa: 300, praia: true,
      off: [[2500, 1100], [3000, 640], [3700, 640], [4300, 260], [5000, 150], [5500, 95],
        [6400, 75], [7300, 80], [7700, 130], [8300, 85], [9000, 180], [9900, 900]] },
    // a Baía Sul: aparece à direita em Palhoça e encosta na ponte
    { nome: 'baiaSul', lado: 'dir', de: 15800, ate: 21000, tipo: 'mar', largura: 3200, rampa: 300,
      off: [[15800, 1100], [17200, 760], [18300, 420], [18800, 160], [19100, 18], [20300, 18],
        [20600, 300], [21000, 700]] },
    // a Baía Norte, à esquerda da ponte: é nela que a Hercílio Luz pisa. A
    // margem corre em diagonal pras cabeceiras dela caírem em terra firme
    { nome: 'baiaNorte', lado: 'esq', de: 18700, ate: 20900, tipo: 'mar', largura: 3200, rampa: 300,
      off: [[18700, 900], [19150, 700], [19300, 570], [19430, 32], [20190, 32], [20300, 570],
        [20900, 900]] },
  ],

  zonas: [
    // saída de Laguna e Imbituba: BR-101 duplicada, já escuro
    { ate: 3900, tema: 'imbituba', chao: 0x6f8a52, relevo: 0.25, morros: 0.7, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 2.2, transitoMax: 16, transitoRitmo: 1.1, faixas: 2,
      frota: FROTA_BR,
      contramao: CONTRA(2, 2.2, 14),
      conversa: 'rosa' },

    // a estradinha da Praia do Rosa: duas faixas, sem acostamento, subindo e
    // descendo os costões. Quase ninguém, só quem vai pro luau
    { ate: 9800, tema: 'rosa', chao: 0x6b8a50, relevo: 0.5, morros: 0.9, largura: LARG,
      acostamento: 1.6, guardrail: true,
      transito: 0.8, transitoMax: 8, transitoRitmo: 0.9, faixas: 2,
      frota: { kombi: 5, fusca: 3, brasilia: 2, chevette: 1, opala: 1 },
      conversa: 'rosa' },

    // de volta na BR, cortando a Serra do Tabuleiro: mata dos dois lados
    { ate: 13000, tema: 'tabuleiro', chao: 0x4f7440, relevo: 0.7, morros: 1.4, largura: LARG,
      acostamento: ACOST, guardrail: true,
      transito: 2.0, transitoMax: 16, transitoRitmo: 1.15, faixas: 2,
      frota: FROTA_BR,
      contramao: CONTRA(2, 2.4, 15),
      conversa: 'noite' },

    // Palhoça: três faixas e o trânsito engrossando
    { ate: 14800, tema: 'palhoca', chao: 0x666a58, relevo: 0.2, morros: 0.9, largura: LARG3,
      acostamento: ACOST, guardrail: true,
      transito: 4.6, transitoMax: 30, transitoRitmo: 0.75, onda: 0.4, faixas: 3,
      frota: FROTA,
      contramao: CONTRA(3, 3.4, 18),
      conversa: 'palhoca' },

    // o engarrafamento de chegada: a Grande Florianópolis inteira voltando
    // pra casa e a metade do Rio Grande do Sul chegando pra temporada
    { ate: 16900, tema: 'engarrafamento', chao: 0x666a58, relevo: 0.1, morros: 0.9, largura: LARG3,
      acostamento: 3.2, guardrail: true,
      transito: 8.6, transitoMax: 48, transitoRitmo: 0.35, onda: 1, faixas: 3,
      frota: FROTA,
      contramao: CONTRA(3, 3.8, 20, { ritmo: 0.9 }),
      conversa: 'palhoca' },

    // São José e a Via Expressa: soltou, todo mundo virando pra Ilha
    { ate: PONTE.s - PONTE.comp / 2 - 100, tema: 'saojose', chao: 0x62645a, relevo: 0.08, morros: 0.5,
      largura: LARG3, acostamento: ACOST, guardrail: true,
      transito: 3.8, transitoMax: 28, transitoRitmo: 1.0, faixas: 3,
      frota: FROTA,
      contramao: CONTRA(3, 3.4, 18),
      conversa: 'ilha' },

    // a ponte: chão chato, que ela é reta e passa rente à água
    { ate: PONTE.s + PONTE.comp / 2 + 100, tema: 'ponte', chao: 0x62645a, relevo: 0.02, morros: 0.2,
      largura: LARG3, acostamento: ACOST, guardrail: true,
      transito: 3.4, transitoMax: 26, transitoRitmo: 1.05, faixas: 3,
      frota: FROTA,
      contramao: CONTRA(3, 3.2, 18),
      conversa: 'ilha' },

    // a Ilha: o Centro, a Beira-Mar, o Morro da Cruz
    { ate: 99999, tema: 'ilha', chao: 0x5c5f58, relevo: 0.1, morros: 0.6, largura: LARG3,
      acostamento: ACOST, guardrail: true,
      transito: 3.0, transitoMax: 24, transitoRitmo: 0.85, faixas: 3,
      frota: FROTA,
      contramao: CONTRA(3, 3.0, 16),
      conversa: 'ilha' },
  ],

  cenario: [
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 1000, ate: 3800 },
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 10000, ate: 17000 },

    // ============================ LAGUNA → IMBITUBA (0 – 3900)
    { prop: 'placaRodovia', s: 220, lado: 'dir', off: 14,
      texto: { linhas: ['Imbituba 35 km', 'Florianópolis 100 km'] } },
    { prop: 'posteLuz', lado: 'ambos', off: 13.5, cada: 100, de: 0, ate: 900, apontaPista: true },
    { prop: 'casebre', lado: 'ambos', off: 45, espalha: 30, cada: 110, de: 0, ate: 900,
      chance: 0.6, fachadaPraPista: true },
    { prop: 'arvore', lado: 'ambos', off: 36, espalha: 40, cada: 55, de: 600, ate: 3800,
      escala: [0.8, 1.2], chance: 0.5, giroAleatorio: true },
    { prop: 'morroMata', lado: 'esq', off: 480, espalha: 180, cada: 320, de: 300, ate: 3800,
      escala: [0.9, 1.4], chance: 0.75 },
    { prop: 'eucalipto', lado: 'esq', off: 110, espalha: 4, cada: 12, de: 1500, ate: 2200,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'outdoor', s: 1200, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['BALEIA-FRANCA', 'JUL A NOV · OLHE O MAR'],
               fundo: '#1f3f6a', cor: '#ffffff', cor2: '#7df0ff' } },
    { prop: 'posto', s: 1900, lado: 'dir', off: 30, giro: -PI / 2 },
    { prop: 'portoImbituba', s: 3300, lado: 'dir', off: 600, agua: true, marco: 'portoImbituba' },
    { prop: 'casebre', lado: 'dir', off: 70, espalha: 60, cada: 90, de: 2700, ate: 3700,
      chance: 0.55, fachadaPraPista: true },
    { prop: 'poste', lado: 'dir', off: 12.5, cada: 56, de: 2600, ate: 3800, apontaPista: true },
    { prop: 'placaRodovia', s: 3500, lado: 'dir', off: 14,
      texto: { linhas: ['PRAIA DO ROSA →', 'BR-101 · Florianópolis ↑'] } },

    // ============================ A ESTRADINHA DO ROSA (3900 – 9800)
    // a mata e a pousada no morro, à esquerda; a praia e o mar, à direita
    { prop: 'morroMata', lado: 'esq', off: 300, espalha: 120, cada: 260, de: 3900, ate: 9800,
      escala: [1.1, 1.7], chance: 0.85 },
    { prop: 'arvore', lado: 'esq', off: 26, espalha: 40, cada: 30, de: 3900, ate: 9800,
      escala: [0.8, 1.3], chance: 0.6, giroAleatorio: true },
    { prop: 'arvore', lado: 'dir', off: 22, espalha: 10, cada: 45, de: 3900, ate: 4900,
      escala: [0.8, 1.2], chance: 0.5, giroAleatorio: true },
    { prop: 'palmeira', lado: 'dir', off: 20, espalha: 10, cada: 70, de: 4900, ate: 9000,
      escala: [0.8, 1.1], chance: 0.45 },
    { prop: 'vilaMorro', lado: 'esq', off: 110, espalha: 30, cada: 280, de: 5600, ate: 7600, chance: 0.85,
      giroAleatorio: false },
    { prop: 'casaVeraneio', lado: 'esq', off: 28, espalha: 14, cada: 70, de: 5600, ate: 7400,
      jitter: 0.4, fachadaPraPista: true, chance: 0.55 },
    { prop: 'posteLuz', lado: 'esq', off: 10, cada: 90, de: 5600, ate: 7400, apontaPista: true },
    { prop: 'outdoor', s: 4600, lado: 'esq', off: 20,
      texto: { estilo: 'outdoor', linhas: ['POUSADA DO ROSA', 'VAGAS · CAFÉ ATÉ AS 11'],
               fundo: '#d65a8a', cor: '#ffffff', cor2: '#ffe15a' } },
    // os costões, separando uma praia da outra
    { prop: 'costao', s: 5050, lado: 'dir', off: 250, agua: true, marco: 'costaoRosa' },
    { prop: 'costao', s: 7750, lado: 'dir', off: 230, agua: true, params: { raio: 60, alt: 28 } },
    { prop: 'costao', s: 9050, lado: 'dir', off: 300, agua: true, params: { raio: 80, alt: 40 } },
    // a praia: luau, quiosque, barco puxado na areia e a baleia lá fora
    { prop: 'luau', s: 6500, lado: 'dir', off: 42, marco: 'luau' },
    { prop: 'quiosque', lado: 'dir', off: 30, espalha: 6, cada: 300, de: 5800, ate: 7200, chance: 0.7 },
    { prop: 'barco', lado: 'dir', off: 55, espalha: 10, cada: 260, de: 5900, ate: 7300,
      chance: 0.6, giroAleatorio: true },
    { prop: 'baleia', s: 7000, lado: 'dir', off: 230, agua: true, marco: 'baleia' },
    // Garopaba: casas, a igreja de pescador e as pranchas
    { prop: 'casaVeraneio', lado: 'ambos', off: 30, espalha: 16, cada: 50, de: 8100, ate: 8800,
      jitter: 0.4, fachadaPraPista: true, chance: 0.6 },
    { prop: 'posteLuz', lado: 'ambos', off: 10, cada: 90, de: 8100, ate: 8800, apontaPista: true },
    { prop: 'outdoor', s: 8250, lado: 'esq', off: 22,
      texto: { estilo: 'outdoor', linhas: ['ESCOLA DE SURFE', 'PRIMEIRA AULA GRÁTIS'],
               fundo: '#29a3b8', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 9300, lado: 'dir', off: 12,
      texto: { linhas: ['BR-101 ↑', 'Florianópolis 70 km'] } },

    // ============================ SERRA DO TABULEIRO (9800 – 13000)
    { prop: 'morroMata', lado: 'ambos', off: 300, espalha: 140, cada: 220, de: 9800, ate: 13000,
      escala: [1.3, 2.0], chance: 0.9 },
    { prop: 'arvore', lado: 'ambos', off: 30, espalha: 50, cada: 28, de: 9800, ate: 13000,
      escala: [0.9, 1.4], chance: 0.65, giroAleatorio: true },
    { prop: 'bananeira', lado: 'dir', off: 40, espalha: 20, cada: 18, de: 11300, ate: 11900,
      chance: 0.7, giroAleatorio: true },
    { prop: 'outdoor', s: 10400, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['PARQUE DA SERRA DO TABULEIRO', 'NÃO JOGUE LIXO'],
               fundo: '#2f6b3a', cor: '#ffffff', cor2: '#ffe15a' } },
    { prop: 'posto', s: 12300, lado: 'dir', off: 30, giro: -PI / 2 },
    { prop: 'placaRodovia', s: 12700, lado: 'dir', off: 14,
      texto: { linhas: ['Palhoça 5 km', 'Florianópolis 25 km'] } },

    // ============================ PALHOÇA (13000 – 17200)
    // o Cambirela por cima de tudo, à esquerda
    { prop: 'cambirela', s: 14800, lado: 'esq', off: 1100, marco: 'cambirela' },
    { prop: 'posteLuz', lado: 'ambos', off: 15, cada: 80, de: 13000, ate: 18800, apontaPista: true },
    { prop: 'predio', lado: 'dir', off: 60, espalha: 40, cada: 55, de: 13300, ate: 17200,
      jitter: 0.6, giroAleatorio: true, chance: 0.5 },
    { prop: 'casebre', lado: 'ambos', off: 40, espalha: 30, cada: 60, de: 13000, ate: 17200,
      chance: 0.5, fachadaPraPista: true },
    { prop: 'galpao', lado: 'esq', off: 90, espalha: 40, cada: 300, de: 13200, ate: 16800, chance: 0.6,
      giroAleatorio: true },
    { prop: 'outdoor', s: 13500, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['OSTRA FRESCA', 'RIBEIRÃO DA ILHA'],
               fundo: '#e8e4da', cor: '#1f3f6a', cor2: '#c8322c' } },
    { prop: 'outdoor', s: 15400, lado: 'dir', off: 32,
      texto: { estilo: 'outdoor', linhas: ['BEM-VINDO, VERANISTA', 'ALUGA-SE · TEMPORADA'],
               fundo: '#f0c419', cor: '#1a1a1a', cor2: '#c8322c' } },
    { prop: 'posto', s: 16200, lado: 'dir', off: 34, giro: -PI / 2 },
    { prop: 'placaRodovia', s: 16700, lado: 'dir', off: 16,
      texto: { linhas: ['FLORIANÓPOLIS →', 'Via Expressa · Ilha'] } },

    // ============================ SÃO JOSÉ (17200 – 19000)
    { prop: 'predio', lado: 'ambos', off: 70, espalha: 50, cada: 50, de: 17200, ate: 18100,
      jitter: 0.6, giroAleatorio: true, chance: 0.6 },
    { prop: 'predioAlto', lado: 'esq', off: 110, espalha: 60, cada: 160, de: 17300, ate: 17900,
      jitter: 0.5, giroAleatorio: true, chance: 0.6 },
    { prop: 'placaRodovia', s: 18500, lado: 'dir', off: 16,
      texto: { linhas: ['PONTE · ILHA', 'Centro · Beira-Mar'] } },

    // ============================ A PONTE (19100 – 20300)
    { prop: 'ponteBaia', s: PONTE.s, lado: 'centro', off: 0, marco: 'ponteBaia',
      params: { meia: LARG3 + ACOST, canteiro: CANTEIRO, contra: LARG3, comp: PONTE.comp },
      texto: { linhas: ['PONTE COLOMBO SALLES', 'Florianópolis'] } },
    { prop: 'hercilioLuz', s: HERCILIO.s, lado: 'esq', off: HERCILIO.off, agua: true, marco: 'hercilioLuz',
      params: { comp: HERCILIO.comp } },
    { prop: 'barco', lado: 'dir', off: 160, espalha: 200, cada: 180, de: 19100, ate: 20300,
      chance: 0.5, giroAleatorio: true, agua: true },

    // ============================ FLORIANÓPOLIS (20300 – fim)
    // o Centro de prédio aceso dos dois lados, e o Morro da Cruz com as antenas
    { prop: 'predio', lado: 'ambos', off: 50, espalha: 30, cada: 32, de: 20450, ate: 22200,
      jitter: 0.6, giroAleatorio: true, chance: 0.7 },
    { prop: 'predioAlto', lado: 'ambos', off: 95, espalha: 60, cada: 60, de: 20500, ate: 22200,
      jitter: 0.5, giroAleatorio: true, chance: 0.6 },
    { prop: 'casarioAcoriano', lado: 'esq', off: 26, espalha: 3, cada: 18, de: 21300, ate: 22100,
      jitter: 0.25, fachadaPraPista: true, chance: 0.6 },
    { prop: 'palmeira', lado: 'ambos', off: 13, cada: 50, de: 20400, ate: 21200, escala: [0.9, 1.1] },
    { prop: 'morroDaCruz', s: 21900, lado: 'dir', off: 520, marco: 'morroDaCruz' },
    { prop: 'antenasTV', s: 21900, lado: 'dir', off: 520, y: 70, marco: 'antenasCruz' },
    { prop: 'outdoor', s: 20700, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['BEM-VINDOS À ILHA', 'FLORIANÓPOLIS'],
               fundo: '#1f3f6a', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 21200, lado: 'dir', off: 15,
      texto: { linhas: ['Centro ↑', 'Beira-Mar Norte ←'] } },
  ],

  segmentos: [
    // ---------- Laguna → Imbituba (o porto em 3300, à direita) ----------
    { len: 500, curva: 0, subida: 0 },
    { len: 800, curva: -0.6, subida: 0.008 },
    { len: 1000, curva: 0.4, subida: -0.008 },
    { len: 1500, curva: 0, subida: 0 },
    // ---------- a estradinha do Rosa: sobe e desce os costões ----------
    { len: 400, curva: 1.5, subida: 0 },
    { len: 400, curva: 0, subida: 0.03 },
    { len: 400, curva: -2.2, subida: -0.02 },
    { len: 400, curva: 2.4, subida: 0.02 },
    { len: 500, curva: 0, subida: -0.03 },
    { len: 500, curva: -1.6, subida: 0 },
    { len: 800, curva: 0.5, subida: 0 },
    { len: 400, curva: -2.0, subida: 0.025 },
    { len: 400, curva: 2.2, subida: -0.025 },
    { len: 600, curva: 0, subida: 0 },
    { len: 600, curva: -1.5, subida: 0.01 },
    { len: 600, curva: 0.5, subida: -0.01 },
    // ---------- Serra do Tabuleiro ----------
    { len: 800, curva: 1.0, subida: 0.015 },
    { len: 800, curva: -1.2, subida: -0.015 },
    { len: 800, curva: -0.8, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    // ---------- Palhoça: a curva aponta o Cambirela (à esquerda); depois, o engarrafamento ----------
    { len: 1200, curva: 0.8, subida: 0 },
    { len: 1200, curva: 0, subida: 0 },
    { len: 1000, curva: 0.6, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    // ---------- São José: vira pra Ilha ----------
    { len: 800, curva: 1.8, subida: 0 },
    { len: 1100, curva: 0, subida: 0 },
    // ---------- a ponte (19100 – 20300) ----------
    { len: 1200, curva: 0, subida: 0 },
    // ---------- Florianópolis ----------
    { len: 500, curva: 0, subida: 0 },
    { len: 700, curva: -0.8, subida: 0 },
    { len: 700, curva: 0, subida: 0 },
  ],
}
