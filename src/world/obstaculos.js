/**
 * O que tem na beira da estrada e é duro: poste, árvore, placa, muro, tambor,
 * casebre... Cada peça vira uma caixa girada em (s, x), medida só pelo que
 * fica perto do chão (abaixo de `ALTURA_BATE`): o tronco da árvore conta, a
 * copa não; o pé do poste conta, o braço por cima da pista não.
 *
 * O cenário registra (`adiciona`) enquanto monta; o Uno pergunta (`perto`) a
 * cada passo e bate com `invasao`, o mesmo teste de eixos separadores do
 * trânsito.
 */

const ALTURA_BATE = 1.2   // m: daqui pra cima o carro passa por baixo
const BALDE = 20          // m de pista por balde do índice

// Não é obstáculo: mato, plantação, bicho de banhado. O carro passa por cima.
const MOLE = new Set(['capim', 'arbusto', 'junco', 'arrozal', 'garca'])

export class Obstaculos {
  constructor(comprimento) {
    this.baldes = Array.from({ length: Math.ceil(comprimento / BALDE) + 1 }, () => [])
    this.total = 0
  }

  static mole(nome) { return MOLE.has(nome) }

  /**
   * Registra a peça `geos` (geometrias no espaço do modelo) assentada em
   * (s, lateral), girada `giro` em relação à pista e na escala dada. Devolve a
   * caixa, ou null se nada dela fica na altura do carro.
   */
  adiciona(geos, s, lateral, giro, esc = [1, 1, 1], { y = 0, aceita = null } = {}) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (const g of geos) {
      const p = g?.attributes?.position
      if (!p) continue
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) * esc[1] + y > ALTURA_BATE) continue
        const x = p.getX(i) * esc[0], z = p.getZ(i) * esc[2]
        if (x < x0) x0 = x; if (x > x1) x1 = x
        if (z < z0) z0 = z; if (z > z1) z1 = z
      }
    }
    if (x0 === Infinity) return null
    // caixa no espaço do modelo: nariz em −Z é "pra frente na pista", +X é a
    // direita. rotateY(g) leva (x, z) a (x·cos g + z·sen g, −x·sen g + z·cos g)
    const cxm = (x0 + x1) / 2, czm = (z0 + z1) / 2
    const c = Math.cos(giro), sn = Math.sin(giro)
    const xr = cxm * c + czm * sn, zr = -cxm * sn + czm * c
    const o = {
      s: s - zr, x: lateral + xr,
      // eixos do modelo em (s, x): X → (sen g, cos g), Z → (−cos g, sen g)
      ux: [sn, c], uz: [-c, sn],
      hx: Math.max(0.08, (x1 - x0) / 2), hz: Math.max(0.08, (z1 - z0) / 2),
    }
    o.raio = Math.hypot(o.hx, o.hz)
    // quanto a caixa se estende de lado na pista, pra quem quiser filtrar
    o.meiaX = o.hx * Math.abs(o.ux[1]) + o.hz * Math.abs(o.uz[1])
    if (aceita && !aceita(o)) return null
    const i = Math.max(0, Math.min(this.baldes.length - 1, Math.floor(o.s / BALDE)))
    this.baldes[i].push(o)
    this.total++
    return o
  }

  /** chama `fn` pra cada caixa a menos de `alcance` metros de pista de `s` */
  perto(s, alcance, fn) {
    const a = Math.max(0, Math.floor((s - alcance) / BALDE))
    const b = Math.min(this.baldes.length - 1, Math.floor((s + alcance) / BALDE))
    for (let i = a; i <= b; i++) for (const o of this.baldes[i]) fn(o)
  }
}

/**
 * Quanto a caixa do carro (centro s, x; rumo `ang`; meio-comprimento `hl`,
 * meia-largura `hw`) entra na caixa `o`. Devolve { prof, ns, nx } com a
 * direção (unitária, do obstáculo pro carro) por onde sair, ou null.
 */
export function invasao(o, s, x, ang, hl, hw) {
  const Ds = s - o.s, Dx = x - o.x
  if (Ds * Ds + Dx * Dx > (o.raio + hl + hw) ** 2) return null
  const f = [Math.cos(ang), Math.sin(ang)], l = [-Math.sin(ang), Math.cos(ang)]
  const raioCarro = (e) => hl * Math.abs(f[0] * e[0] + f[1] * e[1]) + hw * Math.abs(l[0] * e[0] + l[1] * e[1])
  const raioOb = (e) => o.hx * Math.abs(o.ux[0] * e[0] + o.ux[1] * e[1]) + o.hz * Math.abs(o.uz[0] * e[0] + o.uz[1] * e[1])
  let melhor = null
  for (const e of [f, l, o.ux, o.uz]) {
    const d = Ds * e[0] + Dx * e[1]
    const prof = raioCarro(e) + raioOb(e) - Math.abs(d)
    if (prof <= 0) return null
    if (!melhor || prof < melhor.prof) {
      const sinal = d >= 0 ? 1 : -1
      melhor = { prof, ns: e[0] * sinal, nx: e[1] * sinal }
    }
  }
  return melhor
}
