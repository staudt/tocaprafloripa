import * as THREE from 'three'

/**
 * Câmera de perseguição arcade.
 * O alvo é um ponto atrás e acima do carro no espaço da PISTA; depois ele é
 * suavizado no espaço do MUNDO, e é essa diferença que faz a câmera "cortar" a
 * curva e dar aquela varrida gostosa do Horizon Chase.
 */

export const CAM = {
  atras: 3.30,           // m atrás do carro — perto, o carro manda na tela
  altura: 1.66,          // m acima da pista — alto o bastante pra ver a estrada
  olharFrente: 17,       // m à frente do carro que a câmera mira
  olharAltura: 1.05,     // mira baixa: joga o horizonte pra cima do quadro

  suaveLento: 0.20,      // tempo de resposta parado
  suaveRapido: 0.085,    // tempo de resposta a toda
  seguirLateral: 0.74,   // 1 = cola no carro, 0 = fica no meio da pista
  colaEm: 11,            // metros de desvio onde o seguimento já é total

  fovBase: 55,
  fovTopo: 76,
  fovTurbo: 6,

  inclina: 0.055,        // rolagem da câmera contra a direção
  antecipa: 90,          // m à frente de onde lê a curvatura pra olhar na curva
  antecipaForca: 680,   // metros de desvio da mira por rad/m de curvatura

  tremorBase: 0.035,
  recuo: 0.8,            // afasta um pouquinho com a velocidade
}

const _p = new THREE.Vector3()
const _alvo = new THREE.Vector3()
const _olhar = new THREE.Vector3()
const _tmp = new THREE.Vector3()

export class CameraPerseguicao {
  constructor(camera, track) {
    this.cam = camera
    this.track = track
    this.pos = new THREE.Vector3()
    this.mira = new THREE.Vector3()
    this.rolagem = 0
    this.fov = CAM.fovBase
    this.iniciada = false
    this.sacudida = new THREE.Vector3()
    this._t = 0
  }

  /** Coloca a câmera direto no lugar, sem suavização (início de etapa). */
  encaixa(player) {
    this.iniciada = false
    this.update(1 / 60, player, 0)
  }

  update(dt, player, vMaxRef) {
    const tr = this.track
    const fv = Math.min(1.25, player.v / (vMaxRef || 53))

    // ---- alvo no espaço da pista ----
    const sCam = player.s - CAM.atras - CAM.recuo * fv
    // Longe do meio da pista a câmera cola no carro: com o seguimento parcial
    // fixo, no limite do fora-de-pista o Uno saía pela beirada da tela.
    const longe = Math.min(1, Math.abs(player.x) / CAM.colaEm)
    const seguir = CAM.seguirLateral + (1 - CAM.seguirLateral) * longe * longe
    const xCam = player.x * seguir
    tr.mundo(sCam, xCam, _alvo)
    _alvo.y += CAM.altura + fv * 0.18

    // ---- ponto de mira: à frente do carro, puxado pela curva que vem ----
    const sMira = player.s + CAM.olharFrente + fv * 6
    const kFrente = tr.curvaturaEm(player.s + CAM.antecipa)
    const xMira = player.x * 0.5 + kFrente * CAM.antecipaForca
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

    // ---- tremor ----
    this._t += dt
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
    this.fov += (fovAlvo - this.fov) * Math.min(1, dt * (player.turboAtivo ? 6 : 3))
    if (Math.abs(this.cam.fov - this.fov) > 0.01) {
      this.cam.fov = this.fov
      this.cam.updateProjectionMatrix()
    }
  }
}
