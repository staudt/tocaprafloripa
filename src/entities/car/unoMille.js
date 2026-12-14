import * as THREE from 'three'
import {
  corpo, anel, montaCarro, texturaTexto, caixa, cilindro, tr, junta, pinta,
} from './carFactory.js'

/**
 * Fiat Uno Mille.
 *
 * 3,70 × 1,58 × 1,43 m, entre-eixos 2,36. Silhueta Giugiaro: duas caixas,
 * capô curto em cunha, coluna C larga e tampa traseira em pé.
 *
 * O orçamento de detalhe vai quase todo pra traseira, que é de onde o jogador
 * olha o carro a viagem inteira. O que faz um Uno parecer um Uno, em ordem:
 *   1. as lanternas altas nos cantos, âmbar em cima e vermelha embaixo
 *   2. o vigia grande em pé, com borracha preta em volta e o limpador torto
 *   3. a calha de chuva correndo na beirada do teto
 *   4. o para-choque preto fosco, fundo, virando nos cantos
 *   5. o friso de borracha na lateral, abaixo da cintura
 * E dentro dá pra ver a família, que é o ponto do jogo.
 *
 * Regra pra não errar: nada de enfeite com medida solta. Tudo que é friso,
 * vidro ou lanterna sai de CINTURA/TETO/LADO, que são lidos das secções. Foi
 * assim que o para-brisa parou de flutuar na frente do capô.
 */

const COMP = 3.70
const LARG = 1.58
const EIXO_F = -1.18
const EIXO_T = 1.18
const RAIO = 0.272

// Pontos-chave da carroceria, pra todo acessório se pendurar neles.
const TAMPA_Z = 1.845      // face traseira (o loft fecha reto aqui)
const NARIZ_Z = -1.85
const CINTURA = 0.94       // linha dos vidros
const TETO = 1.432
const LADO = 0.79          // meia-largura na cintura
const TETO_LADO = 0.666    // meia-largura no teto
const SOLEIRA = 0.225
const VIGIA = { x: 0.575, y0: 0.945, y1: 1.245 } // buraco do vidro traseiro

/** x da lateral na altura y, acompanhando a inclinação do vidro. */
const ladoEm = (y) => (y <= CINTURA
  ? LADO
  : LADO - ((y - CINTURA) / (TETO - CINTURA)) * (LADO - TETO_LADO))

export const CORES_UNO = [
  { nome: 'Branco Banchisa', cor: 0xe9e6de },
  { nome: 'Vermelho Alpine', cor: 0xd2322c },
  { nome: 'Prata Sider', cor: 0xb6b8bb },
  { nome: 'Azul Caribe', cor: 0x2f5fa8 },
  { nome: 'Verde Ouro', cor: 0x2e7d55 },
  { nome: 'Bege Saara', cor: 0xd8c79a },
]

// hw = meia-largura na cintura · tw = meia-largura no teto
// yb = base da lataria · ys = cintura · yt = topo
const SECOES = [
  { z: NARIZ_Z, hw: 0.660, tw: 0.620, yb: 0.400, ys: 0.800, yt: 0.880 }, // cara
  { z: -1.740, hw: 0.745, tw: 0.715, yb: 0.255, ys: 0.825, yt: 0.898 },
  { z: -1.520, hw: 0.775, tw: 0.750, yb: 0.232, ys: 0.850, yt: 0.918 },
  { z: -1.180, hw: 0.788, tw: 0.765, yb: SOLEIRA, ys: 0.875, yt: 0.938 },
  { z: -0.880, hw: LADO, tw: 0.770, yb: SOLEIRA, ys: 0.898, yt: 0.956 }, // capô
  { z: -0.700, hw: LADO, tw: 0.765, yb: SOLEIRA, ys: 0.908, yt: 0.976 }, // cowl
  { z: -0.560, hw: LADO, tw: 0.720, yb: SOLEIRA, ys: 0.916, yt: 1.090 }, // coluna A
  { z: -0.340, hw: LADO, tw: 0.686, yb: SOLEIRA, ys: 0.926, yt: 1.275 },
  { z: -0.100, hw: LADO, tw: 0.666, yb: SOLEIRA, ys: 0.934, yt: 1.405 }, // alto do para-brisa
  { z: 0.300, hw: LADO, tw: TETO_LADO, yb: SOLEIRA, ys: CINTURA, yt: TETO }, // teto
  { z: 0.920, hw: LADO, tw: 0.668, yb: SOLEIRA, ys: 0.945, yt: 1.430 },
  { z: 1.340, hw: 0.788, tw: 0.686, yb: 0.230, ys: 0.945, yt: 1.412 }, // coluna C larga
  { z: 1.660, hw: 0.780, tw: 0.706, yb: 0.245, ys: 0.940, yt: 1.372 },
  { z: 1.800, hw: 0.765, tw: 0.712, yb: 0.270, ys: 0.932, yt: 1.325 },
  { z: TAMPA_Z, hw: 0.735, tw: 0.700, yb: 0.300, ys: 0.920, yt: 1.265 }, // tampa
]

/**
 * Tampa traseira com o vigia vazado: liga cada ponto do anel do loft ao ponto
 * correspondente do retângulo do vidro, projetando a partir do centro dele.
 * Sem isso o loft fecha a traseira e não dá pra ver a família lá dentro.
 */
function tampaVazada(secao, cor) {
  const fora = anel(secao)
  const cy = (VIGIA.y0 + VIGIA.y1) / 2
  const hx = VIGIA.x, hy = (VIGIA.y1 - VIGIA.y0) / 2
  const dentro = fora.map(([x, y]) => {
    const dx = x, dy = y - cy
    const t = Math.min(dx ? hx / Math.abs(dx) : Infinity, dy ? hy / Math.abs(dy) : Infinity)
    return [dx * t, cy + dy * t]
  })
  const N = fora.length
  const pos = []
  const z = secao.z
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    const a = fora[i], b = fora[j], c = dentro[j], d = dentro[i]
    pos.push(a[0], a[1], z, c[0], c[1], z, d[0], d[1], z)
    pos.push(a[0], a[1], z, b[0], b[1], z, c[0], c[1], z)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return pinta(g, cor, 0.02)
}

/** Textura de reflexo: uma faixa clara atravessando o vidro, como na arte. */
function texturaReflexo() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 128
  const g = c.getContext('2d')
  g.clearRect(0, 0, 256, 128)
  g.save()
  g.translate(128, 64); g.rotate(-0.30); g.translate(-128, -64)
  const faixa = (x, w, a) => {
    g.fillStyle = `rgba(255,248,235,${a})`
    g.fillRect(x, -60, w, 260)
  }
  faixa(44, 30, 0.17); faixa(88, 13, 0.11)
  g.restore()
  return new THREE.CanvasTexture(c)
}

/** Arco escuro do vão de roda, caixinhas seguindo um semicírculo. */
function arcoDeRoda(x, z, raio, n = 7) {
  const g = []
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.05 + (0.90 * i) / (n - 1))
    g.push(caixa(0.05, 0.07, 0.175, 0x1a1521, {
      x, y: RAIO + Math.sin(a) * raio - 0.03, z: z - Math.cos(a) * raio,
      rx: a - Math.PI / 2, variacao: 0,
    }))
  }
  return g
}

/** A família, que dá pra ver pelo vigia e pelas janelas. */
function familia() {
  const g = []
  const cabeca = (x, y, z, r, pele, cabelo) => {
    g.push(caixa(r * 2, r * 1.9, r * 1.75, pele, { x, y, z, variacao: 0.03 }))
    g.push(caixa(r * 2.1, r * 0.8, r * 1.85, cabelo, { x, y: y + r * 0.75, z, variacao: 0.04 }))
    g.push(caixa(r * 3.0, r * 1.3, r * 1.5, 0x1f1c2c, { x, y: y - r * 1.8, z, variacao: 0.05 }))
  }
  cabeca(-0.33, 1.145, 0.14, 0.104, 0x9c7355, 0x221a1f)  // pai
  cabeca(0.33, 1.135, 0.14, 0.098, 0xa87f5f, 0x3a2016)   // mãe
  cabeca(-0.33, 1.085, 0.90, 0.086, 0xa37a59, 0x281d16)  // o guri
  cabeca(0.33, 1.065, 0.90, 0.080, 0xad8464, 0x452b14)   // a guria
  return g
}

export function criaUno({ cor = 0xe9e6de, placa = 'IPD 7721', comFamilia = true } = {}) {
  const lata = []
  const luzes = []
  const vidros = []
  const decalques = []
  const reflexo = texturaReflexo()
  const matReflexo = new THREE.MeshBasicMaterial({
    map: reflexo, transparent: true, depthWrite: false, opacity: 0.9,
  })

  // ================================================== carroceria
  lata.push(corpo(SECOES, cor, { variacao: 0.03, semTampaTras: true }))
  lata.push(tampaVazada(SECOES[SECOES.length - 1], cor))
  lata.push(caixa(LARG * 0.99, 0.08, COMP * 0.90, 0x2a2430, { y: SOLEIRA + 0.04, variacao: 0.03 }))

  // friso de borracha da porta, logo abaixo da cintura
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.026, 0.062, 2.20, 0x2d2833, { x: sx * (LADO + 0.004), y: 0.775, z: 0.05 }))
  }

  // calha de chuva, na quina do teto — detalhe que grita "Uno"
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.03, 0.028, 1.20, 0x2b2631,
      { x: sx * (TETO_LADO - 0.006), y: TETO - 0.026, z: 0.56, variacao: 0 }))
  }

  // ================================================== vãos de roda
  for (const sx of [-1, 1]) {
    for (const z of [EIXO_F, EIXO_T]) lata.push(...arcoDeRoda(sx * 0.784, z, 0.352))
  }

  // ================================================== para-choques
  const corPc = 0x2c282f
  lata.push(caixa(1.54, 0.215, 0.185, corPc, { y: 0.500, z: TAMPA_Z, variacao: 0.03 }))
  lata.push(caixa(1.48, 0.095, 0.16, 0x211d26, { y: 0.408, z: TAMPA_Z - 0.01, variacao: 0.03 }))
  lata.push(caixa(1.40, 0.215, 0.175, corPc, { y: 0.500, z: NARIZ_Z, variacao: 0.03 }))
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.19, 0.215, 0.28, corPc, { x: sx * 0.682, y: 0.500, z: TAMPA_Z - 0.075 }))
    lata.push(caixa(0.175, 0.215, 0.26, corPc, { x: sx * 0.656, y: 0.500, z: NARIZ_Z + 0.075 }))
  }

  // ================================================== frente
  lata.push(caixa(0.80, 0.115, 0.045, 0x1b1822, { y: 0.705, z: NARIZ_Z }))
  for (const y of [0.672, 0.705, 0.738]) {
    lata.push(caixa(0.74, 0.014, 0.058, 0x4a4450, { y, z: NARIZ_Z - 0.006, variacao: 0 }))
  }
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.375, 0.165, 0.028, 0x241f2b, { x: sx * 0.395, y: 0.800, z: NARIZ_Z - 0.002 }))
    luzes.push(caixa(0.335, 0.125, 0.045, 0xfff4d4, { x: sx * 0.395, y: 0.800, z: NARIZ_Z - 0.008 }))
    luzes.push(caixa(0.105, 0.095, 0.045, 0xffa52e, { x: sx * 0.578, y: 0.790, z: NARIZ_Z + 0.010 }))
  }

  // ================================================== traseira
  // lanternas: retângulos em pé nos cantos, âmbar em cima, vermelha embaixo
  for (const sx of [-1, 1]) {
    const x = sx * 0.545
    lata.push(caixa(0.265, 0.325, 0.024, 0x201b27, { x, y: 0.772, z: TAMPA_Z - 0.004 }))
    luzes.push(caixa(0.225, 0.115, 0.04, 0xffae2a, { x, y: 0.868, z: TAMPA_Z + 0.004 }))
    luzes.push(caixa(0.225, 0.130, 0.04, 0xe5202c, { x, y: 0.742, z: TAMPA_Z + 0.004 }))
    luzes.push(caixa(0.225, 0.048, 0.04, 0xf2eadf, { x, y: 0.655, z: TAMPA_Z + 0.004 }))
  }

  // vigia: borracha em volta, vidro quase em pé, reflexo por cima
  {
    const { x: hx, y0, y1 } = VIGIA
    const e = 0.034
    lata.push(caixa(hx * 2 + e * 2, e, 0.022, 0x1f1a25, { y: y1 + e / 2, z: TAMPA_Z + 0.002 }))
    lata.push(caixa(hx * 2 + e * 2, e, 0.022, 0x1f1a25, { y: y0 - e / 2, z: TAMPA_Z + 0.002 }))
    for (const sx of [-1, 1]) {
      lata.push(caixa(e, y1 - y0 + e * 2, 0.022, 0x1f1a25,
        { x: sx * (hx + e / 2), y: (y0 + y1) / 2, z: TAMPA_Z + 0.002 }))
    }
  }
  vidros.push(tr(new THREE.PlaneGeometry(VIGIA.x * 2, VIGIA.y1 - VIGIA.y0), { y: 1.095, z: TAMPA_Z + 0.012 }))
  decalques.push(new THREE.Mesh(
    tr(new THREE.PlaneGeometry(VIGIA.x * 2, VIGIA.y1 - VIGIA.y0), { y: 1.095, z: TAMPA_Z + 0.017 }), matReflexo,
  ))
  // limpador torto, saindo do canto de baixo
  lata.push(caixa(0.52, 0.017, 0.017, 0x242029, { x: 0.01, y: 1.072, z: TAMPA_Z + 0.030, rz: 0.30 }))
  lata.push(caixa(0.044, 0.044, 0.048, 0x242029, { x: -0.248, y: 0.995, z: TAMPA_Z + 0.028 }))

  // tampinha do tanque, lado direito
  lata.push(cilindro(0.072, 0.072, 0.016, 10, 0x1f1a25,
    { x: LADO + 0.002, y: 0.862, z: 0.60, rz: Math.PI / 2, variacao: 0 }))
  // ponteira do escapamento
  lata.push(cilindro(0.034, 0.034, 0.12, 8, 0x55505c,
    { x: 0.56, y: 0.372, z: 1.88, rx: Math.PI / 2 }))

  // ================================================== vidros
  // para-brisa: da base do cowl (z −0,675 · y 0,965) ao alto (z −0,125 · y 1,375)
  {
    const dz = 0.550, dy = 0.410
    const h = Math.hypot(dz, dy)
    vidros.push(tr(new THREE.PlaneGeometry(1.225, h),
      { y: 0.965 + dy / 2, z: -0.675 + dz / 2, rx: Math.atan2(dz, dy) }))
    decalques.push(new THREE.Mesh(
      tr(new THREE.PlaneGeometry(1.225, h),
        { y: 0.965 + dy / 2 + 0.004, z: -0.675 + dz / 2 - 0.006, rx: Math.atan2(dz, dy) }),
      matReflexo,
    ))
  }
  for (const sx of [-1, 1]) {
    const x = sx * (ladoEm(1.165) - 0.012)
    vidros.push(tr(new THREE.PlaneGeometry(0.840, 0.335), { x, y: 1.168, z: 0.105, ry: sx * Math.PI / 2 }))
    vidros.push(tr(new THREE.PlaneGeometry(0.700, 0.305), { x, y: 1.155, z: 1.010, ry: sx * Math.PI / 2 }))
    // coluna B, entre as duas
    lata.push(caixa(0.028, 0.40, 0.062, 0x201b27, { x: sx * ladoEm(1.16), y: 1.16, z: 0.580 }))
    // borracha embaixo dos vidros, marcando a cintura
    lata.push(caixa(0.022, 0.026, 1.78, 0x241f2b, { x: sx * (LADO - 0.006), y: 0.995, z: 0.46 }))
  }

  // ================================================== penduricalhos
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.072, 0.07, 0.135, 0x2b2631, { x: sx * 0.858, y: 1.012, z: -0.545 }))
    lata.push(caixa(0.085, 0.032, 0.032, 0x2b2631, { x: sx * 0.818, y: 1.004, z: -0.545 }))
    lata.push(caixa(0.026, 0.038, 0.135, 0x9a9490, { x: sx * (LADO + 0.008), y: 0.862, z: 0.10 }))
    lata.push(caixa(0.026, 0.038, 0.135, 0x9a9490, { x: sx * (LADO + 0.008), y: 0.862, z: 1.00 }))
  }
  lata.push(cilindro(0.007, 0.011, 0.46, 5, 0x2b2631, { x: -0.70, y: 1.16, z: -1.14, rz: 0.10 }))

  // ================================================== letreiros
  const texLetras = texturaTexto([
    { txt: 'FIAT', x: 0.205, y: 0.54, tam: 40, cor: '#b9b2a6', espaco: 5 },
    { txt: 'Uno', x: 0.80, y: 0.52, tam: 54, cor: '#cfc8bc', fonte: '"Trebuchet MS", sans-serif' },
  ], { w: 512, h: 96 })
  decalques.push(new THREE.Mesh(
    tr(new THREE.PlaneGeometry(0.88, 0.165), { y: 0.826, z: TAMPA_Z + 0.012 }),
    new THREE.MeshBasicMaterial({ map: texLetras, transparent: true, depthWrite: false }),
  ))

  const texPlaca = texturaTexto(
    [{ txt: placa, x: 0.5, y: 0.56, tam: 54, cor: '#20242e', espaco: 2 }],
    { w: 256, h: 88, bg: '#d9d9d2' },
  )
  lata.push(caixa(0.44, 0.145, 0.018, 0x1d1922, { y: 0.512, z: TAMPA_Z + 0.094 }))
  decalques.push(new THREE.Mesh(
    tr(new THREE.PlaneGeometry(0.365, 0.122), { y: 0.512, z: TAMPA_Z + 0.105 }),
    new THREE.MeshBasicMaterial({ map: texPlaca }),
  ))

  // ================================================== por dentro
  lata.push(caixa(1.30, 0.045, 1.95, 0x2a2531, { y: 1.398, z: 0.58 }))  // forro do teto
  lata.push(caixa(1.24, 0.05, 1.45, 0x16121b, { y: 0.885, z: 0.38 }))   // assoalho
  lata.push(caixa(1.26, 0.20, 0.10, 0x241e2c, { y: 0.915, z: 1.32 }))   // encosto de trás
  lata.push(caixa(1.24, 0.04, 0.50, 0x1b1622, { y: 1.000, z: 1.58 }))   // tampão do porta-malas
  lata.push(caixa(1.22, 0.11, 0.32, 0x221c29, { y: 0.985, z: -0.62 }))  // painel
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.38, 0.30, 0.10, 0x2b2333, { x: sx * 0.34, y: 1.01, z: 0.52 }))
  }
  if (comFamilia) luzes.push(...familia())

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP,
    larg: LARG,
    vidroCor: 0x3c3558,
    vidroOpacidade: 0.60,
    rodas: {
      opts: { raio: RAIO, largura: 0.172, corAro: 0xb9b5b0 },
      pos: {
        fe: [-0.700, EIXO_F], fd: [0.700, EIXO_F],
        te: [-0.700, EIXO_T], td: [0.700, EIXO_T],
      },
    },
  })
  carro.name = 'uno'
  carro.userData.modelo = 'Uno Mille'
  return carro
}
