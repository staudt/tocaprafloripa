import * as THREE from 'three'

/**
 * As câmeras do jogo. Quatro visões, trocadas no `C` (ou nos números 1–4):
 *
 *   1 perseguição — a de sempre, atrás do carro. A rodinha do mouse aproxima.
 *   2 cabine      — no banco do pai; o mouse olha em volta.
 *   3 roda        — presa do lado de fora, na altura da roda dianteira.
 *   4 cinema      — câmeras plantadas na beira da estrada que pegam o carro
 *                   passando e passam a vez pra próxima.
 *
 * A perseguição é a alma do jogo: o alvo é um ponto atrás e acima do carro no
 * espaço da PISTA, e só depois ele é suavizado no espaço do MUNDO. É essa
 * diferença que faz a câmera "cortar" a curva e dar a varrida do Horizon Chase.
 */

export const CAM = {
  atras: 2.35,           // m atrás do carro — perto, o carro manda na tela
  altura: 2.05,          // m acima da pista — alto o bastante pra ver a estrada
  olharFrente: 17,       // m à frente do carro que a câmera mira
  olharAltura: 0.20,     // mira baixa: joga o horizonte pra cima do quadro

  suaveLento: 0.20,      // tempo de resposta parado
  suaveRapido: 0.085,    // tempo de resposta a toda
  seguirLateral: 0.74,   // 1 = cola no carro, 0 = fica no meio da pista
  colaEm: 11,            // metros de desvio onde o seguimento já é total

  fovBase: 60,
  fovTopo: 80,
  fovTurbo: 6,

  inclina: 0.055,        // rolagem da câmera contra a direção
  antecipa: 90,          // m à frente de onde lê a curvatura pra olhar na curva
  antecipaForca: 680,   // metros de desvio da mira por rad/m de curvatura

  tremorBase: 0.035,
  recuo: 0.3,            // afasta um tiquinho com a velocidade (era o que
                         // ia afastando o Uno conforme a viagem embalava)

  // Pisa-fundo: a câmera recua e sobe um pouco enquanto o turbo está ligado.
  // Além do empurrão, é isso que descobre a traseira do Uno — e com ela a
  // fumaça dos pneus e as marcas no asfalto, que no enquadramento normal
  // ficam abaixo da borda de baixo da tela.
  turboAtras: 1.75,
  turboAltura: 0.42,
  turboSoco: 0.75,       // metros extras no primeiro instante
  derrapaAtras: 1.05,    // o mesmo recuo, menor, quando o Uno escorrega
  derrapaAltura: 0.26,

  // rodinha do mouse
  zoomMin: 0.55,
  zoomMax: 2.8,
  zoomPasso: 0.0016,     // por pixel de deltaY da rodinha
}

export const VISOES = [
  { id: 'perseguicao', nome: 'ATRÁS DO CARRO', dica: 'rodinha do mouse aproxima' },
  { id: 'cabine', nome: 'DENTRO DO UNO', dica: 'mexe o mouse pra olhar em volta' },
  { id: 'roda', nome: 'NA RODA', dica: '' },
  { id: 'cinema', nome: 'CINEMA', dica: 'a estrada filma o carro passando' },
]

// Olho do pai: logo à frente da cabeça dele, pra não enfiar a câmera dentro do
// próprio modelo (a família está em unoMille.js, o pai em x −0.32, y 1.145).
const OLHO = new THREE.Vector3(-0.32, 1.225, -0.16)
const OLHA_MAX = 2.1          // rad que o pescoço do pai vira pros lados
const OLHA_MAX_Y = 0.42       // rad pra cima/baixo

// Câmera de pod, do lado de fora: a lataria vai até x −0.765, então ela fica
// um palmo pra fora do flanco esquerdo, na altura do meio da roda dianteira.
const NA_RODA = new THREE.Vector3(-1.2, 0.5, -0.66)

const PERTO_CABINE = 0.12     // plano próximo: dentro do carro o teto é perto
const PERTO_PADRAO = 0.5

const _p = new THREE.Vector3()
const _alvo = new THREE.Vector3()
const _olhar = new THREE.Vector3()
const _carro = new THREE.Vector3()

/** barulho determinístico 0..1: o roteiro de câmeras do cinema é sempre o mesmo */
const ruido = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export class Cameras {
  constructor(camera, track) {
    this.cam = camera
    this.track = track
    this.pos = new THREE.Vector3()
    this.mira = new THREE.Vector3()
    this.rolagem = 0
    this.fov = CAM.fovBase
    this.iniciada = false
    this.sacudida = new THREE.Vector3()
    this.turboSuave = 0
    this.derrapaSuave = 0
    this.soco = 0
    this._turboAntes = false
    this._t = 0

    this.visao = 0
    this.zoom = 1
    this.olhaX = 0
    this.olhaY = 0
    this.tomada = null
    this.nTomada = 0
  }

  get id() { return VISOES[this.visao].id }

  /** `i` nulo passa pra próxima; senão vai direto pra aquela. */
  troca(i) {
    this.visao = i == null ? (this.visao + 1) % VISOES.length
      : Math.max(0, Math.min(VISOES.length - 1, i))
    this.iniciada = false
    this.tomada = null
    return VISOES[this.visao]
  }

  /** Coloca a câmera direto no lugar, sem suavização (início de etapa). */
  encaixa(player, carro) {
    this.iniciada = false
    this.update(1 / 60, player, 0, carro, null)
  }

  /**
   * `entrada` é o Input: a câmera consome dali a rodinha (e zera, porque é um
   * acumulado de eventos) e lê a posição do mouse, −1..1 na janela.
   */
  update(dt, player, vMaxRef, carro, entrada) {
    const fv = Math.min(1.25, player.v / (vMaxRef || 53))

    if (entrada?.rodinha) {
      this.zoom = Math.max(CAM.zoomMin, Math.min(CAM.zoomMax,
        this.zoom * Math.exp(entrada.rodinha * CAM.zoomPasso)))
      entrada.rodinha = 0
    }

    const perto = this.id === 'cabine' ? PERTO_CABINE : PERTO_PADRAO
    if (this.cam.near !== perto) {
      this.cam.near = perto
      this.cam.updateProjectionMatrix()
    }

    this._t += dt
    switch (this.id) {
      case 'cabine': this._cabine(dt, player, carro, entrada, fv); break
      case 'roda': this._roda(dt, player, carro, fv); break
      case 'cinema': this._cinema(dt, player, fv); break
      default: this._perseguicao(dt, player, fv)
    }

    if (Math.abs(this.cam.fov - this.fov) > 0.01) {
      this.cam.fov = this.fov
      this.cam.updateProjectionMatrix()
    }
  }

  /** suaviza o fov até `alvo` */
  _fov(alvo, dt, vel = 3) {
    this.fov += (alvo - this.fov) * Math.min(1, dt * vel)
  }

  // ------------------------------------------------------------ perseguição

  _perseguicao(dt, player, fv) {
    const tr = this.track
    const z = this.zoom

    // recuo do turbo: entra rápido, volta devagar
    if (player.turboAtivo && !this._turboAntes) this.soco = 1
    this._turboAntes = player.turboAtivo
    this.soco *= Math.exp(-dt / 0.26)
    const tauT = player.turboAtivo ? 0.11 : 0.42
    this.turboSuave += ((player.turboAtivo ? 1 : 0) - this.turboSuave) * (1 - Math.exp(-dt / tauT))
    // o mesmo truque, mais contido, quando o carro escorrega: é o que deixa
    // ver a fumaça e as marcas durante a derrapada
    const dAlvo = Math.min(1, Math.max(0, (player.derrapando ?? 0) - 0.25) / 0.6)
    this.derrapaSuave += (dAlvo - this.derrapaSuave) * (1 - Math.exp(-dt / (dAlvo > this.derrapaSuave ? 0.14 : 0.4)))
    const tb = this.turboSuave
    const db = this.derrapaSuave

    const sCam = player.s - CAM.atras * z - CAM.recuo * fv
      - CAM.turboAtras * tb - CAM.turboSoco * this.soco - CAM.derrapaAtras * db
    // Longe do meio da pista a câmera cola no carro: com o seguimento parcial
    // fixo, no limite do fora-de-pista o Uno saía pela beirada da tela. Pela
    // mesma razão ela cola de vez quando a rodinha aproxima: a dois palmos da
    // traseira, meio metro de diferença lateral já joga o Uno pro canto.
    const colado = Math.max(0, Math.min(1, (1 - this.zoom) / (1 - CAM.zoomMin)))
    const longe = Math.min(1, Math.abs(player.x) / CAM.colaEm)
    let seguir = CAM.seguirLateral + (1 - CAM.seguirLateral) * longe * longe
    seguir += (1 - seguir) * colado
    const xCam = player.x * seguir
    tr.mundo(sCam, xCam, _alvo)
    // afastando, a câmera também sobe: senão o carro tapa a estrada
    _alvo.y += CAM.altura + (z - 1) * 0.9 + fv * 0.18 + CAM.turboAltura * tb + CAM.derrapaAltura * db

    // ---- ponto de mira: à frente do carro, puxado pela curva que vem ----
    const sMira = player.s + CAM.olharFrente + fv * 6
    const kFrente = tr.curvaturaEm(player.s + CAM.antecipa)
    const xMira = player.x * (0.5 + 0.5 * colado) + kFrente * CAM.antecipaForca
    tr.mundo(sMira, xMira, _olhar)
    _olhar.y += CAM.olharAltura

    if (!this.iniciada) {
      this.pos.copy(_alvo)
      this.mira.copy(_olhar)
      this.iniciada = true
    } else {
      const tau = CAM.suaveLento + (CAM.suaveRapido - CAM.suaveLento) * Math.min(1, fv)
      const a = 1 - Math.exp(-dt / tau)
      this.pos.lerp(_alvo, a)
      this.mira.lerp(_olhar, Math.min(1, a * 1.5))
    }

    this._tremor(dt, player, fv)
    _p.copy(this.pos).add(this.sacudida)
    this.cam.position.copy(_p)
    this.cam.up.set(0, 1, 0)
    this.cam.lookAt(this.mira)

    // ---- inclinação lateral ----
    const rolAlvo = -player.vLat * CAM.inclina * 0.09 - player.rolagem * 0.5
    this.rolagem += (rolAlvo - this.rolagem) * Math.min(1, dt * 7)
    this.cam.rotateZ(this.rolagem)

    // ---- FOV pela velocidade ----
    let fovAlvo = CAM.fovBase + (CAM.fovTopo - CAM.fovBase) * Math.min(1, fv)
    if (player.turboAtivo) fovAlvo += CAM.fovTurbo
    if (player.foraDaPista) fovAlvo += 2.5
    this._fov(fovAlvo, dt, player.turboAtivo ? 6 : 3)
  }

  _tremor(dt, player, fv) {
    const t = player.tremor
    if (t > 0.001) {
      const amp = t * CAM.tremorBase * (0.6 + fv)
      this.sacudida.set(
        Math.sin(this._t * 57.3) * amp + Math.sin(this._t * 23.1) * amp * 0.6,
        Math.sin(this._t * 71.7) * amp * 0.8,
        0,
      )
    } else {
      this.sacudida.multiplyScalar(0.85)
    }
  }

  // ----------------------------------------------------------------- cabine

  /**
   * No banco do motorista. A câmera é presa ao carro, então ela sente a
   * ladeira, a arfagem e a derrapagem inteiras — e o mouse é o pescoço do pai:
   * o centro da janela é olhar pra frente, a borda é olhar por cima do ombro.
   */
  _cabine(dt, player, carro, entrada, fv) {
    if (!carro) return
    const mx = entrada ? curva(entrada.mouse.x) : 0
    const my = entrada ? curva(entrada.mouse.y) : 0
    const a = 1 - Math.exp(-dt / 0.1)
    this.olhaX += (-mx * OLHA_MAX - this.olhaX) * a
    this.olhaY += (-my * OLHA_MAX_Y - this.olhaY) * a

    this.cam.position.copy(_p.copy(OLHO).applyMatrix4(carro.matrixWorld))
    this.cam.quaternion.copy(carro.quaternion)
    this.cam.rotateY(this.olhaX)
    this.cam.rotateX(this.olhaY)
    // o corpo do pai pende pro lado contrário da curva
    this.cam.rotateZ(player.vLat * 0.004)

    this._fov(68 + 10 * Math.min(1, fv) + (player.turboAtivo ? 5 : 0), dt, 4)
  }

  // ------------------------------------------------------------------- roda

  /**
   * Presa no flanco esquerdo, na altura do cubo da roda. Não tem suavização
   * nenhuma de propósito: é um pau de câmera parafusado na lataria, e o chão
   * passando a um palmo é o que vende a velocidade.
   */
  _roda(dt, player, carro, fv) {
    if (!carro) return
    this.cam.position.copy(_p.copy(NA_RODA).applyMatrix4(carro.matrixWorld))
    this.cam.quaternion.copy(carro.quaternion)
    this.cam.rotateY(0.07)      // um tiquinho virada pra dentro, pra pegar o capô
    this.cam.rotateX(-0.03)
    this._fov(66 + 16 * Math.min(1, fv) + (player.turboAtivo ? 6 : 0), dt, 4)
  }

  // ----------------------------------------------------------------- cinema

  /**
   * Câmeras plantadas na beira da estrada. Cada tomada nasce à frente do carro,
   * espera, acompanha a passagem e entrega a vez pra próxima quando ele já foi
   * embora. O sorteio é determinístico (ver `ruido`): a mesma viagem dá a mesma
   * sequência de planos, o que facilita conferir a coisa.
   */
  _cinema(dt, player, fv) {
    if (!this.tomada || player.s > this.tomada.ate || this.tomada.vida > 11) {
      this._novaTomada(player)
    }
    const t = this.tomada
    t.vida += dt

    // a câmera caminha devagar enquanto grava, pra tomada não ficar morta
    t.lateral += t.deriva * dt
    this.track.mundo(t.s, t.lateral, _p)
    _p.y += t.altura
    this.cam.position.copy(_p)

    // mira no carro, com o atraso de quem está girando a cabeça atrás dele
    this.track.mundo(player.s, player.x, _carro)
    _carro.y += 0.7
    if (!this.iniciada) { this.mira.copy(_carro); this.iniciada = true }
    else this.mira.lerp(_carro, 1 - Math.exp(-dt / 0.16))

    this.cam.up.set(0, 1, 0)
    this.cam.lookAt(this.mira)

    // A lente acompanha a distância: de longe fecha, de perto abre. É o que
    // faz o Uno ter mais ou menos o mesmo tamanho no quadro durante a tomada
    // toda, em vez de ser um pontinho esperando chegar.
    const dist = Math.max(6, this.cam.position.distanceTo(_carro))
    const alvo = ((Math.atan(22 / dist) * 360) / Math.PI) * t.lente * this.zoom
    this._fov(Math.max(15, Math.min(55, alvo)), dt, 4)
  }

  _novaTomada(player) {
    const n = ++this.nTomada
    const r = ruido(n), r2 = ruido(n * 7 + 3), r3 = ruido(n * 13 + 11)
    const lado = r2 < 0.5 ? -1 : 1
    // Rasante no acostamento, plano médio na beira, ou grua. Os dois primeiros
    // ficam DENTRO da primeira fileira de árvores (elas começam por volta dos
    // 17 m do eixo) e a grua fica alta o bastante pra olhar por cima delas:
    // sem isso o eucalipto tapa o carro no meio da tomada.
    const tipo = r3 < 0.36 ? 0 : r3 < 0.8 ? 1 : 2
    const t = { vida: 0, deriva: (r - 0.5) * 2.2 * lado }
    if (tipo === 0) {
      t.s = player.s + 34 + r * 22
      t.lateral = lado * (8.5 + r2 * 3.5)
      t.altura = 0.4 + r * 0.25
      t.lente = 1.15
      t.ate = t.s + 22
    } else if (tipo === 1) {
      t.s = player.s + 60 + r * 45
      t.lateral = lado * (10.5 + r2 * 5)
      t.altura = 2.1 + r * 2.6
      t.lente = 1
      t.ate = t.s + 55
    } else {
      t.s = player.s + 65 + r * 50
      t.lateral = lado * (14 + r2 * 20)
      t.altura = 19 + r * 13
      t.lente = 0.82
      t.ate = t.s + 85
    }
    this.tomada = t
    this.iniciada = false
  }
}

/** Centro do mouse calmo, borda viva: tira o nervosismo do meio da janela. */
const curva = (v) => {
  const c = Math.max(-1, Math.min(1, v))
  return c * c * c * 0.55 + c * 0.45
}

// nome antigo, pra não quebrar quem importava a classe de perseguição
export { Cameras as CameraPerseguicao }
