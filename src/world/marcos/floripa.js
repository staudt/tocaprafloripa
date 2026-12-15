import * as THREE from 'three'
import { caixa, cilindro, cone, cunha, junta, pinta } from '../geo.js'
import { ent, esc, mul, barra, ripa, bola, fim, morroGirado, degrade } from '../kit.js'

/**
 * Marcos da última etapa, de Laguna até a Ilha: os guindastes do porto de
 * Imbituba, os costões da Praia do Rosa com a baleia-franca e o filhote, o
 * luau na areia, o Morro do Cambirela por cima de Palhoça, a ponte da Baía
 * Sul (a que o Uno atravessa) e a Ponte Hercílio Luz, acesa, do lado.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * chão em y = 0. Com giro 0 o modelo fica alinhado com a pista: −Z é pra onde
 * o jogador vai e +X é a direita da pista. É tudo de noite: o que tem que
 * aparecer leva luz (emissivo), o resto é silhueta.
 */

const PI = Math.PI

const GRANITO = [0x7d736b, 0x8a7f75, 0x6c645e, 0x958a7e]
const MATA = [0x2f5a30, 0x386536, 0x2a5030, 0x41703a]
const LUZ_QUENTE = 0xfff0c0

// =====================================================================================
// 1. O PORTO DE IMBITUBA: guindaste de contêiner e pilhas de caixa
// =====================================================================================

const CORES_CONTEINER = [0xb83a2a, 0x2f6fc0, 0x2f8a5a, 0xd8a020, 0x8a8f94, 0xe07a2a]

/**
 * O cais visto da estrada: dois guindastes de pórtico (pernas, viga e lança
 * levantada pra cima do mar, em +X), a fileira de contêineres e as torres de
 * luz do pátio. Luz de aviso vermelha no alto de cada guindaste.
 */
export function portoImbituba(rand) {
  const f = [], e = []
  const AZUL = 0x2f5f9a, BRANCO = 0xdcdcd6
  // o cais: laje comprida rente à água
  f.push(caixa(70, 3, 360, 0x8f8b84, { x: 20, y: 1.5, variacao: 0.03 }))
  for (const zg of [-70, 40]) {
    const H = 44
    for (const x of [0, 26]) {
      for (const z of [-9, 9]) f.push(caixa(1.6, H, 1.6, AZUL, { x, y: H / 2, z: zg + z, variacao: 0.03 }))
      f.push(caixa(1.2, 1.2, 18, AZUL, { x, y: 14, z: zg }))
    }
    // a viga de cima, saindo pra trás e — levantada — pro mar
    f.push(caixa(70, 3, 3, BRANCO, { x: 2, y: H, z: zg, variacao: 0.03 }))
    f.push(ripa([36, H, zg], [60, H + 38, zg], 2.4, 2.4, BRANCO))
    f.push(caixa(9, 6, 8, AZUL, { x: -20, y: H + 2, z: zg }))
    e.push(caixa(1.2, 1.2, 1.2, 0xff3020, { x: 60, y: H + 39.5, z: zg, variacao: 0 }))
    e.push(caixa(1.0, 1.0, 1.0, 0xff3020, { x: -24, y: H + 5.6, z: zg, variacao: 0 }))
    // cabine acesa e o refletor de baixo da viga
    e.push(caixa(2.4, 1.6, 0.1, 0xffe0a0, { x: 12, y: H - 3.4, z: zg + 1.6, variacao: 0 }))
  }
  // contêineres empilhados no pátio, atrás do cais
  for (let i = 0; i < 26; i++) {
    const z = -170 + i * 13 + ent(rand, -2, 2)
    if (rand() < 0.15) continue
    const n = 1 + Math.floor(rand() * 4)
    for (let k = 0; k < n; k++) {
      f.push(caixa(2.5, 2.6, 12, esc(rand, CORES_CONTEINER), { x: -10 + ent(rand, -0.2, 0.2), y: 3 + 1.3 + k * 2.6, z }))
      if (rand() < 0.6) f.push(caixa(2.5, 2.6, 12, esc(rand, CORES_CONTEINER), { x: -13, y: 3 + 1.3 + k * 2.6, z }))
    }
  }
  // torres de luz do pátio: um poste alto com um maço de refletores
  for (const z of [-150, -40, 80, 160]) {
    f.push(caixa(0.8, 30, 0.8, 0x6e7274, { x: -26, y: 15, z, variacao: 0.02 }))
    e.push(caixa(7, 2.4, 2.4, 0xffe4b0, { x: -26, y: 30.5, z, variacao: 0 }))
  }
  // a fileira de luz da beira do cais
  for (let z = -170; z <= 170; z += 20) e.push(caixa(1.4, 1.4, 1.4, 0xffd890, { x: 54, y: 4, z, variacao: 0 }))
  // o navio atracado: casco escuro, contêiner no convés e a ponte de comando
  // acesa lá atrás (+Z), com as janelas em fila
  const XN = 70
  f.push(caixa(26, 12, 170, 0x2a2224, { x: XN, y: 2, z: -10 }))
  f.push(caixa(26.2, 3, 170.2, 0x8a2a24, { x: XN, y: -3, z: -10 }))
  f.push(cunha(26, 22, 12, 0x2a2224, { x: XN, y: 2, z: -95, rx: -PI / 2 }))   // a proa
  for (let i = 0; i < 9; i++) {
    const z = -80 + i * 13
    for (let k = 0; k < 2 + (i % 3); k++) {
      f.push(caixa(22, 2.6, 12, esc(rand, CORES_CONTEINER), { x: XN, y: 9.3 + k * 2.6, z }))
    }
  }
  f.push(caixa(22, 18, 12, 0xe8e6e0, { x: XN, y: 17, z: 60 }))
  f.push(caixa(26, 2, 6, 0xe8e6e0, { x: XN, y: 27, z: 60 }))
  for (let y = 12; y < 26; y += 3.2) {
    e.push(caixa(18, 1.1, 0.2, 0xffe0a0, { x: XN, y, z: 53.9, variacao: 0 }))
  }
  e.push(caixa(1, 1, 1, 0xffffff, { x: XN, y: 32, z: 60, variacao: 0 }))
  return fim(f, e)
}

// =====================================================================================
// 2. A PRAIA DO ROSA: costão, baleia-franca e o luau
// =====================================================================================

/**
 * Costão: a ponta de granito que separa uma praia da outra. Morro comprido
 * ao longo de Z, mata fechada por cima, pedra rosada e lavada no pé e
 * matacões soltos onde a onda quebra (com a espuma em volta). Entra n'água.
 */
export function costao(rand, { raio = 70, alt = 34 } = {}) {
  const g = morroGirado(rand, {
    raio, alt, lados: 14, tremor: 0.16,
    perfil: [[1.3, -1], [1.14, 0], [1.02, 0.14], [0.88, 0.3], [0.7, 0.55], [0.45, 0.82], [0.18, 1]],
    cor: (tt, r) => tt < 0.32 ? esc(r, GRANITO) : esc(r, MATA),
  })
  g.scale(1.1, 1, 1.9)
  const f = [g]
  // matacões no pé, do lado do mar (+X) e nas pontas
  for (let k = 0; k < 16; k++) {
    const a = ent(rand, -1.5, 1.5)
    const r = ent(rand, 1.15, 1.35)
    f.push(bola(ent(rand, 3, 7), esc(rand, GRANITO), {
      x: Math.cos(a) * raio * 1.1 * r, y: ent(rand, 0, 1.5), z: Math.sin(a) * raio * 1.9 * r, sy: 0.6,
    }))
  }
  // espuma da arrebentação, uma fita branca em volta do pé
  const pos = []
  const N = 28
  for (let i = 0; i < N; i++) {
    const a0 = -PI / 2 + (i / N) * PI, a1 = -PI / 2 + ((i + 1) / N) * PI
    const p = (a, k) => [Math.cos(a) * raio * 1.1 * k, 0.25, Math.sin(a) * raio * 1.9 * k]
    const k0 = 1.32, k1 = 1.42 + (i % 3) * 0.05
    pos.push(...p(a0, k0), ...p(a1, k0), ...p(a1, k1), ...p(a0, k0), ...p(a1, k1), ...p(a0, k1))
  }
  const esp = new THREE.BufferGeometry()
  esp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  esp.computeVertexNormals()
  f.push(pinta(esp, 0xe8eef0, 0.04))
  return fim(f, [])
}

/** Baleia-franca: corpo preto e rombudo, as calosidades brancas na cabeça, sem nadadeira nas costas. */
function corpoBaleia(k) {
  const PRETO = 0x24262b, CALO = 0xd8d2c2
  const g = [
    bola(1, PRETO, { sx: 2.1 * k, sy: 1.7 * k, sz: 6.5 * k }, 1),
    bola(1, PRETO, { y: 0.2 * k, z: -4.6 * k, sx: 1.7 * k, sy: 1.4 * k, sz: 2.6 * k }, 1),
  ]
  for (let i = 0; i < 5; i++) {
    g.push(bola(0.32 * k, CALO, { x: (i % 2 ? 0.5 : -0.5) * k, y: 1.5 * k, z: (-6.4 + i * 0.5) * k, sy: 0.5 }, 0))
  }
  return junta(g)
}

/**
 * A cauda de pé, como ela mostra quando mergulha: o pedúnculo subindo (Y) e
 * as duas lâminas abertas pros lados, chatas no plano X–Y, com o entalhe no
 * meio. A lâmina é folha dupla (as duas faces), que se vê de frente e de trás.
 */
function caudaBaleia(k) {
  const PRETO = 0x24262b
  //          raiz      bordo de ataque  ponta         entalhe
  const meia = [[0, 0], [3.0, 1.1], [3.3, 1.7], [0.3, 1.15], [0, 0.95]]
  const pos = []
  for (const lado of [-1, 1]) {
    const p = meia.map(([x, y]) => [lado * x * k, y * k, 0])
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) {
      pos.push(...p[a], ...p[b], ...p[c], ...p[a], ...p[c], ...p[b])
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return junta([
    barra([0, -3.4 * k, 0], [0, 0.2 * k, 0], 0.35 * k, 0.75 * k, 6, PRETO),
    pinta(g, PRETO, 0.05),
  ])
}

/** O borrifo em V da franca: dois cones de névoa, um pra cada lado. */
function borrifo(k) {
  return junta([
    cone(0.9 * k, 4.2 * k, 6, 0xc8d6e2, { x: -0.7 * k, y: 2.1 * k, rz: 0.28 }),
    cone(0.9 * k, 4.2 * k, 6, 0xc8d6e2, { x: 0.7 * k, y: 2.1 * k, rz: -0.28 }),
  ])
}

/**
 * A baleia-franca e o filhote, que vêm parir aqui no inverno. Cada uma tem o
 * seu ciclo: borrifa, rola as costas pra fora d'água, mostra a cauda e some.
 * O borrifo é claro (emissivo fraco), que de noite é o que a lua pega.
 */
export function baleia(rand) {
  const vivos = []
  const bichos = [
    { k: 1, x: 0, z: 0, per: 11 },
    { k: 0.45, x: -14, z: 10, per: 7.5 },
  ]
  for (const b of bichos) {
    const fase = rand() * b.per
    const R = 14 * b.k
    // o corpo gira em volta de um eixo fundo (R abaixo d'água): assim a
    // corcova sai, faz o arco e afunda de nariz, feito roda
    const corpo = corpoBaleia(b.k).translate(0, R - 0.9 * b.k, 0)
    vivos.push({
      fosco: corpo,
      pivo: { x: b.x, y: -R, z: b.z },
      update: (p, t) => {
        const u = ((t + fase) % b.per) / b.per
        if (u > 0.42) { p.visible = false; return }
        p.visible = true
        p.rotation.x = -0.42 + (u / 0.42) * 0.84
      },
    })
    vivos.push({
      emissivo: borrifo(b.k),
      pivo: { x: b.x, y: 0.4, z: b.z - 4.5 * b.k },
      update: (p, t) => {
        const u = ((t + fase) % b.per) / b.per
        const v = u / 0.1
        if (v > 1) { p.visible = false; return }
        p.visible = true
        const sobe = Math.sin(Math.min(1, v * 1.6) * PI / 2)
        p.scale.set(0.6 + v * 0.8, sobe * (1.1 - v * 0.4), 0.6 + v * 0.8)
      },
    })
    vivos.push({
      fosco: caudaBaleia(b.k),
      pivo: { x: b.x, y: -6, z: b.z + 7 * b.k },
      update: (p, t) => {
        const u = ((t + fase) % b.per) / b.per
        const v = (u - 0.36) / 0.22
        if (v < 0 || v > 1) { p.visible = false; return }
        p.visible = true
        const ergue = Math.sin(v * PI)
        p.position.y = -4 * b.k + ergue * 7.5 * b.k
        p.rotation.x = -0.9 + v * 1.2
      },
    })
  }
  // a mancha de espuma onde a mãe acabou de passar (estática, rente à água)
  const f = [bola(1, 0xb8c6cc, { y: -0.3, sx: 6, sy: 0.25, sz: 12 }, 0)]
  return fim(f, [], { vivos })
}

/**
 * Luau na areia: a fogueira (que tremula), a turma sentada em volta, as
 * pranchas fincadas de pé e um violão. De noite é a luz da praia.
 */
export function luau(rand) {
  const f = [], e = []
  // lenha
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * PI * 2
    f.push(ripa([Math.cos(a) * 0.9, 0.05, Math.sin(a) * 0.9], [0, 0.7, 0], 0.18, 0.18, 0x4a3020))
  }
  f.push(cilindro(1.2, 1.3, 0.25, 8, 0x5a5650, { y: 0.12 }))
  // a turma, num círculo, olhando pro fogo
  const ROUPA = [0xd8322c, 0x2f6fc0, 0xf0c419, 0xe8e4da, 0x2f9e5f, 0xc23a8a, 0x2a2a2a]
  const PELE = [0x8a5a3a, 0xb07a52, 0x6e4a30, 0xc8946a, 0xe0b28a]
  const n = 7
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + ent(rand, -0.15, 0.15)
    const r = ent(rand, 3.2, 3.8)
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    f.push(caixa(0.55, 0.7, 0.35, esc(rand, ROUPA), { x, y: 0.45, z, ry: -a + PI / 2 }))
    f.push(bola(0.18, esc(rand, PELE), { x, y: 0.98, z }, 0))
    f.push(caixa(0.6, 0.18, 0.7, 0x2a3a5a, { x: x * 0.88, y: 0.1, z: z * 0.88, ry: -a + PI / 2 }))
    if (i === 2) {
      // o do violão
      f.push(bola(0.28, 0x8a5a2a, { x: x * 0.86, y: 0.6, z: z * 0.86, sy: 0.4 }, 0))
      f.push(ripa([x * 0.86, 0.6, z * 0.86], [x * 0.7, 0.9, z * 0.7], 0.08, 0.06, 0x3a2414))
    }
  }
  // pranchas fincadas na areia, de pé, num canto
  const CORES_PRANCHA = [0xf2f2ea, 0xf0c419, 0x29a3b8, 0xd8322c, 0xf07a1c]
  for (let k = 0; k < 6; k++) {
    const x = -7 + ent(rand, -0.4, 0.4), z = -4 + k * 1.3
    f.push(bola(1, esc(rand, CORES_PRANCHA), { x, y: 1.1, z, sx: 0.08, sy: 1.0, sz: 0.27, rx: ent(rand, -0.1, 0.1) }, 1))
  }
  // a fogueira: chama em duas camadas que pulsa e balança
  const fogo = junta([
    cone(0.85, 2.0, 6, 0xff8a2a, { y: 1.0, variacao: 0.1 }),
    cone(0.5, 1.5, 5, 0xffd060, { y: 0.9, ry: 0.5, variacao: 0.1 }),
  ])
  // brilho no chão em volta do fogo
  e.push(cilindro(2.2, 2.2, 0.02, 10, 0x7a3a12, { y: 0.03, variacao: 0 }))
  return fim(f, e, {
    vivos: [{
      emissivo: fogo,
      pivo: { y: 0.3 },
      update: (p, t) => {
        const s = 1 + Math.sin(t * 11) * 0.12 + Math.sin(t * 17.3) * 0.08
        p.scale.set(1 + Math.sin(t * 7) * 0.08, s, 1 + Math.cos(t * 9) * 0.08)
        p.rotation.y = t * 0.8
      },
    }],
  })
}

// =====================================================================================
// 3. O MORRO DO CAMBIRELA, por cima de Palhoça
// =====================================================================================

/**
 * O Cambirela: o maciço que separa Palhoça da Serra do Tabuleiro, uma
 * muralha comprida de ~900 m de altura (aqui um tanto menos, que a névoa
 * come), de mata escura com lajes de granito pelado lá em cima. Corre ao
 * longo de Z e encara +X; tem um cume principal e dois ombros.
 */
export function cambirela(rand) {
  const f = []
  const picos = [
    { z: 0, raio: 430, alt: 360, sz: 1.5 },
    { z: -620, raio: 320, alt: 250, sz: 1.3 },
    { z: 560, raio: 300, alt: 220, sz: 1.4 },
    { z: 1050, raio: 260, alt: 150, sz: 1.2 },
  ]
  for (const p of picos) {
    const g = morroGirado(rand, {
      raio: p.raio, alt: p.alt, lados: 14, tremor: 0.12,
      perfil: [[1.2, -1], [1, 0], [0.78, 0.22], [0.56, 0.5], [0.34, 0.78], [0.16, 0.95], [0.05, 1]],
      cor: (tt, r) => tt > 0.62 && r() < 0.55
        ? esc(r, GRANITO)
        : mul(degrade(0x2a4a2c, 0x3d6a3a, tt), ent(r, 0.88, 1.08)),
    })
    g.scale(0.9, 1, p.sz)
    g.translate(ent(rand, -40, 40), 0, p.z)
    f.push(g)
  }
  return fim(f, [])
}

/**
 * Morro da Cruz, no meio da Ilha: morro redondo de mata com o cume chato a
 * `ALT_CRUZ` m (é lá que as antenas — `antenasTV` — se assentam) e as
 * casinhas subindo a encosta, de janela acesa, que de noite viram presépio.
 */
export const ALT_CRUZ = 70
export function morroDaCruz(rand) {
  const R = 260
  const g = morroGirado(rand, {
    raio: R, alt: ALT_CRUZ, lados: 14, tremor: 0.08, topo: true,
    perfil: [[1.2, -1], [1, 0], [0.8, 0.3], [0.55, 0.66], [0.3, 0.92], [0.18, 1]],
    cor: (tt, r) => mul(degrade(0x2e4e30, 0x416e3c, tt), ent(r, 0.88, 1.08)),
  })
  const f = [g], e = []
  // as casinhas, na encosta de baixo, mais juntas do lado da cidade (+X)
  const CASA = [0xd8c8a8, 0xc89a7a, 0xb8c0b0, 0xe0d0b0, 0xa8a090]
  const JANELA = [0xffd27a, 0xffc060, 0xffe6a8]
  for (let k = 0; k < 140; k++) {
    const a = ent(rand, -1.6, 1.6) + (rand() < 0.3 ? PI : 0)
    const t = ent(rand, 0.05, 0.6)            // fração da altura
    const fr = 1 - t * 0.75                    // raio aproximado do perfil nessa altura
    const r = R * fr * ent(rand, 0.98, 1.04)
    const x = Math.cos(a) * r, z = Math.sin(a) * r, y = t * ALT_CRUZ
    f.push(caixa(ent(rand, 4, 6), ent(rand, 3, 4.5), ent(rand, 4, 6), esc(rand, CASA), { x, y: y + 1, z, ry: -a }))
    if (rand() < 0.7) {
      e.push(caixa(1.1, 1.0, 1.1, esc(rand, JANELA), {
        x: Math.cos(a) * (r + 3.05), y: y + 1.6, z: Math.sin(a) * (r + 3.05), ry: -a, variacao: 0,
      }))
    }
  }
  return fim(f, e)
}

// =====================================================================================
// 4. AS PONTES: a da Baía Sul (por onde o Uno passa) e a Hercílio Luz
// =====================================================================================

/**
 * Ponte da Baía Sul: as duas pontes retas de concreto lado a lado, uma pra
 * ir e outra pra voltar, com o vão de navegação no meio, onde a laje fica
 * mais funda. Deitada ao longo de Z (o jogador vai pra −Z), a nossa pista em
 * x = 0 e a do outro sentido à esquerda, do outro lado do vão entre as duas.
 *   meia     — meia-largura da nossa pista mais o acostamento
 *   canteiro — o vão entre as duas pontes
 *   contra   — meia-largura da pista do outro sentido
 *   comp     — comprimento total
 */
export function ponteBaia(rand, { meia = 8, canteiro = 6, contra = 5.5, comp = 1200 } = {}) {
  const f = [], e = []
  const L = comp
  const CLARO = 0xd2cec4, LAJE = 0xa5a298, PILAR = 0x9d998f
  // as duas pontes: [mureta de dentro, mureta de fora]
  const pontes = [
    [-meia - 0.4, meia + 0.4],
    [-(meia + canteiro + 2 * contra + 0.4), -(meia + canteiro) + 0.4],
  ]
  for (const [x0, x1] of pontes) {
    const xc = (x0 + x1) / 2, w = x1 - x0
    // a laje: mais alta no vão de navegação (no meio), rasa nas pontas
    for (let z = -L / 2; z < L / 2; z += 60) {
      const zc = z + 30
      const fundo = 2.2 + 3.2 * Math.max(0, 1 - Math.abs(zc) / 180)
      f.push(caixa(w + 0.6, fundo, 60, LAJE, { x: xc, y: -0.3 - fundo / 2, z: zc, variacao: 0.03 }))
    }
    for (const x of [x0, x1]) {
      f.push(caixa(0.45, 1.0, L, CLARO, { x, y: 0.5, variacao: 0.03 }))
      f.push(caixa(0.65, 0.12, L, 0xe6e3da, { x, y: 1.06, variacao: 0.02 }))
    }
    // pilares de 60 em 60 (o do vão do meio é mais largo)
    for (let z = -L / 2 + 30; z < L / 2; z += 60) {
      if (Math.abs(z) < 50) continue
      const vao = Math.abs(z) < 200
      f.push(caixa(vao ? 4 : 2.6, 22, vao ? 6 : 3, PILAR, { x: xc, y: -13, z }))
    }
    // postes de luz na mureta de fora, de 40 em 40, braço pra pista
    const xf = x0 < 0 && x1 < 0 ? x0 : x1
    const sx = Math.sign(xf - xc)
    for (let z = -L / 2 + 20; z < L / 2; z += 40) {
      f.push(caixa(0.2, 9, 0.2, 0x7a7e80, { x: xf, y: 4.5, z, variacao: 0.02 }))
      f.push(caixa(2.0, 0.14, 0.14, 0x7a7e80, { x: xf - sx * 1, y: 8.95, z, variacao: 0.02 }))
      e.push(caixa(0.8, 0.14, 0.34, LUZ_QUENTE, { x: xf - sx * 1.8, y: 8.82, z, variacao: 0 }))
    }
  }
  // as luzinhas vermelhas de navegação, embaixo do vão
  for (const z of [-50, 50]) e.push(caixa(0.6, 0.6, 0.6, 0xff3020, { x: 0, y: -6, z, variacao: 0 }))

  // placa na cabeceira de quem chega (+Z), à direita
  const xs = meia + 3.2
  for (const dx of [-1.6, 1.6]) f.push(caixa(0.16, 4.2, 0.16, 0x6a6e70, { x: xs + dx, y: 2.1, z: L / 2 - 8, variacao: 0.02 }))
  f.push(caixa(4.4, 1.6, 0.14, 0x1e7a4a, { x: xs, y: 4.0, z: L / 2 - 8, variacao: 0.02 }))
  return fim(f, e, { painel: { largura: 4.2, altura: 1.4, x: xs, y: 4.0, z: L / 2 - 7.9 } })
}

/** Uma fileira de luzinhas de `a` até `b` (pontos), de `passo` em `passo` metros. */
function luzes(e, a, b, passo, cor, t = 0.55) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const n = Math.max(1, Math.round(d / passo))
  for (let i = 0; i <= n; i++) {
    const u = i / n
    e.push(caixa(t, t, t, cor, {
      x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, z: a[2] + (b[2] - a[2]) * u, variacao: 0,
    }))
  }
}

/**
 * Ponte Hercílio Luz: a pênsil de 1926, cartão-postal da Ilha. Duas torres
 * de aço, e a corrente de barras de olhal que desce do alto das torres e, no
 * meio do vão, vira o banzo de cima da treliça — é isso que faz o desenho
 * dela, a corrente e a treliça numa coisa só. De noite ela é um colar de luz.
 * Deitada ao longo de Z, com o tabuleiro a uns 30 m da água (y = 0).
 *   comp — comprimento total, das duas cabeceiras
 */
export function hercilioLuz(rand, { comp = 1000 } = {}) {
  const f = [], e = []
  const ACO = 0xb4b8bc, ACO_E = 0x8e9398, CONCR = 0x9a968e
  const DECK = 30, TOPO = 78, VAO = 170, LAT = 115    // torres em ±VAO, ancoragem em ±(VAO+LAT)
  const W = 8                                         // meia-largura (os dois planos da corrente)
  const L = comp / 2
  const OURO = 0xffe6a0, BRANCA = 0xf4f6ff

  // a altura da corrente ao longo de z: parábola no vão central (toca a
  // treliça no meio) e meia-parábola nos vãos laterais, até a ancoragem
  const corrente = (z) => {
    const a = Math.abs(z)
    if (a <= VAO) return DECK + 4 + (TOPO - DECK - 4) * (a / VAO) ** 2
    const u = (a - VAO) / LAT
    return TOPO - (TOPO - DECK - 4) * Math.min(1, u) ** 1.4
  }

  // tabuleiro de ponta a ponta, com a treliça baixa de 4 m
  f.push(caixa(2 * W + 1, 1.4, comp, 0x7d7a74, { y: DECK, variacao: 0.03 }))
  for (const x of [-W, W]) {
    f.push(caixa(0.6, 0.6, comp, ACO, { x, y: DECK + 4, variacao: 0.03 }))
    f.push(caixa(0.6, 0.8, comp, ACO_E, { x, y: DECK + 0.4, variacao: 0.03 }))
    for (let z = -L; z < L; z += 12) {
      f.push(ripa([x, DECK + 0.4, z], [x, DECK + 4, z + 12], 0.3, 0.3, ACO_E))
      f.push(ripa([x, DECK + 0.4, z], [x, DECK + 4, z], 0.3, 0.3, ACO_E))
    }
    luzes(e, [x, DECK + 5, -L], [x, DECK + 5, L], 8, OURO, 1.9)
  }

  // as duas torres: pernas de treliça, travessas e o pé de concreto n'água
  for (const zt of [-VAO, VAO]) {
    f.push(caixa(2 * W + 8, DECK - 2, 10, CONCR, { y: (DECK - 2) / 2 - 4, z: zt }))
    for (const x of [-W, W]) {
      f.push(caixa(2.2, TOPO - DECK + 4, 2.6, ACO, { x, y: (TOPO + DECK) / 2, z: zt - 2.2 }))
      f.push(caixa(2.2, TOPO - DECK + 4, 2.6, ACO, { x, y: (TOPO + DECK) / 2, z: zt + 2.2 }))
      for (let y = DECK + 4; y < TOPO - 4; y += 9) {
        f.push(ripa([x, y, zt - 2.2], [x, y + 9, zt + 2.2], 0.35, 0.35, ACO_E))
        f.push(ripa([x, y, zt + 2.2], [x, y + 9, zt - 2.2], 0.35, 0.35, ACO_E))
      }
      luzes(e, [x, DECK + 5, zt + 3.6], [x, TOPO + 1, zt + 3.6], 3.5, BRANCA, 1.8)
      luzes(e, [x, DECK + 5, zt - 3.6], [x, TOPO + 1, zt - 3.6], 3.5, BRANCA, 1.8)
    }
    for (const y of [DECK + 14, DECK + 32, TOPO + 1]) {
      f.push(caixa(2 * W, 2.2, 3.2, ACO, { y, z: zt }))
    }
    // o capitel, com a luz vermelha de aviso
    f.push(caixa(2 * W + 3, 2, 6, ACO, { y: TOPO + 3, z: zt }))
    e.push(caixa(1.2, 1.2, 1.2, 0xff3020, { y: TOPO + 4.8, z: zt, variacao: 0 }))
  }

  // a corrente (barras de olhal) e a treliça entre ela e o tabuleiro
  const passo = 10
  for (const x of [-W, W]) {
    for (let z = -(VAO + LAT), i = 0; z < VAO + LAT; z += passo, i++) {
      const z1 = z + passo
      const y0 = corrente(z), y1 = corrente(z1)
      f.push(ripa([x, y0, z], [x, y1, z1], 1.1, 1.4, ACO))
      // montante e diagonal: a treliça de altura variável, em N alternado
      if (y0 - DECK > 5) f.push(ripa([x, DECK + 4, z], [x, y0, z], 0.4, 0.4, ACO_E))
      if (Math.max(y0, y1) - DECK > 5) {
        f.push(i % 2
          ? ripa([x, DECK + 4, z], [x, y1, z1], 0.3, 0.3, ACO_E)
          : ripa([x, y0, z], [x, DECK + 4, z1], 0.3, 0.3, ACO_E))
      }
      // o colar de luz em cima da corrente
      // (graúdo: ninguém chega a menos de 500 m dela, e ela tem que brilhar de dois quilômetros)
      luzes(e, [x, y0 + 1.6, z], [x, y1 + 1.6, z1], 5, OURO, 2.6)
    }
    // as ancoragens: blocos de concreto nas pontas da corrente
    for (const s of [-1, 1]) {
      f.push(caixa(6, DECK + 8, 14, CONCR, { x, y: (DECK + 8) / 2 - 4, z: s * (VAO + LAT + 4) }))
    }
  }

  // os viadutos de aproximação: treliça baixa sobre pilares, até as cabeceiras
  for (let z = -L + 20; z < L; z += 40) {
    if (Math.abs(z) < VAO + LAT + 12) continue
    for (const x of [-W + 2, W - 2]) f.push(caixa(2.4, DECK + 4, 2.4, CONCR, { x, y: DECK / 2 - 2.6, z }))
    f.push(caixa(2 * W, 1.6, 2.6, CONCR, { y: DECK - 1.4, z }))
  }
  return fim(f, e)
}
