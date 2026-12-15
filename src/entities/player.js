import { zonaEm } from '../world/trackBuilder.js'

/**
 * Modelo de condução arcade: o desvio lateral é guiado direto, com inércia, e
 * a curva empurra pra fora. Por cima disso:
 *
 *   - o motor tem um "joelho": até uns 100 no painel o Uno vai ligeiro, dali
 *     pra cima é sentar o pé e esperar os 140 chegarem;
 *   - "senta o pé" (turbo) força o motor: mais empuxo, passa do topo, segura
 *     a marcha até o giro gritar;
 *   - derrapada de verdade: tapinha no freio (ou freio de mão) com o volante
 *     virado atravessa o carro, e ele fica atravessado enquanto o volante
 *     estiver pra dentro. Derrapar enche a barra do turbo, e sair de uma
 *     derrapada longa dá um estilingue;
 *   - batida forte faz o Uno rodar (às vezes pular) e perder quase tudo, mas
 *     ele se recupera sozinho. Não tem como perder, só como perder tempo.
 *
 * Tudo que é visual (rolagem, arfagem, guinada, giro, pulo) sai daqui mas não
 * volta pra simulação. O que acontece de importante vira um `evento`, que o
 * main entrega pro HUD, pro som e pras falas.
 *
 * Unidades internas: metros e segundos do MUNDO. O velocímetro mostra menos
 * (ver `escalaVel`): o mundo anda mais rápido do que o painel diz.
 */

export const TUNING = {
  // ---- velocímetro ----
  // 140 no painel é um Uno no limite e é o número que soa certo; a estrada,
  // porém, passa como se fossem uns 180. Isso aqui é a conversão.
  escalaVel: 1.3,
  kmhJoelho: 100,        // até aqui o Uno vai ligeiro
  kmhTopo: 140,          // daqui pra cima não passa sem sentar o pé
  kmhTurbo: 162,         // sentando o pé, o motor urra e passa do topo

  // ---- longitudinal (m/s² do mundo) ----
  potencia: 11.5,        // empuxo saindo do zero
  quedaAteJoelho: 0.42,  // fração do empuxo perdida até o joelho
  cauda: 1.45,           // empuxo no joelho, minguando até zero no topo
  folgaTopo: 0.8,        // m/s além do topo pra onde a cauda mira (pra chegar)
  sangra: 0.6,           // 1/s: acima do topo, o quanto devolve
  freio: 16,
  arrasto: 0.9,          // m/s² de resistência no topo, sem acelerador
  reRolamento: 1.4,      // m/s² constante quando sem acelerador
  ladeira: 16,           // m/s² por unidade de inclinação

  // ---- marchas ----
  marchas: [0.25, 0.45, 0.65, 0.83, 1.0],   // fração do topo em que troca
  histerese: 0.88,
  // giro de verdade, só pro som: a marcha leva o motor até rpmTroca e, na
  // troca, o giro cai pela razão entre as marchas
  rpmLenta: 900,
  rpmTroca: 5000,
  rpmCorte: 6200,
  rpmArrancada: 2100,    // embreagem patinando na saída, pé no fundo
  dipTroca: 0.26,        // s de queda de torque ao trocar
  dipForca: 0.42,

  // ---- senta o pé ----
  turboMax: 100,
  turboGasto: 15,        // por segundo (dá ~6,5 s de barra cheia)
  turboCarga: 2.6,       // por segundo cruzando: quem enche mesmo é a derrapada
  turboPot: 1.45,        // multiplica o empuxo até o joelho
  turboCauda: 3.6,       // empuxo no joelho com o pé sentado
  turboTroca: 1.13,      // segura a marcha: troca com o giro lá em cima
  turboResfria: 3.2,     // s de descanso depois de secar a barra

  // ---- lateral ----
  esterco: 13.5,         // m/s de velocidade lateral máxima parado
  estercoTopo: 0.5,      // multiplicador na velocidade máxima
  tauEntra: 0.085,       // s de resposta ao virar
  tauVolta: 0.06,        // s de resposta ao centralizar
  centrifuga: 0.34,      // quanto a curva empurra pra fora

  // ---- fora da pista ----
  foraArrasto: 3.0,      // m/s² extra na terra
  foraVMax: 0.52,        // fração do topo no barranco
  foraEsterco: 0.72,
  margemFora: 4,         // m além do acostamento onde trava de vez

  // ---- escorregão natural ----
  // Sem pedir, o pneu solta um pouco quando a carga lateral passa do limite.
  // É bonito mas é pequeno; a derrapada de verdade é a de baixo.
  aderencia: { asfalto: 1, terra: 0.58, molhado: 0.72, terraMolhada: 0.46 },
  limiteDeriva: 0.52,
  ganhoDeriva: 1.65,
  derivaMax: 0.62,       // ~36°
  tauDerivaSobe: 0.16,
  tauDerivaDesce: 0.30,
  maoCarga: 0.85,
  maoFreio: 5.5,
  derivaArrasto: 9,      // m/s² de raspagem quando atravessado sem querer
  derivaDeslize: 0.55,
  contraEsterco: 0.55,

  // ---- derrapada ----
  driftVMin: 17,         // m/s (~47 no painel) pra conseguir atravessar
  driftTapinha: 0.35,    // s: freio segurado mais que isso é frear, não derrapar
  driftFreio: 0.3,       // fração do freio que vale durante o tapinha
  driftAng: 0.36,        // ~21° atravessado, volante neutro-pra-dentro
  driftAngExtra: 0.2,    // a mais com o volante todo pra dentro
  driftTauEntra: 0.11,
  driftCorta: 0.55,      // quanto da centrífuga some derrapando pra dentro
  driftLateral: 0.62,    // quanto o volante ainda desloca o carro atravessado
  driftDeslize: 0.16,    // quanto o ângulo puxa o carro pro lado de dentro
  driftRaspa: 2.0,       // m/s² que a derrapada come com o pé no fundo
  driftCarrega: 17,      // turbo por segundo bem atravessado
  driftSolta: 0.35,      // s de volante solto/contra até sair da derrapada
  driftMinima: 0.7,      // s pra derrapada contar (estilingue, aviso, falas)
  estilingue: 4.2,       // m/s² de empurrão na saída
  estilingueMax: 1.3,    // s de empurrão, no máximo

  // ---- batida ----
  batidaForte: 12,       // m/s de aproximação: daí pra cima é acidente
  rodopioDur: 1.45,      // s rodando (mais um tanto pela força)
  rodopioFica: 0.42,     // fração da velocidade que sobra numa batida leve
  rodopioFicaForte: 0.18,
  pulo: 5.0,             // m/s de pulo numa batida forte
  gravidade: 22,
  imune: 1.4,            // s sem novo acidente depois de recuperar

  // ---- visual ----
  // O carro gira em volta de um ponto à frente do centro, perto do eixo
  // dianteiro, então quem sai é a traseira.
  pivoDeriva: 1.75,
  rolagem: 0.0115,
  guinada: 0.75,
  arfagem: 0.016,
  derivaVisual: 1.0,
}

/** m/s do mundo para um número do painel, e vice-versa */
export const kmhPraV = (kmh) => kmh / 3.6 * TUNING.escalaVel
export const vPraKmh = (v) => v * 3.6 / TUNING.escalaVel
// Referência de "a toda" pra quem só quer uma fração (câmera, som, HUD)
TUNING.vMax = kmhPraV(TUNING.kmhTopo)

const expSmooth = (atual, alvo, tau, dt) =>
  atual + (alvo - atual) * (1 - Math.exp(-dt / Math.max(1e-4, tau)))
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const NINGUEM = { steer: 0, throttle: 0, brake: 0, boost: false, freioMao: false }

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
    this.turboT = 0           // s seguidos de pé sentado
    this.resfria = 0
    this.resfriando = 0
    this.foraDaPista = false
    this.foraT = 0
    this.deriva = 0           // ângulo de derrapagem, rad (+ = traseira indo pra esquerda)
    this.derrapando = 0       // 0..1, pra fumaça e som
    this.aderencia = 1
    // derrapada de verdade
    this.drift = false
    this.driftLado = 0
    this.driftT = 0
    this.driftSoltaT = 0
    this.freioT = 0
    this.impulso = 0          // s de estilingue que ainda faltam
    // batida
    this.rodopio = null
    this.giro = 0             // rad, só visual: o rodopio
    this.capota = 0           // rad, só visual: a capotada no ar
    this.altura = 0           // m, só visual: o pulo
    this.vy = 0
    this.imune = 0
    this.sacode = 0           // guinada de susto quando alguém dá pancada
    this.coice = 0            // m/s de lado vindos de batida: o volante não apaga
    this.raspandoGuard = 0
    this.eventos = []

    this.rodaAng = 0
    this.rodaEsterco = 0
    this.rolagem = 0
    this.arfagem = 0
    this.guinada = 0
    this.tremor = 0
    this.aceleracao = 0
    this.pedal = 0
    this.piso = 0
    this.trocou = false
    this.bateu = 0
    this.ant = {
      s, x: 0, rolagem: 0, arfagem: 0, guinada: 0, rodaAng: 0, rodaEsterco: 0,
      deriva: 0, giro: 0, capota: 0, altura: 0,
    }
  }

  /** algo aconteceu: o main entrega pro HUD, som e falas no fim do passo */
  evento(tipo, dados = {}) {
    this.eventos.push({ tipo, ...dados })
  }

  _fotografa() {
    const a = this.ant
    a.s = this.s; a.x = this.x; a.rolagem = this.rolagem; a.arfagem = this.arfagem
    a.guinada = this.guinada; a.rodaAng = this.rodaAng
    a.rodaEsterco = this.rodaEsterco; a.deriva = this.deriva
    a.giro = this.giro; a.capota = this.capota; a.altura = this.altura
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
    out.giro = m(a.giro, this.giro)
    out.capota = m(a.capota, this.capota)
    out.altura = m(a.altura, this.altura)
    return out
  }

  /** o que o velocímetro mostra */
  get kmh() { return vPraKmh(this.v) }
  get vMaxAtual() { return kmhPraV(this.turboAtivo ? TUNING.kmhTurbo : TUNING.kmhTopo) }

  /** fração do topo em que a marcha g (1..5) troca pra cima */
  _troca(g) {
    const T = TUNING
    return T.marchas[g - 1] * (this.turboAtivo && g < T.marchas.length ? T.turboTroca : 1)
  }

  /** 0..1 — barra de giro do HUD */
  get rpm() {
    return Math.max(0.08, Math.min(1, (this.rotacao - TUNING.rpmLenta) /
      (TUNING.rpmTroca - TUNING.rpmLenta)))
  }
  /** giro do motor em rpm, pro som: proporcional à roda na marcha engatada */
  get rotacao() {
    const T = TUNING
    const fim = T.marchas[this.marcha - 1] * T.vMax
    let r = this.v / fim * T.rpmTroca
    if (this.marcha === 1) r = Math.max(r, T.rpmLenta + (T.rpmArrancada - T.rpmLenta) * this.pedal)
    return Math.min(T.rpmCorte, Math.max(T.rpmLenta, r))
  }

  /** empuxo líquido com o pé no fundo, em m/s² */
  _empuxo(v, turbo) {
    const T = TUNING
    const vJ = kmhPraV(T.kmhJoelho)
    const topo = kmhPraV(turbo ? T.kmhTurbo : T.kmhTopo) + T.folgaTopo
    const baixo = T.potencia * (turbo ? T.turboPot : 1) *
      (1 - T.quedaAteJoelho * Math.min(1, v / vJ))
    const cauda = (turbo ? T.turboCauda : T.cauda) *
      Math.max(0, topo - v) / Math.max(1, topo - vJ)
    const w = smooth(vJ * 0.84, vJ * 1.06, v)
    return baixo * (1 - w) + cauda * w
  }

  /**
   * Pancada forte: o Uno roda, perde quase tudo e às vezes pula. `forca` vai
   * de 0 a 1; `lado` é pra que lado ele gira. Devolve se rodou mesmo.
   */
  acidente(forca, lado = 1, motivo = 'batida') {
    const T = TUNING
    if (this.rodopio || this.imune > 0) return false
    forca = Math.max(0, Math.min(1, forca))
    const voltas = forca > 0.7 ? 2 : 1
    const sinal = lado < 0 ? -1 : 1
    this.rodopio = {
      t: 0,
      dur: T.rodopioDur + forca * 0.6,
      alvo: sinal * voltas * Math.PI * 2,
      capota: forca > 0.82 ? -sinal * Math.PI * 2 : 0,
    }
    this.v *= T.rodopioFica + (T.rodopioFicaForte - T.rodopioFica) * forca
    this.vy = T.pulo * (0.35 + forca)
    this.drift = false
    this.deriva = 0
    this.impulso = 0
    this.turboAtivo = false
    this.evento('acidente', { forca, motivo })
    return true
  }

  /** empurrão de lado (raspão, ou alguém brabo jogando o carro em cima) */
  empurrao(lado, forca) {
    this.coice += lado * forca * 0.6
    this.vLat += lado * forca * 0.4
    this.sacode += lado * Math.min(0.35, forca * 0.05)
    this.bateu = Math.min(1, this.bateu + 0.5)
  }

  update(dt, input) {
    const T = TUNING
    const tr = this.track
    this.trocou = false
    this._fotografa()
    this.imune = Math.max(0, this.imune - dt)

    // rodando, ninguém pilota
    const inp = this.rodopio ? NINGUEM : input

    // ---------------- senta o pé ----------------
    if (this.resfria > 0) this.resfria = Math.max(0, this.resfria - dt)
    const querTurbo = inp.boost && this.resfria <= 0 && this.turbo > 0
      && this.v > T.vMax * 0.22
    const ligouAgora = querTurbo && !this.turboAtivo
    this.turboAtivo = querTurbo
    if (querTurbo) {
      this.turbo = Math.max(0, this.turbo - T.turboGasto * dt)
      if (this.turbo <= 0) this.resfria = T.turboResfria
      this.turboT += dt
      if (ligouAgora) this.evento('turboLiga')
      if (this.turboT >= 1.3 && this.turboT - dt < 1.3) this.evento('turbo')
    } else {
      this.turboT = 0
      if (this.resfria <= 0 && inp.throttle > 0.1) {
        this.turbo = Math.min(T.turboMax, this.turbo + T.turboCarga * dt)
      }
    }
    this.resfriando = this.resfria > 0 ? this.resfria / T.turboResfria : 0

    // ---------------- fora da pista ----------------
    const zona = zonaEm(tr.etapa, this.s)
    const hw = tr.meiaLargura(this.s)
    const acost = zona.acostamento ?? 4.5
    const borda = hw + acost * 0.55
    const limite = zona.guardrail ? hw + acost + 0.45 : hw + acost + T.margemFora
    this.foraDaPista = Math.abs(this.x) > borda
    const quaoFora = this.foraDaPista
      ? Math.min(1, (Math.abs(this.x) - borda) / Math.max(1.5, limite - borda))
      : 0
    if (this.foraDaPista && this.v > 8) {
      this.foraT += dt
      if (this.foraT >= 2.2 && this.foraT - dt < 2.2) this.evento('foraDaPista')
    } else this.foraT = 0

    // ---------------- aderência ----------------
    const molhado = this.molhado ?? 0
    const terra = Math.min(1, (zona.terra ? 0.9 : 0) + quaoFora * 0.9)
    this.piso = terra
    this.pedal = inp.throttle
    const seco = T.aderencia.asfalto * (1 - terra) + T.aderencia.terra * Math.min(1, terra)
    const umido = T.aderencia.molhado * (1 - terra) + T.aderencia.terraMolhada * Math.min(1, terra)
    this.aderencia = seco * (1 - molhado) + umido * molhado

    // ---------------- freio: tapinha ou frear de verdade ----------------
    this.freioT = inp.brake > 0.5 ? this.freioT + dt : 0
    const tapinha = this.freioT > 0 && this.freioT <= T.driftTapinha

    // ---------------- longitudinal ----------------
    const topo = this.vMaxAtual * (1 - quaoFora * (1 - T.foraVMax))
    let emp = this._empuxo(this.v, this.turboAtivo)
    if (this.dip > 0) { this.dip -= dt; emp *= T.dipForca }

    let a = 0
    if (inp.throttle > 0.02) a += emp * inp.throttle
    else a -= T.reRolamento + T.arrasto * (this.v / T.vMax) ** 2
    // acima do topo (saiu do turbo, desceu ladeira, caiu no barro) devolve
    if (this.v > topo) a -= (this.v - topo) * (this.foraDaPista ? 1.4 : T.sangra)
    // durante a derrapada o freio é tapinha: segura um pouco, não mata
    const freio = this.drift || (tapinha && Math.abs(inp.steer) > 0.45 && this.v > T.driftVMin)
      ? T.driftFreio : 1
    a -= inp.brake * T.freio * freio
    if (inp.freioMao) a -= T.maoFreio * (this.drift ? 0.4 : 1)
    a -= quaoFora * T.foraArrasto
    a -= tr.subidaEm(this.s) * T.ladeira
    if (this.impulso > 0) {
      this.impulso = Math.max(0, this.impulso - dt)
      a += T.estilingue
    }
    if (this.rodopio) a -= 4

    const vAnt = this.v
    this.v = Math.max(0, this.v + a * dt)
    this.aceleracao = (this.v - vAnt) / dt

    // ---------------- marcha ----------------
    const f = this.v / T.vMax
    let nova = this.marcha
    while (nova < T.marchas.length && f > this._troca(nova)) nova++
    while (nova > 1 && f < T.marchas[nova - 2] * T.histerese) nova--
    if (nova !== this.marcha) {
      if (nova > this.marcha) { this.dip = T.dipTroca; this.trocou = true }
      this.marcha = nova
    }

    // ---------------- derrapada: entra ----------------
    const fv = this.v / T.vMax
    if (!this.drift && !this.rodopio && this.v > T.driftVMin
      && Math.abs(inp.steer) > 0.45 && (inp.freioMao || tapinha)) {
      this.drift = true
      this.driftLado = Math.sign(inp.steer)
      this.driftT = 0
      this.driftSoltaT = 0
    }

    // ---------------- lateral ----------------
    const atravessado = this.drift ? Math.min(1, Math.abs(this.deriva) / T.driftAng) : 0
    const autoridade = T.esterco * (1 - (1 - T.estercoTopo) * Math.min(1, fv)) *
      (1 - quaoFora * (1 - T.foraEsterco)) *
      (1 - atravessado * (1 - T.driftLateral))
    const alvo = inp.steer * autoridade
    const tau = Math.abs(alvo) > Math.abs(this.vLat) || Math.sign(alvo) !== Math.sign(this.vLat)
      ? T.tauEntra : T.tauVolta
    this.vLat = expSmooth(this.vLat, alvo, tau, dt)
    if (this.rodopio) this.vLat *= Math.max(0, 1 - dt * 2)

    const k = tr.curvaturaEm(this.s)
    let empurra = k * this.v * this.v * T.centrifuga
    // derrapando pra dentro da curva o carro corta: é a graça de atravessar
    if (this.drift && Math.sign(empurra) === this.driftLado) {
      empurra *= 1 - T.driftCorta * atravessado
    }

    // ---------------- deriva ----------------
    let alvoD
    if (this.drift) {
      const dentro = inp.steer * this.driftLado      // +1 = volante pra dentro
      let ang = T.driftAng + T.driftAngExtra * Math.max(0, dentro)
      if (dentro < 0) ang *= 1 - Math.min(1, -dentro) * T.contraEsterco
      alvoD = this.driftLado * Math.min(T.derivaMax, ang * Math.min(1, 0.6 + this.aderencia * 0.4))
      this.driftSoltaT = dentro < 0.2 ? this.driftSoltaT + dt : 0
      this.driftT += dt
      const sai = this.driftSoltaT > T.driftSolta || this.v < T.driftVMin * 0.7
        || this.freioT > 0.6 || this.rodopio
      if (sai) this._saiDaDerrapada()
    } else {
      // escorregão natural: carga lateral além do que o pneu aguenta
      const fvD = Math.min(1.2, fv)
      let carga = Math.abs(this.vLat) / T.esterco * fvD * 1.5
        + Math.abs(empurra) / T.esterco * 0.8
        + inp.brake * Math.abs(inp.steer) * 0.45 * fvD
      if (inp.freioMao && this.v > 6) carga += T.maoCarga * (0.4 + fvD)
      const sobra = carga - T.limiteDeriva * Math.max(0.3, this.aderencia)
      const lado = Math.sign(this.vLat + empurra * 0.6)
      alvoD = sobra > 0 ? Math.min(T.derivaMax, sobra * T.ganhoDeriva) * lado : 0
      if (Math.sign(inp.steer) === -Math.sign(this.deriva) && inp.steer !== 0) {
        alvoD *= 1 - Math.abs(inp.steer) * T.contraEsterco
      }
    }
    const subindo = Math.abs(alvoD) > Math.abs(this.deriva)
    this.deriva = expSmooth(this.deriva, alvoD,
      subindo ? (this.drift ? T.driftTauEntra : T.tauDerivaSobe) : T.tauDerivaDesce, dt)
    if (this.v < 3) this.deriva *= Math.max(0, 1 - dt * 5)
    this.derrapando = this.rodopio
      ? 1 - this.rodopio.t / this.rodopio.dur
      : Math.min(1, Math.abs(this.deriva) / (T.derivaMax * 0.5))

    // atravessado, o carro puxa pro lado e raspa velocidade
    const escorrega = this.deriva * this.v * (this.drift ? T.driftDeslize : T.derivaDeslize)
    const raspa = this.drift && inp.throttle > 0.5 ? T.driftRaspa : T.derivaArrasto
    this.v = Math.max(0, this.v - Math.abs(this.deriva) * raspa * dt)

    // bem atravessado, a barra do turbo enche
    if (Math.abs(this.deriva) > 0.16 && this.v > T.driftVMin && this.resfria <= 0
      && !this.turboAtivo) {
      this.turbo = Math.min(T.turboMax, this.turbo +
        T.driftCarrega * Math.min(1, Math.abs(this.deriva) / T.driftAng) * dt)
    }

    const deslize = this.vLat - empurra + escorrega + this.coice
    this.coice = expSmooth(this.coice, 0, 0.22, dt)
    this.x += deslize * dt

    // limite macio: resiste cada vez mais, nunca é uma parede
    if (Math.abs(this.x) > limite) {
      const excesso = Math.abs(this.x) - limite
      const lado = Math.sign(this.x)
      this.x -= lado * Math.min(excesso, excesso * 14 * dt + 0.02)
      const contra = Math.max(0, this.vLat * lado)
      this.vLat *= 0.78
      if (zona.guardrail) {
        this.v = Math.max(this.v * 0.99, this.v - 1.2 * dt)
        // raspando no guard-rail com vontade: faísca e falação
        if (this.v > 14) {
          if (!this.raspandoGuard && (contra > 3 || Math.abs(deslize) > 4)) {
            this.evento('guardrail', { lado })
          }
          this.raspandoGuard = lado
        }
      }
      this.bateu = Math.min(1, this.bateu + dt * 4)
    } else {
      this.bateu = Math.max(0, this.bateu - dt * 3)
      if (Math.abs(this.x) < limite - 0.6) this.raspandoGuard = 0
    }
    if (this.v < 14) this.raspandoGuard = 0

    // ---------------- avanço ----------------
    this.s += this.v * dt
    if (this.s > tr.comprimento - 40) this.s = tr.comprimento - 40

    // ---------------- rodopio e pulo (só visual) ----------------
    if (this.rodopio) {
      const r = this.rodopio
      r.t += dt
      const p = Math.min(1, r.t / r.dur)
      const ease = 1 - (1 - p) ** 3
      this.giro = r.alvo * ease
      this.capota = r.capota * smooth(0.05, 0.55, p)
      if (p >= 1) {
        // volta inteira: zera sem o desenho interpolar de volta pra trás
        this.ant.giro -= r.alvo
        this.ant.capota -= r.capota
        this.giro = 0
        this.capota = 0
        this.rodopio = null
        this.imune = T.imune
        this.evento('recuperou')
      }
    }
    if (this.altura > 0 || this.vy > 0) {
      this.vy -= T.gravidade * dt
      this.altura += this.vy * dt
      if (this.altura <= 0) {
        this.altura = 0
        this.vy = this.vy < -3 ? -this.vy * 0.3 : 0
      }
    }
    this.sacode = expSmooth(this.sacode, 0, 0.25, dt)

    // ---------------- visual (não realimenta a física) ----------------
    const rolAlvo = (-this.vLat * T.rolagem) + (empurra * T.rolagem * 0.55)
    this.rolagem = expSmooth(this.rolagem, rolAlvo, 0.13, dt)
    this.arfagem = expSmooth(this.arfagem, -this.aceleracao * T.arfagem * 0.1, 0.18, dt)
    const guiAlvo = Math.atan2(deslize, Math.max(7, this.v)) * T.guinada
      + this.deriva * T.derivaVisual + this.sacode
    this.guinada = expSmooth(this.guinada, guiAlvo, 0.1, dt)
    this.rodaEsterco = expSmooth(this.rodaEsterco,
      (this.vLat / T.esterco) * 0.52 - this.deriva * 0.7, 0.09, dt)
    this.rodaAng += (this.v / 0.29) * dt

    const tremAlvo = quaoFora * 0.85 + Math.max(0, fv - 0.8) * 0.9 + this.bateu * 0.5
      + this.derrapando * 0.35 + (this.turboAtivo ? 0.25 : 0)
      + (this.rodopio ? 0.9 : 0)
    this.tremor = expSmooth(this.tremor, tremAlvo, 0.07, dt)
  }

  _saiDaDerrapada() {
    const T = TUNING
    if (this.driftT >= T.driftMinima && !this.rodopio) {
      this.impulso = Math.min(T.estilingueMax, this.driftT * 0.32)
      this.evento('derrapada', { t: this.driftT })
    }
    this.drift = false
    this.driftLado = 0
    this.driftT = 0
  }
}
