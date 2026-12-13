import { FALAS, QUEM } from '../data/falas.js'

/**
 * Fila de balões de fala disparados por distância.
 * Nunca mostra dois ao mesmo tempo; se o jogador passar voando por vários
 * gatilhos, eles entram na fila e saem em ritmo de conversa.
 */

const DUR_BASE = 1.9
const DUR_POR_CHAR = 0.045
const INTERVALO = 0.32
const MAX_FILA = 3

export class Dialogo {
  constructor(etapaId, el) {
    this.falas = (FALAS[etapaId] ?? []).slice().sort((a, b) => a.s - b.s)
    this.el = el
    this.prox = 0
    this.fila = []
    this.atual = null
    this.tempo = 0
    this.pausa = 0
  }

  /** pula gatilhos atrás da posição inicial (útil com ?s=NNNN) */
  sincroniza(s) {
    this.prox = 0
    while (this.prox < this.falas.length && this.falas[this.prox].s < s) this.prox++
  }

  update(dt, s) {
    while (this.prox < this.falas.length && this.falas[this.prox].s <= s) {
      const f = this.falas[this.prox++]
      if (this.fila.length < MAX_FILA) this.fila.push(f)
    }

    if (this.atual) {
      this.tempo -= dt
      if (this.tempo <= 0) this._fecha()
      return
    }

    if (this.pausa > 0) { this.pausa -= dt; return }
    if (this.fila.length) this._abre(this.fila.shift())
  }

  _abre(f) {
    const q = QUEM[f.quem] ?? QUEM.motorista
    const div = document.createElement('div')
    div.className = `balao ${q.classe}`
    if (q.nome) {
      const b = document.createElement('b')
      b.className = 'balao-quem'
      b.textContent = q.nome
      div.appendChild(b)
    }
    div.appendChild(document.createTextNode(f.txt))
    this.el.appendChild(div)
    this.atual = div
    this.tempo = DUR_BASE + f.txt.length * DUR_POR_CHAR
  }

  _fecha() {
    const d = this.atual
    this.atual = null
    this.pausa = INTERVALO
    if (!d) return
    d.classList.add('saindo')
    setTimeout(() => d.remove(), 260)
  }

  limpa() {
    this.el.replaceChildren()
    this.atual = null
    this.fila.length = 0
  }
}

/** Placa grande de "bem-vindo a ..." quando entra numa cidade. */
export class Marcos {
  constructor(entradas, el) {
    this.entradas = (entradas ?? []).slice().sort((a, b) => a.s - b.s)
    this.el = el
    this.prox = 0
    this.t = 0
  }

  sincroniza(s) {
    this.prox = 0
    while (this.prox < this.entradas.length && this.entradas[this.prox].s < s) this.prox++
  }

  update(dt, s) {
    if (this.t > 0) {
      this.t -= dt
      if (this.t <= 0) {
        this.el.classList.add('saindo')
        setTimeout(() => { this.el.replaceChildren(); this.el.classList.remove('saindo') }, 620)
      }
      return
    }
    if (this.prox < this.entradas.length && this.entradas[this.prox].s <= s) {
      const e = this.entradas[this.prox++]
      this.el.replaceChildren()
      const t = document.createElement('div')
      t.className = 'marco-txt'
      t.textContent = e.titulo
      const u = document.createElement('div')
      u.className = 'marco-sub'
      u.textContent = e.sub ?? ''
      this.el.append(t, u)
      this.t = 2.6
    }
  }
}
