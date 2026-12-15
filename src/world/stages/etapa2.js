/**
 * Etapa 2 — Cachoeirinha → Freeway → Osório → Maquiné.
 * Sai de Canoas pela ponte do Gravataí (banhado, garça), passa pelas fábricas
 * de Gravataí, entra na Freeway (pedágio, arrozal, eucalipto, gado), costeia a
 * Lagoa dos Barros, atravessa o parque eólico de Osório com o morro na frente,
 * pega a BR-101 pra serra e termina entrando na parada de Maquiné pra almoçar.
 *
 * Segmento: { len, curva, subida } — ver etapa1.js.
 */

const PI = Math.PI

export const etapa2 = {
  id: 'cachoeirinha-maquine',
  nome: 'CACHOEIRINHA → MAQUINÉ',
  nomeCurto: 'FREEWAY',
  semente: 2024,
  horaInicial: 9.5,          // continua de onde a etapa 1 parou
  horaFinal: 12.1,           // chega na parada na hora do almoço
  comecaEm: 0,

  // a passagem pra etapa 3: ninguém almoça dirigindo
  cartaoFim: { titulo: 'Parada em Maquiné', sub: 'pastel, banheiro e um cafezinho', subFinal: 'almoço da família · a viagem continua na próxima versão' },

  marcos: [
    { s: 0, nome: 'CACHOEIRINHA' },
    { s: 5700, nome: 'FREEWAY' },
    { s: 14000, nome: 'LAGOA' },
    { s: 17300, nome: 'OSÓRIO' },
    { s: 21600, nome: 'MAQUINÉ' },
  ],

  entradas: [
    { s: 120, titulo: 'Cachoeirinha', sub: 'O ATALHO ERA AQUI' },
    { s: 3350, titulo: 'Gravataí', sub: 'FÁBRICA, FÁBRICA, FÁBRICA' },
    { s: 5750, titulo: 'Freeway', sub: 'TODO MUNDO PRA PRAIA' },
    { s: 14100, titulo: 'Lagoa dos Barros', sub: 'NÃO É O MAR' },
    { s: 17350, titulo: 'Osório', sub: 'CIDADE DOS BONS VENTOS' },
    { s: 21650, titulo: 'Maquiné', sub: 'BR-101 · SERRA À ESQUERDA' },
  ],

  aguas: [
    // o Rio Gravataí e o banhado dos dois lados da ponte
    { nome: 'gravataiEsq', lado: 'esq', de: 1300, ate: 2000, tipo: 'rio', largura: 900, rampa: 120, off: 13 },
    { nome: 'gravataiDir', lado: 'dir', de: 1300, ate: 2000, tipo: 'rio', largura: 900, rampa: 120, off: 13 },
    // a Lagoa dos Barros, colada na Freeway à direita
    { nome: 'lagoaDosBarros', lado: 'dir', de: 13900, ate: 17300, tipo: 'lago', largura: 2000, rampa: 450,
      off: [[13900, 220], [14600, 46], [16500, 52], [17300, 260]] },
  ],

  zonas: [
    // Cachoeirinha: avenida cheia, casas, comércio, a ponte
    { ate: 2400, tema: 'cachoeirinha', chao: 0x66705a, relevo: 0.12, morros: 0.1, largura: 7.5,
      acostamento: 3.0, guardrail: true,
      transito: 1.9, transitoMax: 15, transitoRitmo: 0.85, faixas: 3,
      frota: { caminhao: 3, kombi: 2, fusca: 2, chevette: 2, brasilia: 2, opala: 1 },
      conversa: 'cachoeirinha' },

    // a saída de Cachoeirinha pra Gravataí: todo mundo indo pra praia na mesma hora
    { ate: 3200, tema: 'cachoeirinha', chao: 0x66705a, relevo: 0.12, morros: 0.1, largura: 7.5,
      acostamento: 3.0, guardrail: true,
      transito: 3.3, transitoMax: 19, transitoRitmo: 0.45, onda: 0.85, faixas: 3,
      frota: { caminhao: 3, kombi: 2, fusca: 2, chevette: 2, brasilia: 2, opala: 1 },
      conversa: 'engarrafamento' },

    // Gravataí: fábrica, galpão, caminhão e a entrada da Freeway
    { ate: 5600, tema: 'gravatai', chao: 0x6b6d55, relevo: 0.2, morros: 0.2, largura: 7.5,
      acostamento: 3.5, guardrail: true,
      transito: 1.6, transitoMax: 13, transitoRitmo: 1.0, faixas: 3,
      frota: { caminhao: 4, kombi: 2, chevette: 2, brasilia: 2, fusca: 1, opala: 1 },
      conversa: 'cachoeirinha' },

    // Freeway: quatro faixas, cheia e andando, arrozal a perder de vista
    { ate: 9800, tema: 'freeway', chao: 0x6f9a48, relevo: 0.12, morros: 0.15, largura: 9.4,
      acostamento: 3.5, guardrail: true,
      transito: 3.0, transitoMax: 22, transitoRitmo: 1.3, faixas: 4,
      frota: { opala: 3, chevette: 3, brasilia: 3, fusca: 2, kombi: 2, caminhao: 2 },
      contramao: { canteiro: 6, faixas: 4, densidade: 2.2, ritmo: 1.25 },
      conversa: 'freeway' },

    // ... e abre pra cinco
    { ate: 13900, tema: 'freeway', chao: 0x6f9a48, relevo: 0.12, morros: 0.15, largura: 11.5,
      acostamento: 4.0, guardrail: true,
      transito: 3.2, transitoMax: 24, transitoRitmo: 1.35, faixas: 5,
      frota: { opala: 3, chevette: 3, brasilia: 3, fusca: 2, kombi: 2, caminhao: 2 },
      contramao: { canteiro: 6, faixas: 4, densidade: 2.2, ritmo: 1.25 },
      conversa: 'freeway' },

    // a Lagoa dos Barros encosta na pista
    { ate: 17300, tema: 'lagoa', chao: 0x7a9a55, relevo: 0.1, morros: 0.2, largura: 11.5,
      acostamento: 4.0, guardrail: true,
      transito: 2.7, transitoMax: 21, transitoRitmo: 1.3, faixas: 5,
      frota: { opala: 3, chevette: 3, brasilia: 3, fusca: 2, kombi: 2, caminhao: 2 },
      contramao: { canteiro: 6, faixas: 4, densidade: 1.9, ritmo: 1.25 },
      conversa: 'freeway' },

    // Osório: parque eólico, o morro de frente, a Freeway acabando
    { ate: 21500, tema: 'osorio', chao: 0x6c8f4a, relevo: 0.35, morros: 0.9, largura: 9.4,
      acostamento: 4.0, guardrail: true,
      transito: 2.0, transitoMax: 16, transitoRitmo: 1.2, faixas: 4,
      frota: { opala: 2, chevette: 3, brasilia: 3, fusca: 2, kombi: 3, caminhao: 2 },
      contramao: { canteiro: 6, faixas: 3, densidade: 1.6, ritmo: 1.2 },
      conversa: 'osorio' },

    // BR-101 rumo a Maquiné: duas faixas, serra e mata à esquerda, bananal
    { ate: 99999, tema: 'maquine', chao: 0x4f7a3a, relevo: 0.8, morros: 1.4, largura: 5.0,
      acostamento: 3.0, guardrail: true,
      transito: 0.8, transitoMax: 8, transitoRitmo: 0.9, faixas: 2,
      frota: { caminhao: 4, kombi: 2, fusca: 2, chevette: 1, brasilia: 1 },
      conversa: 'serra' },
  ],

  cenario: [
    // ============================ CACHOEIRINHA (0 – 3200)
    { prop: 'poste', lado: 'ambos', off: 15, cada: 58, de: 0, ate: 5600, apontaPista: true },
    { prop: 'posteLuz', lado: 'ambos', off: 16.5, cada: 115, de: 0, ate: 3200, apontaPista: true },
    { prop: 'casarioAcoriano', lado: 'ambos', off: 23, espalha: 3, cada: 21, de: 0, ate: 1200,
      jitter: 0.3, fachadaPraPista: true, chance: 0.5 },
    { prop: 'predioAnos70', lado: 'ambos', off: 44, espalha: 12, cada: 46, de: 0, ate: 1150,
      jitter: 0.5, fachadaPraPista: true, chance: 0.55 },
    { prop: 'predio', lado: 'ambos', off: 78, espalha: 30, cada: 50, de: 0, ate: 1200,
      jitter: 0.6, giroAleatorio: true, chance: 0.6 },
    { prop: 'arvore', lado: 'ambos', off: 19, espalha: 4, cada: 40, de: 0, ate: 1250,
      escala: [0.65, 0.95], chance: 0.6, giroAleatorio: true },
    { prop: 'outdoor', s: 700, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['TERRENO À VENDA', 'FALE COM O ZÉ'],
               fundo: '#2f6b3a', cor: '#ffffff', cor2: '#ffd21e' } },

    // a ponte do Gravataí, com banhado, junco e garça dos dois lados
    { prop: 'ponteRio', s: 1650, lado: 'centro', off: 0, params: { largura: 10.5 },
      marco: 'ponteGravatai' },
    { prop: 'junco', lado: 'ambos', off: 36, espalha: 30, cada: 7, de: 1330, ate: 1970,
      jitter: 0.6, chance: 0.75, giroAleatorio: true, agua: true },
    { prop: 'garca', lado: 'ambos', off: 48, espalha: 40, cada: 34, de: 1380, ate: 1920,
      jitter: 0.6, chance: 0.7, giroAleatorio: true, agua: true },
    { prop: 'garca', s: 1560, lado: 'dir', off: 24, giro: 0.6, agua: true, marco: 'garca' },
    { prop: 'placaRodovia', s: 1250, lado: 'dir', off: 16,
      texto: { linhas: ['RIO GRAVATAÍ'] } },

    // depois da ponte: galpão, comércio, fábrica
    { prop: 'galpao', lado: 'ambos', off: 52, espalha: 20, cada: 120, de: 2100, ate: 5500,
      chance: 0.7, giroAleatorio: true },
    { prop: 'casarioAcoriano', lado: 'ambos', off: 24, espalha: 3, cada: 26, de: 2100, ate: 3000,
      jitter: 0.4, fachadaPraPista: true, chance: 0.45 },
    { prop: 'arvore', lado: 'ambos', off: 22, espalha: 10, cada: 50, de: 2000, ate: 5600,
      escala: [0.7, 1.0], chance: 0.55, giroAleatorio: true },
    { prop: 'placaRodovia', s: 2900, lado: 'dir', off: 17,
      texto: { linhas: ['Gravataí ↑', 'Freeway · Litoral →'] } },

    // ============================ GRAVATAÍ (3200 – 5600)
    { prop: 'fabrica', lado: 'ambos', off: 150, espalha: 40, cada: 650, de: 3300, ate: 5400,
      chance: 0.8, fachadaPraPista: true },
    { prop: 'fabrica', s: 4300, lado: 'dir', off: 130, giro: -PI / 2, marco: 'fabrica' },
    { prop: 'cegonha', s: 4060, lado: 'dir', off: 22, giro: PI, marco: 'cegonha' },
    { prop: 'cegonha', s: 4110, lado: 'dir', off: 26, giro: PI },
    { prop: 'outdoor', s: 3800, lado: 'esq', off: 26,
      texto: { estilo: 'outdoor', linhas: ['CONTRATA-SE', 'SOLDADOR · TORNEIRO'],
               fundo: '#7a2d2d', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 5150, lado: 'dir', off: 17,
      texto: { linhas: ['FREEWAY · BR-290', 'Osório 75 km'] } },

    // ============================ FREEWAY (5600 – 13900)
    { prop: 'marcoKm', lado: 'dir', off: 16, cada: 1000, de: 6000, ate: 21000 },
    { prop: 'placaRodovia', s: 5950, lado: 'dir', off: 17,
      texto: { linhas: ['PEDÁGIO 500 m', 'tenha o trocado'] } },
    { prop: 'pedagio', s: 6450, lado: 'centro', off: 0, params: { largura: 9.4, faixas: 3 },
      marco: 'pedagio' },

    // arrozal a perder de vista, com quebra-vento de eucalipto e casa de colono
    { prop: 'arrozal', lado: 'ambos', off: 62, espalha: 6, cada: 52, de: 6900, ate: 10200,
      chance: 0.9 },
    { prop: 'arrozal', lado: 'ambos', off: 118, espalha: 8, cada: 52, de: 6900, ate: 10200,
      chance: 0.75 },
    { prop: 'arrozal', s: 7700, lado: 'dir', off: 62, marco: 'arrozal' },
    { prop: 'eucalipto', lado: 'ambos', off: 185, espalha: 4, cada: 12, de: 8400, ate: 9400,
      escala: [0.9, 1.2], chance: 0.9 },
    { prop: 'casebre', lado: 'ambos', off: 150, espalha: 60, cada: 900, de: 7200, ate: 13800,
      chance: 0.7, fachadaPraPista: true },

    // pasto com gado
    { prop: 'cerca', lado: 'ambos', off: 24, cada: 8, de: 10200, ate: 11800, apontaPista: true },
    { prop: 'vaca', lado: 'ambos', off: 50, espalha: 60, cada: 45, de: 10300, ate: 11700,
      chance: 0.55, giroAleatorio: true },
    { prop: 'vaca', s: 10900, lado: 'esq', off: 40, giro: 0.4, marco: 'vaca' },
    { prop: 'arvore', lado: 'ambos', off: 90, espalha: 80, cada: 140, de: 10200, ate: 11800,
      chance: 0.6, giroAleatorio: true },

    { prop: 'arrozal', lado: 'ambos', off: 62, espalha: 6, cada: 52, de: 11800, ate: 13900,
      chance: 0.9 },
    { prop: 'arrozal', lado: 'esq', off: 118, espalha: 8, cada: 52, de: 11800, ate: 13900,
      chance: 0.75 },
    { prop: 'eucalipto', lado: 'esq', off: 190, espalha: 4, cada: 12, de: 12400, ate: 13300,
      escala: [0.9, 1.2], chance: 0.9 },

    { prop: 'outdoor', s: 8200, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['SANTO ANTÔNIO', 'RAPADURA · SONHO'],
               fundo: '#8a4b1d', cor: '#fff3d6', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 9600, lado: 'dir', off: 17,
      texto: { linhas: ['Santo Antônio ↗', 'Osório 45 km'] } },
    { prop: 'outdoor', s: 12600, lado: 'esq', off: 30,
      texto: { estilo: 'outdoor', linhas: ['VAI PRA PRAIA?', 'LEVA O PROTETOR'],
               fundo: '#1f5f8c', cor: '#ffffff', cor2: '#7df0ff' } },

    // ============================ LAGOA DOS BARROS (13900 – 17300)
    { prop: 'junco', lado: 'dir', off: 52, espalha: 14, cada: 11, de: 14500, ate: 16600,
      jitter: 0.6, chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'garca', lado: 'dir', off: 60, espalha: 20, cada: 120, de: 14600, ate: 16400,
      chance: 0.6, giroAleatorio: true, agua: true },
    { prop: 'palmeira', lado: 'dir', off: 34, espalha: 6, cada: 85, de: 14100, ate: 16900,
      escala: [0.8, 1.1], chance: 0.7 },
    { prop: 'vaca', lado: 'esq', off: 55, espalha: 50, cada: 70, de: 14200, ate: 16900,
      chance: 0.4, giroAleatorio: true },
    { prop: 'cerca', lado: 'esq', off: 24, cada: 8, de: 14200, ate: 16900, apontaPista: true },

    // ============================ OSÓRIO (17300 – 21500)
    // parque eólico: cada torre é um marco (as pás giram)
    { prop: 'cataVento', lado: 'dir', off: 300, espalha: 30, cada: 330, de: 17500, ate: 21100,
      jitter: 0.2, marco: 'cataVento' },
    { prop: 'cataVento', lado: 'esq', off: 430, espalha: 40, cada: 400, de: 18300, ate: 21300,
      jitter: 0.2, marco: 'cataVento' },
    { prop: 'cataVento', s: 18900, lado: 'dir', off: 210, marco: 'parqueEolico' },
    { prop: 'morroOsorio', s: 21000, lado: 'esq', off: 950, marco: 'morroOsorio' },
    { prop: 'morroMata', lado: 'esq', off: 700, espalha: 200, cada: 420, de: 19000, ate: 21800,
      escala: [1.2, 1.7], chance: 0.8 },
    { prop: 'vaca', lado: 'ambos', off: 70, espalha: 60, cada: 90, de: 17500, ate: 20500,
      chance: 0.35, giroAleatorio: true },
    { prop: 'outdoor', s: 17900, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['OSÓRIO', 'CIDADE DOS BONS VENTOS'],
               fundo: '#2a6f8c', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 20900, lado: 'dir', off: 17,
      texto: { linhas: ['BR-101 · Torres ↑', 'Maquiné 25 km'] } },

    // ============================ MAQUINÉ (21500 – fim)
    { prop: 'morroMata', lado: 'esq', off: 380, espalha: 160, cada: 240, de: 21600, ate: 25500,
      escala: [1.4, 2.0], chance: 0.9 },
    { prop: 'morroMata', lado: 'dir', off: 520, espalha: 200, cada: 380, de: 21600, ate: 25500,
      escala: [0.8, 1.2], chance: 0.6 },
    { prop: 'bananeira', lado: 'ambos', off: 26, espalha: 40, cada: 14, de: 22000, ate: 25200,
      jitter: 0.6, chance: 0.7, giroAleatorio: true },
    { prop: 'bancaBanana', s: 22700, lado: 'dir', off: 15, giro: -PI / 2, marco: 'bancaBanana' },
    { prop: 'bancaBanana', s: 23350, lado: 'esq', off: 15, giro: PI / 2 },
    { prop: 'outdoor', s: 23100, lado: 'dir', off: 28,
      texto: { estilo: 'outdoor', linhas: ['ÚLTIMA PARADA', 'ANTES DA PRAIA'],
               fundo: '#a8322c', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 23900, lado: 'dir', off: 16,
      texto: { linhas: ['RESTAURANTE', 'PARADA 500 m →'] } },
    { prop: 'paradaMaquine', s: 24470, lado: 'dir', off: 62, giro: -PI / 2, marco: 'paradaMaquine' },
  ],

  segmentos: [
    // ---------- Cachoeirinha ----------
    { len: 300, curva: 0, subida: 0 },
    { len: 380, curva: 0.9, subida: 0 },
    { len: 320, curva: 0, subida: 0 },
    { len: 300, curva: -1.1, subida: 0 },
    { len: 800, curva: 0, subida: 0.004 },       // a ponte, reta (1100 – 1900)
    { len: 360, curva: 0.7, subida: -0.004 },
    { len: 340, curva: -0.9, subida: 0 },
    { len: 500, curva: 0, subida: 0 },
    // ---------- Gravataí ----------
    { len: 420, curva: 1.0, subida: 0.006 },
    { len: 520, curva: 0, subida: 0 },
    { len: 420, curva: -1.3, subida: -0.006 },
    { len: 560, curva: 0.4, subida: 0 },
    { len: 480, curva: 1.4, subida: 0 },        // alça de acesso da Freeway
    // ---------- Freeway ----------
    { len: 1000, curva: 0, subida: 0 },          // pedágio no meio desta reta
    { len: 800, curva: -0.4, subida: 0 },
    { len: 1100, curva: 0, subida: 0 },
    { len: 700, curva: 0.5, subida: 0 },
    { len: 1200, curva: 0, subida: 0 },
    { len: 800, curva: -0.5, subida: 0 },
    { len: 1000, curva: 0, subida: 0 },
    { len: 700, curva: 0.4, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    // ---------- Lagoa dos Barros ----------
    { len: 600, curva: -0.6, subida: 0 },
    { len: 1400, curva: 0.15, subida: 0 },
    { len: 1100, curva: -0.2, subida: 0 },
    // ---------- Osório ----------
    { len: 700, curva: 0, subida: 0 },
    { len: 800, curva: -0.7, subida: 0 },
    { len: 1000, curva: 0, subida: 0 },
    { len: 800, curva: 0.6, subida: 0 },
    { len: 800, curva: 0, subida: 0 },
    // ---------- BR-101, Maquiné ----------
    { len: 500, curva: 1.8, subida: 0 },
    { len: 600, curva: 0, subida: 0.01 },
    { len: 450, curva: -1.4, subida: 0.006 },
    { len: 500, curva: 0.9, subida: -0.006 },
    { len: 550, curva: -0.6, subida: 0 },
    { len: 600, curva: 0, subida: 0 },
    { len: 400, curva: 0, subida: 0 },
  ],
}
