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
const NPTS = 10              // pontos de controle do chão por estação (5 de cada lado)
const LARG_CHAO = 620        // vai longe e vira coxilha, pra não aparecer a borda
const ALTURA_MORROS = 46     // m, crista dos morros no anel de fora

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

// ---------------------------------------------------------------- relevo

/** Quanto uma zona vale perto da fronteira: mistura suave com a vizinha, pra não virar degrau. */
const FADE_ZONA = 260
function mistura(etapa, s, campo, padrao) {
  const z = etapa.zonas
  let i = 0
  while (i < z.length - 1 && s >= z[i].ate) i++
  const v = (k) => z[k][campo] ?? padrao
  const suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
  if (i > 0 && s - z[i - 1].ate < FADE_ZONA) {
    return v(i - 1) + (v(i) - v(i - 1)) * suave((s - z[i - 1].ate + FADE_ZONA) / (2 * FADE_ZONA))
  }
  if (i < z.length - 1 && z[i].ate - s < FADE_ZONA) {
    return v(i) + (v(i + 1) - v(i)) * suave((s - (z[i].ate - FADE_ZONA)) / (2 * FADE_ZONA))
  }
  return v(i)
}

/** ondulação suave do terreno (m), diferente de cada lado (0 = esq, 1 = dir) */
const relevo = (s, lado) =>
  Math.sin(s * 0.0017 + lado * 2.1) * 3.4 +
  Math.sin(s * 0.00061 + lado * 5.7) * 9.0 +
  Math.sin(s * 0.0043 + lado * 1.3) * 1.1

/**
 * Morros do fundo, 0..1: cristas arredondadas, mais altas e mais estreitas que o
 * relevo comum, pra recortar o horizonte. Só mexem nos anéis de fora do chão.
 */
const morros = (s, lado) => {
  const a = Math.sin(s * 0.0029 + lado * 1.9) * 0.5 + 0.5
  const b = Math.sin(s * 0.0071 + lado * 4.3 + 1.2) * 0.5 + 0.5
  return Math.pow(a, 2.2) * (0.55 + 0.45 * b)
}

/**
 * Pontos de controle do chão de um lado da pista: [distância lateral, desnível].
 * O desnível é relativo à altura do eixo da pista (Y). É a única fonte de verdade
 * do terreno: a malha do chão e `alturaDoChao` leem daqui.
 *
 * Do lado de dentro de uma curva fechada, os desvios de 600 m passam do centro da
 * curva e a malha se dobra (vira uma lasca comprida no horizonte). Então, dali pra
 * fora, o chão é espremido pra caber em ~70 % do raio, e o morro encolhe junto.
 */
function perfilChao(etapa, s, hw, lado, k) {
  const ac = zonaEm(etapa, s).acostamento ?? 4.5
  const rel = relevo(s, lado) * mistura(etapa, s, 'relevo', 1)
  const mor = morros(s, lado) * mistura(etapa, s, 'morros', 0.5) * ALTURA_MORROS
  const o = hw + ac
  const pts = [
    [hw, 0],
    [o, -0.16],
    [o + 30, rel * 0.22],
    [o + 170, rel * 1.5 + mor * 0.06],
    [o + 330, rel * 2.6 + mor * 0.3],
    [LARG_CHAO, rel * 4.2 + mor],
  ]
  const dentro = lado === 1 ? k > 0 : k < 0
  if (dentro && Math.abs(k) > 1e-5) {
    const d0 = o + 30
    const dmax = Math.max(0.7 / Math.abs(k), d0 + 12)
    const g = Math.min(1, (dmax - d0) / (LARG_CHAO - d0))
    if (g < 1) {
      const hg = Math.pow(g, 0.75)
      for (let i = 3; i < pts.length; i++) {
        pts[i][0] = d0 + (pts[i][0] - d0) * g
        pts[i][1] *= hg
      }
    }
  }
  return pts
}

/**
 * Altura do terreno (m) em (s, lateral) RELATIVA à altura do eixo da pista, ou
 * seja, 0 em cima do asfalto. Quem assenta cenário no chão soma isto ao `fr.y`.
 * `lateral` < 0 é a esquerda, > 0 a direita (mesma convenção do cenário).
 */
export function alturaDoChao(track, etapa, s, lateral) {
  const d = Math.abs(lateral)
  const pts = perfilChao(etapa, s, track.meiaLargura(s), lateral < 0 ? 0 : 1, track.curvaturaEm(s))
  if (d <= pts[0][0]) return 0
  for (let i = 1; i < pts.length; i++) {
    if (d <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
      return y0 + ((y1 - y0) * (d - x0)) / (x1 - x0)
    }
  }
  return pts[pts.length - 1][1]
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
      const esq = perfilChao(etapa, s, hw, 0, fr.curvatura)
      const dir = perfilChao(etapa, s, hw, 1, fr.curvatura)
      // da borda de fora pra dentro à esquerda, depois de dentro pra fora à direita
      const pts = [
        ...esq.slice(1).reverse().map(([d, h]) => [-d, Y + h]),
        ...dir.slice(1).map(([d, h]) => [d, Y + h]),
      ]
      for (const [off, yy] of pts) {
        cha.pos.push(X + rx * off, yy, Z + rz * off)
        const d = 1 + (rand() - 0.5) * 0.09
        cha.col.push(cor.r * d, cor.g * d, cor.b * d)
      }
      if (k > 0) {
        const b = k * NPTS, p = b - NPTS
        for (let q = 0; q < NPTS - 1; q++) {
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
