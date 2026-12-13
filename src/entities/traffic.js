import * as THREE from 'three'
import { animaRodas } from './car/carFactory.js'
import { anguloDoRumo } from '../world/track.js'

/**
 * Trânsito de boa. Carros populares mais lentos que você, pra ultrapassar.
 * Não tem posição, não tem volta, não tem cronômetro: encostar num deles só
 * empurra os dois pro lado, faz barulho e sacode a câmera.
 */

const ADIANTE = 460      // m à frente onde nascem
const ATRAS = 70         // m atrás onde morrem
const MAX = 11

export class Transito {
  constructor(scene, track, populares, { densidade = 1 } = {}) {
    this.scene = scene
    this.track = track
    this.populares = populares
    this.densidade = densidade
    this.ativos = []
    this.pool = new Map()     // id -> [Object3D livres]
    this.proxS = 0
    this._fr = {}
    this._rand = Math.random
  }

  _pega(def) {
    let livres = this.pool.get(def.id)
    if (!livres) { livres = []; this.pool.set(def.id, livres) }
    let obj = livres.pop()
    if (!obj) {
      const cor = def.cores[(Math.random() * def.cores.length) | 0]
      obj = def.cria({ cor })
    }
    obj.visible = true
    obj.rotation.order = 'YXZ'
    this.scene.add(obj)
    return obj
  }

  _solta(c) {
    this.scene.remove(c.obj)
    c.obj.visible = false
    this.pool.get(c.def.id).push(c.obj)
  }

  /** limpa tudo e recomeça a partir de s */
  reinicia(s) {
    for (const c of this.ativos) this._solta(c)
    this.ativos.length = 0
    this.proxS = s + 90
    // já popula a estrada à frente, pra não começar vazio
    for (let i = 0; i < 6; i++) this._nasce(s + 120 + i * 65)
  }

  _faixasLivres(s) {
    const hw = this.track.meiaLargura(s)
    const faixas = []
    const n = 3
    for (let i = 0; i < n; i++) faixas.push(-hw + (hw * 2) * ((i + 0.5) / n))
    return faixas
  }

  _nasce(s) {
    if (this.ativos.length >= MAX) return
    const defs = this.populares
    const def = defs[(Math.random() * defs.length) | 0]
    const faixas = this._faixasLivres(s)
    // evita nascer colado em outro
    const cand = faixas.filter((x) =>
      !this.ativos.some((c) => Math.abs(c.s - s) < 26 && Math.abs(c.x - x) < 3.2))
    if (!cand.length) return
    const x = cand[(Math.random() * cand.length) | 0]
    const [v0, v1] = def.vel
    const obj = this._pega(def)
    this.ativos.push({
      def, obj, s, x,
      v: v0 + Math.random() * (v1 - v0),
      alvoX: x,
      deriva: 2 + Math.random() * 6,
      t: Math.random() * 10,
      ang: 0,
    })
  }

  update(dt, player, som) {
    const tr = this.track

    // ---- nascimento espaçado por distância percorrida ----
    while (this.proxS < player.s + ADIANTE) {
      this._nasce(this.proxS)
      this.proxS += (55 + Math.random() * 130) / Math.max(0.35, this.densidade)
    }

    const fr = this._fr
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const c = this.ativos[i]
      c.t += dt
      c.s += c.v * dt

      // deriva preguiçosa de faixa
      if (c.t > c.deriva) {
        c.t = 0
        c.deriva = 5 + Math.random() * 11
        const faixas = this._faixasLivres(c.s)
        if (Math.random() < 0.45) c.alvoX = faixas[(Math.random() * faixas.length) | 0]
      }
      const dx = (c.alvoX - c.x)
      c.x += Math.max(-1.6, Math.min(1.6, dx * 1.1)) * dt

      // ---- encostão com o jogador ----
      const ds = c.s - player.s
      const folgaZ = (c.def.comp + 3.7) * 0.5
      const folgaX = (c.def.larg + 1.58) * 0.5
      if (Math.abs(ds) < folgaZ && Math.abs(c.x - player.x) < folgaX) {
        const lado = Math.sign(player.x - c.x) || 1
        const forca = 1 - Math.abs(c.x - player.x) / folgaX
        player.x += lado * forca * 7 * dt
        c.x -= lado * forca * 5 * dt
        c.alvoX = c.x
        player.v = Math.max(c.v * 0.92, player.v - forca * 16 * dt)
        player.bateu = Math.min(1, player.bateu + dt * 5)
        if (!c.tocou) { som?.toque(); c.tocou = true }
      } else {
        c.tocou = false
      }

      // ---- morre atrás ou muito à frente ----
      if (ds < -ATRAS || ds > ADIANTE + 220) {
        this._solta(c)
        this.ativos.splice(i, 1)
        continue
      }

      // ---- coloca no mundo ----
      tr.getFrame(c.s, fr)
      c.obj.position.set(
        fr.x + fr.rightX * c.x,
        fr.y,
        fr.z + fr.rightZ * c.x,
      )
      const desvio = Math.atan2(dx * 0.25, Math.max(6, c.v))
      c.ang += (anguloDoRumo(fr.rumo) - desvio - c.ang) * Math.min(1, dt * 9)
      c.obj.rotation.set(0, c.ang, 0)
      // acompanha a ladeira
      c.obj.rotation.x = -Math.atan(fr.subida)
      animaRodas(c.obj, (c.s / 0.3) % (Math.PI * 2), desvio * 0.7)
    }
  }

  get quantidade() { return this.ativos.length }
}
