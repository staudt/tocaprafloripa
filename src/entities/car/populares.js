import * as THREE from 'three'
import {
  corpo, montaCarro, texturaTexto, caixa, cilindro, tr, pinta, junta,
} from './carFactory.js'
import { cunha } from '../../world/geo.js'

/**
 * Carros do tráfego: Fusca, Brasília, Kombi, Chevette, Opala e caminhão.
 * Mesma receita do Uno: secções pro loft, depois lata / luzes / vidros /
 * decalques e montaCarro. Quase sempre vistos por trás e de longe, então o
 * orçamento vai pra silhueta e pra traseira (lanternas, placa, para-choque).
 *   nariz em -Z, traseira em +Z, +X é a direita, chão em y = 0.
 */

// ---------------------------------------------------------------- comum

const VERM = 0xe8202e   // lanterna
const AMBAR = 0xffb02e  // pisca
const RE = 0xf4ece0     // luz de ré
const FAROL = 0xfff2cf
const CROMO = 0xc2c2bb
const ESCURO = 0x1f1b26
const BORRACHA = 0x2a2530

const lerp = (a, b, t) => a + (b - a) * t

const LETRAS = 'ABCDEFGHIJKLMNOPRSTUVXZ'
function placaAleatoria() {
  let s = ''
  for (let i = 0; i < 3; i++) s += LETRAS[Math.floor(Math.random() * LETRAS.length)]
  return `${s} ${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
}

/**
 * Placa traseira: o PlaneGeometry já nasce virado pra +Z, então o texto lê
 * certo vendo o carro por trás. (ry π + scale.x = -1 deixaria a face útil
 * virada pra frente, porque o three inverte o winding em escala negativa.)
 */
function decalPlaca(placa, y, z, { w = 0.40, h = 0.135 } = {}) {
  const tex = texturaTexto(
    [{ txt: placa, x: 0.5, y: 0.56, tam: 54, cor: '#20242e', espaco: 2 }],
    { w: 256, h: 88, bg: '#d9d9d2' },
  )
  const chapa = new THREE.Mesh(
    tr(new THREE.PlaneGeometry(w, h), { y, z }),
    new THREE.MeshBasicMaterial({ map: tex }),
  )
  return chapa
}

/** Elipsoide facetado (paralamas do Fusca). sx/sy/sz são os semi-eixos. */
function elipsoide(sx, sy, sz, cor, opts = {}, detalhe = 1) {
  const g = new THREE.IcosahedronGeometry(1, detalhe)
  return tr(pinta(g, cor, opts.variacao ?? 0.04), { ...opts, sx, sy, sz })
}

// ---------------------------------------------------------------- vidros
// Os vidros são colados na superfície do loft (folga de 1,2 cm pra fora),
// seguindo as mesmas secções, pra não flutuar nem ficar enterrado.

/** Interpola a secção em z. */
function secaoEm(S, z) {
  let k = 0
  while (k < S.length - 2 && z > S[k + 1].z) k++
  const a = S[k], b = S[k + 1]
  const t = Math.min(1, Math.max(0, (z - a.z) / (b.z - a.z)))
  const o = { z }
  for (const c of ['hw', 'tw', 'yb', 'ys', 'yt']) o[c] = lerp(a[c], b[c], t)
  return o
}

/** Ponto [x, y] do flanco numa fração f (0 = cintura, 1 = teto) da altura útil. */
function xyLado(s, f) {
  const y = s.ys + f * (s.yt - s.ys)
  const x = f <= 0.58 ? lerp(s.hw, s.tw, f / 0.58) : lerp(s.tw, s.tw * 0.88, (f - 0.58) / 0.42)
  return [x, y]
}

const ytEm = (S, z) => secaoEm(S, z).yt

/** Polígono convexo (leque) com normal virada pra `fora`, deslocado `folga`. */
function poligonoVidro(pts, fora, folga = 0.012) {
  const A = new THREE.Vector3(...pts[0])
  const B = new THREE.Vector3(...pts[1])
  const C = new THREE.Vector3(...pts[2])
  const n = B.sub(A).cross(C.sub(A)).normalize()
  let p = pts
  if (n.dot(new THREE.Vector3(...fora)) < 0) { p = [...pts].reverse(); n.negate() }
  const pos = []
  for (let i = 1; i < p.length - 1; i++) {
    for (const q of [p[0], p[i], p[i + 1]]) {
      pos.push(q[0] + n.x * folga, q[1] + n.y * folga, q[2] + n.z * folga)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

/** Janela lateral entre z0 e z1, nas frações f0..f1 da altura útil (segue o teto). */
function vLado(S, sx, z0, z1, f0 = 0.1, f1 = 0.88) {
  const a = secaoEm(S, z0), b = secaoEm(S, z1)
  const cortes = f0 < 0.58 && f1 > 0.58 ? [f0, 0.58, f1] : [f0, f1]
  const gs = []
  for (let i = 0; i < cortes.length - 1; i++) {
    const [fa, fb] = [cortes[i], cortes[i + 1]]
    const p = (s, f, z) => { const [x, y] = xyLado(s, f); return [sx * x, y, z] }
    gs.push(poligonoVidro([p(a, fa, z0), p(b, fa, z1), p(b, fb, z1), p(a, fb, z0)], [sx, 0.4, 0]))
  }
  return gs
}

/** Vidro no topo do loft entre as secções i e i+1 (para-brisa, vigia). */
function vTopo(S, i, t0, t1, { margem = 0.95, oval = false } = {}) {
  const a = S[i], b = S[i + 1]
  const pt = (t, k) => {
    const s = secaoEm(S, lerp(a.z, b.z, t))
    return [k * s.tw * 0.88 * margem, s.yt, s.z]
  }
  if (!oval) return poligonoVidro([pt(t0, -1), pt(t0, 1), pt(t1, 1), pt(t1, -1)], [0, 1, 0])
  const tc = (t0 + t1) / 2, rt = (t1 - t0) / 2
  const anel = []
  for (let i2 = 0; i2 < 10; i2++) {
    const ang = (i2 / 10) * Math.PI * 2
    anel.push(pt(tc + rt * Math.sin(ang), Math.cos(ang)))
  }
  return poligonoVidro([pt(tc, 0), ...anel, anel[0]], [0, 1, 0])
}

/** Vidro na tampa da frente (k = 0) ou de trás (última secção), com divisória opcional. */
function vCap(S, k, y0, y1, { inset = 0.07, gap = 0 } = {}) {
  const s = S[k], dir = k === 0 ? -1 : 1, z = s.z
  const hx = (y) => xyLado(s, Math.min(1, Math.max(0, (y - s.ys) / (s.yt - s.ys))))[0] - inset
  const w0 = hx(y0), w1 = hx(y1)
  const fora = [0, 0, dir]
  if (gap <= 0) {
    return [poligonoVidro([[-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z]], fora)]
  }
  const g = gap / 2
  return [
    poligonoVidro([[g, y0, z], [w0, y0, z], [w1, y1, z], [g, y1, z]], fora),
    poligonoVidro([[-g, y0, z], [-w0, y0, z], [-w1, y1, z], [-g, y1, z]], fora),
  ]
}

// ================================================================ FUSCA
// 4,03 × 1,55 × 1,50 m, entre-eixos 2,40. Cúpula contínua, paralamas
// separados, tampa do motor com venezianas, lanternas redondas no rabo.

const COMP_FUSCA = 4.03
const LARG_FUSCA = 1.55
const EIXO_FUSCA = 1.20

export const CORES_FUSCA = [
  { nome: 'Creme', cor: 0xddd0a6 },
  { nome: 'Azul Claro', cor: 0x7fa6c4 },
  { nome: 'Vermelho Cereja', cor: 0xb83a2e },
  { nome: 'Branco Lótus', cor: 0xe6e2d6 },
  { nome: 'Bege Saara', cor: 0xcdb892 },
  { nome: 'Verde Floresta', cor: 0x6f8f5e },
]

const SECOES_FUSCA = [
  { z: -1.96, hw: 0.30, tw: 0.24, yb: 0.40, ys: 0.60, yt: 0.72 }, // bico
  { z: -1.88, hw: 0.50, tw: 0.42, yb: 0.32, ys: 0.66, yt: 0.80 },
  { z: -1.55, hw: 0.64, tw: 0.54, yb: 0.28, ys: 0.72, yt: 0.92 }, // capô descendo
  { z: -0.62, hw: 0.69, tw: 0.58, yb: 0.26, ys: 0.78, yt: 1.02 }, // base do para-brisa
  { z: -0.12, hw: 0.69, tw: 0.52, yb: 0.26, ys: 0.80, yt: 1.45 }, // topo do para-brisa
  { z: 0.30, hw: 0.69, tw: 0.50, yb: 0.26, ys: 0.80, yt: 1.50 },  // cume da cúpula
  { z: 0.80, hw: 0.69, tw: 0.52, yb: 0.26, ys: 0.80, yt: 1.44 },
  { z: 1.20, hw: 0.69, tw: 0.56, yb: 0.26, ys: 0.80, yt: 1.12 }, // vigia redondo
  { z: 1.55, hw: 0.68, tw: 0.60, yb: 0.27, ys: 0.78, yt: 0.99 }, // tampa do motor
  { z: 1.85, hw: 0.62, tw: 0.55, yb: 0.29, ys: 0.75, yt: 0.88 },
  { z: 1.98, hw: 0.44, tw: 0.38, yb: 0.38, ys: 0.68, yt: 0.80 }, // rabo
]

export function criaFusca({ cor = CORES_FUSCA[0].cor, placa = placaAleatoria() } = {}) {
  const S = SECOES_FUSCA
  const lata = [corpo(S, cor, { variacao: 0.035 })]
  const luzes = []
  const vidros = []
  const decalques = []

  for (const sx of [-1, 1]) {
    // paralamas: volumes separados, aparecem na silhueta de trás
    lata.push(elipsoide(0.18, 0.32, 0.58, cor, { x: sx * 0.60, y: 0.66, z: -1.22 }, 0))
    lata.push(elipsoide(0.175, 0.34, 0.70, cor, { x: sx * 0.60, y: 0.66, z: 1.28 }))
    // estribo
    lata.push(caixa(0.16, 0.04, 1.60, 0x25202c, { x: sx * 0.69, y: 0.31, z: 0.02 }))
    // faróis redondos na ponta dos paralamas dianteiros
    luzes.push(cilindro(0.095, 0.095, 0.06, 8, FAROL, { x: sx * 0.58, y: 0.78, z: -1.74, rx: Math.PI / 2 }))
    // lanternas redondas, pequenas, na ponta dos paralamas traseiros
    luzes.push(cilindro(0.075, 0.075, 0.06, 6, VERM, { x: sx * 0.60, y: 0.76, z: 1.95, rx: Math.PI / 2 }))
  }

  // venezianas da tampa do motor: pilha de caixas finas, inclinadas com a tampa
  for (let i = 0; i < 4; i++) {
    const z = 1.42 + 0.125 * i
    const ang = Math.atan((ytEm(S, z - 0.03) - ytEm(S, z + 0.03)) / 0.06)
    lata.push(caixa(0.62, 0.022, 0.055, 0x1d1922, { y: ytEm(S, z) + 0.012, z, rx: ang, variacao: 0 }))
  }

  // para-choques finos de cromo em suportes pequenos
  for (const [z, zs] of [[1.985, 1.93], [-1.985, -1.93]]) {
    lata.push(caixa(1.40, 0.07, 0.06, CROMO, { y: 0.50, z, variacao: 0.03 }))
    for (const sx of [-1, 1]) {
      if (z > 0) lata.push(caixa(0.05, 0.07, 0.22, CROMO, { x: sx * 0.72, y: 0.50, z: z * 0.955 }))
      lata.push(caixa(0.05, 0.13, 0.10, 0x3a3640, { x: sx * 0.40, y: 0.50, z: zs }))
    }
  }

  // vidros
  vidros.push(vTopo(S, 4, 0.10, 0.94, { margem: 0.96 }))          // para-brisa
  vidros.push(vTopo(S, 7, 0.12, 0.88, { oval: true, margem: 0.68 })) // vigia redondo
  for (const sx of [-1, 1]) {
    vidros.push(...vLado(S, sx, -0.40, 0.18, 0.10, 0.86))
    vidros.push(...vLado(S, sx, 0.32, 0.98, 0.10, 0.80))
  }

  decalques.push(decalPlaca(placa, 0.64, 1.995))

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_FUSCA,
    larg: LARG_FUSCA,
    rodas: {
      opts: { raio: 0.31, largura: 0.17, corAro: 0xd9d0b4 },
      pos: {
        fe: [-0.67, -EIXO_FUSCA], fd: [0.67, -EIXO_FUSCA],
        te: [-0.67, EIXO_FUSCA], td: [0.67, EIXO_FUSCA],
      },
    },
  })
  carro.name = 'fusca'
  carro.userData.modelo = 'Fusca'
  return carro
}

// ================================================================ BRASÍLIA
// 4,00 × 1,57 × 1,41 m: caixa com porta-malas-vidro quase vertical.

const COMP_BRASILIA = 4.00
const LARG_BRASILIA = 1.57

export const CORES_BRASILIA = [
  { nome: 'Amarelo Ouro', cor: 0xd9a826 },
  { nome: 'Laranja', cor: 0xc9622b },
  { nome: 'Bege', cor: 0xcdb892 },
  { nome: 'Branco', cor: 0xe6e2d6 },
  { nome: 'Verde Pistache', cor: 0x7d9a5a },
]

const SECOES_BRASILIA = [
  { z: -1.95, hw: 0.70, tw: 0.64, yb: 0.34, ys: 0.66, yt: 0.76 }, // bico
  { z: -1.88, hw: 0.745, tw: 0.69, yb: 0.30, ys: 0.68, yt: 0.80 },
  { z: -1.30, hw: 0.76, tw: 0.72, yb: 0.27, ys: 0.74, yt: 0.86 }, // capô
  { z: -0.85, hw: 0.76, tw: 0.72, yb: 0.27, ys: 0.80, yt: 0.90 }, // base do para-brisa
  { z: -0.25, hw: 0.76, tw: 0.69, yb: 0.27, ys: 0.86, yt: 1.39 }, // topo do para-brisa
  { z: 1.55, hw: 0.76, tw: 0.68, yb: 0.27, ys: 0.88, yt: 1.41 },  // teto longo
  { z: 1.90, hw: 0.755, tw: 0.68, yb: 0.28, ys: 0.88, yt: 1.38 },
  { z: 1.95, hw: 0.75, tw: 0.67, yb: 0.30, ys: 0.88, yt: 1.34 },  // tampa quase vertical
]

export function criaBrasilia({ cor = CORES_BRASILIA[0].cor, placa = placaAleatoria() } = {}) {
  const S = SECOES_BRASILIA
  const lata = [corpo(S, cor, { variacao: 0.035 })]
  const luzes = []
  const vidros = []
  const decalques = []

  // saia escura
  lata.push(caixa(LARG_BRASILIA * 0.99, 0.08, 3.5, 0x2a2430, { y: 0.31, z: 0, variacao: 0.03 }))

  // para-choques
  for (const z of [1.975, -1.975]) {
    lata.push(caixa(1.54, 0.09, 0.05, CROMO, { y: 0.48, z, variacao: 0.03 }))
    for (const sx of [-1, 1]) lata.push(caixa(0.05, 0.09, 0.20, CROMO, { x: sx * 0.75, y: 0.48, z: z * 0.95 }))
  }

  // faróis redondos + piscas
  lata.push(caixa(0.40, 0.09, 0.03, 0x1f1b26, { y: 0.66, z: -1.945 })) // grade
  for (const sx of [-1, 1]) {
    luzes.push(cilindro(0.085, 0.085, 0.05, 8, FAROL, { x: sx * 0.48, y: 0.66, z: -1.945, rx: Math.PI / 2 }))
    luzes.push(caixa(0.10, 0.06, 0.04, AMBAR, { x: sx * 0.63, y: 0.60, z: -1.945 }))
  }

  // lanternas retangulares nos cantos da tampa
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.34, 0.19, 0.03, ESCURO, { x: sx * 0.56, y: 0.78, z: 1.945 }))
    luzes.push(caixa(0.30, 0.15, 0.04, VERM, { x: sx * 0.56, y: 0.78, z: 1.95 }))
    luzes.push(caixa(0.09, 0.06, 0.04, RE, { x: sx * 0.33, y: 0.78, z: 1.95 }))
  }
  // recuo da placa
  lata.push(caixa(0.50, 0.17, 0.03, 0x1d1922, { y: 0.56, z: 1.955 }))
  decalques.push(decalPlaca(placa, 0.56, 1.975))

  // vidros: para-brisa, vigia largo no vão da tampa, 2 janelas por lado
  vidros.push(vTopo(S, 3, 0.08, 0.94, { margem: 0.96 }))
  vidros.push(...vCap(S, S.length - 1, 0.94, 1.27, { inset: 0.06 }))
  for (const sx of [-1, 1]) {
    vidros.push(...vLado(S, sx, -0.55, 0.35, 0.10, 0.86))
    vidros.push(...vLado(S, sx, 0.47, 1.70, 0.10, 0.86))
  }

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_BRASILIA,
    larg: LARG_BRASILIA,
    rodas: {
      opts: { raio: 0.30, largura: 0.16, corAro: 0xcfc8bd },
      pos: {
        fe: [-0.695, -1.20], fd: [0.695, -1.20],
        te: [-0.695, 1.20], td: [0.695, 1.20],
      },
    },
  })
  carro.name = 'brasilia'
  carro.userData.modelo = 'Brasília'
  return carro
}

// ================================================================ KOMBI
// 4,50 × 1,75 × 1,95 m, entre-eixos 2,40 (motor atrás: eixo traseiro em +0,95).
// Bicolor: um segundo casco branco, 1 cm maior, cobre tudo acima da cintura.

const COMP_KOMBI = 4.50
const LARG_KOMBI = 1.75
const BRANCO_KOMBI = 0xe4e0d4

export const CORES_KOMBI = [
  { nome: 'Azul Pastel', cor: 0x3f6c9c },
  { nome: 'Vermelho Savana', cor: 0xb03a30 },
  { nome: 'Verde Bahamas', cor: 0x4f7d56 },
  { nome: 'Bege Saara', cor: 0xcab88f },
]

const SECOES_KOMBI = [
  { z: -2.20, hw: 0.78, tw: 0.74, yb: 0.32, ys: 1.00, yt: 1.84 }, // frente chata
  { z: -2.14, hw: 0.85, tw: 0.80, yb: 0.30, ys: 1.08, yt: 1.93 },
  { z: -1.80, hw: 0.85, tw: 0.80, yb: 0.30, ys: 1.08, yt: 1.95 },
  { z: 1.80, hw: 0.85, tw: 0.80, yb: 0.30, ys: 1.08, yt: 1.95 },
  { z: 2.12, hw: 0.84, tw: 0.79, yb: 0.32, ys: 1.07, yt: 1.92 },
  { z: 2.20, hw: 0.80, tw: 0.75, yb: 0.40, ys: 1.00, yt: 1.78 },  // tampa do motor
]

/** Casco superior: começa na cintura, sai 1 cm do corpo (e 1,2 cm nas tampas). */
function cascaSuperior(S) {
  return S.map((s, i) => ({
    z: s.z + (i === 0 ? -0.012 : i === S.length - 1 ? 0.012 : 0),
    hw: s.hw + 0.01, tw: s.tw + 0.01, yb: s.ys, ys: s.ys + 0.03, yt: s.yt + 0.012,
  }))
}

export function criaKombi({
  cor = CORES_KOMBI[0].cor,
  placa = placaAleatoria(),
  bagageiro = ['nenhum', 'vazio', 'carga'][Math.floor(Math.random() * 3)],
} = {}) {
  const S = SECOES_KOMBI
  const SH = cascaSuperior(S)
  const lata = [
    corpo(S, cor, { variacao: 0.03 }),
    corpo(SH, BRANCO_KOMBI, { variacao: 0.03 }),
  ]
  const luzes = []
  const vidros = []
  const decalques = []

  // para-choques de cromo
  for (const z of [2.225, -2.225]) {
    lata.push(caixa(1.70, 0.10, 0.05, CROMO, { y: 0.42, z, variacao: 0.03 }))
    for (const sx of [-1, 1]) lata.push(caixa(0.05, 0.10, 0.30, CROMO, { x: sx * 0.86, y: 0.42, z: z * 0.94 }))
  }

  // frente: painel, faróis redondos baixos, piscas
  lata.push(caixa(0.55, 0.07, 0.03, ESCURO, { y: 0.94, z: -2.205 })) // entrada de ar
  for (const sx of [-1, 1]) {
    luzes.push(cilindro(0.09, 0.09, 0.06, 8, FAROL, { x: sx * 0.58, y: 0.74, z: -2.20, rx: Math.PI / 2 }))
    luzes.push(caixa(0.10, 0.06, 0.04, AMBAR, { x: sx * 0.71, y: 0.93, z: -2.20 }))
  }

  // traseira: lanternas verticais, grade do motor, placa
  lata.push(caixa(0.80, 0.16, 0.03, ESCURO, { y: 0.80, z: 2.205 }))
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.19, 0.34, 0.03, ESCURO, { x: sx * 0.68, y: 0.86, z: 2.205 }))
    luzes.push(caixa(0.15, 0.20, 0.04, VERM, { x: sx * 0.68, y: 0.80, z: 2.21 }))
    luzes.push(caixa(0.15, 0.08, 0.04, AMBAR, { x: sx * 0.68, y: 0.97, z: 2.21 }))
  }
  decalques.push(decalPlaca(placa, 0.60, 2.225))

  // vidros: para-brisa bipartido, vigia, janelas laterais
  vidros.push(...vCap(SH, 0, 1.18, 1.78, { inset: 0.08, gap: 0.05 }))
  vidros.push(...vCap(SH, SH.length - 1, 1.30, 1.72, { inset: 0.12 }))
  for (const sx of [-1, 1]) {
    for (const [z0, z1] of [[-1.55, -0.85], [-0.62, 0.30], [0.50, 1.30], [1.45, 1.98]]) {
      vidros.push(...vLado(SH, sx, z0, z1, 0.12, 0.70))
    }
  }

  // bagageiro (às vezes) e carga amarrada: Kombi sempre parece pesada
  if (bagageiro !== 'nenhum') {
    for (const sx of [-1, 1]) lata.push(caixa(0.04, 0.04, 2.2, 0x4a4650, { x: sx * 0.62, y: 2.02, z: 0.1, variacao: 0.03 }))
    for (const z of [-0.9, -0.3, 0.3, 0.9]) lata.push(caixa(1.30, 0.035, 0.05, 0x4a4650, { y: 1.985, z, variacao: 0.03 }))
  }
  if (bagageiro === 'carga') {
    lata.push(caixa(1.05, 0.42, 1.35, 0xa8946c, { y: 2.26, z: 0.05, variacao: 0.1 }))
    lata.push(caixa(1.07, 0.05, 1.37, 0x3b4a66, { y: 2.43, z: 0.05, variacao: 0.05 })) // lona
  }

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_KOMBI,
    larg: LARG_KOMBI,
    rodas: {
      opts: { raio: 0.32, largura: 0.17, corAro: 0xd0c9bb },
      pos: {
        fe: [-0.78, -1.45], fd: [0.78, -1.45],
        te: [-0.78, 0.95], td: [0.78, 0.95],
      },
    },
  })
  carro.name = 'kombi'
  carro.userData.modelo = 'Kombi'
  return carro
}

// ================================================================ CHEVETTE
// 4,20 × 1,60 × 1,37 m: três volumes bem marcados, capô longo, porta-malas curto.

const COMP_CHEVETTE = 4.20
const LARG_CHEVETTE = 1.60

export const CORES_CHEVETTE = [
  { nome: 'Prata', cor: 0xaaaeb2 },
  { nome: 'Marrom Metálico', cor: 0x6b4630 },
  { nome: 'Azul Escuro', cor: 0x25406b },
  { nome: 'Bege', cor: 0xcdbf9c },
]

const SECOES_CHEVETTE = [
  { z: -2.05, hw: 0.66, tw: 0.60, yb: 0.34, ys: 0.64, yt: 0.72 }, // bico
  { z: -1.95, hw: 0.75, tw: 0.70, yb: 0.28, ys: 0.68, yt: 0.78 }, // grade
  { z: -1.40, hw: 0.795, tw: 0.74, yb: 0.27, ys: 0.74, yt: 0.84 }, // capô longo
  { z: -0.78, hw: 0.80, tw: 0.74, yb: 0.27, ys: 0.77, yt: 0.88 }, // base do para-brisa
  { z: -0.22, hw: 0.80, tw: 0.66, yb: 0.27, ys: 0.80, yt: 1.34 }, // topo do para-brisa
  { z: 0.55, hw: 0.80, tw: 0.65, yb: 0.27, ys: 0.82, yt: 1.37 },  // teto
  { z: 0.92, hw: 0.80, tw: 0.66, yb: 0.27, ys: 0.82, yt: 1.34 },
  { z: 1.42, hw: 0.80, tw: 0.72, yb: 0.27, ys: 0.82, yt: 0.97 },  // fim do vigia
  { z: 1.95, hw: 0.79, tw: 0.73, yb: 0.27, ys: 0.82, yt: 0.94 },  // porta-malas
  { z: 2.05, hw: 0.77, tw: 0.72, yb: 0.30, ys: 0.80, yt: 0.90 },  // traseira
]

export function criaChevette({ cor = CORES_CHEVETTE[0].cor, placa = placaAleatoria() } = {}) {
  const S = SECOES_CHEVETTE
  const lata = [corpo(S, cor, { variacao: 0.035 })]
  const luzes = []
  const vidros = []
  const decalques = []

  lata.push(caixa(LARG_CHEVETTE * 0.99, 0.08, 3.7, 0x2a2430, { y: 0.31, z: 0, variacao: 0.03 }))

  // para-choques de cromo com ponteiras de borracha
  for (const z of [2.075, -2.075]) {
    lata.push(caixa(1.50, 0.10, 0.05, CROMO, { y: 0.46, z, variacao: 0.03 }))
    for (const sx of [-1, 1]) lata.push(caixa(0.10, 0.11, 0.06, BORRACHA, { x: sx * 0.73, y: 0.46, z: z * 0.985 }))
  }

  // faróis retangulares + grade
  lata.push(caixa(0.50, 0.08, 0.03, 0x1f1b26, { y: 0.64, z: -2.045 }))
  for (const sx of [-1, 1]) {
    luzes.push(caixa(0.30, 0.13, 0.05, FAROL, { x: sx * 0.46, y: 0.65, z: -2.045 }))
    luzes.push(caixa(0.08, 0.06, 0.05, AMBAR, { x: sx * 0.61, y: 0.62, z: -2.04 }))
  }

  // lanternas horizontais: vermelho, âmbar e ré
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.48, 0.17, 0.03, ESCURO, { x: sx * 0.54, y: 0.70, z: 2.045 }))
    luzes.push(caixa(0.28, 0.12, 0.04, VERM, { x: sx * 0.58, y: 0.70, z: 2.05 }))
    luzes.push(caixa(0.10, 0.12, 0.04, AMBAR, { x: sx * 0.69, y: 0.70, z: 2.05 }))
    luzes.push(caixa(0.07, 0.10, 0.04, RE, { x: sx * 0.39, y: 0.70, z: 2.05 }))
  }
  lata.push(caixa(0.50, 0.17, 0.03, 0x1d1922, { y: 0.52, z: 2.055 }))
  decalques.push(decalPlaca(placa, 0.52, 2.075))

  // vidros: finos, colunas finas
  vidros.push(vTopo(S, 3, 0.05, 0.95, { margem: 0.96 }))
  vidros.push(vTopo(S, 6, 0.05, 0.95, { margem: 0.96 }))
  for (const sx of [-1, 1]) {
    vidros.push(...vLado(S, sx, -0.48, 0.20, 0.08, 0.88))
    vidros.push(...vLado(S, sx, 0.30, 0.82, 0.08, 0.88))
    vidros.push(...vLado(S, sx, 0.90, 1.25, 0.08, 0.80))
  }

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_CHEVETTE,
    larg: LARG_CHEVETTE,
    rodas: {
      opts: { raio: 0.29, largura: 0.17, corAro: 0xbdb8b0 },
      pos: {
        fe: [-0.71, -1.20], fd: [0.71, -1.20],
        te: [-0.71, 1.19], td: [0.71, 1.19],
      },
    },
  })
  carro.name = 'chevette'
  carro.userData.modelo = 'Chevette'
  return carro
}

// ================================================================ OPALA
// 4,60 × 1,73 × 1,40 m, entre-eixos 2,69: capô comprido com cúpula, rodas largas.

const COMP_OPALA = 4.60
const LARG_OPALA = 1.73

export const CORES_OPALA = [
  { nome: 'Preto Fosco', cor: 0x25222a },
  { nome: 'Vinho', cor: 0x6e2330 },
  { nome: 'Dourado', cor: 0xb8923f },
  { nome: 'Prata', cor: 0xb0b2b5 },
]

const SECOES_OPALA = [
  { z: -2.25, hw: 0.74, tw: 0.68, yb: 0.36, ys: 0.68, yt: 0.78 }, // bico
  { z: -2.15, hw: 0.83, tw: 0.77, yb: 0.30, ys: 0.72, yt: 0.84 },
  { z: -1.50, hw: 0.865, tw: 0.80, yb: 0.28, ys: 0.80, yt: 0.96 }, // capô
  { z: -0.85, hw: 0.865, tw: 0.80, yb: 0.28, ys: 0.84, yt: 0.98 }, // base do para-brisa
  { z: -0.20, hw: 0.865, tw: 0.72, yb: 0.28, ys: 0.86, yt: 1.39 }, // topo do para-brisa
  { z: 0.60, hw: 0.865, tw: 0.71, yb: 0.28, ys: 0.88, yt: 1.40 },  // teto
  { z: 1.05, hw: 0.865, tw: 0.72, yb: 0.28, ys: 0.88, yt: 1.36 },
  { z: 1.55, hw: 0.865, tw: 0.80, yb: 0.28, ys: 0.88, yt: 1.02 }, // fim do vigia
  { z: 2.12, hw: 0.855, tw: 0.80, yb: 0.28, ys: 0.88, yt: 1.00 }, // porta-malas
  { z: 2.25, hw: 0.835, tw: 0.78, yb: 0.32, ys: 0.86, yt: 0.96 }, // traseira
]

export function criaOpala({ cor = CORES_OPALA[0].cor, placa = placaAleatoria() } = {}) {
  const S = SECOES_OPALA
  const lata = [corpo(S, cor, { variacao: 0.03 })]
  const luzes = []
  const vidros = []
  const decalques = []

  lata.push(caixa(LARG_OPALA * 0.99, 0.09, 4.0, 0x2a2430, { y: 0.33, z: 0, variacao: 0.03 }))

  // cúpula do capô
  lata.push(cunha(0.62, 0.07, 1.05, cor, { y: ytEm(S, -1.15), z: -1.15, variacao: 0.03 }))

  // para-choques de cromo grossos
  for (const z of [2.275, -2.275]) {
    lata.push(caixa(1.70, 0.12, 0.05, CROMO, { y: 0.46, z, variacao: 0.03 }))
    for (const sx of [-1, 1]) lata.push(caixa(0.06, 0.12, 0.30, CROMO, { x: sx * 0.84, y: 0.46, z: z - Math.sign(z) * 0.125 }))
  }

  // faróis retangulares duplos
  lata.push(caixa(1.10, 0.09, 0.03, 0x1f1b26, { y: 0.70, z: -2.245 }))
  for (const sx of [-1, 1]) {
    luzes.push(caixa(0.22, 0.14, 0.04, FAROL, { x: sx * 0.56, y: 0.73, z: -2.25 }))
    luzes.push(caixa(0.22, 0.14, 0.04, FAROL, { x: sx * 0.33, y: 0.73, z: -2.25 }))
  }

  // quatro lanternas atrás: duas por lado
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.40, 0.20, 0.03, ESCURO, { x: sx * 0.62, y: 0.78, z: 2.245 }))
    luzes.push(caixa(0.17, 0.15, 0.04, VERM, { x: sx * 0.72, y: 0.78, z: 2.25 }))
    luzes.push(caixa(0.17, 0.15, 0.04, VERM, { x: sx * 0.52, y: 0.78, z: 2.25 }))
    luzes.push(caixa(0.07, 0.07, 0.04, RE, { x: sx * 0.35, y: 0.78, z: 2.25 }))
  }
  lata.push(caixa(0.50, 0.17, 0.03, 0x1d1922, { y: 0.62, z: 2.255 }))
  decalques.push(decalPlaca(placa, 0.62, 2.275))

  // vidros
  vidros.push(vTopo(S, 3, 0.05, 0.95, { margem: 0.96 }))
  vidros.push(vTopo(S, 6, 0.05, 0.95, { margem: 0.96 }))
  for (const sx of [-1, 1]) {
    vidros.push(...vLado(S, sx, -0.45, 0.28, 0.08, 0.88))
    vidros.push(...vLado(S, sx, 0.40, 0.98, 0.08, 0.88))
    vidros.push(...vLado(S, sx, 1.05, 1.40, 0.08, 0.80))
  }

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_OPALA,
    larg: LARG_OPALA,
    rodas: {
      opts: { raio: 0.32, largura: 0.22, corAro: 0xb9b6ae },
      pos: {
        fe: [-0.75, -1.345], fd: [0.75, -1.345],
        te: [-0.75, 1.345], td: [0.75, 1.345],
      },
    },
  })
  carro.name = 'opala'
  carro.userData.modelo = 'Opala'
  return carro
}

// ================================================================ CAMINHÃO
// Mercedes-Benz 1113: cabine "cara-chata" alta, carroceria de madeira com
// estacas, rodado duplo atrás. ≈ 7,5 × 2,5 × 3,2 m, rodas de 0,52 m.

const COMP_CAMINHAO = 7.54
const LARG_CAMINHAO = 2.50
const MADEIRA = 0x8a5a33
const MADEIRA_ESC = 0x6b4426

export const CORES_CAMINHAO = [
  { nome: 'Azul', cor: 0x2d5b94 },
  { nome: 'Vermelho', cor: 0xa8352c },
  { nome: 'Verde', cor: 0x3f7550 },
]

const SECOES_CABINE = [
  { z: -3.69, hw: 1.08, tw: 1.00, yb: 1.05, ys: 2.00, yt: 3.00 }, // frente chata
  { z: -3.62, hw: 1.15, tw: 1.08, yb: 1.00, ys: 2.05, yt: 3.10 },
  { z: -1.90, hw: 1.15, tw: 1.08, yb: 1.00, ys: 2.10, yt: 3.10 },
  { z: -1.80, hw: 1.10, tw: 1.03, yb: 1.05, ys: 2.05, yt: 3.04 }, // atrás da cabine
]

export function criaCaminhao({ cor = CORES_CAMINHAO[0].cor, placa = placaAleatoria() } = {}) {
  const C = SECOES_CABINE
  const lata = [corpo(C, cor, { variacao: 0.04 })]
  const luzes = []
  const vidros = []
  const decalques = []

  // ---- cabine: grade, faróis, para-choque, para-sol, retrovisores
  lata.push(caixa(1.50, 0.42, 0.05, 0x23202a, { y: 1.40, z: -3.69 }))          // grade
  lata.push(caixa(2.10, 0.34, 0.08, 0x23202a, { y: 0.88, z: -3.68 }))          // avental
  lata.push(caixa(2.34, 0.18, 0.12, CROMO, { y: 0.64, z: -3.71, variacao: 0.03 })) // para-choque
  lata.push(caixa(2.16, 0.05, 0.30, cor, { y: 3.115, z: -3.60, variacao: 0.05 }))  // para-sol
  for (const sx of [-1, 1]) {
    luzes.push(caixa(0.30, 0.22, 0.05, FAROL, { x: sx * 0.84, y: 1.42, z: -3.70 }))
    luzes.push(caixa(0.16, 0.10, 0.05, AMBAR, { x: sx * 0.84, y: 1.18, z: -3.70 }))
    // retrovisor
    lata.push(caixa(0.12, 0.05, 0.05, ESCURO, { x: sx * 1.20, y: 2.35, z: -3.42 }))
    lata.push(caixa(0.05, 0.34, 0.20, ESCURO, { x: sx * 1.22, y: 2.35, z: -3.40 }))
  }
  for (const x of [-0.45, 0, 0.45]) luzes.push(caixa(0.12, 0.06, 0.05, AMBAR, { x, y: 3.17, z: -3.60 }))

  // ---- vidros: parabrisa enorme e plano, janela da porta, vigia pequeno
  vidros.push(...vCap(C, 0, 2.14, 2.88, { inset: 0.08 }))
  vidros.push(...vCap(C, C.length - 1, 2.40, 2.85, { inset: 0.35 }))
  for (const sx of [-1, 1]) vidros.push(...vLado(C, sx, -3.45, -2.40, 0.14, 0.80))

  // ---- chassi
  lata.push(caixa(1.10, 0.28, 7.0, ESCURO, { y: 0.90, z: 0.10, variacao: 0.03 }))

  // ---- carroceria de madeira
  lata.push(caixa(2.46, 0.11, 5.42, MADEIRA_ESC, { y: 1.135, z: 1.01 }))            // assoalho
  lata.push(caixa(2.40, 1.15, 0.08, MADEIRA, { y: 1.765, z: -1.66 }))               // cabeceira
  for (const sx of [-1, 1]) {
    for (const y of [1.47, 1.90]) lata.push(caixa(0.05, 0.34, 5.30, MADEIRA, { x: sx * 1.19, y, z: 1.05 }))
    for (const z of [-1.55, 0.30, 2.10, 3.62]) {
      lata.push(caixa(0.07, 1.10, 0.08, MADEIRA_ESC, { x: sx * 1.215, y: 1.74, z }))
    }
  }
  for (const y of [1.47, 1.90]) lata.push(caixa(2.40, 0.34, 0.05, MADEIRA, { y, z: 3.71 })) // tampa traseira

  // lettering clássico de para-choque
  const texFrase = texturaTexto(
    [{ txt: 'DEUS É FIEL', x: 0.5, y: 0.52, tam: 60, cor: '#e8dfc6', espaco: 4 }],
    { w: 512, h: 84 },
  )
  const frase = new THREE.Mesh(
    tr(new THREE.PlaneGeometry(1.7, 0.28), { y: 1.90, z: 3.74 }),
    new THREE.MeshBasicMaterial({ map: texFrase, transparent: true, depthWrite: false }),
  )
  decalques.push(frase)

  // ---- traseira: travessa, lanternas redondas baixas, placa, para-choque, paralamas de lama
  lata.push(caixa(2.14, 0.22, 0.12, ESCURO, { y: 0.92, z: 3.66 }))
  lata.push(caixa(2.30, 0.14, 0.08, CROMO, { y: 0.62, z: 3.74, variacao: 0.03 }))
  for (const sx of [-1, 1]) {
    luzes.push(cilindro(0.09, 0.09, 0.06, 6, VERM, { x: sx * 1.00, y: 0.92, z: 3.70, rx: Math.PI / 2 }))
    lata.push(caixa(0.62, 0.48, 0.03, 0x242028, { x: sx * 0.92, y: 0.50, z: 2.50 })) // pára-barro
  }
  decalques.push(decalPlaca(placa, 0.92, 3.735))

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP_CAMINHAO,
    larg: LARG_CAMINHAO,
    rodas: {
      opts: { raio: 0.52, largura: 0.30, corAro: 0xc9c2b2 },
      pos: {
        fe: [-0.95, -2.85], fd: [0.95, -2.85],
        te: [-1.08, 1.85], te2: [-0.76, 1.85],
        td: [1.08, 1.85], td2: [0.76, 1.85],
      },
    },
  })
  carro.name = 'caminhao'
  carro.userData.modelo = 'Caminhão 1113'
  return carro
}

// ---------------------------------------------------------------- registro

export const POPULARES = [
  { id: 'fusca', nome: 'Fusca', cria: criaFusca, cores: CORES_FUSCA, vel: [21, 27], comp: COMP_FUSCA, larg: LARG_FUSCA },
  { id: 'brasilia', nome: 'Brasília', cria: criaBrasilia, cores: CORES_BRASILIA, vel: [24, 30], comp: COMP_BRASILIA, larg: LARG_BRASILIA },
  { id: 'kombi', nome: 'Kombi', cria: criaKombi, cores: CORES_KOMBI, vel: [19, 24], comp: COMP_KOMBI, larg: LARG_KOMBI },
  { id: 'chevette', nome: 'Chevette', cria: criaChevette, cores: CORES_CHEVETTE, vel: [24, 30], comp: COMP_CHEVETTE, larg: LARG_CHEVETTE },
  { id: 'opala', nome: 'Opala', cria: criaOpala, cores: CORES_OPALA, vel: [28, 34], comp: COMP_OPALA, larg: LARG_OPALA },
  { id: 'caminhao', nome: 'Caminhão', cria: criaCaminhao, cores: CORES_CAMINHAO, vel: [16, 20], comp: COMP_CAMINHAO, larg: LARG_CAMINHAO },
]
