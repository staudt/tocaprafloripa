import * as THREE from 'three'
import { caixa, cilindro, cone, cunha, placa, junta, pinta } from '../geo.js'
import { ent, esc, mul, barra, ripa, bola, fim, morroGirado, degrade, janelasAcesas } from '../kit.js'

/**
 * Marcos do sul catarinense: o paredão da Serra Geral lá no fundo do arrozal,
 * a termelétrica de Capivari com fumaça e o trem do carvão, a Ponte Anita
 * Garibaldi em Laguna, os botos que pescam junto com o pessoal da tarrafa e o
 * sambaqui.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * chão em y = 0. Com giro 0 o modelo fica alinhado com a pista: −Z é pra onde
 * o jogador vai e +X é a direita da pista. As peças que moram à esquerda (o
 * paredão, a usina, o trem) viram a cara pra +X, que é o lado da estrada.
 */

const PI = Math.PI

/** Triângulos soltos, cada um com a sua cor ([a, b, c, cor]). */
function tris(lista) {
  const pos = [], col = []
  const c = new THREE.Color()
  for (const [a, b, d, cor] of lista) {
    c.set(cor)
    pos.push(...a, ...b, ...d)
    for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

/** Quadrilátero a-b-c-d com a normal virada pro lado da `dica`. */
function quadVirado(lista, a, b, c, d, cor, dica) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
  const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
  if (nx * dica[0] + ny * dica[1] + nz * dica[2] >= 0) lista.push([a, b, c, cor], [a, c, d, cor])
  else lista.push([a, c, b, cor], [a, d, c, cor])
}

// =====================================================================================
// 1. O PAREDÃO DA SERRA GERAL
// =====================================================================================

const BASALTO_SERRA = [0x6d5f55, 0x7a6a5c, 0x5f544c, 0x857262]
const MATA = [0x3e6a34, 0x46753a, 0x37602f]
const CAMPO = [0x9aa85a, 0xa8b262, 0x8e9e52]

/**
 * O paredão da serra visto do litoral: mata no pé, um penhasco de basalto
 * quase vertical e o campo lá em cima, chato. Corre ao longo de Z (`comp`) e
 * encara +X. Os cânions entram no planalto como dentes, de vez em quando.
 */
export function serraGeral(rand, { comp = 3000, alt = 300 } = {}) {
  const NZ = 48
  // perfil de través, de +X (o pé, perto da planície) pra −X (o planalto)
  //            x      y (fração de alt)  faixa
  const perfil = [
    [380, -0.05, 'mata'],
    [260, 0.10, 'mata'],
    [170, 0.24, 'mata'],
    [120, 0.30, 'pedra'],
    [100, 0.62, 'pedra'],
    [84, 0.93, 'pedra'],
    [60, 1.00, 'campo'],
    [-200, 1.03, 'campo'],
    [-600, 0.96, 'campo'],
  ]
  // recuo do penhasco ao longo de Z: ondula e abre cânion de vez em quando
  const recuo = []
  let canion = 0
  for (let i = 0; i <= NZ; i++) {
    if (canion > 0) canion--
    else if (i > 2 && i < NZ - 2 && rand() < 0.12) canion = 2
    const base = 25 * Math.sin(i * 0.7 + rand() * 0.6) + ent(rand, -12, 12)
    recuo.push(base - (canion > 0 ? ent(rand, 140, 220) : 0))
  }
  const altura = []
  for (let i = 0; i <= NZ; i++) altura.push(alt * ent(rand, 0.9, 1.1))

  const lista = []
  const ponto = (i, k) => {
    const [x, y, faixa] = perfil[k]
    const z = -comp / 2 + (i / NZ) * comp
    // o recuo pesa só no penhasco e no planalto; o pé fica no lugar
    const r = k >= 3 ? recuo[i] : recuo[i] * 0.35
    return [x + r, y * altura[i], z, faixa]
  }
  for (let i = 0; i < NZ; i++) {
    for (let k = 0; k < perfil.length - 1; k++) {
      const a = ponto(i, k), b = ponto(i + 1, k), c = ponto(i + 1, k + 1), d = ponto(i, k + 1)
      const faixa = perfil[k][2] === 'pedra' || perfil[k + 1][2] === 'pedra' ? 'pedra' : perfil[k][2]
      let cor
      if (faixa === 'mata') cor = esc(rand, MATA)
      else if (faixa === 'campo') cor = esc(rand, CAMPO)
      else {
        // o basalto em bandas: derrame sobre derrame
        const tt = (a[1] + d[1]) / (2 * alt)
        cor = mul(esc(rand, BASALTO_SERRA), 0.85 + 0.25 * ((Math.floor(tt * 7) % 2)))
      }
      quadVirado(lista, a.slice(0, 3), b.slice(0, 3), c.slice(0, 3), d.slice(0, 3), cor, [1, 0.4, 0])
    }
  }
  // as pontas: fecha com uma parede inclinada pra não ver o avesso
  for (const i of [0, NZ]) {
    const sz = i === 0 ? -1 : 1
    for (let k = 0; k < perfil.length - 1; k++) {
      const a = ponto(i, k), b = ponto(i, k + 1)
      const fora = (p) => [p[0], -10, p[2] + sz * 160]
      quadVirado(lista, a.slice(0, 3), b.slice(0, 3), fora(b), fora(a), esc(rand, MATA), [0, 0.3, sz])
    }
  }
  return fim([tris(lista)], [])
}

// =====================================================================================
// 2. A TERMELÉTRICA (Capivari de Baixo) e o trem do carvão
// =====================================================================================

const CONCRETO = 0xb8b4aa
const CINZA_AZUL = 0x8d99a3
const AZUL = 0x3f6f9a
const CARVAO = [0x232325, 0x2c2c2f, 0x1c1c1e]

/** Chaminé de concreto com as faixas vermelhas e brancas no alto e a luz de avião. */
function chamine(f, e, x, z, alt, r) {
  f.push(cilindro(r * 0.62, r, alt, 12, CONCRETO, { x, y: alt / 2, z, variacao: 0.03 }))
  const nFaixas = 4, hF = alt * 0.035
  for (let k = 0; k < nFaixas; k++) {
    const y = alt - hF * (k + 0.5)
    const rr = r * 0.62 + (r - r * 0.62) * (hF * (k + 0.5) / alt) + 0.05
    f.push(cilindro(rr, rr, hF, 12, k % 2 ? 0xf2efe6 : 0xc8322c, { x, y, z, variacao: 0.02 }))
  }
  f.push(cilindro(r * 0.66, r * 0.66, 1.2, 12, 0x3a3a3a, { x, y: alt + 0.6, z }))
  e.push(caixa(1.2, 1.2, 1.2, 0xff3020, { x, y: alt + 1.8, z, variacao: 0 }))
  e.push(caixa(1.0, 1.0, 1.0, 0xff3020, { x: x + r * 0.62, y: alt * 0.55, z, variacao: 0 }))
}

/** Uma baforada de fumaça: bola achatada, um pouco irregular. */
function baforada(rand, r) {
  return junta([
    bola(r, 0xe6e4e0, { sy: 0.8 }, 0),
    bola(r * 0.7, 0xd6d4d0, { x: r * 0.6, y: r * 0.2, z: r * 0.3, sy: 0.8 }, 0),
    bola(r * 0.6, 0xf0eeea, { x: -r * 0.5, y: r * 0.25, z: -r * 0.2, sy: 0.8 }, 0),
  ])
}

/**
 * A termelétrica: casa de caldeira, sala das turbinas, três chaminés soltando
 * fumaça pro lado do vento, o pátio de carvão com as esteiras e a subestação.
 * A frente (o pátio, as esteiras) encara +X, o lado da estrada.
 */
export function termeletrica(rand) {
  const f = [], e = []

  // sala das turbinas: comprida e baixa, na frente
  f.push(caixa(46, 24, 190, 0xc9c6bd, { x: 30, y: 12, variacao: 0.03 }))
  f.push(caixa(46.4, 3, 190.4, AZUL, { x: 30, y: 19, variacao: 0.02 }))
  f.push(cunha(46, 5, 190, 0x8a8f94, { x: 30, y: 24 }))
  janelasAcesas(rand, e, 180, 18, 46, 0.12, 6, 5)
  // (as janelas saem em ±Z do bloco; giradas pra frente da sala)
  for (let k = e.length - 1; k >= 0; k--) {
    const g = e[k]
    g.rotateY(PI / 2)
    g.translate(30, 0, 0)
  }

  // casas de caldeira: três torres altas atrás da sala
  for (const z of [-60, 0, 60]) {
    const h = ent(rand, 58, 66)
    f.push(caixa(34, h, 40, CINZA_AZUL, { x: -12, y: h / 2, z, variacao: 0.03 }))
    for (let y = 12; y < h - 4; y += 12) f.push(caixa(34.4, 1.2, 40.4, mul(CINZA_AZUL, 0.75), { x: -12, y, z, variacao: 0.02 }))
    f.push(caixa(36, 2, 42, 0x6f7a82, { x: -12, y: h + 1, z }))
    // o duto da caldeira pra chaminé
    f.push(caixa(10, 8, 10, 0x7f8a92, { x: -40, y: h * 0.55, z, variacao: 0.03 }))
    e.push(caixa(0.8, 0.8, 0.8, 0xff3020, { x: -12, y: h + 2.5, z, variacao: 0 }))
  }

  // as chaminés: uma enorme e duas menores
  const chamines = [[-62, 0, 150, 7.5], [-58, -95, 105, 5.5], [-58, 95, 100, 5.2]]
  for (const [x, z, a, r] of chamines) chamine(f, e, x, z, a, r)

  // pátio de carvão na frente, perto da estrada, com as esteiras subindo
  for (let k = 0; k < 6; k++) {
    const z = -150 + k * 60 + ent(rand, -10, 10), x = 150 + ent(rand, -20, 25)
    const g = morroGirado(rand, {
      raio: ent(rand, 22, 30), alt: ent(rand, 9, 14), lados: 9, tremor: 0.15,
      perfil: [[1.1, -0.2], [1, 0], [0.7, 0.55], [0.35, 0.9], [0.08, 1]],
      cor: (tt, r) => esc(r, CARVAO),
    })
    g.scale(1.3, 1, 0.8)
    g.translate(x, 0, z)
    f.push(g)
  }
  // esteiras: do pátio até a casa de caldeira, em cavalete
  for (const z of [-60, 60]) {
    const a = [150, 3, z * 0.9], b = [8, 46, z]
    f.push(ripa(a, b, 2.4, 1.6, 0x9a9a92))
    f.push(ripa([a[0], a[1] + 1.4, a[2]], [b[0], b[1] + 1.4, b[2]], 2.6, 0.4, 0x6f6f6a))
    for (let t = 0.15; t < 0.95; t += 0.2) {
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, zz = a[2] + (b[2] - a[2]) * t
      f.push(caixa(1.2, y, 1.2, 0x7a7a74, { x, y: y / 2, z: zz }))
    }
  }

  // subestação: torres de linha saindo pro lado da estrada
  for (const z of [-170, 170]) {
    for (let k = 0; k < 3; k++) {
      const x = 90 + k * 70
      f.push(cone(4, 34, 4, 0x8a8f94, { x, y: 17, z, variacao: 0.02 }))
      f.push(caixa(16, 0.8, 0.8, 0x8a8f94, { x, y: 30, z }))
      f.push(caixa(11, 0.8, 0.8, 0x8a8f94, { x, y: 24, z }))
    }
  }
  // muro e portão
  f.push(caixa(1, 3, 420, 0xd8d2c4, { x: 205, y: 1.5 }))

  // a fumaça: cada chaminé solta baforadas que sobem, crescem e vão com o vento
  const vivos = []
  const N = 7
  for (const [x, z, a] of chamines) {
    for (let k = 0; k < N; k++) {
      const fumo = baforada(rand, 6)
      const fase = k / N
      vivos.push({
        fosco: fumo,
        pivo: { x, y: a, z },
        fase: 0,
        update: (p, t) => {
          const u = (t * 0.045 + fase) % 1
          p.position.set(x + u * 25, a + 4 + u * 70, z + u * 95)
          p.scale.setScalar(0.5 + u * 2.6)
          p.visible = u < 0.94
        },
      })
    }
  }
  return fim(f, e, { vivos })
}

/** Vagão de carvão (hopper) ou a locomotiva, ao longo de Z (nariz em −Z). */
function vagao(lista, z, loco, rand) {
  if (loco) {
    lista.push(caixa(3.0, 3.6, 18, 0xe0762a, { y: 2.6, z, variacao: 0.03 }))
    lista.push(caixa(3.1, 0.6, 18.1, 0x2a2a2a, { y: 0.8, z }))
    lista.push(caixa(3.0, 1.0, 3.2, 0xf2efe6, { y: 3.8, z: z - 7.2 }))
    lista.push(caixa(2.6, 0.9, 0.1, 0x2a3440, { y: 3.9, z: z - 8.85 }))
    return
  }
  lista.push(caixa(3.0, 2.6, 12, 0x5a4a3e, { y: 2.3, z, variacao: 0.05 }))
  lista.push(cunha(2.8, 1.2, 11, esc(rand, CARVAO), { y: 3.6, z }))
  lista.push(caixa(2.6, 0.6, 12.4, 0x2a2a2a, { y: 0.7, z }))
}

/**
 * O trem do carvão da Tereza Cristina: trilho ao longo de Z e uma composição
 * comprida que vai e vem nele, uma locomotiva laranja e os vagões pretos.
 */
export function tremCarvao(rand, { comp = 1300 } = {}) {
  const f = []
  f.push(caixa(4.2, 0.5, comp, 0x8a7f72, { y: 0.25, variacao: 0.04 }))
  for (const x of [-0.75, 0.75]) f.push(caixa(0.12, 0.18, comp, 0x5a5a5a, { x, y: 0.58, variacao: 0 }))

  const trem = []
  vagao(trem, -9, true, rand)
  const n = 14
  for (let k = 0; k < n; k++) vagao(trem, 6 + k * 13, false, rand)
  const meio = comp / 2 - 20
  const VEL = 8.5                       // m/s, uns 30 km/h
  let frente = null                     // z do nariz da locomotiva (null = parado esperando)
  return fim(f, [], {
    vivos: [{
      fosco: junta(trem),
      pivo: { y: 0 },
      update: (p, t, dt, ctx) => {
        // vai no mesmo sentido do jogador, devagar: quando ele chega perto, o
        // trem sai uns 700 m na frente dele e é ultrapassado. No fim do trilho
        // para. Se o jogador some (voltou, pulou de etapa), arma de novo.
        const zJ = ctx.s - ctx.sJogador  // onde o jogador está, no z da peça
        if (frente == null || zJ > meio + 1500) {
          frente = Math.min(meio, Math.max(-meio, zJ - 700))
        } else {
          frente = Math.max(-meio, frente - VEL * dt)
        }
        p.position.z = frente + 18
      },
    }],
  })
}

// =====================================================================================
// 3. A PONTE ANITA GARIBALDI
// =====================================================================================

/**
 * A ponte estaiada de Laguna, das duas pistas: deitada ao longo de Z (o
 * jogador vai pra −Z), com a nossa pista centrada em x = 0 e a do outro
 * sentido à esquerda, do outro lado do canteiro. Os mastros ficam no canteiro
 * e os estais descem num plano só, em leque.
 *   meia     — meia-largura da nossa pista mais o acostamento
 *   canteiro — largura do canteiro
 *   contra   — meia-largura da pista do outro sentido
 *   comp     — comprimento total (o trecho estaiado é o do meio)
 */
export function ponteAnita(rand, { meia = 7.5, canteiro = 3, contra = 5, comp = 1400 } = {}) {
  const f = [], e = []
  const L = comp
  const xm = -(meia + canteiro / 2)                   // eixo do canteiro
  const xDir = meia + 0.4                             // mureta da direita
  const xEsq = -(meia + canteiro + 2 * contra + 0.4)  // mureta de fora da outra pista
  const larg = xDir - xEsq
  const xc = (xDir + xEsq) / 2
  const BRANCO = 0xeeece6, CLARO = 0xd6d3ca, LAJE = 0xa8a59c

  // laje e muretas de ponta a ponta
  f.push(caixa(larg + 0.6, 2.2, L, LAJE, { x: xc, y: -1.25, variacao: 0.03 }))
  for (const x of [xDir, xEsq]) {
    f.push(caixa(0.45, 1.05, L, CLARO, { x, y: 0.52, variacao: 0.03 }))
    f.push(caixa(0.7, 0.14, L, BRANCO, { x, y: 1.1, variacao: 0.02 }))
    f.push(caixa(0.8, 1.6, L, 0xc4c1b8, { x: x + Math.sign(x - xc) * 0.2, y: -1.4, variacao: 0.03 }))
  }
  // a defensa do canteiro (New Jersey) de cada lado
  for (const dx of [-canteiro / 2 + 0.3, canteiro / 2 - 0.3]) {
    f.push(caixa(0.5, 0.85, L, CLARO, { x: xm + dx, y: 0.42, variacao: 0.03 }))
  }

  // pilares, de 50 em 50, menos no vão estaiado
  const VAO = 110, ALT = 62                           // mastros em ±VAO, altura sobre a pista
  for (let z = -L / 2 + 25; z < L / 2; z += 50) {
    if (Math.abs(z) < VAO + 20) continue
    f.push(caixa(larg - 2, 1.6, 3, 0xb0ada4, { x: xc, y: -3.0, z }))
    for (const x of [meia * 0.3, xm - canteiro / 2 - contra]) {
      f.push(caixa(2.6, 16, 2.2, 0xa9a69d, { x, y: -11.5, z }))
    }
  }

  // os mastros: uma lâmina branca no canteiro, afinando pra cima, com o pé n'água
  for (const zp of [-VAO, VAO]) {
    f.push(caixa(5, 22, 7, 0xb8b5ac, { x: xm, y: -11, z: zp }))
    const n = 5
    for (let k = 0; k < n; k++) {
      const y0 = (ALT * k) / n, y1 = (ALT * (k + 1)) / n
      const w = 2.6 - k * 0.3, d = 5.2 - k * 0.6
      f.push(caixa(w, y1 - y0 + 0.02, d, BRANCO, { x: xm, y: (y0 + y1) / 2, z: zp, variacao: 0.02 }))
    }
    f.push(cone(1.2, 4, 4, BRANCO, { x: xm, y: ALT + 2, z: zp, ry: PI / 4 }))
    e.push(caixa(0.9, 0.9, 0.9, 0xff3020, { x: xm, y: ALT + 4.4, z: zp, variacao: 0 }))
    // filete de luz azul subindo pelo mastro (de noite é o que se vê)
    for (const s of [-1, 1]) {
      e.push(caixa(0.18, ALT - 6, 0.18, 0x8fd0ff, { x: xm + s * 0.9, y: (ALT - 6) / 2 + 3, z: zp + 2.4 * s, variacao: 0 }))
    }

    // os estais: 11 de cada lado, em leque, ancorados no alto do mastro
    const N = 11
    for (const lado of [-1, 1]) {
      for (let k = 0; k < N; k++) {
        const yA = ALT - 2 - k * 2.2
        const zD = zp + lado * (14 + k * 8.6)
        f.push(barra([xm, yA, zp + lado * 1.2], [xm, 1.2, zD], 0.09, 0.09, 3, 0xf4f2ec, 0))
      }
    }
  }

  // postes no canteiro, braço duplo, de 40 em 40
  for (let z = -L / 2 + 20; z < L / 2; z += 40) {
    if (Math.abs(Math.abs(z) - VAO) < 8) continue
    f.push(caixa(0.22, 10, 0.22, 0x7a7e80, { x: xm, y: 5, z, variacao: 0.02 }))
    for (const s of [-1, 1]) {
      f.push(caixa(2.4, 0.16, 0.16, 0x7a7e80, { x: xm + s * 1.2, y: 9.9, z, variacao: 0.02 }))
      e.push(caixa(0.9, 0.14, 0.36, 0xfff0c0, { x: xm + s * 2.2, y: 9.78, z, variacao: 0 }))
    }
  }

  // placa na cabeceira de quem chega (+Z), à direita
  const xs = meia + 3.2
  for (const dx of [-1.6, 1.6]) f.push(caixa(0.16, 4.2, 0.16, 0x6a6e70, { x: xs + dx, y: 2.1, z: L / 2 - 8, variacao: 0.02 }))
  f.push(caixa(4.4, 1.6, 0.14, 0x1e7a4a, { x: xs, y: 4.0, z: L / 2 - 8, variacao: 0.02 }))

  return fim(f, e, { painel: { largura: 4.2, altura: 1.4, x: xs, y: 4.0, z: L / 2 - 7.9 } })
}

// =====================================================================================
// 4. OS BOTOS DE LAGUNA, a pesca com tarrafa e o sambaqui
// =====================================================================================

/** Boto: corpo cinza fuselado, nadadeira nas costas, rabo. Nariz em −Z, à tona em y = 0. */
function corpoBoto() {
  const CINZA = 0x6f7c88, BARRIGA = 0xb7bec4
  return junta([
    bola(1, CINZA, { sx: 0.55, sy: 0.5, sz: 1.6 }, 1),
    bola(0.6, BARRIGA, { y: -0.18, sx: 0.45, sy: 0.3, sz: 1.3 }, 0),
    cone(0.18, 0.7, 4, CINZA, { z: -1.75, rx: -PI / 2 }),
    cunha(0.12, 0.6, 0.6, mul(CINZA, 0.8), { y: 0.42, z: 0.15 }),
    caixa(1.3, 0.08, 0.45, mul(CINZA, 0.85), { z: 1.75 }),
  ])
}

/** Pescador com água pela cintura; `tarrafa` abre a rede na frente dele. */
function pescador(lista, x, z, rand, tarrafa) {
  const pele = esc(rand, [0x8a5a3a, 0xb07a52, 0x6e4a30, 0xc8946a])
  const camisa = esc(rand, [0xd8322c, 0x2f6fc0, 0xf0c419, 0xe8e4da, 0x2f9e5f])
  lista.push(caixa(0.55, 0.8, 0.32, camisa, { x, y: 0.4, z }))
  lista.push(bola(0.17, pele, { x, y: 0.98, z }, 0))
  lista.push(cilindro(0.3, 0.3, 0.06, 8, 0xd9c48a, { x, y: 1.12, z }))
  lista.push(cone(0.18, 0.16, 8, 0xd9c48a, { x, y: 1.22, z }))
  // braços pra frente, segurando a tarrafa
  for (const s of [-1, 1]) lista.push(ripa([x + s * 0.3, 0.7, z], [x + s * 0.2, 0.55, z - 0.5], 0.12, 0.12, pele))
  if (tarrafa) {
    // a rede no ar, abrindo: um cone baixo e aberto, branco sujo
    const g = new THREE.ConeGeometry(2.4, 1.2, 10, 1, true)
    g.translate(0, 0, 0)
    lista.push(pinta(g, 0xe6e2d4, 0.05).translate(x, 1.6, z - 3.2))
  } else {
    lista.push(barra([x + 0.25, 0.55, z - 0.5], [x + 0.25, 0.05, z - 0.9], 0.18, 0.4, 6, 0xd8d4c6, 0))
  }
}

/**
 * Os botos de Laguna: uma fileira de pescadores com a água pela cintura,
 * tarrafa na mão, e os botos que tocam o peixe pra eles e pulam de vez em
 * quando. A fileira corre ao longo de Z e olha pra +X: do lado direito da
 * pista é a água funda, longe da margem.
 */
export function botos(rand) {
  const f = []
  for (let k = 0; k < 7; k++) {
    const x = ent(rand, -1.5, 1.5), z = -18 + k * 6 + ent(rand, -1, 1)
    // os pescadores olham pra água funda (+X): gira o boneco inteiro
    const p = []
    pescador(p, 0, 0, rand, k === 3)
    for (const g of p) { g.rotateY(-PI / 2); g.translate(x, 0, z) }
    f.push(...p)
  }
  // um caíque encostado
  f.push(caixa(1.3, 0.5, 4.2, 0x2f6fc0, { x: -6, y: 0.15, z: 26, ry: 0.4 }))

  // os botos: cada um no seu ciclo, pula em arco e some
  const vivos = []
  const nB = 4
  for (let k = 0; k < nB; k++) {
    const xb = 14 + k * 7 + ent(rand, -3, 3), zb = -25 + k * 16 + ent(rand, -4, 4)
    const per = ent(rand, 3.2, 5), fase = rand() * per
    const giro = ent(rand, -0.6, 0.6)
    vivos.push({
      fosco: corpoBoto(),
      pivo: { x: xb, y: 0, z: zb },
      fase: 0,
      update: (p, t) => {
        const u = ((t + fase) % per) / 1.3            // 1,3 s no ar e o resto embaixo
        if (u > 1) { p.visible = false; return }
        p.visible = true
        const ang = PI * u
        p.rotation.set(0, giro, 0, 'YXZ')
        const ax = Math.sin(giro), az = Math.cos(giro)
        const d = (u - 0.5) * 7
        p.position.set(xb - ax * d, -0.9 + 2.8 * Math.sin(ang), zb - az * d)
        // inclina seguindo o arco: nariz pra cima subindo, pra baixo descendo
        p.rotation.x = Math.cos(ang) * 0.9
      },
    })
  }
  return fim(f, [], { vivos })
}

/** Sambaqui: um morrote de concha antiga, gramado, com a casca branca aparecendo. */
export function sambaqui(rand) {
  const g = morroGirado(rand, {
    raio: 34, alt: 11, lados: 12, tremor: 0.12, topo: true,
    perfil: [[1.15, -0.3], [1, 0], [0.75, 0.55], [0.45, 0.9], [0.2, 1]],
    cor: (tt, r) => r() < 0.35 ? esc(r, [0xe8e2d2, 0xd8d0bc, 0xf0ece0]) : esc(r, [0x7a9a4a, 0x86a652, 0x6e8e42]),
  })
  g.scale(1.4, 1, 1)
  const f = [g]
  // plaquinha marrom de patrimônio, de frente pra estrada (+X)
  f.push(caixa(0.14, 1.6, 0.14, 0x5a3a22, { x: 52, y: 0.8, z: -1 }))
  f.push(caixa(0.14, 1.6, 0.14, 0x5a3a22, { x: 52, y: 0.8, z: 1 }))
  f.push(caixa(0.1, 1.0, 2.6, 0x6b3d1f, { x: 52.1, y: 1.9 }))
  return fim(f, [])
}
