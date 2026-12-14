/**
 * Entrada normalizada: teclado, gamepad e toque.
 *   steer    -1 (esquerda) .. +1 (direita)
 *   throttle  0 .. 1
 *   brake     0 .. 1
 *   boost     bool
 */
const KEYS = {
  esq:   ['ArrowLeft', 'KeyA'],
  dir:   ['ArrowRight', 'KeyD'],
  acel:  ['ArrowUp', 'KeyW'],
  freio: ['ArrowDown', 'KeyS'],
  boost: ['Space', 'ShiftLeft', 'ShiftRight'],
  mao:   ['KeyZ', 'KeyK', 'ControlLeft'],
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
    this._touch = { steer: 0, acel: false, freio: false, mao: false }

    this._kd = (e) => {
      if (e.code === 'F3') { e.preventDefault(); this.onDebugToggle?.(); return }
      if (this._isGameKey(e.code)) e.preventDefault()
      this.down.add(e.code)
    }
    this._ku = (e) => this.down.delete(e.code)
    this._blur = () => this.down.clear()

    el.addEventListener('keydown', this._kd)
    el.addEventListener('keyup', this._ku)
    el.addEventListener('blur', this._blur)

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
    const set = (e) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); apply() }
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
