import { DS } from '../world/track.js'
import { ETAPAS } from '../world/stages/index.js'

/** HUD em DOM/CSS por cima do canvas — nada disso custa draw call. */

const N_SEG = 10
// a partir de quantos metros antes de um marco o "próximo" já é o seguinte
export const PULA_FOLGA = 150

export class Hud {
  constructor(etapa, track, indice = 0) {
    this.etapa = etapa
    this.track = track
    this.raiz = document.getElementById('hud')
    this.elVel = document.getElementById('vel-num')
    this.elMarcha = document.getElementById('vel-marcha')
    this.elBarra = document.getElementById('vel-barra')
    this.elTurbo = document.getElementById('turbo-fill')
    this.elRotaFill = document.getElementById('rota-fill')
    this.elEtapaNome = document.getElementById('etapa-nome')
    this.elFalas = document.getElementById('hud-falas')
    this.elMarco = document.getElementById('hud-marco')
    this.elCamera = document.getElementById('hud-camera')
    this.elRadio = document.getElementById('hud-radio')
    this.mapa = document.getElementById('minimapa')
    this.ctx = this.mapa.getContext('2d')

    this.elEtapaNome.textContent = etapa.nome
    const num = document.getElementById('etapa-num')
    if (num) num.textContent = String(indice + 1)
    const de = document.getElementById('etapa-de')
    if (de) de.textContent = '/' + ETAPAS.length
    this.indice = indice
    this._montaSegmentos()
    this._montaRota()
    this._montaViagem()
    this._preparaMapa()

    this._velMostrada = 0
    this._ultMapa = -999
  }

  mostra() { this.raiz.classList.remove('hidden') }

  /**
   * Letreiro de fliperama no meio da tela: DERRAPADA!, PANCADA!, RACHA!
   * `tom` é '' (amarelo), 'bom' (verde) ou 'ruim' (vermelho). Um novo
   * atropela o anterior.
   */
  aviso(txt, sub = '', tom = '', dur = 1.5) {
    const el = document.getElementById('hud-aviso')
    if (!el) return
    clearTimeout(this._tAviso)
    clearTimeout(this._tAvisoFim)
    el.replaceChildren()
    const d = document.createElement('div')
    d.className = 'aviso' + (tom ? ' ' + tom : '')
    const t = document.createElement('div')
    t.className = 'aviso-txt'
    t.textContent = txt
    d.appendChild(t)
    if (sub) {
      const u = document.createElement('div')
      u.className = 'aviso-sub'
      u.textContent = sub
      d.appendChild(u)
    }
    el.appendChild(d)
    this._tAviso = setTimeout(() => {
      d.classList.add('saindo')
      this._tAvisoFim = setTimeout(() => d.remove(), 420)
    }, dur * 1000)
  }

  /** Nome da câmera recém-escolhida, por uns segundos no pé da tela. */
  avisaCamera(visao) {
    const el = this.elCamera
    if (!el) return
    el.replaceChildren(document.createTextNode(visao.nome))
    if (visao.dica) {
      const i = document.createElement('i')
      i.textContent = visao.dica
      el.appendChild(i)
    }
    el.classList.add('on')
    clearTimeout(this._tCamera)
    this._tCamera = setTimeout(() => el.classList.remove('on'), 2600)
  }

  /**
   * Visor do rádio, ao lado do mapa: estação e música, por uns segundos.
   * `info` é o `radio.info` (src/audio/radio.js).
   */
  avisaRadio(info) {
    const el = this.elRadio
    if (!el) return
    const l1 = document.createElement('div')
    l1.className = 'radio-linha1'
    const l2 = document.createElement('div')
    l2.className = 'radio-linha2'
    if (info.desligado) {
      l1.textContent = 'RÁDIO DESLIGADO'
      l2.textContent = document.body.classList.contains('toque') ? 'FM liga de novo' : 'R liga de novo'
    } else {
      const b = document.createElement('b')
      b.textContent = info.estacao.freq
      l1.append(b, info.estacao.nome)
      l2.textContent = info.musica?.nome ?? info.estacao.jeito
      if (info.musica) {
        const i = document.createElement('i')
        i.textContent = info.musica.origem
        l2.appendChild(i)
      }
    }
    el.replaceChildren(l1, l2)
    el.classList.toggle('desligado', !!info.desligado)
    el.classList.add('on')
    clearTimeout(this._tRadio)
    this._tRadio = setTimeout(() => el.classList.remove('on'), 4200)
  }

  _montaSegmentos() {
    this.segs = []
    this.elBarra.replaceChildren()
    for (let i = 0; i < N_SEG; i++) {
      const d = document.createElement('i')
      d.className = 'vel-seg'
      this.elBarra.appendChild(d)
      this.segs.push(d)
    }
  }

  _montaRota() {
    const dots = document.getElementById('rota-dots')
    const labels = document.getElementById('rota-labels')
    dots.replaceChildren(); labels.replaceChildren()
    this.dots = []; this.labels = []
    const total = this.track.comprimento
    for (const m of this.etapa.marcos) {
      const p = Math.min(1, m.s / total) * 100
      const d = document.createElement('i')
      d.className = 'rota-dot'
      d.style.left = `${p}%`
      dots.appendChild(d)
      const l = document.createElement('span')
      l.className = 'rota-label'
      l.style.left = `${p}%`
      l.textContent = m.nome
      labels.appendChild(l)
      this.dots.push(d); this.labels.push(l)
    }
  }

  /**
   * A viagem inteira embaixo do trilho: um gomo por etapa, as feitas cheias,
   * a atual enchendo junto com o trilho e as que faltam apagadas — pra
   * ninguém achar que o fim do trilho é o fim da viagem.
   */
  _montaViagem() {
    const el = document.getElementById('rota-viagem')
    this.elViagemFill = null
    if (!el) return
    el.replaceChildren()
    const rot = document.createElement('span')
    rot.className = 'rota-viagem-rotulo'
    rot.textContent = 'VIAGEM'
    el.appendChild(rot)
    ETAPAS.forEach((e, i) => {
      const g = document.createElement('div')
      g.className = 'rota-etapa' + (i < this.indice ? ' feita' : i === this.indice ? ' atual' : '')
      g.title = e.nome
      const barra = document.createElement('div')
      barra.className = 'rota-etapa-barra'
      const fill = document.createElement('div')
      fill.className = 'rota-etapa-fill'
      barra.appendChild(fill)
      const nome = document.createElement('div')
      nome.className = 'rota-etapa-nome'
      nome.textContent = e.nomeCurto ?? e.nome
      g.append(barra, nome)
      el.appendChild(g)
      if (i === this.indice) this.elViagemFill = fill
    })
  }

  /** desenha a linha da pista inteira uma vez só, em coordenadas de tela */
  _preparaMapa() {
    const tr = this.track
    const pts = []
    const passo = Math.max(1, Math.round(60 / DS))
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9
    for (let i = 0; i < tr.n; i += passo) {
      const x = tr.px[i], z = tr.pz[i]
      pts.push([x, z])
      if (x < minX) minX = x; if (x > maxX) maxX = x
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z
    }
    const w = maxX - minX || 1, h = maxZ - minZ || 1
    const esc = Math.min(1 / w, 1 / h)
    this.mapaPts = pts
    this.mapaEsc = esc
    this.mapaCx = (minX + maxX) / 2
    this.mapaCz = (minZ + maxZ) / 2
  }

  _desenhaMapa(player) {
    const c = this.ctx
    const W = this.mapa.width, H = this.mapa.height
    c.clearRect(0, 0, W, H)

    // a bússola gira: o nariz do Uno aponta sempre pra cima (na contramão,
    // a estrada que falta fica pra baixo)
    const tr = this.track
    const fr = tr.getFrame(player.s, {})
    const ang = -(fr.rumo + (player.psi ?? 0))
    const ESCALA = 0.055   // px por metro
    const cosA = Math.cos(ang), sinA = Math.sin(ang)

    const pX = fr.x, pZ = fr.z
    const proj = (x, z) => {
      const dx = (x - pX) * ESCALA, dz = (z - pZ) * ESCALA
      return [
        W / 2 + (dx * cosA - dz * sinA),
        H * 0.62 + (dx * sinA + dz * cosA),
      ]
    }

    c.save()
    c.lineCap = 'round'; c.lineJoin = 'round'

    // traço da pista
    c.beginPath()
    let primeiro = true
    const alcance = 2600
    const passo = Math.max(1, Math.round(30 / DS))
    const i0 = Math.max(0, Math.floor((player.s - alcance * 0.35) / DS))
    const i1 = Math.min(tr.n - 1, Math.floor((player.s + alcance) / DS))
    for (let i = i0; i <= i1; i += passo) {
      const [sx, sy] = proj(tr.px[i], tr.pz[i])
      if (primeiro) { c.moveTo(sx, sy); primeiro = false } else c.lineTo(sx, sy)
    }
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 11; c.stroke()
    c.strokeStyle = '#fff6ef'; c.lineWidth = 6; c.stroke()

    // marcos
    for (const m of this.etapa.marcos) {
      if (Math.abs(m.s - player.s) > alcance) continue
      const i = Math.min(tr.n - 1, Math.floor(m.s / DS))
      const [sx, sy] = proj(tr.px[i], tr.pz[i])
      c.beginPath(); c.arc(sx, sy, 4.5, 0, Math.PI * 2)
      c.fillStyle = m.s <= player.s ? '#ffd21e' : '#ffffff'
      c.fill()
      c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke()
    }

    // seta do jogador
    const px = W / 2, py = H * 0.62
    c.translate(px, py)
    c.beginPath()
    c.moveTo(0, -11); c.lineTo(8, 8); c.lineTo(0, 4); c.lineTo(-8, 8)
    c.closePath()
    c.fillStyle = '#ffd21e'
    c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2
    c.fill(); c.stroke()
    c.restore()

    // norte
    c.save()
    c.font = 'bold 11px system-ui, sans-serif'
    c.fillStyle = 'rgba(255,246,239,.85)'
    c.textAlign = 'center'
    const [nx, ny] = [W / 2 + Math.sin(ang) * 0, 14]
    c.fillText('N', nx, ny)
    c.restore()
  }

  update(dt, player) {
    // velocidade: interpola pra não piscar número
    const alvo = player.kmh
    this._velMostrada += (alvo - this._velMostrada) * Math.min(1, dt * 12)
    this.elVel.textContent = Math.round(this._velMostrada)
    this.elMarcha.textContent = player.marchaPainel ?? player.marcha

    const n = Math.round(player.rpm * N_SEG)
    for (let i = 0; i < N_SEG; i++) {
      const s = this.segs[i]
      const on = i < n
      s.className = 'vel-seg' + (on
        ? ' on' + (i >= N_SEG - 2 ? ' vermelho' : i >= N_SEG - 4 ? ' quente' : '')
        : '')
    }

    this.elTurbo.style.width = `${player.turbo}%`
    this.elTurbo.classList.toggle('ativo', player.turboAtivo)
    this.elTurbo.classList.toggle('resfriando', player.resfriando > 0)

    // o botão de pular diz pra onde vai
    const prox = this.etapa.marcos.find((m) => m.s > player.s + PULA_FOLGA)
    const ultima = this.indice === ETAPAS.length - 1
    const nomeProx = prox ? prox.nome : ultima ? 'CHEGADA' : 'PRÓXIMA ETAPA'
    if (nomeProx !== this._nomeProx) {
      this._nomeProx = nomeProx
      const el = document.getElementById('rota-pula-nome')
      if (el) el.textContent = nomeProx
    }

    const prog = Math.min(1, player.s / this.track.comprimento)
    this.elRotaFill.style.width = `${prog * 100}%`
    if (this.elViagemFill) this.elViagemFill.style.width = `${prog * 100}%`
    const marcos = this.etapa.marcos
    let ativo = 0
    for (let i = 0; i < marcos.length; i++) if (player.s >= marcos[i].s) ativo = i
    for (let i = 0; i < this.dots.length; i++) {
      this.dots[i].classList.toggle('ativo', i === ativo)
      this.labels[i].classList.toggle('ativo', i === ativo)
    }

    // minimapa num ritmo mais calmo
    if (player.s - this._ultMapa > 4 || this._ultMapa < -900) {
      this._ultMapa = player.s
      this._desenhaMapa(player)
    }
  }
}
