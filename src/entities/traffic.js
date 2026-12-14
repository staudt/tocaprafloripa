import * as THREE from 'three'
import { animaRodas } from './car/carFactory.js'
import { anguloDoRumo } from '../world/track.js'
import { zonaEm } from '../world/trackBuilder.js'

/**
 * Trânsito de boa. Carros populares mais lentos que você, pra ultrapassar.
 * Não tem posição, não tem volta, não tem cronômetro: encostar num deles só
 * empurra os dois pro lado, faz barulho e sacode a câmera.
 */

const ADIANTE = 460      // m à frente onde nascem
const ATRAS = 70         // m atrás onde morrem
const MAX = 11

export class Transito {
  constructor(scene, track, populares, { etapa = null, densidade = 1 } = {}) {
    this.scene = scene
    this.track = track
    this.populares = populares
    this.etapa = etapa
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

  /** o que a zona manda: densidade, teto de carros e velocidade do trânsito */
  _regime(s) {
    const z = this.etapa ? zonaEm(this.etapa, s) : null
    return {
      densidade: (z?.transito ?? 1) * this.densidade,
      max: z?.transitoMax ?? MAX,
      ritmo: z?.transitoRitmo ?? 1,     // multiplica a velocidade dos carros
      faixas: z?.faixas ?? 3,
    }
  }

  _faixasLivres(s, n) {
    const hw = this.track.meiaLargura(s)
    const faixas = []
    n = n ?? this._regime(s).faixas
    for (let i = 0; i < n; i++) faixas.push(-hw + (hw * 2) * ((i + 0.5) / n))
    return faixas
  }

  _nasce(s) {
    const reg = this._regime(s)
    if (this.ativos.length >= reg.max) return
    if (reg.densidade <= 0.01) return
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
    const ritmo = reg.ritmo
    this.ativos.push({
      def, obj, s, x, sAnt: s, xAnt: x, angAnt: 0,
      v: (v0 + Math.random() * (v1 - v0)) * ritmo,
      alvoX: x,
      deriva: 2 + Math.random() * 6,
      t: Math.random() * 10,
      ang: 0,
    })
  }

  /** Já tem carro perto demais desse metro? Então não nasce outro aqui. */
  _ocupado(s) {
    for (const c of this.ativos) if (Math.abs(c.s - s) < c.def.comp + 7) return true
    return false
  }

  update(dt, player, som) {
    const tr = this.track

    // ---- nascimento espaçado por distância percorrida ----
    while (this.proxS < player.s + ADIANTE) {
      if (!this._ocupado(this.proxS)) this._nasce(this.proxS)
      const d = Math.max(0.12, this._regime(this.proxS).densidade)
      this.proxS += (34 + Math.random() * 120) / d
    }

    const fr = this._fr
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const c = this.ativos[i]
      c.sAnt = c.s; c.xAnt = c.x; c.angAnt = c.ang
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
      // Caixa justa (as folgas descontam uns centímetros) e resposta pelo
      // menor atravessamento: se o carro está mais encaixado de lado, é
      // raspão e empurra pros lados; se está encaixado no comprimento, é
      // traseira e custa velocidade. Antes só empurrava de lado, então dava
      // pra atravessar o carro da frente inteiro sem sentir nada.
      const ds = c.s - player.s
      const folgaZ = (c.def.comp + 3.7) * 0.5 - 0.30
      const folgaX = (c.def.larg + 1.58) * 0.5 - 0.16
      const entrouZ = folgaZ - Math.abs(ds)
      const entrouX = folgaX - Math.abs(c.x - player.x)
      if (entrouZ > 0 && entrouX > 0) {
        if (entrouX < entrouZ * 0.55) {
          const lado = Math.sign(player.x - c.x) || 1
          player.x += lado * entrouX * Math.min(1, dt * 13)
          c.x -= lado * entrouX * Math.min(1, dt * 9)
          c.alvoX = c.x
          player.v -= (1 - entrouX / folgaX) * 7 * dt
        } else if (ds > 0) {
          // bateu na traseira de alguém: cai pra velocidade dele e empurra
          player.v += (c.v * 0.84 - player.v) * Math.min(1, dt * 8)
          c.v += Math.max(0, player.v - c.v) * Math.min(1, dt * 2.4)
          c.s += entrouZ * Math.min(1, dt * 7)
        } else {
          player.v += 3 * dt   // levou de trás, ganha um empurrão
        }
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

      tr.getFrame(c.s, fr)
      c.desvio = Math.atan2(dx * 0.25, Math.max(6, c.v))
      c.ang += (anguloDoRumo(fr.rumo) - c.desvio - c.ang) * Math.min(1, dt * 9)
    }

    this._separa(dt)
  }

  /**
   * Carro não entra dentro de carro. São poucas dezenas de ativos, então o
   * par-a-par cru sai de graça. Quem está atrás alivia o pé e os dois abrem
   * de lado, sem nunca sair da pista.
   */
  _separa(dt) {
    const a4 = this.ativos
    for (let i = 0; i < a4.length; i++) {
      const a = a4[i]
      for (let j = i + 1; j < a4.length; j++) {
        const b = a4[j]
        const ds = b.s - a.s
        const fz = (a.def.comp + b.def.comp) * 0.5 + 1.4
        if (ds > fz || ds < -fz) continue
        const dx = b.x - a.x
        const fx = (a.def.larg + b.def.larg) * 0.5 + 0.40
        if (dx > fx || dx < -fx) continue

        const atras = ds > 0 ? a : b
        const frente = ds > 0 ? b : a
        atras.v += (frente.v * 0.95 - atras.v) * Math.min(1, dt * 3.2)

        // desencaixa de verdade, metade pra cada um: só igualar velocidade
        // deixava os dois encavalados pra sempre depois de nascerem juntos
        const entrouZ = fz - Math.abs(ds)
        const meio = entrouZ * 0.22
        frente.s += meio
        atras.s -= meio

        const lado = Math.sign(dx) || (j % 2 ? 1 : -1)
        const abre = (1 - Math.abs(dx) / fx) * 3.4 * dt
        b.x += lado * abre
        a.x -= lado * abre
        a.alvoX = a.x; b.alvoX = b.x
      }
    }
    // ninguém é empurrado pra fora do asfalto
    for (const c of a4) {
      const lim = this.track.meiaLargura(c.s) - c.def.larg * 0.5 - 0.3
      if (c.x > lim) { c.x = lim; c.alvoX = lim }
      else if (c.x < -lim) { c.x = -lim; c.alvoX = -lim }
    }
  }

  /** Coloca os carros no mundo, interpolando entre dois passos da simulação. */
  desenha(alfa) {
    const tr = this.track
    const fr = this._fr
    for (const c of this.ativos) {
      const s = c.sAnt + (c.s - c.sAnt) * alfa
      const x = c.xAnt + (c.x - c.xAnt) * alfa
      let ang = c.ang
      // interpola o ângulo pelo caminho curto
      let d = c.ang - c.angAnt
      while (d > Math.PI) d -= Math.PI * 2
      while (d < -Math.PI) d += Math.PI * 2
      ang = c.angAnt + d * alfa

      tr.getFrame(s, fr)
      c.obj.position.set(fr.x + fr.rightX * x, fr.y, fr.z + fr.rightZ * x)
      c.obj.rotation.set(-Math.atan(fr.subida), ang, 0)
      animaRodas(c.obj, (s / 0.3) % (Math.PI * 2), (c.desvio ?? 0) * 0.7)
    }
  }

  get quantidade() { return this.ativos.length }
}
