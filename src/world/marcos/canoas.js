import * as THREE from 'three'
import { caixa, cilindro, cunha, placa, junta, pinta, tr } from '../geo.js'
import { barra, ripa, bola, mul, esc, fim } from '../kit.js'

/**
 * Marcos de Porto Alegre / Canoas: Arena do Grêmio, Ponte do Guaíba, rodoviária,
 * aeroporto Salgado Filho, avião no pouso, Trensurb (via + trem) e o jato do
 * portão da Base Aérea.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, frente (voltada pra pista) em +Z.
 */

const PI = Math.PI
const rad = (g) => (g * PI) / 180

// ------------------------------------------------------------ ferramentas locais

/** Geometria colorida a partir de uma lista plana de vértices (triângulos soltos). */
function malha(v, cor, variacao = 0.04) {
  if (!v.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return pinta(g, cor, variacao)
}

/** Quadrilátero A-B-C-D já virado pro lado da `dica` (vetor aproximado da normal). */
function quadro(v, A, B, C, D, dica) {
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2]
  const wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2]
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
  if (nx * dica[0] + ny * dica[1] + nz * dica[2] >= 0) v.push(...A, ...B, ...C, ...A, ...C, ...D)
  else v.push(...A, ...D, ...C, ...A, ...C, ...B)
}

const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Contorno de retângulo arredondado, amostrado em n pontos de mesmo comprimento. */
function contorno(hw, hd, r, n) {
  const denso = []
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) {
    for (let k = 0; k <= 8; k++) {
      const a = rad(a0 + (k * 90) / 8)
      denso.push([sx * (hw - r) + r * Math.cos(a), sz * (hd - r) + r * Math.sin(a)])
    }
  }
  denso.push(denso[0])
  const acum = [0]
  for (let i = 1; i < denso.length; i++) {
    acum.push(acum[i - 1] + Math.hypot(denso[i][0] - denso[i - 1][0], denso[i][1] - denso[i - 1][1]))
  }
  const total = acum[acum.length - 1]
  const saida = []
  let k = 0
  for (let i = 0; i < n; i++) {
    const u = (i / n) * total
    while (acum[k + 1] < u) k++
    const t = (u - acum[k]) / (acum[k + 1] - acum[k] || 1)
    saida.push([denso[k][0] + (denso[k + 1][0] - denso[k][0]) * t, denso[k][1] + (denso[k + 1][1] - denso[k][1]) * t])
  }
  return saida
}

/** Anel a uma altura y (contorno de retângulo arredondado, y fixo). */
const anel = (hw, hd, r, y, n) => contorno(hw, hd, r, n).map(([x, z]) => [x, y, z])

const DICAS = {
  fora: (c) => [c[0], 0, c[2]],
  cima: () => [0, 1, 0],
  bacia: (c) => [-c[0] * 0.3, 1, -c[2] * 0.3],
}

/**
 * Faixa entre dois anéis (ra embaixo/dentro, rb em cima/fora). `passo` pula
 * pontos; `linha` > 0 separa uma fatia fina no fim de cada coluna e a manda
 * pra `vl` (as juntas escuras entre os painéis).
 */
function faixa(v, ra, rb, dica, passo = 1, linha = 0, vl = null) {
  const n = ra.length
  for (let i = 0; i < n; i += passo) {
    const j = (i + passo) % n
    const A = ra[i], B = ra[j], C = rb[j], D = rb[i]
    const c = [(A[0] + B[0] + C[0] + D[0]) / 4, 0, (A[2] + B[2] + C[2] + D[2]) / 4]
    const h = DICAS[dica](c)
    if (linha > 0 && vl) {
      const t = 1 - linha
      quadro(v, A, lerp3(A, B, t), lerp3(D, C, t), D, h)
      quadro(vl, lerp3(A, B, t), B, C, lerp3(D, C, t), h)
    } else {
      quadro(v, A, B, C, D, h)
    }
  }
}

/** Move uma lista de geometrias (rotação e depois translação, como o `tr`). */
function move(lista, o) {
  for (const g of lista) tr(g, o)
  return lista
}

// =====================================================================================
// 1. ARENA DO GRÊMIO
// =====================================================================================

const ARENA = {
  hw: 125, hd: 105, r: 55,   // 250 x 210 no topo da fachada
  altFachada: 42, altTeto: 45,
  recuo: 5,                  // a base é mais estreita que o topo (a fachada se inclina)
}
const COR_PRATA = 0xdde0e2
const COR_JUNTA = 0x7b8289
const COR_GREMIO = 0x2f6aa8

/** Desvio lateral da fachada na altura y (negativo embaixo). */
const desvioArena = (y) => -ARENA.recuo + (ARENA.recuo * y) / ARENA.altFachada

export function arenaGremio() {
  const N = 128
  const { hw, hd, r } = ARENA
  const aneis = (y, extra = 0) => {
    const d = desvioArena(Math.min(y, ARENA.altFachada)) + extra
    return anel(hw + d, hd + d, r + d, y, N)
  }

  const f = [], e = []

  // soco de concreto
  let v = []
  faixa(v, aneis(0), aneis(4), 'fora', 2)
  f.push(malha(v, 0x9a9a98, 0.05))

  // pele prateada de painéis, com as juntas escuras verticais
  v = []
  const vj = []
  faixa(v, aneis(4), aneis(ARENA.altFachada), 'fora', 1, 0.09, vj)
  f.push(malha(v, COR_PRATA, 0.045))
  f.push(malha(vj, COR_JUNTA, 0.04))

  // faixa azul do clube perto do topo
  v = []
  faixa(v, aneis(29, 0.3), aneis(38.5, 0.3), 'fora')
  f.push(malha(v, COR_GREMIO, 0.04))

  // anel de luz embaixo da borda do teto
  v = []
  faixa(v, aneis(39.4, 0.4), aneis(41, 0.4), 'fora')
  e.push(malha(v, 0xcfe4ff, 0))

  // fachada do teto (testeira) e o anel plano do teto com a abertura sobre o campo
  const ext = 1.6
  v = []
  faixa(v, anel(hw + ext, hd + ext, r + ext, ARENA.altFachada, N), anel(hw + ext, hd + ext, r + ext, ARENA.altTeto, N), 'fora', 2)
  f.push(malha(v, 0xe9ebec, 0.03))
  v = []
  faixa(v, anel(hw + ext, hd + ext, r + ext, ARENA.altTeto, N), anel(86, 66, 38, ARENA.altTeto, N), 'cima', 2)
  f.push(malha(v, 0xcfd3d6, 0.04))

  // arquibancadas vistas por dentro: dois anéis descendo até o gramado
  v = []
  faixa(v, anel(86, 66, 38, ARENA.altTeto, N), anel(74, 54, 34, 22, N), 'bacia', 2)
  f.push(malha(v, 0x8d98a6, 0.1))
  v = []
  faixa(v, anel(74, 54, 34, 22, N), anel(58, 38, 24, 2, N), 'bacia', 2)
  f.push(malha(v, 0x2c5890, 0.12))

  // gramado em listras
  for (let i = 0; i < 8; i++) {
    f.push(placa(15, 78, i % 2 ? 0x3f7d3c : 0x4a8a45, { x: -52.5 + i * 15 + 7.5 - 7.5, y: 0.3, rx: -PI / 2 }))
  }

  // entradas escuras no soco, do lado da pista
  for (const x of [-60, -30, 0, 30, 60]) f.push(caixa(14, 7, 2.4, 0x3a3f46, { x, y: 3.5, z: hd - 4.7 }))

  return fim(f, e)
}

// =====================================================================================
// 2. PONTE DO GUAÍBA (a antiga, de içar)
// =====================================================================================

export function ponteGuaiba() {
  const f = [], e = []
  const CONCRETO = 0xaaa69c
  const ACO = 0x8794a2
  const ALT_TRELICA = 7.5
  const TORRE = 0x9d9d9a
  const Y_PISTA = 12
  const VAO = 30                 // metade do vão de içar (60 m)
  const XT = VAO + 2.5           // centro de cada torre

  // tabuleiro corrido e guarda-corpos baixos
  f.push(caixa(600, 1.6, 12, CONCRETO, { y: Y_PISTA - 0.8 }))
  for (const lado of [-1, 1]) f.push(caixa(600, 1, 0.6, 0xc4c0b6, { y: Y_PISTA + 0.5, z: lado * 5.7 }))

  // pilares de 40 em 40 m, mais os encontros nas cabeceiras
  for (const x of [-300, -280, -240, -200, -160, -120, -80, -40, 40, 80, 120, 160, 200, 240, 280, 300]) {
    f.push(caixa(3, 11.4, 8.5, 0xa8a49a, { x, y: 4.7 }))
    f.push(caixa(4.6, 1.3, 12.6, 0xb4b0a6, { x, y: Y_PISTA - 2.15 }))
  }

  // vão de içar: treliça de aço de cada lado, com diagonais
  for (const lado of [-1, 1]) {
    f.push(caixa(2 * VAO, 0.8, 0.9, ACO, { y: Y_PISTA + ALT_TRELICA, z: lado * 5.6 }))
    f.push(caixa(2 * VAO, 0.8, 0.9, ACO, { y: Y_PISTA + 0.4, z: lado * 5.6 }))
    for (let i = 0; i < 6; i++) {
      const x0 = -VAO + i * 10, x1 = x0 + 10
      const par = i % 2 === 0
      f.push(ripa([par ? x0 : x1, Y_PISTA + 0.4, lado * 5.6], [par ? x1 : x0, Y_PISTA + ALT_TRELICA, lado * 5.6], 0.5, 0.5, ACO))
    }
  }
  f.push(caixa(2 * VAO, 0.5, 12, mul(ACO, 0.85), { y: Y_PISTA + ALT_TRELICA + 0.4 }))   // contraventamento do alto

  // torres: duas pernas de concreto por torre, travessas e casa de máquinas no alto
  const topoPerna = 46
  for (const sx of [-1, 1]) {
    const xc = sx * XT
    for (const sz of [-1, 1]) f.push(caixa(5, topoPerna, 3.2, TORRE, { x: xc, y: topoPerna / 2, z: sz * 7.8 }))
    f.push(caixa(5.4, 3, 19.4, mul(TORRE, 1.05), { x: xc, y: topoPerna - 1.5 }))      // travessa do topo
    f.push(caixa(5, 2.2, 16, mul(TORRE, 0.95), { x: xc, y: 30 }))                     // travessa do meio
    f.push(caixa(7.5, 5, 12, 0x8a8f93, { x: xc, y: topoPerna + 2.5 }))                // casa de máquinas
    f.push(cunha(8.2, 1.6, 12.4, 0x70757a, { x: xc, y: topoPerna + 5 }))
    e.push(caixa(0.9, 0.9, 0.9, 0xff3a2a, { variacao: 0, x: xc, y: topoPerna + 7.2 }))  // luz de obstáculo

    // cabos: do topo de cada perna até o vão e até o tabuleiro
    for (const sz of [-1, 1]) {
      const topo = [xc - sx * 1.5, topoPerna - 0.5, sz * 7.8]
      for (const dx of [8, 20]) f.push(barra([sx * (VAO - dx), Y_PISTA + ALT_TRELICA, sz * 5.6], topo, 0.22, 0.22, 4, 0x4a4e52, 0, true))
      f.push(barra([sx * (XT + 46), Y_PISTA + 0.9, sz * 5.9], [xc + sx * 1.5, topoPerna - 0.5, sz * 7.8], 0.22, 0.22, 4, 0x4a4e52, 0, true))
    }
  }
  // luz verde no meio do vão
  e.push(caixa(0.9, 0.9, 0.9, 0x62e07a, { variacao: 0, y: Y_PISTA + 6.2 }))

  return fim(f, e)
}

// =====================================================================================
// 3. RODOVIÁRIA DE PORTO ALEGRE
// =====================================================================================

/** Ônibus pequeno de caixa, com o nariz em −Z. */
function onibus(cor, x, z) {
  const o = { x, z }
  return [
    caixa(2.55, 2.5, 11, cor, { ...o, y: 1.75 }),
    caixa(2.45, 0.7, 10.4, 0x2a2c30, { ...o, y: 0.35 }),
    caixa(2.6, 0.95, 9.4, 0x2d3a47, { ...o, y: 2.35, z: z + 0.3 }),
    caixa(2.2, 1.1, 0.12, 0x2d3a47, { ...o, y: 2.25, z: z - 5.52 }),
    caixa(2.3, 0.15, 10.6, mul(cor, 1.2), { ...o, y: 3.05 }),
  ]
}

export function rodoviaria(rand) {
  const f = [], e = []
  const CONCRETO = 0xc3bfb3

  // plataforma de embarque (asfalto escuro) e as faixas das vagas
  f.push(caixa(150, 0.3, 24, 0x59595d, { y: 0.15, z: 8 }))
  const baias = [-45, -27, -9, 9, 27, 45]
  for (let i = -3; i <= 3; i++) f.push(placa(0.3, 13, 0xe6e2d6, { x: i * 18, y: 0.34, z: 6, rx: -PI / 2 }))

  // corpo baixo: faixa de vidro embaixo, janelas corridas em cima e brises
  f.push(caixa(150, 11, 18, CONCRETO, { y: 5.5, z: -11 }))
  f.push(placa(148, 4.6, 0x3d5262, { y: 2.6, z: -1.96 }))
  f.push(placa(148, 2.2, 0x55697a, { y: 8.4, z: -1.96 }))
  for (let i = 0; i < 16; i++) f.push(caixa(0.5, 4.4, 1.3, 0xb2aea2, { x: -70 + i * (140 / 15), y: 8.6, z: -2.6 }))

  // laje do teto: 40 m de fundo, balanço de 18 m sobre as baias, apoiada em pilares
  f.push(caixa(152, 1.2, 40, 0xb9b5aa, { y: 11.4 }))
  for (let i = -5; i <= 5; i++) f.push(caixa(0.9, 10.8, 0.9, 0xa8a499, { x: i * 14, y: 5.4, z: 19 }))
  e.push(caixa(148, 0.22, 0.4, 0xffe2a0, { variacao: 0, y: 10.6, z: 18.7 }))

  // ônibus parados de nariz pra dentro, de cores variadas
  const cores = [0xd0552f, 0xd9b02e, 0x3b6fb0, 0xe8e4dc, 0x4f9a61, 0xd9772b, 0x8a4a8a]
  let n = 0
  for (const x of baias) {
    if (n >= 4 && rand() < 0.4) continue          // alguma vaga fica vazia (mas nunca menos de 4 ônibus)
    f.push(...onibus(esc(rand, cores), x, 5.5))
    n++
  }
  return fim(f, e)
}

// =====================================================================================
// 4. AEROPORTO SALGADO FILHO
// =====================================================================================

const BRANCO_AVIAO = 0xeceeed

/**
 * Avião de carreira de corredor simples, nariz em +X, eixo da fuselagem em y = 0.
 * Pé do trem de pouso em y = −3.45. Devolve { f: [fosco], e: [emissivo] }.
 */
function aviao({ asa = 0xa7adb3, leme = 0x5d6f80, faixa = 0x8d98a3, luzes = false } = {}) {
  const f = [], e = []
  const A = PI / 2
  // fuselagem: corpo, nariz e cone de cauda levemente erguido
  f.push(cilindro(2, 2, 22, 8, BRANCO_AVIAO, { rz: A, x: 1, variacao: 0.03 }))
  f.push(cilindro(0.55, 2, 6, 8, BRANCO_AVIAO, { rz: -A, x: 15, variacao: 0.03 }))
  f.push(cilindro(0.7, 2, 8, 8, BRANCO_AVIAO, { rz: A, x: -14, y: 0.55, variacao: 0.03 }))
  f.push(caixa(1.6, 0.55, 4.3, 0x2d3a47, { x: 14.2, y: 0.75, variacao: 0 }))      // para-brisa da cabine
  f.push(caixa(22, 0.42, 4.14, faixa, { x: 1, y: -0.15, variacao: 0.02 }))        // a faixa neutra
  // asas enflechadas (para trás) e motores
  for (const s of [-1, 1]) {
    f.push(caixa(4.6, 0.35, 17.3, asa, { x: -3.5, y: -0.9, z: s * 9.6, ry: -s * 0.49, variacao: 0.03 }))
    f.push(cilindro(0.85, 0.85, 3.4, 8, 0xc9ccc9, { rz: A, x: 2.2, y: -1.95, z: s * 5.6, variacao: 0.03 }))
    f.push(caixa(2.2, 0.25, 6.6, asa, { x: -16.5, y: 0.5, z: s * 3.3, ry: -s * 0.4, variacao: 0.03 }))   // estabilizador
  }
  // deriva
  f.push(caixa(4.4, 5.4, 0.4, leme, { x: -15.2, y: 2.5, rz: 0.4, variacao: 0.03 }))
  // trem de pouso baixado: perna do nariz e duas pernas principais, com rodas
  f.push(caixa(0.25, 1.7, 0.25, 0x6c7076, { x: 11, y: -2.5 }))
  f.push(cilindro(0.45, 0.45, 0.5, 6, 0x222428, { rx: A, x: 11, y: -3.0 }))
  for (const s of [-1, 1]) {
    f.push(caixa(0.32, 1.6, 0.32, 0x6c7076, { x: -2, y: -2.5, z: s * 3.2 }))
    f.push(cilindro(0.5, 0.5, 0.95, 6, 0x222428, { rx: A, x: -2, y: -2.95, z: s * 3.2 }))
  }
  if (luzes) {
    for (const s of [-1, 1]) e.push(caixa(1.1, 0.7, 1.1, 0xfff4c8, { variacao: 0, x: 0.5, y: -1.5, z: s * 3 }))
    e.push(caixa(1.1, 0.8, 1.1, 0xfff4c8, { variacao: 0, x: 17.6, y: -0.6 }))
  }
  return { f, e }
}

export function aeroporto() {
  const f = [], e = []
  const L = 300, X0 = -L / 2

  // corpo do terminal (as pontas aparecem em concreto claro)
  f.push(caixa(L, 17, 60, 0xc8c6bf, { y: 8.5 }))

  // fachada de vidro azul-acinzentado no lado +Z, em colunas de 6 m com montantes claros
  let v = [], vm = []
  const NC = 50
  for (let i = 0; i < NC; i++) {
    const xa = X0 + (i * L) / NC, xb = xa + (L / NC) * 0.95, xc = X0 + ((i + 1) * L) / NC
    quadro(v, [xa, 1, 30.3], [xb, 1, 30.3], [xb, 16.4, 30.3], [xa, 16.4, 30.3], [0, 0, 1])
    quadro(vm, [xb, 1, 30.35], [xc, 1, 30.35], [xc, 16.4, 30.35], [xb, 16.4, 30.35], [0, 0, 1])
  }
  f.push(malha(v, 0x34465a, 0.1), malha(vm, 0xb8bbbb, 0.03))
  f.push(caixa(L, 0.6, 0.4, 0xb8bbbb, { y: 8.6, z: 30.4, variacao: 0.02 }))        // faixa de piso entre os dois níveis

  // beiral (balanço da cobertura) e pilares de apoio
  f.push(caixa(L, 0.7, 7, 0xaeb2b4, { y: 16.5, z: 33.5 }))
  for (let i = 0; i <= 10; i++) f.push(caixa(0.8, 16.2, 0.8, 0x9fa3a5, { x: X0 + i * 30, y: 8.1, z: 36.6 }))

  // cobertura prateada em arco suave: seção em 8 trechos, 20 gomos de 15 m
  const zs = [], ys = []
  for (let k = 0; k <= 8; k++) {
    const z = -34 + (k * 72) / 8
    const u = (z - 2) / 36
    zs.push(z); ys.push(16.7 + 3.6 * (1 - u * u))
  }
  v = []; vm = []
  const NG = 20
  for (let g = 0; g < NG; g++) {
    const xa = X0 + (g * L) / NG, xb = X0 + ((g + 1) * L) / NG
    const alvo = g % 2 ? vm : v
    for (let k = 0; k < 8; k++) {
      quadro(alvo, [xa, ys[k], zs[k]], [xb, ys[k], zs[k]], [xb, ys[k + 1], zs[k + 1]], [xa, ys[k + 1], zs[k + 1]], [0, 1, 0])
    }
  }
  f.push(malha(v, 0xc9cdd1, 0.03), malha(vm, 0xb7bcc2, 0.03))
  // espessura: face de baixo, testeiras e as duas empenas
  v = []
  const E = 0.8
  for (let k = 0; k < 8; k++) {
    quadro(v, [X0, ys[k] - E, zs[k]], [-X0, ys[k] - E, zs[k]], [-X0, ys[k + 1] - E, zs[k + 1]], [X0, ys[k + 1] - E, zs[k + 1]], [0, -1, 0])
    for (const sx of [-1, 1]) {
      quadro(v, [sx * L / 2, ys[k] - E, zs[k]], [sx * L / 2, ys[k], zs[k]], [sx * L / 2, ys[k + 1], zs[k + 1]], [sx * L / 2, ys[k + 1] - E, zs[k + 1]], [sx, 0, 0])
    }
  }
  quadro(v, [X0, ys[8] - E, zs[8]], [-X0, ys[8] - E, zs[8]], [-X0, ys[8], zs[8]], [X0, ys[8], zs[8]], [0, 0, 1])
  quadro(v, [X0, ys[0] - E, zs[0]], [-X0, ys[0] - E, zs[0]], [-X0, ys[0], zs[0]], [X0, ys[0], zs[0]], [0, 0, -1])
  f.push(malha(v, 0xa4a9ae, 0.03))

  // faixas de luz ao longo do vidro (de noite)
  e.push(caixa(L - 2, 0.45, 0.3, 0xffeec4, { variacao: 0, y: 8.0, z: 30.55 }))
  e.push(caixa(L - 2, 0.45, 0.3, 0xffeec4, { variacao: 0, y: 15.6, z: 30.55 }))

  // torre de controle, de lado
  const TX = 188, TZ = 6
  f.push(caixa(14, 5, 13, 0xb9bbb7, { x: TX, y: 2.5, z: TZ }))
  f.push(cilindro(2.5, 3.5, 36, 8, 0xcdcfcb, { x: TX, y: 18, z: TZ, variacao: 0.04 }))
  f.push(cilindro(7.2, 4.8, 3.4, 8, 0x2b3a4a, { x: TX, y: 37.7, z: TZ, variacao: 0.05 }))         // cabine de vidro escuro
  f.push(cilindro(7.8, 7.8, 0.7, 8, 0xd6d8d4, { x: TX, y: 39.75, z: TZ, variacao: 0.03 }))
  f.push(cilindro(3.6, 7.2, 1.3, 8, 0xaeb2af, { x: TX, y: 40.75, z: TZ, variacao: 0.04 }))
  const mastro = [[41.4, 43.2, 0xe8e8e4], [43.2, 45, 0xd8352a], [45, 46.4, 0xe8e8e4]]
  for (const [a, b, c] of mastro) f.push(barra([TX, a, TZ], [TX, b, TZ], 0.2, 0.28, 5, c, 0))
  e.push(caixa(0.8, 0.8, 0.8, 0xff3b2b, { variacao: 0, x: TX, y: 46.6, z: TZ }))
  e.push(cilindro(6.55, 6.2, 0.5, 8, 0xffe9b0, { x: TX, y: 37.7, z: TZ, variacao: 0 }))

  // pátio atrás do terminal (−Z): duas aeronaves de nariz pro prédio e pontes de embarque
  const aeronaves = [{ x: -75, asa: 0xa7adb3, leme: 0x5d6f80 }, { x: 45, asa: 0xaaa9a4, leme: 0x7a7468 }]
  for (const a of aeronaves) {
    const av = aviao({ asa: a.asa, leme: a.leme })
    move(av.f, { ry: -PI / 2, x: a.x, y: 3.45, z: -63 })
    f.push(...av.f)
    f.push(caixa(3, 2.8, 18, 0xb4b6b2, { x: a.x + 3.7, y: 5.2, z: -39 }))
  }
  return fim(f, e)
}

// =====================================================================================
// 5. AVIÃO NO POUSO (vivo)
// =====================================================================================

const PERIODO_POUSO = 36, VOO_POUSO = 26

/**
 * Avião cruzando a pista na aproximação final. Nariz em +X; laço de 36 s:
 * 26 s voando de x = −1400, y = 110 até x = +900, y = 15 (z = 0), depois 10 s
 * invisível. Inclinação de 4° pra cima do nariz.
 */
export function aviaoPouso() {
  const av = aviao({ asa: 0xa7adb3, leme: 0x5d6f80, luzes: true })
  const pitch = rad(4)
  return {
    fosco: null,
    emissivo: null,
    vivos: [{
      fosco: junta(av.f),
      emissivo: junta(av.e),
      pivo: { x: -1400, y: 110, z: 0 },
      update: (p, t) => {
        const s = ((t % PERIODO_POUSO) + PERIODO_POUSO) % PERIODO_POUSO
        if (s >= VOO_POUSO) { p.visible = false; return }
        const k = s / VOO_POUSO
        p.visible = true
        p.position.set(-1400 + 2300 * k, 110 - 95 * k, 0)
        p.rotation.set(0, 0, pitch)
      },
    }],
  }
}

// =====================================================================================
// 6. TRENSURB — VIA ELEVADA (peça de 40 m, repete em Z)
// =====================================================================================

export function trensurb() {
  const f = []
  const CONCRETO = 0xb5b1a7

  f.push(caixa(6, 0.8, 40, CONCRETO, { y: 7.4 }))                                   // tabuleiro, y 7 a 7.8
  for (const s of [-1, 1]) {
    f.push(caixa(0.4, 0.5, 40, 0xa09d94, { x: s * 2.8, y: 8.05 }))                  // mureta de borda
    f.push(caixa(0.14, 0.2, 40, 0x4d4f52, { x: s * 0.72, y: 7.9, variacao: 0 }))    // trilhos
  }
  // pilar em T: haste e travessa
  f.push(caixa(1.8, 6.2, 2.2, 0xa8a49a, { y: 3.1 }))
  f.push(caixa(5.2, 0.9, 2.6, 0xb0ada3, { y: 6.55 }))
  // postes da rede aérea, de um lado só, nas emendas; fio de contato ao longo da peça
  for (const z of [-20, 20]) {
    f.push(caixa(0.3, 5.6, 0.3, 0x6a6e70, { x: 2.75, y: 10.6, z, variacao: 0 }))
    f.push(caixa(2.8, 0.18, 0.18, 0x6a6e70, { x: 1.4, y: 13.2, z, variacao: 0 }))
  }
  f.push(caixa(0.07, 0.07, 40, 0x35383a, { x: 0.1, y: 12.6, variacao: 0 }))
  return fim(f, [])
}

// =====================================================================================
// 7. TREM DO TRENSURB (vivo)
// =====================================================================================

const PERIODO_TREM = 36, CURSO_TREM = 420
const PASSO_TREM = 22.5       // de um carro pro outro

/**
 * Composição de 4 carros (22 m cada, 3 m de largura, 3,6 m de altura) na via
 * elevada, que acompanha a curva da pista. Por isso cada carro é um vivo
 * solto, em coordenada de mundo: a cada quadro ele é assentado entre dois
 * pontos da via (truque da frente e de trás), pegando a curva e a subida. Um
 * trem rígido andando reto sai voando da via na primeira curva.
 *
 * Corre no sentido da pista, de s − 420 a s + 420 em 36 s, e recomeça. A
 * faixa de janelas é emissiva (fina, sempre acesa).
 */
export function tremTrensurb() {
  const vivos = []
  for (let c = 0; c < 4; c++) {
    const f = [], e = []
    f.push(caixa(2.6, 0.6, 20, 0x2e3033, { y: 0.3, variacao: 0 }))                           // saia/truque
    f.push(caixa(3, 3, 22, 0xe4e7ea, { y: 2.1, variacao: 0.03 }))                              // caixa prata-branca
    f.push(caixa(3.04, 0.55, 21.9, 0x2f6aa8, { y: 1.05, variacao: 0.02 }))                    // faixa azul
    f.push(caixa(3.06, 0.9, 19.6, 0x26323f, { y: 2.75, variacao: 0 }))                         // janelas escuras
    for (const dz of [-6.2, 0, 6.2]) f.push(caixa(3.08, 2.4, 1.4, 0x3b5f8a, { y: 1.95, z: dz, variacao: 0 }))  // portas
    for (const dz of [-5, 5]) f.push(caixa(1.8, 0.4, 3, 0xaab0b5, { y: 3.8, z: dz }))        // ar-condicionado
    e.push(caixa(3.1, 0.14, 19.4, 0xffe9b0, { y: 3.0, variacao: 0 }))                          // luz das janelas
    // cabine nas pontas; sanfona de ligação atrás de cada carro menos o último
    if (c === 0) f.push(caixa(2.8, 2.3, 0.15, 0x1e2630, { y: 2.45, z: -11.05, variacao: 0 }))  // para-brisa
    if (c === 3) f.push(caixa(2.8, 2.3, 0.15, 0x1e2630, { y: 2.45, z: 11.05, variacao: 0 }))
    if (c < 3) f.push(caixa(2.2, 2.4, 0.9, 0x2a2c30, { y: 2, z: PASSO_TREM / 2, variacao: 0 }))

    const atras = c * PASSO_TREM          // quanto este carro vai atrás da cabine
    const frente = {}, tras = {}
    vivos.push({
      fosco: junta(f),
      emissivo: junta(e),
      solto: true,
      fase: 0,                              // os quatro no mesmo relógio
      update: (p, t, dt, ctx) => {
        const u = ((t % PERIODO_TREM) + PERIODO_TREM) % PERIODO_TREM / PERIODO_TREM
        const s = ctx.s - CURSO_TREM + 2 * CURSO_TREM * u - atras
        ctx.naPista(s + 9, ctx.lateral, frente)
        ctx.naPista(s - 9, ctx.lateral, tras)
        const dx = frente.x - tras.x, dz = frente.z - tras.z, dy = frente.y - tras.y
        p.position.set((frente.x + tras.x) / 2, (frente.y + tras.y) / 2 + 7.9, (frente.z + tras.z) / 2)
        p.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0, 'YXZ')
      },
    })
  }
  return { fosco: null, emissivo: null, vivos }
}

// =====================================================================================
// 8. JATO DO PORTÃO DA BASE AÉREA DE CANOAS
// =====================================================================================

export function jatoPedestal() {
  const f = []
  // pedestal de concreto de 5 m
  f.push(caixa(5.2, 0.6, 5.2, 0xa5a198, { y: 0.3 }))
  f.push(caixa(3.2, 4.4, 3.2, 0xb8b4aa, { y: 2.8 }))
  f.push(caixa(4, 0.5, 4, 0xa5a198, { y: 4.75 }))

  // caça de asa enflechada dos anos 60, nariz em +X, montado e depois inclinado 20° pra cima
  const PRATA = 0xb9bec2, CINZA = 0x9ea4a9
  const A = PI / 2
  const j = []
  j.push(cilindro(0.85, 0.85, 7.6, 8, PRATA, { rz: A, x: 0, variacao: 0.03 }))
  j.push(cilindro(0.5, 0.85, 3.2, 8, PRATA, { rz: -A, x: 5.3, variacao: 0.03 }))               // nariz
  j.push(cilindro(0.4, 0.4, 0.15, 8, 0x25282c, { rz: A, x: 6.95, variacao: 0 }))               // entrada de ar
  j.push(cilindro(0.55, 0.8, 2.4, 8, 0x6c6f73, { rz: A, x: -4.9, variacao: 0.04 }))            // escapamento
  j.push(bola(0.6, 0x28323c, { x: 1.3, y: 0.85, sx: 1.9, sy: 0.75, sz: 0.85, variacao: 0 }))   // capota
  for (const s of [-1, 1]) {
    j.push(caixa(2.4, 0.2, 5.4, PRATA, { x: -0.6, y: -0.15, z: s * 3.4, ry: -s * 0.6, variacao: 0.03 }))   // asas
    j.push(caixa(1.4, 0.14, 2.8, CINZA, { x: -5.1, y: 0.35, z: s * 1.5, ry: -s * 0.5, variacao: 0.03 }))   // profundor
    j.push(cilindro(0.28, 0.28, 2.3, 6, CINZA, { rz: A, x: -1.6, y: -0.2, z: s * 5.2, variacao: 0.03 }))   // tanque de ponta de asa
  }
  j.push(caixa(2.2, 2.4, 0.18, PRATA, { x: -4.0, y: 1.3, rz: 0.55, variacao: 0.03 }))         // deriva
  move(j, { rz: rad(20), x: 0.6, y: 7.5 })
  f.push(...j)
  f.push(caixa(0.7, 1.6, 0.7, 0x6c6f73, { x: 0.8, y: 5.8 }))                                  // haste de fixação
  return fim(f, [])
}
