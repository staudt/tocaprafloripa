import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Kit de geometria: tudo é construído em código, com cor por vértice, para que
 * o cenário inteiro caia em pouquíssimos materiais (um fosco, um emissivo).
 */

const _c = new THREE.Color()
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _v = new THREE.Vector3()

/** Pinta uma geometria inteira com uma cor (como atributo de vértice). */
export function pinta(g, cor, variacao = 0) {
  const n = g.attributes.position.count
  const arr = new Float32Array(n * 3)
  _c.set(cor)
  const base = [_c.r, _c.g, _c.b]
  if (variacao > 0) {
    // varia por face (3 vértices) para dar graça ao flat shading
    for (let i = 0; i < n; i += 3) {
      const d = 1 + (Math.random() - 0.5) * variacao
      for (let k = 0; k < 3; k++) {
        arr[(i + k) * 3 + 0] = base[0] * d
        arr[(i + k) * 3 + 1] = base[1] * d
        arr[(i + k) * 3 + 2] = base[2] * d
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      arr[i * 3 + 0] = base[0]; arr[i * 3 + 1] = base[1]; arr[i * 3 + 2] = base[2]
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
  return g
}

/** Pinta só as faces cujo centro está acima de certo Y (p.ex. topo de árvore). */
export function pintaFaixa(g, corBaixo, corCima, yCorte) {
  const pos = g.attributes.position
  const n = pos.count
  const arr = new Float32Array(n * 3)
  const a = new THREE.Color(corBaixo), b = new THREE.Color(corCima)
  for (let i = 0; i < n; i++) {
    const c = pos.getY(i) > yCorte ? b : a
    arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
  return g
}

/** Aplica translação/rotação/escala direto nos vértices. */
export function tr(g, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  _e.set(rx, ry, rz, 'YXZ')
  _q.setFromEuler(_e)
  _m.compose(_v.set(x, y, z), _q, new THREE.Vector3(sx, sy, sz))
  g.applyMatrix4(_m)
  return g
}

export function caixa(w, h, d, cor, opts) {
  return tr(pinta(new THREE.BoxGeometry(w, h, d), cor, opts?.variacao ?? 0.06), opts)
}

export function cilindro(rt, rb, h, seg, cor, opts) {
  return tr(pinta(new THREE.CylinderGeometry(rt, rb, h, seg, 1), cor, opts?.variacao ?? 0.06), opts)
}

export function cone(r, h, seg, cor, opts) {
  return tr(pinta(new THREE.ConeGeometry(r, h, seg), cor, opts?.variacao ?? 0.08), opts)
}

export function esfera(r, w, h, cor, opts) {
  return tr(pinta(new THREE.IcosahedronGeometry(r, 1), cor, opts?.variacao ?? 0.07), opts)
}

export function placa(w, h, cor, opts) {
  return tr(pinta(new THREE.PlaneGeometry(w, h), cor, 0), opts)
}

/** Prisma triangular deitado — bom pra telhados, rampas, morrinhos. */
export function cunha(w, h, d, cor, opts) {
  const g = new THREE.BufferGeometry()
  const hw = w / 2, hd = d / 2
  const v = [
    // frente
    -hw, 0, hd, hw, 0, hd, 0, h, hd,
    // trás
    hw, 0, -hd, -hw, 0, -hd, 0, h, -hd,
    // lado esq (anti-horário visto de fora)
    -hw, 0, -hd, 0, h, hd, 0, h, -hd, -hw, 0, -hd, -hw, 0, hd, 0, h, hd,
    // lado dir
    hw, 0, hd, 0, h, -hd, 0, h, hd, hw, 0, hd, hw, 0, -hd, 0, h, -hd,
    // base
    -hw, 0, -hd, hw, 0, -hd, hw, 0, hd, -hw, 0, -hd, hw, 0, hd, -hw, 0, hd,
  ]
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return tr(pinta(g, cor, opts?.variacao ?? 0.06), opts)
}

/** Junta várias geometrias coloridas numa só. */
export function junta(lista) {
  const limpas = lista.filter(Boolean).map((g) => {
    if (g.index) g = g.toNonIndexed()
    // garante os mesmos atributos em todas
    for (const k of Object.keys(g.attributes)) {
      if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k)
    }
    if (!g.attributes.normal) g.computeVertexNormals()
    if (!g.attributes.color) pinta(g, 0xffffff)
    return g
  })
  if (!limpas.length) return null
  const m = mergeGeometries(limpas, false)
  limpas.forEach((g) => g.dispose?.())
  return m
}

/** Materiais compartilhados por todo o cenário. */
export function materiais() {
  return {
    fosco: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    emissivo: new THREE.MeshBasicMaterial({ vertexColors: true }),
    foscoFrenteEVerso: new THREE.MeshLambertMaterial({
      vertexColors: true, flatShading: true, side: THREE.DoubleSide,
    }),
  }
}

/** Ruído determinístico 1D, pra cenário repetível entre execuções. */
export function rnd(semente) {
  let s = semente >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
