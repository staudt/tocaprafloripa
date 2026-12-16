import * as THREE from 'three'
import { CONVERSAS, ROTEIRO } from '../data/conversas.js'
import { REACOES, FALAS_DE_FORA } from '../data/reacoes.js'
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
 *
 * E por cima de tudo, as REAÇÕES: bateu, rodou, alguém quer racha, alguém
 * ficou brabo — a família larga o assunto e reage na hora. Se o assunto era
 * do roteiro, ele volta depois do susto.
 */

// Quem passa por cima de quem: uma reação só corta outra de prioridade menor.
// `espera` é quanto tempo a mesma reação fica sem se repetir; `chance` é pra
// o que acontece toda hora (derrapar, sentar o pé) não virar ladainha.
const REACAO = {
  acidente:         { prio: 6, espera: 0 },
  depoisDoAcidente: { prio: 5, espera: 0 },
  levouPancada:     { prio: 5, espera: 6 },
  brabo:            { prio: 4, espera: 8 },
  corredor:         { prio: 4, espera: 8 },
  ganhouRacha:      { prio: 4, espera: 0 },
  perdeuRacha:      { prio: 4, espera: 0 },
  batida:           { prio: 4, espera: 5 },
  braboDesistiu:    { prio: 3, espera: 0 },
  fechou:           { prio: 3, espera: 10 },
  raspao:           { prio: 3, espera: 8 },
  contramao:        { prio: 3, espera: 20 },
  desvirou:         { prio: 2, espera: 20, chance: 0.7 },
  guardrail:        { prio: 2, espera: 14, chance: 0.8 },
  obstaculo:        { prio: 3, espera: 10, chance: 0.85 },
  derrapada:        { prio: 2, espera: 16, chance: 0.6 },
  buzinaram:        { prio: 1, espera: 18, chance: 0.6 },
  apressado:        { prio: 2, espera: 30, chance: 0.75 },
  turbo:            { prio: 1, espera: 30, chance: 0.55 },
  foraDaPista:      { prio: 1, espera: 22, chance: 0.8 },
  // trocar de rádio é escolha, não susto: corta a conversa, mas nunca outra
  // reação (prio 1), e não repete a vinheta da mesma estação toda hora
  radio_chimarrao:  { prio: 1, espera: 25 },
  radio_minuano:    { prio: 1, espera: 25 },
  radio_ratoeira:   { prio: 1, espera: 25 },
  radio_desligado:  { prio: 1, espera: 25 },
}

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
const ENTRE_CONVERSAS = [12, 26]       // segundos de silêncio entre conversas (as reações não esperam)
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

    this.reagindo = 0                  // prioridade da reação em andamento (0 = nenhuma)
    this.reacao = null                 // qual reação está em andamento
    this.retoma = null                 // resto da conversa do roteiro, pra depois do susto
    this.ultima = {}                   // tipo -> quando reagiu por último
    this.agendadas = []                // [{ tipo, t }]
    this.relogio = 0
  }

  /**
   * Algo aconteceu na estrada. Se valer a pena, a família larga o assunto e
   * reage na hora. Devolve se reagiu.
   */
  reage(tipo) {
    const r = REACAO[tipo]
    const saco = REACOES[tipo]
    if (!r || !saco?.length) return false
    // girando o dial, a vinheta da estação nova passa por cima da anterior
    const outraRadio = tipo.startsWith('radio_') && this.reacao?.startsWith('radio_')
    if (!outraRadio && this.reagindo >= r.prio && (this.balao || this.fila.length)) return false
    if (this.relogio - (this.ultima[tipo] ?? -999) < r.espera) return false
    if (r.chance !== undefined && this.rand() > r.chance) return false
    this.ultima[tipo] = this.relogio

    // conversa do roteiro é a história: guarda o resto pra depois
    if (!this.reagindo && this.doRoteiro && this.fila.length) this.retoma = this.fila.slice()
    const c = this._saco('@' + tipo, saco).pop()
    // o susto corta a frase no meio: o balão velho some na hora, sem fade
    this.balao?.remove()
    this.balao = null
    this.quemAtual = null
    this.fila = c.falas.slice()
    this.reagindo = r.prio
    this.reacao = tipo
    this.doRoteiro = false
    this.espera = 0
    return true
  }

  /** reage daqui a `t` segundos (o "todo mundo bem?" depois do rodopio) */
  agenda(tipo, t) {
    this.agendadas.push({ tipo, t })
  }

  sincroniza(s) {
    this.proxRoteiro = 0
    while (this.proxRoteiro < this.roteiro.length && this.roteiro[this.proxRoteiro].s < s) {
      this.proxRoteiro++
    }
  }

  _saco(regiao, fonteDada = null) {
    if (!this.sacos[regiao]?.length) {
      const fonte = fonteDada ?? CONVERSAS[regiao] ?? CONVERSAS.qualquer ?? []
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
    this.relogio += dt
    for (let i = this.agendadas.length - 1; i >= 0; i--) {
      const a = this.agendadas[i]
      a.t -= dt
      if (a.t <= 0) { this.agendadas.splice(i, 1); this.reage(a.tipo) }
    }

    // ---- o roteiro manda: corta o que estiver rolando (menos um susto) ----
    if (this.proxRoteiro < this.roteiro.length && this.roteiro[this.proxRoteiro].s <= s) {
      const m = this.roteiro[this.proxRoteiro++]
      if (this.reagindo) {
        this.retoma = m.falas.slice()
      } else {
        this._fecha()
        this.fila = m.falas.slice()
        this.doRoteiro = true
        this.espera = 0
        this.tempo = 0
      }
    }

    if (this.balao) {
      this.tempo -= dt
      if (this.tempo <= 0) {
        this._fecha()
        // pausa curta entre falas da mesma conversa, longa entre conversas
        this.espera = this.fila.length ? ENTRE_FALAS : this._proximaEspera()
        if (!this.fila.length && this.reagindo) {
          // acabou o susto: volta pro assunto do roteiro, se tinha um
          this.reagindo = 0
          this.reacao = null
          if (this.retoma) {
            this.fila = this.retoma
            this.retoma = null
            this.doRoteiro = true
            this.espera = 1.2
          }
        }
      }
      else { this._posiciona(); return }
    }

    if (this.espera > 0) { this.espera -= dt; return }

    if (!this.fila.length) {
      const saco = this._saco(this._regiao(s, clima))
      const c = saco.pop()
      if (!c) return
      this.fila = c.falas.slice()
      this.doRoteiro = false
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
    // o clamp é por borda, não pelo meio. Entre a âncora e o texto ainda tem
    // os 26 px da linha-guia (.balao.esq/.dir no hud.css)
    const l = this.balao.offsetWidth + 26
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
    this.reagindo = 0
    this.reacao = null
    this.retoma = null
    this.agendadas.length = 0
  }
}

// Como cada um é chamado no balão: pelo carro que dirige.
const NOME_DE_FORA = {
  fusca: 'O DO FUSCA', brasilia: 'A DA BRASÍLIA', kombi: 'O DA KOMBI',
  chevette: 'O DO CHEVETTE', opala: 'O DO OPALA', caminhao: 'CAMINHONEIRO',
}
const MAX_DE_FORA = 2

/**
 * O que os outros motoristas gritam pela janela. O balão fica preso em cima
 * do carro de quem grita e anda com ele. Dois no máximo ao mesmo tempo, um
 * por carro.
 */
export class FalasDeFora {
  constructor({ el, camera, rand = Math.random }) {
    this.el = el
    this.camera = camera
    this.rand = rand
    this.ativas = []
    this.sacos = {}
    this._v = new THREE.Vector3()
  }

  _sorteia(chave, tipo) {
    const k = chave + ':' + tipo
    if (!this.sacos[k]?.length) {
      const fonte = (FALAS_DE_FORA[chave] ?? []).filter((f) =>
        typeof f === 'string' || !f.tipos || f.tipos.includes(tipo))
      this.sacos[k] = embaralha(fonte, this.rand)
    }
    const f = this.sacos[k].pop()
    return typeof f === 'string' ? f : f?.txt
  }

  /** `carro` é um carro do trânsito (precisa de .obj, .def e .vivo) */
  fala(carro, chave) {
    if (this.ativas.some((a) => a.carro === carro)) return false
    const txt = this._sorteia(chave, carro.def.id)
    if (!txt) return false
    if (this.ativas.length >= MAX_DE_FORA) this._tira(this.ativas[0])

    if (carro.obj.userData.alturaBalao === undefined) {
      const caixa = new THREE.Box3().setFromObject(carro.obj)
      carro.obj.userData.alturaBalao = caixa.max.y - carro.obj.position.y + 0.25
    }
    const div = document.createElement('div')
    div.className = 'balao fora'
    const b = document.createElement('b')
    b.className = 'balao-quem'
    b.textContent = NOME_DE_FORA[carro.def.id] ?? 'MOTORISTA'
    div.append(b, document.createTextNode(txt))
    this.el.appendChild(div)
    this.ativas.push({ carro, div, tempo: 1.6 + txt.length * 0.05 })
    return true
  }

  _tira(a) {
    const i = this.ativas.indexOf(a)
    if (i >= 0) this.ativas.splice(i, 1)
    a.div.classList.add('saindo')
    setTimeout(() => a.div.remove(), 240)
  }

  update(dt) {
    for (const a of [...this.ativas]) {
      a.tempo -= dt
      if (a.tempo <= 0 || !a.carro.vivo) this._tira(a)
    }
  }

  /** chamado depois do render, com a câmera já no lugar */
  posiciona() {
    const W = this.el.clientWidth || window.innerWidth
    const H = this.el.clientHeight || window.innerHeight
    for (const a of this.ativas) {
      const o = a.carro.obj
      this._v.set(0, o.userData.alturaBalao ?? 1.8, 0)
      o.localToWorld(this._v)
      const longe = this._v.distanceTo(this.camera.position)
      this._v.project(this.camera)
      const some = this._v.z > 1 || longe > 140 || !Number.isFinite(this._v.x)
      a.div.style.visibility = some ? 'hidden' : 'visible'
      if (some) continue
      const w = a.div.offsetWidth, h = a.div.offsetHeight
      const x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, (this._v.x * 0.5 + 0.5) * W))
      const y = Math.max(h + 92, Math.min(H - 24, (-this._v.y * 0.5 + 0.5) * H))
      a.div.style.left = `${x}px`
      a.div.style.top = `${y}px`
    }
  }

  limpa() {
    for (const a of this.ativas) a.div.remove()
    this.ativas.length = 0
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
