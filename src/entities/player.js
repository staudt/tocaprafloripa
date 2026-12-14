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
  // giro de verdade, só pro som: a marcha leva o motor até rpmTroca e, na
  // troca, o giro cai pela razão entre as marchas (1→2 cai pra metade)
  rpmLenta: 900,
  rpmTroca: 5000,
  rpmCorte: 6200,
  rpmArrancada: 2100,    // embreagem patinando na saída, pé no fundo
  dipTroca: 0.26,        // s de queda de torque ao trocar
  dipForca: 0.42,

  // ---- turbo ----
  turboMax: 100,
  turboGasto: 17,        // por segundo (dá ~6 s de arranque)
  turboCarga: 6.5,       // por segundo cruzando
  turboVMax: 1.13,
  turboPot: 1.8,
  turboResfria: 3.2,     // s de descanso depois de secar a barra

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

  // ---- derrapagem ----
  // A ideia: dá pra brincar de atravessar o carro, mas é impossível rodar.
  // A deriva é um ângulo (rad) que cresce com a carga lateral e volta sozinho.
  aderencia: { asfalto: 1, terra: 0.58, molhado: 0.72, terraMolhada: 0.46 },
  limiteDeriva: 0.52,     // carga lateral a partir da qual o pneu solta (no asfalto seco)
  ganhoDeriva: 1.65,      // rad de deriva por unidade de carga excedente
  derivaMax: 0.62,        // ~36° — bonito e ainda legível
  tauDerivaSobe: 0.16,
  tauDerivaDesce: 0.30,
  maoCarga: 0.85,         // quanto o freio de mão soma de carga lateral
  maoFreio: 5.5,          // m/s² que o freio de mão tira
  derivaArrasto: 9,       // m/s² de raspagem quando atravessado
  derivaDeslize: 0.55,    // quanto a deriva empurra o carro pra fora de verdade
  contraEsterco: 0.55,    // quanto o volante contrário mata a deriva
  // Só visual: o carro gira em volta de um ponto à frente do centro, perto do
  // eixo dianteiro, então quem sai é a traseira. Girando no centro o nariz
  // varria tanto quanto a traseira e não parecia derrapagem.
  pivoDeriva: 1.75,       // m à frente do centro: quase na ponta do capô

  // ---- visual ----
  rolagem: 0.0115,
  guinada: 0.75,
  arfagem: 0.016,
  derivaVisual: 1.0,      // multiplicador da guinada por deriva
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
    this.resfria = 0          // s que ainda faltam de descanso
    this.resfriando = 0       // 1 → 0 ao longo do descanso (pra fumaça e o HUD)
    this.foraDaPista = false
    this.deriva = 0           // ângulo de derrapagem, rad (+ = traseira indo pra esquerda)
    this.derrapando = 0       // 0..1, pra fumaça e som
    this.aderencia = 1
    this.rodaAng = 0
    this.rodaEsterco = 0
    // visuais suavizados
    this.rolagem = 0
    this.arfagem = 0
    this.guinada = 0
    this.tremor = 0
    this.aceleracao = 0
    this.pedal = 0            // 0..1, quanto de acelerador neste passo
    this.piso = 0             // 0..1, quanto de terra debaixo das rodas
    this.trocou = false
    this.bateu = 0
    // fotografia do passo anterior, pro desenho interpolar
    this.ant = { s, x: 0, rolagem: 0, arfagem: 0, guinada: 0, rodaAng: 0, rodaEsterco: 0, deriva: 0 }
  }

  /** guarda onde o carro estava antes deste passo */
  _fotografa() {
    const a = this.ant
    a.s = this.s; a.x = this.x; a.rolagem = this.rolagem; a.arfagem = this.arfagem
    a.guinada = this.guinada; a.rodaAng = this.rodaAng
    a.rodaEsterco = this.rodaEsterco; a.deriva = this.deriva
  }

  /** estado desenhável, misturando o passo anterior com o atual (alfa 0..1) */
  interpola(alfa, out = {}) {
    const a = this.ant, m = (p, q) => p + (q - p) * alfa
    out.s = m(a.s, this.s)
    out.x = m(a.x, this.x)
    out.rolagem = m(a.rolagem, this.rolagem)
    out.arfagem = m(a.arfagem, this.arfagem)
    out.guinada = m(a.guinada, this.guinada)
    out.rodaAng = m(a.rodaAng, this.rodaAng)
    out.rodaEsterco = m(a.rodaEsterco, this.rodaEsterco)
    out.deriva = m(a.deriva, this.deriva)
    return out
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
  /** giro do motor em rpm, pro som: proporcional à roda na marcha engatada */
  get rotacao() {
    const T = TUNING
    const fim = T.marchas[this.marcha - 1] * T.vMax
    let r = this.v / fim * T.rpmTroca
    // em primeira, saindo devagar, a embreagem segura o giro lá em cima
    if (this.marcha === 1) r = Math.max(r, T.rpmLenta + (T.rpmArrancada - T.rpmLenta) * this.pedal)
    return Math.min(T.rpmCorte, Math.max(T.rpmLenta, r))
  }

  update(dt, input) {
    const T = TUNING
    const tr = this.track
    this.trocou = false
    this._fotografa()

    // ---------------- turbo ----------------
    // Secou a barra? O motor descansa: não engata de novo e nem recarrega
    // enquanto tosse fuligem pelo escapamento.
    if (this.resfria > 0) this.resfria = Math.max(0, this.resfria - dt)
    const querTurbo = input.boost && this.resfria <= 0 && this.turbo > 0
      && this.v > T.vMax * 0.22
    this.turboAtivo = querTurbo
    if (querTurbo) {
      this.turbo = Math.max(0, this.turbo - T.turboGasto * dt)
      if (this.turbo <= 0) this.resfria = T.turboResfria
    } else if (this.resfria <= 0) {
      const carrega = input.throttle > 0.1 ? T.turboCarga : T.turboCarga * 0.45
      this.turbo = Math.min(T.turboMax, this.turbo + carrega * dt)
    }
    this.resfriando = this.resfria > 0 ? this.resfria / T.turboResfria : 0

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

    // ---------------- aderência da superfície ----------------
    const molhado = this.molhado ?? 0            // 0..1, vem do clima
    const terra = Math.min(1, (zona.terra ? 0.9 : 0) + quaoFora * 0.9)
    this.piso = terra
    this.pedal = input.throttle
    const seco = T.aderencia.asfalto * (1 - terra) + T.aderencia.terra * Math.min(1, terra)
    const umido = T.aderencia.molhado * (1 - terra) + T.aderencia.terraMolhada * Math.min(1, terra)
    this.aderencia = seco * (1 - molhado) + umido * molhado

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
    if (input.freioMao) a -= T.maoFreio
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

    // ---------------- derrapagem ----------------
    // carga lateral: o quanto se está pedindo do pneu agora
    const fvD = Math.min(1.2, this.v / T.vMax)
    let carga = Math.abs(this.vLat) / T.esterco * fvD * 1.5
      + Math.abs(empurra) / T.esterco * 0.8
      + input.brake * Math.abs(input.steer) * 0.45 * fvD
    if (input.freioMao && this.v > 6) carga += T.maoCarga * (0.4 + fvD)

    const sobra = carga - T.limiteDeriva * Math.max(0.3, this.aderencia)
    // de que lado o carro atravessa: pro lado contrário ao que ele está indo
    const lado = Math.sign(this.vLat + empurra * 0.6)   // 0 em linha reta: escorrega reto
    let alvoD = sobra > 0 ? Math.min(T.derivaMax, sobra * T.ganhoDeriva) * lado : 0
    // volante contrário recolhe o carro
    if (Math.sign(input.steer) === -Math.sign(this.deriva) && input.steer !== 0) {
      alvoD *= 1 - Math.abs(input.steer) * T.contraEsterco
    }
    const subindo = Math.abs(alvoD) > Math.abs(this.deriva)
    this.deriva = expSmooth(this.deriva, alvoD,
      subindo ? T.tauDerivaSobe : T.tauDerivaDesce, dt)
    if (this.v < 3) this.deriva *= Math.max(0, 1 - dt * 5)
    this.derrapando = Math.min(1, Math.abs(this.deriva) / (T.derivaMax * 0.5))

    // atravessado, o carro escorrega pra fora e raspa velocidade
    const escorrega = this.deriva * this.v * T.derivaDeslize
    this.v = Math.max(0, this.v - Math.abs(this.deriva) * T.derivaArrasto * dt)

    const deslize = this.vLat - empurra + escorrega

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
      + this.deriva * T.derivaVisual
    this.guinada = expSmooth(this.guinada, guiAlvo, 0.1, dt)
    // as rodas da frente apontam pro contrário da deriva: contra-esterço
    this.rodaEsterco = expSmooth(this.rodaEsterco,
      (this.vLat / T.esterco) * 0.52 - this.deriva * 0.7, 0.09, dt)
    this.rodaAng += (this.v / 0.29) * dt     // raio do pneu ~0,29 m

    const tremAlvo = quaoFora * 0.85 + Math.max(0, fv - 0.78) * 0.9 + this.bateu * 0.5
      + this.derrapando * 0.35
    this.tremor = expSmooth(this.tremor, tremAlvo, 0.07, dt)
  }
}
