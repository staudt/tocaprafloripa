/**
 * Som do Uno: gravações de verdade (CC0, Freesound — veja public/sfx/CREDITOS.md)
 * tocadas em laço e misturadas pelo estado do carro.
 *
 * Motor: sete laços de giro constante cortados de uma arrancada de verdade,
 * mais a marcha lenta. Cada laço sabe o rpm em que foi gravado; no jogo, o
 * giro atual cai entre dois deles, que tocam juntos (fade de potência igual)
 * com o playbackRate corrigindo a diferença. Assim nenhum laço estica mais que
 * uns 15% e o motor não vira esquilo.
 *
 * Pé fora do acelerador: o mesmo motor, mais baixo e abafado.
 * Sentando o pé, o motor passa também por uma saturação (WaveShaper) e sobe
 * de volume: é o Uno urrando no limite.
 * Vento, o ronco grave de fora-da-pista e a raspa no guard-rail continuam
 * sintetizados. O rádio (`this.radio`, src/audio/radio.js) sai no mesmo mestre.
 */

import { Radio } from './radio.js'

const BASE = `${import.meta.env.BASE_URL}sfx/`

// rpm medido em cada laço (frequência de explosão × 30, num 4 cilindros)
const MOTOR = [
  ['lenta', 888],
  ['motor-1900', 1857],
  ['motor-2200', 2195],
  ['motor-2600', 2588],
  ['motor-3000', 3035],
  ['motor-3600', 3629],
  ['motor-4000', 3985],
  ['motor-4200', 4191],
]
const OUTROS = ['rodagem', 'cascalho', 'chuva', 'pneu', 'buzina', 'batida']

export class Som {
  constructor() {
    this.ctx = null
    this.ligado = false
    this.volume = 0.7
    this.rpm = 900
    this.dipTroca = 0
    this.radio = new Radio()
    // começa a baixar já, antes do clique de jogar
    this._bytes = Promise.all([...MOTOR.map(m => m[0]), ...OUTROS].map(async (n) => {
      const r = await fetch(`${BASE}${n}.wav`)
      return [n, await r.arrayBuffer()]
    }))
  }

  iniciar() {
    if (this.ctx) { this.ctx.resume?.(); return }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    this.ctx = new AC()
    this._monta().catch((e) => console.warn('som não carregou', e))
  }

  async _monta() {
    const ctx = this.ctx
    // o compressor segura o pico quando tudo soa junto (turbo + pneu + chuva)
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14; comp.ratio.value = 4
    comp.attack.value = 0.005; comp.release.value = 0.2
    comp.connect(ctx.destination)
    const mestre = ctx.createGain()
    mestre.gain.value = this.volume
    mestre.connect(comp)
    this.mestre = mestre
    // o rádio não precisa de gravação nenhuma: toca já, no menu, enquanto
    // os laços do motor decodificam
    this.radio.liga(ctx, mestre)

    const buf = {}
    for (const [n, bytes] of await this._bytes) buf[n] = await ctx.decodeAudioData(bytes)
    this.buf = buf

    const laco = (b, destino, rate = 1) => {
      const src = ctx.createBufferSource()
      src.buffer = b; src.loop = true; src.playbackRate.value = rate
      const g = ctx.createGain(); g.gain.value = 0
      src.connect(g); g.connect(destino)
      // cada laço começa num ponto diferente, pra não casarem as costuras
      src.start(0, Math.random() * b.duration)
      return { src, g }
    }

    // ---------------- motor ----------------
    const motor = ctx.createGain()
    const abafa = ctx.createBiquadFilter()
    abafa.type = 'lowpass'; abafa.frequency.value = 6000; abafa.Q.value = 0.5
    motor.connect(abafa); abafa.connect(mestre)
    this.ganhoMotor = motor; this.abafa = abafa

    // urro do senta o pé: o mesmo motor, saturado, num caminho em paralelo
    const satura = ctx.createWaveShaper()
    const curva = new Float32Array(1024)
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1
      curva[i] = Math.tanh(x * 6) * 0.8
    }
    satura.curve = curva
    satura.oversample = '2x'
    const urroF = ctx.createBiquadFilter()
    urroF.type = 'lowpass'; urroF.frequency.value = 2600; urroF.Q.value = 0.9
    const urro = ctx.createGain(); urro.gain.value = 0
    abafa.connect(satura); satura.connect(urroF); urroF.connect(urro); urro.connect(mestre)
    this.ganhoUrro = urro
    this.camadas = MOTOR.map(([n, rpm]) => ({ rpm, ...laco(buf[n], motor) }))

    // assobio do turbo: um seno agudo que sobe com o giro
    const assobio = ctx.createOscillator()
    assobio.type = 'sine'
    const assobioG = ctx.createGain(); assobioG.gain.value = 0
    assobio.connect(assobioG); assobioG.connect(mestre); assobio.start()
    this.assobio = assobio; this.ganhoAssobio = assobioG

    // ---------------- chão, pneu, chuva ----------------
    this.rodagem = laco(buf.rodagem, mestre)
    this.cascalho = laco(buf.cascalho, mestre)
    this.pneu = laco(buf.pneu, mestre)
    this.chuva = laco(buf.chuva, mestre)

    // ---------------- vento e tranco (sintetizados) ----------------
    const n = ctx.sampleRate * 2
    const ruido = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = ruido.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    this.bufRuido = ruido

    const filtrado = (tipo, freq, q) => {
      const src = ctx.createBufferSource()
      src.buffer = ruido; src.loop = true
      const f = ctx.createBiquadFilter()
      f.type = tipo; f.frequency.value = freq; f.Q.value = q
      const g = ctx.createGain(); g.gain.value = 0
      src.connect(f); f.connect(g); g.connect(mestre); src.start()
      return { f, g }
    }
    this.vento = filtrado('bandpass', 700, 0.7)
    this.tranco = filtrado('lowpass', 180, 0.7)
    this.raspa = filtrado('bandpass', 2800, 2.5)

    this.ligado = true
  }

  /** estalo curto de ruído — o clique da alavanca na troca */
  _estalo(ganho, freq, dur) {
    const ctx = this.ctx
    const src = ctx.createBufferSource()
    src.buffer = this.bufRuido
    src.playbackRate.value = 1.6
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2
    const g = ctx.createGain()
    const t = ctx.currentTime
    g.gain.setValueAtTime(ganho, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(f); f.connect(g); g.connect(this.mestre)
    src.start(t); src.stop(t + dur + 0.02)
  }

  /** toca um som curto, opcionalmente atrasado e com outro tom */
  _uma(nome, ganho, rate = 1, atraso = 0) {
    const ctx = this.ctx
    const src = ctx.createBufferSource()
    src.buffer = this.buf[nome]; src.playbackRate.value = rate
    const g = ctx.createGain(); g.gain.value = ganho
    src.connect(g); g.connect(this.mestre)
    src.start(ctx.currentTime + atraso)
  }

  trocaMarcha() {
    if (!this.ligado) return
    this.dipTroca = 0.14   // embreagem: o motor some um instante
    this._estalo(0.05, 2400, 0.05)
  }

  /** encostão: `forca` 0..1 */
  toque(forca = 0.6) {
    if (!this.ligado) return
    this._uma('batida', 0.25 + forca * 0.4, 0.95 + Math.random() * 0.25 - forca * 0.1)
  }

  /** pancada de verdade: duas batidas grossas, um estouro grave */
  acidente(forca = 0.7) {
    if (!this.ligado) return
    this._uma('batida', 0.75 + forca * 0.25, 0.72)
    this._uma('batida', 0.5, 0.86, 0.11)
    this._uma('batida', 0.3, 1.1, 0.32 + Math.random() * 0.1)
    this._estalo(0.5 + forca * 0.3, 140, 0.45)
  }

  /**
   * Buzina de outro carro: `tipo` só pro tom, `dist` em metros abafa e
   * baixa, `vezes` buzinadas seguidas (curtas quando mais de uma).
   */
  buzina(tipo, dist = 10, vezes = 1, tom = 1) {
    if (!this.ligado) return
    const ctx = this.ctx
    const t = ctx.currentTime
    if (t < (this._buzinaOcupada ?? 0)) return
    const vol = 0.42 * Math.max(0, 1 - dist / 140) ** 1.4
    if (vol < 0.02) return
    const longa = vezes === 1
    this._buzinaOcupada = t + vezes * 0.24 + (longa ? 0.4 : 0)
    for (let i = 0; i < vezes; i++) {
      const src = ctx.createBufferSource()
      src.buffer = this.buf.buzina
      src.playbackRate.value = tom
      const g = ctx.createGain()
      const t0 = t + i * 0.24
      const dur = longa ? 0.6 : 0.16
      g.gain.setValueAtTime(vol, t0)
      g.gain.setValueAtTime(vol, t0 + dur - 0.04)
      g.gain.linearRampToValueAtTime(0, t0 + dur)
      src.connect(g); g.connect(this.mestre)
      src.start(t0); src.stop(t0 + dur + 0.02)
    }
  }

  update(dt, player, clima) {
    this.radio.update(dt, { tunel: clima?.tunel ?? 0 })
    if (!this.ligado) return
    const t = this.ctx.currentTime
    const suave = (p, v, tau = 0.06) => p.setTargetAtTime(v, t, tau)

    // ---------------- motor ----------------
    // o giro tem inércia: cai rápido na troca, sobe acompanhando a roda
    const alvo = player.rotacao
    const k = 1 - Math.exp(-dt / (alvo < this.rpm ? 0.06 : 0.1))
    this.rpm += (alvo - this.rpm) * k
    const rpm = this.rpm

    // acha os dois laços em volta do giro e cruza entre eles
    const cs = this.camadas
    let i = 0
    while (i < cs.length - 2 && rpm > cs[i + 1].rpm) i++
    const a = cs[i], b = cs[i + 1]
    const f = Math.max(0, Math.min(1, Math.log(rpm / a.rpm) / Math.log(b.rpm / a.rpm)))
    for (const c of cs) {
      const g = c === a ? Math.cos(f * Math.PI / 2) : c === b ? Math.sin(f * Math.PI / 2) : 0
      suave(c.g.gain, g, 0.03)
      suave(c.src.playbackRate, rpm / c.rpm, 0.02)
    }

    // carga: pé no fundo é o som gravado; pé fora, mais baixo e abafado
    const carga = Math.max(player.pedal, player.turboAtivo ? 1 : 0)
    const parado = player.v < 0.5 && carga < 0.1
    this.dipTroca = Math.max(0, this.dipTroca - dt)
    const giro = (rpm - 900) / 4100
    let vol = (0.32 + giro * 0.28) * (0.55 + 0.45 * carga)
    if (player.turboAtivo) vol *= 1.45
    if (parado) vol = 0.3
    if (this.dipTroca > 0) vol *= 0.55
    suave(this.ganhoMotor.gain, vol, 0.05)
    suave(this.abafa.frequency, 900 + carga * 5000 + giro * 1500, 0.08)

    suave(this.ganhoUrro.gain, player.turboAtivo ? 0.1 + giro * 0.12 : 0, player.turboAtivo ? 0.05 : 0.25)
    suave(this.ganhoAssobio.gain, player.turboAtivo ? 0.012 + giro * 0.012 : 0, 0.25)
    suave(this.assobio.frequency, 2200 + rpm * 0.45, 0.1)

    // ---------------- chão ----------------
    const fv = Math.min(1.3, player.v / 53)
    const terra = player.piso ?? 0
    const rola = Math.min(1, player.v / 6)
    const desliza = Math.max(0, ((player.derrapando ?? 0) - 0.18) / 0.82)
    suave(this.rodagem.g.gain, rola * (0.12 + fv * 0.3) * (1 - terra), 0.1)
    suave(this.rodagem.src.playbackRate, 0.75 + fv * 0.45, 0.1)
    // atravessado na terra o pneu não canta, espirra pedra
    suave(this.cascalho.g.gain, rola * (0.08 + fv * 0.26 + desliza * 0.22) * terra, 0.08)
    suave(this.cascalho.src.playbackRate, 0.8 + fv * 0.4, 0.1)
    suave(this.tranco.g.gain, player.foraDaPista ? 0.05 + fv * 0.08 : 0, 0.07)
    suave(this.raspa.g.gain, player.raspandoGuard ? 0.06 + fv * 0.1 : 0, 0.04)

    suave(this.vento.g.gain, Math.max(0, fv - 0.15) * 0.12, 0.12)
    suave(this.vento.f.frequency, 420 + fv * 1500, 0.15)

    // pneu só canta se estiver deslizando, andando e no asfalto
    const canta = desliza * Math.min(1, player.v / 11) * (1 - terra * 0.8)
    suave(this.pneu.g.gain, canta * 0.4, canta > 0.02 ? 0.04 : 0.12)
    suave(this.pneu.src.playbackRate, 0.85 + desliza * 0.3 + fv * 0.08, 0.08)

    // ---------------- chuva ----------------
    const chuva = clima?.chuva ?? 0
    suave(this.chuva.g.gain, chuva * (0.22 + fv * 0.12), 0.5)
  }

  mudo(v) {
    if (!this.mestre) return
    this.mestre.gain.setTargetAtTime(v ? 0 : this.volume, this.ctx.currentTime, 0.1)
  }
}
