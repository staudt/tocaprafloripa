import * as THREE from 'three'
import { placa, junta, pinta, tr } from './geo.js'

/**
 * Ferramentas de modelagem que o props.js e os marcos (src/world/marcos/) usam:
 * barras e ripas entre dois pontos, pano ondulado, janelas acesas, e o `fim`
 * que junta tudo no formato { fosco, emissivo } das fábricas.
 */

const PI = Math.PI

// ---------------------------------------------------------------- utilitários

export const ent = (rand, a, b) => a + rand() * (b - a)
export const esc = (rand, lista) => lista[Math.floor(rand() * lista.length) % lista.length]

/** Escurece/clareia uma cor hex multiplicando os canais. */
export function mul(cor, k) {
  const r = Math.min(255, Math.round(((cor >> 16) & 255) * k))
  const g = Math.min(255, Math.round(((cor >> 8) & 255) * k))
  const b = Math.min(255, Math.round((cor & 255) * k))
  return (r << 16) | (g << 8) | b
}

const _Y = new THREE.Vector3(0, 1, 0)
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])

/** Deita uma geometria vertical (centrada na origem) ao longo do segmento a→b. */
export function orienta(g, a, b) {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_Y, dir))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  return g
}

/** Cilindro entre dois pontos (rt no ponto b, rb no ponto a). */
export function barra(a, b, rt, rb, seg, cor, variacao = 0.06, aberto = false) {
  const g = new THREE.CylinderGeometry(rt, rb, dist(a, b), seg, 1, aberto)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Ripa (caixa fina) entre dois pontos. */
export function ripa(a, b, w, d, cor, variacao = 0.06) {
  const g = new THREE.BoxGeometry(w, dist(a, b), d)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Cone com a base em a e a ponta em b (achatável em z antes de orientar). */
export function pico(a, b, r, seg, cor, achata = 1, variacao = 0.08) {
  const g = new THREE.ConeGeometry(r, dist(a, b), seg)
  if (achata !== 1) g.scale(1, 1, achata)
  return orienta(pinta(g, cor, variacao), a, b)
}

/** Icosaedro baixo (detalhe 0 = 20 tris) para copas e arbustos. */
export function bola(r, cor, o, detalhe = 0) {
  return tr(pinta(new THREE.IcosahedronGeometry(r, detalhe), cor, o?.variacao ?? 0.07), o)
}

/** Folha de palmeira: losango dobrado em V com ponta caída, dupla face (8 tris). */
export function folha(B, M, T, w, cor) {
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
export function pano(x0, x1, y0, y1, n, cor, onda, dz = 0) {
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
export function janelasAcesas(rand, saida, w, h, d, p, passo = 2.6, y0 = 4.2) {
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

export const fim = (f, e, extra) => ({ fosco: junta(f), emissivo: junta(e), ...extra })

