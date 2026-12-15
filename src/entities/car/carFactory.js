import * as THREE from 'three'
import { pinta, tr, junta, caixa, cilindro } from '../../world/geo.js'

/**
 * Peças comuns a todos os carros. Convenção local do modelo:
 *   nariz em -Z, traseira em +Z, +X é a direita, chão em y = 0.
 */

// ---------------------------------------------------------------- materiais

let _mats = null
export function matsCarro() {
  if (_mats) return _mats
  _mats = {
    lata: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    vidro: new THREE.MeshLambertMaterial({
      color: 0x2b2440, flatShading: true, transparent: true, opacity: 0.93,
      side: THREE.DoubleSide,
    }),
    luz: new THREE.MeshBasicMaterial({ vertexColors: true }),
    sombra: null, // preenchido abaixo
  }
  _mats.sombra = new THREE.MeshBasicMaterial({
    map: texturaSombra(), transparent: true, depthWrite: false,
    opacity: 0.55, color: 0x2a1030, fog: false,
  })
  return _mats
}

function texturaSombra() {
  const S = 128
  const cv = document.createElement('canvas')
  cv.width = cv.height = S
  const c = cv.getContext('2d')
  const g = c.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2)
  g.addColorStop(0, 'rgba(0,0,0,0.85)')
  g.addColorStop(0.55, 'rgba(0,0,0,0.42)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = g
  c.fillRect(0, 0, S, S)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Textura de texto com fundo transparente (emblemas, letreiros). */
export function texturaTexto(itens, { w = 512, h = 128, bg = null } = {}) {
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = h
  const c = cv.getContext('2d')
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h) }
  for (const it of itens) {
    c.save()
    c.fillStyle = it.cor ?? '#e8e2d8'
    c.font = `${it.estilo ?? ''} ${it.tam ?? 48}px ${it.fonte ?? '"Arial Black", Impact, sans-serif'}`
    c.textAlign = it.align ?? 'center'
    c.textBaseline = 'middle'
    if (it.espaco) c.letterSpacing = `${it.espaco}px`
    c.globalAlpha = it.alpha ?? 1
    // Encolhe a fonte até a linha caber na largura útil. Sem isso o texto
    // das placas de rodovia e dos outdoors era cortado nas beiradas.
    const util = (it.largura ?? 0.92) * w
    let tam = it.tam ?? 48
    for (let i = 0; i < 8 && c.measureText(it.txt).width > util; i++) {
      tam *= Math.max(0.72, util / c.measureText(it.txt).width)
      c.font = `${it.estilo ?? ''} ${tam}px ${it.fonte ?? '"Arial Black", Impact, sans-serif'}`
    }
    c.fillText(it.txt, it.x * w, it.y * h)
    c.restore()
  }
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// ---------------------------------------------------------------- loft

/**
 * Secção transversal do corpo: 12 pontos, fechada, no plano XY.
 *   hw = meia-largura na cintura, tw = meia-largura no teto
 *   yb = base, ys = linha de cintura, yt = topo
 */
export function anel({ hw, tw, yb, ys, yt }) {
  const sub = yb + (ys - yb) * 0.22
  const alto = ys + (yt - ys) * 0.58
  return [
    [0, yb], [hw * 0.74, yb], [hw, sub], [hw, ys], [tw, alto], [tw * 0.88, yt],
    [0, yt],
    [-tw * 0.88, yt], [-tw, alto], [-hw, ys], [-hw, sub], [-hw * 0.74, yb],
  ]
}

/**
 * Constrói a carroceria costurando secções ao longo de Z (do nariz pra trás)
 * e tampando as duas pontas. Resulta facetado — é o que a gente quer.
 */
export function corpo(secoes, cor, { variacao = 0.05, semTampaTras = false } = {}) {
  const aneis = secoes.map((s) => ({ z: s.z, p: anel(s) }))
  const N = 12
  const pos = []

  const pt = (a, i) => [a.p[i][0], a.p[i][1], a.z]
  const quad = (A, B, i) => {
    const j = (i + 1) % N
    const a0 = pt(A, i), a1 = pt(A, j), b0 = pt(B, i), b1 = pt(B, j)
    // A é a secção de trás (z maior), B a da frente (z menor)
    pos.push(...a0, ...b0, ...b1)
    pos.push(...a0, ...b1, ...a1)
  }

  for (let k = 0; k < aneis.length - 1; k++) {
    const frente = aneis[k], tras = aneis[k + 1]
    for (let i = 0; i < N; i++) quad(tras, frente, i)
  }

  // tampas (leque a partir do centro do anel)
  const tampa = (a, frente) => {
    let cx = 0, cy = 0
    for (const p of a.p) { cx += p[0]; cy += p[1] }
    cx /= N; cy /= N
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N
      const p0 = pt(a, i), p1 = pt(a, j)
      if (frente) pos.push(cx, cy, a.z, ...p1, ...p0)
      else pos.push(cx, cy, a.z, ...p0, ...p1)
    }
  }
  tampa(aneis[0], true)
  if (!semTampaTras) tampa(aneis[aneis.length - 1], false)

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return pinta(g, cor, variacao)
}

// ---------------------------------------------------------------- rodas

export function roda({ raio = 0.29, largura = 0.19, corAro = 0xcfc8bd, calota = true } = {}) {
  const g = []
  const pneu = new THREE.CylinderGeometry(raio, raio, largura, 12, 1)
  pneu.rotateZ(Math.PI / 2)
  g.push(pinta(pneu, 0x1b1620, 0.1))
  if (calota) {
    const aro = new THREE.CylinderGeometry(raio * 0.70, raio * 0.70, largura * 1.04, 12, 1)
    aro.rotateZ(Math.PI / 2)
    g.push(pinta(aro, corAro, 0.07))
    const centro = new THREE.CylinderGeometry(raio * 0.30, raio * 0.30, largura * 1.12, 8, 1)
    centro.rotateZ(Math.PI / 2)
    g.push(pinta(centro, 0x8f8a84, 0.05))
    const furo = new THREE.CylinderGeometry(raio * 0.12, raio * 0.12, largura * 1.2, 6, 1)
    furo.rotateZ(Math.PI / 2)
    g.push(pinta(furo, 0x2f2a36, 0.05))
  }
  const geo = junta(g)
  const mesh = new THREE.Mesh(geo, matsCarro().lata)
  return mesh
}

/** Mancha de sombra sob o carro. */
export function sombra(comp, larg) {
  const g = new THREE.PlaneGeometry(larg * 1.9, comp * 1.12)
  g.rotateX(-Math.PI / 2)
  const m = new THREE.Mesh(g, matsCarro().sombra)
  m.position.y = 0.035
  m.renderOrder = 3
  return m
}

// ---------------------------------------------------------------- montagem

/**
 * Monta um carro a partir de um descritor e devolve um Object3D com
 * .userData.rodas = { fe, fd, te, td } pra animação.
 */
export function montaCarro({ lataGeo, luzGeo, vidros = [], decalques = [], rodas, comp, larg,
  vidroCor, vidroOpacidade }) {
  const m = matsCarro()
  // Carro do jogador usa vidro mais claro: é por ele que se vê a família.
  if (vidroCor !== undefined) m.vidro.color.setHex(vidroCor)
  if (vidroOpacidade !== undefined) m.vidro.opacity = vidroOpacidade
  const grupo = new THREE.Group()

  const lata = new THREE.Mesh(lataGeo, m.lata)
  grupo.add(lata)

  if (luzGeo) {
    const luz = new THREE.Mesh(luzGeo, m.luz)
    grupo.add(luz)
  }

  // todos os vidros numa malha só: mesmo material, e o trânsito pesado tem
  // dezenas de carros — cada vidro solto era um draw call a mais
  if (vidros.length) {
    const g = vidros.length > 1 ? junta(vidros) : vidros[0]
    if (g) grupo.add(new THREE.Mesh(g, m.vidro))
  }

  for (const d of decalques) grupo.add(d)

  const r = {}
  for (const [nome, cfg] of Object.entries(rodas.pos)) {
    const w = roda(rodas.opts)
    w.position.set(cfg[0], rodas.opts?.raio ?? 0.29, cfg[1])
    const pivo = new THREE.Group()
    pivo.position.copy(w.position)
    w.position.set(0, 0, 0)
    pivo.add(w)
    grupo.add(pivo)
    r[nome] = { pivo, roda: w }
  }

  const somb = sombra(comp, larg)
  grupo.add(somb)
  grupo.userData.rodas = r
  grupo.userData.decalques = decalques
  grupo.userData.sombra = somb
  grupo.userData.comp = comp
  grupo.userData.larg = larg
  return grupo
}

/** Gira as rodas e esterça as da frente. */
export function animaRodas(carro, angulo, esterco) {
  const r = carro.userData.rodas
  if (!r) return
  for (const [nome, w] of Object.entries(r)) {
    w.roda.rotation.x = angulo
    w.pivo.rotation.y = nome.startsWith('f') ? -esterco : 0
  }
}

/**
 * Detalhe por distância, pro trânsito pesado: longe, as quatro rodas (que
 * giram, cada uma um draw call) viram uma malha parada só e a placa some; bem
 * longe a sombra some também. De perto o carro é o de sempre.
 */
export function detalhe(carro, longe, semSombra) {
  const u = carro.userData
  if (u.longe !== longe) {
    u.longe = longe
    if (longe && !u.rodasJuntas && u.rodas) {
      const geos = Object.values(u.rodas).map(({ pivo, roda: w }) =>
        w.geometry.clone().translate(pivo.position.x, pivo.position.y, pivo.position.z))
      u.rodasJuntas = new THREE.Mesh(junta(geos), matsCarro().lata)
      carro.add(u.rodasJuntas)
    }
    for (const w of Object.values(u.rodas ?? {})) w.pivo.visible = !longe
    if (u.rodasJuntas) u.rodasJuntas.visible = longe
    for (const d of u.decalques ?? []) d.visible = !longe
  }
  if (u.semSombra !== semSombra) {
    u.semSombra = semSombra
    if (u.sombra) u.sombra.visible = !semSombra
  }
}

export { caixa, cilindro, tr, pinta, junta }

// ---------------------------------------------------------------- repintura

// Cor-marcador: o modelo nasce pintado com ela, e o que sair magenta na
// lataria é tinta. Nenhuma peça do carro usa essa cor de verdade.
const MARCA = 0xff00ff
const _tinta = new THREE.Color()

/**
 * Cria o carro de um jeito que dá pra repintar depois: guarda quais vértices
 * da lataria são tinta e o fator de variação de cada face (o facetado).
 * O trânsito reaproveita os carros, e assim cada vez que um volta pra estrada
 * ele pode sair de outra cor.
 */
export function criaPintavel(cria, opts = {}) {
  const carro = cria({ ...opts, cor: MARCA })
  const lata = carro.children[0]
  const col = lata?.geometry?.attributes?.color
  if (!col) return carro
  const idx = [], fat = []
  for (let i = 0; i < col.count; i++) {
    const r = col.getX(i), g = col.getY(i), b = col.getZ(i)
    if (g < 0.02 && r > 0.8 && Math.abs(r - b) < 0.02) { idx.push(i); fat.push(r) }
  }
  carro.userData.tinta = { lata, idx: Uint32Array.from(idx), fat: Float32Array.from(fat) }
  return carro
}

/** Troca a cor da lataria de um carro feito com criaPintavel. */
export function repinta(carro, cor) {
  const t = carro.userData.tinta
  if (!t) return
  const col = t.lata.geometry.attributes.color
  _tinta.set(cor)
  for (let k = 0; k < t.idx.length; k++) {
    const f = t.fat[k]
    col.setXYZ(t.idx[k], _tinta.r * f, _tinta.g * f, _tinta.b * f)
  }
  col.needsUpdate = true
}
