import * as THREE from 'three'
import { DS } from './track.js'
import { rnd } from './geo.js'

/**
 * Transforma a Track em malhas: asfalto, acostamento e terreno.
 * O asfalto é uma fita com UV ao longo de s — a faixa é textura rolando em UV,
 * nunca geometria, então não cintila.
 * A malha é fatiada em pedaços de CHUNK metros, com uma estação de sobreposição
 * pra costurar, e cada pedaço vira um Mesh (frustum culling de graça).
 */

const CHUNK = 600
const LARG_CHAO = 620        // vai longe e vira coxilha, pra não aparecer a borda

// ---------------------------------------------------------------- texturas

function texturaFaixas({ fundo = '#3f3a4c', linha = '#f6f1e6', faixas = 3 }) {
  const W = 256, H = 256
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = fundo; c.fillRect(0, 0, W, H)
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
    c.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }
  const lw = Math.max(2, W * 0.013)
  c.fillStyle = linha
  c.fillRect(W * 0.035, 0, lw, H)
  c.fillRect(W * 0.965 - lw, 0, lw, H)
  for (let i = 1; i < faixas; i++) {
    const u = W * (0.035 + (0.93 * i) / faixas)
    c.fillRect(u - lw / 2, 0, lw, H * 0.4)
  }
  return finaliza(cv)
}

function texturaTerra() {
  const W = 256, H = 256
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = '#9c6c47'; c.fillRect(0, 0, W, H)
  for (let i = 0; i < 1100; i++) {
    const a = Math.random() * 0.22
    c.fillStyle = Math.random() > 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,222,172,${a})`
    c.fillRect(Math.random() * W, Math.random() * H, 6 + Math.random() * 44, 2 + Math.random() * 4)
  }
  c.fillStyle = 'rgba(0,0,0,0.14)'
  c.fillRect(W * 0.26, 0, W * 0.11, H)
  c.fillRect(W * 0.62, 0, W * 0.11, H)
  return finaliza(cv)
}

function finaliza(cv) {
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = THREE.ClampToEdgeWrapping
  t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---------------------------------------------------------------- zonas

export function zonaEm(etapa, s) {
  const z = etapa.zonas
  for (let i = 0; i < z.length; i++) if (s < z[i].ate) return z[i]
  return z[z.length - 1]
}

const _cA = new THREE.Color(), _cB = new THREE.Color()

/** cor do chão com transição suave entre zonas vizinhas */
function corTerreno(etapa, s, out) {
  const z = etapa.zonas
  let i = 0
  while (i < z.length - 1 && s >= z[i].ate) i++
  out.set(z[i].chao)
  const ini = i === 0 ? 0 : z[i - 1].ate
  const FADE = 160
  if (i > 0 && s - ini < FADE) {
    _cB.set(z[i - 1].chao)
    out.lerp(_cB, 1 - (s - ini) / FADE)
  }
  return out
}

// ---------------------------------------------------------------- construção

export function constroiPista(track, etapa) {
  const grupo = new THREE.Group()
  grupo.name = 'pista'

  const texAsf = texturaFaixas({ fundo: '#413c4e', linha: '#f6f1e6', faixas: 3 })
  const texTerra = texturaTerra()
  const matAsfalto = new THREE.MeshLambertMaterial({ map: texAsf })
  const matTerra = new THREE.MeshLambertMaterial({ map: texTerra })
  const matChao = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const matAcost = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })

  const rand = rnd(etapa.semente ?? 7)
  const fr = {}
  const cor = new THREE.Color()

  const relevo = (s, lado) =>
    Math.sin(s * 0.0017 + lado * 2.1) * 3.4 +
    Math.sin(s * 0.00061 + lado * 5.7) * 9.0 +
    Math.sin(s * 0.0043 + lado * 1.3) * 1.1

  const nEstacoes = track.n - 1
  const porChunk = Math.max(2, Math.round(CHUNK / DS))
  const nChunks = Math.ceil(nEstacoes / porChunk)

  for (let ic = 0; ic < nChunks; ic++) {
    const i0 = Math.max(0, ic * porChunk - 1)   // -1 costura com o pedaço anterior
    const i1 = Math.min(nEstacoes, (ic + 1) * porChunk)
    if (i1 - i0 < 2) continue

    const asf = { pos: [], uv: [], idx: [] }
    const aco = { pos: [], col: [], idx: [] }
    const cha = { pos: [], col: [], idx: [] }

    const zona = zonaEm(etapa, (i0 + 1) * DS)
    let k = 0

    for (let i = i0; i <= i1; i++, k++) {
      const s = i * DS
      const z = zonaEm(etapa, s)
      track.getFrame(s, fr)
      const hw = track.meiaLargura(s)
      const ac = z.acostamento ?? 4.5
      const rx = fr.rightX, rz = fr.rightZ
      const X = fr.x, Y = fr.y, Z = fr.z

      // -------- asfalto --------
      asf.pos.push(X - rx * hw, Y, Z - rz * hw, X + rx * hw, Y, Z + rz * hw)
      const v = s / (zona.terra ? 14 : 9)
      asf.uv.push(0, v, 1, v)
      if (k > 0) {
        const b = k * 2, p = b - 2
        asf.idx.push(p, p + 1, b, p + 1, b + 1, b)
      }

      // -------- acostamento --------
      corTerreno(etapa, s, cor); cor.offsetHSL(0, -0.06, -0.05)
      const o = hw + ac
      aco.pos.push(
        X - rx * hw, Y - 0.01, Z - rz * hw,
        X - rx * o, Y - 0.16, Z - rz * o,
        X + rx * hw, Y - 0.01, Z + rz * hw,
        X + rx * o, Y - 0.16, Z + rz * o,
      )
      for (let q = 0; q < 4; q++) aco.col.push(cor.r, cor.g, cor.b)
      if (k > 0) {
        const b = k * 4, p = b - 4
        // esquerda: interno(0) -> externo(1), ordem invertida pra normal pra cima
        aco.idx.push(p + 1, p + 0, b + 1, p + 0, b + 0, b + 1)
        // direita: interno(2) -> externo(3)
        aco.idx.push(p + 2, p + 3, b + 2, p + 3, b + 3, b + 2)
      }

      // -------- chão --------
      corTerreno(etapa, s, cor)
      const o2 = o + 30
      const o3 = o + 170
      const rl = relevo(s, 0) * (z.relevo ?? 1)
      const rr = relevo(s, 1) * (z.relevo ?? 1)
      const pts = [
        [-LARG_CHAO, Y + rl * 4.2], [-o3, Y + rl * 1.5], [-o2, Y + rl * 0.22], [-o, Y - 0.16],
        [o, Y - 0.16], [o2, Y + rr * 0.22], [o3, Y + rr * 1.5], [LARG_CHAO, Y + rr * 4.2],
      ]
      for (const [off, yy] of pts) {
        cha.pos.push(X + rx * off, yy, Z + rz * off)
        const d = 1 + (rand() - 0.5) * 0.09
        cha.col.push(cor.r * d, cor.g * d, cor.b * d)
      }
      if (k > 0) {
        const b = k * 8, p = b - 8
        for (let q = 0; q < 7; q++) {
          cha.idx.push(p + q, p + q + 1, b + q, p + q + 1, b + q + 1, b + q)
        }
      }
    }

    const asfMesh = malha(asf, zona.terra ? matTerra : matAsfalto, true)
    if (asfMesh) { asfMesh.renderOrder = 1; grupo.add(asfMesh) }
    const acoMesh = malha(aco, matAcost, false)
    if (acoMesh) grupo.add(acoMesh)
    const chaMesh = malha(cha, matChao, false)
    if (chaMesh) { chaMesh.renderOrder = 0; grupo.add(chaMesh) }
  }

  grupo.userData.dispose = () => {
    grupo.traverse((o) => o.geometry?.dispose())
    texAsf.dispose(); texTerra.dispose()
    matAsfalto.dispose(); matTerra.dispose(); matChao.dispose(); matAcost.dispose()
  }
  return grupo
}

function malha(d, mat, comUv) {
  if (!d.idx.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3))
  if (comUv) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2))
  if (d.col?.length) g.setAttribute('color', new THREE.Float32BufferAttribute(d.col, 3))
  g.setIndex(d.idx)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const m = new THREE.Mesh(g, mat)
  m.matrixAutoUpdate = false
  return m
}
