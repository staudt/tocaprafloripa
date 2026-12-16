import * as THREE from 'three'
import { animaRodas, criaPintavel, repinta, detalhe } from './car/carFactory.js'
import { anguloDoRumo } from '../world/track.js'
import { zonaEm, contramaoEm } from '../world/trackBuilder.js'
import { TUNING } from './player.js'
import { impacto, pontoDeContato, forcasDeslize, MASSA, inerciaDe } from './impacto.js'

/**
 * Trânsito. Carros populares mais lentos que você, pra ultrapassar. Não tem
 * posição, não tem volta, não tem cronômetro — mas cada motorista tem um
 * jeito:
 *
 *   calmo     segue a vida; às vezes (educado) abre passagem
 *   medroso   abre passagem sempre, e grita se o Uno passa raspando
 *   corredor  vê o Uno encostar e topa um racha: emparelha, provoca, tenta
 *             passar. Sentando o pé sempre dá pra deixar ele pra trás.
 *   apressado de vez em quando um vem lá de trás costurando o trânsito: troca
 *             de faixa em cima dos outros, buzina pra abrir caminho, passa o
 *             Uno e some. Não bate em ninguém de propósito, só tem pressa.
 *   brabo     ninguém nasce brabo: fica, quando o Uno bate nele ou fecha ele.
 *             Aí persegue, buzina, xinga pela janela e joga o carro em cima,
 *             até cansar ou ficar muito pra trás.
 *
 * Encostar de lado empurra os dois. Pancada forte é física (impacto.js): um
 * impulso no ponto onde as latarias se tocam, com a massa de cada um — pegou
 * no meio, freia; pegou na quina, os dois saem girando e escorregando, cada
 * um pro lado que tem que ir. Forte o bastante, o Uno perde o controle.
 * O que acontece vira `player.evento(...)`, que as falas da família escutam,
 * e o que os outros gritam vai pro `this.falas` (FalasDeFora).
 *
 * Cada zona da etapa diz como é o trânsito ali:
 *   transito      densidade (0 = estrada vazia, 3 = cheia, 10 = trancada)
 *   transitoMax   teto de carros ao mesmo tempo
 *   transitoRitmo multiplica a velocidade (0.3 = arrastado, 1.3 = freeway fluindo)
 *   onda          0..1, pare-e-siga: a fila anda e para em ondas que correm pra trás
 *   frota         pesos por tipo, { caminhao: 3, fusca: 1 } — o resto não aparece
 *   contramao     pista do outro sentido (ver trackBuilder), com densidade/ritmo/onda/frota/max próprios
 *
 * Quem está preso atrás de alguém mais lento procura a faixa do lado e passa
 * (menos na fila do pare-e-siga, onde ninguém ganha nada trocando).
 */

const ADIANTE = 460      // m à frente onde nascem
const ATRAS = 70         // m atrás onde morrem
const ATRAS_PERSEGUE = 170 // quem está atrás da gente aguenta mais

// ---- caixa do Uno pra batida (a carroceria medida, sem os espelhos) ----
const UNO_MEIA_LARG = 0.79
const UNO_MEIO_COMP = 1.9
// carro é arredondado nas quinas: um tiquinho de folga pra não bater no ar
const FOLGA_Z = 0.08
const FOLGA_X = 0.04

// de quanto em quanto tempo (s) aparece um apressado, quando a estrada deixa
const APRESSADO_CADA = [45, 110]
const APRESSADO_TIPOS = ['opala', 'opala', 'chevette', 'chevette', 'brasilia', 'fusca', 'kombi']

// quanto de cada jeito nasce; o brabo não nasce, vira
const JEITOS = [['calmo', 0.58], ['medroso', 0.22], ['corredor', 0.2]]
// Cores de estrada dos anos 80/90, que servem pra qualquer modelo. Cada carro
// que entra na pista sorteia: metade das vezes da paleta do próprio modelo,
// metade daqui, e um tiquinho mais claro ou mais escuro.
const CORES_ESTRADA = [
  0xe8e4da, 0xc9ccd0, 0x9aa0a6, 0x2a2a30, 0xb8322a, 0x8e1f2a, 0x2c56a8, 0x6fa3d8,
  0x1f6e8c, 0x3c8f5a, 0x1f4a32, 0xa8c64a, 0xe3b51f, 0xd9822b, 0xc8b48a, 0x7a4e2e,
  0x5e3a6e, 0x2fb3a5, 0xd8c84a, 0xe7a0a0,
]
const _hsl = {}
const _fd = {}
const _corTmp = new THREE.Color()

// tom da buzina de cada um: caminhão é grave, fusca é fino
const TOM = { caminhao: 0.62, kombi: 0.86, opala: 0.8, fusca: 1.18, brasilia: 1.05, chevette: 0.98 }
const MAX = 11

// ---- fila: cada carro segue o da frente na mesma faixa ----
const GAP_PARADO = 4.5   // m de para-choque a para-choque, parado
const GAP_TEMPO = 0.85   // s: quanto mais rápido, mais distância
const RETOMA = 1.4       // 1/s, quão rápido volta pra velocidade que quer
const FREIA = 4.0        // 1/s, quão rápido cede quando tem alguém na frente
const MESMA_FAIXA = 0.75 // fração da largura somada que conta como "mesma faixa"

// ---- pare-e-siga ----
const ONDA_COMP = 160    // m entre dois "anda" da fila
const ONDA_PERIODO = 24  // s — a onda corre pra trás a ~7 m/s, como engarrafamento de verdade
const ONDA_FUNDO = 0.08  // no vale da onda o carro cai pra 8 % do ritmo

// ---- detalhe por distância (m de pista até o Uno) ----
const LONGE_RODAS = 70   // daqui pra lá as rodas não giram (viram uma malha só) e a placa some
const LONGE_SOMBRA = 130 // e daqui, a sombra

// ---- quem vem no outro sentido ----
const CONTRA_MAX = 12     // teto de quem vem, se a contramão da zona não disser outro (`max`)
const CONTRA_ADIANTE = 620

export class Transito {
  constructor(scene, track, populares, { etapa = null, densidade = 1 } = {}) {
    this.scene = scene
    this.track = track
    this.populares = populares
    this.porId = new Map(populares.map((d) => [d.id, d]))
    this.etapa = etapa
    this.densidade = densidade
    this.ativos = []
    this.contra = []          // pista contrária: só paisagem, ninguém bate
    this.pool = new Map()     // id -> [Object3D livres]
    this.proxS = 0
    this.proxContra = 0       // metros de "aproximação" até o próximo que vem
    this.t = 0
    this.proxApressado = APRESSADO_CADA[0] * (0.5 + Math.random() * 0.6)
    this._fr = {}
  }

  _pega(def) {
    let livres = this.pool.get(def.id)
    if (!livres) { livres = []; this.pool.set(def.id, livres) }
    let obj = livres.pop()
    if (!obj) obj = criaPintavel(def.cria)
    repinta(obj, this._sorteiaCor(def))
    obj.visible = true
    obj.rotation.order = 'YXZ'
    this.scene.add(obj)
    return obj
  }

  _sorteiaCor(def) {
    const daCasa = Math.random() < 0.5 || def.id === 'caminhao'
    const lista = daCasa ? def.cores.map((c) => c.cor) : CORES_ESTRADA
    _corTmp.set(lista[(Math.random() * lista.length) | 0])
    _corTmp.getHSL(_hsl)
    _corTmp.setHSL(_hsl.h, _hsl.s * (0.85 + Math.random() * 0.25),
      Math.max(0.04, Math.min(0.95, _hsl.l * (0.88 + Math.random() * 0.24))))
    return _corTmp.getHex()
  }

  _solta(c) {
    c.vivo = false
    this.scene.remove(c.obj)
    c.obj.visible = false
    this.pool.get(c.def.id).push(c.obj)
  }

  /** limpa tudo e recomeça a partir de s */
  reinicia(s) {
    for (const c of this.ativos) this._solta(c)
    for (const c of this.contra) this._solta(c)
    this.ativos.length = 0
    this.contra.length = 0
    this.proxS = s + 90
    this.proxContra = 0
    // já popula a estrada à frente, pra não começar vazio
    for (let i = 0; i < 6; i++) this._nasce(s + 120 + i * 65)
    for (let i = 0; i < 8; i++) this._nasceContra(s - 40 + i * 80)
  }

  /** o que a zona manda: densidade, teto de carros e velocidade do trânsito */
  _regime(s) {
    const z = this.etapa ? zonaEm(this.etapa, s) : null
    return {
      densidade: (z?.transito ?? 1) * this.densidade,
      max: z?.transitoMax ?? MAX,
      ritmo: z?.transitoRitmo ?? 1,     // multiplica a velocidade dos carros
      faixas: z?.faixas ?? 3,
      onda: z?.onda ?? 0,
      frota: z?.frota ?? null,
    }
  }

  /** sorteia um tipo de carro pelos pesos da frota (sem frota: todos iguais) */
  _sorteiaTipo(frota) {
    if (!frota) return this.populares[(Math.random() * this.populares.length) | 0]
    let total = 0
    for (const id in frota) if (this.porId.has(id)) total += frota[id]
    if (total <= 0) return this.populares[(Math.random() * this.populares.length) | 0]
    let r = Math.random() * total
    for (const id in frota) {
      if (!this.porId.has(id)) continue
      r -= frota[id]
      if (r <= 0) return this.porId.get(id)
    }
    return this.populares[0]
  }

  /** fator 0..1 do pare-e-siga naquele ponto e hora */
  _onda(s, forca) {
    if (!forca) return 1
    const fase = (s / ONDA_COMP + this.t / ONDA_PERIODO) * Math.PI * 2
    const anda = 0.5 + 0.5 * Math.sin(fase)          // 1 = andando, 0 = parado
    const fator = ONDA_FUNDO + (1 - ONDA_FUNDO) * anda
    return 1 - forca * (1 - fator)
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
    const def = this._sorteiaTipo(reg.frota)
    const faixas = this._faixasLivres(s)
    // evita nascer colado em outro
    const cand = faixas.filter((x) =>
      !this.ativos.some((c) => Math.abs(c.s - s) < 26 && Math.abs(c.x - x) < 3.2))
    if (!cand.length) return
    const x = cand[(Math.random() * cand.length) | 0]
    const [v0, v1] = def.vel
    const obj = this._pega(def)
    const vNat = v0 + Math.random() * (v1 - v0)
    // caminhão quase nunca aposta corrida
    let r = Math.random() * (def.id === 'caminhao' ? 0.84 : 1), jeito = 'calmo'
    for (const [j, p] of JEITOS) { if (r < p) { jeito = j; break } r -= p }
    this.ativos.push({
      def, obj, s, x, sAnt: s, xAnt: x, angAnt: 0,
      vNat, v: vNat * reg.ritmo * this._onda(s, reg.onda),
      alvoX: x,
      deriva: 2 + Math.random() * 6,
      t: Math.random() * 10,
      ang: 0, giro: 0, giroAnt: 0,
      jeito,
      educado: jeito === 'calmo' && Math.random() < 0.35,
      estado: 'normal', tEstado: 0,
      // o teto de quem corre: em volta do topo do Uno sem sentar o pé
      vCap: TUNING.vMax * (0.95 + Math.random() * 0.09) * (def.id === 'caminhao' ? 0.8 : 1),
      falaEm: 0, buzinaEm: 0,
      tomBuzina: (TOM[def.id] ?? 1) * (0.94 + Math.random() * 0.12),
      vivo: true,
    })
  }

  _nasceContra(s) {
    const cm = contramaoEm(this.track, s)
    if (this.contra.length >= (cm?.max ?? CONTRA_MAX)) return
    if (!cm || (cm.densidade ?? 1) <= 0.01) return
    const n = cm.faixas ?? 2
    const faixas = []
    for (let i = 0; i < n; i++) faixas.push(-(cm.dentro + cm.meia * 2 * ((i + 0.5) / n)))
    const cand = faixas.filter((x) =>
      !this.contra.some((c) => Math.abs(c.s - s) < 22 && Math.abs(c.x - x) < 2.5))
    if (!cand.length) return
    const x = cand[(Math.random() * cand.length) | 0]
    const def = this._sorteiaTipo(cm.frota ?? this._regime(s).frota)
    const [v0, v1] = def.vel
    const vNat = v0 + Math.random() * (v1 - v0)
    this.contra.push({
      def, obj: this._pega(def), s, x, sAnt: s, xAnt: x, angAnt: 0, ang: 0,
      vNat, v: vNat * (cm.ritmo ?? 1), desvio: 0,
    })
  }

  /**
   * Velocidade que o carro quer agora: a natural, vezes o ritmo da zona e a
   * onda do pare-e-siga, limitada por quem está na frente na mesma faixa.
   * `sentido` = 1 pra quem vai com a gente, -1 pra quem vem.
   */
  _alvo(c, lista, sentido, ritmo, onda, player, quer = null) {
    let alvo = quer ?? c.vNat * ritmo * this._onda(c.s, onda)
    let gap = Infinity, vLider = 0
    for (const o of lista) {
      if (o === c) continue
      const ds = (o.s - c.s) * sentido
      if (ds <= 0 || ds > 90) continue
      if (Math.abs(o.x - c.x) > (o.def.larg + c.def.larg) * MESMA_FAIXA) continue
      const g = ds - (o.def.comp + c.def.comp) * 0.5
      if (g < gap) { gap = g; vLider = o.v }
    }
    // o Uno também é alguém na fila: ninguém entra na traseira do jogador parado
    if (player && sentido > 0) {
      const ds = player.s - c.s
      if (ds > 0 && ds < 90 && Math.abs(player.x - c.x) < (1.58 + c.def.larg) * MESMA_FAIXA) {
        const g = ds - (3.7 + c.def.comp) * 0.5
        if (g < gap) { gap = g; vLider = Math.max(0, player.vs) }
      }
    }
    if (gap < Infinity) {
      const quer = GAP_PARADO + c.v * GAP_TEMPO
      if (gap < quer) alvo = Math.min(alvo, Math.max(0, vLider + (gap - quer) * 0.9))
    }
    return alvo
  }

  update(dt, player, som) {
    const tr = this.track
    this.t += dt
    this._dt = dt
    this.som = som
    this._sJogador = player.s

    this._talvezApressado(dt, player)

    // ---- nascimento espaçado por distância percorrida ----
    // (quem decide se cabe é o _nasce, faixa por faixa: numa freeway de cinco
    // faixas, um carro na da esquerda não impede outro de nascer na da direita)
    while (this.proxS < player.s + ADIANTE) {
      this._nasce(this.proxS)
      const d = Math.max(0.12, this._regime(this.proxS).densidade)
      this.proxS += (34 + Math.random() * 120) / d
    }

    const fr = this._fr
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const c = this.ativos[i]
      c.sAnt = c.s; c.xAnt = c.x; c.angAnt = c.ang; c.giroAnt = c.giro
      c.t += dt
      c.tEstado += dt
      c.falaEm -= dt
      c.buzinaEm -= dt

      const reg = this._regime(c.s)
      const ds = c.s - player.s
      const dx = c.x - player.x

      let ddx = 0
      if (c.batida) {
        // levou pancada: ninguém manda nele, é o pneu escorregando
        this._desliza(c, dt, player)
      } else {
        // ---- o que esse motorista quer da vida agora ----
        let alvo, lat = 1.6
        if (c.estado === 'racha') {
          alvo = this._racha(c, player, ds, dx, reg)
          lat = 4.2
        } else if (c.estado === 'brabo') {
          alvo = this._brabo(c, player, ds, dx, reg, dt)
          lat = 4.6
        } else if (c.estado === 'apressado') {
          alvo = this._apressado(c, player, ds, dt)
          lat = 4.4
        } else {
          alvo = this._alvo(c, this.ativos, 1, reg.ritmo, reg.onda, player)
          if (c.estado === 'foi') alvo = Math.max(alvo, c.vCap * 0.97)
          this._tranquilo(c, player, ds, dx)
        }
        if (c.endireita) {
          // passou o susto: o motorista endireita o carro antes de seguir
          // (virado de lado ou de ré, quase parado)
          const passo = (0.9 + Math.max(0, c.v) * 0.04) * dt
          c.endireita -= Math.sign(c.endireita) * Math.min(Math.abs(c.endireita), passo)
          c.giro = -c.endireita
          if (Math.abs(c.endireita) > 0.45) alvo = Math.min(alvo, 3)
        }
        const taxa = alvo < c.v ? FREIA : (c.estado === 'normal' ? RETOMA : 2.2)
        c.v += (alvo - c.v) * Math.min(1, dt * taxa)
        if (c.v < 0) c.v = 0
        c.s += c.v * dt

        // deriva preguiçosa de faixa (na fila parada ninguém troca), só pra faixa livre
        if (c.estado === 'normal' && !c.abrindo && c.t > c.deriva) {
          c.t = 0
          c.deriva = 5 + Math.random() * 11
          const faixas = this._faixasLivres(c.s)
          const fx = faixas[(Math.random() * faixas.length) | 0]
          if (c.v > 4 && Math.random() < 0.45 && !this._faixaOcupada(c, fx)) c.alvoX = fx
        }
        // preso atrás de alguém mais lento: olha a faixa do lado e passa
        if (c.estado === 'normal' && !c.abrindo && reg.onda < 0.5 && c.v > 4) {
          c.olhaLado = (c.olhaLado ?? Math.random()) - dt
          if (c.olhaLado <= 0) {
            c.olhaLado = 0.7 + Math.random() * 0.8
            const quer = c.vNat * reg.ritmo
            if (alvo < quer * 0.85 && Math.abs(c.alvoX - c.x) < 0.5) {
              const hw = this.track.meiaLargura(c.s), passo = (hw * 2) / reg.faixas
              const lados = Math.random() < 0.6 ? [-1, 1] : [1, -1]   // mais pela esquerda, como manda o figurino
              for (const l of lados) {
                const fx = c.x + l * passo
                if (Math.abs(fx) > hw - passo * 0.4) continue
                if (!this._faixaOcupada(c, fx)) { c.alvoX = fx; break }
              }
            }
          }
        }
        // a zona mudou o número de faixas? quem ficou entre duas vai pra mais perto
        c.confere = (c.confere ?? Math.random()) - dt
        if (c.confere <= 0) {
          c.confere = 0.8
          if ((c.estado === 'normal' || c.estado === 'foi') && !c.abrindo) {
            const fx = this._faixaMaisPerto(c.s, c.alvoX)
            if (Math.abs(fx - c.alvoX) > 0.6) c.alvoX = fx
          }
        }
        ddx = c.alvoX - c.x
        c.x += Math.max(-lat, Math.min(lat, ddx * (lat > 2 ? 2.2 : 1.1))) * dt
      }

      this._choque(c, player, ds, dt)
      this._fechada(c, player, ds, dt)

      // ---- morre atrás ou muito à frente ----
      // quem está correndo atrás da gente aguenta ficar bem mais pra trás
      const atras = c.estado === 'normal' || c.estado === 'foi' ? ATRAS : ATRAS_PERSEGUE
      if (ds < -atras || ds > ADIANTE + 220) {
        this._solta(c)
        this.ativos.splice(i, 1)
        continue
      }

      tr.getFrame(c.s, fr)
      c.desvio = Math.atan2(ddx * 0.25, Math.max(6, c.v))
      c.ang += (anguloDoRumo(fr.rumo) - c.desvio - c.ang) * Math.min(1, dt * 9)
    }

    this._separa(dt)
    this._atualizaContra(dt, player)
  }

  // ------------------------------------------------------------ jeitos

  /** quem não quer nada com ninguém: às vezes abre passagem, às vezes se assusta */
  _tranquilo(c, player, ds, dx) {
    const fecha = player.vs - c.v
    // o Uno chegando rápido atrás na mesma faixa: o educado e o medroso abrem
    if (!c.abrindo && (c.jeito === 'medroso' || c.educado) && ds > 6 && ds < 55
      && fecha > 5 && Math.abs(dx) < 2.6 && c.v > 6) {
      const faixas = this._faixasLivres(c.s)
      let melhor = c.x, dist = -1
      for (const fx of faixas) {
        const d = Math.abs(fx - player.x)
        if (d > dist && !this._faixaOcupada(c, fx)) { dist = d; melhor = fx }
      }
      if (dist > 2.6) { c.alvoX = melhor; c.abrindo = true }
    }
    if (c.abrindo && ds < -10) c.abrindo = false

    // passou raspando a toda: o medroso grita
    if (c.jeito === 'medroso' && !c.assustou && Math.abs(ds) < 3.5 && Math.abs(dx) < 2.9
      && fecha > 12) {
      c.assustou = true
      if (Math.random() < 0.45) this._fala(c, 'assustado')
    }

    // o corredor vê o Uno encostar e topa a parada
    if (c.jeito === 'corredor' && !c.correu && !this._conta('racha')
      && player.vs > 20 && ds > -5 && ds < 16 && Math.abs(dx) < 7 && c.v > 10) {
      c.correu = true
      if (Math.random() < 0.85) this._comecaRacha(c, player)
    }
  }

  _comecaRacha(c, player) {
    c.estado = 'racha'
    c.tEstado = 0
    c.alvoX = c.x
    this._fala(c, 'desafio', true)
    this._buzina(c, player, 2)
    player.evento('corredor', { carro: c })
  }

  /** emparelha e tenta passar; desiste se ficar pra trás, some se ganhar */
  _racha(c, player, ds, dx, reg) {
    let quer
    if (ds < -3) quer = player.vs + Math.min(10, -ds * 0.4)
    else if (ds < 10) quer = player.vs + 1.4
    else quer = c.vCap
    quer = Math.min(quer, c.vCap)

    // a faixa do lado do Uno, do lado em que já está
    if (Math.abs(ds) < 30) {
      const lado = Math.sign(dx) || (c.x > 0 ? 1 : -1)
      c.alvoX = this._limitaX(c, player.x + lado * 3.3)
      if (Math.abs(c.alvoX - player.x) < 2.4) c.alvoX = this._limitaX(c, player.x - lado * 3.3)
    }
    quer = this._desviaDaFila(c, quer)

    if (Math.abs(ds) < 12 && c.falaEm <= 0 && Math.random() < 0.02) this._fala(c, 'lado')

    if (ds < -70) {
      this._fala(c, 'corredorPerdeu', true)
      player.evento('ganhouRacha', { carro: c })
      c.estado = 'normal'
      c.vNat = Math.min(c.vNat, 26)
    } else if (ds > 120) {
      this._fala(c, 'corredorGanhou', true)
      player.evento('perdeuRacha', { carro: c })
      c.estado = 'foi'
    } else if (c.tEstado > 40) {
      c.estado = 'normal'
    }
    return quer
  }

  /** Alguém que ficou furioso com o Uno: persegue, buzina, xinga e dá pancada. */
  _provoca(c, motivo, player) {
    if (c.batida) { c.provocado = motivo; return }
    c.provocado = null
    if (c.estado === 'brabo') { c.tEstado = Math.min(c.tEstado, 4); return }
    if (c.estado === 'racha') c.estado = 'normal'
    const chance = { calmo: 0.6, medroso: 0.12, corredor: 0.95 }[c.jeito] ?? 0.5
    if (this._conta('brabo') >= 2 || Math.random() > chance) {
      this._fala(c, c.jeito === 'medroso' ? 'assustado' : motivo === 'batida' ? 'batido' : 'xinga')
      this._buzina(c, player, 1)
      if (motivo !== 'batida') player.evento('buzinaram', { carro: c })
      return
    }
    c.estado = 'brabo'
    c.tEstado = 0
    c.avisou = false
    c.ataque = 0
    c.proxAtaque = 1.5 + Math.random() * 1.5
    c.vCap = Math.max(c.vCap, TUNING.vMax * (1.0 + Math.random() * 0.06))
    if (c.def.id === 'caminhao') c.vCap = Math.min(c.vCap, TUNING.vMax * 0.86)
    this._fala(c, motivo === 'batida' ? 'batido' : 'xinga', true)
    this._buzina(c, player, 3)
  }

  _brabo(c, player, ds, dx, reg, dt) {
    let quer
    if (ds < -4) quer = player.vs + Math.min(12, -ds * 0.5)
    else if (ds < 7) quer = player.vs + (ds < 0 ? 1.2 : -0.6)
    else quer = Math.max(0, player.vs - 2)
    quer = Math.min(quer, c.vCap)

    if (Math.abs(ds) < 14) {
      if (!c.avisou) { c.avisou = true; player.evento('brabo', { carro: c }) }
      const lado = Math.sign(dx) || (c.x > 0 ? 1 : -1)
      // emparelha do lado e, de tempos em tempos, joga o carro em cima
      c.proxAtaque -= dt
      if (c.ataque > 0) {
        c.ataque -= dt
        c.alvoX = this._limitaX(c, player.x + lado * ((c.def.larg + 1.58) * 0.5 - 0.6))
      } else {
        c.alvoX = this._limitaX(c, player.x + lado * ((c.def.larg + 1.58) * 0.5 + 1.1))
        if (c.proxAtaque <= 0 && Math.abs(ds) < 4) {
          c.ataque = 0.75
          c.proxAtaque = 2.2 + Math.random() * 2.2
        }
      }
    } else {
      c.alvoX = this._limitaX(c, player.x + (Math.sign(dx) || 1) * 1.6)
    }
    quer = this._desviaDaFila(c, quer)

    if (Math.abs(ds) < 40) {
      if (c.buzinaEm <= 0) {
        this._buzina(c, player, 1 + ((Math.random() * 3) | 0))
        c.buzinaEm = 1.4 + Math.random() * 2
      }
      if (c.falaEm <= 0 && Math.random() < 0.03) this._fala(c, 'xinga')
    }

    if (c.tEstado > 24 || ds < -140 || ds > 220) {
      this._fala(c, 'desiste', true)
      player.evento('braboDesistiu', { carro: c })
      c.estado = 'normal'
      c.vNat = Math.min(c.vNat, 24)
      c.alvoX = this._limitaX(c, c.x)
    }
    return quer
  }

  _faixaMaisPerto(s, x) {
    let melhor = x, d = Infinity
    for (const fx of this._faixasLivres(s)) {
      if (Math.abs(fx - x) < d) { d = Math.abs(fx - x); melhor = fx }
    }
    return melhor
  }

  // ------------------------------------------------------------ apressado

  /** De vez em quando nasce um apressado atrás do Uno, numa faixa livre. */
  _talvezApressado(dt, player) {
    this.proxApressado -= dt
    if (this.proxApressado > 0) return
    this.proxApressado = 8          // se agora não der, tenta de novo daqui a pouco
    const s = player.s - 60
    const reg = this._regime(s)
    const z = this.etapa ? zonaEm(this.etapa, s) : null
    if (z?.terra || reg.faixas < 2 || reg.densidade < 0.45 || reg.onda > 0.6) return
    if (player.vs < 8 || this._conta('apressado') || this.ativos.length >= reg.max + 2) return
    // a faixa mais longe do Uno que esteja livre ali atrás
    const faixas = this._faixasLivres(s).sort((a, b) => Math.abs(b - player.x) - Math.abs(a - player.x))
    const ids = APRESSADO_TIPOS.filter((id) => this.porId.has(id))
    const def = this.porId.get(ids[(Math.random() * ids.length) | 0]) ?? this.populares[0]
    const fantasma = { def, s }
    const x = faixas.find((fx) => !this._faixaOcupada(fantasma, fx) && Math.abs(fx - player.x) > 2.4)
    if (x === undefined) return
    this._nasce(s)
    const c = this.ativos[this.ativos.length - 1]
    if (!c || c.s !== s) return
    if (c.def !== def) { this._solta(c); c.def = def; c.obj = this._pega(def); c.vivo = true }
    c.x = c.xAnt = c.alvoX = x
    c.estado = 'apressado'
    c.jeito = 'apressado'
    c.vCap = TUNING.vMax * (1.03 + Math.random() * 0.08)
    c.v = Math.max(player.vs + 6, 24)
    c.trocaEm = 0
    this.proxApressado = APRESSADO_CADA[0] + Math.random() * (APRESSADO_CADA[1] - APRESSADO_CADA[0])
  }

  /** costura: sempre no teto, troca pra faixa mais livre ao lado quando trava */
  _apressado(c, player, ds, dt) {
    const quer = c.vCap
    const lim = this._alvo(c, this.ativos, 1, 1, 0, player, quer)
    c.trocaEm -= dt
    if (lim < quer - 2 && c.trocaEm <= 0) {
      const fx = this._faixaMaisLivre(c, player)
      if (fx !== null) { c.alvoX = fx; c.trocaEm = 0.8 }
    }
    // travado atrás de alguém: buzina pra abrir
    if (lim < quer - 6 && c.buzinaEm <= 0) {
      this._buzina(c, player, 2)
      c.buzinaEm = 2.2 + Math.random() * 2.5
      // se quem trava é o Uno, ainda grita
      const naFaixaDoUno = Math.abs(c.x - player.x) < (c.def.larg + 1.58) * 0.5 + 0.3
      if (naFaixaDoUno && ds < 0 && ds > -30) {
        this._fala(c, 'apressado', true)
        player.evento('buzinaram', { carro: c })
      }
    }
    if (!c.avisou && Math.abs(ds) < 22) {
      c.avisou = true
      player.evento('apressado', { carro: c })
      this._fala(c, 'apressado')
    }
    return lim
  }

  /**
   * A faixa vizinha com mais estrada livre à frente, se for bem melhor que a
   * atual. Não entra onde tem alguém do lado (nem o Uno): costura, mas não bate.
   */
  _faixaMaisLivre(c, player) {
    const faixas = this._faixasLivres(c.s)
    const largFaixa = (this.track.meiaLargura(c.s) * 2) / faixas.length
    const livre = (fx) => {
      let frente = 140
      const obst = [...this.ativos.map((o) => o === c ? null : [o.s, o.x, o.def.comp, o.def.larg]),
        [player.s, player.x, 3.8, 1.58]]
      for (const o of obst) {
        if (!o) continue
        const [os, ox, comp, larg] = o
        if (Math.abs(ox - fx) > (larg + c.def.larg) * 0.5 + 0.35) continue
        const ds = os - c.s
        if (ds > -(comp + c.def.comp) * 0.5 - 3 && ds < (comp + c.def.comp) * 0.5 + 4) return -1
        if (ds > 0) frente = Math.min(frente, ds)
      }
      return frente
    }
    const atual = livre(this._faixaMaisPerto(c.s, c.x))
    let melhor = null, folga = Math.max(0, atual) + 12
    for (const fx of faixas) {
      if (Math.abs(fx - c.x) < 1 || Math.abs(fx - c.x) > largFaixa * 1.5) continue
      const l = livre(fx)
      if (l > folga) { folga = l; melhor = fx }
    }
    return melhor
  }

  /** atrás de alguém mais lento na mesma faixa, quem está com pressa troca */
  _desviaDaFila(c, quer) {
    const limitado = this._alvo(c, this.ativos, 1, 1, 0, null, quer)
    if (limitado < quer - 2 && !c.trocando) {
      const faixas = this._faixasLivres(c.s)
      let melhor = null, d = Infinity
      for (const fx of faixas) {
        if (Math.abs(fx - c.x) < 1.5 || this._faixaOcupada(c, fx)) continue
        const dd = Math.abs(fx - c.alvoX)
        if (dd < d) { d = dd; melhor = fx }
      }
      if (melhor !== null) { c.alvoX = melhor; c.trocando = 1.2 }
    }
    if (c.trocando) c.trocando = Math.max(0, c.trocando - this._dt)
    return limitado
  }

  _faixaOcupada(c, x) {
    for (const o of this.ativos) {
      if (o === c) continue
      const ds = o.s - c.s
      if (ds > -12 && ds < 40 && Math.abs(o.x - x) < (o.def.larg + c.def.larg) * 0.5 + 0.3) return true
    }
    return false
  }

  _limitaX(c, x) {
    const lim = this.track.meiaLargura(c.s) - c.def.larg * 0.5 - 0.3
    return Math.max(-lim, Math.min(lim, x))
  }

  _conta(estado) {
    let n = 0
    for (const c of this.ativos) if (c.estado === estado) n++
    return n
  }

  _fala(c, chave, forca = false) {
    if (!forca && c.falaEm > 0) return
    if (this.falas?.fala(c, chave)) c.falaEm = 3.5 + Math.random() * 3
  }

  _buzina(c, player, vezes = 1) {
    const d = Math.hypot(c.s - player.s, c.x - player.x)
    this.som?.buzina?.(c.def.id, d, vezes, c.tomBuzina)
  }

  // ------------------------------------------------------------ batidas

  /**
   * Encostão com o jogador, rígido: a invasão é desfeita inteira no mesmo
   * passo (antes só uma fração por passo, e com o volante empurrando o Uno
   * vivia meio metro dentro do outro). As duas caixas giram como são
   * desenhadas (`_invasao`): atravessado numa derrapada, o Uno bate com a
   * quina, não com uma caixa que envolve a quina.
   *
   * Chegou rápido (`pancada`), é física: ver `_pancada`. Devagar, a resposta
   * vai pela direção de menor atravessamento: de lado é raspão, que separa
   * os dois e devolve um coice; no comprimento, os dois trocam velocidade.
   */
  _choque(c, player, ds, dt) {
    if (Math.abs(ds) > c.def.comp * 0.5 + 4.5 || player.altura > 0.6) { c.tocou = false; return }
    const inv = this._invasao(c, player, ds)
    if (!inv) { c.tocou = false; return }
    const { prof, ns, nx } = inv

    const primeiro = !c.tocou
    c.tocou = true
    const lado = Math.sign(nx) || Math.sign(player.x - c.x) || 1
    // quem é mais pesado anda menos na separação
    const m = MASSA[c.def.id] ?? 1
    const pesoUno = m / (1 + m)
    player.bateu = Math.min(1, player.bateu + dt * 5)
    // desfaz a invasão pela direção de menor atravessamento, cada um um pouco
    const separa = (fUno) => {
      player.s += ns * prof * fUno; player.x += nx * prof * fUno
      c.s -= ns * prof * (1 - fUno); c.x -= nx * prof * (1 - fUno)
    }

    if (primeiro && this._pancada(c, player, inv, ds)) {
      separa(pesoUno)
      return
    }

    if (Math.abs(nx) > Math.abs(ns)) {
      // ---- de lado ----
      separa(pesoUno)
      c.xAnt -= nx * prof * (1 - pesoUno) * 0.5
      const entrouX = prof * Math.abs(nx)
      if (!c.batida) c.alvoX = this._limitaX(c, c.x - lado * 0.4)
      // a velocidade que entrava no outro vira quique pra fora
      // (tudo no referencial da pista: o Uno pode estar apontado pra qualquer lado)
      const entra = -lado * player.vx
      let vs = player.vs
      vs -= Math.sign(vs) * Math.min(Math.abs(vs), Math.min(1, entrouX / 0.3) * 4 * dt)
      player.mudaVel(vs, entra > 0 ? player.vx + lado * entra * 1.35 : player.vx)
      if (!primeiro) return
      this.som?.toque(0.7)
      if (c.estado === 'brabo' && c.ataque > 0) {
        // foi ele que jogou o carro
        player.empurrao(lado, 7)
        c.ataque = 0
        this._fala(c, 'ataca', true)
        player.evento('levouPancada', { carro: c })
      } else {
        player.empurrao(lado, 3 + Math.max(0, entra) * 0.5)
        player.evento('raspao', { carro: c })
        // quem veio de lado foi o Uno?
        if (entra > 1.2 || c.estado === 'racha') this._provoca(c, 'raspao', player)
      }
    } else if (ns < 0) {
      // ---- o Uno encostou na traseira de alguém ----
      const fecha = player.vs - c.v
      separa(pesoUno)
      // troca de quantidade de movimento, com um tiquinho de quique
      if (fecha > 0) {
        const vFinal = c.v + fecha * (1 - pesoUno)
        player.mudaVel(Math.max(0, vFinal - fecha * 0.15), player.vx)
        c.v = vFinal + fecha * 0.1
      }
      if (primeiro) {
        this.som?.toque(Math.min(1, 0.4 + fecha / 12))
        if (fecha > 2.5 && !player.rodopio) {
          player.evento('batida', { carro: c })
          this._provoca(c, 'batida', player)
        }
      }
    } else {
      // ---- encostou de trás no Uno ----
      const fecha = c.v - player.vs
      separa(pesoUno * 0.5)
      if (fecha > 0) {
        player.mudaVel(player.vs + fecha * 0.45, player.vx)
        c.v = Math.max(0, c.v - fecha * 0.6)
      }
      if (primeiro) {
        this.som?.toque(0.6)
        if (c.estado === 'brabo') {
          this._fala(c, 'ataca', true)
          player.evento('levouPancada', { carro: c })
        }
      }
    }
  }

  /**
   * Pancada de verdade: os dois trocam um impulso no ponto onde as latarias
   * se tocam, com massa e giro (impacto.js). Na traseira bem no meio o Uno só
   * perde velocidade pro outro; pegando na quina, os dois saem girando, cada
   * um pro lado que a física manda. Forte o bastante (ou girando demais), o
   * Uno perde o controle, e o outro sai escorregando até assentar
   * (`_desliza`). Devolve false se a chegada foi mansa: aí é encostão.
   */
  _pancada(c, player, inv, ds) {
    const T = TUNING
    const { ns, nx } = inv
    const m = MASSA[c.def.id] ?? 1
    const A = player.corpo(UNO_MEIO_COMP - FOLGA_Z, UNO_MEIA_LARG - FOLGA_X)
    const B = this._corpoB ??= {}
    B.s = ds; B.x = c.x; B.psi = inv.fc
    B.L = c.def.comp * 0.5; B.W = c.def.larg * 0.5
    B.vs = c.v; B.vx = c.batida?.vx ?? 0; B.r = c.batida?.r ?? 0
    B.m = m; B.I = m * inerciaDe(c.def.comp, c.def.larg)
    const p = pontoDeContato(A, B, ns, nx)

    // quão rápido um entra no outro, ali no ponto de contato
    const ras = p.s - A.s, rax = p.x - A.x, rbs = p.s - B.s, rbx = p.x - B.x
    const aprox = -(((A.vs - A.r * rax) - (B.vs - B.r * rbx)) * ns
      + ((A.vx + A.r * ras) - (B.vx + B.r * rbs)) * nx)
    if (aprox < T.pancada) return false
    // quem entrou em quem: o que andava mais pra dentro do outro
    const unoEntra = -(A.vs * ns + A.vx * nx), outroEntra = B.vs * ns + B.vx * nx
    const deLado = Math.abs(nx) > Math.abs(ns)
    const motivo = deLado ? 'lado' : ns < 0 ? 'traseira' : 'deTras'

    const rAntes = A.r
    impacto(A, B, ns, nx, p.s, p.x, { e: T.quique, atrito: T.atritoLataria })
    const perde = aprox > T.batidaForte || Math.abs(A.r) > T.giroPerde || player.rodopio
    // pancada média: o carro torce, mas o pneu ainda segura
    if (!perde) A.r = rAntes + Math.max(-0.9, Math.min(0.9, A.r - rAntes))
    player.aplicaCorpo(A)

    // o outro: forte ou torto, sai escorregando sem motorista
    c.v = B.vs
    if (c.batida || aprox > T.batidaForte || Math.abs(B.r) > 0.35 || Math.abs(B.vx) > 1.2) {
      if (!c.batida) c.batida = { t: 0, psi: -c.giro, vx: 0, r: 0 }
      c.batida.t = 0; c.batida.vx = B.vx; c.batida.r = B.r
      c.endireita = 0
      c.ataque = 0
      c.alvoX = c.x
    }

    const forca = Math.max(0.3, Math.min(1, 0.3 + (aprox - T.batidaForte) / 22))
    const novo = perde && player.acidente(forca, motivo)
    if (novo) this.som?.acidente(forca)
    else this.som?.toque(Math.min(1, 0.4 + aprox / 14))

    if (unoEntra >= outroEntra) {
      // foi o Uno que entrou nele
      if (!perde) player.evento(deLado ? 'raspao' : 'batida', { carro: c })
      this._provoca(c, 'batida', player)
    } else {
      // foi ele que veio pra cima do Uno
      this._fala(c, c.estado === 'brabo' ? 'ataca' : 'assustado', true)
      if (c.estado === 'brabo') player.evento('levouPancada', { carro: c })
    }
    return true
  }

  /**
   * Quem levou pancada escorrega por conta do pneu (`forcasDeslize`), sem
   * motorista: o giro e o atravessado morrem no atrito. Quando assenta, ele
   * endireita o carro e segue a vida (e, se ficou brabo, vem atrás).
   */
  _desliza(c, dt, player) {
    const b = c.batida
    b.t += dt
    let p = this._pDeslize?.get(c.def.id)
    if (!p) {
      this._pDeslize ??= new Map()
      const comp = c.def.comp, larg = c.def.larg
      p = { a: comp * 0.3, b: comp * 0.3, k2: inerciaDe(comp, larg), cargaF: 0.5,
        mu: TUNING.grip * TUNING.deslizeMu, rola: 0.45, pico: TUNING.deslizePico, vSat: TUNING.deslizeVSat,
        bitola: larg * 0.42 }
      this._pDeslize.set(c.def.id, p)
    }
    const n = 3, h = dt / n
    for (let i = 0; i < n; i++) {
      const cs = Math.cos(b.psi), sn = Math.sin(b.psi)
      forcasDeslize(c.v * cs + b.vx * sn, -c.v * sn + b.vx * cs, b.r, p, _fd)
      c.v += (_fd.ax * cs - _fd.ay * sn) * h
      b.vx += (_fd.ax * sn + _fd.ay * cs) * h
      b.r += _fd.yaw * h
      b.psi += b.r * h
      c.s += c.v * h
      c.x += b.vx * h
    }
    // a beira do asfalto segura: ninguém é jogado pra fora
    const lim = this.track.meiaLargura(c.s) - c.def.larg * 0.5 - 0.3
    if (Math.abs(c.x) > lim) {
      c.x = Math.sign(c.x) * lim
      if (b.vx * c.x > 0) b.vx *= -0.2
    }
    c.giro = -b.psi
    c.alvoX = c.x

    // assentou: o motorista volta a mandar
    const vl = -c.v * Math.sin(b.psi) + b.vx * Math.cos(b.psi)
    if (b.t > 0.5 && Math.abs(b.r) < 0.3 && (Math.abs(vl) < 2 || Math.hypot(c.v, b.vx) < 1.5)) {
      const psi = Math.atan2(Math.sin(b.psi), Math.cos(b.psi))
      // embrulhou: o desenho não pode interpolar a volta inteira
      c.giroAnt += b.psi - psi
      c.giro = -psi
      c.endireita = psi
      c.v = Math.max(0, c.v * Math.cos(psi))
      c.alvoX = this._faixaMaisPerto(c.s, c.x)
      c.batida = null
      if (c.provocado) this._provoca(c, c.provocado, player)
    }
  }

  /**
   * Quanto o Uno e `c` se atravessam, com as duas caixas giradas como são
   * desenhadas (teste dos eixos separadores, em (s, x)). O Uno é a caixa
   * dele mesmo, no rumo de verdade (`psi`, que pode ser qualquer um — de
   * lado, de ré, na contramão, rodando). Devolve a
   * profundidade e a direção (unitária, do outro pro Uno) por onde separar,
   * e os dois ângulos, ou null.
   */
  _invasao(c, player, ds) {
    const fu = player.psi
    const us = 0, ux = player.x
    // o ângulo que está desenhado (c.ang persegue o rumo com um atrasinho)
    this.track.getFrame(c.s, this._frC ??= {})
    let fc = anguloDoRumo(this._frC.rumo) - c.ang - (c.giro ?? 0)
    fc = Math.atan2(Math.sin(fc), Math.cos(fc))
    const Ds = ds - us, Dx = c.x - ux                 // do meio do Uno pro meio do outro
    const uL = UNO_MEIO_COMP - FOLGA_Z, uW = UNO_MEIA_LARG - FOLGA_X
    const cL = c.def.comp * 0.5, cW = c.def.larg * 0.5
    const eixos = [
      [Math.cos(fu), Math.sin(fu)], [-Math.sin(fu), Math.cos(fu)],
      [Math.cos(fc), Math.sin(fc)], [-Math.sin(fc), Math.cos(fc)],
    ]
    let melhor = null, nota = Infinity
    for (const [es, ex] of eixos) {
      const raio = (L, W, f) => L * Math.abs(Math.cos(f) * es + Math.sin(f) * ex) +
        W * Math.abs(-Math.sin(f) * es + Math.cos(f) * ex)
      const dist = Ds * es + Dx * ex
      const prof = raio(uL, uW, fu) + raio(cL, cW, fc) - Math.abs(dist)
      if (prof <= 0) return null
      // de lado só quando o encaixe lateral é bem mais raso: carros meio
      // desencontrados, um na traseira do outro, ainda são traseira
      const n = Math.abs(ex) > 0.7 ? prof * 1.8 : prof
      if (n < nota) {
        nota = n
        const sinal = dist > 0 ? -1 : 1
        melhor = { prof, ns: es * sinal, nx: ex * sinal, fu, fc }
      }
    }
    return melhor
  }

  /**
   * Fechada: o Uno passou alguém e entrou na frente dele colado, na mesma
   * faixa. O outro tem que frear, buzina, e pode ficar brabo.
   */
  _fechada(c, player, ds, dt) {
    const naFrente = ds > 0
    if (c.naFrente && !naFrente) c.tPassou = 0
    c.naFrente = naFrente
    if (c.tPassou === undefined) return
    c.tPassou += dt
    if (c.tPassou > 2.2) { c.tPassou = undefined; return }
    if (c.fechado || c.estado !== 'normal' || c.v < 10 || player.rodopio || c.batida) return
    const gap = -ds - (c.def.comp + 3.7) * 0.5
    const mesmaFaixa = Math.abs(c.x - player.x) < (c.def.larg + 1.58) * 0.5 + 0.15
    if (mesmaFaixa && gap > 0 && gap < 6 + c.v * 0.12 && c.v > player.vs - 6) {
      c.fechado = true
      c.v *= 0.82
      this._buzina(c, player, 2)
      player.evento('fechou', { carro: c })
      this._provoca(c, 'fechou', player)
    }
  }

  /** quem vem no outro sentido: nasce lá na frente, cruza e morre atrás */
  _atualizaContra(dt, player) {
    // nasce conforme a gente "se aproxima" de quem vem (nossa velocidade + a deles)
    const cm0 = contramaoEm(this.track, player.s + CONTRA_ADIANTE)
    if (cm0) {
      this.proxContra -= (Math.max(0, player.vs) + 22 * (cm0.ritmo ?? 1)) * dt
      if (this.proxContra <= 0) {
        this._nasceContra(player.s + CONTRA_ADIANTE)
        const d = Math.max(0.12, cm0.densidade ?? 1)
        this.proxContra = (40 + Math.random() * 110) / d
      }
    }

    const tr = this.track, fr = this._fr
    for (let i = this.contra.length - 1; i >= 0; i--) {
      const c = this.contra[i]
      c.sAnt = c.s; c.xAnt = c.x; c.angAnt = c.ang
      const cm = contramaoEm(tr, c.s)
      if (!cm || c.s < player.s - ATRAS || c.s > player.s + CONTRA_ADIANTE + 200) {
        this._solta(c)
        this.contra.splice(i, 1)
        continue
      }
      const alvo = this._alvo(c, this.contra, -1, cm.ritmo ?? 1, cm.onda ?? 0, null)
      c.v += (alvo - c.v) * Math.min(1, dt * (alvo < c.v ? FREIA : RETOMA))
      if (c.v < 0) c.v = 0
      c.s -= c.v * dt
      tr.getFrame(c.s, fr)
      c.ang = anguloDoRumo(fr.rumo) + Math.PI
    }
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
    for (const lista of [this.ativos, this.contra]) {
      for (const c of lista) {
        const s = c.sAnt + (c.s - c.sAnt) * alfa
        const x = c.xAnt + (c.x - c.xAnt) * alfa
        // interpola o ângulo pelo caminho curto
        let d = c.ang - c.angAnt
        while (d > Math.PI) d -= Math.PI * 2
        while (d < -Math.PI) d += Math.PI * 2
        const ang = c.angAnt + d * alfa + (c.giroAnt ?? 0) + ((c.giro ?? 0) - (c.giroAnt ?? 0)) * alfa

        tr.getFrame(s, fr)
        const contra = lista === this.contra
        // a pista contrária fica no nível do acostamento
        const y = contra ? fr.y - 0.13 : fr.y
        c.obj.position.set(fr.x + fr.rightX * x, y, fr.z + fr.rightZ * x)
        c.obj.rotation.set(contra ? Math.atan(fr.subida) : -Math.atan(fr.subida), ang, 0)
        const longe = Math.abs(s - (this._sJogador ?? s))
        detalhe(c.obj, longe > LONGE_RODAS, longe > LONGE_SOMBRA)
        if (longe <= LONGE_RODAS) animaRodas(c.obj, ((contra ? -s : s) / 0.3) % (Math.PI * 2), (c.desvio ?? 0) * 0.7)
      }
    }
  }

  get quantidade() { return this.ativos.length + this.contra.length }
}
