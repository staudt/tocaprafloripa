/**
 * Entrada normalizada: teclado, gamepad e toque.
 *   steer    -1 (esquerda) .. +1 (direita)
 *   throttle  0 .. 1
 *   brake     0 .. 1
 *   boost     bool
 * Fora do volante ainda saem daqui a rodinha do mouse e a posição dele, que
 * as câmeras usam pra aproximar e pra olhar em volta.
 */
const KEYS = {
  esq:   ['ArrowLeft', 'KeyA'],
  dir:   ['ArrowRight', 'KeyD'],
  acel:  ['ArrowUp', 'KeyW'],
  freio: ['ArrowDown', 'KeyS'],
  boost: ['ShiftLeft', 'ShiftRight'],
  mao:   ['Space', 'KeyZ', 'KeyK', 'ControlLeft'],
  camera: ['KeyC'],
  radio: ['KeyR'],
}

export class Input {
  constructor(el = window) {
    this.down = new Set()
    this.steer = 0
    this.throttle = 0
    this.brake = 0
    this.boost = false
    this.freioMao = false
    this.onDebugToggle = null
    this.onCamera = null
    this.onPula = null
    this.onRadio = null
    // rodinha: acumulado de eventos. Quem usa consome e ZERA (as câmeras
    // fazem isso), senão o mesmo giro valeria em todo quadro.
    this.rodinha = 0
    this.mouse = { x: 0, y: 0 }     // -1..1 na janela, 0 = meio
    this._touch = { steer: 0, acel: false, freio: false, mao: false }
    this._padCam = false
    this._padRadio = false

    this._kd = (e) => {
      if (e.code === 'F3') { e.preventDefault(); this.onDebugToggle?.(); return }
      if (this._isGameKey(e.code)) e.preventDefault()
      // só na descida da tecla: o autorrepeat trocaria de câmera sem parar
      if (!this.down.has(e.code)) {
        if (e.code === 'KeyC') this.onCamera?.(null)
        if (e.code === 'KeyN') this.onPula?.()
        if (e.code === 'KeyR') this.onRadio?.()
        const d = /^Digit([1-4])$/.exec(e.code)
        if (d) this.onCamera?.(Number(d[1]) - 1)
      }
      this.down.add(e.code)
    }
    this._ku = (e) => this.down.delete(e.code)
    this._blur = () => this.down.clear()

    this._wheel = (e) => { e.preventDefault(); this.rodinha += e.deltaY }
    this._mm = (e) => {
      this.mouse.x = (e.clientX / innerWidth) * 2 - 1
      this.mouse.y = (e.clientY / innerHeight) * 2 - 1
    }

    el.addEventListener('keydown', this._kd)
    el.addEventListener('keyup', this._ku)
    el.addEventListener('blur', this._blur)
    el.addEventListener('wheel', this._wheel, { passive: false })
    el.addEventListener('mousemove', this._mm)

    this._setupTouch()
  }

  _isGameKey(code) {
    for (const list of Object.values(KEYS)) if (list.includes(code)) return true
    return false
  }

  _any(list) { for (const k of list) if (this.down.has(k)) return true; return false }

  _setupTouch() {
    const canvas = document.getElementById('game')
    if (!canvas) return
    const pointers = new Map()
    const apply = () => {
      let steer = 0, acel = false
      for (const p of pointers.values()) {
        if (p.y > window.innerHeight * 0.55) {
          // metade de baixo: direção pelo lado da tela
          steer += p.x < window.innerWidth / 2 ? -1 : 1
        } else {
          acel = true
        }
      }
      this._touch.steer = Math.max(-1, Math.min(1, steer))
      // no toque o acelerador fica sempre ligado — é um jogo de passear
      this._touch.acel = pointers.size > 0 || acel
    }
    // só dedo e caneta: no desktop o mouse é da câmera, e um clique perdido
    // na tela não pode sair acelerando o carro
    const set = (e) => {
      if (e.pointerType === 'mouse') return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); apply()
    }
    const del = (e) => { pointers.delete(e.pointerId); apply() }
    canvas.addEventListener('pointerdown', set)
    canvas.addEventListener('pointermove', (e) => { if (pointers.has(e.pointerId)) set(e) })
    canvas.addEventListener('pointerup', del)
    canvas.addEventListener('pointercancel', del)
    this.isTouch = matchMedia('(hover: none)').matches
  }

  update() {
    let steer = 0, throttle = 0, brake = 0, boost = false, mao = false

    if (this._any(KEYS.esq)) steer -= 1
    if (this._any(KEYS.dir)) steer += 1
    if (this._any(KEYS.acel)) throttle = 1
    if (this._any(KEYS.freio)) brake = 1
    if (this._any(KEYS.boost)) boost = true
    if (this._any(KEYS.mao)) mao = true

    // gamepad
    const pads = navigator.getGamepads?.() || []
    for (const p of pads) {
      if (!p) continue
      const ax = p.axes[0] ?? 0
      if (Math.abs(ax) > 0.15) steer += ax
      throttle = Math.max(throttle, p.buttons[7]?.value ?? 0, p.buttons[0]?.pressed ? 1 : 0)
      brake = Math.max(brake, p.buttons[6]?.value ?? 0, p.buttons[1]?.pressed ? 1 : 0)
      if (p.buttons[0]?.pressed || p.buttons[5]?.pressed) boost = true
      if (p.buttons[1]?.pressed || p.buttons[4]?.pressed) mao = true
      if (p.buttons[14]?.pressed) steer -= 1
      if (p.buttons[15]?.pressed) steer += 1
      const cam = !!p.buttons[3]?.pressed
      if (cam && !this._padCam) this.onCamera?.(null)
      this._padCam = cam
      const radio = !!p.buttons[2]?.pressed
      if (radio && !this._padRadio) this.onRadio?.()
      this._padRadio = radio
      break
    }

    // toque
    if (this._touch.steer) steer += this._touch.steer
    if (this._touch.acel) throttle = 1

    this.steer = Math.max(-1, Math.min(1, steer))
    this.throttle = Math.min(1, throttle)
    this.brake = Math.min(1, brake)
    this.boost = boost
    this.freioMao = mao || this._touch.mao
  }
}
