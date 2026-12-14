import * as THREE from 'three'
import {
  caixa, cilindro, cone, esfera, cunha, placa, junta, pinta, tr, rnd,
} from './geo.js'

/**
 * Catálogo de props do cenário (prédios, monumentos, mobiliário de estrada,
 * vegetação, deserto de Viamão e placas).
 *
 * Convenção de todos: origem no chão (y = 0), "frente" voltada pra +Z, centrado
 * em X. Postes e luminárias projetam o braço para +X (quem posiciona gira).
 * Cada fábrica: (rand, opts) => { fosco, emissivo, ...extras }.
 *
 * O geo.js pinta a variação por face com Math.random; para manter tudo
 * determinístico cada fábrica roda com Math.random trocado pelo `rand` passado
 * (restaurado no fim, mesmo se der erro).
 */

const PI = Math.PI

// ---------------------------------------------------------------- utilitários

const ent = (rand, a, b) => a + rand() * (b - a)
const esc = (rand, lista) => lista[Math.floor(rand() * lista.length) % lista.length]

/** Escurece/clareia uma cor hex multiplicando os canais. */
function mul(cor, k) {
  const r = Math.min(255, Math.round(((cor >> 16) & 255) * k))
  const g = Math.min(255, Math.round(((cor >> 8) & 255) * k))
  const b = Math.min(255, Math.round((cor & 255) * k))
  return (r << 16) | (g << 8) | b
}

const _Y = new THREE.Vector3(0, 1, 0)
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])

/** Deita uma geometria vertical (centrada na origem) ao longo do segmento a→b. */
function orienta(g, a, b) {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_Y, dir))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  return g
}

/** Cilindro entre dois pontos (rt no ponto b, rb no ponto a). */
function barra(a, b, rt, rb, seg, cor, variacao = 0.06, aberto = false) {
  const g = new THREE.CylinderGeometry(rt, rb, dist(a, b), seg, 1, aberto)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Ripa (caixa fina) entre dois pontos. */
function ripa(a, b, w, d, cor, variacao = 0.06) {
  const g = new THREE.BoxGeometry(w, dist(a, b), d)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Cone com a base em a e a ponta em b (achatável em z antes de orientar). */
function pico(a, b, r, seg, cor, achata = 1, variacao = 0.08) {
  const g = new THREE.ConeGeometry(r, dist(a, b), seg)
  if (achata !== 1) g.scale(1, 1, achata)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Icosaedro baixo (detalhe 0 = 20 tris) para copas e arbustos. */
function bola(r, cor, o, detalhe = 0) {
  return tr(pinta(new THREE.IcosahedronGeometry(r, detalhe), cor, o?.variacao ?? 0.07), o)
}

/** Folha de palmeira: losango dobrado em V com ponta caída, dupla face (8 tris). */
function folha(B, M, T, w, cor) {
  const dx = T[0] - B[0], dz = T[2] - B[2]
  const l = Math.hypot(dx, dz) || 1
  const sx = (-dz / l) * w, sz = (dx / l) * w
  const L = [M[0] + sx, M[1] - 0.14, M[2] + sz]
  const R = [M[0] - sx, M[1] - 0.14, M[2] - sz]
  const v = []
  for (const t of [[B, L, M], [L, T, M], [T, R, M], [R, B, M]]) {
    v.push(...t[0], ...t[1], ...t[2], ...t[0], ...t[2], ...t[1])
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  return pinta(g, cor, 0.08)
}

/** Faixa de pano ondulada em z, dupla face. n segmentos ao longo de X. */
function pano(x0, x1, y0, y1, n, cor, onda, dz = 0) {
  const v = []
  const zx = (x) => onda(x) + dz
  for (let i = 0; i < n; i++) {
    const xa = x0 + ((x1 - x0) * i) / n, xb = x0 + ((x1 - x0) * (i + 1)) / n
    const A = [xa, y0, zx(xa)], B = [xb, y0, zx(xb)], C = [xb, y1, zx(xb)], D = [xa, y1, zx(xa)]
    v.push(...A, ...B, ...C, ...A, ...C, ...D)
    v.push(...A, ...C, ...B, ...A, ...D, ...C)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  return pinta(g, cor, 0.03)
}

/** Janelas acesas nas duas faces largas (frente +Z e fundo -Z). Só emite as acesas. */
function janelasAcesas(rand, saida, w, h, d, p, passo = 2.6, y0 = 4.2) {
  const cols = Math.max(1, Math.floor((w - 1.6) / passo))
  const cores = [0xffd27a, 0xffc060, 0xffe6a8, 0xffb45a]
  for (let y = y0; y + 0.7 < h - 0.4; y += passo) {
    for (let i = 0; i < cols; i++) {
      const x = (i - (cols - 1) / 2) * passo
      for (const lado of [1, -1]) {
        if (rand() < p) {
          saida.push(placa(1.1, 1.3, esc(rand, cores), {
            x, y, z: lado * (d / 2 + 0.03), ry: lado > 0 ? 0 : PI,
          }))
        }
      }
    }
  }
}

const fim = (f, e, extra) => ({ fosco: junta(f), emissivo: junta(e), ...extra })

// ------------------------------------------------------------------- urbano

const CORES_PREDIO = [0xc9b8a0, 0xb7a58f, 0xcfa98a, 0xa9a39a, 0xbf9b7e, 0xd6c3a1, 0x9fa6a3, 0xc79a8c]

// Prédio de apartamentos: caixa, térreo escuro, platibanda, caixa d'água/casa de máquinas e janelas acesas.
function predio(rand, o) {
  const f = [], e = []
  const h = o.altura ?? Math.round(ent(rand, 8, 40))
  const w = o.largura ?? ent(rand, 10, 18)
  const d = o.prof ?? ent(rand, 10, 14)
  const cor = o.cor ?? esc(rand, CORES_PREDIO)
  f.push(caixa(w, h, d, cor, { y: h / 2, variacao: 0.03 }))
  f.push(caixa(w + 0.2, 3.0, d + 0.2, mul(cor, 0.68), { y: 1.5, variacao: 0.03 }))
  f.push(caixa(w + 0.5, 0.7, d + 0.5, mul(cor, 0.8), { y: h + 0.35, variacao: 0.03 }))
  const r = rand()
  if (r < 0.4) {
    f.push(caixa(3, 2.2, 3, mul(cor, 0.9), { x: ent(rand, -w / 4, w / 4), y: h + 0.7 + 1.1, z: ent(rand, -1, 1) }))
  } else if (r < 0.75) {
    f.push(cilindro(1.3, 1.3, 2.0, 6, 0xa9aaa4, { x: ent(rand, -w / 4, w / 4), y: h + 0.7 + 1.0, z: ent(rand, -1, 1) }))
  }
  janelasAcesas(rand, e, w, h, d, ent(rand, 0.2, 0.42))
  return fim(f, e)
}

// Torre esbelta de 40–80 m com antena e luz de aviso vermelha no topo.
function predioAlto(rand, o) {
  const f = [], e = []
  const h = o.altura ?? ent(rand, 40, 80)
  const w = o.largura ?? ent(rand, 9, 12)
  const d = o.prof ?? ent(rand, 9, 12)
  const cor = o.cor ?? esc(rand, [0x8f9aa0, 0xa7a09a, 0x7f8c93, 0x9d9488])
  f.push(caixa(w, h, d, cor, { y: h / 2, variacao: 0.03 }))
  f.push(caixa(w + 0.2, 3.0, d + 0.2, mul(cor, 0.68), { y: 1.5, variacao: 0.03 }))
  for (const sx of [-1, 1]) {
    f.push(caixa(0.5, h, 0.4, mul(cor, 0.78), { x: sx * (w / 2), y: h / 2, z: d / 2, variacao: 0.03 }))
  }
  f.push(caixa(w * 0.7, 4, d * 0.7, mul(cor, 0.85), { y: h + 2, variacao: 0.03 }))
  f.push(caixa(0.3, 12, 0.3, 0x6c6a6a, { y: h + 4 + 6, variacao: 0.02 }))
  e.push(bola(0.55, 0xff3a2a, { y: h + 16.3, variacao: 0 }))
  janelasAcesas(rand, e, w, h, d, ent(rand, 0.2, 0.38))
  return fim(f, e)
}

// Usina do Gasômetro: galpão de tijolo à vista com chaminé branca e vermelha de 100 m.
function gasometro(rand) {
  const f = [], e = []
  const tijolo = 0xa84a35
  f.push(caixa(42, 8.5, 14, tijolo, { y: 4.25, variacao: 0.05 }))
  f.push(cunha(15, 3, 43, 0x8f4a38, { y: 8.5, ry: PI / 2 }))
  // corpo central avançado
  f.push(caixa(10, 12.5, 15, mul(tijolo, 1.12), { y: 6.25, z: 0.3, variacao: 0.05 }))
  f.push(cunha(11, 2.2, 15.4, 0x8f4a38, { y: 12.5, z: 0.3 }))
  // anexo à esquerda
  f.push(caixa(12, 6, 12, mul(tijolo, 0.9), { x: -27, y: 3, z: -1, variacao: 0.05 }))
  f.push(caixa(12.4, 0.5, 12.4, 0x6d6560, { x: -27, y: 6.25, z: -1 }))
  // janelas altas
  for (const x of [-18.5, -15, -11.5, -8, 8, 11.5, 15, 18.5]) {
    f.push(placa(1.6, 4.2, 0x35282a, { x, y: 4.2, z: 7.03 }))
    if (rand() < 0.4) e.push(placa(1.2, 3.6, 0xffc060, { x, y: 4.2, z: 7.05 }))
  }
  f.push(placa(3, 5, 0x35282a, { y: 3, z: 7.82 }))
  // chaminé listrada (bandas alternadas)
  const cx = 14, cz = -10.5
  f.push(cilindro(2.9, 3.2, 2.2, 6, 0x8a817a, { x: cx, y: 1.1, z: cz }))
  const bandas = 8, y0 = 2.2, alt = (100 - y0) / bandas
  const raio = (y) => 2.5 - 1.0 * (y / 100)
  for (let i = 0; i < bandas; i++) {
    const ya = y0 + i * alt, yb = ya + alt
    f.push(barra([cx, ya, cz], [cx, yb, cz], raio(yb), raio(ya), 6, i % 2 ? 0xe6e0d2 : 0xb9382c, 0.03, true))
  }
  f.push(cilindro(1.7, 1.55, 1.0, 6, 0x3b3330, { x: cx, y: 100.5, z: cz }))
  return fim(f, e)
}

// Trecho de ponte em arco de treliça (estilo Ponte do Guaíba): dois arcos, pendurais e tabuleiro. Comprimento ao longo de X.
function ponte(rand) {
  const f = []
  const L = 30, conves = 6, cor = 0x9db0a0
  f.push(caixa(L, 1.0, 8, 0x8e9a90, { y: conves, variacao: 0.04 }))
  for (const sx of [-1, 1]) f.push(caixa(2.2, conves - 0.5, 6, 0x8d8a82, { x: sx * 13, y: (conves - 0.5) / 2 }))
  const yArco = (x) => conves + 0.5 + 8.5 * (1 - (x / 14) * (x / 14))
  const n = 6
  for (const zs of [-3.6, 3.6]) {
    for (let i = 0; i < n; i++) {
      const xa = -14 + (28 * i) / n, xb = -14 + (28 * (i + 1)) / n
      f.push(ripa([xa, yArco(xa), zs], [xb, yArco(xb), zs], 0.55, 0.55, cor))
    }
    for (const x of [-9, -3, 3, 9]) {
      f.push(ripa([x, conves + 0.5, zs], [x, yArco(x), zs], 0.16, 0.16, mul(cor, 0.85)))
    }
  }
  for (const x of [-4, 4]) f.push(caixa(0.4, 0.4, 7.2, mul(cor, 0.9), { x, y: yArco(x) }))
  for (const sz of [-1, 1]) f.push(caixa(L, 0.6, 0.3, 0xa9aea6, { y: conves + 0.8, z: sz * 3.85 }))
  return fim(f, [])
}

// Viaduto de concreto: laje sobre dois pilares, atravessa a estrada ao longo de X.
function viaduto(rand) {
  const f = []
  const conc = 0xb3aa9b
  f.push(caixa(28, 1.4, 10, conc, { y: 7.0, variacao: 0.04 }))
  for (const sz of [-1, 1]) f.push(caixa(28, 0.7, 0.35, mul(conc, 0.88), { y: 8.05, z: sz * 4.8 }))
  for (const sx of [-1, 1]) {
    f.push(caixa(1.6, 6.3, 2.4, mul(conc, 0.92), { x: sx * 9.5, y: 3.15 }))
    f.push(caixa(2.8, 0.6, 3.6, mul(conc, 0.82), { x: sx * 9.5, y: 6.0 }))
    f.push(caixa(2.4, 0.5, 3.2, mul(conc, 0.8), { x: sx * 9.5, y: 0.25 }))
  }
  return fim(f, [])
}

// Segmento de muro de concreto de 8 m com pichação (manchas coloridas) e pilastras.
function muro(rand) {
  const f = []
  const conc = 0xa9a193
  f.push(caixa(0.4, 2.5, 8, conc, { y: 1.25, variacao: 0.05 }))
  f.push(caixa(0.55, 0.25, 8.1, mul(conc, 0.85), { y: 2.62 }))
  for (const z of [-3.9, 0, 3.9]) f.push(caixa(0.45, 2.5, 0.5, mul(conc, 0.92), { z, y: 1.25 }))
  const tinta = [0xc4513e, 0x3f8f8a, 0xd6a53a, 0x7a5ca8, 0x4e7fb5, 0xd47aa0]
  const n = 3 + Math.floor(rand() * 2)
  for (let i = 0; i < n; i++) {
    f.push(placa(ent(rand, 1.0, 2.4), ent(rand, 0.6, 1.3), esc(rand, tinta), {
      z: ent(rand, -3, 3), y: ent(rand, 0.8, 1.9), x: 0.235 + i * 0.002,
      ry: PI / 2, rz: ent(rand, -0.08, 0.08),
    }))
  }
  return fim(f, [])
}

// Galpão com telhado de duas águas, nervuras de telha e portão de correr.
function galpao(rand) {
  const f = []
  const w = 18, d = 24, hp = 6, hr = 2.4
  const cor = esc(rand, [0xc2b49a, 0xb3b7ae, 0xc7a98d, 0xa8b0a6])
  f.push(caixa(w, hp, d, cor, { y: hp / 2, variacao: 0.04 }))
  f.push(cunha(w + 1, hr, d + 1, 0x8d9094, { y: hp }))
  const ang = Math.atan2(hr, (w + 1) / 2), comp = Math.hypot((w + 1) / 2, hr)
  for (const lado of [-1, 1]) {
    const nx = Math.sin(ang) * 0.1, ny = Math.cos(ang) * 0.1
    for (let z = -9; z <= 9; z += 4.5) {
      f.push(caixa(comp, 0.12, 0.28, 0x7c8084, {
        x: lado * ((w + 1) / 4 - nx), y: hp + hr / 2 + ny, z, rz: -lado * ang, variacao: 0.03,
      }))
    }
  }
  const px = ent(rand, -3, 3)
  f.push(caixa(6.4, 4.6, 0.2, 0x6b7a80, { x: px, y: 2.3, z: d / 2 + 0.1 }))
  f.push(caixa(13, 0.22, 0.25, 0x4a4a4c, { x: px + 3, y: 4.85, z: d / 2 + 0.22 }))
  return fim(f, [])
}

// Posto de combustível: cobertura vermelha e branca em 4 pilares, 2 bombas, placa de preço e loja.
function posto(rand) {
  const f = [], e = []
  f.push(caixa(14, 0.5, 9, 0xe2dccd, { y: 5.45, z: 0 }))
  f.push(caixa(14.2, 0.25, 9.2, 0xb8402f, { y: 5.3 }))
  e.push(caixa(12, 0.06, 7, 0xffe2a8, { y: 5.12 }))
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    f.push(caixa(0.35, 5.2, 0.35, 0xcfc9bb, { x: sx * 5.5, y: 2.6, z: sz * 3.2 }))
  }
  for (const sx of [-1, 1]) {
    f.push(caixa(0.8, 1.5, 0.55, sx > 0 ? 0xb83a30 : 0xc9c3b4, { x: sx * 2.2, y: 0.75 }))
    e.push(placa(0.45, 0.3, 0xffd980, { x: sx * 2.2, y: 1.2, z: 0.29 }))
  }
  f.push(caixa(0.35, 7.0, 0.35, 0x8a8a86, { x: 8.5, y: 3.5, z: 3.5 }))
  f.push(caixa(2.4, 3.2, 0.35, 0xd9d2c0, { x: 8.5, y: 8.0, z: 3.5 }))
  const preco = [0xffd45a, 0x7bd88f, 0xff7a5a]
  for (let i = 0; i < 3; i++) e.push(placa(2.0, 0.7, preco[i], { x: 8.5, y: 8.95 - i * 0.95, z: 3.5 + 0.19 }))
  f.push(caixa(9, 3.6, 5.5, 0xcfc4ad, { x: -2, y: 1.8, z: -9 }))
  f.push(caixa(9.4, 0.3, 5.9, 0x6d6a68, { x: -2, y: 3.75, z: -9 }))
  e.push(placa(6, 1.4, 0xffe2a0, { x: -2, y: 1.9, z: -9 + 2.75 + 0.03 }))
  return fim(f, e)
}

// ---------------------------------------------------------------- monumentos

// Monumento da Cuia: cuia gigante sobre pedestal, faixa nas cores do RS, erva-mate e bomba de prata.
function monumentoCuia(rand) {
  const f = []
  const pedra = 0x9a9080
  f.push(caixa(13, 0.8, 13, mul(pedra, 0.9), { y: 0.4, variacao: 0.04 }))
  f.push(caixa(10.5, 1.0, 10.5, pedra, { y: 1.3, variacao: 0.04 }))
  f.push(caixa(8.5, 0.5, 8.5, mul(pedra, 1.1), { y: 2.05, variacao: 0.04 }))
  f.push(placa(5, 0.5, 0x4a4036, { y: 1.3, z: 5.27 }))
  const y0 = 2.3
  // perfil da cuia: [altura, raio]
  const perfil = [[0, 1.5], [0.9, 3.1], [2.3, 4.0], [3.9, 4.3], [5.3, 3.9], [6.3, 3.3]]
  const raioEm = (y) => {
    for (let i = 0; i < perfil.length - 1; i++) {
      const [ya, ra] = perfil[i], [yb, rb] = perfil[i + 1]
      if (y >= ya && y <= yb) return ra + ((rb - ra) * (y - ya)) / (yb - ya)
    }
    return perfil[perfil.length - 1][1]
  }
  for (let i = 0; i < perfil.length - 1; i++) {
    const [ya, ra] = perfil[i], [yb, rb] = perfil[i + 1]
    f.push(cilindro(rb, ra, yb - ya, 12, i < 2 ? 0x6e4a2a : 0x7a5230, { y: y0 + (ya + yb) / 2, variacao: 0.05 }))
  }
  f.push(cilindro(3.45, 3.4, 0.45, 12, 0x4a3322, { y: y0 + 6.4 }))
  // faixa: verde (cima), vermelho, amarelo (baixo)
  const faixas = [[3.0, 0xe0b82a], [3.5, 0xb83a30], [4.0, 0x3f8f4a]]
  for (const [yb, cor] of faixas) {
    f.push(cilindro(raioEm(yb + 0.5) + 0.12, raioEm(yb) + 0.12, 0.5, 12, cor, { y: y0 + yb + 0.25, variacao: 0.02 }))
  }
  // erva-mate
  f.push(esfera(3.1, 0, 0, 0x5f8a34, { y: y0 + 6.5, sy: 0.55 }))
  f.push(bola(1.6, 0x6f9a3c, { x: 1.2, y: y0 + 7.0, z: 0.6, sy: 0.7 }))
  f.push(bola(1.3, 0x57822f, { x: -1.4, y: y0 + 6.9, z: -0.5, sy: 0.7 }))
  // bomba de prata, inclinada
  const a = [-0.6, y0 + 6.6, 0.4], b = [1.9, y0 + 11.6, -0.2]
  f.push(barra(a, b, 0.13, 0.13, 6, 0xc8ccd0, 0.03))
  f.push(barra([a[0] + (b[0] - a[0]) * 0.9, a[1] + (b[1] - a[1]) * 0.9, a[2] + (b[2] - a[2]) * 0.9], b, 0.4, 0.14, 6, 0xdcdfe2, 0.03))
  return fim(f, [])
}

// Estátua do Laçador: gaúcho de bronze com chapéu de aba larga, poncho, bombachas e laço, sobre pedestal.
function lacador(rand) {
  const f = []
  const pedra = 0x948a7c
  f.push(caixa(3.0, 1.2, 3.0, pedra, { y: 0.6, variacao: 0.04 }))
  f.push(caixa(2.4, 0.8, 2.4, mul(pedra, 1.1), { y: 1.6, variacao: 0.04 }))
  const y0 = 2.0
  const bronze = 0x6a5640, escuro = 0x4c3d2e, claro = 0x7d6a4c
  for (const sx of [-1, 1]) {
    f.push(caixa(0.5, 0.6, 1.0, escuro, { x: sx * 0.42, y: y0 + 0.3, z: 0.12 }))
    f.push(cilindro(0.5, 0.38, 1.3, 6, bronze, { x: sx * 0.42, y: y0 + 1.15 }))
  }
  f.push(caixa(1.7, 0.3, 1.0, escuro, { y: y0 + 1.9 }))
  f.push(cilindro(0.6, 1.05, 1.6, 8, mul(bronze, 1.05), { y: y0 + 2.75 }))
  f.push(bola(0.38, claro, { y: y0 + 3.65, sy: 1.1 }))
  f.push(cilindro(1.0, 1.0, 0.1, 10, escuro, { y: y0 + 3.85 }))
  f.push(cilindro(0.4, 0.45, 0.35, 8, escuro, { y: y0 + 4.02 }))
  f.push(barra([0.6, y0 + 3.3, 0], [1.0, y0 + 2.35, 0.45], 0.17, 0.2, 5, bronze))
  f.push(barra([-0.6, y0 + 3.3, 0], [-0.85, y0 + 2.2, 0.1], 0.17, 0.2, 5, bronze))
  // laço enrolado
  f.push(cilindro(0.55, 0.55, 0.3, 9, 0x8a7550, { x: 1.05, y: y0 + 2.2, z: 0.5, rx: PI / 2 }))
  f.push(cilindro(0.3, 0.3, 0.34, 9, escuro, { x: 1.05, y: y0 + 2.2, z: 0.5, rx: PI / 2 }))
  return fim(f, [])
}

// Igreja colonial: corpo branco, telhado de duas águas em telha, torre sineira com cruz.
function igreja(rand) {
  const f = []
  const branco = 0xe6dfd0, telha = 0xb5573a
  f.push(caixa(8, 6, 12, branco, { y: 3, variacao: 0.03 }))
  f.push(cunha(8, 3, 13, branco, { y: 6, variacao: 0.03 }))
  f.push(cunha(9.4, 3.3, 12.8, telha, { y: 5.9 }))
  // torre
  f.push(caixa(3.4, 11, 3.4, branco, { y: 5.5, z: 7.1, variacao: 0.03 }))
  f.push(caixa(3.8, 0.4, 3.8, mul(branco, 0.85), { y: 11.2, z: 7.1 }))
  f.push(cone(2.6, 3.2, 4, telha, { y: 11.4 + 1.6, z: 7.1, ry: PI / 4 }))
  f.push(caixa(0.2, 1.6, 0.2, 0x4a3a2c, { y: 15.4, z: 7.1 }))
  f.push(caixa(0.9, 0.2, 0.2, 0x4a3a2c, { y: 15.5, z: 7.1 }))
  // aberturas do campanário, porta, óculo, janelas da nave, degrau
  const fz = 7.1 + 1.7 + 0.02
  f.push(placa(1.0, 1.8, 0x3a2e2a, { y: 9.3, z: fz }))
  for (const sx of [-1, 1]) f.push(placa(1.0, 1.8, 0x3a2e2a, { x: sx * 1.72, y: 9.3, z: 7.1, ry: sx * PI / 2 }))
  f.push(placa(1.4, 2.4, 0x5b3a26, { y: 1.2, z: fz }))
  f.push(placa(1.0, 1.0, 0x6a8c9c, { y: 5.0, z: fz }))
  for (const sx of [-1, 1]) for (const z of [-3.5, 0, 3.5]) {
    f.push(placa(0.9, 1.8, 0x6f8799, { x: sx * 4.02, y: 3.4, z, ry: sx * PI / 2 }))
  }
  f.push(caixa(2.4, 0.3, 1.0, 0x9a9488, { y: 0.15, z: 9.2 }))
  return fim(f, [])
}

// Caixa d'água elevada: tanque cilíndrico com fundo cônico sobre quatro pernas abertas.
function caixaDagua(rand) {
  const f = []
  const aco = 0x8c9094
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    f.push(ripa([sx * 2.2, 0, sz * 2.2], [sx * 1.6, 10, sz * 1.6], 0.25, 0.25, aco))
  }
  for (const sg of [-1, 1]) {
    f.push(caixa(3.8, 0.2, 0.2, aco, { y: 5, z: sg * 1.9 }))
    f.push(caixa(0.2, 0.2, 3.8, aco, { y: 5, x: sg * 1.9 }))
  }
  f.push(cilindro(2.8, 0.9, 1.2, 10, 0xc7cac4, { y: 10.6 }))
  f.push(cilindro(2.8, 2.8, 2.6, 10, 0xd2d4cc, { y: 12.5 }))
  f.push(cilindro(2.86, 2.86, 0.5, 10, 0x3f6f9a, { y: 12.5, variacao: 0.03 }))
  f.push(cone(2.9, 0.9, 10, 0x9a9ea0, { y: 14.25 }))
  return fim(f, [])
}

// ------------------------------------------------------- mobiliário de estrada
//
// Peça de fita (muro, cerca, guard-rail, defensa) corre no **Z**, não no X: o
// cenário gira o prop de modo que -Z aponte pra frente da pista, então o que
// estiver deitado no X sai atravessado na estrada. Quem tem cara (poste, muro
// pichado) olha pro **+X** e pede `apontaPista` no roteiro, que vira a peça do
// lado direito.

// Poste de luz simples com braço curvo para +X; a lâmpada de sódio é emissiva.
function poste(rand) {
  const H = ent(rand, 8.5, 9.5)
  const f = [], e = []
  f.push(barra([0, 0, 0], [0, H, 0], 0.07, 0.12, 5, 0x6e7274, 0.04, true))
  f.push(ripa([0, H - 0.2, 0], [0.7, H + 0.35, 0], 0.09, 0.09, 0x6e7274, 0.04))
  f.push(caixa(0.8, 0.09, 0.09, 0x6e7274, { x: 1.1, y: H + 0.35, variacao: 0.04 }))
  f.push(caixa(0.85, 0.14, 0.36, 0x7d8284, { x: 1.55, y: H + 0.28, variacao: 0.04 }))
  e.push(caixa(0.7, 0.06, 0.26, 0xffa63c, { x: 1.55, y: H + 0.18, variacao: 0 }))
  return fim(f, e)
}

// Poste duplo de canteiro central: travessa com lâmpada nas duas pontas.
function posteLuz(rand) {
  const H = ent(rand, 9.5, 10.5)
  const f = [], e = []
  f.push(barra([0, 0, 0], [0, H, 0], 0.07, 0.13, 5, 0x6e7274, 0.04, true))
  f.push(caixa(4.4, 0.14, 0.14, 0x6e7274, { y: H, variacao: 0.04 }))
  for (const sx of [-1, 1]) {
    f.push(caixa(0.85, 0.12, 0.34, 0x7d8284, { x: sx * 2.0, y: H - 0.12, variacao: 0.04 }))
    e.push(caixa(0.7, 0.06, 0.26, 0xffa63c, { x: sx * 2.0, y: H - 0.21, variacao: 0 }))
  }
  return fim(f, e)
}

// Trecho de 4 m de guard-rail: poste e viga em W (duas lâminas), aço galvanizado. Poste na ponta -Z.
function guardrail(rand) {
  const f = []
  f.push(caixa(0.1, 0.8, 0.12, 0x7d8284, { x: -0.04, y: 0.4, z: -1.9, variacao: 0.04 }))
  f.push(caixa(0.04, 0.15, 4, 0x9ea3a3, { x: 0.04, y: 0.72, variacao: 0.03 }))
  f.push(caixa(0.04, 0.15, 4, 0x9ea3a3, { x: 0.04, y: 0.5, variacao: 0.03 }))
  return fim(f, [])
}

// Defensa New Jersey de 4 m: base, flancos em cunha e topo estreito (seção trapezoidal).
function defensa(rand) {
  const f = []
  const conc = 0xb8b1a4
  f.push(caixa(0.62, 0.25, 4, conc, { y: 0.125, variacao: 0.04 }))
  f.push(cunha(0.6, 0.9, 4, mul(conc, 1.03), { y: 0.25, variacao: 0.04 }))
  f.push(caixa(0.2, 0.5, 4, mul(conc, 0.95), { y: 0.8, variacao: 0.04 }))
  return fim(f, [])
}

// Marco quilométrico: pilarete branco com topo em cunha, faixa vermelha e plaquinha escura.
function marcoKm(rand) {
  const f = []
  f.push(caixa(0.2, 0.8, 0.16, 0xe4ddcd, { y: 0.4, variacao: 0.03 }))
  f.push(cunha(0.2, 0.12, 0.16, 0xe4ddcd, { y: 0.8, variacao: 0.03 }))
  f.push(caixa(0.22, 0.16, 0.18, 0xb8372e, { y: 0.66, variacao: 0.03 }))
  f.push(placa(0.15, 0.2, 0x3a3a40, { y: 0.4, z: 0.085 }))
  return fim(f, [])
}

// Placa de curva em chevron amarelo e preto num poste.
function placaSeta(rand) {
  const f = []
  f.push(caixa(0.08, 2.2, 0.08, 0x7d8284, { y: 1.1, z: -0.06, variacao: 0.03 }))
  f.push(caixa(1.2, 0.8, 0.05, 0xe0b020, { y: 1.9, variacao: 0.02 }))
  for (const x of [-0.25, 0.25]) {
    f.push(placa(0.4, 0.1, 0x2a2622, { x: x - 0.05, y: 1.9 + 0.12, z: 0.03, rz: -0.75 }))
    f.push(placa(0.4, 0.1, 0x2a2622, { x: x - 0.05, y: 1.9 - 0.12, z: 0.03, rz: 0.75 }))
  }
  return fim(f, [])
}

// Cerca de madeira de 6 m: dois mourões e três réguas, madeira castigada.
function cerca(rand) {
  const f = []
  const mad = esc(rand, [0x7a6248, 0x6e5a44, 0x85694c])
  for (const sx of [-1, 1]) {
    f.push(caixa(0.14, 1.3, 0.14, mul(mad, 0.9), { z: sx * 2.9, y: 0.65, rz: ent(rand, -0.03, 0.03) }))
  }
  for (const y of [0.4, 0.78, 1.15]) {
    f.push(caixa(0.06, 0.1, 6, mad, { y, x: 0.1, rx: ent(rand, -0.015, 0.015) }))
  }
  return fim(f, [])
}

// Orelhão: cúpula amarela ou azul sobre poste, aberta para +Z, com fundo escuro.
function telefone(rand) {
  const f = []
  const cor = rand() < 0.5 ? 0xe3b81f : 0x2c6db0
  f.push(barra([0, 0, -0.05], [0, 1.2, -0.05], 0.05, 0.07, 4, 0x6e7274, 0.04, true))
  const cupula = tr(pinta(new THREE.SphereGeometry(0.62, 6, 3, 0, PI * 2, 0, PI / 2), cor, 0.05), { y: 1.7, rx: -PI / 2 })
  f.push(cupula)
  f.push(cilindro(0.58, 0.58, 0.04, 6, 0x2b2622, { y: 1.7, z: 0.01, rx: PI / 2, variacao: 0.02 }))
  return fim(f, [])
}

// ----------------------------------------------------------------- vegetação

const VERDES = [0x4f7d3a, 0x5a8a3c, 0x6b8f3f, 0x3f7040, 0x7a9440]

// Árvore de folha larga: tronco marrom e 2–3 copas facetadas sobrepostas.
function arvore(rand) {
  const h = ent(rand, 4, 9)
  const th = h * 0.45, r = h * 0.28
  const f = []
  const verde = esc(rand, VERDES)
  f.push(barra([0, 0, 0], [ent(rand, -0.2, 0.2), th, ent(rand, -0.2, 0.2)], 0.12, 0.26, 5, 0x6b4f35, 0.06, true))
  f.push(bola(r, mul(verde, ent(rand, 0.9, 1.1)), { y: th + r * 0.7, sy: 0.9 }))
  f.push(bola(r * 0.75, mul(verde, ent(rand, 0.85, 1.15)), { x: r * 0.7, y: th + r * 0.3, z: r * 0.2 }))
  if (rand() < 0.7) f.push(bola(r * 0.7, mul(verde, ent(rand, 0.9, 1.2)), { x: -r * 0.6, y: th + r * 0.5, z: -r * 0.3 }))
  return fim(f, [])
}

// Árvore seca e torta: tronco bifurcado em pontas finas, cinza-amarronzado, para o deserto.
function arvoreSeca(rand) {
  const f = []
  const cor = esc(rand, [0x7b6e5e, 0x726659, 0x857866])
  const fork = [ent(rand, 0.1, 0.5), 2.2, ent(rand, -0.2, 0.2)]
  f.push(barra([0, 0, 0], fork, 0.1, 0.26, 5, cor, 0.05, true))
  const ramos = [
    [fork, [1.4, 3.9, 0.4], 0.13], [fork, [-0.9, 3.7, -0.2], 0.11],
    [[0.85, 3.0, 0.25], [2.2, 3.6, 0.1], 0.06], [[-0.45, 2.95, -0.1], [-1.7, 4.3, 0.2], 0.06],
    [fork, [0.5, 4.8, 0.2], 0.08],
  ]
  for (const [a, b, r] of ramos) {
    const j = ent(rand, -0.25, 0.25)
    f.push(pico(a, [b[0] + j, b[1] + j * 0.5, b[2] + j], r, 5, mul(cor, 0.95)))
  }
  return fim(f, [])
}

// Palmeira: tronco levemente curvo em dois lances e 7 folhas caídas.
function palmeira(rand) {
  const f = []
  const H = ent(rand, 6, 9)
  const bx = ent(rand, -0.8, 0.8), bz = ent(rand, -0.3, 0.3)
  const tr0 = 0x8a7456
  const meio = [bx * 0.3, H * 0.5, bz * 0.3], topo = [bx, H, bz]
  f.push(barra([0, 0, 0], meio, 0.17, 0.23, 5, tr0, 0.05, true))
  f.push(barra(meio, topo, 0.12, 0.17, 5, mul(tr0, 0.95), 0.05, true))
  const verde = esc(rand, [0x4e7a34, 0x5f8a3a, 0x58803c])
  const n = 7, off = rand() * PI
  for (let i = 0; i < n; i++) {
    const a = off + (i * 2 * PI) / n + ent(rand, -0.2, 0.2)
    const len = ent(rand, 2.6, 3.3), cx = Math.cos(a), cz = Math.sin(a)
    const M = [topo[0] + cx * len * 0.5, topo[1] + 0.55, topo[2] + cz * len * 0.5]
    const T = [topo[0] + cx * len, topo[1] - ent(rand, 0.4, 1.0), topo[2] + cz * len]
    f.push(folha(topo, M, T, 0.45, mul(verde, ent(rand, 0.9, 1.1))))
  }
  return fim(f, [])
}

// Arbusto baixo: uma esfera facetada ou duas achatadas.
function arbusto(rand) {
  const f = []
  const verde = mul(esc(rand, VERDES), ent(rand, 0.85, 1.05))
  if (rand() < 0.5) {
    f.push(bola(ent(rand, 0.7, 1.0), verde, { y: 0.5, sy: 0.7 }, 1))
  } else {
    f.push(bola(ent(rand, 0.7, 0.9), verde, { x: -0.3, y: 0.45, sy: 0.7 }))
    f.push(bola(ent(rand, 0.55, 0.75), mul(verde, 1.12), { x: 0.4, y: 0.4, z: 0.2, sy: 0.7 }))
  }
  return fim(f, [])
}

// Touceira de capim alto: 4 lâminas finas abertas, oliva e palha.
function capim(rand) {
  const f = []
  const cor = esc(rand, [0x9c9a52, 0xb5a55c, 0x8f9150, 0xa89c5a])
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + ent(rand, -0.5, 0.5), s = ent(rand, 0.3, 0.7)
    f.push(pico([ent(rand, -0.06, 0.06), 0, ent(rand, -0.06, 0.06)],
      [Math.cos(a) * s, ent(rand, 0.9, 1.3), Math.sin(a) * s], 0.06, 3, mul(cor, ent(rand, 0.9, 1.1)), 1, 0.1))
  }
  return fim(f, [])
}

// Cacto colunar com dois braços, para o deserto de Viamão.
function cactus(rand) {
  const f = []
  const cor = esc(rand, [0x5c8a56, 0x55804f, 0x679160])
  const H = ent(rand, 3.4, 4.6)
  f.push(cilindro(0.3, 0.35, H, 6, cor, { y: H / 2 }))
  for (const [sx, yb, alto] of [[-1, H * 0.45, 1.3], [1, H * 0.62, 1.0]]) {
    const ex = sx * 0.85
    f.push(barra([sx * 0.2, yb, 0], [ex, yb, 0], 0.17, 0.17, 5, cor, 0.06, true))
    f.push(barra([ex, yb - 0.17, 0], [ex, yb + alto, 0], 0.16, 0.2, 5, cor))
  }
  return fim(f, [])
}

// Eucalipto: tronco claro altíssimo e copa estreita em três pedaços verticais.
function eucalipto(rand) {
  const f = []
  const H = ent(rand, 12, 18)
  const lean = ent(rand, -0.3, 0.3)
  f.push(barra([0, 0, 0], [lean, H * 0.85, 0], 0.08, 0.3, 5, 0xb6a98f, 0.05, true))
  const verde = esc(rand, [0x6f8d62, 0x5e7d58, 0x7a9468])
  f.push(bola(1.5, verde, { x: lean, y: H * 0.9, sx: 0.85, sy: 2.0, sz: 0.85 }))
  f.push(bola(1.2, mul(verde, 1.1), { x: lean + 0.35, y: H * 0.72, sx: 0.85, sy: 1.8, sz: 0.85 }))
  f.push(bola(1.1, mul(verde, 0.9), { x: lean - 0.3, y: H * 0.58, z: 0.2, sx: 0.85, sy: 1.6, sz: 0.85 }))
  return fim(f, [])
}

// ------------------------------------------------------------ deserto / Viamão

// Barril de óleo com fogo; a chama (emissivo) nasce em y = 0.9 e é separada para o chamador piscar.
function barrilFogo(rand) {
  const f = [], e = []
  f.push(cilindro(0.3, 0.3, 0.9, 8, 0x8c4a2b, { y: 0.45 }))
  f.push(cilindro(0.315, 0.315, 0.08, 8, 0x5e3320, { y: 0.45 }))
  const j = () => ent(rand, -0.05, 0.05)
  e.push(cone(0.26, 0.55, 5, 0xffd24a, { x: j(), y: 0.9 + 0.27, z: j(), rz: j() }))
  e.push(cone(0.2, 0.55, 5, 0xff9328, { x: j(), y: 0.9 + 0.7, z: j(), rx: j() }))
  e.push(cone(0.12, 0.45, 5, 0xe8402a, { x: j(), y: 0.9 + 1.05, z: j(), rz: j() * 2 }))
  return fim(f, e, { chama: { x: 0, y: 0.9, z: 0 } })
}

// Torre de vigia de madeira: pernas abertas, plataforma com guarda-corpo, telhado e holofote.
function torreVigia(rand) {
  const f = [], e = []
  const mad = 0x7a5f44
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    f.push(ripa([sx * 2.0, 0, sz * 2.0], [sx * 1.5, 7, sz * 1.5], 0.25, 0.25, mad))
  }
  for (const sg of [-1, 1]) {
    f.push(caixa(3.4, 0.16, 0.16, mul(mad, 0.85), { y: 3.2, z: sg * 1.75 }))
    f.push(caixa(0.16, 0.16, 3.4, mul(mad, 0.85), { y: 3.2, x: sg * 1.75 }))
  }
  f.push(caixa(3.6, 0.25, 3.6, mul(mad, 1.1), { y: 7.1 }))
  for (const sg of [-1, 1]) {
    f.push(caixa(3.6, 0.55, 0.1, mad, { y: 7.55, z: sg * 1.75 }))
    f.push(caixa(0.1, 0.55, 3.6, mad, { y: 7.55, x: sg * 1.75 }))
  }
  f.push(caixa(3.2, 1.8, 0.1, mul(mad, 0.9), { y: 8.3, z: -1.6 }))
  for (const sx of [-1, 1]) f.push(caixa(0.12, 1.8, 0.12, mad, { x: sx * 1.7, y: 8.3, z: -1.6 }))
  f.push(caixa(3.9, 0.15, 3.9, 0x6d4a35, { y: 9.3, rx: 0.12, variacao: 0.08 }))
  f.push(caixa(0.5, 0.4, 0.6, 0x403a38, { x: 1.0, y: 8.0, z: 1.2 }))
  e.push(caixa(0.4, 0.3, 0.05, 0xfff0b0, { x: 1.0, y: 8.0, z: 1.52, variacao: 0 }))
  return fim(f, e)
}

// Barraco de chapa: caixa torta com telhado enferrujado inclinado, porta escura e remendos.
function barraco(rand) {
  const f = []
  const ferr = esc(rand, [0x8a4b2f, 0x7a4a36, 0x94593a])
  f.push(caixa(4, 2.4, 3, mul(ferr, 1.1), { y: 1.2, rz: ent(rand, -0.03, 0.03), variacao: 0.08 }))
  f.push(caixa(1.6, 1.8, 2.4, mul(ferr, 0.9), { x: 2.5, y: 0.9, variacao: 0.08 }))
  f.push(caixa(4.6, 0.12, 3.8, 0x8a4b2f, { y: 2.65, rx: -0.2, variacao: 0.1 }))
  for (const x of [-1.4, 0, 1.4]) f.push(caixa(0.1, 0.1, 3.9, 0x6d3a28, { x, y: 2.73, rx: -0.2 }))
  f.push(placa(0.9, 1.9, 0x201a1a, { x: -0.6, y: 0.95, z: 1.52 }))
  const remendos = [0x5f8f8a, 0x6a7fa0, 0xa8483a, 0xb59a52]
  for (let i = 0; i < 3; i++) {
    f.push(placa(ent(rand, 0.6, 1.1), ent(rand, 0.5, 0.9), remendos[(i + Math.floor(rand() * 4)) % 4], {
      x: ent(rand, 0.3, 1.6), y: ent(rand, 0.6, 1.9), z: 1.52 + i * 0.002,
    }))
  }
  f.push(ripa([-2.2, 0, 1.7], [-1.9, 2.3, 1.55], 0.1, 0.1, 0x6e5a44))
  return fim(f, [])
}

// Pilha de 4–6 pneus levemente desalinhados.
function pilhaPneus(rand) {
  const f = []
  const n = 4 + Math.floor(rand() * 3)
  for (let i = 0; i < n; i++) {
    f.push(cilindro(0.42, 0.42, 0.28, 6, esc(rand, [0x25221f, 0x2d2926, 0x2a2724]), {
      x: ent(rand, -0.08, 0.08), y: 0.14 + i * 0.28, z: ent(rand, -0.08, 0.08), ry: rand() * PI,
    }))
  }
  f.push(cilindro(0.2, 0.2, 0.02, 6, 0x15130f, { y: n * 0.28 + 0.005 }))
  return fim(f, [])
}

// Sucata: carcaça de carro amassada, caixas soltas e um poste torto.
function sucata(rand) {
  const f = []
  const cores = [0x8a5a3a, 0x6f7a78, 0x9a8b66, 0x7a3d33, 0x77695a]
  f.push(caixa(3.6, 0.8, 1.7, 0x8a5a3a, { y: 0.55, rz: 0.07, ry: 0.15, variacao: 0.08 }))
  f.push(caixa(1.9, 0.55, 1.5, 0x6f7a78, { x: -0.3, y: 1.2, rz: 0.1, ry: 0.15, variacao: 0.08 }))
  f.push(cunha(1.6, 0.5, 1.7, 0x7a3d33, { x: 1.3, y: 0.95, ry: PI / 2 + 0.15 }))
  f.push(cilindro(0.35, 0.35, 0.25, 6, 0x25221f, { x: 1.4, y: 0.35, z: 1.0, rx: PI / 2 }))
  for (let i = 0; i < 4; i++) {
    f.push(caixa(ent(rand, 0.5, 1.3), ent(rand, 0.3, 0.8), ent(rand, 0.5, 1.1), esc(rand, cores), {
      x: ent(rand, -2.2, 2.2), y: ent(rand, 0.2, 0.5), z: ent(rand, -1.4, 1.4) + (i % 2 ? 1.6 : -1.6),
      ry: rand() * PI, rz: ent(rand, -0.2, 0.2),
    }))
  }
  f.push(ripa([-1.8, 0, 1.2], [-1.6, 1.4, 1.0], 0.1, 0.1, 0x6e5a44))
  f.push(ripa([-1.6, 1.4, 1.0], [-0.9, 1.5, 1.2], 0.1, 0.1, 0x6e5a44))
  return fim(f, [])
}

// Tambor de óleo enferrujado, em pé ou deitado.
function tambor(rand) {
  const f = []
  const cor = esc(rand, [0x8c4a2b, 0x3f5f7c, 0x8c3328, 0x4f6f46])
  const deitado = rand() < 0.4
  const o = deitado ? { y: 0.3, rz: PI / 2, ry: rand() * PI } : { y: 0.45 }
  f.push(cilindro(0.3, 0.3, 0.9, 8, cor, o))
  f.push(cilindro(0.315, 0.315, 0.08, 8, mul(cor, 0.7), o))
  return fim(f, [])
}

// Bandeira do RS (verde, vermelho, amarelo) num mastro de madeira; pano com onda embutida e brasão escuro.
function bandeiraRS(rand) {
  const f = []
  f.push(barra([0, 0, 0], [0, 12, 0], 0.06, 0.1, 6, 0x7a6248, 0.05))
  f.push(cone(0.12, 0.3, 4, 0xc9a24a, { y: 12.15, variacao: 0.04 }))
  const x0 = 0.1, x1 = 4.6, n = 6, ph = rand() * 2
  const onda = (x) => 0.35 * Math.sin(x * 1.8 + ph) * Math.min(1, x / 1.5)
  f.push(pano(x0, x1, 10.4, 11.6, n, 0x3f8f4a, onda))
  f.push(pano(x0, x1, 9.2, 10.4, n, 0xb83a30, onda))
  f.push(pano(x0, x1, 8.0, 9.2, n, 0xe0b82a, onda))
  f.push(pano(1.7, 3.0, 9.45, 10.15, 2, 0x3a2a20, onda, 0.012))
  return fim(f, [])
}

// Cruz de beira de estrada em madeira castigada, sobre montículo de pedras.
function cruz(rand) {
  const f = []
  f.push(cone(1.5, 0.6, 6, 0x8a7d60, { y: 0.3 }))
  f.push(caixa(0.22, 2.8, 0.18, 0x6f5a45, { y: 0.4 + 1.4, rz: ent(rand, -0.04, 0.04), variacao: 0.08 }))
  f.push(caixa(1.3, 0.2, 0.16, 0x7d6b54, { y: 0.4 + 2.1, rz: ent(rand, -0.05, 0.05), variacao: 0.08 }))
  f.push(caixa(0.4, 0.25, 0.35, 0x9a9080, { x: 0.6, y: 0.4, z: 0.5, ry: 0.4 }))
  return fim(f, [])
}

// Casebre de morro: 1–2 pavimentos coloridos, telhado de telha de duas águas, janelas e porta.
function casebre(rand) {
  const f = [], e = []
  const cor = esc(rand, [0xc98a9a, 0xd1a34f, 0x4f9a96, 0xd8c27a, 0xd9806a, 0x7fa5c9])
  const w = ent(rand, 4, 6), d = ent(rand, 4, 5.5), hh = 2.7
  const dois = rand() < 0.45
  f.push(caixa(w, hh, d, cor, { y: hh / 2, variacao: 0.05 }))
  let topo = hh, wt = w
  const dt = d
  if (dois) {
    wt = w * ent(rand, 0.8, 1.0)
    f.push(caixa(wt, hh * 0.95, dt, mul(cor, 0.92), { x: ent(rand, -0.4, 0.4), y: hh + hh * 0.475, variacao: 0.05 }))
    topo = hh * 1.95
  }
  f.push(cunha(wt + 0.5, 1.3, dt + 0.5, esc(rand, [0xb5573a, 0xa84f36, 0xc0664a]), { y: topo }))
  f.push(placa(0.9, 1.9, 0x4a3426, { x: ent(rand, -w / 4, w / 4), y: 0.95, z: d / 2 + 0.02 }))
  for (const s of [-1, 1]) {
    if (rand() < 0.35) e.push(placa(0.8, 0.9, 0xffc060, { x: s * w * 0.32, y: 1.7, z: d / 2 + 0.03 }))
    else f.push(placa(0.8, 0.9, 0x39414b, { x: s * w * 0.32, y: 1.7, z: d / 2 + 0.02 }))
    if (dois) f.push(placa(0.8, 0.9, 0x39414b, { x: s * wt * 0.3, y: hh + 1.4, z: dt / 2 + 0.02 }))
  }
  return fim(f, e)
}

// ------------------------------------------------------------------- placas

// Pórtico enferrujado de Viamão: duas pernas treliçadas, viga treliçada e painel verde militar pendurado.
// `painel` = centro do quad de texto (frente para +Z), pouco à frente do fundo verde.
function porticoViamao(rand) {
  const f = []
  const ferr = 0x8a553a
  const cx = 11, Hleg = 8.6
  for (const sx of [-1, 1]) {
    const xl = sx * cx - 0.6, xr = sx * cx + 0.6
    f.push(caixa(0.22, Hleg, 0.22, ferr, { x: xl, y: Hleg / 2 }))
    f.push(caixa(0.22, Hleg, 0.22, ferr, { x: xr, y: Hleg / 2 }))
    const n = 5, passo = Hleg / n
    for (let i = 0; i < n; i++) {
      const a = i % 2 ? xr : xl, b = i % 2 ? xl : xr
      f.push(ripa([a, i * passo, 0], [b, (i + 1) * passo, 0], 0.14, 0.14, mul(ferr, 0.9)))
    }
  }
  f.push(caixa(23.6, 0.22, 0.22, ferr, { y: 8.7 }))
  f.push(caixa(23.6, 0.22, 0.22, ferr, { y: 10.0 }))
  const m = 8, passoX = 23.6 / m
  for (let i = 0; i < m; i++) {
    const xa = -11.8 + i * passoX, xb = xa + passoX
    f.push(ripa(i % 2 ? [xa, 10.0, 0] : [xa, 8.7, 0], i % 2 ? [xb, 8.7, 0] : [xb, 10.0, 0], 0.14, 0.14, mul(ferr, 0.9)))
  }
  const L = 9, A = 3.2, yc = 6.3
  f.push(caixa(L + 0.5, A + 0.5, 0.16, 0x6a3f2c, { y: yc, z: -0.04 }))
  f.push(caixa(L + 0.3, A + 0.3, 0.2, 0x4f5f43, { y: yc, variacao: 0.03 }))
  for (const sx of [-1, 1]) f.push(caixa(0.12, 1.2, 0.12, ferr, { x: sx * 3.5, y: 8.4 }))
  return fim(f, [], { painel: { largura: L, altura: A, x: 0, y: yc, z: 0.11 } })
}

// Placa verde de rodovia sobre dois postes; o quad de texto vai por cima do fundo verde.
function placaRodovia(rand) {
  const f = []
  const L = 4.5, A = 2.2, yc = 5.0
  f.push(caixa(L + 0.3, A + 0.3, 0.08, 0xdcd8cc, { y: yc, z: -0.01, variacao: 0.02 }))
  f.push(caixa(L + 0.2, A + 0.2, 0.1, 0x2a6a4e, { y: yc, variacao: 0.03 }))
  for (const sx of [-1, 1]) f.push(caixa(0.14, 6.2, 0.14, 0x8c9090, { x: sx * 1.6, y: 3.1, z: -0.15 }))
  for (const y of [yc - 0.7, yc + 0.7]) f.push(caixa(3.4, 0.08, 0.08, 0x8c9090, { y, z: -0.1 }))
  return fim(f, [], { painel: { largura: L, altura: A, x: 0, y: yc, z: 0.06 } })
}

// Outdoor 8×4 m numa estrutura de treliça, com passarela e refletores acesos.
function outdoor(rand) {
  const f = [], e = []
  const L = 8, A = 4, yc = 5.0
  f.push(caixa(L + 0.4, A + 0.4, 0.3, 0xc9c4b8, { y: yc, variacao: 0.03 }))
  for (const sx of [-1, 1]) f.push(caixa(0.4, 5.0, 0.4, 0x6e7274, { x: sx * 2.8, y: 2.5, z: -0.35 }))
  f.push(ripa([-2.8, 0.2, -0.35], [2.8, 3.0, -0.35], 0.12, 0.12, 0x6e7274))
  f.push(ripa([2.8, 0.2, -0.35], [-2.8, 3.0, -0.35], 0.12, 0.12, 0x6e7274))
  f.push(caixa(5.6, 0.2, 0.2, 0x6e7274, { y: 3.0, z: -0.35 }))
  f.push(caixa(L + 0.4, 0.12, 1.0, 0x7d8284, { y: 2.75, z: 0.5 }))
  for (const x of [-2.5, 0, 2.5]) {
    f.push(caixa(0.1, 0.1, 1.2, 0x6e7274, { x, y: 7.45, z: 0.7 }))
    f.push(caixa(0.4, 0.15, 0.3, 0x6e7274, { x, y: 7.45, z: 1.3 }))
    e.push(caixa(0.35, 0.08, 0.25, 0xffe2a0, { x, y: 7.35, z: 1.3, variacao: 0 }))
  }
  return fim(f, e, { painel: { largura: L, altura: A, x: 0, y: yc, z: 0.16 } })
}

// -------------------------------------------------------------------- morros

/**
 * Morro de fundo, baratíssimo: um perfil girado em N lados (cada anel é
 * [fração do raio, fração da altura]) com os vértices sacudidos pelo `rand`.
 * A saia desce abaixo do chão pra esconder a emenda com o terreno inclinado.
 * `topo` fecha a crista chata (mesa) em vez de terminar em ponta.
 * `cor(t, rand)` devolve a cor de uma face a t = 0 (pé) … 1 (cume).
 */
function morroGirado(rand, { raio, alt, lados, perfil, topo, tremor, cor }) {
  const SAIA = 16
  const aneis = perfil.map(([fr, fa], k) => {
    const y = fa < 0 ? fa * SAIA : fa * alt
    const ring = []
    for (let i = 0; i < lados; i++) {
      const a = (i / lados) * 2 * PI + ent(rand, -0.12, 0.12)
      const r = raio * fr * (1 + ent(rand, -tremor, tremor))
      ring.push([Math.cos(a) * r, y + (fa > 0 ? ent(rand, -0.05, 0.05) * alt : 0), Math.sin(a) * r])
    }
    return ring
  })
  const pos = [], col = []
  const c = new THREE.Color()
  const face = (a, b, d) => {
    pos.push(...a, ...b, ...d)
    const tt = Math.max(0, Math.min(1, (a[1] + b[1] + d[1]) / 3 / alt))
    c.set(cor(tt, rand))
    for (let q = 0; q < 3; q++) col.push(c.r, c.g, c.b)
  }
  for (let k = 0; k < aneis.length - 1; k++) {
    for (let i = 0; i < lados; i++) {
      const j = (i + 1) % lados
      const A = aneis[k][i], B = aneis[k][j], C = aneis[k + 1][j], D = aneis[k + 1][i]
      face(A, D, B); face(B, D, C)
    }
  }
  const ult = aneis[aneis.length - 1]
  const T = [0, topo ? ult[0][1] : alt, 0]
  for (let i = 0; i < lados; i++) face(ult[i], T, ult[(i + 1) % lados])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

const _cA = new THREE.Color(), _cB = new THREE.Color()
const degrade = (a, b, t) => _cA.set(a).lerp(_cB.set(b), t).getHex()

// Morro com mata (Porto Alegre, a volta): arredondado, verde escuro embaixo e mais claro no cume.
function morroMata(rand) {
  const raio = ent(rand, 55, 95), alt = ent(rand, 26, 52)
  const base = esc(rand, [0x3b6a3c, 0x45733a, 0x3a6340])
  const topo = mul(base, 1.35)
  const g = morroGirado(rand, {
    raio, alt, lados: 8, tremor: 0.16,
    perfil: [[1.18, -1], [1, 0], [0.74, 0.3], [0.44, 0.66], [0.16, 0.92]],
    cor: (tt, r) => mul(degrade(base, topo, tt), ent(r, 0.86, 1.1)),
  })
  return { fosco: g, emissivo: null }
}

// Morro seco do deserto de Viamão: metade mesa de rocha (cume chato, degraus ocre e ferrugem), metade pelado.
function morroSeco(rand) {
  const raio = ent(rand, 45, 85), alt = ent(rand, 24, 48)
  const mesa = rand() < 0.6
  const faixas = [0xb98a55, 0x9a5f3c, 0xc9a875, 0xa8703f]
  const g = morroGirado(rand, {
    raio, alt, lados: 8, tremor: mesa ? 0.1 : 0.18, topo: mesa,
    perfil: mesa
      ? [[1.2, -1], [1, 0], [0.9, 0.3], [0.7, 0.34], [0.64, 0.74], [0.5, 0.78], [0.46, 1]]
      : [[1.2, -1], [1, 0], [0.7, 0.34], [0.4, 0.7], [0.12, 0.94]],
    cor: (tt, r) => mul(faixas[Math.min(3, Math.floor(tt * 4.2))], ent(r, 0.9, 1.08)),
  })
  return { fosco: g, emissivo: null }
}

// ------------------------------------------------------------------ catálogo

const FABRICAS = {
  predio, predioAlto, gasometro, ponte, viaduto, muro, galpao, posto,
  monumentoCuia, lacador, igreja, caixaDagua,
  poste, posteLuz, guardrail, defensa, marcoKm, placaSeta, cerca, telefone,
  arvore, arvoreSeca, palmeira, arbusto, capim, cactus, eucalipto,
  barrilFogo, torreVigia, barraco, pilhaPneus, sucata, tambor, bandeiraRS, cruz, casebre,
  porticoViamao, placaRodovia, outdoor,
  morroMata, morroSeco,
}

/** Troca Math.random pelo `rand` durante a fábrica (o geo.js sorteia a variação de cor com ele). */
function determinista(fabrica) {
  return (rand = rnd(1), opts = {}) => {
    const original = Math.random
    Math.random = rand
    try {
      return fabrica(rand, opts || {})
    } finally {
      Math.random = original
    }
  }
}

export const PROPS = Object.fromEntries(
  Object.entries(FABRICAS).map(([nome, fn]) => [nome, determinista(fn)]),
)

/** Altura aproximada (m) de cada prop, pra limites de culling. */
export const ALTURA_PROP = {
  predio: 32, predioAlto: 62, gasometro: 101, ponte: 15.3, viaduto: 8.5, muro: 2.7, galpao: 9, posto: 9.6,
  monumentoCuia: 14, lacador: 6.3, igreja: 16.2, caixaDagua: 14.7,
  poste: 9.5, posteLuz: 10.5, guardrail: 0.8, defensa: 1.1, marcoKm: 0.9, placaSeta: 2.3, cerca: 1.3, telefone: 2.3,
  arvore: 8, arvoreSeca: 5, palmeira: 9, arbusto: 1.2, capim: 1.2, cactus: 4.6, eucalipto: 17,
  barrilFogo: 2.2, torreVigia: 9.6, barraco: 3.2, pilhaPneus: 1.7, sucata: 2.0, tambor: 0.9, bandeiraRS: 12.4, cruz: 3.2, casebre: 7,
  porticoViamao: 10.2, placaRodovia: 6.3, outdoor: 7.6,
  morroMata: 52, morroSeco: 48,
}
