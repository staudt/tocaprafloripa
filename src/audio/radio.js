/**
 * O rádio do Uno: três estações de música gaúcha e catarinense, tocadas
 * por um sintetizador em WebAudio (nenhuma gravação). As músicas são dado,
 * em src/data/musicas.js; o partitura.js transforma cada uma numa lista de
 * eventos, e aqui eles viram som.
 *
 * Estação é AO VIVO: cada uma tem a sua grade correndo desde que o rádio
 * ligou, quer alguém esteja ouvindo ou não. Sintonizou, cai no meio da
 * música que está no ar; saiu e voltou, ela andou.
 *
 * Cada estação tem a sua BANDA (musicas.js): quem faz a melodia, o solo, o
 * acompanhamento, o baixo, o pad e o arpejo, qual bateria e que alto-falante.
 * Os instrumentos estão em INSTRUMENTOS e as baterias em KITS, aqui embaixo.
 *
 * Agendador com antecedência: a cada 25 ms marca no relógio do áudio o que
 * cai nos próximos 150 ms. O que ficou pra trás (aba escondida, ou o começo
 * da música que tocou antes de sintonizar) é pulado.
 */
import { ESTACOES, MUSICAS, BANDAS } from '../data/musicas.js'
import { compila, freq } from './partitura.js'

const ADIANTE = 0.15
const TICK_MS = 25
const PAUSA = 1.6              // respiro entre uma música e outra na grade, em s
const SINTONIA = 0.38          // quanto dura o chiado de girar o dial
const VOZES = ['principal', 'solo', 'acomp', 'arpejo', 'pad', 'baixo', 'bateria']

/**
 * Os instrumentos. `toca` é o método que faz a nota; `nivel` o pico dela;
 * `filtros` ficam no barramento do papel ([tipo, freq, Q, ganho]); `sala` e
 * `eco` são quanto ele manda pro reverb e pro eco; `fole` treme com a gaita.
 */
const INSTRUMENTOS = {
  // ---- baile
  gaita:     { toca: '_palheta', nivel: 0.075, fole: true, sala: 0.25, filtros: [['lowpass', 3600, 0.7], ['peaking', 1150, 1.1, 5]] },
  gaitaMao:  { toca: '_palheta', nivel: 0.026, fole: true, filtros: [['lowpass', 1900, 0.7]] },
  quadrada:  { toca: '_synth', nivel: 0.1, ondas: ['square', 'sawtooth'], ataque: 0.006, solta: 0.09, eco: 0.45, filtros: [['lowpass', 3800, 0.7]] },
  baixoSynth: { toca: '_baixoSynth', nivel: 0.085 },
  padSerra:  { toca: '_pad', nivel: 0.018, ataque: 0.25, sala: 0.5, filtros: [['lowpass', 1300, 0.7]] },
  arpQuadrada: { toca: '_arpejo', nivel: 0.04, onda: 'square', eco: 0.6 },
  // ---- noturna
  violao:    { toca: '_dedilha', nivel: 0.17, brilho: 3000, decai: 1.5, sala: 0.35, eco: 0.15, filtros: [['peaking', 2400, 1, 3]] },
  violaoAbafado: { toca: '_rasgueia', nivel: 0.06, brilho: 1500, decai: 0.3, espaco: 0.014, sala: 0.25 },
  leadNoite: { toca: '_synth', nivel: 0.11, ondas: ['sawtooth', 'sawtooth'], ataque: 0.06, solta: 0.4, eco: 0.65, sala: 0.45, filtros: [['lowpass', 1900, 3.5]] },
  padEscuro: { toca: '_pad', nivel: 0.032, ataque: 0.6, sala: 0.75, filtros: [['lowpass', 750, 2]] },
  arpSino:   { toca: '_sino', nivel: 0.05, eco: 0.7, sala: 0.45 },
  baixoRedondo: { toca: '_baixoRedondo', nivel: 0.085 },
  // ---- litoral
  rabeca:    { toca: '_synth', nivel: 0.1, ondas: ['sawtooth', 'sawtooth'], ataque: 0.07, solta: 0.12, vibrato: 'forte', sala: 0.25,
    filtros: [['highpass', 300, 0.7], ['peaking', 2300, 1.2, 6], ['lowpass', 6000, 0.7]] },
  chip:      { toca: '_chip', nivel: 0.2, duty: 0.25, eco: 0.25 },
  violaRasgueado: { toca: '_rasgueia', nivel: 0.04, brilho: 4200, decai: 0.55, espaco: 0.011, dobra: true, sala: 0.15, filtros: [['highpass', 180, 0.7]] },
  arpChip:   { toca: '_chip', nivel: 0.1, duty: 0.125, curto: true, eco: 0.35 },
}

/** As baterias: cada pancada do ritmo vira o som daquele kit. */
const KITS = {
  eletronica: { bumbo: '_bumbo', caixa: '_caixa', chimbal: '_chimbal', leguero: '_leguero', aro: '_aro', prato: '_prato' },
  noturna: { bumbo: '_bumboMole', caixa: '_aro', chimbal: '_chocalho', leguero: '_legueroFundo', aro: '_clave', prato: '_pratoLongo' },
  litoral: { bumbo: '_tambor', caixa: '_pandeiro', chimbal: '_platinela', leguero: '_tambor', aro: '_triangulo', prato: '_platinelaLonga' },
}

export class Radio {
  constructor() {
    this.ctx = null
    this.estacao = 0          // índice em ESTACOES; -1 é desligado
    this.volume = 0.33       // fundo: a família falando tem que ganhar
    this.onMusica = null      // (info) => … quando começa música ou troca estação
    this.mudos = new Set()    // vozes caladas (vitrine de dev)
    this.atual = null
    this._sacos = {}
    this._ultima = {}
    this._grades = {}
    this._partituras = {}
    this._falante = true
  }

  /**
   * Liga no contexto do Som, saindo em `destino` (o mestre). `agenda: false`
   * não liga o relógio nem começa a tocar (pra gravar com `agendaGravacao`).
   */
  liga(ctx, destino, { agenda = true } = {}) {
    if (this.ctx) return
    this.ctx = ctx
    this._monta(destino)
    if (!agenda) return
    this._timer = setInterval(() => this._tick(), TICK_MS)
    if (this.estacao >= 0) this._sintoniza(ctx.currentTime + 0.1)
  }

  /** Estação de agora, a música tocando, e se está desligado. */
  get info() {
    const e = ESTACOES[this.estacao] ?? null
    const m = this.atual ? MUSICAS[this.atual.id] : null
    return { estacao: e, musica: m ? { nome: m.nome, origem: m.origem } : null, desligado: !e }
  }

  /** Vai pra estação `i` (-1 desliga). Chia na troca, como rádio de verdade. */
  escolhe(i) {
    i = i >= ESTACOES.length ? -1 : i
    if (i === this.estacao) return this.info
    this.estacao = i
    if (!this.ctx) { this.onMusica?.(this.info); return this.info }
    const t = this.ctx.currentTime
    this._corta()
    this._sintonia(t)
    if (i >= 0) this._sintoniza(t + SINTONIA)
    else this.onMusica?.(this.info)
    return this.info
  }

  /** O botão do rádio: estação seguinte, e depois das três, desligado. */
  proxima() {
    return this.escolhe(this.estacao < 0 ? 0 : this.estacao + 1)
  }

  /** Anda pra trás ou pra frente entre as estações (o seletor do menu). */
  gira(passo) {
    const n = ESTACOES.length + 1                       // + desligado
    const k = ((this.estacao < 0 ? n - 1 : this.estacao) + passo + n) % n
    return this.escolhe(k === n - 1 ? -1 : k)
  }

  /** `tunel` 0..1: dentro do túnel o sinal some e chia. */
  update(dt, { tunel = 0 } = {}) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const ligado = this.estacao >= 0
    this.tunelF.frequency.setTargetAtTime(18000 * (420 / 18000) ** tunel, t, 0.15)
    this.chiadoTunel.gain.setTargetAtTime(ligado ? tunel * 0.07 : 0, t, 0.2)
  }

  /** Liga/desliga o filtro de alto-falante (vitrine de dev). */
  falante(liga) {
    this._falante = liga
    this._ajustaFalante(this.atual?.banda ?? BANDAS.baile)
  }

  /** Banda de uma música: a da primeira estação que toca ela. */
  bandaDe(id) {
    const e = ESTACOES.find((x) => x.musicas.includes(id))
    return BANDAS[e?.banda] ?? BANDAS.baile
  }

  // ------------------------------------------------------------ grade ao vivo

  /** Duração de uma música na grade, com o respiro depois dela. */
  _duracao(id) {
    const p = this._partitura(id)
    return p.duracao * 60 / MUSICAS[id].bpm + PAUSA
  }

  /**
   * O que a estação está tocando no instante `t`. A grade começa num ponto
   * qualquer do passado (cada estação num) e vai sendo estendida conforme o
   * tempo passa; só guarda as últimas músicas.
   */
  _noAr(est, t) {
    let g = this._grades[est.id]
    if (!g) {
      g = this._grades[est.id] = { itens: [] }
      const id = this._sorteia(est)
      // começa no meio de uma música qualquer, nunca no começo
      g.itens.push({ id, t0: t - this._duracao(id) * (0.15 + Math.random() * 0.7) })
    }
    let ult = g.itens[g.itens.length - 1]
    while (ult.t0 + this._duracao(ult.id) <= t) {
      const id = this._sorteia(est)
      ult = { id, t0: ult.t0 + this._duracao(ult.id) }
      g.itens.push(ult)
    }
    if (g.itens.length > 6) g.itens.splice(0, g.itens.length - 6)
    for (let k = g.itens.length - 1; k >= 0; k--) if (g.itens[k].t0 <= t) return g.itens[k]
    return g.itens[0]
  }

  /** Entra na estação de agora a partir de `desde` (o fim do chiado). */
  _sintoniza(desde) {
    const est = ESTACOES[this.estacao]
    const item = this._noAr(est, desde)
    this._toca(item.id, item.t0, { desde, banda: BANDAS[est.banda] })
  }

  _sorteia(est) {
    let saco = this._sacos[est.id]
    if (!saco?.length) {
      saco = est.musicas.slice()
      for (let i = saco.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [saco[i], saco[j]] = [saco[j], saco[i]]
      }
      // não repete a que acabou de tocar na emenda do saco
      if (saco.length > 1 && saco[saco.length - 1] === this._ultima[est.id]) saco.unshift(saco.pop())
      this._sacos[est.id] = saco
    }
    const id = saco.pop()
    this._ultima[est.id] = id
    return id
  }

  // ------------------------------------------------------------ montagem

  _monta(destino) {
    const ctx = this.ctx
    const n = ctx.sampleRate * 2
    this.ruido = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = this.ruido.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1

    // alto-falante: cada estação acerta o seu (_ajustaFalante)
    const bus = ctx.createGain()
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110; hp.Q.value = 0.6
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.5
    const satura = ctx.createWaveShaper()
    const saida = ctx.createGain(); saida.gain.value = this.volume
    const tunelF = ctx.createBiquadFilter(); tunelF.type = 'lowpass'; tunelF.frequency.value = 18000
    bus.connect(hp); hp.connect(lp); lp.connect(satura); satura.connect(saida); saida.connect(tunelF)
    tunelF.connect(destino)
    Object.assign(this, { bus, hp, lp, satura, saida, tunelF, _curvas: {} })
    this._ajustaFalante(BANDAS.baile)

    // eco (colcheia pontuada) e sala (reverb curto de ruído que morre)
    const eco = ctx.createDelay(2)
    const ecoRet = ctx.createGain(); ecoRet.gain.value = 0.3
    const ecoSai = ctx.createGain(); ecoSai.gain.value = 0.28
    eco.connect(ecoRet); ecoRet.connect(eco); eco.connect(ecoSai); ecoSai.connect(bus)
    const sala = ctx.createConvolver()
    const ir = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const v = ir.getChannelData(c)
      for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * (1 - i / v.length) ** 3
    }
    sala.buffer = ir
    const salaSai = ctx.createGain(); salaSai.gain.value = 0.22
    sala.connect(salaSai); salaSai.connect(bus)
    Object.assign(this, { eco, ecoRet, sala })

    // osciladores lentos compartilhados: o fole da gaita e dois vibratos
    const lento = (f, prof) => {
      const o = ctx.createOscillator(); o.frequency.value = f
      const g = ctx.createGain(); g.gain.value = prof
      o.connect(g); o.start()
      return g
    }
    this.foleG = lento(5.3, 0.07)
    this.vib = { leve: lento(5.6, 11), forte: lento(6.2, 24) }

    // ondas de pulso do 8 bits
    this._pulsos = {}
    for (const duty of [0.125, 0.25]) {
      const N = 32, re = new Float32Array(N), im = new Float32Array(N)
      for (let k = 1; k < N; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty)
      this._pulsos[duty] = ctx.createPeriodicWave(re, im)
    }

    // chiado: da sintonia (rajada que varre) e do túnel (fundo)
    const chiado = ctx.createBufferSource(); chiado.buffer = this.ruido; chiado.loop = true
    const sintF = ctx.createBiquadFilter(); sintF.type = 'bandpass'; sintF.frequency.value = 2500; sintF.Q.value = 0.8
    const sintG = ctx.createGain(); sintG.gain.value = 0
    const tunF = ctx.createBiquadFilter(); tunF.type = 'bandpass'; tunF.frequency.value = 3200; tunF.Q.value = 0.5
    const tunG = ctx.createGain(); tunG.gain.value = 0
    chiado.connect(sintF); sintF.connect(sintG); sintG.connect(saida)
    chiado.connect(tunF); tunF.connect(tunG); tunG.connect(saida)
    chiado.start()
    Object.assign(this, { sintF, chiadoSint: sintG, chiadoTunel: tunG })
  }

  _ajustaFalante(banda) {
    const [hp, lp, drive] = banda.falante
    const liga = this._falante
    this.hp.frequency.value = liga ? hp : 10
    this.lp.frequency.value = liga ? lp : 20000
    if (!liga) { this.satura.curve = null; return }
    if (!this._curvas[drive]) {
      const c = new Float32Array(1024)
      for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 511.5 - 1) * drive) / Math.tanh(drive)
      this._curvas[drive] = c
    }
    this.satura.curve = this._curvas[drive]
  }

  /**
   * Os barramentos de uma música, todos atrás da `porta` dela (pra cortar):
   * um por papel, com os filtros e os envios do instrumento que faz o papel.
   */
  _barramentos(porta, banda) {
    const ctx = this.ctx
    const ganho = (v = 1) => { const x = ctx.createGain(); x.gain.value = v; return x }
    const fole = ganho(1)
    this.foleG.connect(fole.gain)
    fole.connect(porta)
    const B = { fole }
    for (const papel of ['principal', 'solo', 'acomp', 'baixo', 'pad', 'arpejo']) {
      const nome = banda[papel]
      if (!nome) continue
      const ins = INSTRUMENTOS[nome]
      const entrada = ganho(1)
      let ultimo = entrada
      for (const [tipo, f, q = 0.7, gdb = 0] of ins.filtros ?? []) {
        const b = ctx.createBiquadFilter()
        b.type = tipo; b.frequency.value = f; b.Q.value = q; b.gain.value = gdb
        ultimo.connect(b); ultimo = b
      }
      ultimo.connect(ins.fole ? fole : porta)
      if (ins.sala) { const s = ganho(ins.sala); ultimo.connect(s); s.connect(this.sala) }
      if (ins.eco) { const e = ganho(ins.eco); ultimo.connect(e); e.connect(this.eco) }
      B[papel] = { no: entrada, ins }
    }
    B.bateria = ganho(0.6); B.bateria.connect(porta)
    B.batSala = ganho(0.5); B.batSala.connect(this.sala)
    return B
  }

  _partitura(id) {
    if (!this._partituras[id]) {
      const p = compila(MUSICAS[id])
      if (p.erros.length) console.warn(`rádio: ${id}`, p.erros)
      this._partituras[id] = p
    }
    return this._partituras[id]
  }

  /**
   * Põe a música `id` no ar com o começo em `t0` (pode ser no passado: aí só
   * soa dali pra frente). Nada antes de `desde` toca.
   */
  _toca(id, t0, { desde = t0, banda = this.bandaDe(id) } = {}) {
    const m = MUSICAS[id]
    const p = this._partitura(id)
    const porta = this.ctx.createGain()
    porta.gain.setValueAtTime(0, 0)
    porta.gain.setValueAtTime(0, desde)
    porta.gain.linearRampToValueAtTime(1, desde + 0.12)
    porta.connect(this.bus)
    const spb = 60 / m.bpm
    this.eco.delayTime.setValueAtTime(spb * 0.75, Math.max(0, desde))
    this.ecoRet.gain.setValueAtTime(banda.eco, Math.max(0, desde))
    this._ajustaFalante(banda)
    this.atual = { id, p, porta, banda, kit: KITS[banda.kit], B: this._barramentos(porta, banda),
      t0, spb, desde, i: 0, fim: t0 + p.duracao * spb }
    this.onMusica?.(this.info)
  }

  /** Corta a música de agora: a porta fecha e o que já estava marcado some. */
  _corta() {
    const a = this.atual
    if (!a) return
    this.atual = null
    a.porta.gain.cancelScheduledValues(0)
    a.porta.gain.setTargetAtTime(0, this.ctx.currentTime, 0.025)
    setTimeout(() => {
      a.porta.disconnect()
      try { this.foleG.disconnect(a.B.fole.gain) } catch { /* já foi */ }
    }, 3000)
  }

  /** `agora` só vem de fora na gravação (OfflineAudioContext suspenso) */
  _tick(agora = this.ctx.currentTime) {
    const a = this.atual
    if (!a) return
    const ev = a.p.eventos
    const piso = Math.max(agora - 0.03, a.desde - 0.001)
    while (a.i < ev.length) {
      const e = ev[a.i]
      const t = a.t0 + e.t * a.spb
      if (t > agora + ADIANTE) break
      a.i++
      if (t < piso) continue          // ficou pra trás: pula
      this._evento(e, t, a)
    }
    // acabou: a próxima da grade, no horário dela (que é exatamente o fim
    // desta mais o respiro — a grade soma igualzinho)
    const prox = a.t0 + this._duracao(a.id)
    if (a.i >= ev.length && agora + ADIANTE >= prox && this.estacao >= 0) {
      this._corta()
      this._sintoniza(prox)
    }
  }

  /**
   * Grava uma música num OfflineAudioContext com o mesmo agendador do jogo:
   * o contexto para a cada 0,1 s e o `_tick` marca o pedaço seguinte. (Marcar
   * tudo de uma vez deixaria milhares de nós vivos e não mediria nada.)
   */
  agendaGravacao(id, dur, banda) {
    this.estacao = -1                 // gravando, não emenda a próxima
    this._toca(id, 0.1, { banda: banda ?? this.bandaDe(id) })
    for (let t = 0; t < dur; t += 0.1) {
      this.ctx.suspend(t).then(() => { this._tick(t); this.ctx.resume() })
    }
  }

  _evento(e, t, a) {
    const B = a.B
    const d = (x) => x * a.spb
    const papel = e.tipo === 'nota' ? e.voz : e.tipo in BATIDAS ? 'bateria' : e.tipo
    if (this.mudos.has(papel)) return
    if (papel === 'bateria') {
      this[a.kit[e.tipo]](B.bateria, B.batSala, t, e.vel ?? 1)
      return
    }
    const r = B[papel]
    if (!r) return                    // a banda não tem esse papel (pad no litoral)
    // um tiquinho de gente: tempo e força nunca exatos
    const h = papel === 'pad' ? 0 : (Math.random() - 0.5) * 0.008
    const vel = (e.vel ?? 1) * (papel === 'principal' ? 0.9 + Math.random() * 0.15 : 1)
    const midis = e.midis ?? [e.midi]
    // rasgueado: pra baixo no tempo, pra cima no contratempo
    const cima = Math.abs(e.t - Math.round(e.t)) > 0.01
    this[r.ins.toca](r.no, midis, t + h, d(e.dur), vel, r.ins, cima)
  }

  // ------------------------------------------------------------ instrumentos
  // todos: (destino, midis, t, dur em s, vel, def do instrumento, cima)

  /** envelope: sobe em `ataque`, segura, solta em `solta` depois de `dur` */
  _env(destino, t, dur, pico, ataque, solta) {
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(pico, t + ataque)
    g.gain.setValueAtTime(pico, t + Math.max(ataque, dur - 0.02))
    g.gain.linearRampToValueAtTime(0, t + dur + solta)
    g.connect(destino)
    return g
  }

  /** envelope de corda: estala e morre */
  _envCorda(destino, t, pico, decai) {
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(pico, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0005, t + decai)
    g.connect(destino)
    return g
  }

  _osc(tipo, f, destino, t, fim, detune = 0) {
    const o = this.ctx.createOscillator()
    if (typeof tipo === 'string') o.type = tipo
    else o.setPeriodicWave(tipo)
    o.frequency.value = f; o.detune.value = detune
    o.connect(destino); o.start(t); o.stop(fim)
    return o
  }

  /** desliga o envelope quando o último oscilador acaba */
  _limpa(o, ...nos) { o.onended = () => { for (const n of nos) n.disconnect() } }

  /** gaita: dois dentes-de-serra desafinados (o "musette") e uma quadrada */
  _palheta(destino, midis, t, dur, vel, ins) {
    for (const m of midis) {
      const fim = t + dur + 0.08
      const g = this._env(destino, t, dur * 0.95, ins.nivel * vel, 0.012, 0.06)
      const f = freq(m)
      this._osc('sawtooth', f, g, t, fim, -7)
      this._osc('sawtooth', f, g, t, fim, 7)
      this._limpa(this._osc('square', f, g, t, fim), g)
    }
  }

  /** lead de synth (e a rabeca, que é um synth de arco lento com vibrato largo) */
  _synth(destino, midis, t, dur, vel, ins) {
    const vib = this.vib[ins.vibrato ?? 'leve']
    for (const m of midis) {
      const fim = t + dur + ins.solta + 0.03
      const g = this._env(destino, t, dur * 0.92, ins.nivel * vel, ins.ataque, ins.solta)
      const f = freq(m)
      const a = this._osc(ins.ondas[0], f, g, t, fim)
      const b = this._osc(ins.ondas[1], f, g, t, fim, 6)
      vib.connect(a.detune); vib.connect(b.detune)
      b.onended = () => {
        g.disconnect()
        try { vib.disconnect(a.detune); vib.disconnect(b.detune) } catch { /* já foi */ }
      }
    }
  }

  /** 8 bits: onda de pulso seca, sem filtro */
  _chip(destino, midis, t, dur, vel, ins) {
    for (const m of midis) {
      const len = ins.curto ? dur * 0.5 : dur * 0.9
      const g = this._env(destino, t, len, ins.nivel * vel, 0.002, 0.02)
      const o = this._osc(this._pulsos[ins.duty], freq(m), g, t, t + len + 0.04)
      if (!ins.curto) {
        this.vib.leve.connect(o.detune)
        o.onended = () => { g.disconnect(); try { this.vib.leve.disconnect(o.detune) } catch { /* já foi */ } }
      } else this._limpa(o, g)
    }
  }

  /** corda dedilhada: estalo de palheta, filtro que fecha, morre sozinha */
  _corda(destino, m, t, pico, brilho, decai) {
    const ctx = this.ctx
    const f = freq(m)
    const g = this._envCorda(destino, t, pico, decai)
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 1.2
    fl.frequency.setValueAtTime(brilho, t)
    fl.frequency.exponentialRampToValueAtTime(Math.max(200, brilho * 0.18), t + Math.min(0.35, decai))
    fl.connect(g)
    this._osc('triangle', f, fl, t, t + decai)
    this._limpa(this._osc('sawtooth', f, fl, t, t + decai, 4), fl, g)
  }

  /** violão na melodia: cada nota soa até morrer (no mínimo o tempo dela) */
  _dedilha(destino, midis, t, dur, vel, ins) {
    for (const m of midis) this._corda(destino, m, t, ins.nivel * vel, ins.brilho, Math.max(dur + 0.2, ins.decai))
  }

  /** rasgueado: as cordas uma depois da outra, pra baixo ou pra cima */
  _rasgueia(destino, midis, t, dur, vel, ins, cima) {
    const cordas = cima ? midis.slice().reverse() : midis
    cordas.forEach((m, k) => {
      const tt = t + k * ins.espaco
      this._corda(destino, m, tt, ins.nivel * vel, ins.brilho, ins.decai)
      // viola de dez cordas: cada par tem a oitava junto
      if (ins.dobra) this._corda(destino, m + 12, tt + 0.003, ins.nivel * vel * 0.5, ins.brilho, ins.decai * 0.8)
    })
  }

  _arpejo(destino, midis, t, dur, vel, ins) {
    for (const m of midis) {
      const g = this._env(destino, t, dur * 0.6, ins.nivel, 0.003, 0.04)
      this._limpa(this._osc(ins.onda, freq(m), g, t, t + dur + 0.06), g)
    }
  }

  /** sino de FM: portadora e modulador inarmônico que vai se acalmando */
  _sino(destino, midis, t, dur, vel, ins) {
    const ctx = this.ctx
    for (const m of midis) {
      const f = freq(m)
      const fim = t + 0.9
      const g = this._envCorda(destino, t, ins.nivel * vel, 0.85)
      const car = this._osc('sine', f, g, t, fim)
      const modG = ctx.createGain()
      modG.gain.setValueAtTime(f * 1.6, t)
      modG.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.5)
      modG.connect(car.frequency)
      const mod = this._osc('sine', f * 3.5, modG, t, fim)
      this._limpa(mod, modG, g)
    }
  }

  _pad(destino, midis, t, dur, vel, ins) {
    const fim = t + dur + 0.5
    const g = this._env(destino, t, dur, ins.nivel, Math.min(ins.ataque, dur * 0.4), 0.45)
    let o
    for (const m of midis) {
      this._osc('sawtooth', freq(m), g, t, fim, -9)
      o = this._osc('sawtooth', freq(m), g, t, fim, 9)
    }
    this._limpa(o, g)
  }

  _baixoSynth(destino, midis, t, dur, vel, ins) {
    const ctx = this.ctx
    const m = midis[0]
    const fim = t + dur + 0.08
    const g = this._env(destino, t, dur * 0.9, ins.nivel, 0.005, 0.06)
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 3
    f.frequency.setValueAtTime(1500, t)
    f.frequency.exponentialRampToValueAtTime(320, t + 0.18)
    f.connect(g)
    this._osc('sawtooth', freq(m), f, t, fim)
    this._limpa(this._osc('sine', freq(m), g, t, fim), f, g)
  }

  /** baixo de madeira: redondo, sem filtro, morre devagar */
  _baixoRedondo(destino, midis, t, dur, vel, ins) {
    const m = midis[0]
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(ins.nivel, t + 0.012)
    g.gain.exponentialRampToValueAtTime(ins.nivel * 0.45, t + dur * 0.9)
    g.gain.linearRampToValueAtTime(0, t + dur + 0.08)
    g.connect(destino)
    this._osc('triangle', freq(m), g, t, t + dur + 0.1)
    this._limpa(this._osc('sine', freq(m), g, t, t + dur + 0.1), g)
  }

  // ------------------------------------------------------------ percussão
  // todas: (destino, sala, t, vel)

  /** ruído com filtro e envelope de pancada */
  _ruido(destino, t, tipo, fq, q, pico, cai, rate = 1) {
    const ctx = this.ctx
    const s = ctx.createBufferSource(); s.buffer = this.ruido; s.playbackRate.value = rate
    const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.value = fq; f.Q.value = q
    const g = ctx.createGain()
    g.gain.setValueAtTime(pico, t)
    g.gain.exponentialRampToValueAtTime(0.0005, t + cai)
    s.connect(f); f.connect(g); g.connect(destino)
    s.start(t, Math.random() * 1.5); s.stop(t + cai + 0.02)
    this._limpa(s, f, g)
    return g
  }

  /** tom que cai de altura (bumbo, leguero, tambor) */
  _tom(destino, t, f0, f1, desce, pico, cai, onda = 'sine') {
    const ctx = this.ctx
    const o = ctx.createOscillator(); o.type = onda
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + desce)
    const g = ctx.createGain()
    g.gain.setValueAtTime(pico, t)
    g.gain.exponentialRampToValueAtTime(0.0005, t + cai)
    o.connect(g); g.connect(destino)
    o.start(t); o.stop(t + cai + 0.02)
    this._limpa(o, g)
    return g
  }

  // ---- eletrônica (baile)
  _bumbo(d, s, t, vel) { this._tom(d, t, 150, 45, 0.12, 0.55 * vel, 0.34) }
  _caixa(d, s, t, vel) {
    this._ruido(d, t, 'bandpass', 1800, 0.7, 0.32 * vel, 0.17).connect(s)
    this._tom(d, t, 210, 170, 0.05, 0.16 * vel, 0.08)
  }
  _chimbal(d, s, t, vel) { this._ruido(d, t, 'highpass', 7200, 0.7, 0.07 * vel, vel > 0.7 ? 0.09 : 0.035) }
  _leguero(d, s, t, vel) {
    this._tom(d, t, 100, 70, 0.22, 0.42 * vel, 0.45)
    this._ruido(d, t, 'highpass', 1500, 0.7, 0.06 * vel, 0.025)
  }
  _aro(d, s, t, vel) {
    this._ruido(d, t, 'bandpass', 3200, 2, 0.1 * vel, 0.03)
    this._tom(d, t, 820, 780, 0.02, 0.05 * vel, 0.035)
  }
  _prato(d, s, t) { this._ruido(d, t, 'highpass', 5200, 0.6, 0.11, 1.6, 0.9).connect(s) }

  // ---- noturna: couro, madeira e chocalho, nada de máquina
  _bumboMole(d, s, t, vel) { this._tom(d, t, 110, 48, 0.1, 0.3 * vel, 0.4) }
  _legueroFundo(d, s, t, vel) {
    this._tom(d, t, 88, 58, 0.3, 0.38 * vel, 0.7).connect(s)
    this._ruido(d, t, 'lowpass', 900, 0.7, 0.05 * vel, 0.06)
  }
  _chocalho(d, s, t, vel) { this._ruido(d, t, 'bandpass', 5200, 1.2, 0.05 * vel, 0.08) }
  _clave(d, s, t, vel) {
    this._tom(d, t, 1900, 1850, 0.02, 0.05 * vel, 0.07).connect(s)
  }
  _pratoLongo(d, s, t) { this._ruido(d, t, 'highpass', 7000, 0.6, 0.045, 2.8, 0.7).connect(s) }

  // ---- litoral: tambor, pandeiro, triângulo
  _tambor(d, s, t, vel) {
    this._tom(d, t, 125, 82, 0.09, 0.45 * vel, 0.3)
    this._ruido(d, t, 'lowpass', 600, 0.7, 0.08 * vel, 0.05)
  }
  _platinela(d, s, t, vel) {
    // as platinelas do pandeiro: ruído em três faixas estreitas, que tilintam
    for (const f of [6300, 8200, 10400]) this._ruido(d, t, 'bandpass', f, 9, 0.11 * vel, vel > 0.7 ? 0.14 : 0.07)
  }
  _pandeiro(d, s, t, vel) {
    this._ruido(d, t, 'bandpass', 1100, 1.1, 0.22 * vel, 0.06)
    this._platinela(d, s, t, vel)
  }
  _triangulo(d, s, t, vel) {
    const cai = vel > 0.7 ? 0.5 : 0.12
    for (const [f, a] of [[2650, 0.035], [3930, 0.02], [6100, 0.012]]) this._tom(d, t, f, f, 0.01, a * vel, cai)
  }
  _platinelaLonga(d, s, t) {
    for (const f of [6300, 8200, 10400]) this._ruido(d, t, 'bandpass', f, 9, 0.13, 0.7).connect(s)
  }

  /** a rajada de chiado de girar o dial */
  _sintonia(t) {
    const g = this.chiadoSint.gain, f = this.sintF.frequency
    g.cancelScheduledValues(t); f.cancelScheduledValues(t)
    g.setValueAtTime(0, t)
    g.linearRampToValueAtTime(0.22, t + 0.03)
    g.setValueAtTime(0.22, t + SINTONIA - 0.13)
    g.linearRampToValueAtTime(0, t + SINTONIA + 0.02)
    f.setValueAtTime(700, t)
    f.exponentialRampToValueAtTime(4200, t + SINTONIA)
  }
}

const BATIDAS = { bumbo: 1, caixa: 1, chimbal: 1, leguero: 1, aro: 1, prato: 1 }

export { VOZES }
