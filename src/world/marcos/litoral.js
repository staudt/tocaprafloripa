import * as THREE from 'three'
import { caixa, cilindro, cone, cunha, placa, junta } from '../geo.js'
import { ent, esc, mul, barra, ripa, bola, fim, morroGirado, degrade } from '../kit.js'

/**
 * Marcos do litoral norte: o túnel do Morro Alto (saindo de Maquiné), a
 * plataforma de pesca de Tramandaí, a guarita do salva-vidas, guarda-sol,
 * duna, casa de veraneio, quiosque e barco; e Torres — as torres de basalto,
 * o Morro do Farol, a Ilha dos Lobos e os balões.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, frente (voltada pra pista) em +Z. As
 * peças de beira-mar contam com o giro 0 do lado direito: aí +X é o rumo do
 * mar (a plataforma, a guarita e as furnas olham pra lá).
 */

const PI = Math.PI

/** Triângulos soltos, cada um com a sua cor ([a, b, c, cor]). `dupla` desenha o avesso também. */
function tris(lista, dupla = false) {
  const pos = [], col = []
  const c = new THREE.Color()
  for (const [a, b, d, cor] of lista) {
    c.set(cor)
    pos.push(...a, ...b, ...d)
    if (dupla) pos.push(...a, ...d, ...b)
    for (let i = 0; i < (dupla ? 6 : 3); i++) col.push(c.r, c.g, c.b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

/** quadrilátero a-b-c-d (em ordem) como dois triângulos da mesma cor */
const quad = (lista, a, b, c, d, cor) => { lista.push([a, b, c, cor], [a, c, d, cor]) }

/** Triângulo com a normal pra cima (pra terreno). */
function triCima(lista, a, b, d, cor) {
  const ux = b[0] - a[0], uz = b[2] - a[2], wx = d[0] - a[0], wz = d[2] - a[2]
  lista.push(uz * wx - ux * wz >= 0 ? [a, b, d, cor] : [a, d, b, cor])
}

const BASALTO = [0x4d4844, 0x5a534d, 0x433f3c, 0x625a52]
const ARENITO = [0xc0916a, 0xb5845e, 0xcaa07a]
const AREIA = 0xdcc797

// =====================================================================================
// 1. TÚNEL DO MORRO ALTO
// =====================================================================================

/**
 * Túnel reto atravessando a pista, com o morro por cima. A pista corre ao longo
 * de Z (o jogador vai pra −Z, entra pela boca em +Z) e o eixo dela é x = 0.
 * `meia` é a meia-largura do tubo por dentro (tem que passar do guard-rail) e
 * `comp` o comprimento entre as bocas. O morro é uma malha de altura que cobre
 * o tubo e abre uma trincheira na frente de cada boca. O escuro lá dentro é do
 * clima (`tuneis` na etapa), não daqui.
 */
export function tunel(rand, { meia = 9, comp = 400 } = {}) {
  const f = [], e = []
  const Z = comp / 2
  const PAREDE = 5.2                  // parede reta, depois a abóbada
  const ARCO = meia * 0.55
  const TOPO = PAREDE + ARCO
  const CONCRETO = 0xc9c3b5

  // ---------------- o tubo, por dentro (normais pra dentro)
  const perfil = [[-meia, -0.6], [-meia, 1.3], [-meia, PAREDE]]
  const N = 8
  for (let i = 1; i < N; i++) {
    const a = PI - (i / N) * PI
    perfil.push([Math.cos(a) * meia, PAREDE + Math.sin(a) * ARCO])
  }
  perfil.push([meia, PAREDE], [meia, 1.3], [meia, -0.6])
  const corSeg = (i) => (i === 0 || i === perfil.length - 2) ? 0x3b3a37       // rodapé escuro
    : (i === 1 || i === perfil.length - 3) ? 0xd9d2bd                          // azulejo claro
      : 0x8f8b82                                                               // concreto da abóbada
  const tubo = []
  const PASSO = 20
  for (let z0 = -Z; z0 < Z - 0.01; z0 += PASSO) {
    const z1 = Math.min(Z, z0 + PASSO)
    for (let i = 0; i < perfil.length - 1; i++) {
      const [xa, ya] = perfil[i], [xb, yb] = perfil[i + 1]
      quad(tubo, [xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1], mul(corSeg(i), ent(rand, 0.93, 1.05)))
    }
  }
  f.push(tris(tubo))

  // calçada de serviço entre o acostamento e a parede (senão o chão de fora aparece aqui dentro)
  for (const sx of [-1, 1]) {
    f.push(caixa(meia - 6.4, 0.4, comp, 0x8f8b82, { x: sx * (meia + 6.4) / 2, y: 0.2, variacao: 0.03 }))
  }

  // luminária de sódio em duas fileiras na abóbada, e o balizador no rodapé
  for (let z = -Z + 6; z < Z; z += 12) {
    for (const lado of [-1, 1]) {
      const a = PI / 2 + lado * PI * 0.17
      const x = Math.cos(a) * meia * 0.97, y = PAREDE + Math.sin(a) * ARCO * 0.97
      e.push(caixa(0.5, 0.16, 2.2, 0xffbf6a, { x, y, z, rz: -lado * 0.5, variacao: 0 }))
    }
  }
  for (let z = -Z + 3; z < Z; z += 18) {
    for (const lado of [-1, 1]) e.push(caixa(0.06, 0.18, 0.5, 0x9ff0ff, { x: lado * (meia - 0.03), y: 0.9, z, variacao: 0 }))
  }

  // ---------------- os emboques: muro de testa com a boca recortada
  const FX = 42, FY = TOPO + 5, ESP = 1.2
  const testa = []
  for (const lado of [1, -1]) {
    const z = lado * (Z + ESP / 2)
    for (const sx of [-1, 1]) {
      f.push(caixa(FX - meia, FY + 1.5, ESP, CONCRETO, { x: sx * (FX + meia) / 2, y: (FY - 1.5) / 2, z, variacao: 0.04 }))
      // balizamento zebrado na quina da boca
      for (let k = 0; k < 4; k++) {
        f.push(placa(0.7, 0.9, k % 2 ? 0x1d1d1f : 0xf2c21c, {
          x: sx * (meia + 0.35), y: 0.6 + k * 0.9, z: lado * (Z + ESP + 0.02), ry: lado > 0 ? 0 : PI,
        }))
      }
    }
    // o pano de cima da boca, acompanhando a abóbada (dos dois lados do muro)
    for (const zz of [lado * Z, lado * (Z + ESP)]) {
      for (let i = 2; i < perfil.length - 3; i++) {
        const [xa, ya] = perfil[i], [xb, yb] = perfil[i + 1]
        quad(testa, [xa, ya, zz], [xb, yb, zz], [xb, FY, zz], [xa, FY, zz], mul(CONCRETO, ent(rand, 0.95, 1.04)))
      }
    }
    // a espessura da testa, por baixo do arco (o intradorso da boca)
    for (let i = 2; i < perfil.length - 3; i++) {
      const [xa, ya] = perfil[i], [xb, yb] = perfil[i + 1]
      quad(testa, [xa, ya, lado * Z], [xb, yb, lado * Z], [xb, yb, lado * (Z + ESP)], [xa, ya, lado * (Z + ESP)], mul(CONCRETO, 0.8))
    }
    // coroamento
    f.push(caixa(2 * FX + 1, 0.8, ESP + 0.6, mul(CONCRETO, 0.9), { y: FY + 0.4, z, variacao: 0.03 }))
  }
  f.push(tris(testa, true))

  // ---------------- o morro por cima
  const X = 320, ZB = 230, H = 95
  const fase = [rand() * 6, rand() * 6]
  const altura = (x, z) => {
    const ax = Math.abs(x), az = Math.abs(z)
    if (ax >= X - 0.1 || az >= Z + ZB - 0.1) return -10
    const fx = (1 - (ax / X) ** 2) ** 1.4
    const dz = Math.max(0, az - Z) / ZB
    const fz = (1 - dz * dz) ** 1.2
    let h = H * fx * fz * (0.86 + 0.14 * Math.sin(x * 0.021 + fase[0]) * Math.cos(z * 0.017 + fase[1]))
    // atrás da testa o morro sobe em rampa; na frente da boca, a trincheira
    let lim = 13 + 0.9 * (Z - az) + 1.1 * Math.max(0, ax - FX + 2)
    if (az > Z - 0.5) lim = Math.min(lim, Math.max(-2, (ax - (meia + 4)) * 0.85))
    h = Math.min(h, lim)
    if (az < Z && ax < meia + 2) h = Math.max(h, TOPO + 1.5)
    return h
  }
  const nos = (max, passo, extras) => {
    const l = new Set([-max, max])
    for (let v = -max + passo; v < max; v += passo) l.add(Math.round(v * 10) / 10)
    for (const v of extras) { l.add(v); l.add(-v) }
    return [...l].sort((a, b) => a - b)
  }
  const xs = nos(X, 16, [meia + 1, meia + 4, 20, 30, FX])
  const zs = nos(Z + ZB, 20, [Z - 0.5, Z + 0.5, Z - 30, Z + 12, Z + 30])
  const P = xs.map((x) => zs.map((z) => {
    const borda = Math.abs(x) >= X || Math.abs(z) >= Z + ZB
    const h = altura(x, z)
    return [x, h + (h > 4 && !borda ? (rand() - 0.5) * 3 : 0), z]
  }))
  const morro = []
  const corMorro = (a, b, d) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
    const inclina = Math.abs(ny) / (Math.hypot(nx, ny, nz) || 1)
    const hr = (a[1] + b[1] + d[1]) / 3 / H
    let lista
    if (inclina < 0.55) lista = [0x7b7366, 0x6d665b, 0x857c6e]                 // corte de pedra
    else if (hr < 0.25) lista = [0x3f7a35, 0x47843b, 0x37702f]
    else if (hr < 0.6) lista = [0x2f6a34, 0x377a3a, 0x2b6232]
    else lista = [0x3f8a3e, 0x4a9644, 0x37803a]
    return mul(esc(rand, lista), ent(rand, 0.9, 1.08))
  }
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2
      if (Math.abs(cx) < meia + 4 && Math.abs(cz) > Z - 0.5) continue      // a trincheira fica aberta
      const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1]
      if (Math.max(a[1], b[1], c[1], d[1]) < -1.5) continue                // tudo embaixo do chão
      triCima(morro, a, b, c, corMorro(a, b, c))
      triCima(morro, a, c, d, corMorro(a, c, d))
    }
  }
  f.push(tris(morro))

  return fim(f, e, { painel: { largura: 16, altura: 2.4, x: 0, y: TOPO + 2.5, z: Z + ESP + 0.05 } })
}

// =====================================================================================
// 2. PLATAFORMA DE PESCA (Tramandaí)
// =====================================================================================

/**
 * Plataforma de concreto que entra mar adentro, ao longo de +X (o mar, quando
 * está à direita com giro 0). Escada na areia, tabuleiro sobre pilares,
 * guarda-corpo, postes de luz e pescador de caniço na beirada.
 */
export function plataformaPesca(rand, { comp = 300 } = {}) {
  const f = [], e = []
  const Y = 6.5, LARG = 4.2, X0 = 14
  const CONC = 0xc6c1b4, PILAR = 0xa9a397
  const xFim = X0 + comp

  // a casinha da entrada e a escada que sobe da areia
  f.push(caixa(7, 3.2, 6, 0xe9e2cf, { x: 2, y: 1.6, variacao: 0.03 }))
  f.push(caixa(7.6, 0.4, 6.6, 0x2f6b8c, { x: 2, y: 3.4 }))
  f.push(placa(1.4, 2.2, 0x3a3230, { x: 2, y: 1.1, z: 3.01 }))
  e.push(placa(2.2, 0.8, 0xffe2a0, { x: 2, y: 2.6, z: 3.02 }))
  f.push(ripa([5.5, 0, 0], [X0, Y, 0], 3.4, 0.5, CONC))
  for (const z of [-1.8, 1.8]) f.push(ripa([5.5, 1.0, z], [X0, Y + 1.0, z], 0.12, 0.12, 0xdedad0))

  // tabuleiro e a cabeça em T no fim
  f.push(caixa(comp, 0.6, LARG, CONC, { x: X0 + comp / 2, y: Y, variacao: 0.04 }))
  f.push(caixa(16, 0.6, 18, CONC, { x: xFim + 7, y: Y, variacao: 0.04 }))
  // pilares: pórtico duplo a cada 12 m, descendo até o fundo
  for (let x = X0 + 4; x <= xFim + 14; x += 12) {
    const zz = x > xFim ? [-7.5, -1.6, 1.6, 7.5] : [-1.6, 1.6]
    for (const z of zz) f.push(cilindro(0.38, 0.45, Y + 12, 6, PILAR, { x, y: (Y - 12) / 2, z }))
    f.push(caixa(0.6, 0.5, x > xFim ? 16 : LARG, mul(PILAR, 0.9), { x, y: Y - 0.55 }))
  }
  // guarda-corpo: corrimão contínuo e montante a cada 6 m
  for (const z of [-LARG / 2 + 0.1, LARG / 2 - 0.1]) {
    f.push(caixa(comp, 0.1, 0.1, 0xe2ded4, { x: X0 + comp / 2, y: Y + 1.3, z }))
    for (let x = X0; x <= xFim; x += 6) f.push(caixa(0.1, 1.0, 0.1, 0xe2ded4, { x, y: Y + 0.8, z }))
  }
  for (const z of [-8.9, 8.9]) f.push(caixa(16, 0.1, 0.1, 0xe2ded4, { x: xFim + 7, y: Y + 1.3, z }))
  f.push(caixa(0.1, 0.1, 18, 0xe2ded4, { x: xFim + 15, y: Y + 1.3 }))
  // o abrigo na ponta: cobertura azul sobre quatro pilares, a silhueta que se vê da pista
  for (const x of [xFim + 1, xFim + 13]) for (const z of [-7, 7]) f.push(caixa(0.4, 4.2, 0.4, 0xe2ded4, { x, y: Y + 2.4, z }))
  f.push(caixa(15, 0.5, 16, 0x2f6b8c, { x: xFim + 7, y: Y + 4.7, variacao: 0.04 }))
  f.push(cunha(16, 1.6, 15, 0x2f6b8c, { x: xFim + 7, y: Y + 4.95, ry: PI / 2 }))
  e.push(caixa(13, 0.15, 0.3, 0xfff0c0, { x: xFim + 7, y: Y + 4.4, variacao: 0 }))

  // postes
  for (let x = X0 + 10; x <= xFim + 10; x += 30) {
    const z = (Math.round(x / 30) % 2 ? 1 : -1) * (LARG / 2 - 0.2)
    f.push(caixa(0.14, 4.2, 0.14, 0x6a6e70, { x, y: Y + 2.4, z }))
    e.push(caixa(0.5, 0.18, 0.5, 0xfff0c0, { x, y: Y + 4.5, z, variacao: 0 }))
  }
  // pescadores: caniço pra fora do guarda-corpo
  const ROUPA = [0xd0402e, 0x2f5f9a, 0xe8c23a, 0x3a7a4a, 0xf0f0ea]
  for (let k = 0; k < 11; k++) {
    const naCabeca = k < 4
    const x = naCabeca ? xFim + ent(rand, 1, 14) : ent(rand, X0 + 40, xFim - 4)
    const lado = rand() < 0.5 ? -1 : 1
    const z = naCabeca ? lado * 8.3 : lado * (LARG / 2 - 0.5)
    const y = Y + 0.3
    f.push(caixa(0.5, 0.9, 0.35, esc(rand, ROUPA), { x, y: y + 0.95, z }))
    f.push(caixa(0.4, 0.7, 0.3, 0x3a3f4a, { x, y: y + 0.35, z }))
    f.push(bola(0.2, 0xc99a72, { x, y: y + 1.6, z }))
    if (rand() < 0.6) f.push(cone(0.34, 0.2, 6, esc(rand, [0xf2f2ea, 0xe8c23a, 0x2f5f9a]), { x, y: y + 1.8, z }))
    f.push(barra([x, y + 1.0, z], [x + ent(rand, -1.5, 1.5), y + 3.6, z + lado * 3.2], 0.02, 0.035, 3, 0x2a2a2a, 0))
  }
  return fim(f, e)
}

// =====================================================================================
// 3. BEIRA DA PRAIA: guarita, guarda-sol, duna, quiosque, casa de veraneio, barco
// =====================================================================================

/** Guarita de salva-vidas sobre palafita, olhando pro mar (+X). Bandeira no mastro. */
export function guarita(rand) {
  const f = []
  const H = 3.2
  const COR = esc(rand, [0xd8322c, 0xf0c419, 0xe9e4d6, 0xd8322c])
  const MAD = 0x9a7a52
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) f.push(barra([x * 1.2, -0.3, z * 1.2], [x * 0.95, H, z * 0.95], 0.08, 0.11, 5, MAD))
  }
  for (const z of [-1, 1]) f.push(ripa([-1.15, 0.5, z * 1.15], [1.0, 2.7, z * 1.0], 0.07, 0.07, mul(MAD, 0.9)))
  f.push(caixa(2.6, 0.18, 2.6, mul(MAD, 0.9), { y: H }))
  f.push(caixa(2.1, 1.9, 2.1, COR, { y: H + 1.05, variacao: 0.04 }))
  f.push(caixa(1.6, 0.8, 0.06, 0x26313a, { x: 0, y: H + 1.35, z: 1.06 }))
  f.push(caixa(0.06, 0.8, 1.6, 0x26313a, { x: 1.06, y: H + 1.35 }))
  f.push(cunha(2.8, 0.9, 2.8, 0xf2efe6, { y: H + 2.0 }))
  // escada atrás, do lado da pista
  for (const z of [-0.45, 0.45]) f.push(ripa([-2.4, 0, z], [-1.2, H, z], 0.07, 0.07, MAD))
  for (let k = 1; k < 6; k++) f.push(caixa(0.12, 0.06, 0.9, MAD, { x: -2.4 + 1.2 * k / 6, y: H * k / 6 }))
  // mastro e bandeira
  f.push(barra([1.3, H + 2.0, -1.3], [1.3, H + 5.2, -1.3], 0.04, 0.05, 4, 0xdedad0, 0))
  f.push(caixa(1.3, 0.8, 0.04, esc(rand, [0xd8322c, 0xf0c419, 0xd8322c]), { x: 1.95, y: H + 4.75, z: -1.3, ry: ent(rand, -0.3, 0.3) }))
  return fim(f, [])
}

const CORES_SOL = [0xd8322c, 0x2f6fc0, 0xf0c419, 0x2f9e5f, 0xf07a1c, 0xc23a8a, 0x29a3b8]

/** Guarda-sol de 8 gomos, dois tons alternados, dos dois lados. */
function guardaSol(lista, x, y, z, r, c1, c2) {
  const n = 8
  const A = [x, y + 0.5, z]
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * PI, a1 = ((i + 1) / n) * 2 * PI
    lista.push([A, [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], i % 2 ? c1 : c2])
  }
}

/** Um pedaço de areia ocupado: guarda-sóis, cadeira, toalha, isopor. Uns 20 × 12 m. */
export function guardaSois(rand) {
  const f = [], gomos = []
  const n = 3 + Math.floor(rand() * 4)
  for (let i = 0; i < n; i++) {
    const x = ent(rand, -9, 9), z = ent(rand, -5, 5)
    const c1 = esc(rand, CORES_SOL)
    f.push(barra([x, 0, z], [x + 0.25, 2.5, z], 0.035, 0.045, 4, 0xe6e2d8, 0))
    guardaSol(gomos, x + 0.25, 2.3, z, ent(rand, 1.3, 1.7), c1, rand() < 0.5 ? 0xf4f1e8 : esc(rand, CORES_SOL))
    // toalha estendida e cadeira de praia
    f.push(caixa(0.9, 0.03, 1.8, esc(rand, CORES_SOL), { x: x + 1.2, y: 0.02, z: z + 0.6, ry: ent(rand, -0.4, 0.4), variacao: 0 }))
    if (rand() < 0.7) {
      const cx = x - 0.9, cz = z + 0.4, cor = esc(rand, [0x2f6fc0, 0xf2f2ea, 0xd8322c, 0x2f9e5f])
      f.push(caixa(0.6, 0.06, 0.7, cor, { x: cx, y: 0.32, z: cz }))
      f.push(caixa(0.6, 0.7, 0.06, cor, { x: cx, y: 0.6, z: cz - 0.45, rx: -0.4 }))
    }
    if (rand() < 0.4) f.push(caixa(0.6, 0.4, 0.4, 0xf4f4f0, { x: x + 0.4, y: 0.2, z: z - 0.9 }))
  }
  return fim([...f, tris(gomos, true)], [])
}

/** Duna baixa e alongada, com tufo de capim-das-dunas. */
export function duna(rand) {
  const raio = ent(rand, 16, 28), alt = ent(rand, 6, 11)
  // areia clara em cima, e o pé tomado de restinga em manchas (senão some na praia)
  const g = morroGirado(rand, {
    raio, alt, lados: 10, tremor: 0.22,
    perfil: [[1.2, -1], [1, 0], [0.8, 0.28], [0.5, 0.7], [0.2, 0.95]],
    cor: (tt, r) => tt < 0.55 && r() < 0.45 ? esc(r, [0x7f8f4a, 0x8f9a55, 0x6f8445])
      : mul(degrade(0xe2cf9c, 0xf6ecce, tt), ent(r, 0.93, 1.06)),
  })
  g.scale(1.7, 1, 1)
  const f = [g]
  const n = 6 + Math.floor(rand() * 6)
  for (let i = 0; i < n; i++) {
    const a = rand() * 2 * PI, d = ent(rand, 0.15, 0.8)
    const x = Math.cos(a) * raio * d * 1.7, z = Math.sin(a) * raio * d
    const y = alt * Math.max(0, 1 - d * d) * 0.9
    f.push(cone(ent(rand, 0.5, 0.9), ent(rand, 0.8, 1.4), 4, esc(rand, [0x9aa25a, 0xa9a866, 0x8a9a50]), { x, y: y + 0.4, z }))
  }
  return fim(f, [])
}

/** Quiosque de beira-mar: balcão, cobertura de palha e o letreiro. */
export function quiosque(rand) {
  const f = [], e = []
  const MAD = 0x8f6a42
  for (const x of [-2, 2]) for (const z of [-2, 2]) f.push(caixa(0.2, 2.6, 0.2, MAD, { x, y: 1.3, z }))
  f.push(caixa(4.2, 1.1, 0.5, 0xe9dcc0, { y: 0.55, z: 1.9 }))
  f.push(caixa(4.4, 0.1, 0.8, MAD, { y: 1.15, z: 1.9 }))
  f.push(caixa(4.2, 1.1, 2.4, mul(MAD, 0.9), { y: 0.55, z: -0.8 }))
  f.push(cone(4.0, 2.2, 4, 0xcfb26a, { y: 3.6, ry: PI / 4, variacao: 0.12 }))
  f.push(caixa(3, 0.6, 0.1, esc(rand, CORES_SOL), { y: 2.35, z: 2.05 }))
  e.push(caixa(0.3, 0.3, 0.3, 0xfff0c0, { y: 2.5, variacao: 0 }))
  // mesinha de plástico com guarda-sol do lado
  const gomos = []
  for (const [x, z] of [[4.5, 2.5], [-4.2, 3]]) {
    f.push(cilindro(0.5, 0.5, 0.06, 8, 0xf4f4f0, { x, y: 0.72, z, variacao: 0 }))
    f.push(caixa(0.06, 0.72, 0.06, 0xf4f4f0, { x, y: 0.36, z }))
    f.push(barra([x, 0, z], [x, 2.4, z], 0.035, 0.04, 4, 0xe6e2d8, 0))
    guardaSol(gomos, x, 2.2, z, 1.5, esc(rand, CORES_SOL), 0xf4f1e8)
  }
  return fim([...f, tris(gomos, true)], e)
}

/** Casa de veraneio: alvenaria ou madeira em cor de praia, varanda na frente (+Z). */
export function casaVeraneio(rand) {
  const f = [], e = []
  const w = ent(rand, 7, 10), d = ent(rand, 6, 8), h = 2.9
  const madeira = rand() < 0.35
  const parede = madeira ? esc(rand, [0x9a6b42, 0xb07a4c, 0x7d9fb0])
    : esc(rand, [0x7ec8d3, 0xf2d16b, 0xa8d8a0, 0xf0a8a0, 0xf4efe2, 0x9fb9e6, 0xf4efe2])
  const telhado = esc(rand, [0xb2502e, 0x9a4428, 0x5f6b73, 0x3f6f8f, 0xb2502e])
  const y0 = madeira ? 0.9 : 0.3
  if (madeira) {
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-d / 2 + 0.4, d / 2 - 0.4]) {
      f.push(caixa(0.3, y0, 0.3, 0x6a5a48, { x, y: y0 / 2, z }))
    }
  } else f.push(caixa(w + 0.3, y0, d + 0.3, 0xbdb6a6, { y: y0 / 2 }))
  f.push(caixa(w, h, d, parede, { y: y0 + h / 2, variacao: 0.04 }))
  const alto = madeira ? ent(rand, 2.4, 3.4) : ent(rand, 1.3, 2.2)
  f.push(cunha(d + 1.4, alto, w + 0.8, telhado, { y: y0 + h, ry: PI / 2 }))
  // varanda: piso, dois esteios e o alpendre
  const zv = d / 2 + 1.2
  f.push(caixa(w * 0.8, 0.2, 2.4, mul(parede, 0.8), { y: y0, z: zv }))
  for (const sx of [-1, 1]) f.push(caixa(0.18, h, 0.18, 0xeeeae0, { x: sx * w * 0.38, y: y0 + h / 2, z: zv + 1 }))
  f.push(caixa(w * 0.84, 0.14, 2.8, telhado, { y: y0 + h - 0.1, z: zv + 0.1, rx: 0.12 }))
  // porta e janelas
  f.push(placa(0.9, 1.9, 0x5b3c2a, { y: y0 + 0.95, z: d / 2 + 0.01 }))
  for (const sx of [-1, 1]) {
    const x = sx * w * 0.3
    f.push(placa(1.2, 1.0, 0x2f3d48, { x, y: y0 + 1.6, z: d / 2 + 0.01 }))
    if (rand() < 0.4) e.push(placa(1.0, 0.8, 0xffd27a, { x, y: y0 + 1.6, z: d / 2 + 0.02 }))
  }
  // antena de TV no telhado e um muro baixinho na frente
  if (rand() < 0.6) f.push(barra([w * 0.2, y0 + h + alto * 0.6, 0], [w * 0.2, y0 + h + alto + 2.4, 0], 0.03, 0.03, 3, 0x9a9a9a, 0))
  if (rand() < 0.6) {
    for (const sx of [-1, 1]) f.push(caixa(w * 0.4, 0.7, 0.2, 0xeeeae0, { x: sx * w * 0.32, y: 0.35, z: d / 2 + 4 }))
  }
  return fim(f, e)
}

/** Barco de pesca de madeira, de casco colorido. Pra lagoa e pra barra do rio. */
export function barco(rand) {
  const f = []
  const casco = esc(rand, [0x2f6fc0, 0xd8322c, 0x2f9e5f, 0xf0f0ea, 0xf0c419])
  f.push(caixa(1.9, 0.8, 5, casco, { y: 0.3 }))
  f.push(cunha(1.9, 1.6, 0.8, casco, { y: 0.3, z: -2.5, rx: -PI / 2 }))
  f.push(caixa(2.0, 0.12, 5.1, 0xf2efe6, { y: 0.72 }))
  f.push(caixa(1.2, 0.9, 1.4, 0xf2efe6, { y: 1.2, z: 0.8 }))
  f.push(caixa(1.3, 0.1, 1.6, mul(casco, 0.8), { y: 1.7, z: 0.8 }))
  if (rand() < 0.5) f.push(barra([0, 0.7, -1], [0, 4.2, -1], 0.04, 0.06, 4, 0x8a6a45, 0))
  return fim(f, [])
}

// =====================================================================================
// 4. TORRES: as torres de basalto, o Morro do Farol, a Ilha dos Lobos e os balões
// =====================================================================================

/**
 * Torre de pedra de Torres: paredão quase vertical — arenito avermelhado no
 * pé, basalto escuro em colunas por cima, gramado no topo — com as furnas
 * (grutas do mar) abertas pro lado do mar (+X).
 */
export function torrePedra(rand, { alt = 56, raio = 42 } = {}) {
  const A = alt * ent(rand, 0.9, 1.1), R = raio * ent(rand, 0.9, 1.1)
  const g = morroGirado(rand, {
    raio: R, alt: A, lados: 16, tremor: 0.13, topo: true,
    perfil: [[1.2, -1], [1.06, 0], [1.02, 0.12], [1, 0.3], [0.96, 0.34], [0.95, 0.7], [0.92, 0.88], [0.8, 0.97], [0.5, 1]],
    cor: (tt, r) => tt < 0.33 ? esc(r, ARENITO) : tt < 0.93 ? esc(r, BASALTO) : esc(r, [0x6f9a48, 0x7aa64e, 0x5f8a40]),
  })
  g.scale(1.35, 1, 1)
  const f = [g]
  // as furnas: bocas escuras no pé, do lado do mar
  for (let k = 0; k < 3; k++) {
    const a = ent(rand, -0.5, 0.5)
    f.push(caixa(2, ent(rand, 5, 8), ent(rand, 5, 9), 0x1e1b1a, {
      x: Math.cos(a) * R * 1.35 * 1.02, y: 3, z: Math.sin(a) * R * 1.02, ry: -a, variacao: 0.05,
    }))
  }
  // pedras soltas no pé, onde bate a onda
  for (let k = 0; k < 8; k++) {
    const a = ent(rand, -1.2, 1.2)
    f.push(bola(ent(rand, 2, 5), esc(rand, BASALTO), {
      x: Math.cos(a) * R * 1.55, y: 0.5, z: Math.sin(a) * R * 1.15, sy: 0.55,
    }))
  }
  return fim(f, [])
}

/**
 * Morro do Farol: o maior dos três, gramado por cima e paredão de basalto no
 * pé, com o farol branco e vermelho lá no alto (a luz gira de noite).
 */
export function morroFarol(rand) {
  const R = 115, A = 58
  const g = morroGirado(rand, {
    raio: R, alt: A, lados: 16, tremor: 0.09, topo: true,
    perfil: [[1.25, -1], [1.1, 0], [1.02, 0.18], [0.96, 0.34], [0.8, 0.6], [0.55, 0.85], [0.28, 0.98], [0.1, 1]],
    cor: (tt, r) => tt < 0.12 ? esc(r, ARENITO)
      : tt < 0.36 ? esc(r, BASALTO)
        : mul(degrade(0x5a8a3e, 0x84b257, tt), ent(r, 0.9, 1.08)),
  })
  const f = [g], e = []
  // trilha de terra subindo pelo lado da pista
  for (let k = 0; k < 6; k++) {
    const t = k / 6
    f.push(caixa(3, 0.3, 14, 0xb59a6a, { x: -R * (0.9 - t * 0.75), y: A * (0.2 + t * 0.75), z: (k % 2 ? 1 : -1) * 6, ry: 0.3 * (k % 2 ? 1 : -1), rz: 0.5 }))
  }
  // o farol
  const yb = A - 1.5
  f.push(caixa(6, 3, 6, 0xeeeae0, { y: yb + 1.5 }))
  for (let k = 0; k < 4; k++) {
    f.push(cilindro(1.35 - k * 0.07, 1.42 - k * 0.07, 2.6, 8, k % 2 ? 0xd8322c : 0xf4f1ea, { y: yb + 3 + 1.3 + k * 2.6, variacao: 0.02 }))
  }
  const yl = yb + 3 + 4 * 2.6
  f.push(cilindro(2.0, 2.0, 0.3, 8, 0x3a3a3a, { y: yl + 0.15 }))
  e.push(cilindro(0.9, 0.9, 1.6, 8, 0xfff2b0, { y: yl + 1.1, variacao: 0 }))
  f.push(cone(1.3, 1.4, 8, 0xd8322c, { y: yl + 2.6 }))
  // o facho: uma lâmina de luz girando, só de noite
  const facho = junta([
    caixa(70, 1.4, 0.2, 0xfff2b0, { x: 36, variacao: 0 }),
    caixa(70, 1.4, 0.2, 0xfff2b0, { x: -36, variacao: 0 }),
  ])
  return fim(f, e, {
    vivos: [{
      emissivo: facho,
      pivo: { y: yl + 1.1 },
      update: (p, t, dt, ctx) => {
        p.visible = ctx.escuridao > 0.35
        p.rotation.y += dt * 0.9
      },
    }],
  })
}

/** Ilha dos Lobos: laje baixa de pedra no mar, manchada de branco, com lobo-marinho deitado. */
export function ilhaLobos(rand) {
  const g = morroGirado(rand, {
    raio: 60, alt: 8, lados: 12, tremor: 0.28, topo: true,
    perfil: [[1.35, -1], [1.15, 0], [1, 0.35], [0.8, 0.8], [0.55, 1]],
    cor: (tt, r) => r() < 0.25 && tt > 0.5 ? 0xdedcd2 : esc(r, BASALTO),
  })
  g.scale(1.6, 1, 1)
  const f = [g]
  for (let k = 0; k < 9; k++) {
    const a = rand() * 2 * PI, d = ent(rand, 0.4, 1.0)
    f.push(bola(ent(rand, 1.0, 1.6), esc(rand, [0x4a3a2c, 0x5a4634, 0x3a2e24]), {
      x: Math.cos(a) * 60 * 1.6 * d * 0.85, y: 8 * (1 - d * 0.6), z: Math.sin(a) * 60 * d * 0.85, sx: 1.8, sy: 0.6,
    }))
  }
  // espuma em volta
  const espuma = []
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * 2 * PI, a1 = ((i + 1) / 24) * 2 * PI
    const r0 = 60 * 1.12, r1 = 60 * (1.2 + (i % 3) * 0.05)
    const p = (a, r) => [Math.cos(a) * r * 1.6, 0.2, Math.sin(a) * r]
    quad(espuma, p(a0, r0), p(a0, r1), p(a1, r1), p(a1, r0), 0xf2f6f6)
  }
  f.push(tris(espuma, true))
  return fim(f, [])
}

/** Gomos do envelope de um balão (torno de 12 gomos, duas cores alternadas). */
function envelope(c1, c2, k = 1) {
  const perfil = [[0.9, 0], [2.4, 1.4], [5.4, 4.8], [7.0, 8.6], [7.1, 11.6], [5.8, 14.6], [3.4, 16.6], [0, 17.3]]
    .map(([r, y]) => [r * k, y * k])
  const n = 12, lista = []
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * PI, a1 = ((i + 1) / n) * 2 * PI
    const cor = i % 2 ? c1 : c2
    for (let k = 0; k < perfil.length - 1; k++) {
      const [ra, ya] = perfil[k], [rb, yb] = perfil[k + 1]
      const p = (r, y, a) => [Math.cos(a) * r, y, Math.sin(a) * r]
      quad(lista, p(ra, ya, a0), p(rb, yb, a0), p(rb, yb, a1), p(ra, ya, a1), k === 3 ? mul(cor, 0.88) : cor)
    }
  }
  return tris(lista, true)
}

/**
 * Os balões de Torres: três, cada um subindo e descendo devagar e derivando
 * com o vento, em volta do ponto onde a peça foi assentada.
 */
export function baloes(rand) {
  const pares = [[0xd8322c, 0xf0c419], [0x2f6fc0, 0xf4f1ea], [0x2f9e5f, 0xf07a1c], [0x8a3ab8, 0xf0c419]]
  const vivos = []
  for (let k = 0; k < 3; k++) {
    const [c1, c2] = pares[(k + Math.floor(rand() * 4)) % 4]
    // um tanto maior que o de verdade: é marco, tem que ler de longe
    const cesto = [
      caixa(2.4, 1.9, 2.4, 0x8a6a42, { y: -6 }),
      ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => ripa([x * 1.0, -5, z * 1.0], [x * 1.5, 0.3, z * 1.5], 0.07, 0.07, 0x3a3a3a, 0)),
    ]
    const x0 = (k - 1) * 90 + ent(rand, -15, 15), z0 = ent(rand, -60, 60), y0 = 45 + k * 28 + ent(rand, -8, 8)
    const fase = rand() * 10
    vivos.push({
      fosco: junta([envelope(c1, c2, 1.7), ...cesto]),
      emissivo: caixa(0.8, 1.0, 0.8, 0xffa040, { y: -2.7, variacao: 0 }),
      pivo: { x: x0, y: y0, z: z0 },
      update: (p, t) => {
        p.position.set(x0 + 25 * Math.sin((t + fase) * 0.03), y0 + 8 * Math.sin((t + fase) * 0.11), z0 + 15 * Math.cos((t + fase) * 0.023))
        p.rotation.y = (t + fase) * 0.05
      },
    })
  }
  return { fosco: null, emissivo: null, vivos }
}
