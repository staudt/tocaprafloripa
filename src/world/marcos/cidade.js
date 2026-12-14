import * as THREE from 'three'
import { caixa, cilindro, cone, placa, cunha, pinta, tr } from '../geo.js'
import { ent, esc, mul, barra, pico, bola, fim } from '../kit.js'

/**
 * Marcos de Porto Alegre e de Viamão.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * chão em y = 0, fachada principal pra +Z, planta centrada em x = 0, z = 0.
 *
 * As cinco primeiras são FAMÍLIAS: a prefeitura as repete às centenas com
 * sementes diferentes, então todo o sorteio sai do `rand` e cada uma respeita
 * o teto de 350 triângulos (janelas acesas incluídas). Quando a conta aperta, o
 * que sobra de orçamento vira janela acesa; nada passa do teto.
 */

const PI = Math.PI
const ESCURO = 0x2d2a30                                   // vão de janela/porta
const LUZES = [0xffd27a, 0xffc060, 0xffe6a8, 0xffb45a]    // janela acesa

/** Triângulos de uma lista de geometrias (orçamento). */
const tris = (lista) => lista.reduce((s, g) => (
  s + (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0)), 0)

/**
 * Placa colada numa das quatro fachadas de uma caixa w × d.
 * lado 0 = +Z, 1 = −Z, 2 = +X, 3 = −X; `u` corre ao longo da fachada.
 */
function naFace(lado, w, d, u, y, tw, th, cor, recuo = 0.04) {
  switch (lado) {
    case 0: return placa(tw, th, cor, { x: u, y, z: d / 2 + recuo })
    case 1: return placa(tw, th, cor, { x: -u, y, z: -d / 2 - recuo, ry: PI })
    case 2: return placa(tw, th, cor, { x: w / 2 + recuo, y, z: -u, ry: PI / 2 })
    default: return placa(tw, th, cor, { x: -w / 2 - recuo, y, z: u, ry: -PI / 2 })
  }
}

/** Caixa que afunila pra cima (k = escala do topo): coroa inclinada de torre. */
function tronco(w, h, d, k, cor, opts) {
  const g = new THREE.BoxGeometry(w, h, d)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > 0) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) }
  }
  g.computeVertexNormals()
  return tr(pinta(g, cor, 0.06), opts)
}

/** Cubo sem o fundo (10 triângulos) e com o topo de outra cor: casinha de morro. */
function cubo5(w, h, d, cor, topo, opts) {
  let g = new THREE.BoxGeometry(w, h, d)
  const idx = Array.from(g.index.array)
  g.setIndex(idx.filter((_, i) => i < 18 || i >= 24))   // tira a face −Y
  g = g.toNonIndexed()
  pinta(g, cor, 0.1)
  const n = g.attributes.normal, c = g.attributes.color
  const ct = new THREE.Color(topo)
  for (let i = 0; i < n.count; i++) if (n.getY(i) > 0.5) c.setXYZ(i, ct.r, ct.g, ct.b)
  return tr(g, opts)
}

// ============================================================ casarioAcoriano

const FACHADAS = [0xe6c55a, 0x7fb3a6, 0xd98c6a, 0xa9c0d9, 0xe8e0cc]

// Sobrado açoriano de fita: 6–9 m de frente, 10 m de fundo, 7–8 m de altura.
// Telhado de capa-e-canal, cornija e faixa do piso brancas, porta e janelas
// emolduradas, sacada de ferro às vezes e platibanda com frontão em parte deles.
export function casarioAcoriano(rand) {
  const f = [], e = []
  const w = ent(rand, 6, 9), d = 10
  const zf = d / 2
  const cor = esc(rand, FACHADAS)
  const branco = 0xf1ecdf
  const hb = ent(rand, 5.5, 6.1)            // altura das paredes
  const hp = ent(rand, 1.4, 2.0)            // subida do telhado
  const telha = mul(0xb5573a, ent(rand, 0.9, 1.1))
  const platibanda = rand() < 0.4

  f.push(caixa(w, hb, d, cor, { y: hb / 2 }))
  f.push(caixa(w + 0.14, 0.7, 0.34, mul(cor, 0.6), { y: 0.35, z: zf + 0.07 }))               // rodapé
  f.push(caixa(w + 0.16, 0.28, 0.22, branco, { y: 3.25, z: zf + 0.05, variacao: 0.03 }))   // faixa do piso
  f.push(caixa(w + 0.5, 0.4, 0.8, branco, { y: hb + 0.05, z: zf + 0.1, variacao: 0.03 }))  // cornija
  for (const sx of [-1, 1]) {
    f.push(caixa(0.35, hb, 0.18, branco, { x: sx * (w / 2 - 0.175), y: hb / 2, z: zf + 0.05, variacao: 0.03 }))
  }

  if (platibanda) {
    f.push(caixa(w + 0.1, 0.9, 0.3, cor, { y: hb + 0.65, z: zf - 0.15 }))
    f.push(cunha(Math.min(3, w * 0.4), 0.9, 0.3, branco, { y: hb + 1.1, z: zf - 0.15, variacao: 0.03 }))
    f.push(cunha(d - 0.2, hp, w - 0.1, telha, { y: hb + 0.15, z: -0.3, ry: PI / 2 }))
  } else {
    f.push(cunha(d + 1.4, hp, w + 0.7, telha, { y: hb + 0.15, ry: PI / 2 }))
  }
  if (rand() < 0.5) {
    f.push(caixa(0.7, 1.6, 0.7, mul(cor, 0.8), { x: ent(rand, -w / 3, w / 3), y: hb + hp * 0.6, z: -d / 4 }))
  }

  // porta e janelas (moldura branca + vão escuro, às vezes aceso)
  const cols = w > 7.4 ? 3 : 2
  const sp = w / cols
  const xc = (i) => (i - (cols - 1) / 2) * sp
  const janela = (x, y, jw, jh) => {
    f.push(caixa(jw + 0.3, jh + 0.3, 0.14, branco, { x, y, z: zf + 0.05, variacao: 0.03 }))
    if (rand() < 0.2) e.push(placa(jw, jh, esc(rand, LUZES), { x, y, z: zf + 0.13 }))
    else f.push(placa(jw, jh, ESCURO, { x, y, z: zf + 0.13 }))
  }
  const yAlto = (3.4 + hb - 0.4) / 2
  const porta = Math.floor(rand() * cols)
  for (let i = 0; i < cols; i++) {
    janela(xc(i), yAlto, 1.0, 1.7)
    if (i === porta) {
      f.push(caixa(1.5, 2.7, 0.14, branco, { x: xc(i), y: 1.35, z: zf + 0.05, variacao: 0.03 }))
      f.push(placa(1.2, 2.5, 0x4a2f22, { x: xc(i), y: 1.25, z: zf + 0.13 }))
    } else {
      janela(xc(i), 1.85, 1.0, 1.5)
    }
  }

  // sacadinha de ferro no andar de cima
  if (rand() < 0.5) {
    const x = xc(Math.floor(rand() * cols))
    const ferro = 0x2b2a2f
    f.push(caixa(1.9, 0.14, 1.0, ferro, { x, y: 3.2, z: zf + 0.5 }))
    f.push(caixa(1.9, 0.7, 0.06, ferro, { x, y: 3.62, z: zf + 0.97 }))
    for (const sx of [-1, 1]) f.push(caixa(0.06, 0.7, 0.95, ferro, { x: x + sx * 0.92, y: 3.62, z: zf + 0.5 }))
  }
  return fim(f, e)
}

// ============================================================= predioEcletico

const PEDRAS = [0xd9b779, 0xe3d3a8, 0xc2b497, 0xcf9f66]

// Prédio eclético/art déco dos anos 1900: 14–22 m de frente, 16 m de fundo,
// 4–6 andares. Lojas escuras embaixo, pilastras, cornija pesada, às vezes
// frontão ou torreão de esquina com cúpula.
export function predioEcletico(rand) {
  const f = [], e = []
  const w = ent(rand, 14, 22), d = 16
  const zf = d / 2
  const andares = 4 + Math.floor(rand() * 3)
  const hT = 4.4
  const hA = ent(rand, 3.4, 3.6)
  const hC = hT + (andares - 1) * hA               // topo da parede
  const cor = esc(rand, PEDRAS)
  const claro = mul(cor, 1.14)
  const ferro = 0x2b2a2f

  f.push(caixa(w, hC, d, cor, { y: hC / 2 }))
  f.push(caixa(w + 0.3, hT, 0.5, mul(cor, 0.72), { y: hT / 2, z: zf + 0.2 }))               // embasamento
  f.push(caixa(w + 0.5, 0.4, 0.9, claro, { y: hT + 0.05, z: zf + 0.15, variacao: 0.03 }))    // friso sobre as lojas

  const n = Math.max(3, Math.round(w / 4.4))
  const bw = w / n
  const xb = (i) => (i - (n - 1) / 2) * bw
  for (let i = 0; i <= n; i++) {                                                            // pilastras
    const x = i === 0 ? -w / 2 + 0.35 : i === n ? w / 2 - 0.35 : (i - n / 2) * bw
    f.push(caixa(0.7, hC - hT, 0.5, claro, { x, y: (hT + hC) / 2, z: zf + 0.22, variacao: 0.03 }))
  }

  const letreiros = [0xb5483a, 0x3f7f6a, 0x3a5f8a, 0xd0a23a]
  for (let i = 0; i < n; i++) {
    f.push(placa(bw * 0.72, 3.4, claro, { x: xb(i), y: 1.9, z: zf + 0.47 }))                 // moldura da loja
    f.push(placa(bw * 0.62, 3.0, ESCURO, { x: xb(i), y: 1.6, z: zf + 0.5 }))                 // vitrine
    f.push(placa(bw * 0.6, 0.6, esc(rand, letreiros), { x: xb(i), y: 3.55, z: zf + 0.5 }))   // letreiro
  }
  if (rand() < 0.5) {                                                                        // sacada corrida
    f.push(caixa(w - 1.4, 0.18, 1.0, claro, { y: hT + 0.35, z: zf + 0.5 }))
    f.push(caixa(w - 1.4, 0.75, 0.08, mul(cor, 0.62), { y: hT + 0.82, z: zf + 0.95 }))
  }

  // cornija pesada, friso e platibanda
  f.push(caixa(w + 0.8, 0.45, d + 0.8, claro, { y: hC - 0.2, variacao: 0.03 }))
  f.push(caixa(w + 1.6, 0.6, d + 1.6, claro, { y: hC + 0.3, variacao: 0.03 }))
  f.push(caixa(w + 0.6, 1.0, d + 0.6, cor, { y: hC + 1.1 }))
  const topo = hC + 1.6

  if (rand() < 0.5) {                                                                        // torreão de esquina
    const sx = rand() < 0.5 ? -1 : 1
    const x = sx * (w / 2 - 1.9), z = zf - 1.9
    const cupula = esc(rand, [0x5f8f86, 0x6b7b8c, 0x9a4a3a])
    f.push(cilindro(2.0, 2.2, 3.6, 8, cor, { x, y: topo + 1.8, z }))
    f.push(cilindro(2.5, 2.5, 0.4, 8, claro, { x, y: topo + 3.8, z }))
    f.push(bola(2.3, cupula, { x, y: topo + 4.4, z, sy: 1.2 }))
    f.push(pico([x, topo + 6.6, z], [x, topo + 8.4, z], 0.22, 4, 0x3a3a40))
    for (const [dx, dz, ry] of [[0, 2.0, 0], [2.0, 0, PI / 2]]) {                             // janelinhas do torreão
      f.push(placa(0.9, 1.7, ESCURO, { x: x + dx * 1.0, y: topo + 1.9, z: z + dz * 1.0, ry }))
    }
  } else {                                                                                   // frontão central
    f.push(cunha(Math.min(bw * 1.8, 8), 1.8, 0.7, claro, { y: topo, z: zf + 0.15, variacao: 0.03 }))
    f.push(placa(0.9, 0.9, ESCURO, { y: topo + 0.6, z: zf + 0.52, rz: PI / 4 }))
  }

  // janelas dos andares: primeiro os vãos; as molduras entram enquanto couberem no orçamento
  const molduras = []
  for (let a = 1; a < andares; a++) {
    const y = hT + (a - 0.5) * hA + 0.1
    for (let i = 0; i < n; i++) {
      molduras.push(placa(bw * 0.52, 2.4, claro, { x: xb(i), y, z: zf + 0.03 }))
      if (rand() < 0.18) e.push(placa(bw * 0.38, 1.9, esc(rand, LUZES), { x: xb(i), y, z: zf + 0.07 }))
      else f.push(placa(bw * 0.38, 1.9, ESCURO, { x: xb(i), y, z: zf + 0.07 }))
    }
  }
  for (const m of molduras) if (tris(f) + tris(e) + 2 <= 346) f.push(m)
  return fim(f, e)
}

// ============================================================== predioAnos70

const AZULEJOS70 = [0xcbb79a, 0x9fb8c8, 0x9a7b62, 0xa9c4a8]

// Lâmina residencial dos anos 70: 18–26 m de frente, 14 m de fundo, 10–16
// andares. Cada andar tem uma faixa corrida de sacada (frente e fundo) e uma
// fita de janelas; casa de máquinas e caixa d'água em cima.
export function predioAnos70(rand) {
  const f = [], e = []
  const w = ent(rand, 18, 26), d = 14
  const andares = 10 + Math.floor(rand() * 7)
  const hT = 4.5, hA = 3.0
  const h = hT + (andares - 1) * hA
  const cor = esc(rand, AZULEJOS70)
  const faixa = rand() < 0.6 ? 0xe9e3d6 : mul(cor, 0.72)
  const vidro = 0x34414a
  const zf = d / 2

  f.push(caixa(w, h, d, cor, { y: h / 2, variacao: 0.04 }))
  f.push(caixa(w + 0.2, hT, d + 0.2, mul(cor, 0.62), { y: hT / 2 }))                        // térreo em pedra
  f.push(placa(w * 0.45, 3.0, vidro, { y: 1.7, z: zf + 0.15 }))                              // portaria
  f.push(caixa(w * 0.45 + 1, 0.3, 2.6, faixa, { y: 3.6, z: zf + 1.3 }))                      // marquise

  for (const s of [1, -1]) {
    const ry = s > 0 ? 0 : PI
    for (let j = 1; j < andares; j++) {
      const y0 = hT + (j - 1) * hA
      f.push(placa(w, 1.0, faixa, { y: y0 + 0.5, z: s * (zf + 1.3), ry }))                   // guarda-corpo
      f.push(placa(w, 1.3, mul(faixa, 0.9), { y: y0 + 1.0, z: s * (zf + 0.65), rx: -PI / 2 })) // laje, por cima
      if (s > 0) f.push(placa(w, 1.3, mul(faixa, 0.7), { y: y0, z: s * (zf + 0.65), rx: PI / 2 })) // laje, por baixo
      f.push(placa(w - 0.8, 1.9, vidro, { y: y0 + 2.0, z: s * (zf + 0.04), ry }))            // fita de janelas
    }
    const nP = Math.max(2, Math.round(w / 6))                                               // pilares na cor do prédio, por cima das fitas
    for (let i = 0; i <= nP; i++) {
      const u = (i - nP / 2) * ((w - 0.8) / nP)
      f.push(placa(0.7, h - hT, cor, { x: u, y: hT + (h - hT) / 2, z: s * (zf + 0.06), ry }))
    }
    for (const sx of [-1, 1]) {                                                              // empenas laterais da sacada
      f.push(placa(1.3, h - hT + 1.0, mul(faixa, 0.8), {
        x: sx * w / 2, y: hT + (h - hT + 1.0) / 2, z: s * (zf + 0.65), ry: sx > 0 ? PI / 2 : -PI / 2,
      }))
    }
  }

  // caixa de escada, de outra cor, colada numa das empenas
  if (rand() < 0.6) {
    const sx = rand() < 0.5 ? -1 : 1
    f.push(caixa(3, h + 1.8, 5, mul(cor, 0.82), { x: sx * (w / 2 + 1.5), y: (h + 1.8) / 2, z: ent(rand, -2, 2) }))
  }

  // cobertura: platibanda, casa de máquinas, caixa d'água e às vezes um mastro
  f.push(caixa(w + 0.2, 0.9, d + 0.2, faixa, { y: h + 0.45, variacao: 0.03 }))
  const xm = ent(rand, -w * 0.3, -w * 0.05)
  f.push(caixa(ent(rand, w * 0.25, w * 0.4), 3.2, 6, mul(cor, 0.9), { x: xm, y: h + 0.9 + 1.6, z: ent(rand, -2, 2) }))
  f.push(caixa(3.2, 2.8, 3.2, 0x9c9a92, { x: ent(rand, w * 0.12, w * 0.32), y: h + 0.9 + 1.4, z: ent(rand, -2, 2) }))
  if (rand() < 0.5) f.push(barra([xm, h + 4.1, 0], [xm, h + 4.1 + ent(rand, 4, 8), 0], 0.08, 0.16, 5, 0x707a80))

  // janelas acesas: o que sobrar do orçamento
  let sobra = 345 - tris(f) - tris(e)
  const quantas = Math.min(14, Math.floor(sobra / 2), Math.floor(ent(rand, 5, 14)))
  for (let k = 0; k < quantas; k++) {
    const s = rand() < 0.5 ? 1 : -1
    const j = 1 + Math.floor(rand() * (andares - 1))
    e.push(placa(1.1, 1.3, esc(rand, LUZES), {
      x: ent(rand, -w / 2 + 1.5, w / 2 - 1.5), y: hT + (j - 1) * hA + 2.0, z: s * (zf + 0.07), ry: s > 0 ? 0 : PI,
    }))
  }
  return fim(f, e)
}

// ================================================================= torreVidro

const VIDROS = [0x3e5f6e, 0x486a79, 0x4f7180, 0x5b7d8f, 0x3f6368]

// Torre de vidro: 80–130 m, planta de 22–30 m, embasamento de pedra, cortina de
// vidro com montantes e faixas claras, coroa inclinada e às vezes recuo e
// antena. De noite, uma grade esparsa de janelas acesas e a luz de aviso.
export function torreVidro(rand) {
  const f = [], e = []
  const w = ent(rand, 22, 30), d = ent(rand, 22, 30)
  const H = ent(rand, 80, 130)
  const vidro = esc(rand, VIDROS)
  const faixa = mul(vidro, 1.7)
  const pod = ent(rand, 10, 14)
  const recuo = rand() < 0.5
  const hCorpo = recuo ? H * 0.8 : H
  const w2 = w * 0.78, d2 = d * 0.78

  // embasamento + portaria
  f.push(caixa(w + 3, pod, d + 3, 0x8d8b84, { y: pod / 2, variacao: 0.04 }))
  f.push(placa(w * 0.6, pod * 0.5, mul(vidro, 0.55), { y: pod * 0.32, z: (d + 3) / 2 + 0.05 }))

  // corpo em duas tonalidades de vidro
  const yMeio = pod + (hCorpo - pod) * 0.55
  f.push(caixa(w, yMeio - pod, d, mul(vidro, 0.94), { y: (pod + yMeio) / 2 }))
  f.push(caixa(w, hCorpo - yMeio, d, vidro, { y: (yMeio + hCorpo) / 2 }))
  if (recuo) f.push(caixa(w2, H - hCorpo, d2, mul(vidro, 1.08), { y: (hCorpo + H) / 2 }))

  // faixas de montante a cada 3 (ou 4) andares
  const passoFaixa = H > 110 ? 15.2 : 11.4
  for (let y = pod + passoFaixa; y < H - 3; y += passoFaixa) {
    const em = y > hCorpo
    f.push(caixa((em ? w2 : w) + 0.5, 0.7, (em ? d2 : d) + 0.5, faixa, { y, variacao: 0.03 }))
  }

  // montantes verticais finos (placas coladas no vidro)
  const nx = Math.max(3, Math.floor(w / 4.6)), nz = Math.max(3, Math.floor(d / 4.6))
  const montantes = (lado, n, wf) => {
    const hh = hCorpo - pod
    for (let i = 0; i <= n; i++) {
      f.push(naFace(lado, w, d, (i - n / 2) * (wf / n), pod + hh / 2, 0.35, hh, faixa, 0.03))
    }
  }
  montantes(0, nx, w)
  montantes(1, nx, w)
  montantes(2, nz, d)
  montantes(3, nz, d)

  // coroa inclinada + mastro + luz de aviso
  const wc = recuo ? w2 : w, dc = recuo ? d2 : d
  const hc = ent(rand, 5, 9)
  f.push(tronco(wc, hc, dc, 0.55, mul(vidro, 0.7), { y: H + hc / 2 }))
  f.push(caixa(wc * 0.3, 2.2, dc * 0.3, 0x6a7378, { x: ent(rand, -wc * 0.05, wc * 0.05), y: H + hc + 1.1 }))
  const yAnt = H + hc + 2.2
  let yLuz = yAnt
  if (rand() < 0.55) {
    yLuz = yAnt + ent(rand, 8, 16)
    f.push(barra([0, yAnt, 0], [0, yLuz, 0], 0.1, 0.28, 5, 0x707a80))
  }
  e.push(caixa(0.6, 0.6, 0.6, 0xff2a2a, { y: yLuz + 0.3, variacao: 0 }))

  // janelas acesas: sorteadas nas células entre montantes, até acabar o orçamento
  const sobra = 348 - tris(f) - tris(e)
  const quantas = Math.min(40, Math.floor(sobra / 2))
  const nAndares = Math.floor((hCorpo - pod - 2) / 3.8)
  for (let k = 0; k < quantas; k++) {
    const lado = Math.floor(rand() * 4)
    const n = lado < 2 ? nx : nz, wf = lado < 2 ? w : d
    const u = (Math.floor(rand() * n) + 0.5 - n / 2) * (wf / n)
    const y = pod + 1.9 + Math.floor(rand() * nAndares) * 3.8
    e.push(naFace(lado, w, d, u, y, 1.8, 2.0, esc(rand, LUZES), 0.06))
  }
  return fim(f, e)
}

// ================================================================== vilaMorro

const TIJOLOS = [0xa8603f, 0x9a5a3c]
const TINTAS = [0xd9b46a, 0x6fa3a0, 0xc96f5a, 0xe3d6b8, 0x7d9ec4, 0xb87c94, 0xa7b07a]
const TOPOS = [0x8d8a82, 0xb0aaa0, 0x6e7378, 0xa3573a]

// Pedaço de vila de morro, 40 × 40 m: chão em rampa que sobe 14 m da borda +Z
// até a −Z (facetado, com os cantos de dentro sorteados), 18–30 casinhas de
// 3–5 m apoiadas nele, tijolo à vista misturado com tinta, caixas d'água azuis
// e uns poucos vãos (acesos ou não) conforme sobrar do orçamento.
export function vilaMorro(rand) {
  const f = [], e = []
  const L = 40, ALT = 14, NC = 3
  const passo = L / NC
  const plano = (z) => ALT * (L / 2 - z) / L

  // grade de alturas: j anda de +Z (0) a −Z (NC), i anda de −X a +X
  const hv = []
  for (let j = 0; j <= NC; j++) {
    hv.push([])
    for (let i = 0; i <= NC; i++) {
      const borda = i === 0 || i === NC || j === 0 || j === NC
      hv[j].push(plano(L / 2 - j * passo) + (borda ? 0 : (rand() - 0.5) * 2.6))
    }
  }
  const xi = (i) => -L / 2 + i * passo
  const zj = (j) => L / 2 - j * passo
  const altura = (x, z) => {
    const fx = Math.min(Math.max((x + L / 2) / passo, 0), NC - 1e-6)
    const fz = Math.min(Math.max((L / 2 - z) / passo, 0), NC - 1e-6)
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j
    const h00 = hv[j][i], h10 = hv[j][i + 1], h01 = hv[j + 1][i], h11 = hv[j + 1][i + 1]
    return u + v <= 1
      ? h00 + u * (h10 - h00) + v * (h01 - h00)
      : h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11)
  }

  // malha do chão (22 triângulos): topo + empenas laterais + costas
  const pos = []
  const tri = (a, b, c, esperado) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    const nxv = uy * vz - uz * vy, nyv = uz * vx - ux * vz, nzv = ux * vy - uy * vx
    if (nxv * esperado[0] + nyv * esperado[1] + nzv * esperado[2] < 0) pos.push(...a, ...c, ...b)
    else pos.push(...a, ...b, ...c)
  }
  const P = (i, j) => [xi(i), hv[j][i], zj(j)]
  for (let j = 0; j < NC; j++) {
    for (let i = 0; i < NC; i++) {
      tri(P(i, j), P(i + 1, j), P(i, j + 1), [0, 1, 0])
      tri(P(i + 1, j + 1), P(i, j + 1), P(i + 1, j), [0, 1, 0])
    }
  }
  for (const sx of [-1, 1]) tri([sx * L / 2, 0, L / 2], [sx * L / 2, 0, -L / 2], [sx * L / 2, ALT, -L / 2], [sx, 0, 0])
  tri([-L / 2, 0, -L / 2], [L / 2, 0, -L / 2], [L / 2, ALT, -L / 2], [0, 0, -1])
  tri([-L / 2, 0, -L / 2], [L / 2, ALT, -L / 2], [-L / 2, ALT, -L / 2], [0, 0, -1])
  const chao = new THREE.BufferGeometry()
  chao.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  chao.computeVertexNormals()
  f.push(pinta(chao, esc(rand, [0x86704c, 0x7e6a48, 0x8a7550]), 0.28))

  // casinhas: sorteia células de 5 × 5 m, puxando um pouco pro meio
  const N = 18 + Math.floor(rand() * 13)
  const celulas = []
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) celulas.push({ r, c, k: rand() + 0.08 * Math.abs(c - 3.5) })
  }
  celulas.sort((a, b) => a.k - b.k)
  const casas = []
  for (const { r, c } of celulas.slice(0, N)) {
    const w = ent(rand, 3.2, 4.8), dd = ent(rand, 3.2, 4.6), h = ent(rand, 3, 4.8)
    const hx = -L / 2 + (c + 0.5) * 5 + (rand() - 0.5) * (5 - w)
    const hz = L / 2 - (r + 0.5) * 5 + (rand() - 0.5) * (5 - dd)
    // base = ponto mais baixo do terreno sob a casa (cantos, meios, centro e vértices da grade)
    let piso = Infinity
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
      piso = Math.min(piso, altura(hx + px * w / 2, hz + pz * dd / 2))
    }
    for (let j = 0; j <= NC; j++) for (let i = 0; i <= NC; i++) {
      if (Math.abs(xi(i) - hx) < w / 2 && Math.abs(zj(j) - hz) < dd / 2) piso = Math.min(piso, hv[j][i])
    }
    const parede = rand() < 0.55 ? esc(rand, TIJOLOS) : esc(rand, TINTAS)
    const topo = esc(rand, TOPOS)
    const fundo = piso - 0.6
    f.push(cubo5(w, h + 0.6, dd, parede, topo, { x: hx, y: fundo + (h + 0.6) / 2, z: hz }))
    casas.push({ hx, hz, w, dd, top: piso + h })
  }

  // o que sobrar: caixas d'água (até 3), janelas acesas (até 5), vãos escuros
  let sobra = 346 - tris(f)
  const ordem = casas.map((c) => c).sort(() => rand() - 0.5)
  let nTanque = Math.min(3, Math.floor(sobra / 24))
  for (let k = 0; k < nTanque && k < ordem.length; k++) {
    const c = ordem[k]
    f.push(cilindro(0.55, 0.55, 0.9, 6, 0x3d7ab5, {
      x: c.hx + (rand() - 0.5) * (c.w - 1.4), y: c.top + 0.45, z: c.hz + (rand() - 0.5) * (c.dd - 1.4),
    }))
  }
  sobra = 346 - tris(f) - tris(e)
  let nVao = Math.floor(sobra / 2)
  for (let k = 0; nVao > 0 && k < casas.length; k++, nVao--) {
    const c = ordem[ordem.length - 1 - k]
    const y = altura(c.hx, c.hz + c.dd / 2) + 1.6
    if (y > c.top - 0.5) continue
    const placaVao = placa(0.9, 0.9, k < 5 ? esc(rand, LUZES) : ESCURO, {
      x: c.hx + (rand() - 0.5) * (c.w - 1.6), y, z: c.hz + c.dd / 2 + 0.03,
    })
    ;(k < 5 ? e : f).push(placaVao)
  }
  return fim(f, e)
}

// =============================================================== igrejaMatriz

// Igreja Matriz de Viamão (Nossa Senhora da Conceição): nave caiada de 22 × 40 m,
// duas torres de ~24 m com zimbório ou pirâmide, frontão barroco com volutas e
// cruz, portal de madeira escura, telhado de capa-e-canal e abside atrás.
export function igrejaMatriz(rand) {
  const f = [], e = []
  const branco = esc(rand, [0xf1ede2, 0xece4d2, 0xf4f0e6])
  const pedra = 0xcfc4a8, pedraEsc = 0xa89f8a
  const telha = mul(0xb5573a, ent(rand, 0.92, 1.08))
  const madeira = esc(rand, [0x4a2f22, 0x3e2a20, 0x553626])
  const wN = ent(rand, 21, 23), dN = ent(rand, 38, 42), hN = ent(rand, 9, 10.5)
  const xN = wN / 2, zf = dN / 2
  const tw = 5.6
  const tx = xN - tw / 2, tz = zf - tw / 2
  const bulbo = rand() < 0.5
  const cupula = esc(rand, [0xe9e4d6, 0x5f8f86, 0xb5573a])

  // nave, plinto, cornija, telhado e abside
  f.push(caixa(wN, hN, dN, branco, { y: hN / 2, variacao: 0.03 }))
  f.push(caixa(wN + 0.5, 0.9, dN + 0.5, pedraEsc, { y: 0.45 }))
  f.push(caixa(wN + 0.5, 0.5, dN + 0.5, pedra, { y: hN - 0.2, variacao: 0.03 }))
  f.push(cunha(wN + 1.2, 5.2, dN + 0.8, telha, { y: hN, variacao: 0.12 }))
  f.push(caixa(0.5, 0.35, dN + 0.8, mul(telha, 0.7), { y: hN + 5.25 }))
  f.push(caixa(12, hN - 2, 5, branco, { y: (hN - 2) / 2, z: -zf - 2.5, variacao: 0.03 }))
  f.push(cunha(12.8, 3.0, 5.6, telha, { y: hN - 2, z: -zf - 2.6, variacao: 0.12 }))

  // janelas da nave (6 de cada lado, entre o fundo e as torres)
  const nJan = 6
  const z0 = -zf + 4.5, z1 = zf - tw - 1.8
  for (const sx of [-1, 1]) {
    for (let i = 0; i < nJan; i++) {
      const z = z0 + (z1 - z0) * i / (nJan - 1)
      const ry = sx > 0 ? PI / 2 : -PI / 2
      f.push(placa(1.8, 3.3, pedra, { x: sx * (xN + 0.02), y: 6.1, z, ry }))
      f.push(placa(1.3, 2.8, ESCURO, { x: sx * (xN + 0.06), y: 6.0, z, ry }))
    }
  }

  // fachada central entre as torres
  const wC = wN - 2 * tw
  const hF = hN + 3.5
  const zq = zf + 0.6                                              // face da fachada
  f.push(caixa(wC, hF, 0.6, branco, { y: hF / 2, z: zf + 0.3, variacao: 0.03 }))
  f.push(caixa(wC + 0.8, 0.5, 1.3, pedra, { y: hF + 0.25, z: zf + 0.55 }))
  f.push(caixa(wC * 0.78, 1.5, 0.7, branco, { y: hF + 1.25, z: zf + 0.35, variacao: 0.03 }))
  const r2 = wC * 0.22
  f.push(cilindro(r2, r2, 0.7, 10, branco, { y: hF + 2.0, z: zf + 0.35, rx: PI / 2, variacao: 0.03 }))
  for (const sx of [-1, 1]) {                                      // volutas
    f.push(cilindro(1.0, 1.0, 0.7, 8, branco, { x: sx * (wC * 0.39 + 0.5), y: hF + 1.0, z: zf + 0.35, rx: PI / 2, variacao: 0.03 }))
  }
  const yc = hF + 2.0 + r2
  f.push(caixa(0.32, 2.2, 0.32, pedra, { y: yc + 1.1, z: zf + 0.35 }))                         // cruz
  f.push(caixa(1.2, 0.3, 0.32, pedra, { y: yc + 1.5, z: zf + 0.35 }))
  f.push(placa(1.0, 1.0, ESCURO, { y: hF + 1.3, z: zq + 0.04, rz: PI / 4 }))                    // janela em losango

  // portal de madeira escura com arco
  f.push(caixa(3.7, 6.6, 0.25, pedra, { y: 3.3, z: zq + 0.1 }))
  f.push(placa(2.7, 4.9, madeira, { y: 2.45, z: zq + 0.25 }))
  f.push(cilindro(1.35, 1.35, 0.1, 8, madeira, { y: 4.9, z: zq + 0.25, rx: PI / 2, variacao: 0.03 }))
  // janela do coro e nichos
  f.push(caixa(2.0, 3.0, 0.2, pedra, { y: 9.2, z: zq + 0.1 }))
  f.push(placa(1.4, 2.4, ESCURO, { y: 9.2, z: zq + 0.21 }))
  for (const sx of [-1, 1]) f.push(placa(0.9, 2.0, ESCURO, { x: sx * 3.7, y: 9.2, z: zq + 0.04 }))
  for (const sx of [-1, 1]) e.push(caixa(0.4, 0.8, 0.4, 0xffd890, { x: sx * 2.5, y: 4.2, z: zq + 0.25, variacao: 0 }))

  // torres
  for (const sx of [-1, 1]) {
    const x = sx * tx
    f.push(caixa(tw, 12.5, tw, branco, { x, y: 6.25, z: tz, variacao: 0.03 }))
    f.push(caixa(tw + 0.6, 0.5, tw + 0.6, pedra, { x, y: 12.75, z: tz }))
    f.push(caixa(tw - 0.9, 4.2, tw - 0.9, branco, { x, y: 15.1, z: tz, variacao: 0.03 }))
    f.push(caixa(tw + 0.4, 0.5, tw + 0.4, pedra, { x, y: 17.45, z: tz }))
    const b = (tw - 0.9) / 2
    for (const [dx, dz, ry] of [[0, b, 0], [0, -b, PI], [b, 0, PI / 2], [-b, 0, -PI / 2]]) {   // arcos do sino
      f.push(placa(1.5, 2.8, ESCURO, { x: x + dx + Math.sin(ry) * 0.04, y: 15.2, z: tz + dz + Math.cos(ry) * 0.04, ry }))
    }
    f.push(placa(1.5, 3.0, ESCURO, { x, y: 1.5, z: zf + 0.04 }))                                // portinha da torre
    f.push(placa(0.9, 1.9, ESCURO, { x, y: 8.0, z: zf + 0.04 }))
    f.push(placa(0.9, 1.9, ESCURO, { x: x + sx * (tw / 2 + 0.04), y: 8.0, z: tz, ry: sx > 0 ? PI / 2 : -PI / 2 }))
    if (bulbo) {
      f.push(cilindro(2.2, 2.5, 0.6, 8, pedra, { x, y: 18.0, z: tz }))
      f.push(bola(2.1, cupula, { x, y: 20.1, z: tz, sy: 1.25 }, 1))
      f.push(pico([x, 22.6, tz], [x, 24.8, tz], 0.4, 6, pedraEsc))
    } else {
      f.push(cone(4.24, 4.5, 4, telha, { x, y: 17.7 + 2.25, z: tz, ry: PI / 4 }))
      f.push(pico([x, 22.0, tz], [x, 24.2, tz], 0.3, 5, pedraEsc))
    }
  }

  // adro: dois degraus e um cruzeiro de pedra
  f.push(caixa(12, 0.3, 4, pedra, { y: 0.15, z: zq + 2.0 }))
  f.push(caixa(8, 0.6, 2.2, pedra, { y: 0.3, z: zq + 1.1 }))
  const xz = ent(rand, -6, 6)
  f.push(caixa(1.2, 0.8, 1.2, pedraEsc, { x: xz, y: 0.4, z: zq + 8.5 }))
  f.push(caixa(0.4, 3.4, 0.4, pedra, { x: xz, y: 2.5, z: zq + 8.5 }))
  f.push(caixa(1.6, 0.4, 0.4, pedra, { x: xz, y: 3.5, z: zq + 8.5 }))
  return fim(f, e)
}

// ================================================================ farolItapua

// Farol de Itapuã: torre branca de ~22 m sobre um plinto de pedra, faixa
// vermelha, galeria com guarda-corpo, lanterna com lâmpada acesa e capuz
// vermelho, casa do faroleiro ao lado e um punhado de pedras facetadas em volta.
// Parte viva: o facho (cone fino de ~120 m) que gira à noite.
export function farolItapua(rand) {
  const f = [], e = []
  const branco = 0xf0ede6, vermelho = 0xb23a2e
  const cinzas = [0x7b7e80, 0x6c6f72, 0x8d8b86, 0x77746f]
  const hPlinto = ent(rand, 3.6, 4.8)
  const hTorre = ent(rand, 21, 23)
  const rb = 2.9, rt = 1.9
  const raioEm = (fr) => rb + (rt - rb) * fr
  const lado = rand() < 0.5 ? 1 : -1

  // plinto e torre
  f.push(cilindro(5.0, 6.8, hPlinto, 8, esc(rand, cinzas), { y: hPlinto / 2 }))
  f.push(cilindro(rt, rb, hTorre, 10, branco, { y: hPlinto + hTorre / 2, variacao: 0.03 }))
  const fr = ent(rand, 0.5, 0.6)
  f.push(cilindro(raioEm(fr + 0.045) + 0.06, raioEm(fr - 0.045) + 0.06, hTorre * 0.09, 10, vermelho, {
    y: hPlinto + hTorre * fr, variacao: 0.03,
  }))
  // galeria e guarda-corpo
  const yG = hPlinto + hTorre
  f.push(cilindro(3.5, 3.0, 0.5, 10, 0x3a3a3e, { y: yG + 0.25 }))
  f.push(barra([0, yG + 0.5, 0], [0, yG + 1.4, 0], 3.4, 3.4, 10, 0x2c2c32, 0.04, true))
  // lanterna: lâmpada (caixa emissiva), quatro montantes, base e capuz vermelhos
  const yL = yG + 0.5
  const yLamp = yL + 0.4 + 1.1
  e.push(caixa(2.0, 2.2, 2.0, 0xffeab0, { y: yLamp, variacao: 0 }))
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    f.push(caixa(0.28, 2.4, 0.28, vermelho, { x: sx * 1.0, y: yL + 0.4 + 1.2, z: sz * 1.0, variacao: 0.03 }))
  }
  f.push(cilindro(1.8, 2.1, 0.4, 8, vermelho, { y: yL + 0.2 }))
  f.push(cone(2.2, 2.0, 8, vermelho, { y: yL + 0.4 + 2.4 + 1.0 }))
  f.push(cone(0.14, 1.0, 4, 0x2c2c32, { y: yL + 0.4 + 2.4 + 2.5 }))

  // casa do faroleiro no plinto ao lado
  const hx = lado * 12.5, hz = ent(rand, -1.5, 3)
  f.push(cilindro(5.0, 5.8, 2.4, 8, esc(rand, cinzas), { x: hx, y: 1.2, z: hz }))
  f.push(caixa(7, 3.4, 4.8, esc(rand, [0xf0ece0, 0xeae2cc]), { x: hx, y: 2.4 + 1.7, z: hz, variacao: 0.03 }))
  f.push(cunha(5.8, 1.8, 7.8, vermelho, { x: hx, y: 5.8, z: hz, ry: PI / 2 }))
  f.push(caixa(0.6, 1.4, 0.6, 0xc9c1b0, { x: hx + 2, y: 6.2, z: hz - 0.6 }))
  f.push(placa(1.0, 2.0, 0x4a2f22, { x: hx - 1.8, y: 3.4, z: hz + 2.44 }))
  f.push(placa(1.1, 1.1, ESCURO, { x: hx + 0.2, y: 3.9, z: hz + 2.44 }))
  e.push(placa(1.1, 1.1, 0xffd27a, { x: hx + 2.1, y: 3.9, z: hz + 2.44 }))

  // pedras facetadas em volta (topos de 2 a 6 m), longe da casa
  const nPedras = 8 + Math.floor(rand() * 4)
  for (let k = 0; k < nPedras; k++) {
    for (let tent = 0; tent < 10; tent++) {
      const a = rand() * PI * 2, rad = ent(rand, 6.5, 12.5)
      const r = ent(rand, 3.2, 5.8), topo = ent(rand, 2, 6)
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad
      if (Math.hypot(x - hx, z - hz) < 6 + r * 0.8) continue
      const sy = ((topo + 0.4) / (1.7 * r)) * ent(rand, 1.0, 1.25)
      f.push(bola(r, esc(rand, cinzas), {
        x, y: topo - 0.85 * r * sy, z, sx: ent(rand, 0.9, 1.25), sy, sz: ent(rand, 0.9, 1.25), ry: rand() * PI, variacao: 0.16,
      }))
      break
    }
  }

  // facho: cone fino de 120 m saindo da lâmpada, achatado na vertical
  const facho = cone(4.5, 120, 6, 0xfff0b0, { rx: -PI / 2, z: 60, sz: 0.5, variacao: 0 })
  const fase = rand() * PI * 2
  return fim(f, e, {
    vivos: [{
      emissivo: facho,
      pivo: { x: 0, y: yLamp, z: 0 },
      update: (p, t, dt, ctx) => {
        p.visible = ctx.escuridao > 0.3
        p.rotation.y = fase + 0.7 * t
      },
    }],
  })
}
