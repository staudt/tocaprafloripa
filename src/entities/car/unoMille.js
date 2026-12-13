import * as THREE from 'three'
import {
  corpo, montaCarro, texturaTexto, matsCarro, caixa, cilindro, tr, pinta, junta,
} from './carFactory.js'

/**
 * Fiat Uno Mille.
 * Proporções reais (3,69 × 1,55 × 1,43 m, entre-eixos 2,36) com a silhueta
 * Giugiaro: duas caixas, capô curto em cunha, coluna C quadrada e porta-malas
 * quase vertical. O orçamento de detalhe vai quase todo pra traseira, porque é
 * de lá que o jogador olha o carro o tempo inteiro.
 */

const COMP = 3.70
const LARG = 1.58
const EIXO_F = -1.18
const EIXO_T = 1.18
const RAIO = 0.272

export const CORES_UNO = [
  { nome: 'Branco Banchisa', cor: 0xe9e6de },
  { nome: 'Vermelho Alpine', cor: 0xd2322c },
  { nome: 'Prata Sider', cor: 0xb6b8bb },
  { nome: 'Azul Caribe', cor: 0x2f5fa8 },
  { nome: 'Verde Ouro', cor: 0x2e7d55 },
  { nome: 'Bege Saara', cor: 0xd8c79a },
]

// secções ao longo de Z: nariz (-1,85) até traseira (+1,85)
const SECOES = [
  { z: -1.85, hw: 0.66, tw: 0.58, yb: 0.34, ys: 0.70, yt: 0.76 }, // bico
  { z: -1.74, hw: 0.74, tw: 0.68, yb: 0.28, ys: 0.73, yt: 0.80 }, // grade
  { z: -1.40, hw: 0.78, tw: 0.72, yb: 0.26, ys: 0.76, yt: 0.83 },
  { z: -0.95, hw: 0.79, tw: 0.74, yb: 0.25, ys: 0.79, yt: 0.87 }, // capô
  { z: -0.62, hw: 0.79, tw: 0.74, yb: 0.25, ys: 0.81, yt: 0.91 }, // base do para-brisa
  { z: -0.42, hw: 0.79, tw: 0.70, yb: 0.25, ys: 0.84, yt: 1.08 }, // para-brisa subindo
  { z: -0.10, hw: 0.79, tw: 0.66, yb: 0.25, ys: 0.86, yt: 1.33 },
  { z: 0.22, hw: 0.79, tw: 0.67, yb: 0.25, ys: 0.87, yt: 1.42 }, // teto
  { z: 0.90, hw: 0.79, tw: 0.67, yb: 0.25, ys: 0.87, yt: 1.43 },
  { z: 1.42, hw: 0.79, tw: 0.69, yb: 0.26, ys: 0.88, yt: 1.42 }, // coluna C quadrada
  { z: 1.68, hw: 0.78, tw: 0.71, yb: 0.27, ys: 0.88, yt: 1.40 },
  { z: 1.84, hw: 0.75, tw: 0.70, yb: 0.30, ys: 0.87, yt: 1.37 }, // tampa quase vertical
]

export function criaUno({ cor = 0xe9e6de, placa = 'IPD 7721' } = {}) {
  const lata = []
  const luzes = []
  const vidros = []
  const decalques = []

  // ---------------- carroceria ----------------
  lata.push(corpo(SECOES, cor, { variacao: 0.035 }))

  // faixa de sombra na saia, dá assentamento
  lata.push(caixa(LARG * 0.99, 0.1, COMP * 0.94, 0x2a2430, { y: 0.30, z: 0, variacao: 0.03 }))

  // ---------------- para-choques ----------------
  const corPc = 0x2e2a33
  lata.push(caixa(1.58, 0.21, 0.17, corPc, { y: 0.56, z: 1.845, variacao: 0.04 }))
  lata.push(caixa(1.40, 0.22, 0.20, corPc, { y: 0.54, z: -1.84, variacao: 0.04 }))
  // cantos do para-choque traseiro, pra não ficar uma tábua
  lata.push(caixa(0.22, 0.22, 0.30, corPc, { x: 0.70, y: 0.56, z: 1.74 }))
  lata.push(caixa(0.22, 0.22, 0.30, corPc, { x: -0.70, y: 0.56, z: 1.74 }))

  // ---------------- grade e faróis ----------------
  lata.push(caixa(0.95, 0.11, 0.07, 0x1f1b26, { y: 0.78, z: -1.84 }))
  for (const sx of [-1, 1]) {
    luzes.push(caixa(0.40, 0.15, 0.06, 0xfff2cf, { x: sx * 0.49, y: 0.79, z: -1.83 }))
    // pisca âmbar
    luzes.push(caixa(0.13, 0.11, 0.06, 0xffa52e, { x: sx * 0.72, y: 0.77, z: -1.80 }))
  }

  // ---------------- lanternas traseiras (o traço do Uno) ----------------
  // retângulos altos nos cantos: âmbar em cima, vermelho embaixo, ré branca
  for (const sx of [-1, 1]) {
    const x = sx * 0.60
    luzes.push(caixa(0.24, 0.11, 0.05, 0xffb02e, { x, y: 0.975, z: 1.852 }))
    luzes.push(caixa(0.24, 0.19, 0.05, 0xe8202e, { x, y: 0.825, z: 1.852 }))
    luzes.push(caixa(0.24, 0.06, 0.05, 0xf4ece0, { x, y: 0.700, z: 1.852 }))
    // moldura preta
    lata.push(caixa(0.28, 0.40, 0.03, 0x241f2b, { x, y: 0.845, z: 1.845 }))
  }

  // ---------------- vidros ----------------
  const vidro = (w, h, opts) => tr(new THREE.PlaneGeometry(w, h), opts)
  // para-brisa: do pé (z -0,60 / y 0,93) ao teto (z -0,05 / y 1,35)
  vidros.push(vidro(1.24, 0.63, { y: 1.125, z: -0.33, rx: 0.907 }))
  // vigia traseiro — quase em pé, é o que mais se vê
  vidros.push(vidro(1.20, 0.30, { y: 1.215, z: 1.853, rx: -0.07 }))
  // laterais
  for (const sx of [-1, 1]) {
    vidros.push(vidro(0.76, 0.38, { x: sx * 0.718, y: 1.13, z: 0.06, ry: sx * Math.PI / 2 }))
    vidros.push(vidro(0.52, 0.35, { x: sx * 0.712, y: 1.12, z: 0.84, ry: sx * Math.PI / 2 }))
  }

  // ---------------- detalhes da traseira ----------------
  // vinco da tampa
  lata.push(caixa(1.34, 0.03, 0.03, 0x8a8278, { y: 1.045, z: 1.851, variacao: 0 }))
  // recuo da placa
  lata.push(caixa(0.48, 0.155, 0.02, 0x1d1922, { y: 0.575, z: 1.930 }))
  // limpador traseiro
  lata.push(caixa(0.54, 0.022, 0.022, 0x25202c, { y: 1.19, z: 1.872, rz: 0.30 }))
  lata.push(caixa(0.05, 0.05, 0.06, 0x25202c, { x: -0.30, y: 1.115, z: 1.868 }))
  // ponteira do escapamento
  lata.push(cilindro(0.045, 0.045, 0.14, 8, 0x5a5560, { x: 0.46, y: 0.50, z: 1.90, rx: Math.PI / 2 }))

  // vão de roda: friso escuro atrás do pneu
  for (const sx of [-1, 1]) {
    for (const z of [EIXO_F, EIXO_T]) {
      lata.push(cilindro(0.30, 0.30, 0.03, 14, 0x1b1622,
        { x: sx * 0.782, y: RAIO + 0.055, z, rz: Math.PI / 2, variacao: 0 }))
    }
  }

  // retrovisores
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.09, 0.09, 0.16, 0x2b2631, { x: sx * 0.86, y: 1.02, z: -0.42 }))
  }
  // maçanetas
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.03, 0.05, 0.16, 0x9a9490, { x: sx * 0.80, y: 0.95, z: 0.18 }))
    lata.push(caixa(0.03, 0.05, 0.16, 0x9a9490, { x: sx * 0.80, y: 0.95, z: 1.02 }))
  }

  // ---------------- letreiros ----------------
  const texLetras = texturaTexto([
    { txt: 'FIAT', x: 0.22, y: 0.5, tam: 46, cor: '#c9c2b6', espaco: 4 },
    { txt: 'Uno', x: 0.76, y: 0.5, tam: 52, cor: '#c9c2b6', fonte: '"Trebuchet MS", sans-serif' },
  ], { w: 512, h: 96 })
  const letras = new THREE.Mesh(
    tr(new THREE.PlaneGeometry(0.98, 0.18), { y: 0.86, z: 1.857 }),
    new THREE.MeshBasicMaterial({ map: texLetras, transparent: true, depthWrite: false }),
  )
  decalques.push(letras)

  const texPlaca = texturaTexto(
    [{ txt: placa, x: 0.5, y: 0.56, tam: 54, cor: '#20242e', espaco: 2 }],
    { w: 256, h: 88, bg: '#d9d9d2' },
  )
  const chapa = new THREE.Mesh(
    tr(new THREE.PlaneGeometry(0.38, 0.128), { y: 0.575, z: 1.941 }),
    new THREE.MeshBasicMaterial({ map: texPlaca }),
  )
  decalques.push(chapa)

  // ---------------- interior insinuado ----------------
  lata.push(caixa(1.24, 0.06, 1.30, 0x151119, { y: 0.90, z: 0.42 }))
  for (const sx of [-1, 1]) {
    lata.push(caixa(0.40, 0.42, 0.16, 0x2b2333, { x: sx * 0.34, y: 1.10, z: 0.74 })) // bancos
  }

  const carro = montaCarro({
    lataGeo: junta(lata),
    luzGeo: junta(luzes),
    vidros,
    decalques,
    comp: COMP,
    larg: LARG,
    rodas: {
      opts: { raio: RAIO, largura: 0.175, corAro: 0xcdc6bb },
      pos: {
        fe: [-0.71, EIXO_F], fd: [0.71, EIXO_F],
        te: [-0.71, EIXO_T], td: [0.71, EIXO_T],
      },
    },
  })
  carro.name = 'uno'
  carro.userData.modelo = 'Uno Mille'
  return carro
}
