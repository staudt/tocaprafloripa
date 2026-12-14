import * as THREE from 'three'
import { caixa, cilindro, cone, placa, pinta, tr } from '../geo.js'
import { ent, esc, mul, barra, ripa, janelasAcesas, fim } from '../kit.js'

/**
 * Marcos de Porto Alegre.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, fachada pra +Z (o lado da pista).
 * Cada marco é montado de peças simples com cor por vértice; o que vale é a
 * silhueta vista de longe, na névoa.
 */

const PI = Math.PI
const TAU = Math.PI * 2

// ---------------------------------------------------------------- ferramentas

/** Ponto numa elipse horizontal de semieixos (rx, rz), ângulo a, altura y. */
const pe = (rx, rz, a, y) => [rx * Math.cos(a), y, rz * Math.sin(a)]

/** Vários quadriláteros (a, b, c, d) de dupla face numa geometria só. */
function quadros(lista, cor, variacao = 0.04) {
  const v = []
  for (const [a, b, c, d] of lista) {
    v.push(...a, ...b, ...c, ...a, ...c, ...d)
    v.push(...a, ...c, ...b, ...a, ...d, ...c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  return pinta(g, cor, variacao)
}

/**
 * Faixa entre dois anéis elípticos (rx0, rz0, y0) → (rx1, rz1, y1), em n
 * fatias. `quando(i)` escolhe as fatias que entram (pra alternar cores).
 */
function aneis(rx0, rz0, y0, rx1, rz1, y1, n, cor, quando = () => true, variacao = 0.04) {
  const q = []
  for (let i = 0; i < n; i++) {
    if (!quando(i)) continue
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU
    q.push([pe(rx0, rz0, a, y0), pe(rx0, rz0, b, y0), pe(rx1, rz1, b, y1), pe(rx1, rz1, a, y1)])
  }
  return quadros(q, cor, variacao)
}

/** Sólido convexo (pontos + faces), com as faces viradas pra fora. */
function convexo(p, faces, cor, variacao = 0.05) {
  const c = [0, 0, 0]
  for (const q of p) { c[0] += q[0] / p.length; c[1] += q[1] / p.length; c[2] += q[2] / p.length }
  const v = []
  const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3()
  const tri = (a, b, d) => {
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    B.set(d[0] - a[0], d[1] - a[1], d[2] - a[2])
    N.crossVectors(A, B)
    const fora = N.x * (a[0] - c[0]) + N.y * (a[1] - c[1]) + N.z * (a[2] - c[2])
    if (fora >= 0) v.push(...a, ...b, ...d)
    else v.push(...a, ...d, ...b)
  }
  for (const fa of faces) for (let i = 1; i + 1 < fa.length; i++) tri(p[fa[0]], p[fa[i]], p[fa[i + 1]])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return pinta(g, cor, variacao)
}

/** Sólido de 8 pontos (base 0-3, topo 4-7), como uma caixa torta. */
const solido = (p, cor, variacao) =>
  convexo(p, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], cor, variacao)

/** Telhado de duas águas (cumeeira ao longo de Z) com as faces certas: o cunha do geo.js sai do avesso. */
function telhado(w, h, d, cor, o = {}) {
  const a = w / 2, b = d / 2
  const g = convexo(
    [[-a, 0, b], [a, 0, b], [0, h, b], [-a, 0, -b], [a, 0, -b], [0, h, -b]],
    [[0, 1, 2], [3, 4, 5], [0, 3, 5, 2], [1, 4, 5, 2], [0, 1, 4, 3]], cor, o.variacao ?? 0.06)
  return tr(g, o)
}

/** Meia esfera (cúpula) com base em y = 0, achatável/esticável em sy. */
function domo(r, seg, aneisV, cor, o = {}) {
  const g = new THREE.SphereGeometry(r, seg, aneisV, 0, TAU, 0, PI / 2)
  return tr(pinta(g, cor, o.variacao ?? 0.1), o)
}

/** Disco/arco decorativo de frente pra +Z (cone achatado: 8 triângulos). */
function arcoFrente(r, cor, o = {}) {
  return cone(r, 0.05, 8, cor, { rx: PI / 2, variacao: 0, ...o })
}

/** Gira uma lista de geometrias em torno do eixo Y (clona). */
const gira = (lista, ry) => lista.map((g) => g.clone().rotateY(ry))

// ---------------------------------------------------------------- 1. Beira-Rio

const BR = {
  parede: 0xaaa59d, faixaVermelha: 0xb8323a, topo: 0xc9c4ba,
  petala: 0xf1efe9, aco: 0xb9bcbe, gramaA: 0x4f8a3e, gramaB: 0x5a9847,
}

/**
 * Estádio Beira-Rio, o "Gigante": bacia oval ~230 × 200 m, 28 m de arquibancada,
 * coroa de pétalas brancas por cima, arcos de aço finos por fora, faixa vermelha
 * na parede. De noite acende um anel de luz sob a borda interna do teto.
 */
export function beiraRio(rand) {
  const f = [], e = []
  const N = 48                       // fatias da bacia
  const NP = 56                      // pétalas
  const da = TAU / NP

  // raio da parede externa em função da altura (alarga um pouco pra cima)
  const rxP = (y) => 106 + (4 * y) / 28
  const rzP = (y) => 91 + (4 * y) / 28

  // parede: concreto, faixa vermelha, topo claro em gomos
  f.push(aneis(rxP(0), rzP(0), 0, rxP(9), rzP(9), 9, N, BR.parede))
  f.push(aneis(rxP(9), rzP(9), 9, rxP(17), rzP(17), 17, N, BR.faixaVermelha))
  f.push(aneis(rxP(17), rzP(17), 17, rxP(28), rzP(28), 28, N, BR.topo, (i) => i % 2 === 0))
  f.push(aneis(rxP(17), rzP(17), 17, rxP(28), rzP(28), 28, N, mul(BR.topo, 0.9), (i) => i % 2 === 1))

  // calçada em volta
  f.push(aneis(rxP(0) - 1, rzP(0) - 1, 0.06, 124, 109, 0.06, 40, 0x9a958c))

  // arquibancada por dentro: degrau vermelho embaixo, cinza com gomos vermelhos em cima
  f.push(aneis(72, 52, 0.4, 82, 64, 10, N, BR.faixaVermelha, (i) => i % 2 === 0))
  f.push(aneis(72, 52, 0.4, 82, 64, 10, N, mul(BR.faixaVermelha, 0.88), (i) => i % 2 === 1))
  f.push(aneis(82, 64, 10, 106, 90, 27, N, 0xc0bbb1, (i) => i % 4 !== 0))
  f.push(aneis(82, 64, 10, 106, 90, 27, N, BR.faixaVermelha, (i) => i % 4 === 0))

  // gramado: fundo escuro + faixas claras e escuras
  f.push(placa(150, 110, 0x3f7a3a, { y: 0.04, rx: -PI / 2, variacao: 0 }))
  for (let i = 0; i < 8; i++) {
    f.push(placa(105 / 8, 68, i % 2 ? BR.gramaA : BR.gramaB, {
      x: -52.5 + (i + 0.5) * (105 / 8), y: 0.12, rx: -PI / 2, variacao: 0,
    }))
  }

  // o teto: duas coroas de pétalas. A de baixo é a cobertura (cai pra dentro),
  // a de cima sobe e abre pra fora, como uma coroa.
  const baixo = [], baixo2 = [], coroa = [], coroa2 = []
  for (let i = 0; i < NP; i++) {
    const a = i * da
    const dy = (i % 2) * 0.5
    const q = [
      pe(114, 98, a - 0.72 * da, 32 + dy), pe(114, 98, a + 0.72 * da, 32 + dy),
      pe(80, 62, a + 0.5 * da, 28.4 + dy * 0.8), pe(80, 62, a - 0.5 * da, 28.4 + dy * 0.8),
    ]
    ;(i % 2 ? baixo2 : baixo).push(q)
    const ab = a + 0.5 * da
    const c = [
      pe(110, 95, ab - 0.5 * da, 31.2), pe(110, 95, ab + 0.5 * da, 31.2),
      pe(124, 109, ab + 0.4 * da, 44 - dy), pe(124, 109, ab - 0.4 * da, 44 - dy),
    ]
    ;(i % 2 ? coroa2 : coroa).push(c)
  }
  f.push(quadros(baixo, BR.petala, 0.03), quadros(baixo2, mul(BR.petala, 0.93), 0.03))
  f.push(quadros(coroa, 0xf8f6f1, 0.03), quadros(coroa2, mul(0xf8f6f1, 0.94), 0.03))

  // arcos de aço finos, do chão até a base da coroa
  const NA = 28
  for (let i = 0; i < NA; i++) {
    const a = (i / NA) * TAU + da * 0.25
    const p0 = pe(125, 110, a, 0), pm = pe(119, 103, a, 17), p1 = pe(111, 96, a, 31)
    f.push(barra(p0, pm, 0.32, 0.5, 3, BR.aco, 0.03))
    f.push(barra(pm, p1, 0.3, 0.32, 3, BR.aco, 0.03))
  }

  // anel de luz sob a borda interna do teto
  e.push(aneis(79.4, 61.4, 27.2, 79.4, 61.4, 28.4, NP, 0xffe9b0, () => true, 0))

  return fim(f, e)
}

// ---------------------------------------------------------------- 2. Mercado Público

const MERC = {
  ocre: 0xdcae52, branco: 0xf0e6cf, escuro: 0x5a3a28, telha: 0x8c5a42, patio: 0xc9b99a,
}

/**
 * Mercado Público (1869): bloco neoclássico ocre de dois andares, quatro torres
 * de canto com mansarda, portões em arco no meio de cada lado, pátio aberto.
 * ~100 × 80 m, 14 m no corpo, ~19 m nas torres.
 */
export function mercadoPublico(rand) {
  const f = []
  const W = 100, D = 80, H = 14, T = 16

  // as quatro alas em volta do pátio
  f.push(caixa(W, H, T, MERC.ocre, { y: H / 2, z: D / 2 - T / 2 }))
  f.push(caixa(W, H, T, MERC.ocre, { y: H / 2, z: -(D / 2 - T / 2) }))
  f.push(caixa(T, H, D - 2 * T, MERC.ocre, { y: H / 2, x: W / 2 - T / 2 }))
  f.push(caixa(T, H, D - 2 * T, MERC.ocre, { y: H / 2, x: -(W / 2 - T / 2) }))
  // pátio e a banca no meio
  f.push(placa(W - 2 * T, D - 2 * T, MERC.patio, { y: 0.06, rx: -PI / 2, variacao: 0 }))
  f.push(caixa(14, 4.5, 8, mul(MERC.ocre, 0.92), { y: 2.25 }))
  f.push(telhado(15, 2.2, 9, MERC.telha, { y: 4.5 }))

  // telhados baixos (ficam atrás da platibanda)
  f.push(telhado(T + 1.4, 3.5, W - 2, MERC.telha, { y: H, z: D / 2 - T / 2, ry: PI / 2 }))
  f.push(telhado(T + 1.4, 3.5, W - 2, MERC.telha, { y: H, z: -(D / 2 - T / 2), ry: PI / 2 }))
  f.push(telhado(T + 1.4, 3.5, D - 2 * T, MERC.telha, { y: H, x: W / 2 - T / 2 }))
  f.push(telhado(T + 1.4, 3.5, D - 2 * T, MERC.telha, { y: H, x: -(W / 2 - T / 2) }))

  // cornija e friso brancos nas quatro faces externas
  for (const [w, d, x, z] of [
    [W + 1, 1.2, 0, D / 2 - 0.2], [W + 1, 1.2, 0, -(D / 2 - 0.2)],
    [1.2, D + 1, W / 2 - 0.2, 0], [1.2, D + 1, -(W / 2 - 0.2), 0],
  ]) {
    f.push(caixa(w, 0.9, d, MERC.branco, { x, z, y: H + 0.45, variacao: 0.03 }))
    f.push(caixa(w, 0.5, d, MERC.branco, { x, z, y: 7.2, variacao: 0.03 }))
  }

  // torres de canto: corpo, cornija, mansarda e pináculo
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 44, z = sz * 34
    f.push(caixa(12, 14.6, 12, MERC.ocre, { x, z, y: 7.3 }))
    f.push(caixa(12.8, 0.8, 12.8, MERC.branco, { x, z, y: 15, variacao: 0.03 }))
    f.push(cilindro(3.2, 8.4, 3, 4, MERC.telha, { x, z, y: 16.9, ry: PI / 4 }))
    f.push(cone(1.1, 2.4, 5, MERC.branco, { x, z, y: 19.6 }))
    // janela alta virada pra fora
    f.push(placa(2.6, 4.4, MERC.escuro, { x, z: z + sz * 6.03, y: 9.5, ry: sz > 0 ? 0 : PI }))
    f.push(placa(2.6, 4.4, MERC.escuro, { x: x + sx * 6.03, z, y: 9.5, ry: sx > 0 ? PI / 2 : -PI / 2 }))
  }

  // portões em arco, centrados em cada lado
  const portao = (dist) => [
    caixa(13.2, 7.6, 0.6, MERC.branco, { y: 3.8, z: dist + 0.3, variacao: 0.03 }),
    cilindro(6.2, 6.2, 0.6, 8, MERC.branco, { y: 7.2, z: dist + 0.3, rx: PI / 2, variacao: 0.03 }),
    caixa(11, 7.0, 0.4, MERC.escuro, { y: 3.5, z: dist + 0.45, variacao: 0.02 }),
    cilindro(5.5, 5.5, 0.4, 8, MERC.escuro, { y: 7.0, z: dist + 0.45, rx: PI / 2, variacao: 0.02 }),
  ]
  f.push(...portao(D / 2))
  f.push(...gira(portao(D / 2), PI))
  f.push(...gira(portao(W / 2), PI / 2))
  f.push(...gira(portao(W / 2), -PI / 2))

  // janelas em duas fileiras nas faces da frente e do fundo, e nas laterais
  for (const lado of [1, -1]) {
    for (const y of [3.6, 10.2]) {
      for (const k of [10, 16, 22, 28, 34]) for (const sx of [-1, 1]) {
        f.push(placa(2.2, 3.2, MERC.escuro, { x: sx * k, y, z: lado * (D / 2 + 0.03), ry: lado > 0 ? 0 : PI }))
      }
      for (const k of [9, 17]) for (const sz of [-1, 1]) {
        f.push(placa(2.2, 3.2, MERC.escuro, { x: lado * (W / 2 + 0.03), y, z: sz * k, ry: lado > 0 ? PI / 2 : -PI / 2 }))
      }
    }
  }

  return fim(f, [])
}

// ---------------------------------------------------------------- 3. Catedral

const CAT = {
  pedra: 0xd8ceb6, pedraEscura: 0xc2b89f, cobre: 0x6f9a86, cobreClaro: 0x7fa995,
  telha: 0x7f8780, escuro: 0x4a4a48, ouro: 0xd8c27a,
}

/**
 * Catedral Metropolitana: cúpula de cobre oxidado sobre tambor com janelas,
 * lanterna e cruz (~65 m); duas torres sineiras na fachada (+Z) com cúpulas
 * pequenas; nave e transepto em pedra clara. ~40 × 82 m.
 */
export function catedral(rand) {
  const f = []
  const zc = -4                     // centro do cruzeiro (onde fica a cúpula)

  // nave, transepto e abside
  f.push(caixa(28, 22, 74, CAT.pedra, { y: 11, z: -1 }))
  f.push(telhado(30, 7.5, 74, CAT.telha, { y: 22, z: -1 }))
  f.push(caixa(40, 19, 18, CAT.pedra, { y: 9.5, z: zc }))
  f.push(telhado(19.5, 6.5, 40, CAT.telha, { y: 19, z: zc, ry: PI / 2 }))
  f.push(cilindro(7, 7, 18, 8, CAT.pedra, { y: 9, z: -34 }))
  f.push(cone(7.7, 6, 8, CAT.telha, { y: 21, z: -34 }))

  // fachada central, frontão, pórtico e rosácea
  f.push(caixa(10, 26, 6, CAT.pedra, { y: 13, z: 37 }))
  f.push(telhado(10.8, 5, 6.4, CAT.pedraEscura, { y: 26, z: 37 }))
  f.push(caixa(10.8, 0.7, 6.4, 0xf0e8d4, { y: 26.2, z: 37, variacao: 0.03 }))
  f.push(caixa(4.2, 7.4, 0.5, CAT.escuro, { y: 3.7, z: 40.2 }))
  f.push(arcoFrente(2.1, CAT.escuro, { y: 7.4, z: 40.45 }))
  f.push(arcoFrente(1.8, CAT.escuro, { y: 17, z: 40.1 }))
  f.push(caixa(0.9, 24, 0.7, 0xe6dcc4, { x: 4.3, y: 12, z: 40.2, variacao: 0.03 }))
  f.push(caixa(0.9, 24, 0.7, 0xe6dcc4, { x: -4.3, y: 12, z: 40.2, variacao: 0.03 }))
  f.push(caixa(14, 0.6, 3, CAT.pedraEscura, { y: 0.3, z: 41.5 }))

  // torres sineiras
  for (const sx of [-1, 1]) {
    const x = sx * 9.5, z = 35.5
    f.push(caixa(9, 30, 9, CAT.pedra, { x, y: 15, z }))
    f.push(caixa(9.8, 0.8, 9.8, 0xf0e8d4, { x, y: 30.4, z, variacao: 0.03 }))
    f.push(caixa(7, 6, 7, CAT.pedra, { x, y: 33.8, z }))
    f.push(caixa(1.6, 3.8, 0.3, CAT.escuro, { x, y: 33.8, z: z + 3.55 }))
    f.push(caixa(1.6, 3.8, 0.3, CAT.escuro, { x: x + sx * 3.55, y: 33.8, z, ry: PI / 2 }))
    f.push(domo(4.2, 10, 4, CAT.cobre, { x, y: 36.8, z, sy: 1.2 }))
    f.push(cilindro(0.8, 0.9, 3, 6, CAT.pedra, { x, y: 41.9, z }))
    f.push(caixa(0.3, 3.4, 0.3, CAT.ouro, { x, y: 45.1, z, variacao: 0 }))
    f.push(caixa(1.8, 0.3, 0.3, CAT.ouro, { x, y: 45.9, z, variacao: 0 }))
    for (const y of [10, 21]) f.push(placa(1.3, 3.4, CAT.escuro, { x, y, z: z + 4.53 }))
  }

  // tambor, cúpula, lanterna e cruz
  f.push(cilindro(10.4, 10.4, 14, 12, CAT.pedra, { y: 29, z: zc }))
  f.push(cilindro(11.2, 11.2, 0.9, 12, 0xf0e8d4, { y: 36.4, z: zc, variacao: 0.03 }))
  const ap = 10.4 * Math.cos(PI / 12)
  for (let k = 0; k < 12; k++) {
    const a = (k + 0.5) * (PI / 6)
    f.push(placa(1.8, 5.6, CAT.escuro, {
      x: Math.sin(a) * (ap + 0.05), z: zc + Math.cos(a) * (ap + 0.05), y: 29.5, ry: a,
    }))
  }
  f.push(domo(10.6, 12, 6, CAT.cobre, { y: 36.8, z: zc, sy: 1.45, variacao: 0.16 }))
  f.push(cilindro(2.4, 2.8, 5, 8, CAT.pedra, { y: 54.7, z: zc }))
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * (PI / 4)
    f.push(placa(0.8, 3, CAT.escuro, { x: Math.sin(a) * 2.75, z: zc + Math.cos(a) * 2.75, y: 54.7, ry: a }))
  }
  f.push(cone(2.8, 3.5, 8, CAT.cobreClaro, { y: 58.95, z: zc }))
  f.push(caixa(0.5, 4.5, 0.5, CAT.ouro, { y: 62.95, z: zc, variacao: 0 }))
  f.push(caixa(2.6, 0.5, 0.5, CAT.ouro, { y: 64, z: zc, variacao: 0 }))

  return fim(f, [])
}

// ---------------------------------------------------------------- 4. Casa de Cultura

const CASA = { rosa: 0xd98a8a, branco: 0xf0e6dc, telha: 0x7a4a46, vidro: 0x6a4650 }

/**
 * Casa de Cultura Mario Quintana (antigo Hotel Majestic): dois prédios
 * ecléticos rosados de sete andares, com um beco entre eles cortado por
 * passarelas em arco. ~60 × 30 m, 28 m. Janelas acesas de noite.
 */
export function casaDeCultura(rand) {
  const f = [], e = []
  const D = 30, Wp = 27
  const preds = [{ cx: -16.5, h: 28, cor: CASA.rosa }, { cx: 16.5, h: 26, cor: mul(CASA.rosa, 1.04) }]

  for (const p of preds) {
    f.push(caixa(Wp, p.h, D, p.cor, { x: p.cx, y: p.h / 2 }))
    // um friso branco por andar e cornija no alto
    for (let y = 4; y < p.h - 1; y += 4) {
      f.push(caixa(Wp + 0.6, 0.35, D + 0.6, CASA.branco, { x: p.cx, y, variacao: 0.02 }))
    }
    f.push(caixa(Wp + 1.4, 1.1, D + 1.4, CASA.branco, { x: p.cx, y: p.h + 0.2, variacao: 0.02 }))
    f.push(telhado(Wp - 1, 3.2, D - 1, CASA.telha, { x: p.cx, y: p.h + 0.75 }))

    // janelas escuras na frente (+Z), mesma grade das acesas
    const passo = 4, cols = Math.max(1, Math.floor((Wp - 1.6) / passo))
    for (let y = 3; y + 0.7 < p.h - 0.4; y += passo) {
      for (let i = 0; i < cols; i++) {
        f.push(placa(1.5, 2.1, CASA.vidro, {
          x: p.cx + (i - (cols - 1) / 2) * passo, y: y + 0.4, z: D / 2 + 0.02, variacao: 0,
        }))
      }
    }
    // janelas acesas (as duas faces), deslocadas pro prédio
    const tmp = []
    janelasAcesas(rand, tmp, Wp, p.h, D, 0.4, passo, 3)
    for (const g of tmp) { g.translate(p.cx, 0, 0); e.push(g) }
  }

  // torreta no canto da frente do prédio da esquerda
  f.push(cilindro(2.2, 2.6, 3, 6, CASA.branco, { x: -27, y: 29.8, z: 11.5 }))
  f.push(cone(2.6, 3.4, 6, CASA.telha, { x: -27, y: 33, z: 11.5 }))

  // passarelas em arco cruzando o beco, em alturas diferentes
  for (const [y, z] of [[8, 10], [15, 4], [21.5, 11]]) {
    f.push(caixa(6.4, 3.2, 3.6, mul(CASA.rosa, 1.08), { y, z }))
    f.push(caixa(6.6, 0.4, 3.9, CASA.branco, { y: y + 1.7, z, variacao: 0.02 }))
    f.push(placa(3.2, 2.2, CASA.vidro, { y: y - 0.1, z: z + 1.83, variacao: 0 }))
    f.push(arcoFrente(1.6, CASA.vidro, { y: y + 0.9, z: z + 1.84 }))
  }

  return fim(f, e)
}

// ---------------------------------------------------------------- 5. Viaduto Otávio Rocha

const VIA = { pedra: 0xcdb48c, clara: 0xe3d3b4, escura: 0x8a7455 }

/**
 * Viaduto Otávio Rocha: a pista passa por baixo. Vão central livre (nada em
 * |x| < 13 abaixo de y = 8.5), arco abatido na face, tabuleiro de 12 m de
 * fundo, balaustrada, postes e escadarias descendo até x = ±40.
 */
export function viadutoBorges(rand) {
  const f = [], e = []
  const ZP = 6                       // meia profundidade do tabuleiro
  const X0 = 13.2                    // borda do vão
  const YT = 11.6                    // topo do corpo do viaduto
  const YD = YT + 0.9                // topo do tabuleiro

  // verga em arco abatido sobre a pista: faixa de pedra sob o tabuleiro
  const NS = 8
  const yin = (x) => 8.6 + 1.9 * (1 - (x / X0) ** 2)
  for (let i = 0; i < NS; i++) {
    const xa = -X0 + (2 * X0 * i) / NS, xb = -X0 + (2 * X0 * (i + 1)) / NS
    f.push(solido([
      [xa, yin(xa), -ZP], [xb, yin(xb), -ZP], [xb, YT, -ZP], [xa, YT, -ZP],
      [xa, yin(xa), ZP], [xb, yin(xb), ZP], [xb, YT, ZP], [xa, YT, ZP],
    ], VIA.pedra))
  }
  // faixa clara marcando o arco nas duas faces
  const faixa = []
  for (let i = 0; i < NS; i++) {
    const xa = -X0 + (2 * X0 * i) / NS, xb = -X0 + (2 * X0 * (i + 1)) / NS
    faixa.push([[xa, yin(xa), 0], [xb, yin(xb), 0], [xb, yin(xb) + 0.8, 0], [xa, yin(xa) + 0.8, 0]])
  }
  for (const lado of [1, -1]) {
    f.push(quadros(faixa.map((q) => q.map((p) => [p[0], p[1], lado * (ZP + 0.04)])), VIA.clara, 0.03))
  }

  // encontros (paredões) de cada lado, tabuleiro e cornija
  for (const s of [-1, 1]) {
    f.push(caixa(30 - X0, YT, 2 * ZP, VIA.pedra, { x: s * (X0 + 30) / 2, y: YT / 2 }))
    // arcos cegos escuros nas duas faces
    for (const k of [17.6, 25.6]) for (const lado of [1, -1]) {
      const z = lado * (ZP + 0.03)
      const ry = lado > 0 ? 0 : PI
      f.push(placa(4.6, 5.2, VIA.escura, { x: s * k, y: 2.8, z, ry, variacao: 0 }))
      f.push(arcoFrente(2.3, VIA.escura, { x: s * k, y: 5.4, z, ry }))
    }
  }
  f.push(caixa(61, 0.9, 2 * ZP + 0.8, VIA.clara, { y: YT + 0.45, variacao: 0.03 }))
  // frisos horizontais na face dos encontros
  for (const s of [-1, 1]) for (const lado of [1, -1]) {
    f.push(caixa(30 - X0, 0.35, 0.5, VIA.clara, { x: s * (X0 + 30) / 2, y: 9.2, z: lado * (ZP + 0.2), variacao: 0.02 }))
  }

  // pilastras ornamentais nas pontas do arco (fora do vão)
  for (const s of [-1, 1]) for (const lado of [1, -1]) {
    const x = s * 14.8, z = lado * (ZP + 0.3)
    f.push(caixa(1.7, 15.4, 1.7, VIA.clara, { x, z, y: 7.7, variacao: 0.03 }))
    f.push(caixa(2.3, 0.6, 2.3, VIA.pedra, { x, z, y: 15.7, variacao: 0.03 }))
    f.push(cone(1.0, 1.4, 4, VIA.clara, { x, z, y: 16.7, ry: PI / 4, variacao: 0.03 }))
  }

  // balaustrada sobre o tabuleiro: corrimão, base e pilares
  for (const lado of [1, -1]) {
    const z = lado * (ZP - 0.2)
    f.push(caixa(60.4, 0.35, 0.9, VIA.clara, { y: YD + 1.15, z, variacao: 0.03 }))
    f.push(caixa(60.4, 0.8, 0.7, VIA.escura, { y: YD + 0.5, z, variacao: 0.03 }))
    for (let x = -30; x <= 30.1; x += 10) {
      f.push(caixa(0.9, 1.4, 0.9, VIA.clara, { x, y: YD + 0.7, z, variacao: 0.03 }))
    }
  }

  // postes de luz no tabuleiro
  for (const x of [-22, -7, 7, 22]) for (const lado of [1, -1]) {
    const z = lado * (ZP - 0.3)
    f.push(caixa(0.25, 4.8, 0.25, 0x3a3836, { x, z, y: YD + 2.4, variacao: 0 }))
    e.push(caixa(0.7, 0.5, 0.7, 0xffe2a0, { x, z, y: YD + 5.05, variacao: 0 }))
  }

  // escadarias descendo de x = 30 a x = 40, com muretas de lado
  for (const s of [-1, 1]) {
    const n = 6, passoX = 10 / n
    for (let k = 0; k < n; k++) {
      const h = YT - (YT / n) * (k + 0.5) * 1.0
      f.push(caixa(passoX, Math.max(0.5, h), 8, k % 2 ? VIA.clara : VIA.pedra, {
        x: s * (30 + passoX * (k + 0.5)), y: Math.max(0.5, h) / 2, variacao: 0.03,
      }))
    }
    for (const lado of [1, -1]) {
      f.push(ripa([s * 30, YT + 1.1, lado * 4.9], [s * 40, 1.6, lado * 4.9], 0.9, 1.4, VIA.pedra))
      f.push(caixa(1.4, 1.4, 1.4, VIA.clara, { x: s * 40.4, y: 0.7, z: lado * 4.9, variacao: 0.03 }))
    }
  }

  return fim(f, e)
}

// ---------------------------------------------------------------- 6. Antenas do Morro Santa Teresa

const ANT = { vermelho: 0xc2412d, branco: 0xe8e4da, aco: 0x9aa0a4, concreto: 0xa9a59c }

/**
 * Antenas de TV e rádio do Morro Santa Teresa: quatro torres treliçadas
 * triangulares de 62 a 110 m, em faixas vermelhas e brancas, parabólicas,
 * casinhas de equipamento na base. Uma luz vermelha em cada ponta, piscando
 * ~1 Hz de noite (fase diferente por torre).
 */
export function antenasTV(rand) {
  const f = [], vivos = []
  const torres = [
    { x: -25, z: -22, H: 110, n: 4 },
    { x: 23, z: -24, H: 88, n: 3 },
    { x: -14, z: 22, H: 74, n: 3 },
    { x: 27, z: 19, H: 62, n: 3 },
  ]
  const A0 = [PI / 2, PI / 2 + TAU / 3, PI / 2 + (2 * TAU) / 3]

  torres.forEach((T, ti) => {
    const rb = 3.0, rt = 0.6
    const P = (k, y) => {
      const r = rb + ((rt - rb) * y) / T.H
      return [T.x + Math.cos(A0[k]) * r, y, T.z + Math.sin(A0[k]) * r]
    }
    for (let j = 0; j < T.n; j++) {
      const y0 = (j * T.H) / T.n, y1 = ((j + 1) * T.H) / T.n
      const cor = j % 2 === 0 ? ANT.vermelho : ANT.branco
      for (let k = 0; k < 3; k++) {
        const w = 0.34 - 0.2 * (y0 / T.H)
        f.push(barra(P(k, y0), P(k, y1), w * 0.85, w, 3, cor, 0.04))
        const k2 = (k + 1) % 3
        f.push(barra(j % 2 ? P(k, y0) : P(k2, y0), j % 2 ? P(k2, y1) : P(k, y1), 0.11, 0.11, 3, ANT.aco, 0.04))
      }
    }
    // plataforma no topo
    for (const y of [T.H]) {
      for (let k = 0; k < 3; k++) {
        f.push(barra(P(k, y), P((k + 1) % 3, y), 0.1, 0.1, 3, ANT.aco, 0.04))
      }
    }
    // mastro final, em faixas
    f.push(barra([T.x, T.H, T.z], [T.x, T.H + 5, T.z], 0.18, 0.26, 3, ANT.vermelho, 0.03))
    f.push(barra([T.x, T.H + 5, T.z], [T.x, T.H + 10, T.z], 0.12, 0.18, 3, ANT.branco, 0.03))
    // parabólica e painéis de antena
    const yd = T.H * 0.62
    const pd = P(0, yd)
    f.push(cone(1.5, 0.7, 8, 0xdcdcd6, { x: pd[0], y: yd, z: pd[2] + 1.0, rx: PI / 2 }))
    f.push(caixa(0.4, 2.6, 0.3, ANT.branco, { x: P(1, T.H * 0.8)[0] - 0.5, y: T.H * 0.8, z: P(1, T.H * 0.8)[2], variacao: 0.03 }))

    // luz de aviso: uma por torre, piscando com fase própria
    const fase = ti * 0.27 + rand() * 0.2
    vivos.push({
      emissivo: caixa(0.55, 0.4, 0.55, 0xff2a2a, { variacao: 0 }),
      pivo: { x: T.x, y: T.H + 10.5, z: T.z },
      update: (p, t, dt, ctx) => { p.visible = ctx.escuridao > 0.25 && ((t + fase) % 1) < 0.5 },
    })
  })

  // casinhas de equipamento e uma cerca baixa
  for (const [x, z, w, d] of [[-14, -12, 6, 4], [-6, -10, 4, 3], [12, -13, 5, 4]]) {
    f.push(caixa(w, 3, d, 0xd6d0c2, { x, z, y: 1.5 }))
    f.push(telhado(w + 0.6, 1.2, d + 0.6, 0x8a6a58, { x, z, y: 3 }))
  }

  return fim(f, [], { vivos })
}

// ---------------------------------------------------------------- 7. Orla do Guaíba

/**
 * Trecho de 40 m da orla nova (Orla Moacyr Scliar), pra repetir a cada 40 m:
 * deque de concreto com faixa de madeira, guarda-corpo escuro do lado da água
 * (x = −10), dois postes modernos e um banco. A pista fica em x > 0.
 */
export function orla(rand) {
  const f = [], e = []
  f.push(caixa(10, 0.3, 40, 0xbdb7aa, { x: -5, y: 0.15, variacao: 0.03 }))
  f.push(caixa(3, 0.04, 40, 0xa07a50, { x: -8, y: 0.32, variacao: 0.05 }))

  // guarda-corpo do lado da água
  f.push(caixa(0.1, 0.1, 40, 0x2e3033, { x: -9.9, y: 1.05, variacao: 0 }))
  f.push(caixa(0.06, 0.06, 40, 0x2e3033, { x: -9.9, y: 0.55, variacao: 0 }))
  for (const z of [-20, -12, -4, 4, 12]) f.push(caixa(0.12, 1.0, 0.12, 0x2e3033, { x: -9.9, y: 0.8, z, variacao: 0 }))

  // postes altos e finos, com a cabeça virada pra água
  for (const z of [-10, 10]) {
    f.push(caixa(0.2, 8, 0.2, 0x4a4e52, { x: -3, y: 4.15, z, variacao: 0.02 }))
    f.push(ripa([-3, 8.1, z], [-4.5, 7.7, z], 0.12, 0.12, 0x4a4e52, 0.02))
    e.push(caixa(1.2, 0.2, 0.45, 0xfff0c8, { x: -4.7, y: 7.65, z, variacao: 0 }))
  }

  // banco de frente pra água
  const zb = 3
  f.push(caixa(0.5, 0.08, 1.8, 0xa07a50, { x: -7, y: 0.75, z: zb, variacao: 0.04 }))
  f.push(caixa(0.08, 0.5, 1.8, 0xa07a50, { x: -6.78, y: 1.05, z: zb, variacao: 0.04 }))
  for (const dz of [-0.8, 0.8]) f.push(caixa(0.4, 0.45, 0.1, 0x4a4e52, { x: -7, y: 0.52, z: zb + dz, variacao: 0 }))

  return fim(f, e)
}
