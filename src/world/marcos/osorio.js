import * as THREE from 'three'
import { caixa, cilindro, cone, cunha, placa, junta, pinta } from '../geo.js'
import { barra, pico, folha, esc, mul, fim } from '../kit.js'

/**
 * Marcos de Osório / Maquiné: o pedágio da Freeway, o morro da Borússia com os
 * parapentes, a parada de beira de estrada onde a família almoça, a banca de
 * banana e a bananeira.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, frente (voltada pra pista) em +Z.
 * No pedágio a pista corre ao longo de Z (o jogador vai pra −Z) e o eixo dela
 * é x = 0.
 */

const PI = Math.PI

// =====================================================================================
// 1. PEDÁGIO DA FREEWAY
// =====================================================================================

/**
 * Praça de pedágio atravessando a pista. `largura` é a meia-largura da pista
 * (m) e `faixas` o número de cabines. As ilhas ficam nas bordas e entre as
 * faixas; só elas (e a cobertura, no alto) tocam o chão — dentro da faixa não
 * tem nada, os carros passam por baixo da cobertura.
 */
export function pedagio(rand, params = {}) {
  const L = params.largura ?? 11
  const n = params.faixas ?? 3
  const f = [], e = []
  const CX = L + 6               // meia-largura da cobertura
  const PROF = 16                // fundo da cobertura em Z
  const Y0 = 6.5, Y1 = 8         // underside e topo da laje
  const AMARELO = 0xf2c21c, PRETO = 0x1d1d1f
  const CONCRETO = 0xbebbb0
  const cx = (i) => -L + (2 * L * (i + 0.5)) / n       // centro da faixa i

  // laje da cobertura, com a faixa amarela e preta nas duas faces
  f.push(caixa(2 * CX, Y1 - Y0, PROF, 0xe9ebe9, { y: (Y0 + Y1) / 2, variacao: 0.03 }))
  const nl = Math.floor((2 * CX) / 1.2)
  for (const lado of [1, -1]) {
    const z = lado * (PROF / 2 + 0.03)
    const ry = lado > 0 ? 0 : PI
    f.push(placa(2 * CX, 0.9, AMARELO, { y: 7.05, z, ry }))
    for (let i = 0; i < nl; i++) {
      f.push(placa(0.6, 0.9, PRETO, { x: -CX + 0.9 + i * 1.2, y: 7.05, z: z + lado * 0.01, ry }))
    }
  }

  // lâmpadas voltadas pra baixo, três por faixa
  for (let i = 0; i < n; i++) {
    for (const z of [-4.5, 0, 4.5]) {
      e.push(placa(1.8, 0.45, 0xfff1c4, { x: cx(i), y: Y0 - 0.02, z, rx: PI / 2 }))
    }
  }

  // semáforo de cada faixa na face +Z: verde (livre) ou vermelho (fechada)
  const fechada = Math.floor(rand() * n)
  for (let i = 0; i < n; i++) {
    const x = cx(i), z = PROF / 2 + 0.2
    f.push(caixa(0.8, 1.5, 0.3, 0x2a2d30, { x, y: 7.05, z: z - 0.05, variacao: 0.02 }))
    const livre = !(n > 2 && i === fechada)
    const dv = { x, z: z + 0.12 }
    const verde = placa(0.5, 0.5, livre ? 0x4cff7a : 0x1d3a26, { ...dv, y: 7.5 })
    const verm = placa(0.5, 0.5, livre ? 0x4a1414 : 0xff3b30, { ...dv, y: 6.6 })
    ;(livre ? e : f).push(verde)
    ;(livre ? f : e).push(verm)
  }

  // placa verde sobre a cobertura (só a caixa; o letreiro é imaginado)
  for (const x of [-4.5, 4.5]) f.push(caixa(0.3, 1.2, 0.3, 0x7a7d80, { x, y: Y1 + 0.6 }))
  f.push(caixa(12, 2, 0.3, 0x0d6b3e, { y: Y1 + 2, variacao: 0.03 }))
  f.push(placa(11.2, 0.12, 0xf2f2ea, { y: Y1 + 2.55, z: 0.17 }))
  f.push(placa(11.2, 0.12, 0xf2f2ea, { y: Y1 + 1.45, z: 0.17 }))
  f.push(placa(0.4, 1.6, 0xf2f2ea, { x: 5.4, y: Y1 + 2, z: 0.17 }))

  // ilhas: nas bordas (x = ±L) e entre faixas; cabine no meio, colunas nas pontas
  for (let k = 0; k <= n; k++) {
    const x = -L + (2 * L * k) / n
    f.push(caixa(1.0, 0.25, 22, CONCRETO, { x, y: 0.125, variacao: 0.04 }))
    // pontas listradas de amarelo e preto, no topo do meio-fio
    for (const lado of [1, -1]) {
      for (let j = 0; j < 6; j++) {
        f.push(placa(1.0, 0.5, j % 2 ? PRETO : AMARELO, { x, y: 0.262, z: lado * (10.75 - j * 0.5), rx: -PI / 2 }))
      }
      // balizador na ponta
      f.push(cilindro(0.16, 0.2, 0.9, 6, AMARELO, { x, y: 0.7, z: lado * 10.2 }))
      f.push(cilindro(0.17, 0.17, 0.2, 6, PRETO, { x, y: 0.85, z: lado * 10.2, variacao: 0 }))
      // coluna da cobertura, só em cima da ilha
      f.push(caixa(0.5, Y0 - 0.25, 0.5, 0xd2d4d2, { x, y: 0.25 + (Y0 - 0.25) / 2, z: lado * 6.2, variacao: 0.03 }))
    }

    // cabine do cobrador sobre uma base um pouco mais larga que o meio-fio
    f.push(caixa(2.0, 0.3, 3.6, CONCRETO, { x, y: 0.15, variacao: 0.03 }))
    const yb = 0.3
    f.push(caixa(1.8, 2.6, 2.2, 0xefe9da, { x, y: yb + 1.3, variacao: 0.03 }))
    f.push(caixa(2.1, 0.18, 2.7, 0x46515c, { x, y: yb + 2.69 }))
    for (const lado of [1, -1]) {
      f.push(placa(1.5, 1.0, 0x2c4558, { x, y: yb + 1.75, z: lado * 1.11, ry: lado > 0 ? 0 : PI }))
    }
    // janelas do atendente, viradas pras faixas vizinhas (as acesas)
    for (const lado of [-1, 1]) {
      if ((lado < 0 && k === 0) || (lado > 0 && k === n)) continue
      const ry = lado > 0 ? PI / 2 : -PI / 2
      f.push(placa(1.7, 1.1, 0x23323f, { x: x + lado * 0.91, y: yb + 1.75, ry }))
      e.push(placa(1.4, 0.8, 0xffd890, { x: x + lado * 0.93, y: yb + 1.75, ry }))
    }
  }
  return fim(f, e)
}

// =====================================================================================
// 2. MORRO DE OSÓRIO (Morro da Borússia) COM PARAPENTES
// =====================================================================================

const MORRO = { W: 1100, D: 500, ALT: 260, VC: -0.25 }

// três bossas ao longo da crista e uma elevação de base
const PICOS = [[-0.18, 0.62, 0.26], [0.42, 0.4, 0.22], [-0.62, 0.25, 0.2], [0.8, 0.12, 0.14]]
const perfilCrista = (u) => 0.4 + PICOS.reduce((s, [c, a, w]) => s + a * Math.exp(-(((u - c) / w) ** 2)), 0)
let PICO_CRISTA = 0
for (let i = -100; i <= 100; i++) PICO_CRISTA = Math.max(PICO_CRISTA, perfilCrista(i / 100))

/** Altura do morro em (x, z); zero em toda a borda da área. `fase` mexe nas grotas. */
function alturaMorro(x, z, fase) {
  const u = x / (MORRO.W / 2), v = z / (MORRO.D / 2)
  if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return 0
  const vc = MORRO.VC
  const t = v >= vc ? (v - vc) / (1 - vc) : (vc - v) / (1 + vc)
  const borda = 1 - Math.abs(u) ** 3
  let h = MORRO.ALT * (perfilCrista(u) / PICO_CRISTA) * (1 - t) ** 0.95 * borda
  h *= 1 - 0.1 * Math.max(0, grota(x, z, fase)) * t
  return h
}
const grota = (x, z, fase) => Math.sin(x * 0.05 + fase[0] + Math.sin(z * 0.02 + fase[1]) * 1.5)

/** Triângulo com o sentido de rotação que deixa a normal pra cima. */
function triCima(v, c, a, b, d, cor) {
  const ux = b[0] - a[0], uz = b[2] - a[2], wx = d[0] - a[0], wz = d[2] - a[2]
  const ny = uz * wx - ux * wz        // componente y de (b−a)×(d−a), com sinal trocado do eixo
  const [p, q, r] = ny >= 0 ? [a, d, b] : [a, b, d]
  v.push(...p, ...q, ...r)
  const col = new THREE.Color(cor)
  for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b)
}

const POSICAO_RAMPA_X = -62

export function morroOsorio(rand) {
  const { W, D, ALT, VC } = MORRO
  const fase = [rand() * 6, rand() * 6]
  const fr = [rand() * 6, rand() * 6]
  const NX = 50, NZ = 18

  // malha de vértices, com um pouco de tremor pra facetar (a borda fica no chão)
  const P = []
  for (let i = 0; i <= NX; i++) {
    P.push([])
    for (let j = 0; j <= NZ; j++) {
      let x = -W / 2 + (W * i) / NX, z = -D / 2 + (D * j) / NZ
      const dentro = i > 0 && i < NX && j > 0 && j < NZ
      if (dentro) {
        x += (rand() - 0.5) * (W / NX) * 0.55
        z += (rand() - 0.5) * (D / NZ) * 0.55
      }
      let y = alturaMorro(x, z, fase)
      if (dentro) y *= 1 + (rand() - 0.5) * 0.14
      P[i].push([x, y, z])
    }
  }

  // cada face leva uma cor: mata, grota escura, clareira ou pedra perto do topo
  const pos = [], cores = []
  const pintar = (a, b, d) => {
    const cxm = (a[0] + b[0] + d[0]) / 3, czm = (a[2] + b[2] + d[2]) / 3
    const ym = (a[1] + b[1] + d[1]) / 3
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
    const m = Math.hypot(nx, ny, nz) || 1
    const inclina = Math.abs(ny) / m          // 1 = chão plano
    const hr = ym / ALT
    const pedra = Math.sin(cxm * 0.035 + fr[0]) * Math.sin(czm * 0.05 + fr[1]) > 0.3
    let lista
    if (hr > 0.55 && inclina < 0.82 && pedra) lista = [0x8b8c86, 0x77776f, 0x9a9a92]
    else if (grota(cxm, czm, fase) > 0.55 && hr > 0.08) lista = [0x24562e, 0x2b6234]
    else if (hr < 0.2) lista = rand() < 0.12 ? [0x7f9b3c, 0x8aa844] : [0x37702f, 0x41803a]
    else if (hr < 0.55) lista = [0x377a3a, 0x428a3f, 0x32703a]
    else lista = [0x55a044, 0x62ad48, 0x4a9040]
    return mul(esc(rand, lista), 0.92 + rand() * 0.16)
  }
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < NZ; j++) {
      const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1]
      const [t1, t2] = (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]
      for (const t of [t1, t2]) triCima(pos, cores, t[0], t[1], t[2], pintar(t[0], t[1], t[2]))
    }
  }
  const terreno = new THREE.BufferGeometry()
  terreno.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  terreno.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3))
  terreno.computeVertexNormals()

  // altura do chão de verdade (a malha facetada), pra assentar antena, rampa e postes
  const chao = (x, z) => {
    for (let k = 0; k < pos.length; k += 9) {
      const ax = pos[k], az = pos[k + 2], bx = pos[k + 3], bz = pos[k + 5], cx = pos[k + 6], cz = pos[k + 8]
      const den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      if (!den) continue
      const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / den
      const l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / den
      const l3 = 1 - l1 - l2
      if (l1 >= 0 && l2 >= 0 && l3 >= 0) return l1 * pos[k + 1] + l2 * pos[k + 4] + l3 * pos[k + 7]
    }
    return 0
  }

  const f = [terreno], e = []

  // antena de rádio no cume
  let xs = -0.18 * (W / 2), zs = VC * (D / 2), yTopo = -1                                  // no vértice mais alto
  for (const col of P) for (const [vx, vy, vz] of col) if (vy > yTopo) { yTopo = vy; xs = vx; zs = vz }
  const ys = chao(xs, zs) - 3
  const ANT = 60
  const amostras = [[3.5, 1], [8.5, 1], [3.5, 5], [8.5, 5], [6, 3]].map(([dx, dz]) => chao(xs + dx, zs + dz))
  const yMin = Math.min(...amostras), yMax = Math.max(...amostras)
  const hc = yMax - yMin + 3.2                                                            // desce até o chão mais baixo
  f.push(caixa(5, hc, 4, 0xb7b8b2, { x: xs + 6, y: yMin - 1 + hc / 2, z: zs + 3 }))      // casinha dos transmissores
  f.push(caixa(5.4, 0.4, 4.4, 0x6e7274, { x: xs + 6, y: yMax + 2.4, z: zs + 3 }))
  for (let k = 0; k < 6; k++) {
    const a = ys + (k * ANT) / 6, b = ys + ((k + 1) * ANT) / 6
    const r0 = 1.5 - (k * 1.0) / 6, r1 = 1.5 - ((k + 1) * 1.0) / 6
    f.push(barra([xs, a, zs], [xs, b, zs], r1 * 0.5, r0 * 0.5, 4, k % 2 ? 0xe9e9e4 : 0xd8402e, 0.03, true))
  }
  f.push(cilindro(2.4, 2.4, 0.3, 6, 0x6e7274, { x: xs, y: ys + 34, z: zs }))             // plataforma
  f.push(cilindro(0.9, 0.9, 1.4, 6, 0xd9dcda, { x: xs + 1.9, y: ys + 34.9, z: zs + 0.4, rz: 0.3 }))   // antena parabólica
  f.push(cilindro(1.1, 1.1, 0.25, 6, 0xd9dcda, { x: xs - 0.4, y: ys + 38, z: zs + 2.2, rx: PI / 2 - 0.2 }))
  e.push(caixa(0.8, 0.8, 0.8, 0xff3a2a, { variacao: 0, x: xs, y: ys + ANT + 0.5, z: zs }))
  e.push(caixa(0.5, 0.5, 0.5, 0xff3a2a, { variacao: 0, x: xs, y: ys + 33.5, z: zs }))

  // rampa de decolagem de madeira, a uns 80% da altura da face +Z
  const xr = POSICAO_RAMPA_X
  const alvo = 0.8 * chao(xr, VC * (D / 2))
  let zr = VC * (D / 2)
  while (chao(xr, zr) > alvo) zr += 1
  const base = chao(xr, zr)
  const RW = 12, RD = 6, ang = 0.16
  const zc = zr + RD / 2 - 0.5
  const yc = base + 0.9
  const ym = (z) => yc - (z - zc) * Math.tan(ang)                 // altura do piso a certa distância
  const MADEIRA = [0x9a6b3c, 0x8a5d33, 0xa87848]
  for (let i = 0; i < 3; i++) {
    f.push(caixa(RW / 3 - 0.1, 0.3, RD, MADEIRA[i], { x: xr + (i - 1) * (RW / 3), y: yc, z: zc, rx: ang, variacao: 0.1 }))
  }
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      const px = xr + dx * (RW / 2 - 0.4), pz = zc + dz * (RD / 2 - 0.4)
      const gy = chao(px, pz)
      f.push(barra([px, Math.min(gy, ym(pz) - 1.2) - 0.5, pz], [px, ym(pz) - 0.1, pz], 0.2, 0.2, 5, 0x6b4a2a, 0.05, true))
    }
    // guarda-corpo lateral
    f.push(caixa(0.12, 0.9, RD - 1, 0x8a5d33, { x: xr + dx * (RW / 2 - 0.1), y: yc + 0.6, z: zc - 0.3, rx: ang }))
  }
  // biruta: mastro e manga laranja e branca
  f.push(barra([xr + RW / 2 + 1.5, yc - 0.6, zc - 1], [xr + RW / 2 + 1.5, yc + 6, zc - 1], 0.1, 0.14, 4, 0xd8d8d2, 0.03, true))
  f.push(pico([xr + RW / 2 + 1.5, yc + 5.6, zc - 1], [xr + RW / 2 + 1.5 + 3.2, yc + 5.2, zc - 1.3], 0.65, 6, 0xf0642a, 1, 0.04))

  // parapentes: cada um circula na sua órbita, na frente da face +Z
  const orbitas = [
    { cx: -120, cz: 345, R: 150, y: 235, cores: [0xe0312d, 0xf4c020], padrao: [0, 1, 1, 0], dir: 1 },
    { cx: 160, cz: 410, R: 225, y: 195, cores: [0x2a63c7, 0xf0f2f2], padrao: [0, 1, 0, 1], dir: -1 },
    { cx: -330, cz: 430, R: 120, y: 285, cores: [0xf07a1c, 0x2f9e4f], padrao: [0, 0, 1, 1], dir: 1 },
  ]
  const vivos = orbitas.map((o) => {
    const v = 8 + rand() * 2                      // m/s
    const w = v / o.R                             // rad/s
    const th0 = rand() * PI * 2
    const bob = rand() * 6
    const dir = o.dir
    const pos0 = (th, t) => [o.cx + o.R * Math.cos(th), o.y + 12 * Math.sin(t * 0.21 + bob), o.cz + o.R * Math.sin(th)]
    const p0 = pos0(th0, 0)
    return {
      fosco: parapente(o.cores, o.padrao),
      emissivo: null,
      pivo: { x: p0[0], y: p0[1], z: p0[2] },
      update: (p, t) => {
        const th = th0 + dir * w * t
        const q = pos0(th, t)
        p.position.set(q[0], q[1], q[2])
        p.rotation.order = 'YXZ'
        p.rotation.set(0.04, dir > 0 ? PI - th : -th, -dir * 0.26)
      },
    }
  })

  return fim(f, e, { vivos })
}

/** Parapente de 76 triângulos: asa arqueada em quatro gomos, linhas e piloto pendurado. Nariz em −Z. */
function parapente(cores, padrao) {
  const f = []
  const xc = [-3.75, -1.25, 1.25, 3.75]
  xc.forEach((x, i) => {
    const y = 5.2 - 0.06 * x * x
    f.push(caixa(2.6, 0.3, 2.6, cores[padrao[i]], { x, y, rz: Math.atan(-0.12 * x), variacao: 0.03 }))
  })
  // linhas: triângulos finíssimos, dos gomos até o piloto (os dois sentidos, pra aparecer de qualquer lado)
  const fios = []
  for (const x of [-3.2, -1.2, 1.2, 3.2]) {
    const ya = 5.2 - 0.06 * x * x - 0.2
    const a = [x - 0.04, ya, 0], b = [x + 0.04, ya, 0], c = [x * 0.1, 0.45, 0]
    fios.push(...a, ...b, ...c, ...a, ...c, ...b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3))
  f.push(pinta(g, 0x2b2b2e, 0))
  // piloto sentado no arnês
  f.push(caixa(0.5, 0.8, 0.55, 0x2a2f3a, { y: 0, variacao: 0.03 }))
  f.push(cone(0.26, 0.45, 4, 0xf4f4f0, { y: 0.62, variacao: 0.03 }))
  // licença poética: em tamanho real, a um quilômetro da Freeway, ninguém via a asa
  return junta(f).scale(ESCALA_PARAPENTE, ESCALA_PARAPENTE, ESCALA_PARAPENTE)
}

const ESCALA_PARAPENTE = 2.5

// =====================================================================================
// 3. PARADA DE BEIRA DE ESTRADA EM MAQUINÉ
// =====================================================================================

/** Coroa de folhas de bananeira/palmeira em volta de (x, y, z). */
function coroa(f, rand, x, y, z, n, comp, cores, larg = 0.2) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + rand() * 0.6
    const c = Math.cos(a), s = Math.sin(a)
    const l = comp * (0.8 + rand() * 0.4)
    const B = [x, y, z], M = [x + c * l * 0.5, y + l * 0.28, z + s * l * 0.5], T = [x + c * l, y - l * 0.14, z + s * l]
    f.push(folha(B, M, T, l * larg, esc(rand, cores)))
  }
}

const VERDES_BANANA = [0x4fa63a, 0x5cb344, 0x479a38, 0x6bb83f]

function caminhao(f, rand, x, z) {
  const cab = esc(rand, [0xc23a2c, 0x2f5fa8, 0xe8e6de, 0x3b8a4c])
  const carga = esc(rand, [0xe9e9e4, 0xd8b04a, 0xcfd4d6, 0x6b88a8])
  f.push(caixa(2.2, 0.5, 11.6, 0x2c2d30, { x, y: 1.0, z }))                              // chassi
  f.push(caixa(2.5, 2.5, 2.4, cab, { x, y: 2.5, z: z - 4.7 }))                            // cabine
  f.push(placa(2.2, 1.0, 0x2c3a46, { x, y: 3.0, z: z - 5.91, ry: PI }))                   // para-brisa
  for (const s of [-1, 1]) f.push(placa(1.7, 0.9, 0x2c3a46, { x: x + s * 1.26, y: 3.0, z: z - 4.7, ry: s * PI / 2 }))
  f.push(caixa(2.6, 3.0, 8.2, carga, { x, y: 3.1, z: z + 1.6 }))                           // baú
  for (const s of [-1, 1]) {
    f.push(caixa(0.35, 1.0, 1.0, 0x1a1a1c, { x: x + s * 1.15, y: 0.5, z: z - 4.4 }))
    f.push(caixa(0.35, 1.0, 2.6, 0x1a1a1c, { x: x + s * 1.15, y: 0.5, z: z + 3.4 }))
  }
}

function carroPequeno(f, rand, x, z) {
  const cor = esc(rand, [0xd9d4c8, 0x9a2e2a, 0x3d4a66, 0x2f2f33, 0xcfa23a])
  f.push(caixa(1.7, 0.65, 3.8, cor, { x, y: 0.75, z }))
  f.push(caixa(1.5, 0.55, 2.0, mul(cor, 0.85), { x, y: 1.35, z: z + 0.2 }))
  f.push(placa(1.4, 0.4, 0x2c3a46, { x, y: 1.4, z: z - 0.82, ry: PI }))
  for (const s of [-1, 1]) f.push(caixa(0.2, 0.5, 3.0, 0x1a1a1c, { x: x + s * 0.8, y: 0.3, z }))
}

export function paradaMaquine(rand) {
  const f = [], e = []
  const CX = -6                       // centro do restaurante em x
  const CREME = 0xece0c0, TELHA = 0xb8532f
  const AMARELO = 0xf4c020

  // chão: pátio de asfalto na frente e laje sob a cobertura
  f.push(caixa(100, 0.12, 34, 0x5d5d60, { x: 6, y: 0.06, z: 22, variacao: 0.03 }))
  f.push(caixa(30, 0.16, 22, 0x8d8d86, { x: 36, y: 0.08, z: 3, variacao: 0.03 }))

  // restaurante: paredes, rodapé, telhado de duas águas e empenas
  f.push(caixa(45, 6, 20, CREME, { x: CX, y: 3, z: -10, variacao: 0.03 }))
  f.push(caixa(45.3, 0.9, 20.3, 0xb0a58c, { x: CX, y: 0.45, z: -10, variacao: 0.03 }))
  const ANG = Math.atan(0.45)
  const comp = Math.hypot(11, 4.95)
  f.push(caixa(47, 0.3, comp, TELHA, { x: CX, y: 8.03, z: -4.5, rx: ANG, variacao: 0.12 }))
  f.push(caixa(47, 0.3, comp, TELHA, { x: CX, y: 8.03, z: -15.5, rx: -ANG, variacao: 0.12 }))
  f.push(caixa(47.2, 0.4, 0.7, 0x8c3d22, { x: CX, y: 10.55, z: -10 }))
  for (const s of [-1, 1]) f.push(cunha(20, 4.5, 0.5, CREME, { x: CX + s * 22.7, y: 6, z: -10, ry: PI / 2 }))
  f.push(caixa(1.3, 3.5, 1.3, 0x9a4a30, { x: CX + 11, y: 9.3, z: -13.5 }))                // chaminé
  f.push(caixa(1.7, 0.3, 1.7, 0x6d3a28, { x: CX + 11, y: 11.15, z: -13.5 }))

  // veranda: laje, telhadinho inclinado, colunas, faixa vermelha, mesas
  f.push(caixa(45, 0.3, 6.6, 0xc4beb0, { x: CX, y: 0.15, z: 3.3, variacao: 0.03 }))
  f.push(caixa(46, 0.25, 7.1, TELHA, { x: CX, y: 4.15, z: 3.5, rx: 0.128, variacao: 0.12 }))
  f.push(caixa(46, 0.45, 0.2, 0xa83a2a, { x: CX, y: 3.5, z: 7.1 }))
  const nCol = 9
  for (let i = 0; i < nCol; i++) {
    const x = CX - 22 + (i * 44) / (nCol - 1)
    f.push(caixa(0.35, 3.4, 0.35, 0xf1ead6, { x, y: 2.0, z: 6.4, variacao: 0.03 }))
    if (i < nCol - 1) e.push(placa(0.55, 0.55, 0xffe3a0, { x: x + 44 / (nCol - 1) / 2, y: 3.5, z: 3.4, rx: PI / 2 }))
  }
  for (let i = 0; i < 6; i++) {
    const x = CX - 18 + i * 7.2
    f.push(caixa(1.5, 0.08, 0.9, 0xe8e4da, { x, y: 0.82, z: 3.8 }))
    f.push(caixa(0.18, 0.5, 0.18, 0x6b4a2a, { x, y: 0.55, z: 3.8 }))
    for (const s of [-1, 1]) f.push(caixa(1.5, 0.07, 0.34, 0x9a6b3c, { x, y: 0.5, z: 3.8 + s * 0.8 }))
  }

  // fachada: portas e janelas (as acesas brilham de noite)
  f.push(caixa(3.2, 2.5, 0.2, 0x6b4a2a, { x: CX, y: 1.55, z: 0.1 }))
  e.push(placa(2.6, 0.5, 0xffd890, { x: CX, y: 3.0, z: 0.22 }))
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = CX + lado * (4.5 + i * 4.8)
      f.push(placa(3, 1.7, 0x35464f, { x, y: 2.5, z: 0.04 }))
      if (rand() < 0.65) e.push(placa(2.6, 1.3, 0xffd27a, { x, y: 2.5, z: 0.07 }))
    }
  }
  for (const s of [-1, 1]) {
    for (const z of [-5, -15]) {
      f.push(placa(1.5, 1.6, 0x35464f, { x: CX + s * 22.53, y: 2.8, z, ry: s * PI / 2 }))
      if (rand() < 0.6) e.push(placa(1.2, 1.2, 0xffd27a, { x: CX + s * 22.55, y: 2.8, z, ry: s * PI / 2 }))
    }
  }

  // pórtico alto (placa do pilone): pilar, painel vermelho com borda amarela acesa
  const PX = CX - 34, PZ = 18
  f.push(caixa(0.9, 14, 0.9, 0x6a6a68, { x: PX, y: 7, z: PZ }))
  f.push(caixa(1.8, 0.5, 1.8, 0x55554f, { x: PX, y: 0.25, z: PZ }))
  f.push(caixa(8, 4.5, 0.6, 0xc4261f, { x: PX, y: 11.6, z: PZ, variacao: 0.03 }))
  for (const lado of [1, -1]) {
    const z = PZ + lado * 0.33
    e.push(caixa(8.6, 0.4, 0.1, AMARELO, { x: PX, y: 14.05, z, variacao: 0 }))
    e.push(caixa(8.6, 0.4, 0.1, AMARELO, { x: PX, y: 9.15, z, variacao: 0 }))
    e.push(caixa(0.4, 4.9, 0.1, AMARELO, { x: PX - 4.1, y: 11.6, z, variacao: 0 }))
    e.push(caixa(0.4, 4.9, 0.1, AMARELO, { x: PX + 4.1, y: 11.6, z, variacao: 0 }))
  }

  // cobertura do estacionamento: laje de zinco em pilares, dois caminhões e três carros
  f.push(caixa(30, 0.18, 19, 0xa6adae, { x: 36, y: 5.1, z: 3, rx: 0.04, variacao: 0.05 }))
  for (const x of [22.5, 36, 49.5]) {
    for (const z of [-5.2, 11.2]) f.push(caixa(0.4, 5.0, 0.4, 0xd2cfc4, { x, y: 2.5, z }))
  }
  e.push(placa(1.6, 0.5, 0xfff1c4, { x: 30, y: 4.95, z: 3, rx: PI / 2 }))
  e.push(placa(1.6, 0.5, 0xfff1c4, { x: 43, y: 4.95, z: 3, rx: PI / 2 }))
  caminhao(f, rand, 27.5, 3.5)
  caminhao(f, rand, 33.5, 3.0)
  for (const x of [40, 44.5, 49]) carroPequeno(f, rand, x, 1.5 + rand() * 2.5)

  // banquinha de banana ao lado da veranda
  const BX = CX + 26
  for (const s of [-1, 1]) f.push(caixa(0.14, 2.7, 0.14, 0x7a5232, { x: BX + s * 1.1, y: 1.35, z: 5 }))
  f.push(caixa(2.6, 0.12, 0.14, 0x7a5232, { x: BX, y: 2.65, z: 5 }))
  for (let i = 0; i < 5; i++) {
    const x = BX - 0.9 + i * 0.45
    f.push(pico([x, 1.5 + (i % 2) * 0.1, 5], [x, 2.55, 5], 0.2, 5, i % 3 === 0 ? 0x86b43a : 0xe8c32a, 1, 0.1))
  }
  f.push(caixa(2.2, 0.8, 0.7, 0x9a6b3c, { x: BX, y: 0.4, z: 5.7 }))
  f.push(caixa(1.4, 0.12, 0.5, 0xf4efe0, { x: BX, y: 1.1, z: 5.75 }))

  // palmeiras e bananeiras em volta
  for (const [x, z] of [[CX - 31, 8], [CX + 27, 11]]) {
    const h = 8 + rand() * 2
    f.push(barra([x, 0.04, z], [x + 0.4, h, z], 0.22, 0.38, 6, 0x8a6d4a, 0.06, true))
    coroa(f, rand, x + 0.4, h, z, 7, 3.4, [0x3f8f3a, 0x4fa23f], 0.16)
  }
  for (const [x, z] of [[CX - 26, -1], [CX + 20, -22], [CX - 10, -24]]) {
    const h = 3 + rand() * 1.5
    f.push(barra([x, 0.04, z], [x, h, z], 0.22, 0.32, 5, 0x7a9a4a, 0.06, true))
    coroa(f, rand, x, h, z, 5, 2.8, VERDES_BANANA, 0.24)
  }

  // dois postes de luz no pátio
  for (const x of [CX - 20, CX + 18]) {
    f.push(caixa(0.2, 7, 0.2, 0x55575a, { x, y: 3.5, z: 27 }))
    f.push(caixa(0.2, 0.2, 1.4, 0x55575a, { x, y: 7, z: 26.4 }))
    e.push(placa(0.8, 0.5, 0xfff1c4, { x, y: 6.9, z: 26.1, rx: PI / 2 }))
  }
  return fim(f, e)
}

// =====================================================================================
// 4. BANCA DE BANANA
// =====================================================================================

export function bancaBanana(rand) {
  const f = []
  const MAD = 0x8a5d33
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) f.push(caixa(0.14, 2.6, 0.14, MAD, { x: sx * 1.95, y: 1.3, z: sz * 1.2 }))
  }
  f.push(caixa(3.9, 1.7, 0.08, 0x9a6b3c, { y: 1.65, z: -1.2, variacao: 0.1 }))            // fundo de tábuas
  f.push(caixa(4.5, 0.08, 3, 0xaab1b3, { y: 2.78, rx: 0.12, variacao: 0.06 }))            // telha de zinco
  f.push(caixa(3.6, 0.85, 0.7, 0xa87848, { y: 0.43, z: 0.85 }))                            // balcão
  f.push(caixa(3.8, 0.08, 0.1, MAD, { y: 2.45, z: -0.2 }))                                 // varas onde pendura
  f.push(caixa(3.8, 0.08, 0.1, MAD, { y: 2.45, z: 0.45 }))
  for (let i = 0; i < 8; i++) {
    const x = -1.6 + i * (3.2 / 7), z = i % 2 ? 0.45 : -0.2
    f.push(pico([x, 1.25 + rand() * 0.2, z], [x, 2.42, z], 0.19, 5, esc(rand, [0xe8c32a, 0xe8c32a, 0x86b43a, 0xd9b52c]), 1, 0.12))
  }
  for (let i = 0; i < 3; i++) {
    f.push(pico([-1.2 + i * 1.0, 0.92, 0.85], [-0.7 + i * 1.0, 0.98, 0.85], 0.13, 5, i === 1 ? 0x86b43a : 0xe8c32a, 1, 0.1))
  }
  // tabuleta escrita à mão (caixa clara com rabiscos escuros)
  f.push(caixa(1.9, 0.55, 0.06, 0xf1ead2, { y: 2.2, z: 1.33, variacao: 0.03 }))
  for (const [dy, w] of [[0.14, 1.4], [-0.02, 1.1], [-0.17, 0.6]]) f.push(placa(w, 0.07, 0x3b2f27, { x: -0.1, y: 2.2 + dy, z: 1.37 }))
  // cadeira de plástico
  f.push(caixa(0.45, 0.05, 0.45, 0xf2f2ee, { x: -3.0, y: 0.45, z: 0.8, ry: 0.3 }))
  f.push(caixa(0.45, 0.45, 0.05, 0xf2f2ee, { x: -3.07, y: 0.72, z: 0.6, ry: 0.3 }))
  for (const s of [-1, 1]) f.push(caixa(0.04, 0.45, 0.4, 0xf2f2ee, { x: -3.0 + s * 0.2, y: 0.22, z: 0.8, ry: 0.3 }))
  return fim(f, [])
}

// =====================================================================================
// 5. BANANEIRA
// =====================================================================================

export function bananeira(rand) {
  const f = []
  const H = 3 + rand() * 2
  const dx = (rand() - 0.5) * 0.4
  // pseudocaule em três lances, afinando e se inclinando um pouco
  for (let k = 0; k < 3; k++) {
    const a = [dx * (k / 3), (H * k) / 3 * 0.97 + 0.04, 0], b = [dx * ((k + 1) / 3), (H * (k + 1)) / 3 * 0.97 + 0.05, 0]
    f.push(barra(a, b, 0.3 - k * 0.04, 0.34 - k * 0.04, 5, k === 2 ? 0x7d9c4a : 0x8aa656, 0.08, true))
  }
  // folhas grandes e caídas; algumas rasgadas (duas tiras) ou amareladas
  const n = 6 + Math.floor(rand() * 3)
  const topo = [dx, H, 0]
  const comp = 3.0 + H * 0.4
  const cores = [0x4fa63a, 0x5cb344, 0x6bbd3f, 0x479a38, 0x9db83a, 0xb4b83c]
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + rand() * 0.5
    const l = comp * (0.8 + rand() * 0.35)
    const cor = esc(rand, cores)
    const rasgada = rand() < 0.25
    for (const da of rasgada ? [-0.14, 0.14] : [0]) {
      const aa = a + da, c = Math.cos(aa), s = Math.sin(aa)
      const ll = l * (rasgada ? 0.75 + rand() * 0.3 : 1)
      const M = [topo[0] + c * ll * 0.45, topo[1] + ll * 0.36, topo[2] + s * ll * 0.45]
      const T = [topo[0] + c * ll, topo[1] - ll * 0.22, topo[2] + s * ll]
      f.push(folha(topo, M, T, ll * (rasgada ? 0.14 : 0.3), cor))
    }
  }
  // folha nova, enrolada e quase de pé, no meio da coroa
  f.push(folha(topo, [dx, H + 0.9, 0.1], [dx + 0.2, H + 1.8, 0.1], 0.12, 0x9ad04c))

  // cacho pendurado com a flor roxa na ponta
  if (rand() < 0.75) {
    f.push(barra([dx, H - 0.1, 0], [dx + 0.45, H - 0.7, 0.2], 0.04, 0.05, 4, 0x5a7a3a, 0.04, true))
    f.push(pico([dx + 0.5, H - 1.7, 0.2], [dx + 0.45, H - 0.7, 0.2], 0.28, 5, 0x8ab63a, 1, 0.1))
    f.push(pico([dx + 0.5, H - 1.65, 0.2], [dx + 0.5, H - 2.05, 0.2], 0.2, 5, 0x6d2a6e, 1, 0.06))
  }
  return fim(f, [])
}
