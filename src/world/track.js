import * as THREE from 'three'

/**
 * Pista como polilinha densa de espaçamento fixo.
 * Tudo no jogo vive em (s, x): distância ao longo da pista e desvio lateral em metros.
 * A posição no mundo só aparece na hora de desenhar, via getFrame().
 *
 * Um segmento é { len, curva, subida }:
 *   curva  -> curvatura em rad/m = curva * CURVA_ESCALA  (negativo = esquerda)
 *   subida -> inclinação (tangente do ângulo), ~0.06 já é uma ladeira boa
 */
export const DS = 4                 // metros entre estações
const CURVA_ESCALA = 0.0011         // curva 1.0 => raio ~900 m
const SUAVIZA_CURVA = 16            // estações do filtro de transição (~64 m de espiral)
const SUAVIZA_SUBIDA = 24

function suaviza(arr, raio) {
  if (raio <= 0) return arr
  const out = new Float32Array(arr.length)
  let soma = 0
  const n = arr.length
  const janela = raio * 2 + 1
  for (let i = -raio; i <= raio; i++) soma += arr[Math.max(0, Math.min(n - 1, i))]
  for (let i = 0; i < n; i++) {
    out[i] = soma / janela
    const sai = Math.max(0, Math.min(n - 1, i - raio))
    const entra = Math.max(0, Math.min(n - 1, i + raio + 1))
    soma += arr[entra] - arr[sai]
  }
  return out
}

/**
 * Ângulo de rotação em Y que alinha um modelo (nariz em -Z) com o rumo da pista.
 * O rumo cresce no sentido anti-horário no plano XZ e o rotateY do three vai no
 * sentido contrário, então é o negativo. Cenário, trânsito e jogador usam isto.
 */
export const anguloDoRumo = (rumo) => -rumo

export class Track {
  constructor(etapa) {
    this.etapa = etapa
    this.nome = etapa.nome

    const total = etapa.segmentos.reduce((a, s) => a + s.len, 0)
    this.comprimento = total
    const n = Math.floor(total / DS) + 2
    this.n = n

    // ---- amostra curvatura/subida bruta por estação ----
    const curvaBruta = new Float32Array(n)
    const subidaBruta = new Float32Array(n)
    {
      let i = 0, acc = 0
      for (const seg of etapa.segmentos) {
        const ate = acc + seg.len
        while (i < n && i * DS < ate) {
          curvaBruta[i] = (seg.curva ?? 0) * CURVA_ESCALA
          subidaBruta[i] = seg.subida ?? 0
          i++
        }
        acc = ate
      }
      for (; i < n; i++) {
        curvaBruta[i] = curvaBruta[i - 1] ?? 0
        subidaBruta[i] = subidaBruta[i - 1] ?? 0
      }
    }

    this.curvatura = suaviza(curvaBruta, SUAVIZA_CURVA)
    this.subida = suaviza(subidaBruta, SUAVIZA_SUBIDA)

    // ---- integra para posição e direção ----
    this.px = new Float32Array(n)
    this.py = new Float32Array(n)
    this.pz = new Float32Array(n)
    this.rumo = new Float32Array(n)   // ângulo no plano XZ

    let x = 0, y = 0, z = 0, h = 0
    for (let i = 0; i < n; i++) {
      this.px[i] = x; this.py[i] = y; this.pz[i] = z; this.rumo[i] = h
      const k = this.curvatura[i]
      h += k * DS
      // avança no plano; -Z é "pra frente"
      x += Math.sin(h) * DS
      z -= Math.cos(h) * DS
      y += this.subida[i] * DS
    }

    this._v = new THREE.Vector3()
  }

  /** índice e fração da estação para uma distância s (em metros) */
  _idx(s) {
    const t = Math.max(0, Math.min(this.comprimento - DS, s)) / DS
    const i = Math.min(this.n - 2, Math.floor(t))
    return [i, t - i]
  }

  /** Quadro local da pista em s: posição, direções, curvatura e subida. */
  getFrame(s, out = {}) {
    const [i, f] = this._idx(s)
    const j = i + 1
    const g = 1 - f
    out.x = this.px[i] * g + this.px[j] * f
    out.y = this.py[i] * g + this.py[j] * f
    out.z = this.pz[i] * g + this.pz[j] * f
    const h = this.rumo[i] * g + this.rumo[j] * f
    out.rumo = h
    out.dirX = Math.sin(h); out.dirZ = -Math.cos(h)
    out.dirY = this.subida[i] * g + this.subida[j] * f
    // direita = tangente girada 90° no plano
    out.rightX = Math.cos(h); out.rightZ = Math.sin(h)
    out.curvatura = this.curvatura[i] * g + this.curvatura[j] * f
    out.subida = out.dirY
    return out
  }

  curvaturaEm(s) {
    const [i, f] = this._idx(s)
    return this.curvatura[i] * (1 - f) + this.curvatura[i + 1] * f
  }

  subidaEm(s) {
    const [i, f] = this._idx(s)
    return this.subida[i] * (1 - f) + this.subida[i + 1] * f
  }

  /** Posição no mundo de (s, x). */
  mundo(s, x, out = new THREE.Vector3()) {
    const [i, f] = this._idx(s)
    const j = i + 1, g = 1 - f
    const h = this.rumo[i] * g + this.rumo[j] * f
    return out.set(
      this.px[i] * g + this.px[j] * f + Math.cos(h) * x,
      this.py[i] * g + this.py[j] * f,
      this.pz[i] * g + this.pz[j] * f + Math.sin(h) * x,
    )
  }

  /**
   * Meia-largura do asfalto em s. Cada zona pode ter a sua, e a transição
   * entre zonas é suave — senão a pista daria um pulo de largura.
   */
  meiaLargura(s) {
    const z = this.etapa.zonas
    if (!z) return this.etapa.largura ?? 7.5
    let i = 0
    while (i < z.length - 1 && s >= z[i].ate) i++
    const padrao = this.etapa.largura ?? 7.5
    const atual = z[i].largura ?? padrao
    if (i === 0) return atual
    const ini = z[i - 1].ate
    const FADE = 220
    if (s - ini >= FADE) return atual
    const antes = z[i - 1].largura ?? padrao
    const t = (s - ini) / FADE
    return antes + (atual - antes) * (t * t * (3 - 2 * t))
  }
}
