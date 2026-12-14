import * as THREE from 'three'
import { montaCarro, texturaTexto, caixa, cilindro, tr, junta, pinta } from './carFactory.js'

/**
 * Fiat Uno Mille.
 *
 * 3,69 × 1,53 × 1,43 m, entre-eixos 2,36. Feito pra bater com a arte de
 * referência (assets/concept), que mostra o carro quase sempre por trás.
 * O que faz um Uno parecer um Uno ali, em ordem:
 *   1. caixa de baixo reta, lateral em pé, e uma estufa que afunila bem até o
 *      teto — o teto é quase 30% mais estreito que a cintura
 *   2. vigia grande, trapézio de cantos quebrados, borracha preta em volta, e
 *      o limpador saindo do meio de baixo pra direita
 *   3. lanternas EM PÉ nos cantos, âmbar em cima e vermelha embaixo, sentadas
 *      em cima do para-choque e dobrando a quina
 *   4. entre elas, um painel um tom mais escuro com a plaquinha FIAT preta e o
 *      "Uno" em itálico claro
 *   5. para-choque preto alto e gordo, virando nos cantos, placa embutida e o
 *      escapamento aparecendo embaixo, do lado esquerdo
 *
 * Como é feito: a lataria inteira é UM loft — anéis de 12 pontos (lado direito,
 * espelhado) em estações ao longo de z. O próprio anel já tem as faixas da
 * estufa (borracha, vidro, calha, teto), e cada quadrinho é classificado pela
 * faixa e pelo z: vidro vira buraco de verdade (vai pro material de vidro),
 * coluna vira lata, calha vira borracha. Assim janela, coluna e para-brisa
 * nunca descolam da carroceria, e dá pra ver a família por qualquer vidro.
 */

const COMP = 3.69
const LARG = 1.53
const NARIZ_Z = -1.845
const TAMPA_Z = 1.845
const EIXO_F = -1.18
const EIXO_T = 1.18
const RAIO = 0.272
const BITOLA = 0.665          // x do meio da roda
const LADO = 0.765            // meia-largura da lataria
const VINCO = 0.70            // vinco que corre pela lateral
const CAPO_Z = -0.86          // pé do para-brisa
const TETO_Z = -0.17          // alto do para-brisa
const TETO = 1.408            // quina do teto; o meio fica 2 cm acima
const ARCO = { y: 0.28, r: 0.33 }                // vão de roda
const INCL = Math.tan((17 * Math.PI) / 180)      // tampa traseira deitando pra frente

// janelas laterais, em z. A de trás tem a beirada traseira inclinada.
const JANELA = { ini: -0.76, colunaB: [0.56, 0.64], colunaC: 1.32, colunaCTopo: 1.20 }

// vigia: contorno de FORA da borracha, no plano inclinado da tampa
const VIGIA = { y0: 0.985, y1: 1.372, hx0: 0.60, hx1: 0.47, r: 0.05, borda: 0.025 }

// Perfis ao longo de z, interpolados em linha reta entre os pontos.
const T_LADO = [[NARIZ_Z, 0.70], [-1.815, 0.738], [-1.75, 0.758], [-1.64, LADO],
  [1.62, LADO], [1.80, 0.755], [TAMPA_Z, 0.73]]
const T_BASE = [[NARIZ_Z, 0.33], [-1.815, 0.29], [-1.75, 0.265], [-1.64, 0.245],
  [1.62, 0.245], [1.80, 0.29], [TAMPA_Z, 0.325]]
const T_CINTURA = [[NARIZ_Z, 0.755], [-1.75, 0.79], [-1.64, 0.805], [CAPO_Z, 0.93], [1.70, 0.958]]
const T_CAPO = [[NARIZ_Z, 0.78], [-1.75, 0.815], [-1.64, 0.835], [CAPO_Z, 0.95]]
const T_TETO = [[TETO_Z, 0.575], [1.62, 0.555], [1.80, 0.545], [TAMPA_Z, 0.52]]

const C = {
  baixo: 0x1d1922,      // assoalho por fora
  borracha: 0x1c1820,   // borrachas e calha
  escuro: 0x231e29,     // coluna B, triângulo do retrovisor
  dentro: 0x2b2533,     // forro e colunas vistos de dentro
  plastico: 0x2e2833,   // para-choques
  banco: 0x3a3143,
}

// A primeira é a de fábrica: o Uno da família é vermelho, como na arte.
export const CORES_UNO = [
  { nome: 'Vermelho Alpine', cor: 0xd2322c },
  { nome: 'Branco Banchisa', cor: 0xe9e6de },
  { nome: 'Prata Sider', cor: 0xb6b8bb },
  { nome: 'Azul Caribe', cor: 0x2f5fa8 },
  { nome: 'Verde Ouro', cor: 0x2e7d55 },
  { nome: 'Bege Saara', cor: 0xd8c79a },
]

// ================================================================ utilidades

function interp(t, z) {
  if (z <= t[0][0]) return t[0][1]
  for (let i = 1; i < t.length; i++) {
    if (z <= t[i][0]) {
      const [z0, v0] = t[i - 1], [z1, v1] = t[i]
      return v0 + ((v1 - v0) * (z - z0)) / (z1 - z0)
    }
  }
  return t[t.length - 1][1]
}

const escurece = (cor, k) => new THREE.Color(cor).multiplyScalar(k).getHex()

const _c = new THREE.Color()
const _a = new THREE.Vector3()
const _b = new THREE.Vector3()

/** Junta triângulos soltos com cor por face, sem passar por BoxGeometry. */
class Malha {
  constructor() { this.pos = []; this.cor = [] }

  tri(a, b, c, cor = 0xffffff, d = 1) {
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    _c.set(cor)
    for (let k = 0; k < 3; k++) this.cor.push(_c.r * d, _c.g * d, _c.b * d)
  }

  /** Triângulo com a frente virada pra `dir`. */
  triPara(a, b, c, dir, cor, d = 1) {
    _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    _b.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])
    _a.cross(_b)
    if (_a.x * dir[0] + _a.y * dir[1] + _a.z * dir[2] < 0) this.tri(a, c, b, cor, d)
    else this.tri(a, b, c, cor, d)
  }

  /** Quadrilátero com a frente virada pro lado oposto de `ref` (um ponto de dentro). */
  quadLonge(a, b, c, d, ref, cor, variacao = 0) {
    const k = variacao ? 1 + (Math.random() - 0.5) * variacao : 1
    const dir = [a[0] - ref[0], a[1] - ref[1], a[2] - ref[2]]
    this.triPara(a, b, c, dir, cor, k)
    this.triPara(a, c, d, dir, cor, k)
  }

  geometria() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3))
    g.computeVertexNormals()
    return g
  }
}

/** Polígono plano (com furos), triangulado em 2D e levado pro 3D por `para3d`. */
function poligono(malha, contorno, furos, para3d, dir, cor, dentro = null) {
  const v2 = (p) => new THREE.Vector2(p[0], p[1])
  const faces = THREE.ShapeUtils.triangulateShape(contorno.map(v2), furos.map((f) => f.map(v2)))
  const todos = [...contorno, ...furos.flat()]
  const inv = [-dir[0], -dir[1], -dir[2]]
  for (const [i, j, k] of faces) {
    const a = para3d(todos[i]), b = para3d(todos[j]), c = para3d(todos[k])
    malha.triPara(a, b, c, dir, cor)
    if (dentro !== null) malha.triPara(a, b, c, inv, dentro)
  }
}

/** Caixa comprida ligando dois pontos — braço de limpador, haste, friso torto. */
function barra(p0, p1, larg, alt, cor) {
  const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1)
  const d = b.clone().sub(a)
  const g = pinta(new THREE.BoxGeometry(larg, alt, d.length()), cor, 0)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize())
  return g.applyMatrix4(new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)))
}

/**
 * Caixa deitada sobre um segmento do contorno visto de cima (x, z) — pra
 * lanterna e pisca que dobram a quina do carro.
 */
function naQuina(p0, p1, y, alt, prof, cor, afasta = 0) {
  const dx = p1[0] - p0[0], dz = p1[1] - p0[1]
  const L = Math.hypot(dx, dz)
  let nx = -dz / L, nz = dx / L
  const mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2
  if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz }
  return caixa(L, alt, prof, cor, {
    x: mx + nx * afasta, y, z: mz + nz * afasta, ry: Math.atan2(-dz, dx), variacao: 0,
  })
}

// ================================================================ carroceria

function arco(z) {
  for (const e of [EIXO_F, EIXO_T]) {
    const d = z - e
    if (Math.abs(d) <= ARCO.r) return ARCO.y + Math.sqrt(ARCO.r * ARCO.r - d * d)
  }
  return 0
}

/** Pontos 6..11 deitados na linha do capô: estufa de altura zero. */
function estufaNoCapo(xb, ys, yc) {
  const pts = [0.012, 0.025, 0.04, 0.05, 0.075].map((d) => [xb - d, ys + ((yc - ys) * d) / xb])
  pts.push([0, yc])
  return pts
}

/**
 * Pontos 6..11 da estufa: pé do vidro, alto do vidro, calha (dois pontos),
 * quina do teto e meio do teto. Do pé do vidro até a calha é um plano só —
 * as faixas existem pra poder pintar cada uma de um jeito.
 */
function estufaCheia(z, xb, ys, baixa = 0) {
  const xt = interp(T_TETO, z)
  const yt = TETO - baixa
  const p6 = [xb - 0.012, ys + 0.03]
  const p8 = [xt, yt - 0.03]
  const y7 = yt - 0.065
  const p7 = [p6[0] + ((p8[0] - p6[0]) * (y7 - p6[1])) / (p8[1] - p6[1]), y7]
  return [p6, p7, p8, [xt - 0.004, yt - 0.012], [xt - 0.045, yt], [0, yt + 0.02]]
}

/**
 * Anel do lado direito em z, 12 pontos de baixo pra cima:
 *   0 meio do assoalho · 1 quina de baixo · 2 saia · 3 vinco · 4 ombro
 *   5 cintura · 6 pé do vidro · 7 alto do vidro · 8-9 calha
 *   10 quina do teto · 11 meio do teto
 * `tras` deita a parte de cima pra frente, no plano da tampa traseira.
 */
function anelEm(z, { tras = false, baixa = 0 } = {}) {
  const hw = interp(T_LADO, z)
  const yb = Math.max(interp(T_BASE, z), arco(z))
  const ys = interp(T_CINTURA, z)
  const xb = hw - 0.03
  const baixo = [
    [0, yb], [hw - 0.07, yb], [hw, yb + Math.min(0.06, (VINCO - yb) * 0.45)],
    [hw + 0.004, VINCO], [hw, ys - 0.035], [xb, ys],
  ]
  let cima
  if (z <= CAPO_Z) {
    cima = estufaNoCapo(xb, ys, interp(T_CAPO, z))
  } else if (z < TETO_Z) {
    // para-brisa: mistura o anel achatado do capô com o anel cheio do teto
    const t = (z - CAPO_Z) / (TETO_Z - CAPO_Z)
    const a = estufaNoCapo(xb, ys, interp(T_CAPO, CAPO_Z))
    const b = estufaCheia(TETO_Z, xb, ys)
    cima = a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t])
  } else {
    cima = estufaCheia(z, xb, ys, baixa)
  }
  const pts = [...baixo, ...cima].map(([x, y]) => [x, y, tras ? z - Math.max(0, y - ys) * INCL : z])
  return { z, ys, pts }
}

function zsDoArco(e) {
  const zs = [e - ARCO.r - 0.004, e + ARCO.r + 0.004]
  for (let i = 0; i <= 6; i++) zs.push(e - ARCO.r * Math.cos((i * Math.PI) / 6))
  return zs
}

function estacoes() {
  const zs = [
    NARIZ_Z, -1.815, -1.75, -1.64, ...zsDoArco(EIXO_F), ...zsDoArco(EIXO_T),
    CAPO_Z - 0.03, CAPO_Z, JANELA.ini, TETO_Z, 0.25, ...JANELA.colunaB, JANELA.colunaC, 1.62,
  ].sort((a, b) => a - b).filter((z, i, a) => i === 0 || z - a[i - 1] > 1e-3)
  const lista = zs.map((z) => anelEm(z))
  // beirada de trás da janela traseira inclinada, acompanhando a coluna C
  lista.find((e) => e.z === JANELA.colunaC).pts[7][2] = JANELA.colunaCTopo
  // as duas últimas são paralelas à tampa: a de fora baixa um pouco o teto,
  // e a diferença entre elas faz o chanfro das quinas de trás
  lista.push(anelEm(1.80, { tras: true }), anelEm(TAMPA_Z, { tras: true, baixa: 0.012 }))
  return lista
}

const VIDRO = -1

/** O que é cada quadrinho do loft: faixa `s` do anel, entre duas estações em torno de `zm`. */
function faixaDe(s, zm, cor) {
  const estufa = zm > CAPO_Z
  const colunaB = zm > JANELA.colunaB[0] && zm < JANELA.colunaB[1]
  switch (s) {
    case 0: return C.baixo
    case 5: return estufa && zm < JANELA.colunaC ? C.borracha : cor
    case 6:
      if (!estufa) return cor
      if (zm < JANELA.ini || colunaB) return C.escuro
      return zm < JANELA.colunaC ? VIDRO : cor
    case 8: return estufa ? C.borracha : cor
    case 10:
      if (zm > CAPO_Z - 0.03 && zm < CAPO_Z) return C.borracha // grade do cowl
      return estufa && zm < TETO_Z ? VIDRO : cor
    default: return cor
  }
}

const esp = (p, sx) => [p[0] * sx, p[1], p[2]]
const xy = (p) => [p[0], p[1]]
const xyEsp = (p) => [-p[0], p[1]]

function carroceria(cor, lata, vidro) {
  const lista = estacoes()

  // ---- costura das estações ----
  for (const sx of [1, -1]) {
    for (let k = 0; k < lista.length - 1; k++) {
      const A = lista[k].pts, B = lista[k + 1].pts
      const zm = (lista[k].z + lista[k + 1].z) / 2
      for (let s = 0; s < A.length - 1; s++) {
        const a0 = esp(A[s], sx), a1 = esp(A[s + 1], sx)
        const b0 = esp(B[s], sx), b1 = esp(B[s + 1], sx)
        // anel sobe pela direita e as estações andam pra trás: assim a frente
        // do triângulo fica pra fora. O espelho inverte.
        const tris = sx > 0 ? [[a0, a1, b1], [a0, b1, b0]] : [[a0, b1, a1], [a0, b0, b1]]
        const tipo = faixaDe(s, zm, cor)
        if (tipo === VIDRO) {
          for (const t of tris) vidro.tri(...t)
          continue
        }
        const d = 1 + (Math.random() - 0.5) * 0.025
        for (const t of tris) lata.tri(...t, tipo, d)
        // por dentro da estufa: forro e colunas, senão some quem olha pelo vidro
        if (zm > CAPO_Z && s >= 6) for (const [p, q, r] of tris) lata.tri(p, r, q, C.dentro)
      }
    }
  }

  // ---- frente ----
  const F = lista[0].pts
  poligono(lata, [...F.map(xy), ...F.slice(1, 11).reverse().map(xyEsp)], [],
    ([x, y]) => [x, y, NARIZ_Z], [0, 0, -1], cor)

  // ---- traseira: parte de baixo em pé, parte de cima deitada com o vigia ----
  const T = lista[lista.length - 1]
  const R = T.pts
  poligono(lata, [...R.slice(0, 6).map(xy), ...R.slice(1, 6).reverse().map(xyEsp)], [],
    ([x, y]) => [x, y, TAMPA_Z], [0, 0, 1], cor)

  const noPlano = (afasta = 0) => ([x, y]) => [
    x, y + afasta * N_TAMPA[1], TAMPA_Z - (y - T.ys) * INCL + afasta * N_TAMPA[2],
  ]
  const fora = contornoVigia(0)
  const dentroV = contornoVigia(VIGIA.borda)
  poligono(lata, [...R.slice(5).map(xy), ...R.slice(5, 11).reverse().map(xyEsp)], [fora],
    noPlano(), N_TAMPA, cor, C.dentro)

  // borracha: anel entre os dois contornos, ponto a ponto
  const p3 = noPlano(0.001)
  for (let i = 0; i < fora.length; i++) {
    const j = (i + 1) % fora.length
    lata.quadLonge(p3(fora[i]), p3(fora[j]), p3(dentroV[j]), p3(dentroV[i]),
      [0, 1.15, 0], C.borracha)
  }
  poligono(vidro, dentroV, [], noPlano(-0.004), N_TAMPA, 0xffffff)

  return { ysTampa: T.ys, noPlano, dentroV }
}

const N_TAMPA = (() => {
  const L = Math.hypot(INCL, 1)
  return [0, INCL / L, 1 / L]
})()

/**
 * Contorno do vigia: trapézio mais estreito em cima, cantos quebrados.
 * `enc` encolhe (pro vidro dentro da borracha). Sempre 14 pontos na mesma
 * ordem, pra costurar um no outro.
 */
function contornoVigia(enc) {
  const y0 = VIGIA.y0 + enc, y1 = VIGIA.y1 - enc
  const hx0 = VIGIA.hx0 - enc, hx1 = VIGIA.hx1 - enc
  const r = Math.max(0.012, VIGIA.r - enc * 0.6)
  const lado = (y) => hx0 + ((hx1 - hx0) * (y - y0)) / (y1 - y0)
  const canto = (t1, t2, c) => {
    const mx = (t1[0] + t2[0]) / 2, my = (t1[1] + t2[1]) / 2
    return [mx + (c[0] - mx) * 0.4, my + (c[1] - my) * 0.4]
  }
  const b1 = [hx0 - r, y0], b2 = [lado(y0 + r), y0 + r]
  const c1 = [lado(y1 - r), y1 - r], c2 = [hx1 - r, y1]
  const dir = [b1, canto(b1, b2, [hx0, y0]), b2, c1, canto(c1, c2, [hx1, y1]), c2]
  return [[0, y0], ...dir, [0, y1], ...dir.slice().reverse().map(xyEsp)]
}

// ================================================================ peças

/**
 * Para-choque: um perfil (o, y) puxado ao longo de um caminho visto de cima.
 * `o` negativo entra pro carro; o caminho é a face de fora.
 */
function parachoque(malha, caminho, perfil, cor) {
  const n = caminho.length
  const cz = caminho[0][1] > 0 ? 1.2 : -1.2
  const normais = caminho.map((p, i) => {
    const a = caminho[Math.max(0, i - 1)], b = caminho[Math.min(n - 1, i + 1)]
    let nx = b[1] - a[1], nz = -(b[0] - a[0])
    const L = Math.hypot(nx, nz)
    nx /= L; nz /= L
    if (nx * p[0] + nz * (p[1] - cz) < 0) { nx = -nx; nz = -nz }
    return [nx, nz]
  })
  const P = (i, j) => [
    caminho[i][0] + normais[i][0] * perfil[j][0], perfil[j][1],
    caminho[i][1] + normais[i][1] * perfil[j][0],
  ]
  const yMeio = perfil.reduce((s, p) => s + p[1], 0) / perfil.length
  const dentroDe = (i) => [
    caminho[i][0] - normais[i][0] * 0.25, yMeio, caminho[i][1] - normais[i][1] * 0.25,
  ]
  for (let i = 0; i < n - 1; i++) {
    const ref = dentroDe(i).map((v, k) => (v + dentroDe(i + 1)[k]) / 2)
    for (let j = 0; j < perfil.length - 1; j++) {
      malha.quadLonge(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), ref, cor, 0.03)
    }
  }
  // pontas: fecham o perfil virado pro sentido do caminho
  for (const [i, viz] of [[0, 1], [n - 1, n - 2]]) {
    const dir = [caminho[i][0] - caminho[viz][0], 0, caminho[i][1] - caminho[viz][1]]
    for (let j = 1; j < perfil.length - 1; j++) malha.triPara(P(i, 0), P(i, j), P(i, j + 1), dir, cor)
  }
}

/** Textura de reflexo: uma faixa clara atravessando o vidro. */
function texturaReflexo() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 128
  const g = c.getContext('2d')
  g.save()
  g.translate(128, 64); g.rotate(-0.42); g.translate(-128, -64)
  g.fillStyle = 'rgba(255,240,250,0.10)'
  g.fillRect(60, -80, 46, 300)
  g.fillStyle = 'rgba(255,240,250,0.06)'
  g.fillRect(118, -80, 14, 300)
  g.restore()
  return new THREE.CanvasTexture(c)
}

/** A plaquinha FIAT (preta, letra branca) e o "Uno" em itálico, numa tira só. */
function texturaEmblemas(corCarro) {
  const claro = new THREE.Color(corCarro).getHSL({}, THREE.SRGBColorSpace).l > 0.6
  const W = 1024, H = 128
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  const bx = W * 0.11, bw = 168, bh = 60
  c.fillStyle = '#1b1822'
  c.beginPath(); c.roundRect(bx - bw / 2, H / 2 - bh / 2, bw, bh, 7); c.fill()
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2; c.stroke()
  c.fillStyle = '#f3efe9'
  c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = '900 40px "Arial Black", Arial, sans-serif'
  c.letterSpacing = '3px'
  c.fillText('FIAT', bx + 2, H / 2 + 2)
  c.letterSpacing = '0px'
  c.fillStyle = claro ? '#4b4652' : '#ddd6e2'
  c.font = 'italic bold 64px "Trebuchet MS", Arial, sans-serif'
  c.fillText('Uno', W * 0.885, H / 2 + 1)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** A família, que dá pra ver pelo vigia e pelas janelas. */
function familia() {
  const g = []
  // quase sempre vistas por trás, então a nuca é cabelo, não pele
  const cabeca = (x, y, z, r, pele, cabelo) => {
    g.push(caixa(r * 2, r * 1.9, r * 1.75, pele, { x, y, z, variacao: 0.03 }))
    g.push(caixa(r * 2.1, r * 0.8, r * 1.85, cabelo, { x, y: y + r * 0.75, z, variacao: 0.04 }))
    g.push(caixa(r * 2.1, r * 1.5, r * 0.3, cabelo, { x, y: y + r * 0.25, z: z + r * 0.85, variacao: 0.04 }))
    g.push(caixa(r * 3.0, r * 1.3, r * 1.5, 0x1f1c2c, { x, y: y - r * 1.8, z, variacao: 0.05 }))
  }
  cabeca(-0.32, 1.145, 0.13, 0.102, 0x9c7355, 0x221a1f)  // pai
  cabeca(0.32, 1.135, 0.13, 0.097, 0xa87f5f, 0x3a2016)   // mãe
  cabeca(-0.31, 1.085, 0.92, 0.086, 0xa37a59, 0x281d16)  // o guri
  cabeca(0.31, 1.065, 0.92, 0.080, 0xad8464, 0x452b14)   // a guria
  return g
}

// ================================================================ montagem

export function criaUno({ cor = CORES_UNO[0].cor, placa = 'IPD 7721', comFamilia = true } = {}) {
  const lata = []
  const luzes = []
  const decalques = []
  const casca = new Malha()
  const vidro = new Malha()

  const { noPlano, dentroV } = carroceria(cor, casca, vidro)

  // ================================================== para-choques
  const atras = [[0.772, 1.535], [0.79, 1.70], [0.778, 1.82], [0.735, 1.885], [0.66, 1.905]]
  const frente = [[0.77, -1.54], [0.785, -1.70], [0.765, -1.82], [0.715, -1.88], [0.62, -1.90]]
  const fecha = (meia) => [...meia.map(([x, z]) => [-x, z]), ...meia.slice().reverse()]
  // atrás: a face quase toda em pé, que é o que se vê da câmera, e só o pé
  // recolhendo um pouco. Metade da altura do da frente — o gordo pesava demais.
  parachoque(casca, fecha(atras),
    [[-0.06, 0.556], [-0.012, 0.556], [0, 0.54], [0, 0.44], [-0.012, 0.412], [-0.03, 0.398],
      [-0.07, 0.394]], C.plastico)
  parachoque(casca, fecha(frente),
    [[-0.06, 0.55], [-0.012, 0.55], [0, 0.535], [0, 0.335], [-0.03, 0.272], [-0.07, 0.262]], C.plastico)
  // por baixo, tudo escuro: aparece entre as rodas e pelos vãos
  lata.push(caixa(1.10, 0.48, 3.05, 0x1a1620, { y: 0.40, variacao: 0 }))

  // ================================================== traseira
  // painel entre as lanternas, um tom abaixo da lataria, e o vinco em cima
  lata.push(caixa(1.17, 0.232, 0.004, escurece(cor, 0.80), { y: 0.673, z: TAMPA_Z + 0.002, variacao: 0 }))
  lata.push(caixa(1.46, 0.009, 0.006, escurece(cor, 0.5), { y: 0.792, z: TAMPA_Z + 0.003, variacao: 0 }))

  // lanternas em pé: âmbar em cima, vermelha embaixo, dobrando a quina
  for (const sx of [-1, 1]) {
    const x = sx * 0.6575
    lata.push(caixa(0.152, 0.242, 0.02, 0x1a1620, { x, y: 0.673, z: TAMPA_Z + 0.004, variacao: 0 }))
    luzes.push(caixa(0.132, 0.108, 0.02, 0xff9418, { x: x + sx * 0.004, y: 0.731, z: TAMPA_Z + 0.008, variacao: 0 }))
    luzes.push(caixa(0.132, 0.114, 0.02, 0xe3161f, { x: x + sx * 0.004, y: 0.615, z: TAMPA_Z + 0.008, variacao: 0 }))
    const q0 = [sx * 0.73, TAMPA_Z], q1 = [sx * 0.755, 1.80]
    lata.push(naQuina(q0, q1, 0.673, 0.242, 0.016, 0x1a1620, 0.002))
    luzes.push(naQuina(q0, q1, 0.731, 0.108, 0.016, 0xf08612, 0.006))
    luzes.push(naQuina(q0, q1, 0.615, 0.114, 0.016, 0xc8121b, 0.006))
  }

  // emblemas: o "Uno" é escuro em carro claro e claro em carro escuro, como na arte
  decalques.push(new THREE.Mesh(
    tr(new THREE.PlaneGeometry(1.10, 0.1375), { y: 0.705, z: TAMPA_Z + 0.006 }),
    new THREE.MeshBasicMaterial({ map: texturaEmblemas(cor), transparent: true, depthWrite: false }),
  ))

  // placa embutida no para-choque
  const texPlaca = texturaTexto(
    [{ txt: placa, x: 0.5, y: 0.56, tam: 40, cor: '#5a5560', espaco: 2 }],
    { w: 256, h: 84, bg: '#c9c5c6' },
  )
  const matPlaca = new THREE.MeshBasicMaterial({ map: texPlaca })
  lata.push(caixa(0.44, 0.142, 0.012, 0x17141c, { y: 0.469, z: 1.905, variacao: 0 }))
  decalques.push(new THREE.Mesh(tr(new THREE.PlaneGeometry(0.40, 0.13), { y: 0.469, z: 1.913 }), matPlaca))

  // escapamento: ponteira do lado esquerdo, aparecendo embaixo do para-choque
  lata.push(cilindro(0.036, 0.036, 0.10, 10, 0x8b8592, { x: -0.47, y: 0.285, z: 1.86, rx: Math.PI / 2, variacao: 0 }))
  lata.push(cilindro(0.024, 0.024, 0.104, 8, 0x16131a, { x: -0.47, y: 0.285, z: 1.86, rx: Math.PI / 2, variacao: 0 }))

  // limpador do vigia: pivô no meio de baixo, braço subindo pra direita
  {
    const pPivo = noPlano(0.016)([-0.01, 0.958])
    const pBraco = noPlano(0.022)([0.17, 1.045])
    lata.push(cilindro(0.026, 0.026, 0.03, 8, 0x1f1b25,
      { x: pPivo[0], y: pPivo[1], z: pPivo[2], rx: Math.PI / 2 - Math.atan(INCL), variacao: 0 }))
    lata.push(barra(pPivo, pBraco, 0.022, 0.016, 0x1f1b25))
    lata.push(barra(noPlano(0.026)([0.12, 1.043]), noPlano(0.026)([0.47, 1.062]), 0.014, 0.022, 0x1f1b25))
  }

  // reflexo no vigia
  {
    const ref = texturaReflexo()
    const pos = [], uvs = []
    const { y0, y1, hx0 } = VIGIA
    const leva = noPlano(0.002)
    const v2 = dentroV.map((p) => new THREE.Vector2(p[0], p[1]))
    for (const f of THREE.ShapeUtils.triangulateShape(v2, [])) {
      for (const i of f) {
        pos.push(...leva(dentroV[i]))
        uvs.push(dentroV[i][0] / (hx0 * 2) + 0.5, (dentroV[i][1] - y0) / (y1 - y0))
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: ref, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }))
    m.renderOrder = 2
    decalques.push(m)
  }

  // ================================================== frente
  for (const sx of [-1, 1]) {
    // farol largo e retangular, pisca dobrando a quina
    lata.push(caixa(0.31, 0.165, 0.02, 0x1a1620, { x: sx * 0.515, y: 0.672, z: NARIZ_Z - 0.004, variacao: 0 }))
    luzes.push(caixa(0.288, 0.142, 0.02, 0xfff0cc, { x: sx * 0.515, y: 0.672, z: NARIZ_Z - 0.008, variacao: 0 }))
    luzes.push(caixa(0.10, 0.06, 0.02, 0xd8d2c6, { x: sx * 0.44, y: 0.672, z: NARIZ_Z - 0.012, variacao: 0 }))
    luzes.push(naQuina([sx * 0.70, NARIZ_Z], [sx * 0.738, -1.815], 0.672, 0.14, 0.014, 0xffa52e, 0.004))
  }
  // grade: faixa preta entre os faróis com duas lâminas
  lata.push(caixa(0.70, 0.12, 0.02, 0x1b1822, { y: 0.675, z: NARIZ_Z - 0.004, variacao: 0 }))
  for (const y of [0.655, 0.695]) {
    lata.push(caixa(0.66, 0.012, 0.02, 0x4a4450, { y, z: NARIZ_Z - 0.010, variacao: 0 }))
  }
  lata.push(caixa(0.45, 0.155, 0.012, 0x17141c, { y: 0.41, z: -1.905, variacao: 0 }))
  decalques.push(new THREE.Mesh(
    tr(new THREE.PlaneGeometry(0.40, 0.13), { y: 0.41, z: -1.913, ry: Math.PI }), matPlaca))
  // o limpador único do Uno, deitado no pé do para-brisa
  lata.push(barra([0.08, 0.982, -0.825], [-0.50, 0.990, -0.815], 0.016, 0.014, 0x1f1b25))

  // ================================================== laterais
  for (const sx of [-1, 1]) {
    const x = sx * (LADO + 0.004)
    // portas: corte da frente e de trás, maçaneta e o friso preto
    lata.push(caixa(0.014, 0.66, 0.010, escurece(cor, 0.45), { x, y: 0.60, z: -0.80, variacao: 0 }))
    lata.push(caixa(0.014, 0.66, 0.010, escurece(cor, 0.45), { x, y: 0.60, z: 0.60, variacao: 0 }))
    lata.push(caixa(0.018, 0.03, 0.12, 0x1f1b25, { x, y: 0.858, z: 0.44, variacao: 0 }))
    lata.push(caixa(0.018, 0.045, 1.62, 0x24202a, { x: sx * (LADO + 0.006), y: 0.515, variacao: 0 }))
    // retrovisor: braço curto e a concha preta, que de trás aparece bem
    lata.push(barra([sx * 0.725, 0.95, -0.80], [sx * 0.81, 0.99, -0.75], 0.03, 0.035, C.escuro))
    lata.push(caixa(0.155, 0.10, 0.075, 0x27222d, { x: sx * 0.865, y: 1.01, z: -0.735, ry: -sx * 0.1, variacao: 0.04 }))
  }
  // tampinha do tanque, lado direito em cima da roda
  lata.push(cilindro(0.06, 0.06, 0.012, 10, escurece(cor, 0.7),
    { x: LADO + 0.004, y: 0.80, z: 1.38, rz: Math.PI / 2, variacao: 0 }))

  // ================================================== por dentro
  lata.push(caixa(1.42, 0.04, 2.58, 0x221d29, { y: 0.91, z: 0.52, variacao: 0 }))       // assoalho/tampão
  lata.push(caixa(1.30, 0.08, 0.22, 0x241f2c, { y: 0.96, z: -0.60 }))                   // painel
  lata.push(caixa(1.26, 0.17, 0.10, C.banco, { y: 1.015, z: 1.17 }))                     // encosto de trás
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.42, 0.22, 0.10, C.banco, { x: sx * 0.33, y: 1.04, z: 0.31 }))     // bancos da frente
  }
  if (comFamilia) luzes.push(...familia())

  lata.push(casca.geometria())

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros: [vidro.geometria()],
    decalques,
    comp: COMP,
    larg: LARG,
    vidroCor: 0x3a3356,
    vidroOpacidade: 0.62,
    rodas: {
      opts: { raio: RAIO, largura: 0.19, corAro: 0xb4afb8 },
      pos: {
        fe: [-BITOLA, EIXO_F], fd: [BITOLA, EIXO_F],
        te: [-BITOLA, EIXO_T], td: [BITOLA, EIXO_T],
      },
    },
  })
  carro.name = 'uno'
  carro.userData.modelo = 'Uno Mille'
  return carro
}
