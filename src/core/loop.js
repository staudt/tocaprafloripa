/** Passo fixo de simulação a 60 Hz, com render livre. */
export class Loop {
  constructor({ step = 1 / 60, maxSub = 5, update, render }) {
    this.step = step
    this.maxSub = maxSub
    this.update = update
    this.render = render
    this.acc = 0
    this.last = 0
    this.running = false
    this.fps = 60
    this._fpsAcc = 0
    this._fpsN = 0
    this._tick = this._tick.bind(this)
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    requestAnimationFrame(this._tick)
  }

  stop() { this.running = false }

  _tick(now) {
    if (!this.running) return
    requestAnimationFrame(this._tick)

    let dt = (now - this.last) / 1000
    this.last = now
    if (dt > 0.25) dt = 0.25 // aba em segundo plano: não acumula

    this._fpsAcc += dt; this._fpsN++
    if (this._fpsAcc >= 0.5) {
      this.fps = this._fpsN / this._fpsAcc
      this._fpsAcc = 0; this._fpsN = 0
    }

    this.acc += dt
    let n = 0
    while (this.acc >= this.step && n < this.maxSub) {
      this.update(this.step)
      this.acc -= this.step
      n++
    }
    if (n === this.maxSub) this.acc = 0

    this.render(dt, this.acc / this.step)
  }
}
