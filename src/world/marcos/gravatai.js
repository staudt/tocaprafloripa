import * as THREE from 'three'
import { caixa, cilindro, placa, pinta, tr } from '../geo.js'
import { barra, ripa, pico, bola, orienta, dist, mul, ent, esc, fim } from '../kit.js'

/**
 * Marcos de Gravataí / Cachoeirinha / Freeway: ponte sobre o Rio Gravataí,
 * fábrica com chaminé, cegonha (caminhão cegonheiro), garça, junco, vaca e arrozal.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, frente (voltada pra pista) em +Z.
 * A ponte é a exceção: deitada ao longo da pista (Z), o jogador vai pra −Z e
 * +X é a direita da pista.
 */

const PI = Math.PI
const LUZES = [0xffd27a, 0xffc060, 0xffe6a8, 0xffb45a]    // janela acesa

// ------------------------------------------------------------ ferramentas locais

/** Geometria colorida a partir de uma lista plana de vértices (triângulos soltos). */
function malha(v, cor, variacao = 0.04) {
  if (!v.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return pinta(g, cor, variacao)
}

/** Quadrilátero A-B-C-D já virado pro lado da `dica` (vetor aproximado da normal). */
function quadro(v, A, B, C, D, dica) {
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2]
  const wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2]
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
  if (nx * dica[0] + ny * dica[1] + nz * dica[2] >= 0) v.push(...A, ...B, ...C, ...A, ...C, ...D)
  else v.push(...A, ...D, ...C, ...A, ...C, ...B)
}

/** Triângulo A-B-C virado pro lado da `dica`. */
function triangulo(v, A, B, C, dica) {
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2]
  const wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2]
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
  if (nx * dica[0] + ny * dica[1] + nz * dica[2] >= 0) v.push(...A, ...B, ...C)
  else v.push(...A, ...C, ...B)
}

/** Move uma lista de geometrias (rotação e depois translação, como o `tr`). */
function move(lista, o) {
  for (const g of lista) tr(g, o)
  return lista
}

/** Lâmina fina: pirâmide de 3 lados sem fundo (3 triângulos), base em a e ponta em b. */
function lamina(a, b, r, cor, variacao = 0.1) {
  const g = new THREE.ConeGeometry(r, dist(a, b), 3, 1, true)
  return orienta(pinta(g, cor, variacao), a, b)
}

// =====================================================================================
// 1. PONTE SOBRE O RIO GRAVATAÍ
// =====================================================================================

/**
 * Só o que faz a pista parecer ponte: mureta, laje, pilares e postes. Deitada
 * ao longo de Z (de −90 a +90); a pista (y = 0) já existe, o jogador vai pra −Z.
 * `largura` = meia-largura de pista + acostamento.
 */
export function ponteRio(rand, { largura = 10, canteiro = 0, contra = 0 } = {}) {
  const f = [], e = []
  const L = 180
  const xp = largura + 0.4                 // eixo das muretas
  const CONCRETO = 0xb9b5aa
  const CLARO = 0xcdc9be
  const LAJE = 0x96938a
  const POSTE = 0x6a6e70

  for (const s of [-1, 1]) {
    f.push(caixa(0.4, 1.0, L, CONCRETO, { x: s * xp, y: 0.5 }))               // mureta
    f.push(caixa(0.6, 0.12, L, CLARO, { x: s * xp, y: 1.06 }))                // capa (topo em 1,12)
    f.push(caixa(0.7, 1.6, L, 0xa8a49a, { x: s * xp, y: -0.8 }))              // face da laje
  }
  f.push(caixa(2 * (largura + 0.1), 1.5, L, LAJE, { y: -0.85 }))              // laje, por baixo da pista

  // pilares de 30 em 30 m: duas colunas e uma travessa, até y = −14
  for (const z of [-90, -60, -30, 0, 30, 60, 90]) {
    f.push(caixa(2 * xp - 0.2, 1.0, 2.2, 0xaaa69c, { y: -2.1, z }))
    for (const s of [-1, 1]) f.push(caixa(1.3, 11.4, 1.8, 0xa29e94, { x: s * largura * 0.55, y: -8.3, z }))
    // pilaretes da mureta, no mesmo ritmo
    for (const s of [-1, 1]) f.push(caixa(0.6, 1.3, 0.7, CLARO, { x: s * xp, y: 0.65, z }))
  }

  // postes de luz de 45 em 45 m, braço virado pra pista
  for (const z of [-67.5, -22.5, 22.5, 67.5]) {
    for (const s of [-1, 1]) {
      f.push(caixa(0.18, 7, 0.18, POSTE, { x: s * xp, y: 3.5, z, variacao: 0.03 }))
      f.push(caixa(1.6, 0.14, 0.14, POSTE, { x: s * (xp - 0.8), y: 6.95, z, variacao: 0.03 }))
      e.push(caixa(0.7, 0.12, 0.32, 0xfff0c0, { x: s * (xp - 1.5), y: 6.82, z, variacao: 0 }))
    }
  }

  // pista dupla: a laje segue por baixo do canteiro e da outra pista, com a
  // mureta de fora do lado de lá (`canteiro` e `contra` = meia-largura dela)
  if (contra > 0) {
    const x0 = -xp, x1 = -(largura + canteiro + 2 * contra + 0.4)
    f.push(caixa(x0 - x1, 1.5, L, LAJE, { x: (x0 + x1) / 2, y: -0.85 }))
    f.push(caixa(0.4, 1.0, L, CONCRETO, { x: x1, y: 0.5 }))
    f.push(caixa(0.6, 0.12, L, CLARO, { x: x1, y: 1.06 }))
    f.push(caixa(0.7, 1.6, L, 0xa8a49a, { x: x1, y: -0.8 }))
    for (const z of [-90, -60, -30, 0, 30, 60, 90]) {
      f.push(caixa(x0 - x1, 1.0, 2.2, 0xaaa69c, { x: (x0 + x1) / 2, y: -2.1, z }))
      f.push(caixa(1.3, 11.4, 1.8, 0xa29e94, { x: x1 + contra, y: -8.3, z }))
      f.push(caixa(0.6, 1.3, 0.7, CLARO, { x: x1, y: 0.65, z }))
    }
  }

  // placa verde em branco, na cabeceira de quem chega (+Z), à direita da pista
  const xs = largura + 3
  for (const dx of [-1.2, 1.2]) f.push(caixa(0.14, 3.2, 0.14, POSTE, { x: xs + dx, y: 1.6, z: 94, variacao: 0.03 }))
  f.push(caixa(3, 1.2, 0.12, 0x1e7a4a, { x: xs, y: 3.2, z: 94, variacao: 0.03 }))

  return fim(f, e)
}

// =====================================================================================
// 2. FÁBRICA
// =====================================================================================

/** Dente de serra: prisma triangular com a face de vidro vertical e a outra inclinada. */
function dente(vV, vI, vE, x0, x1, y0, alt, z0, z1, vira) {
  const xg = vira > 0 ? x0 : x1           // lado do vidro
  const xs = vira > 0 ? x1 : x0           // lado em que o telhado desce
  quadro(vV, [xg, y0, z0], [xg, y0, z1], [xg, y0 + alt, z1], [xg, y0 + alt, z0], [-vira, 0, 0])
  quadro(vI, [xg, y0 + alt, z0], [xg, y0 + alt, z1], [xs, y0, z1], [xs, y0, z0], [vira * alt, Math.abs(x1 - x0), 0])
  triangulo(vE, [xg, y0, z1], [xs, y0, z1], [xg, y0 + alt, z1], [0, 0, 1])
  triangulo(vE, [xg, y0, z0], [xs, y0, z0], [xg, y0 + alt, z0], [0, 0, -1])
}

/** Fábrica: galpão de shed (dente de serra), chaminé, escritório e docas. 60–90 × 40 m. */
export function fabrica(rand) {
  const f = [], e = []
  const W = Math.round(ent(rand, 60, 90)), D = 40, H = ent(rand, 12, 16)
  const nDentes = 4 + Math.floor(rand() * 3)
  const parede = esc(rand, [0xcfcabb, 0xc4c2b8, 0xd6d0be, 0xbfc1bd])
  const listra = mul(parede, 0.8)
  const TELHADO = 0x4f5256
  const lado = rand() < 0.5 ? -1 : 1                 // de que lado fica o escritório

  // corpo, laje do telhado e a barra de concreto na base
  f.push(caixa(W, H, D, parede, { y: H / 2, variacao: 0.04 }))
  f.push(caixa(W + 0.8, 0.4, D + 0.8, TELHADO, { y: H + 0.2, variacao: 0.04 }))
  f.push(placa(W, 1.0, 0x8c8a82, { y: 0.5, z: D / 2 + 0.05 }))

  // chapa ondulada: faixas verticais mais escuras na frente e nas duas laterais
  for (let x = -W / 2 + 1.5; x < W / 2; x += 3) f.push(placa(0.9, H - 1.8, listra, { x, y: 1.0 + (H - 1.8) / 2, z: D / 2 + 0.03 }))
  for (let z = -D / 2 + 1.5; z < D / 2; z += 3) {
    f.push(placa(0.9, H - 1.8, listra, { x: W / 2 + 0.03, y: 1.0 + (H - 1.8) / 2, z, ry: PI / 2 }))
    f.push(placa(0.9, H - 1.8, listra, { x: -W / 2 - 0.03, y: 1.0 + (H - 1.8) / 2, z, ry: -PI / 2 }))
  }

  // telhado dente de serra: vidro azulado de um lado, chapa do outro
  const vV = [], vI = [], vE = []
  const vira = rand() < 0.5 ? -1 : 1
  const wd = W / nDentes
  const alt = ent(rand, 3, 4)
  for (let i = 0; i < nDentes; i++) {
    dente(vV, vI, vE, -W / 2 + i * wd, -W / 2 + (i + 1) * wd, H + 0.4, alt, -D / 2, D / 2, vira)
  }
  f.push(malha(vV, 0x86a3b8, 0.06), malha(vI, 0x5d6165, 0.05), malha(vE, parede, 0.04))

  // escritório na frente (+Z), com duas fileiras de janelas, algumas acesas
  const ow = Math.round(ent(rand, 18, 22)), od = 10, oh = 7.5
  const ox = lado * (W / 2 - ow / 2 - 3)
  const oz = D / 2 + od / 2
  const zf = D / 2 + od + 0.04
  f.push(caixa(ow, oh, od, esc(rand, [0xd9d4c6, 0xc7c3b6, 0xbdb8aa]), { x: ox, y: oh / 2, z: oz }))
  f.push(caixa(ow + 0.8, 0.4, od + 0.8, TELHADO, { x: ox, y: oh + 0.2, z: oz }))
  f.push(caixa(ow + 0.12, 0.9, od + 0.12, esc(rand, [0x2f5f9a, 0xb8322a, 0x2f7a4a]), { x: ox, y: oh - 0.8, z: oz }))
  f.push(placa(2.2, 2.4, 0x2b3a47, { x: ox - ow / 2 + 2, y: 1.2, z: zf }))     // porta de vidro
  for (const y of [3.0, 5.2]) {
    for (let x = ox - ow / 2 + 4.5; x < ox + ow / 2 - 1.2; x += 2.8) {
      if (rand() < 0.45) e.push(placa(1.5, 1.3, esc(rand, LUZES), { x, y, z: zf + 0.01 }))
      else f.push(placa(1.5, 1.3, 0x3b4a58, { x, y, z: zf }))
    }
  }

  // docas de carga na frente do galpão, do lado oposto ao escritório
  const nDocas = 2 + Math.floor(rand() * 2)
  for (let k = 0; k < nDocas; k++) {
    const x = -lado * (W / 2 - 10 - k * 11)
    f.push(caixa(6.4, 1.2, 2.4, 0xa9a69c, { x, y: 0.6, z: D / 2 + 1.2 }))     // plataforma
    f.push(placa(4.6, 4.4, 0x24272b, { x, y: 3.4, z: D / 2 + 0.12 }))           // portão aberto, escuro
    f.push(caixa(6.4, 0.3, 2.8, 0x6b6e72, { x, y: 6.1, z: D / 2 + 1.4 }))       // marquise
    e.push(placa(0.9, 0.26, 0xffe9b0, { x, y: 5.75, z: D / 2 + 0.14 }))         // lâmpada
  }

  // chaminé ao lado, atrás, ligada ao galpão por um duto
  const sc = rand() < 0.5 ? -1 : 1
  const cx = sc * (W / 2 + 7), cz = -8
  const Hc = ent(rand, 35, 45)
  f.push(caixa(7, 3, 7, 0x9a978d, { x: cx, y: 1.5, z: cz }))
  f.push(barra([cx, 3, cz], [cx, Hc - 8, cz], 2.6, 3.0, 8, 0xb6b1a5, 0.05, true))
  const bandas = [0xc8312a, 0xeeeeea, 0xc8312a, 0xeeeeea]
  for (let i = 0; i < 4; i++) {
    const y0 = Hc - 8 + i * 2
    f.push(barra([cx, y0, cz], [cx, y0 + 2, cz], 2.5 + (i === 3 ? 0 : 0.03), 2.6 - i * 0.03, 8, bandas[i], 0.03, true))
  }
  f.push(cilindro(2.1, 2.1, 0.3, 8, 0x33353a, { x: cx, y: Hc + 0.1, z: cz, variacao: 0.03 }))   // boca
  e.push(caixa(0.6, 0.6, 0.6, 0xff3a2a, { x: cx, y: Hc + 0.55, z: cz, variacao: 0 }))           // luz de obstáculo
  f.push(caixa(4.8, 1.5, 1.5, 0x8d9096, { x: sc * (W / 2 + 2.4), y: 8, z: cz, variacao: 0.04 })) // duto

  // dois tanques de armazenagem na frente da chaminé, com tubo de ligação
  for (const z of [11, 19]) {
    f.push(cilindro(3, 3, 8, 8, 0xc9cdcf, { x: sc * (W / 2 + 8), y: 4, z, variacao: 0.05 }))
    f.push(cilindro(0.2, 3.2, 1.2, 8, 0x8a8e92, { x: sc * (W / 2 + 8), y: 8.6, z, variacao: 0.05 }))
  }
  f.push(barra([sc * (W / 2 + 8), 6.5, 11], [sc * (W / 2 + 8), 6.5, 19], 0.35, 0.35, 5, 0x6d7478, 0.04, true))
  f.push(barra([sc * (W / 2 + 8), 6.5, 11], [sc * (W / 2 + 0.2), 6.5, 4], 0.3, 0.3, 5, 0x6d7478, 0.04, true))

  // caixa d'água elevada, às vezes, do outro lado
  if (rand() < 0.5) {
    const tx = -sc * (W / 2 + 11), tz = 4
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      f.push(barra([tx + sx * 2.3, 0, tz + sz * 2.3], [tx + sx * 1.7, 12, tz + sz * 1.7], 0.25, 0.3, 4, 0x8a8e92, 0.04, true))
    }
    f.push(cilindro(3, 3, 4.5, 8, 0xb4c3cc, { x: tx, y: 14.25, z: tz, variacao: 0.05 }))
    f.push(cilindro(0.2, 3.3, 1.8, 8, 0x6d7478, { x: tx, y: 17.4, z: tz, variacao: 0.05 }))
  }

  return fim(f, e)
}

// =====================================================================================
// 3. CEGONHA (caminhão cegonheiro, parado, nariz em −Z)
// =====================================================================================

/** Carro de brinquedo: saia escura, corpo, cabine de vidro e teto. Nariz em −Z. */
function carrinho(cor, x, y, z, inverte) {
  const dz = inverte ? -0.2 : 0.2         // a cabine fica mais pra trás
  return [
    caixa(1.6, 0.3, 3.2, 0x1c1d20, { x, y: y + 0.2, z, variacao: 0 }),
    caixa(1.75, 0.55, 3.5, cor, { x, y: y + 0.6, z, variacao: 0.05 }),
    caixa(1.55, 0.5, 1.9, 0x2c3a46, { x, y: y + 1.12, z: z + dz, variacao: 0.03 }),
    caixa(1.5, 0.07, 1.7, mul(cor, 0.95), { x, y: y + 1.4, z: z + dz, variacao: 0.03 }),
  ]
}

/** Cegonha: cavalo com cabine + carreta de dois andares com 6 a 8 carros. ~20 × 2,6 × 4,5 m. */
export function cegonha(rand) {
  const f = [], e = []
  const ACO = 0x5f6469, ESC = 0x2a2c2f
  const corCab = esc(rand, [0xeeeeea, 0xc2302a, 0x2c5aa0])
  const faixaCab = corCab === 0xeeeeea ? 0x2c5aa0 : 0xeeeeea

  // chassi e cabine (nariz em −Z)
  f.push(caixa(1.8, 0.35, 19.6, ESC, { y: 0.85, z: 0.1, variacao: 0.03 }))
  f.push(caixa(2.5, 2.7, 2.4, corCab, { y: 2.35, z: -8.8 }))
  f.push(caixa(2.54, 0.4, 2.44, faixaCab, { y: 1.8, z: -8.8, variacao: 0.03 }))
  f.push(caixa(2.4, 0.8, 2.2, mul(corCab, 0.9), { y: 4.1, z: -8.2 }))           // defletor do teto
  f.push(caixa(2.6, 0.4, 0.4, ESC, { y: 0.7, z: -10.1, variacao: 0.03 }))        // para-choque
  f.push(placa(2.1, 1.1, 0x1d2a36, { y: 2.95, z: -10.02, ry: PI }))              // para-brisa
  f.push(placa(1.4, 0.7, 0x26282a, { y: 1.55, z: -10.02, ry: PI }))              // grade
  for (const s of [-1, 1]) {
    f.push(placa(1.6, 0.9, 0x1d2a36, { x: s * 1.26, y: 2.95, z: -8.5, ry: s * PI / 2 }))
    e.push(placa(0.4, 0.25, 0xfff4c8, { x: s * 1.0, y: 1.55, z: -10.03, ry: PI }))   // faróis
    e.push(placa(0.3, 0.2, 0xff2a1a, { x: s * 0.9, y: 1.1, z: 9.92 }))              // lanternas
  }
  f.push(barra([0.95, 1.2, -7.3], [0.95, 4.2, -7.3], 0.1, 0.1, 5, 0x8d9096, 0.03, true))   // escapamento

  // rodas: dianteira, tração e dois eixos da carreta
  const eixos = [[-8.6, 0.35], [-4.9, 0.5], [6.3, 0.5], [7.7, 0.5]]
  for (const [z, larg] of eixos) {
    for (const s of [-1, 1]) f.push(cilindro(0.5, 0.5, larg, 8, 0x1b1c1e, { x: s * 1.1, y: 0.5, z, rz: PI / 2, variacao: 0.1 }))
  }

  // carreta: dois pisos de viga fina, colunas e diagonais
  const ZC = 2.0, LC = 15.4
  for (const y of [1.2, 3.0]) {
    f.push(caixa(2.5, 0.16, LC, ACO, { y, z: ZC, variacao: 0.04 }))
    for (const s of [-1, 1]) f.push(caixa(0.12, 0.3, LC, ESC, { x: s * 1.25, y, z: ZC, variacao: 0.03 }))
  }
  for (const s of [-1, 1]) {
    for (const z of [-5.5, 2.0, 9.5]) f.push(caixa(0.12, 1.7, 0.12, ACO, { x: s * 1.25, y: 2.1, z, variacao: 0.03 }))
    f.push(ripa([s * 1.25, 1.3, -5.5], [s * 1.25, 2.95, 2.0], 0.08, 0.06, ACO, 0.03))
    f.push(ripa([s * 1.25, 2.95, 2.0], [s * 1.25, 1.3, 9.5], 0.08, 0.06, ACO, 0.03))
  }
  f.push(caixa(2.4, 0.3, 0.2, ESC, { y: 0.8, z: 9.85, variacao: 0.03 }))         // para-choque traseiro

  // carros: 4 por andar, de 6 a 8 no total
  const cores = [0xc2302a, 0x2c5aa0, 0xe8e6de, 0x222428, 0x8d9296, 0xd9b02e, 0x3b8a4f, 0x7a2a2a]
  const vagas = []
  for (const y of [1.3, 3.08]) for (const z of [-3.9, -0.1, 3.7, 7.5]) vagas.push([y, z])
  let vazias = 8 - (6 + Math.floor(rand() * 3))
  for (const [y, z] of vagas) {
    if (vazias > 0 && rand() < 0.3) { vazias--; continue }
    f.push(...carrinho(esc(rand, cores), 0, y, z, rand() < 0.2))
  }

  return fim(f, e)
}

// =====================================================================================
// 4. GARÇA
// =====================================================================================

/** Garça-branca em pé, ~1,1 m, olhando pra −Z. */
export function garca() {
  const f = []
  const BRANCO = 0xf3f1ea, SOMBRA = 0xdcd9d0, BICO = 0xe0b030, PERNA = 0x2a2a28

  f.push(bola(0.2, BRANCO, { y: 0.62, z: 0.05, sx: 0.7, sy: 0.75, sz: 1.5, variacao: 0.04 }))     // corpo
  for (const s of [-1, 1]) f.push(pico([s * 0.11, 0.7, -0.1], [s * 0.12, 0.6, 0.4], 0.08, 3, SOMBRA, 1, 0.04))   // asas
  f.push(pico([0, 0.64, 0.3], [0, 0.56, 0.5], 0.08, 3, BRANCO, 1, 0.04))                                 // cauda

  // pescoço em S, três segmentos
  const P = [[0, 0.7, -0.22], [0, 0.83, -0.38], [0, 0.95, -0.28], [0, 1.04, -0.38]]
  for (let i = 0; i < 3; i++) f.push(barra(P[i], P[i + 1], 0.05, 0.065, 4, BRANCO, 0.03, true))
  f.push(bola(0.055, BRANCO, { y: 1.07, z: -0.4, sy: 0.9, sz: 1.3, variacao: 0.03 }))             // cabeça
  f.push(pico([0, 1.06, -0.44], [0, 1.04, -0.68], 0.025, 3, BICO, 1, 0.02))                        // bico

  // pernas finas e pés abertos
  for (const s of [-1, 1]) {
    f.push(barra([s * 0.05, 0, 0.08], [s * 0.05, 0.5, 0.05], 0.015, 0.015, 3, PERNA, 0.02, true))
    f.push(pico([s * 0.05, 0.01, 0.12], [s * 0.05, 0.01, -0.1], 0.03, 3, PERNA, 1, 0.02))
  }
  return fim(f, [])
}

// =====================================================================================
// 5. JUNCO / TABOA
// =====================================================================================

/** Moita de junco com algumas taboas de espiga marrom. 1,5–2,5 m, ~2 m de base. */
export function junco(rand) {
  const f = []
  const VERDES = [0x6f8f3a, 0x5f8236, 0x7c9a44, 0x8aa04a]
  const PALHA = [0xb7a560, 0xa89a58, 0xc2b36e]
  const n = 8 + Math.floor(rand() * 7)
  const nTaboas = 3 + Math.floor(rand() * 3)
  for (let i = 0; i < n; i++) {
    const ang = rand() * 2 * PI
    const r = Math.sqrt(rand()) * 0.9
    const bx = Math.cos(ang) * r, bz = Math.sin(ang) * r
    const taboa = i < nTaboas
    const h = taboa ? ent(rand, 1.6, 2.2) : ent(rand, 1.4, 2.5)
    const lean = taboa ? ent(rand, 0.04, 0.15) : ent(rand, 0.15, 0.6)
    const A = [bx, 0, bz]
    const B = [bx + Math.cos(ang) * lean, h, bz + Math.sin(ang) * lean]
    if (taboa) {
      f.push(lamina(A, B, 0.045, esc(rand, VERDES)))
      // espiga marrom perto da ponta
      const u = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]
      f.push(barra(u(0.78), u(0.97), 0.07, 0.07, 5, 0x5a3a22, 0.06, true))
      f.push(lamina(u(0.97), [B[0], B[1] + 0.2, B[2]], 0.07, 0x5a3a22, 0.05))
    } else {
      f.push(lamina(A, B, ent(rand, 0.07, 0.13), rand() < 0.25 ? esc(rand, PALHA) : esc(rand, VERDES)))
    }
  }
  return fim(f, [])
}

// =====================================================================================
// 6. VACA
// =====================================================================================

/** Vaca de pasto: holandesa, marrom ou castanha, às vezes de cabeça baixa. Nariz em −Z. */
export function vaca(rand) {
  const f = []
  const sorte = rand()
  const holandesa = sorte < 0.45
  const cor = holandesa ? 0xece8e0 : (sorte < 0.75 ? 0x7b4b2d : 0xb98c57)
  const mancha = holandesa ? 0x24242a : mul(cor, 0.78)
  const pastando = rand() < 0.4

  // tronco e pernas
  f.push(caixa(0.85, 0.85, 1.7, cor, { y: 1.15, z: 0.2, variacao: 0.05 }))
  for (const x of [-0.28, 0.28]) for (const z of [-0.4, 0.8]) f.push(caixa(0.18, 0.75, 0.18, mul(cor, 0.92), { x, y: 0.375, z, variacao: 0.04 }))
  f.push(caixa(0.3, 0.15, 0.3, 0xe6aaa0, { y: 0.68, z: 0.75, variacao: 0.03 }))      // úbere
  f.push(ripa([0, 1.55, 1.02], [0, 0.75, 1.14], 0.07, 0.07, mul(cor, 0.85), 0.04))   // rabo

  // manchas: caixas um pouco mais largas que o corpo, só de um lado e por cima
  const nM = holandesa ? 4 : (rand() < 0.5 ? 0 : 2)
  for (let i = 0; i < nM; i++) {
    const s = i % 2 ? 1 : -1
    f.push(caixa(0.3, ent(rand, 0.45, 0.8), ent(rand, 0.45, 0.8), mancha, {
      x: s * 0.3 + (rand() - 0.5) * 0.1, y: 1.3 + (rand() - 0.5) * 0.12, z: -0.3 + i * 0.4 + (rand() - 0.5) * 0.2, variacao: 0.03,
    }))
  }

  // pescoço
  const cab = pastando ? [0, 0.62, -1.15] : [0, 1.35, -1.05]
  f.push(ripa([0, 1.28, -0.5], [cab[0], cab[1] + (pastando ? 0.15 : 0), cab[2] + 0.2], 0.38, 0.36, cor, 0.04))

  // cabeça (feita na origem e depois movida/inclinada)
  const corCab = holandesa && rand() < 0.5 ? 0x24242a : cor
  const cabeca = [
    caixa(0.46, 0.5, 0.6, corCab, { variacao: 0.04 }),
    caixa(0.34, 0.22, 0.24, holandesa || sorte > 0.75 ? 0xd9a89a : 0x4a3426, { y: -0.12, z: -0.34, variacao: 0.03 }),
    ...[-1, 1].map((s) => caixa(0.2, 0.08, 0.12, mul(corCab, 0.85), { x: s * 0.28, y: 0.12, z: 0.1, variacao: 0.03 })),
    ...[-1, 1].map((s) => caixa(0.05, 0.12, 0.05, 0xe8e2cc, { x: s * 0.15, y: 0.26, z: 0.05, variacao: 0.02 })),
  ]
  move(cabeca, { rx: pastando ? -0.8 : 0, x: cab[0], y: cab[1], z: cab[2] })
  f.push(...cabeca)
  return fim(f, [])
}

// =====================================================================================
// 7. ARROZAL
// =====================================================================================

/** Ladrilho de arrozal 60 × 50 m: 2–3 parcelas entre taipas, umas verdes, outras alagadas. */
export function arrozal(rand) {
  const f = []
  const AW = 60, AD = 50
  const TAIPA = 0x7d7a45
  const n = 2 + (rand() < 0.5 ? 1 : 0)

  // taipas de borda (meia largura, pra fechar em 1,2 m com o ladrilho vizinho)
  for (const s of [-1, 1]) {
    f.push(caixa(0.6, 0.4, AD, TAIPA, { x: s * (AW / 2 - 0.3), y: 0.2, variacao: 0.06 }))
    f.push(caixa(AW, 0.4, 0.6, TAIPA, { z: s * (AD / 2 - 0.3), y: 0.2, variacao: 0.06 }))
  }

  // cortes em z entre as parcelas
  const cortes = [-AD / 2]
  if (n === 2) cortes.push(ent(rand, -7, 7))
  else cortes.push(-AD / 6 + ent(rand, -3, 3), AD / 6 + ent(rand, -3, 3))
  cortes.push(AD / 2)
  for (let i = 1; i < cortes.length - 1; i++) f.push(caixa(AW, 0.4, 1.2, TAIPA, { z: cortes[i], y: 0.2, variacao: 0.06 }))

  const verdes = [0x6fb83a, 0x7cc243, 0x5fae3b, 0x86c84a]
  const alagadas = []
  for (let i = 0; i < n; i++) alagadas.push(rand() < 0.4)
  if (alagadas.every(Boolean)) alagadas[0] = false

  for (let i = 0; i < n; i++) {
    const z0 = cortes[i] + 0.6, z1 = cortes[i + 1] - 0.6
    const dz = z1 - z0, zc = (z0 + z1) / 2
    const lar = AW - 1.2
    if (alagadas[i]) {
      f.push(placa(lar, dz, 0x8fb6d0, { y: 0.06, z: zc, rx: -PI / 2 }))
    } else {
      f.push(placa(lar, dz, esc(rand, verdes), { y: 0.05, z: zc, rx: -PI / 2 }))
      // um trecho de outro tom de verde (plantio de outra data)
      const w2 = ent(rand, 12, 30), x2 = ent(rand, -lar / 2 + w2 / 2, lar / 2 - w2 / 2)
      f.push(placa(w2, dz, esc(rand, verdes), { x: x2, y: 0.07, z: zc, rx: -PI / 2 }))
    }
    // fileiras de plantio ao longo de X
    const m = Math.max(3, Math.floor(dz / 1.7))
    const corFila = alagadas[i] ? 0x7fbf50 : mul(esc(rand, verdes), 0.9)
    const larg = alagadas[i] ? 0.2 : 0.4
    for (let k = 0; k < m; k++) {
      f.push(placa(lar - 1, larg, corFila, { y: 0.1, z: z0 + (k + 0.5) * (dz / m), rx: -PI / 2 }))
    }
  }
  return fim(f, [])
}
