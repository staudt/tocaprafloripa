/**
 * Motor e vento em WebAudio puro — nenhum arquivo de som.
 * Dois dentes-de-serra desafinados pro motor, ruído filtrado pro vento,
 * um estalo na troca de marcha e um ronco grave quando sai da pista.
 */

export class Som {
  constructor() {
    this.ctx = null
    this.ligado = false
    this.volume = 0.65
  }

  iniciar() {
    if (this.ctx) { this.ctx.resume?.(); return }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx

    const mestre = ctx.createGain()
    mestre.gain.value = this.volume
    mestre.connect(ctx.destination)
    this.mestre = mestre

    // ---------------- motor ----------------
    const motor = ctx.createGain()
    motor.gain.value = 0
    const filtro = ctx.createBiquadFilter()
    filtro.type = 'lowpass'
    filtro.frequency.value = 900
    filtro.Q.value = 2.5
    motor.connect(filtro); filtro.connect(mestre)

    this.osc = []
    for (const [tipo, det, g] of [['sawtooth', 0, 0.5], ['sawtooth', 7, 0.34], ['square', -11, 0.16]]) {
      const o = ctx.createOscillator()
      o.type = tipo
      o.detune.value = det
      const og = ctx.createGain()
      og.gain.value = g
      o.connect(og); og.connect(motor)
      o.start()
      this.osc.push(o)
    }
    this.ganhoMotor = motor
    this.filtroMotor = filtro

    // sub grave, dá peso
    const sub = ctx.createOscillator()
    sub.type = 'sine'
    const subG = ctx.createGain()
    subG.gain.value = 0
    sub.connect(subG); subG.connect(mestre)
    sub.start()
    this.sub = sub; this.ganhoSub = subG

    // ---------------- ruído base ----------------
    const dur = 2
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.bufRuido = buf

    const vento = ctx.createBufferSource()
    vento.buffer = buf; vento.loop = true
    const ventoF = ctx.createBiquadFilter()
    ventoF.type = 'bandpass'; ventoF.frequency.value = 700; ventoF.Q.value = 0.7
    const ventoG = ctx.createGain(); ventoG.gain.value = 0
    vento.connect(ventoF); ventoF.connect(ventoG); ventoG.connect(mestre)
    vento.start()
    this.ganhoVento = ventoG; this.filtroVento = ventoF

    const terra = ctx.createBufferSource()
    terra.buffer = buf; terra.loop = true
    const terraF = ctx.createBiquadFilter()
    terraF.type = 'lowpass'; terraF.frequency.value = 260
    const terraG = ctx.createGain(); terraG.gain.value = 0
    terra.connect(terraF); terraF.connect(terraG); terraG.connect(mestre)
    terra.start()
    this.ganhoTerra = terraG

    this.ligado = true
  }

  /** estalo curto de ruído — troca de marcha, toque em outro carro */
  _estalo(ganho = 0.22, freq = 1800, dur = 0.09) {
    if (!this.ligado) return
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

  trocaMarcha() { this._estalo(0.2, 2400, 0.07) }
  toque() { this._estalo(0.3, 420, 0.18) }

  update(dt, player) {
    if (!this.ligado) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const suave = (p, v, tau = 0.06) => p.setTargetAtTime(v, t, tau)

    const fv = Math.min(1.3, player.v / 53)
    const rpm = player.rpm
    const base = 54 + rpm * 118 + player.marcha * 4
    for (const o of this.osc) suave(o.frequency, base, 0.035)
    suave(this.sub.frequency, base * 0.5, 0.05)

    const acel = player.aceleracao > 0.4 ? 1 : 0
    const vol = 0.055 + rpm * 0.085 + acel * 0.03 + (player.turboAtivo ? 0.05 : 0)
    suave(this.ganhoMotor.gain, player.v < 0.3 ? 0.03 : vol, 0.08)
    suave(this.ganhoSub.gain, 0.035 + rpm * 0.05, 0.1)
    suave(this.filtroMotor.frequency, 420 + rpm * 1500 + fv * 700, 0.06)

    suave(this.ganhoVento.gain, Math.max(0, fv - 0.12) * 0.16, 0.12)
    suave(this.filtroVento.frequency, 420 + fv * 1500, 0.15)

    suave(this.ganhoTerra.gain, player.foraDaPista ? 0.07 + fv * 0.09 : 0, 0.07)
  }

  mudo(v) {
    if (!this.ligado) return
    this.mestre.gain.setTargetAtTime(v ? 0 : this.volume, this.ctx.currentTime, 0.1)
  }
}
