import { zonaEm } from '../world/trackBuilder.js'

/**
 * Modelo de condução "Horizon Chase": o desvio lateral é guiado direto, com
 * inércia, e a curva empurra pra fora. Não tem rodopio, não tem batida, não tem
 * como perder. Tudo que é visual (rolagem, arfagem, guinada) sai daqui mas não
 * volta pra simulação.
 *
 * Unidades internas: metros e segundos. O HUD converte pra km/h.
 */

export const TUNING = {
  // ---- longitudinal ----
  vMax: 56,              // m/s — teto teórico; o arrasto estabiliza em ~187 km/h
  potencia: 11,          // m/s² de empuxo a velocidade zero
  freio: 15,             // m/s²
  arrasto: 0.9,          // m/s² de resistência no topo
  reRolamento: 1.4,      // m/s² constante quando sem acelerador

  // ---- marchas ----
  marchas: [0.16, 0.32, 0.51, 0.72, 0.95],   // fração de vMax em que troca
  histerese: 0.88,
  dipTroca: 0.26,        // s de queda de torque ao trocar
  dipForca: 0.42,

  // ---- turbo ----
  turboMax: 100,
  turboGasto: 17,        // por segundo (dá ~6 s de arranque)
  turboCarga: 6.5,       // por segundo cruzando
  turboVMax: 1.13,
  turboPot: 1.8,

  // ---- lateral ----
  esterco: 13.5,         // m/s de velocidade lateral máxima parado
  estercoTopo: 0.5,      // multiplicador na velocidade máxima
  tauEntra: 0.085,       // s de resposta ao virar
  tauVolta: 0.06,        // s de resposta ao centralizar
  centrifuga: 0.32,      // quanto a curva empurra pra fora

  // ---- fora da pista ----
  foraArrasto: 3.0,      // m/s² extra na terra
  foraVMax: 0.52,        // fração de vMax no barranco
  foraEsterco: 0.72,
  margemFora: 4,         // m além do acostamento onde trava de vez

  // ---- visual ----
  rolagem: 0.0115,
  guinada: 0.75,
  arfagem: 0.016,
}

const expSmooth = (atual, alvo, tau, dt) =>
  atual + (alvo - atual) * (1 - Math.exp(-dt / Math.max(1e-4, tau)))

export class Player {
  constructor(track) {
    this.track = track
    this.reset()
  }

  reset(s = 0) {
    this.s = s
    this.x = 0
    this.v = 0              // m/s ao longo da pista
    this.vLat = 0           // m/s lateral
    this.marcha = 1
    this.dip = 0
    this.turbo = TUNING.turboMax
    this.turboAtivo = false
    this.foraDaPista = false
    this.rodaAng = 0
    this.rodaEsterco = 0
    // visuais suavizados
    this.rolagem = 0
    this.arfagem = 0
    this.guinada = 0
    this.tremor = 0
    this.aceleracao = 0
    this.trocou = false
    this.bateu = 0
  }

  get kmh() { return this.v * 3.6 }
  get vMaxAtual() {
    return TUNING.vMax * (this.turboAtivo ? TUNING.turboVMax : 1)
  }
  /** 0..1 — bom pro som do motor e pra barra do HUD */
  get rpm() {
    const T = TUNING
    const g = this.marcha - 1
    const ini = g === 0 ? 0 : T.marchas[g - 1] * T.vMax
    const fim = T.marchas[g] * T.vMax
    return Math.max(0.08, Math.min(1, (this.v - ini) / Math.max(1, fim - ini)))
  }

  update(dt, input) {
    const T = TUNING
    const tr = this.track
    this.trocou = false

    // ---------------- turbo ----------------
    const querTurbo = input.boost && this.turbo > 1 && this.v > T.vMax * 0.22
    this.turboAtivo = querTurbo
    if (querTurbo) {
      this.turbo = Math.max(0, this.turbo - T.turboGasto * dt)
    } else {
      const carrega = input.throttle > 0.1 ? T.turboCarga : T.turboCarga * 0.45
      this.turbo = Math.min(T.turboMax, this.turbo + carrega * dt)
    }

    // ---------------- fora da pista ----------------
    const zona = zonaEm(tr.etapa, this.s)
    const hw = tr.meiaLargura(this.s)
    const acost = zona.acostamento ?? 4.5
    const borda = hw + acost * 0.55
    // o guard-rail segura de verdade; sem ele, dá pra ir pro mato
    const limite = zona.guardrail ? hw + acost + 0.45 : hw + acost + T.margemFora
    this.foraDaPista = Math.abs(this.x) > borda
    // a penalidade cresce de forma parelha entre a borda do asfalto e o limite
    const quaoFora = this.foraDaPista
      ? Math.min(1, (Math.abs(this.x) - borda) / Math.max(1.5, limite - borda))
      : 0

    // ---------------- longitudinal ----------------
    const vMax = this.vMaxAtual * (1 - quaoFora * (1 - T.foraVMax))
    let pot = T.potencia * (this.turboAtivo ? T.turboPot : 1)

    if (this.dip > 0) { this.dip -= dt; pot *= T.dipForca }

    const subida = tr.subidaEm(this.s)
    let a = 0
    if (input.throttle > 0.02) {
      a += pot * input.throttle * Math.max(0, 1 - this.v / Math.max(1, vMax))
    } else {
      a -= T.reRolamento
    }
    a -= T.arrasto * (this.v / T.vMax) ** 2 * 1.0
    a -= input.brake * T.freio
    a -= quaoFora * T.foraArrasto
    a -= subida * 20                      // ladeira pesa de verdade num 1.0

    const vAnt = this.v
    this.v = Math.max(0, this.v + a * dt)
    if (this.v > vMax) this.v = expSmooth(this.v, vMax, 0.35, dt)
    this.aceleracao = (this.v - vAnt) / dt

    // ---------------- marcha ----------------
    const f = this.v / T.vMax
    let nova = this.marcha
    while (nova < T.marchas.length && f > T.marchas[nova - 1]) nova++
    while (nova > 1 && f < T.marchas[nova - 2] * T.histerese) nova--
    if (nova !== this.marcha) {
      if (nova > this.marcha) { this.dip = T.dipTroca; this.trocou = true }
      this.marcha = nova
    }

    // ---------------- lateral ----------------
    const fv = this.v / T.vMax
    const autoridade = T.esterco * (1 - (1 - T.estercoTopo) * Math.min(1, fv)) *
      (1 - quaoFora * (1 - T.foraEsterco))
    const alvo = input.steer * autoridade
    const tau = Math.abs(alvo) > Math.abs(this.vLat) || Math.sign(alvo) !== Math.sign(this.vLat)
      ? T.tauEntra : T.tauVolta
    this.vLat = expSmooth(this.vLat, alvo, tau, dt)

    const k = tr.curvaturaEm(this.s)
    const empurra = k * this.v * this.v * T.centrifuga
    const deslize = this.vLat - empurra

    this.x += deslize * dt

    // limite macio: resiste cada vez mais, nunca é uma parede
    if (Math.abs(this.x) > limite) {
      const excesso = Math.abs(this.x) - limite
      this.x -= Math.sign(this.x) * Math.min(excesso, excesso * 14 * dt + 0.02)
      this.vLat *= 0.78
      if (zona.guardrail) this.v = Math.max(this.v * 0.99, this.v - 1.2 * dt)
      this.bateu = Math.min(1, this.bateu + dt * 4)
    } else {
      this.bateu = Math.max(0, this.bateu - dt * 3)
    }

    // ---------------- avanço ----------------
    this.s += this.v * dt
    if (this.s > tr.comprimento - 40) this.s = tr.comprimento - 40

    // ---------------- visual (não realimenta a física) ----------------
    const rolAlvo = (-this.vLat * T.rolagem) + (empurra * T.rolagem * 0.55)
    this.rolagem = expSmooth(this.rolagem, rolAlvo, 0.13, dt)
    this.arfagem = expSmooth(this.arfagem, -this.aceleracao * T.arfagem * 0.1, 0.18, dt)
    const guiAlvo = Math.atan2(deslize, Math.max(7, this.v)) * T.guinada
    this.guinada = expSmooth(this.guinada, guiAlvo, 0.1, dt)
    this.rodaEsterco = expSmooth(this.rodaEsterco, (this.vLat / T.esterco) * 0.52, 0.09, dt)
    this.rodaAng += (this.v / 0.29) * dt     // raio do pneu ~0,29 m

    const tremAlvo = quaoFora * 0.85 + Math.max(0, fv - 0.78) * 0.9 + this.bateu * 0.5
    this.tremor = expSmooth(this.tremor, tremAlvo, 0.07, dt)
  }
}
