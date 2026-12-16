/**
 * Controles de toque: o celular vira volante e pedaleira.
 *
 *   metade esquerda  volante de arrastar. O dedão encosta em qualquer lugar e
 *                    arrasta pro lado: quanto mais longe do ponto onde
 *                    encostou, mais o volante vira. Soltou, centra. Só UM dedo
 *                    manda no volante (o primeiro), então dois dedos não se
 *                    anulam nem brigam.
 *   direita          ACELERA, FREIO, MÃO (freio de mão) e SENTA O PÉ. O dedo
 *                    DESLIZA de um pro outro sem levantar: rolar do acelerador
 *                    pro freio e voltar, com o volante virado, é o tapinha que
 *                    atravessa o carro. SENTA O PÉ já acelera junto.
 *   topo direita     rádio, câmera e tela cheia (deita, onde dá). O ▶▶ de pular muda pra dentro da caixa
 *                    da ETAPA, que é do que ele fala.
 *
 * Não sabe nada do jogo: escreve só no `input._touch`, e o Input mistura com
 * teclado e controle. Os botões de ação chamam os mesmos ganchos das teclas.
 */

// Arraste do volante, em fração do lado menor da tela: dedão a essa distância
// do ponto onde encostou é volante cheio. A zona morta deixa o dedão descansar
// sem puxar o carro, e a curva amansa as correções pequenas.
export const TOQUE = {
  raio: 0.13,
  raioMin: 44,         // px: em tela pequena não pode virar tique nervoso
  zonaMorta: 0.07,
  curva: 1.3,
  vibra: 8,            // ms de tremidinha ao apertar um pedal
}

const PEDAIS = [
  // ordem = ordem no DOM; a grade do CSS põe cada um no lugar
  { id: 'mao', txt: 'MÃO', sub: '' },
  { id: 'boost', txt: 'SENTA', sub: 'O PÉ' },
  { id: 'freio', txt: 'FREIO', sub: '' },
  { id: 'acel', txt: 'ACELERA', sub: '' },
]

const ACOES = [
  { id: 'radio', txt: 'FM', titulo: 'trocar a rádio' },
  { id: 'camera', txt: 'CAM', titulo: 'trocar de câmera' },
  { id: 'tela', txt: '', titulo: 'tela cheia, deitado' },
]

// ícone de tela cheia: quatro cantos (emoji ⛶ não existe em todo celular)
const ICONE_TELA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" '
  + 'stroke-width="2.6" stroke-linecap="square"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg>'

/**
 * Em pé é o padrão. O botão de tela cheia some a barra do navegador e, onde
 * dá (Android), deita a tela; apertar de novo volta. O iPhone não tem tela
 * cheia pra página, então lá o botão nem aparece.
 */
function alternaTelaCheia() {
  if (document.fullscreenElement) {
    try { screen.orientation?.unlock?.() } catch { /* sem trava */ }
    document.exitFullscreen?.().catch(() => {})
    return
  }
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {})
}

/** É aparelho de toque? (`?toque=1` força, `?toque=0` desliga) */
export function ehToque() {
  const p = new URLSearchParams(location.search).get('toque')
  if (p === '1') return true
  if (p === '0') return false
  return matchMedia('(hover: none) and (pointer: coarse)').matches
}

export class ControlesToque {
  /**
   * `input` é o Input do jogo; `raiz` é onde o painel entra (o #hud, que
   * aparece e some junto com o resto).
   */
  constructor(input, raiz) {
    this.input = input
    this.ativo = false
    this.raiz = raiz
    this._volante = null          // { id, x0, y0 } do dedo que manda no volante
    this._dedos = new Map()       // pointerId → pedal sob o dedo (lado direito)
  }

  /** Monta o painel e passa a ouvir os dedos. Pode chamar de novo, não duplica. */
  liga() {
    if (this.ativo) return
    this.ativo = true
    document.body.classList.add('toque')

    const el = document.createElement('div')
    el.className = 'toque-painel'   // não 'toque': essa é a classe do body
    el.id = 'toque'

    // volante: a área inteira escuta, o trilho só aparece onde o dedão encostou
    const vol = document.createElement('div')
    vol.className = 'toque-volante'
    const trilho = document.createElement('div')
    trilho.className = 'toque-trilho'
    const bola = document.createElement('div')
    bola.className = 'toque-bola'
    trilho.append(bola)
    const dica = document.createElement('div')
    dica.className = 'toque-dica'
    dica.textContent = '◀ arrasta pra guiar ▶'
    vol.append(trilho, dica)

    const ped = document.createElement('div')
    ped.className = 'toque-pedais'
    this._botoes = {}
    for (const p of PEDAIS) {
      const b = document.createElement('div')
      b.className = 'toque-pedal toque-' + p.id
      b.dataset.pedal = p.id
      const t = document.createElement('b')
      t.textContent = p.txt
      b.append(t)
      if (p.sub) {
        const s = document.createElement('i')
        s.textContent = p.sub
        b.append(s)
      }
      ped.append(b)
      this._botoes[p.id] = b
    }

    const acoes = document.createElement('div')
    acoes.className = 'toque-acoes'
    for (const a of ACOES) {
      const b = document.createElement('button')
      b.className = 'toque-acao'
      b.tabIndex = -1
      b.title = a.titulo
      b.textContent = a.txt
      if (a.id === 'tela') {
        if (!document.fullscreenEnabled) continue
        b.innerHTML = ICONE_TELA
        b.classList.add('toque-tela')
        // tela cheia só pode ser pedida num clique (gesto completo), não no pointerdown
        b.addEventListener('click', () => { this._vibra(); alternaTelaCheia() })
        document.addEventListener('fullscreenchange', () => b.classList.toggle('on', !!document.fullscreenElement))
        acoes.append(b)
        continue
      }
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        e.stopPropagation()
        this._vibra()
        if (a.id === 'radio') this.input.onRadio?.()
        else this.input.onCamera?.(null)
      })
      acoes.append(b)
    }

    el.append(vol, ped, acoes)
    // o ▶▶ (com o nome de pra onde vai) sai do trilho, que some no celular em
    // pé, e entra na caixa da etapa
    const pula = document.getElementById('rota-pula')
    const caixaEtapa = this.raiz.querySelector('.hud-etapa')
    if (pula && caixaEtapa) caixaEtapa.append(pula)
    this.raiz.append(el)
    this.el = el
    this.elVolante = vol
    this.elTrilho = trilho
    this.elBola = bola
    this.elPedais = ped

    vol.addEventListener('pointerdown', (e) => this._volDesce(e))
    ped.addEventListener('pointerdown', (e) => this._pedDesce(e))
    // move/solta na janela: o dedo pode sair da área sem perder o controle
    addEventListener('pointermove', (e) => this._move(e), { passive: false })
    addEventListener('pointerup', (e) => this._sobe(e))
    addEventListener('pointercancel', (e) => this._sobe(e))
    // perdeu o foco (ligação, notificação): solta tudo
    addEventListener('blur', () => this.soltaTudo())
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.soltaTudo() })
    // menu de "copiar/salvar imagem" do toque longo não pode abrir no meio da curva
    el.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  soltaTudo() {
    this._volante = null
    this._dedos.clear()
    this._aplicaVolante(0)
    this._aplicaPedais()
    this.elTrilho?.classList.remove('on')
  }

  // ------------------------------------------------------------- volante

  _volDesce(e) {
    e.preventDefault()
    if (this._volante) return              // o segundo dedo não manda
    this._volante = { id: e.pointerId, x0: e.clientX, y0: e.clientY }
    // o trilho aparece centrado onde o dedão encostou
    const r = this.elVolante.getBoundingClientRect()
    this.elTrilho.style.left = (e.clientX - r.left) + 'px'
    this.elTrilho.style.top = (e.clientY - r.top) + 'px'
    this.elTrilho.style.setProperty('--raio', this._raio() + 'px')
    this.elTrilho.classList.add('on')
    this.el.classList.add('guiou')        // depois da primeira vez a dica some
    this._aplicaVolante(0)
  }

  _raio() {
    return Math.max(TOQUE.raioMin, Math.min(innerWidth, innerHeight) * TOQUE.raio)
  }

  _aplicaVolante(dx) {
    const raio = this._raio()
    const n = Math.max(-1, Math.min(1, dx / raio))
    const a = Math.abs(n)
    const v = a <= TOQUE.zonaMorta ? 0
      : Math.sign(n) * Math.pow((a - TOQUE.zonaMorta) / (1 - TOQUE.zonaMorta), TOQUE.curva)
    this.input._touch.steer = v
    if (this.elBola) this.elBola.style.transform = `translate(${n * raio}px, 0)`
  }

  // ------------------------------------------------------------- pedais

  _pedalEm(x, y) {
    const alvo = document.elementFromPoint(x, y)?.closest?.('.toque-pedal')
    return alvo ? alvo.dataset.pedal : null
  }

  _pedDesce(e) {
    e.preventDefault()
    const p = this._pedalEm(e.clientX, e.clientY)
    this._dedos.set(e.pointerId, p)
    if (p) this._vibra()
    this._aplicaPedais()
  }

  _aplicaPedais() {
    const t = this.input._touch
    const em = new Set(this._dedos.values())
    t.acel = em.has('acel') || em.has('boost')
    t.freio = em.has('freio')
    t.mao = em.has('mao')
    t.boost = em.has('boost')
    if (this._botoes) {
      for (const [id, b] of Object.entries(this._botoes)) b.classList.toggle('on', em.has(id))
    }
  }

  // ------------------------------------------------------------- comum

  _move(e) {
    if (this._volante && e.pointerId === this._volante.id) {
      e.preventDefault()
      this._aplicaVolante(e.clientX - this._volante.x0)
      return
    }
    if (this._dedos.has(e.pointerId)) {
      e.preventDefault()
      const antes = this._dedos.get(e.pointerId)
      // deslizou pra fora dos pedais: continua no último (o dedão escapa um
      // pouco da borda sem querer); só troca se cair em OUTRO pedal
      const p = this._pedalEm(e.clientX, e.clientY) ?? antes
      if (p !== antes) {
        this._dedos.set(e.pointerId, p)
        this._vibra()
        this._aplicaPedais()
      }
    }
  }

  _sobe(e) {
    if (this._volante && e.pointerId === this._volante.id) {
      this._volante = null
      this._aplicaVolante(0)
      this.elTrilho.classList.remove('on')
    }
    if (this._dedos.delete(e.pointerId)) this._aplicaPedais()
  }

  _vibra() {
    try { navigator.vibrate?.(TOQUE.vibra) } catch { /* sem vibração */ }
  }
}
