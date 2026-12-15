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
  horaInicial: 6.1,          // sai de casa cedo, como toda família que vai pra praia
  horaFinal: 9.5,            // passa Canoas no meio da manhã
  cartaoFim: { titulo: 'Cachoeirinha', sub: 'agora, sim, rumo à Freeway' },
  comecaEm: 0,

  // chuva autoral: pega os gurís bem no meio do nada
  clima: [
    { de: 13520, ate: 15640, chuva: 1.0, rampa: 500 },
    { de: 17940, ate: 19340, chuva: 0.45, rampa: 350 },
  ],

  // marcos mostrados no trilho de progresso do HUD
  marcos: [
    { s: 0, nome: 'POA' },
    { s: 4300, nome: 'LOMBA' },
    { s: 9400, nome: 'VIAMÃO' },
    { s: 13120, nome: 'A VOLTA' },
    { s: 16340, nome: 'POA 2' },
    { s: 19940, nome: 'CANOAS' },
  ],

  // placas de boas-vindas que aparecem em tela cheia
  entradas: [
    { s: 120, titulo: 'Porto Alegre', sub: 'CAPITAL · RS' },
    { s: 4400, titulo: 'Lomba do Pinheiro', sub: 'O UNO SENTE A SUBIDA' },
    { s: 9450, titulo: 'Viamão', sub: 'TERRA DE NINGUÉM' },
    { s: 13220, titulo: 'Meia-volta', sub: 'O PAI NÃO ADMITE' },
    { s: 16390, titulo: 'Porto Alegre', sub: 'OUTRA VEZ' },
    { s: 19990, titulo: 'Canoas', sub: 'OBRA DESDE 1994' },
  ],

  // Lagos, rios e mar (ver trackBuilder): o chão daquele lado afunda depois
  // da beira e o espelho d'água fica chato, no nível da pista mais baixa do trecho.
  aguas: [
    // o Guaíba à esquerda na saída: a beira cola na orla, abre pro Beira-Rio
    // e pro Gasômetro, e se afasta atrás do Mercado
    { nome: 'guaiba', lado: 'esq', de: 0, ate: 2250, tipo: 'rio', largura: 1700, rampa: 200,
      // o aterro do Beira-Rio entra no rio (1100–1400); o Gasômetro tem a sua ponta
      off: [[0, 38], [660, 38], [760, 95], [960, 95], [1040, 40], [1110, 390], [1390, 390],
        [1470, 92], [1640, 92], [1740, 135], [2250, 140]] },
    // o delta do Jacuí atrás da Arena, onde passa a Ponte do Guaíba
    { nome: 'delta', lado: 'esq', de: 18740, ate: 20340, tipo: 'rio', largura: 1600, rampa: 300,
      off: [[18740, 300], [19340, 320], [20340, 300]] },
    // fim de Viamão: a Lagoa dos Patos aparece à esquerda (a volta passa pela direita) e a guria jura que é o mar
    { nome: 'lagoaDosPatos', lado: 'esq', de: 10720, ate: 12820, tipo: 'rio', largura: 1900,
      rampa: 400, off: [[10720, 170], [11120, 75], [12160, 90], [12820, 210]] },
  ],

  // Cada zona define a cara do trecho: largura, chão, acostamento, guard-rail,
  // quanto trânsito tem e de que conversa a família está no clima.
  //   transito     densidade (0 = estrada vazia, 3 = cheia, 10 = trancada)
  //   transitoMax  teto de carros ao mesmo tempo
  //   transitoRitmo multiplica a velocidade do trânsito (0.3 = arrastado)
  //   onda         0..1, pare-e-siga · frota  pesos por tipo de carro
  //   contramao    pista dupla: { canteiro, faixas, densidade, ritmo, onda }
  //   relevo       ondulação do chão perto da pista · morros  altura dos morros do fundo (0 = plano)
  zonas: [
    // orla do Guaíba, Beira-Rio: avenida larga de três faixas, cheia mas andando
    { ate: 1500, tema: 'urbano', chao: 0x5c5566, relevo: 0.12, morros: 0.35, largura: 7.5,
      acostamento: 3.2, guardrail: true,
      transito: 3.6, transitoMax: 28, transitoRitmo: 0.9, faixas: 3,
      frota: { fusca: 3, chevette: 3, brasilia: 2, opala: 2, kombi: 2, caminhao: 1 },
      conversa: 'cidade' },

    // Centro Histórico: duas faixas, sinaleira atrás de sinaleira
    { ate: 2300, tema: 'urbano', chao: 0x5c5566, relevo: 0.12, morros: 0.35, largura: 5.0,
      acostamento: 2.6, guardrail: true,
      transito: 4.8, transitoMax: 28, transitoRitmo: 0.65, onda: 0.45, faixas: 2,
      frota: { fusca: 3, chevette: 3, brasilia: 3, opala: 1, kombi: 3 },
      conversa: 'cidade' },

    // saída da cidade pela Bento Gonçalves: todo mundo saindo junto, trancado
    { ate: 3400, tema: 'avenida', chao: 0x6b6a58, relevo: 0.25, morros: 0.2, largura: 5.0,
      acostamento: 3.0, guardrail: true,
      transito: 6.8, transitoMax: 36, transitoRitmo: 0.42, onda: 0.9, faixas: 2,
      frota: { fusca: 3, chevette: 3, brasilia: 3, opala: 2, kombi: 2, caminhao: 2 },
      conversa: 'avenida' },

    // zona leste: o trânsito solta, três faixas rumo à Lomba (o pai jura que é o caminho da Freeway)
    { ate: 4300, tema: 'avenida', chao: 0x6b6a58, relevo: 0.25, morros: 0.2, largura: 7.2,
      acostamento: 3.4, guardrail: true,
      transito: 2.6, transitoMax: 24, transitoRitmo: 1.05, faixas: 3,
      conversa: 'avenida' },

    // estrada de duas faixas, pouca gente
    { ate: 8300, tema: 'campo', chao: 0x5e7a45, relevo: 1.0, morros: 1.0, largura: 5.0,
      acostamento: 3.5, guardrail: true,
      transito: 0.5, transitoMax: 7, transitoRitmo: 1.1, faixas: 2,
      conversa: 'campo' },

    { ate: 9300, tema: 'periferia', chao: 0x7a6a4a, relevo: 0.75, morros: 0.8, largura: 5.0,
      acostamento: 3.0, guardrail: false,
      transito: 0.3, transitoMax: 4, transitoRitmo: 0.9, faixas: 2,
      conversa: 'deserto' },

    // Viamão: estrada de terra ruim e quase ninguém
    { ate: 13120, tema: 'deserto', chao: 0xa9793f, relevo: 0.9, morros: 0.9, largura: 5.2,
      acostamento: 4.0, guardrail: false, terra: true,
      transito: 0.1, transitoMax: 2, transitoRitmo: 0.75, faixas: 2,
      frota: { kombi: 3, fusca: 2, caminhao: 1, brasilia: 1 },
      conversa: 'deserto' },

    // a volta, de cara feia e na chuva: estrada boa, quase vazia, dá pra correr
    { ate: 16340, tema: 'volta', chao: 0x6e7a52, relevo: 0.8, morros: 1.0, largura: 7.5,
      acostamento: 3.4, guardrail: true,
      transito: 0.8, transitoMax: 9, transitoRitmo: 1.1, faixas: 3,
      conversa: 'campo' },

    // Porto Alegre de novo, agora devagar: a cidade inteira indo pro mesmo lado
    { ate: 18200, tema: 'engarrafamento', chao: 0x58515f, relevo: 0.1, morros: 0.3, largura: 7.5,
      acostamento: 2.6, guardrail: true,
      transito: 7.2, transitoMax: 40, transitoRitmo: 0.5, onda: 1, faixas: 3,
      frota: { fusca: 3, chevette: 3, brasilia: 3, opala: 2, kombi: 2, caminhao: 1 },
      conversa: 'engarrafamento' },

    // o funil da saída pra Canoas (Arena, Ponte do Guaíba): engarrafamento de
    // verdade, as três faixas trancadas e a fila andando de onda em onda. O
    // acostamento é mais largo — o pai jura que não vai usar.
    { ate: 19940, tema: 'engarrafamento', chao: 0x58515f, relevo: 0.1, morros: 0.3, largura: 7.5,
      acostamento: 3.4, guardrail: true,
      transito: 10, transitoMax: 54, transitoRitmo: 0.3, onda: 1, faixas: 3,
      frota: { fusca: 3, chevette: 3, brasilia: 3, opala: 2, kombi: 3, caminhao: 2 },
      conversa: 'engarrafamento' },

    // Canoas: BR-116 de quatro faixas, lotada mas andando bem
    { ate: 21880, tema: 'canoas', chao: 0x6b6a58, relevo: 0.2, morros: 0.0, largura: 9.2,
      acostamento: 2.4, guardrail: true,
      transito: 4.2, transitoMax: 30, transitoRitmo: 1.05, faixas: 4,
      frota: { caminhao: 4, kombi: 2, fusca: 2, chevette: 2, brasilia: 2, opala: 2 },
      contramao: { canteiro: 3, faixas: 3, densidade: 3.6, ritmo: 1.0, max: 18 },
      conversa: 'canoas' },

    // ... até a obra eterna, que come uma faixa e segura todo mundo
    { ate: 99999, tema: 'canoas', chao: 0x6b6a58, relevo: 0.2, morros: 0.0, largura: 7.0,
      acostamento: 2.2, guardrail: true,
      transito: 3.9, transitoMax: 26, transitoRitmo: 0.7, onda: 0.35, faixas: 3,
      frota: { caminhao: 4, kombi: 2, fusca: 2, chevette: 2, brasilia: 2, opala: 1 },
      contramao: { canteiro: 3, faixas: 2, densidade: 3.3, ritmo: 0.75, onda: 0.4, max: 16 },
      conversa: 'canoas' },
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
    { prop: 'posteLuz', lado: 'ambos', off: 16.5, cada: 115, de: 400, ate: 4300, apontaPista: true },
    { prop: 'poste', lado: 'dir', off: 17, cada: 110, de: 4300, ate: 9300, apontaPista: true },
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 1000, ate: 11720 },
    { prop: 'placaSeta', lado: 'esq', off: 14, cada: 420, de: 4600, ate: 8200, chance: 0.6 },

    // ============================ PORTO ALEGRE (0 – 2300)
    // Sai da Zona Sul pela orla: o Guaíba à esquerda o tempo todo, com o
    // Beira-Rio e o Gasômetro na beira d'água; a cidade à direita, alta e
    // envidraçada perto do estádio, anos 70 no meio, e no Centro o casario e
    // os prédios ecléticos dos dois lados. Prédio na cidade olha pra rua
    // (giro ±π/2: a fachada +Z vira pro asfalto).
    { prop: 'predioAnos70', lado: 'dir', off: 44, espalha: 12, cada: 34, de: 0, ate: 1450,
      jitter: 0.4, fachadaPraPista: true, chance: 0.85 },
    { prop: 'torreVidro', lado: 'dir', off: 115, espalha: 40, cada: 150, de: 0, ate: 1500,
      jitter: 0.6, fachadaPraPista: true },
    { prop: 'predio', lado: 'dir', off: 82, espalha: 22, cada: 42, de: 0, ate: 1500,
      jitter: 0.6, giroAleatorio: true, chance: 0.6 },
    // Centro Histórico
    { prop: 'predioEcletico', lado: 'dir', off: 36, espalha: 6, cada: 26, de: 1450, ate: 2400,
      jitter: 0.3, fachadaPraPista: true },
    { prop: 'casarioAcoriano', lado: 'dir', off: 24, espalha: 2, cada: 17, de: 1450, ate: 2400,
      jitter: 0.2, fachadaPraPista: true, chance: 0.5 },
    { prop: 'predioAnos70', lado: 'dir', off: 78, espalha: 20, cada: 40, de: 1450, ate: 2400,
      jitter: 0.5, fachadaPraPista: true, chance: 0.8 },
    { prop: 'predioEcletico', lado: 'esq', off: 36, espalha: 6, cada: 26, de: 2000, ate: 2400,
      jitter: 0.3, fachadaPraPista: true },
    { prop: 'casarioAcoriano', lado: 'esq', off: 24, espalha: 2, cada: 17, de: 2000, ate: 2400,
      jitter: 0.2, fachadaPraPista: true, chance: 0.5 },
    { prop: 'muro', lado: 'dir', off: 19, cada: 8, de: 150, ate: 500, chance: 0.75,
      apontaPista: true },
    { prop: 'viaduto', lado: 'centro', off: 0, cada: 620, de: 700, ate: 1700 },
    { prop: 'arvore', lado: 'ambos', off: 20, espalha: 5, cada: 44, de: 0, ate: 2400,
      escala: [0.7, 1.0], chance: 0.7, giroAleatorio: true },

    // a orla nova, colada no Guaíba
    { prop: 'orla', lado: 'esq', off: 24, cada: 40, de: 0, ate: 680 },
    { prop: 'orla', lado: 'esq', off: 24, cada: 40, de: 1040, ate: 1700 },

    // o Gigante no aterro, e o Morro Santa Teresa com as antenas do outro lado, mais adiante
    { prop: 'beiraRio', s: 1250, lado: 'esq', off: 240, giro: Math.PI / 2, marco: 'beiraRio',
      agua: true },
    { prop: 'morroMata', s: 1600, lado: 'dir', off: 520, escala: 1.4 },
    { prop: 'antenasTV', s: 1600, lado: 'dir', off: 520, y: 60, marco: 'antenasTV' },
    { prop: 'gasometro', s: 1560, lado: 'esq', off: 100, marco: 'gasometro', agua: true },
    { prop: 'monumentoCuia', s: 560, lado: 'esq', off: 30, escala: 1.15 },

    // Centro: Casa de Cultura, Mercado, Catedral no alto, e o Viaduto da Borges por cima da rua
    { prop: 'casaDeCultura', s: 1760, lado: 'dir', off: 56, giro: -Math.PI / 2,
      marco: 'casaDeCultura' },
    { prop: 'mercadoPublico', s: 1960, lado: 'esq', off: 78, giro: Math.PI / 2,
      marco: 'mercadoPublico' },
    { prop: 'catedral', s: 2080, lado: 'dir', off: 135, giro: -Math.PI / 2, y: 6,
      marco: 'catedral' },
    { prop: 'viadutoBorges', s: 2240, lado: 'centro', off: 0, marco: 'viadutoBorges' },

    { prop: 'outdoor', s: 760, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['VAI PRA PRAIA?', 'LEVA O PROTETOR'],
               fundo: '#1f4fa8', cor: '#ffffff', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 2180, lado: 'dir', off: 16,
      texto: { linhas: ['Freeway  →', 'Viamão  ↗'] } },

    // ============================ ZONA LESTE / AVENIDA (2300 – 4300)
    // Bento Gonçalves: anos 70 e casinha baixa na avenida, vila subindo o morro
    { prop: 'predioAnos70', lado: 'ambos', off: 42, espalha: 12, cada: 55, de: 2300, ate: 3600,
      jitter: 0.5, fachadaPraPista: true, chance: 0.7 },
    { prop: 'casarioAcoriano', lado: 'ambos', off: 25, espalha: 3, cada: 22, de: 2300, ate: 4000,
      jitter: 0.4, fachadaPraPista: true, chance: 0.45 },
    { prop: 'vilaMorro', lado: 'ambos', off: 120, espalha: 50, cada: 210, de: 2600, ate: 4300,
      jitter: 0.5, fachadaPraPista: true, chance: 0.75 },
    { prop: 'galpao', lado: 'ambos', off: 36, espalha: 14, cada: 180, de: 3000, ate: 4300,
      jitter: 0.4, giroAleatorio: true, chance: 0.7 },
    { prop: 'posto', s: 2900, lado: 'dir', off: 30 },
    { prop: 'posto', s: 3850, lado: 'esq', off: 32, giro: Math.PI },
    { prop: 'predio', lado: 'ambos', off: 66, espalha: 34, cada: 60, de: 2300, ate: 4300,
      jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'caixaDagua', s: 3300, lado: 'dir', off: 62 },
    { prop: 'caixaDagua', s: 4050, lado: 'esq', off: 70 },
    { prop: 'telefone', lado: 'dir', off: 14, cada: 300, de: 2400, ate: 4300, chance: 0.6 },
    { prop: 'outdoor', s: 3450, lado: 'esq', off: 28,
      texto: { estilo: 'outdoor', linhas: ['BRIQUE DA REDENÇÃO', 'TODO DOMINGO'],
               fundo: '#8c2d4a', cor: '#ffe9c9', cor2: '#ffffff' } },
    { prop: 'placaRodovia', s: 4120, lado: 'dir', off: 16,
      texto: { linhas: ['Viamão  ←', 'Litoral  →'] } },

    // ============================ LOMBA DO PINHEIRO (4300 – 8300) — morro e campo aberto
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
    { prop: 'cruz', s: 7100, lado: 'dir', off: 44, escala: 1.3 },
    { prop: 'placaRodovia', s: 5450, lado: 'dir', off: 17,
      texto: { linhas: ['Viamão 38 km', 'Tramandaí 96'] } },
    { prop: 'outdoor', s: 6900, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['ERVA-MATE', 'DO GAÚCHO'],
               fundo: '#1d6b45', cor: '#ffffff', cor2: '#ffd21e' } },

    // ============================ PERIFERIA (8300 – 9300) — começa a estranhar
    { prop: 'barraco', lado: 'ambos', off: 28, espalha: 16, cada: 42, de: 8300, ate: 9400,
      jitter: 0.5, giroAleatorio: true, chance: 0.85 },
    { prop: 'arvoreSeca', lado: 'ambos', off: 24, espalha: 14, cada: 34, de: 8300, ate: 12120,
      escala: [0.8, 1.3], giroAleatorio: true, chance: 0.7 },
    { prop: 'sucata', lado: 'ambos', off: 23, espalha: 10, cada: 58, de: 8400, ate: 12120,
      giroAleatorio: true, chance: 0.75 },
    { prop: 'casebre', lado: 'esq', off: 90, espalha: 60, cada: 24, de: 8600, ate: 9800,
      jitter: 0.7, giroAleatorio: true },

    // ============================ VIAMÃO (9300 →) — Mad Max
    { prop: 'porticoViamao', s: 9400, lado: 'centro', off: 0,
      texto: { estilo: 'portico', linhas: ['BEM-VINDO A', 'VIAMÃO'] } },
    { prop: 'bandeiraRS', s: 9330, lado: 'esq', off: 24, escala: 1.2 },
    { prop: 'igrejaMatriz', s: 9800, lado: 'dir', off: 72, giro: -Math.PI / 2, marco: 'igrejaMatriz' },
    // no fim, a Lagoa dos Patos com o Farol de Itapuã na ponta das pedras
    { prop: 'farolItapua', s: 12520, lado: 'esq', off: 300, agua: true, marco: 'farolItapua' },
    { prop: 'torreVigia', s: 9460, lado: 'dir', off: 26 },
    { prop: 'barrilFogo', lado: 'ambos', off: 19, espalha: 5, cada: 95, de: 9300, ate: 12120,
      chance: 0.8, jitter: 0.5 },
    { prop: 'defensa', lado: 'ambos', off: 18, cada: 4, de: 9300, ate: 9840 },
    { prop: 'pilhaPneus', lado: 'ambos', off: 21, espalha: 7, cada: 48, de: 9300, ate: 12120,
      chance: 0.7, giroAleatorio: true },
    { prop: 'tambor', lado: 'ambos', off: 20, espalha: 9, cada: 37, de: 9400, ate: 12120,
      chance: 0.6, giroAleatorio: true },
    { prop: 'barraco', lado: 'ambos', off: 34, espalha: 22, cada: 70, de: 9400, ate: 12120,
      jitter: 0.6, giroAleatorio: true, chance: 0.75 },
    { prop: 'cactus', lado: 'ambos', off: 28, espalha: 24, cada: 26, de: 9500, ate: 12120,
      escala: [0.8, 1.4], giroAleatorio: true, chance: 0.65 },
    { prop: 'capim', lado: 'ambos', off: 17, espalha: 8, cada: 13, de: 9300, ate: 12120,
      escala: [0.6, 1.1], chance: 0.6, giroAleatorio: true },
    { prop: 'torreVigia', lado: 'ambos', off: 34, cada: 900, de: 9940, ate: 11720, chance: 0.7 },
    { prop: 'casebre', lado: 'dir', off: 95, espalha: 70, cada: 26, de: 9840, ate: 10260,
      jitter: 0.7, giroAleatorio: true },
    { prop: 'caixaDagua', s: 10140, lado: 'dir', off: 78 },
    { prop: 'cruz', s: 10244, lado: 'esq', off: 60, escala: 1.6 },
    { prop: 'bandeiraRS', s: 10402, lado: 'dir', off: 26 },
    { prop: 'outdoor', s: 10165, lado: 'dir', off: 30,
      texto: { estilo: 'outdoor', linhas: ['ÁGUA  ·  GASOLINA', 'PERGUNTE O PREÇO'],
               fundo: '#7a3b1f', cor: '#ffe9c9', cor2: '#ff7a3d' } },
    { prop: 'placaRodovia', s: 11420, lado: 'dir', off: 18,
      texto: { linhas: ['Litoral SC', 'Torres 142km'] } },
    { prop: 'placaRodovia', s: 12820, lado: 'dir', off: 18,
      texto: { linhas: ['RETORNO', 'P. Alegre ←'] } },

    // ============================ A VOLTA (15200 – 19400) — na chuva, de cara feia
    { prop: 'arvore', lado: 'ambos', off: 24, espalha: 26, cada: 26, de: 13120, ate: 16340,
      escala: [0.8, 1.35], jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'eucalipto', lado: 'ambos', off: 21, espalha: 7, cada: 23, de: 13320, ate: 15040,
      escala: [0.85, 1.2], jitter: 0.4, chance: 0.75 },
    { prop: 'cerca', lado: 'ambos', off: 20, cada: 6, de: 13220, ate: 16340, chance: 0.85 },
    { prop: 'capim', lado: 'ambos', off: 15, espalha: 5, cada: 11, de: 13120, ate: 16340,
      escala: [0.7, 1.3], chance: 0.7, giroAleatorio: true },
    { prop: 'casebre', lado: 'ambos', off: 62, espalha: 38, cada: 180, de: 13520, ate: 16340,
      jitter: 0.6, giroAleatorio: true, chance: 0.8 },
    { prop: 'poste', lado: 'dir', off: 16, cada: 95, de: 13120, ate: 16340, apontaPista: true },
    { prop: 'marcoKm', lado: 'dir', off: 13, cada: 1000, de: 13420, ate: 23440 },
    { prop: 'posto', s: 14640, lado: 'dir', off: 30 },
    { prop: 'outdoor', s: 14095, lado: 'dir', off: 29,
      texto: { estilo: 'outdoor', linhas: ['VOCÊ ESTÁ INDO', 'PRO LADO ERRADO'],
               fundo: '#6b2d3a', cor: '#ffe9c9', cor2: '#ffd21e' } },
    { prop: 'placaRodovia', s: 15746, lado: 'dir', off: 17,
      texto: { linhas: ['POA 9 km', 'Litoral →'] } },
    { prop: 'igreja', s: 15340, lado: 'esq', off: 64 },
    { prop: 'caixaDagua', s: 14340, lado: 'dir', off: 56 },

    // ============================ POA DE NOVO (19400 – 23000) — parado
    // Entra pela zona norte: anos 70 e casario, vila no morro, o Trensurb
    // correndo do lado (e ganhando da gente), a Rodoviária, e no fim a Arena
    // e a Ponte do Guaíba na beira do delta, à esquerda.
    { prop: 'predioAnos70', lado: 'ambos', off: 40, espalha: 14, cada: 30, de: 16340, ate: 18640,
      jitter: 0.5, fachadaPraPista: true, chance: 0.8 },
    { prop: 'casarioAcoriano', lado: 'ambos', off: 23, espalha: 2, cada: 19, de: 16340, ate: 17940,
      jitter: 0.3, fachadaPraPista: true, chance: 0.45 },
    { prop: 'predio', lado: 'dir', off: 76, espalha: 30, cada: 36, de: 16340, ate: 20040,
      jitter: 0.6, giroAleatorio: true, chance: 0.7 },
    // à esquerda a cidade acaba antes, pra Arena aparecer inteira desde longe
    { prop: 'predio', lado: 'esq', off: 76, espalha: 30, cada: 36, de: 16340, ate: 18440,
      jitter: 0.6, giroAleatorio: true, chance: 0.7 },
    { prop: 'predioEcletico', lado: 'dir', off: 36, espalha: 6, cada: 40, de: 17140, ate: 18740,
      jitter: 0.4, fachadaPraPista: true, chance: 0.6 },
    { prop: 'vilaMorro', lado: 'ambos', off: 150, espalha: 50, cada: 260, de: 16440, ate: 18440,
      jitter: 0.5, fachadaPraPista: true, chance: 0.8 },
    { prop: 'galpao', lado: 'dir', off: 44, cada: 160, de: 18740, ate: 19940, chance: 0.8,
      giroAleatorio: true },
    { prop: 'poste', lado: 'ambos', off: 13.5, cada: 52, de: 16340, ate: 23640, apontaPista: true },
    { prop: 'muro', lado: 'ambos', off: 17, cada: 8, de: 16440, ate: 17540, chance: 0.8,
      apontaPista: true },
    { prop: 'viaduto', lado: 'centro', off: 0, cada: 560, de: 16740, ate: 18540 },
    { prop: 'telefone', lado: 'dir', off: 13, cada: 280, de: 16540, ate: 23540, chance: 0.6 },
    { prop: 'arvore', lado: 'ambos', off: 18, espalha: 4, cada: 46, de: 16340, ate: 19940,
      escala: [0.65, 0.95], chance: 0.6, giroAleatorio: true },
    { prop: 'outdoor', s: 17740, lado: 'dir', off: 26,
      texto: { estilo: 'outdoor', linhas: ['PACIÊNCIA', 'É UMA VIRTUDE'],
               fundo: '#243f7a', cor: '#ffffff', cor2: '#7df0ff' } },
    { prop: 'rodoviaria', s: 18290, lado: 'esq', off: 58, giro: Math.PI / 2, marco: 'rodoviaria' },
    { prop: 'arenaGremio', s: 19440, lado: 'esq', off: 175, giro: Math.PI / 2, marco: 'arena' },
    { prop: 'ponteGuaiba', s: 19990, lado: 'esq', off: 620, giro: Math.PI / 2, marco: 'ponteGuaiba', agua: true },
    { prop: 'placaRodovia', s: 19740, lado: 'dir', off: 16,
      texto: { linhas: ['BR-116  ↑', 'Canoas · Aeroporto'] } },

    // o Trensurb, do centro até Canoas, sempre à direita (o trem roda na reta do aeroporto)
    { prop: 'trensurb', lado: 'dir', off: 27, cada: 40, de: 17540, ate: 23640 },
    { prop: 'tremTrensurb', s: 20790, lado: 'dir', off: 27, marco: 'trem' },

    // ============================ CANOAS (23000 →) — BR-116 cheia, aeroporto, e a obra eterna
    { prop: 'galpao', lado: 'ambos', off: 46, espalha: 10, cada: 85, de: 21140, ate: 23640,
      jitter: 0.4, giroAleatorio: true },
    { prop: 'predio', lado: 'ambos', off: 70, espalha: 26, cada: 44, de: 21540, ate: 23640,
      jitter: 0.6, giroAleatorio: true, chance: 0.7 },
    { prop: 'predioAnos70', lado: 'esq', off: 60, espalha: 16, cada: 60, de: 19940, ate: 20440,
      jitter: 0.5, fachadaPraPista: true, chance: 0.7 },
    // o Laçador na entrada do aeroporto (do lado de lá da pista contrária)
    { prop: 'lacador', s: 20590, lado: 'esq', off: 34, escala: 1.6, y: 4, marco: 'lacador' },
    { prop: 'aeroporto', s: 20990, lado: 'dir', off: 300, giro: -Math.PI / 2, marco: 'aeroporto' },
    // vem de frente, desce por cima da pista e some atrás, à direita, no rumo do aeroporto
    { prop: 'aviaoPouso', s: 20940, lado: 'centro', off: 0, giro: -Math.PI / 2 + 0.4, marco: 'aviao' },
    { prop: 'jatoPedestal', s: 21940, lado: 'dir', off: 48, giro: -Math.PI / 2, marco: 'baseAerea' },
    // a obra: estreita, cone, pneu e tambor
    { prop: 'defensa', lado: 'ambos', off: 8.6, cada: 4, de: 22140, ate: 23640 },
    { prop: 'placaSeta', lado: 'esq', off: 11, cada: 160, de: 22240, ate: 23540 },
    { prop: 'pilhaPneus', lado: 'ambos', off: 11, espalha: 2, cada: 90, de: 22240, ate: 23540,
      chance: 0.7, giroAleatorio: true },
    { prop: 'tambor', lado: 'dir', off: 10.5, espalha: 1.5, cada: 48, de: 22140, ate: 23540,
      chance: 0.7 },
    { prop: 'caixaDagua', s: 22640, lado: 'dir', off: 52 },
    { prop: 'outdoor', s: 22440, lado: 'dir', off: 34,
      texto: { estilo: 'outdoor', linhas: ['OBRAS NA PISTA', 'DESDE 1994'],
               fundo: '#a8601c', cor: '#2b1030', cor2: '#ffffff' } },
    { prop: 'placaRodovia', s: 23340, lado: 'dir', off: 14,
      texto: { linhas: ['Gravataí 18km', 'Osório 86 km'] } },

    // ============================ MORROS DO FUNDO (barato: ~60 tris cada, assam junto)
    // Porto Alegre: morros com mata (Santa Teresa, Petrópolis); o Guaíba fica à esquerda
    { prop: 'morroMata', lado: 'dir', off: 340, espalha: 200, cada: 300, de: 0, ate: 2400,
      jitter: 0.5, giroAleatorio: true, chance: 0.8 },
    { prop: 'morroMata', lado: 'esq', off: 360, espalha: 160, cada: 330, de: 1500, ate: 2400,
      jitter: 0.5, giroAleatorio: true, chance: 0.7 },
    // avenida: quase nada, é plano
    { prop: 'morroMata', lado: 'dir', off: 420, espalha: 100, cada: 420, de: 2400, ate: 4300,
      jitter: 0.5, giroAleatorio: true, chance: 0.5 },
    // Lomba do Pinheiro: é morro mesmo
    { prop: 'morroMata', lado: 'ambos', off: 290, espalha: 200, cada: 230, de: 4300, ate: 8400,
      escala: [0.9, 1.4], jitter: 0.5, giroAleatorio: true, chance: 0.85 },
    // periferia: a mata vai secando
    { prop: 'morroSeco', lado: 'ambos', off: 300, espalha: 200, cada: 260, de: 8400, ate: 9400,
      jitter: 0.5, giroAleatorio: true, chance: 0.8 },
    // Viamão: mesas e pedra pelada de Mad Max
    { prop: 'morroSeco', lado: 'ambos', off: 300, espalha: 220, cada: 240, de: 9400, ate: 13220,
      escala: [0.9, 1.5], jitter: 0.5, giroAleatorio: true, chance: 0.8 },
    // a volta: morro com mata de novo, e cinza de chuva
    { prop: 'morroMata', lado: 'ambos', off: 300, espalha: 200, cada: 240, de: 13220, ate: 16440,
      escala: [0.9, 1.4], jitter: 0.5, giroAleatorio: true, chance: 0.85 },
    // Porto Alegre outra vez: só uns morros longe
    { prop: 'morroMata', lado: 'dir', off: 380, espalha: 120, cada: 340, de: 16440, ate: 19940,
      jitter: 0.5, giroAleatorio: true, chance: 0.6 },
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

    // ---------- Lomba do Pinheiro: subida, descida e campo aberto ----------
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
    { len: 420, curva: 4.6, subida: 0.01 },
    { len: 320, curva: -2.2, subida: -0.03 },
    { len: 560, curva: 1.4, subida: 0.015 },
    { len: 420, curva: -4.8, subida: 0 },
    { len: 600, curva: 0.6, subida: -0.02 },

    // ---------- a meia-volta: o pai finalmente aceita (sem dizer nada) ----------
    { len: 420, curva: 3.8, subida: 0.01 },      // o retorno
    { len: 380, curva: 3.4, subida: -0.01 },
    { len: 520, curva: 0.2, subida: 0.02 },

    // ---------- voltando pra capital, agora na chuva ----------
    { len: 640, curva: -2.8, subida: -0.03 },
    { len: 560, curva: 3.2, subida: -0.02 },
    { len: 420, curva: -1.6, subida: 0.015 },
    { len: 580, curva: 2.0, subida: -0.035 },

    // ---------- engarrafamento de Porto Alegre ----------
    { len: 440, curva: -1.8, subida: 0.01 },
    { len: 380, curva: 1.2, subida: 0 },
    { len: 520, curva: 0, subida: -0.015 },
    { len: 460, curva: -2.2, subida: 0.02 },
    { len: 400, curva: 1.6, subida: 0 },
    { len: 480, curva: 0, subida: 0 },
    { len: 420, curva: 2.4, subida: -0.01 },
    // Humaitá: esquerda longa e suave mirando a Arena, depois passa por ela
    // e pela Ponte do Guaíba (as duas à esquerda, na beira do delta)
    { len: 600, curva: -0.7, subida: 0 },
    { len: 560, curva: 0.3, subida: 0 },

    // ---------- Canoas: BR-116 cheia ----------
    // (vira pro norte e não volta mais: lá a oeste passa a Zona Leste, do começo da etapa)
    { len: 500, curva: 1.5, subida: 0.01 },      // abre pra direita, rumo ao aeroporto
    { len: 700, curva: 0.9, subida: 0 },         // aeroporto: avião baixando, Trensurb do lado
    { len: 400, curva: 0.6, subida: 0 },
    { len: 600, curva: 1.2, subida: -0.01 },     // Base Aérea
    // ---------- Canoas, estreita e esburacada ----------
    { len: 380, curva: 1, subida: 0 },
    { len: 320, curva: -1.2, subida: 0.015 },
    { len: 440, curva: 0.3, subida: -0.01 },
    { len: 400, curva: 0, subida: 0 },
  ],
}
