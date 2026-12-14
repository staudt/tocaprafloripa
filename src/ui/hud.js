import { DS } from '../world/track.js'

/** HUD em DOM/CSS por cima do canvas — nada disso custa draw call. */

const N_SEG = 10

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
    this.mapa = document.getElementById('minimapa')
    this.ctx = this.mapa.getContext('2d')

    this.elEtapaNome.textContent = etapa.nome
    const num = document.getElementById('etapa-num')
    if (num) num.textContent = String(indice + 1)
    this._montaSegmentos()
    this._montaRota()
    this._preparaMapa()

    this._velMostrada = 0
    this._ultMapa = -999
  }

  mostra() { this.raiz.classList.remove('hidden') }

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

    // a bússola gira: o rumo do jogador aponta sempre pra cima
    const tr = this.track
    const fr = tr.getFrame(player.s, {})
    const ang = -fr.rumo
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
    this.elMarcha.textContent = player.marcha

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

    const prog = Math.min(1, player.s / this.track.comprimento)
    this.elRotaFill.style.width = `${prog * 100}%`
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
