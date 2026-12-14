import * as THREE from 'three'
import { CONVERSAS, ROTEIRO } from '../data/conversas.js'
import { zonaEm } from '../world/trackBuilder.js'

/**
 * As conversas da família.
 *
 * Os balões saem de dentro do carro, cada um do lugar de quem fala: o pai
 * dirigindo, a mãe na frente, e os dois guris atrás. A posição do assento é
 * projetada na tela todo quadro, então o balão acompanha o carro.
 *
 * O que se fala é sorteado: cada região tem um saco de conversas embaralhado,
 * e quando acaba, embaralha de novo. Duas viagens nunca são iguais.
 * Por cima disso existe o ROTEIRO, que são as falas que sempre acontecem
 * naquele ponto — a história da viagem.
 */

// `lado` é de que lado do carro a fala aparece: quem senta na esquerda fala
// pra esquerda. Assim o texto nunca cobre a pista nem o próprio Uno.
export const QUEM = {
  pai:   { nome: 'PAI', classe: 'pai', assento: [-0.33, 1.08, 0.12], lado: -1 },
  mae:   { nome: 'MÃE', classe: 'mae', assento: [0.33, 1.08, 0.12], lado: 1 },
  guri:  { nome: 'O GURI', classe: 'guri', assento: [-0.33, 1.06, 0.86], lado: -1 },
  guria: { nome: 'A GURIA', classe: 'guria', assento: [0.33, 1.06, 0.86], lado: 1 },
  radio: { nome: 'RÁDIO', classe: 'radio', assento: [0, 0.98, -0.35], lado: -1 },
  vo:    { nome: 'VÓ (NO TELEFONE)', classe: 'vo', assento: [0.33, 1.14, 0.12], lado: 1 },
}

// Quanto a fala sai pro lado, em metros no espaço do carro. O Uno tem 1,58 m
// de largura, então 1,02 encosta no flanco: é de lá que sai a linha-guia, e o
// texto se afasta dela em pixel pelo CSS.
const SAI_PRO_LADO = 1.02

const DUR_BASE = 1.45
const DUR_POR_CHAR = 0.055
const ENTRE_FALAS = 0.28
const ENTRE_CONVERSAS = [5.5, 13]      // segundos de silêncio entre conversas
const CHANCE_QUALQUER = 0.38           // o resto vem da região

function embaralha(arr, rand) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export class Dialogo {
  constructor({ etapa, el, carro, camera, rand = Math.random }) {
    this.etapa = etapa
    this.el = el
    this.carro = carro
    this.camera = camera
    this.rand = rand

    this.sacos = {}                    // região -> conversas ainda não usadas
    this.roteiro = (ROTEIRO[etapa.id] ?? []).slice().sort((a, b) => a.s - b.s)
    this.proxRoteiro = 0

    this.fila = []                     // falas da conversa em andamento
    this.balao = null
    this.quemAtual = null
    this.tempo = 0
    this.espera = 3.0
    this._v = new THREE.Vector3()
  }

  sincroniza(s) {
    this.proxRoteiro = 0
    while (this.proxRoteiro < this.roteiro.length && this.roteiro[this.proxRoteiro].s < s) {
      this.proxRoteiro++
    }
  }

  _saco(regiao) {
    if (!this.sacos[regiao]?.length) {
      const fonte = CONVERSAS[regiao] ?? CONVERSAS.qualquer ?? []
      this.sacos[regiao] = embaralha(fonte, this.rand)
    }
    return this.sacos[regiao]
  }

  /** De que a família está a fim de falar agora. */
  _regiao(s, clima) {
    const chuva = clima?.chuva ?? 0
    const escuro = clima?.escuridao ?? 0
    const r = this.rand()
    if (chuva > 0.5 && r < 0.45) return 'chuva'
    if (escuro > 0.6 && r < 0.4) return 'noite'
    if (r < CHANCE_QUALQUER) return 'qualquer'
    return zonaEm(this.etapa, s).conversa ?? 'qualquer'
  }

  update(dt, s, clima) {
    // ---- o roteiro manda: corta o que estiver rolando ----
    if (this.proxRoteiro < this.roteiro.length && this.roteiro[this.proxRoteiro].s <= s) {
      const m = this.roteiro[this.proxRoteiro++]
      this._fecha()
      this.fila = m.falas.slice()
      this.espera = 0
      this.tempo = 0
    }

    if (this.balao) {
      this.tempo -= dt
      if (this.tempo <= 0) {
        this._fecha()
        // pausa curta entre falas da mesma conversa, longa entre conversas
        this.espera = this.fila.length ? ENTRE_FALAS : this._proximaEspera()
      }
      else { this._posiciona(); return }
    }

    if (this.espera > 0) { this.espera -= dt; return }

    if (!this.fila.length) {
      const saco = this._saco(this._regiao(s, clima))
      const c = saco.pop()
      if (!c) return
      this.fila = c.falas.slice()
    }

    const f = this.fila.shift()
    if (f) this._abre(f)
  }

  _abre(f) {
    const q = QUEM[f.quem] ?? QUEM.pai
    const div = document.createElement('div')
    div.className = `balao ${q.classe} ${q.lado < 0 ? 'esq' : 'dir'}`
    const b = document.createElement('b')
    b.className = 'balao-quem'
    b.textContent = q.nome
    div.appendChild(b)
    div.appendChild(document.createTextNode(f.txt))
    this.el.appendChild(div)
    this.balao = div
    this.quemAtual = q
    this.tempo = DUR_BASE + f.txt.length * DUR_POR_CHAR
    this._posiciona()
  }

  /**
   * Põe a fala ao lado do carro, do lado de quem está falando. A âncora é um
   * ponto no mundo colado na lataria, não um deslocamento em pixel, então ela
   * acompanha o carro quando ele derrapa, sobe ladeira ou se afasta.
   */
  _posiciona() {
    if (!this.balao || !this.quemAtual) return
    const q = this.quemAtual
    const a = q.assento
    this._v.set(q.lado * SAI_PRO_LADO, a[1] + 0.18, a[2])
    this.carro.localToWorld(this._v)
    // Dentro do carro — ou com ele atrás da câmera, no cinema — a âncora não
    // vale: a projeção vira do avesso e a fala sai voando pelo canto. Nesses
    // casos ela só encosta no rodapé, do lado de quem fala.
    const perto = this._v.distanceTo(this.camera.position) < 1.8
    this._v.project(this.camera)

    const W = this.el.clientWidth || window.innerWidth
    const H = this.el.clientHeight || window.innerHeight
    const solta = perto || this._v.z > 1 || !Number.isFinite(this._v.x)
    let x = solta ? (q.lado < 0 ? W * 0.34 : W * 0.66) : (this._v.x * 0.5 + 0.5) * W
    let y = solta ? H - 150 : (-this._v.y * 0.5 + 0.5) * H

    // a borda de dentro do texto fica na âncora e ele cresce pra fora, então
    // o clamp é por borda, não pelo meio
    const l = this.balao.offsetWidth
    const h = this.balao.offsetHeight
    x = q.lado < 0
      ? Math.max(l + 12, Math.min(W - 12, x))
      : Math.max(12, Math.min(W - l - 12, x))
    y = Math.max(h / 2 + 92, Math.min(H - h / 2 - 24, y))

    this.balao.style.left = `${x}px`
    this.balao.style.top = `${y}px`
    this.balao.classList.toggle('solta', solta)
  }

  _fecha() {
    const d = this.balao
    this.balao = null
    this.quemAtual = null
    if (!d) return
    d.classList.add('saindo')
    setTimeout(() => d.remove(), 240)
  }

  _proximaEspera() {
    const [a, b] = ENTRE_CONVERSAS
    return a + this.rand() * (b - a)
  }

  limpa() {
    this.el.replaceChildren()
    this.balao = null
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
