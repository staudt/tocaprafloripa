import * as THREE from 'three'
import { DS } from './track.js'
import { rnd } from './geo.js'

/**
 * Transforma a Track em malhas: asfalto, acostamento e terreno.
 * O asfalto é uma fita com UV ao longo de s — a faixa é textura rolando em UV,
 * nunca geometria, então não cintila.
 * A malha é fatiada em pedaços de CHUNK metros, com uma estação de sobreposição
 * pra costurar, e cada pedaço vira um Mesh (frustum culling de graça).
 */

const CHUNK = 600
const NPTS = 14              // pontos de controle do chão por estação (7 de cada lado)
const LARG_CHAO = 620        // vai longe e vira coxilha, pra não aparecer a borda
const COR_FORRO = '#5a5c45'  // terra apagada do forro que fica embaixo de tudo
const FUNDO_FORRO = 10       // m abaixo da pista mais baixa da etapa
const ALTURA_MORROS = 46     // m, crista dos morros no anel de fora

// ---------------------------------------------------------------- texturas

function texturaFaixas({ fundo = '#3f3a4c', linha = '#f6f1e6', faixas = 3 }) {
  const W = 256, H = 256
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = fundo; c.fillRect(0, 0, W, H)
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
    c.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }
  const lw = Math.max(2, W * 0.013)
  c.fillStyle = linha
  c.fillRect(W * 0.035, 0, lw, H)
  c.fillRect(W * 0.965 - lw, 0, lw, H)
  for (let i = 1; i < faixas; i++) {
    const u = W * (0.035 + (0.93 * i) / faixas)
    c.fillRect(u - lw / 2, 0, lw, H * 0.4)
  }
  return finaliza(cv)
}

function texturaTerra() {
  const W = 256, H = 256
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = '#9c6c47'; c.fillRect(0, 0, W, H)
  for (let i = 0; i < 1100; i++) {
    const a = Math.random() * 0.22
    c.fillStyle = Math.random() > 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,222,172,${a})`
    c.fillRect(Math.random() * W, Math.random() * H, 6 + Math.random() * 44, 2 + Math.random() * 4)
  }
  c.fillStyle = 'rgba(0,0,0,0.14)'
  c.fillRect(W * 0.26, 0, W * 0.11, H)
  c.fillRect(W * 0.62, 0, W * 0.11, H)
  return finaliza(cv)
}

function finaliza(cv) {
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = THREE.ClampToEdgeWrapping
  t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---------------------------------------------------------------- zonas

export function zonaEm(etapa, s) {
  const z = etapa.zonas
  for (let i = 0; i < z.length; i++) if (s < z[i].ate) return z[i]
  return z[z.length - 1]
}

const _cA = new THREE.Color(), _cB = new THREE.Color()
const AREIA = new THREE.Color('#e3cf9f')

/** cor do chão com transição suave entre zonas vizinhas */
function corTerreno(etapa, s, out) {
  const z = etapa.zonas
  let i = 0
  while (i < z.length - 1 && s >= z[i].ate) i++
  out.set(z[i].chao)
  const ini = i === 0 ? 0 : z[i - 1].ate
  const FADE = 160
  if (i > 0 && s - ini < FADE) {
    _cB.set(z[i - 1].chao)
    out.lerp(_cB, 1 - (s - ini) / FADE)
  }
  return out
}

// ---------------------------------------------------------------- relevo

/** Quanto uma zona vale perto da fronteira: mistura suave com a vizinha, pra não virar degrau. */
const FADE_ZONA = 260
function mistura(etapa, s, campo, padrao) {
  const z = etapa.zonas
  let i = 0
  while (i < z.length - 1 && s >= z[i].ate) i++
  const v = (k) => z[k][campo] ?? padrao
  const suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
  if (i > 0 && s - z[i - 1].ate < FADE_ZONA) {
    return v(i - 1) + (v(i) - v(i - 1)) * suave((s - z[i - 1].ate + FADE_ZONA) / (2 * FADE_ZONA))
  }
  if (i < z.length - 1 && z[i].ate - s < FADE_ZONA) {
    return v(i) + (v(i + 1) - v(i)) * suave((s - (z[i].ate - FADE_ZONA)) / (2 * FADE_ZONA))
  }
  return v(i)
}

/** ondulação suave do terreno (m), diferente de cada lado (0 = esq, 1 = dir) */
const relevo = (s, lado) =>
  Math.sin(s * 0.0017 + lado * 2.1) * 3.4 +
  Math.sin(s * 0.00061 + lado * 5.7) * 9.0 +
  Math.sin(s * 0.0043 + lado * 1.3) * 1.1

/**
 * Morros do fundo, 0..1: cristas arredondadas, mais altas e mais estreitas que o
 * relevo comum, pra recortar o horizonte. Só mexem nos anéis de fora do chão.
 */
const morros = (s, lado) => {
  const a = Math.sin(s * 0.0029 + lado * 1.9) * 0.5 + 0.5
  const b = Math.sin(s * 0.0071 + lado * 4.3 + 1.2) * 0.5 + 0.5
  return Math.pow(a, 2.2) * (0.55 + 0.45 * b)
}

/**
 * Pontos de controle do chão de um lado da pista: [distância lateral, desnível].
 * O desnível é relativo à altura do eixo da pista (Y). É a única fonte de verdade
 * do terreno: a malha do chão e `alturaDoChao` leem daqui.
 *
 * Do lado de dentro de uma curva fechada, os desvios de 600 m passam do centro da
 * curva e a malha se dobra (vira uma lasca comprida no horizonte). Então, dali pra
 * fora, o chão é espremido pra caber em ~70 % do raio, e o morro encolhe junto.
 */
function perfilChao(track, s, hw, lado, k, Y) {
  const etapa = track.etapa
  const zona = zonaEm(etapa, s)
  const ac = zona.acostamento ?? 4.5
  const rel = relevo(s, lado) * mistura(etapa, s, 'relevo', 1)
  const mor = morros(s, lado) * mistura(etapa, s, 'morros', 0.5) * ALTURA_MORROS
  const o = hw + ac
  // pista dupla: o chão fica chato até depois da pista contrária
  const cm = lado === 0 ? contramaoEm(track, s) : null
  const plano = cm ? Math.max(30, cm.fora + 6 - o) : 30
  const pts = [
    [hw, 0],
    [o, -0.16],
    [o + plano, cm ? -0.16 : rel * 0.22],
    [o + 170, rel * 1.5 + mor * 0.06],
    [o + 330, rel * 2.6 + mor * 0.3],
    [LARG_CHAO, rel * 4.2 + mor],
  ]
  const dentro = lado === 1 ? k > 0 : k < 0
  const d0 = o + plano
  // por dentro da curva o chão encolhe pra não cruzar o próprio miolo; e se outro
  // trecho da pista (a volta de um grampo, por exemplo) passa ali do lado, ele para
  // na metade do caminho, senão a coxilha de um sobe por cima da estrada do outro
  let dmax = LARG_CHAO
  if (dentro && Math.abs(k) > 1e-5) dmax = Math.max(0.7 / Math.abs(k), d0 + 12)
  const divisa = folgaLateral(track, s, lado)
  dmax = Math.min(dmax, Math.max(d0 + 12, divisa.folga))
  {
    const g = Math.min(1, (dmax - d0) / (LARG_CHAO - d0))
    if (g < 1) {
      const hg = Math.pow(g, 0.75)
      for (let i = 3; i < pts.length; i++) {
        pts[i][0] = d0 + (pts[i][0] - d0) * g
        pts[i][1] *= hg
      }
    }
  }
  // na divisa a borda desce pra baixo do outro trecho: quem fica mais alto termina
  // em barranco, sem beirada solta no ar
  if (divisa.yOutro !== null) {
    const ult = pts[pts.length - 1]
    ult[1] = Math.min(ult[1], divisa.yOutro - Y - 4)
  }
  return comAgua(pts, track, s, lado, Y)
}

// ---- folga lateral: até onde o chão de um trecho vai antes de virar chão de outro ----
//
// Um mapa grosso do mundo diz, pra cada célula, qual ponto da pista é o mais
// perto (transformada de distância com rótulo). O chão de um trecho anda pro lado
// até cair numa célula que é "de outro trecho" — ali é a divisa, e ele para. Assim
// dois trechos que passam perto (grampo, laço, volta) nunca botam coxilha um em
// cima da estrada do outro.

const PASSO_FOLGA = 10       // m entre as amostras da pista
const CELULA_FOLGA = 16      // m de lado de cada célula do mapa
const PASSO_LADO = 12        // m entre os testes indo pro lado
const _cacheFolga = new WeakMap()

function mapaDeDono(track) {
  let m = _cacheFolga.get(track)
  if (m) return m
  const n = Math.floor(track.comprimento / PASSO_FOLGA) + 1
  const xs = new Float32Array(n), zs = new Float32Array(n)
  const fr = {}
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < n; i++) {
    track.getFrame(i * PASSO_FOLGA, fr)
    xs[i] = fr.x; zs[i] = fr.z
    x0 = Math.min(x0, fr.x); x1 = Math.max(x1, fr.x)
    z0 = Math.min(z0, fr.z); z1 = Math.max(z1, fr.z)
  }
  const borda = LARG_CHAO + 40
  x0 -= borda; z0 -= borda; x1 += borda; z1 += borda
  const W = Math.ceil((x1 - x0) / CELULA_FOLGA) + 1, H = Math.ceil((z1 - z0) / CELULA_FOLGA) + 1
  const dono = new Int32Array(W * H).fill(-1)
  const dist = new Float32Array(W * H).fill(Infinity)
  const cx = (i) => x0 + i * CELULA_FOLGA, cz = (j) => z0 + j * CELULA_FOLGA
  const prova = (k, i, j, a) => {
    const d = Math.hypot(cx(i) - xs[a], cz(j) - zs[a])
    if (d < dist[k]) { dist[k] = d; dono[k] = a }
  }
  // semeia: cada amostra marca a célula dela e as vizinhas
  for (let a = 0; a < n; a++) {
    const i = Math.round((xs[a] - x0) / CELULA_FOLGA), j = Math.round((zs[a] - z0) / CELULA_FOLGA)
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj
      if (ii >= 0 && jj >= 0 && ii < W && jj < H) prova(jj * W + ii, ii, jj, a)
    }
  }
  // duas passadas (ida e volta) espalhando o dono dos vizinhos
  const passa = (ini, fim, passo) => {
    for (let j = ini.j; j !== fim.j; j += passo) {
      for (let i = ini.i; i !== fim.i; i += passo) {
        const k = j * W + i
        for (const [di, dj] of [[-passo, 0], [0, -passo], [-passo, -passo], [passo, -passo]]) {
          const ii = i + di, jj = j + dj
          if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue
          const a = dono[jj * W + ii]
          if (a >= 0) prova(k, i, j, a)
        }
      }
    }
  }
  passa({ i: 0, j: 0 }, { i: W, j: H }, 1)
  passa({ i: W - 1, j: H - 1 }, { i: -1, j: -1 }, -1)
  m = { dono, W, H, x0, z0, memo: new Map() }
  _cacheFolga.set(track, m)
  return m
}

/**
 * Até quantos metros pro lado o chão de `s` pode ir sem entrar no chão de outro
 * trecho (`folga`), e a altura da pista desse outro trecho (`yOutro`, ou null).
 */
function folgaLateral(track, s, lado) {
  const m = mapaDeDono(track)
  const chave = Math.round(s / 5) * 2 + lado
  const lembrado = m.memo.get(chave)
  if (lembrado !== undefined) return lembrado
  const fr = track.getFrame(s)
  const sx = lado === 1 ? fr.rightX : -fr.rightX, sz = lado === 1 ? fr.rightZ : -fr.rightZ
  let folga = LARG_CHAO, yOutro = null
  for (let d = PASSO_LADO * 2; d <= LARG_CHAO; d += PASSO_LADO) {
    const i = Math.round((fr.x + sx * d - m.x0) / CELULA_FOLGA)
    const j = Math.round((fr.z + sz * d - m.z0) / CELULA_FOLGA)
    if (i < 0 || j < 0 || i >= m.W || j >= m.H) break
    const a = m.dono[j * m.W + i]
    if (a < 0) continue
    // o dono é "a gente" se estiver por perto em s; na quina de curva fechada a
    // célula pode cair num vizinho de s, então a tolerância cresce com o desvio
    if (Math.abs(a * PASSO_FOLGA - s) > 60 + d * 0.5) {
      folga = d - PASSO_LADO / 2   // na divisa: as bordas dos dois se encontram
      yOutro = track.getFrame(a * PASSO_FOLGA).y
      break
    }
  }
  const r = { folga, yOutro }
  m.memo.set(chave, r)
  return r
}

/** altura do perfil (relativa) num desvio d qualquer */
function alturaNoPerfil(pts, d) {
  if (d <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    if (d <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
      return y0 + ((y1 - y0) * (d - x0)) / Math.max(1e-6, x1 - x0)
    }
  }
  return pts[pts.length - 1][1]
}

/**
 * Enfia dois pontos a mais no perfil (sempre: a malha conta com NPTS fixo).
 * Sem água eles caem no meio de trechos retos e não mudam nada. Com água viram
 * a beira (um tico acima do espelho) e o pé do barranco, e daí pra fora o chão
 * afunda — o plano d'água, que é chato no mundo, aparece por cima.
 */
function comAgua(pts, track, s, lado, Y) {
  const a = aguaNoLado(track, s, lado)
  let extras
  if (a) {
    const nivelRel = a.agua.nivel - Y
    const fundo = nivelRel - FUNDO_AGUA
    const off = Math.max(pts[1][0] + 2, a.off)
    const b0 = alturaNoPerfil(pts, off), b1 = alturaNoPerfil(pts, off + MARGEM_AGUA)
    const w = a.peso
    extras = [
      [off, b0 + (nivelRel + ACIMA_AGUA - b0) * w, !!a.agua.praia && w > 0.5],
      [off + MARGEM_AGUA, b1 + (fundo - b1) * w, false],
    ]
    // o chão seco entre o acostamento e a beira desce em rampa até a água,
    // senão um barranco esconde o lago de quem passa (a pista costuma ficar acima)
    const x1 = pts[1][0], y1 = pts[1][1], yb = nivelRel + ACIMA_AGUA
    for (let i = 2; i < pts.length; i++) {
      if (pts[i][0] > off + MARGEM_AGUA) pts[i][1] += (fundo - pts[i][1]) * w
      else if (pts[i][0] > off) pts[i][0] = off - 0.5          // não atravessa a beira
      if (pts[i][0] < off) {
        const u = (pts[i][0] - x1) / Math.max(1, off - x1)
        const rampa = y1 + (yb - y1) * Math.min(1, u)
        pts[i][1] += (Math.min(pts[i][1], rampa) - pts[i][1]) * w
      }
    }
    // areia: o pedaço seco antes da beira também é praia
    if (a.agua.praia && w > 0.5) {
      for (const p of pts) if (p[0] > off - 40 && p[0] < off) p[2] = true
    }
  } else {
    const m = (i, f) => [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
      pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
    extras = [m(2, 0.33), m(2, 0.66)]
  }
  const todos = pts.concat(extras).sort((p, q) => p[0] - q[0])
  for (let i = 1; i < todos.length; i++) {
    if (todos[i][0] <= todos[i - 1][0]) todos[i][0] = todos[i - 1][0] + 0.25
  }
  return todos
}

/**
 * Altura do terreno (m) em (s, lateral) RELATIVA à altura do eixo da pista, ou
 * seja, 0 em cima do asfalto. Quem assenta cenário no chão soma isto ao `fr.y`.
 * `lateral` < 0 é a esquerda, > 0 a direita (mesma convenção do cenário).
 */
export function alturaDoChao(track, etapa, s, lateral) {
  const d = Math.abs(lateral)
  track.getFrame(s, _frChao)
  const pts = perfilChao(track, s, track.meiaLargura(s), lateral < 0 ? 0 : 1,
    track.curvaturaEm(s), _frChao.y)
  if (d <= pts[0][0]) return 0
  return alturaNoPerfil(pts, d)
}
const _frChao = {}

/** Pontos de controle do chão de um lado ([desvio, altura relativa]), pra ferramenta de conferência. */
export function perfilDoChao(track, s, lado) {
  const fr = track.getFrame(s)
  return perfilChao(track, s, track.meiaLargura(s), lado, track.curvaturaEm(s), fr.y)
}

// ---------------------------------------------------------------- águas

/*
 * Lago, rio e mar são dado da etapa:
 *   aguas: [{ nome, lado: 'esq'|'dir', de, ate, off, largura, tipo, praia, rampa }]
 *   off     distância do eixo até a beira; número ou [[s, off], ...] (beira que vai e vem)
 *   largura até onde vai o espelho (pode passar muito do chão, vira horizonte)
 *   tipo    'lago' | 'rio' | 'mar' — só muda a tinta
 * O espelho d'água é chato: fica no nível da pista mais baixa do trecho, menos
 * um pouco. O chão daquele lado afunda depois da beira, com rampa nas pontas.
 */
const MARGEM_AGUA = 7        // m de barranco entre a beira e o fundo
const FUNDO_AGUA = 3.2       // m abaixo do espelho, onde o chão para
const ACIMA_AGUA = 0.35      // a beira fica um tico acima d'água
const ABAIXO_PISTA = 1.4     // m entre a pista mais baixa do trecho e o espelho
const COLUNAS_AGUA = 5       // vértices de través na fita d'água

const TINTA_AGUA = {
  rio: [1.0, 0.9, 0.74],     // Guaíba, Lagoa dos Patos: barrento
  lago: [0.9, 0.98, 0.96],
  mar: [0.78, 0.96, 1.08],
}

const _cacheAguas = new WeakMap()

/** águas da etapa com o nível de mundo já resolvido */
export function aguasDe(track) {
  let lista = _cacheAguas.get(track)
  if (lista) return lista
  const fr = {}
  lista = (track.etapa.aguas ?? []).map((a) => {
    let minY = Infinity
    const de = Math.max(0, a.de), ate = Math.min(track.comprimento, a.ate)
    for (let s = de; s <= ate; s += 16) { track.getFrame(s, fr); minY = Math.min(minY, fr.y) }
    return {
      ...a, ladoN: a.lado === 'esq' ? 0 : 1, rampa: a.rampa ?? 180,
      nivel: minY - (a.abaixo ?? ABAIXO_PISTA),
    }
  })
  _cacheAguas.set(track, lista)
  return lista
}

function offAgua(a, s) {
  if (typeof a.off === 'number') return a.off
  const p = a.off
  if (s <= p[0][0]) return p[0][1]
  for (let i = 1; i < p.length; i++) {
    if (s <= p[i][0]) {
      const t = (s - p[i - 1][0]) / (p[i][0] - p[i - 1][0])
      const u = t * t * (3 - 2 * t)
      return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u
    }
  }
  return p[p.length - 1][1]
}

/** a água mais forte daquele lado em s, com o peso da rampa (0..1) */
function aguaNoLado(track, s, lado) {
  let melhor = null
  for (const a of aguasDe(track)) {
    if (a.ladoN !== lado || s < a.de || s > a.ate) continue
    let t = Math.min((s - a.de) / a.rampa, (a.ate - s) / a.rampa)
    t = Math.max(0, Math.min(1, t))
    const peso = t * t * (3 - 2 * t)
    if (!melhor || peso > melhor.peso) melhor = { agua: a, peso, off: offAgua(a, s) }
  }
  return melhor && melhor.peso > 0.001 ? melhor : null
}

/**
 * Se (s, lateral) cai dentro d'água, devolve o nível do espelho relativo à
 * pista (o mesmo referencial de `alturaDoChao`). Senão, null.
 */
export function aguaEm(track, s, lateral) {
  const a = aguaNoLado(track, s, lateral < 0 ? 0 : 1)
  if (!a || a.peso < 0.5 || Math.abs(lateral) < a.off + MARGEM_AGUA * 0.4) return null
  track.getFrame(s, _frChao)
  return a.agua.nivel - _frChao.y
}

/** Espelhos d'água: uma fita chata por água, pintada pela tinta do tipo. */
function constroiAguas(track, mat) {
  const saida = []
  const fr = {}
  const PASSO = 12
  for (const a of aguasDe(track)) {
    const pos = [], col = [], idx = []
    const sinal = a.ladoN === 0 ? -1 : 1
    const tinta = TINTA_AGUA[a.tipo ?? 'lago'] ?? TINTA_AGUA.lago
    const larg = a.largura ?? 1200
    let k = 0
    const de = Math.max(0, a.de), ate = Math.min(track.comprimento - 1, a.ate)
    for (let s = de; s <= ate + PASSO - 1; s += PASSO, k++) {
      const ss = Math.min(s, ate)
      track.getFrame(ss, fr)
      const ini = offAgua(a, ss)
      let fim = ini + larg
      // lado de dentro da curva: não passa do centro, senão a fita se dobra
      const kk = fr.curvatura
      if ((sinal > 0 ? kk > 0 : kk < 0) && Math.abs(kk) > 1e-5) {
        fim = Math.min(fim, Math.max(ini + 40, 0.85 / Math.abs(kk)))
      }
      // colunas: um fio claro na beira (a marolinha), perto mais escuro, longe pega o céu
      const laterais = [ini, ini + MARGEM_AGUA + 2, ini + MARGEM_AGUA + 5, ini + (fim - ini) * 0.2, fim]
      const brilho = [1.35, 1.15, 0.66, 0.74, 0.92]
      const onda = 1 + Math.sin(ss * 0.031) * 0.05 + Math.sin(ss * 0.0113 + 1.7) * 0.05
      for (let q = 0; q < COLUNAS_AGUA; q++) {
        const d = laterais[q] * sinal
        pos.push(fr.x + fr.rightX * d, a.nivel, fr.z + fr.rightZ * d)
        const b = brilho[q] * (q > 1 ? onda : 1)
        col.push(tinta[0] * b, tinta[1] * b, tinta[2] * b)
      }
      if (k > 0) {
        const b = k * COLUNAS_AGUA, p = b - COLUNAS_AGUA
        for (let q = 0; q < COLUNAS_AGUA - 1; q++) {
          if (sinal > 0) idx.push(p + q, p + q + 1, b + q, p + q + 1, b + q + 1, b + q)
          else idx.push(p + q, b + q, p + q + 1, p + q + 1, b + q, b + q + 1)
        }
      }
      if (ss === ate) break
    }
    const m = malha({ pos, col, idx }, mat, false)
    if (m) { m.name = 'agua:' + (a.nome ?? a.tipo); saida.push(m) }
  }
  return saida
}

/**
 * Cor do espelho d'água: reflete o horizonte, puxado pra um fundo frio. As
 * tintas por vértice (rio barrento, mar azul) multiplicam por cima.
 */
const FUNDO_FRIO = new THREE.Color('#1f6f96')
const _hsl = {}
export function corDaAgua(paleta, out) {
  out.copy(paleta.horizonte).lerp(paleta.baixo, 0.2).lerp(FUNDO_FRIO, 0.62)
  // a água escurece junto com o dia, mas guarda um pouco do céu
  out.getHSL(_hsl)
  out.setHSL(_hsl.h, Math.min(1, _hsl.s * 1.25), _hsl.l * (0.55 + 0.45 * Math.min(1, paleta.luzI / 2)))
  return out
}

// ---------------------------------------------------------------- tracejado

const TRACO = 3.6           // m de linha pintada
const TRACO_CADA = 9        // m entre o começo de um traço e o do outro
const TRACO_LARG = 0.17

/**
 * As linhas tracejadas entre as faixas, de s0 a s1. Cada zona diz quantas
 * faixas tem (`faixas`); as divisas ficam onde o trânsito as espera:
 * −hw + 2·hw·i/n. Terra não tem pintura.
 */
function tracejado(track, etapa, s0, s1) {
  const d = { pos: [], idx: [] }
  const a = {}, b = {}
  const w = TRACO_LARG / 2
  for (let s = Math.ceil(s0 / TRACO_CADA) * TRACO_CADA; s < s1; s += TRACO_CADA) {
    const z = zonaEm(etapa, s)
    const n = z.faixas ?? 3
    if (z.terra || n < 2) continue
    const se = Math.min(s + TRACO, track.comprimento)
    track.getFrame(s, a)
    track.getFrame(se, b)
    const hwA = track.meiaLargura(s), hwB = track.meiaLargura(se)
    for (let i = 1; i < n; i++) {
      const xA = -hwA + (2 * hwA * i) / n
      const xB = -hwB + (2 * hwB * i) / n
      const v = d.pos.length / 3
      for (const [f, x] of [[a, xA], [b, xB]]) {
        d.pos.push(f.x + f.rightX * (x - w), f.y + 0.012, f.z + f.rightZ * (x - w))
        d.pos.push(f.x + f.rightX * (x + w), f.y + 0.012, f.z + f.rightZ * (x + w))
      }
      d.idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
    }
  }
  return d
}

// ---------------------------------------------------------------- pista contrária

/*
 * Pista dupla: a zona pode ter `contramao: { canteiro, faixas, densidade, ritmo }`.
 * A pista do outro sentido fica à esquerda, do outro lado do canteiro, com a
 * mesma largura da nossa. É só paisagem: ninguém bate em quem vem de lá.
 */

/** geometria da pista contrária em s, ou null se a zona não tem */
export function contramaoEm(track, s) {
  const z = zonaEm(track.etapa, s)
  if (!z.contramao) return null
  const hw = track.meiaLargura(s)
  const ac = z.acostamento ?? 4.5
  const meia = z.contramao.meiaLargura ?? hw
  const dentro = hw + ac + (z.contramao.canteiro ?? 4)
  return {
    ...z.contramao,
    dentro,                         // borda perto do canteiro (desvio positivo)
    fora: dentro + meia * 2,        // borda de fora
    centro: dentro + meia,
    meia,
  }
}

function constroiContramao(track, matPorFaixas) {
  const asf = { pos: [], uv: [], idx: [] }
  const fr = {}
  const saida = []
  let k = 0
  let nFaixas = 2
  const fecha = () => {
    const m = malha(asf, matPorFaixas(nFaixas), true)
    if (m) { m.renderOrder = 1; m.name = 'contramao'; saida.push(m) }
    asf.pos = []; asf.uv = []; asf.idx = []; k = 0
  }
  for (let s = 0; s <= track.comprimento; s += DS) {
    const cm = contramaoEm(track, s)
    if (!cm) { fecha(); continue }
    if ((cm.faixas ?? 2) !== nFaixas && asf.pos.length) {
      // outra quantidade de faixas: fecha o pedaço e começa outro com a textura certa
      const ultP = asf.pos.slice(-6), ultU = asf.uv.slice(-4)
      fecha()
      asf.pos.push(...ultP); asf.uv.push(...ultU); k = 1
    }
    nFaixas = cm.faixas ?? 2
    if (asf.pos.length / 3 > 4000) {
      // pedaço cheio: fecha e começa outro repetindo a última estação (costura)
      const ultP = asf.pos.slice(-6), ultU = asf.uv.slice(-4)
      fecha()
      asf.pos.push(...ultP); asf.uv.push(...ultU); k = 1
    }
    track.getFrame(s, fr)
    const y = fr.y - 0.16 + 0.03
    const a = -cm.fora, b = -cm.dentro
    asf.pos.push(fr.x + fr.rightX * a, y, fr.z + fr.rightZ * a, fr.x + fr.rightX * b, y, fr.z + fr.rightZ * b)
    // de trás pra frente pra quem vem: a textura corre ao contrário, igual
    const v = -s / 9
    asf.uv.push(0, v, 1, v)
    if (k > 0) {
      const q = k * 2, p = q - 2
      asf.idx.push(p, p + 1, q, p + 1, q + 1, q)
    }
    k++
  }
  fecha()
  return saida
}

// ---------------------------------------------------------------- construção

export function constroiPista(track, etapa) {
  const grupo = new THREE.Group()
  grupo.name = 'pista'

  // A textura do asfalto só tem as linhas de borda: quantas faixas há muda de
  // zona pra zona (2 no centro, 5 na Freeway), então o tracejado entre elas é
  // geometria, desenhada abaixo com o número de faixas de cada trecho.
  const texAsf = texturaFaixas({ fundo: '#413c4e', linha: '#f6f1e6', faixas: 1 })
  const texTerra = texturaTerra()
  const matAsfalto = new THREE.MeshLambertMaterial({ map: texAsf })
  const matTerra = new THREE.MeshLambertMaterial({ map: texTerra })
  const matChao = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const matAcost = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  // tracejado: puxado pra frente no teste de profundidade, pra não brigar com o asfalto
  const matFaixa = new THREE.MeshLambertMaterial({
    color: 0xf6f1e6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  })

  const rand = rnd(etapa.semente ?? 7)
  const fr = {}
  const cor = new THREE.Color()

  const nEstacoes = track.n - 1
  const porChunk = Math.max(2, Math.round(CHUNK / DS))
  const nChunks = Math.ceil(nEstacoes / porChunk)

  for (let ic = 0; ic < nChunks; ic++) {
    const i0 = Math.max(0, ic * porChunk - 1)   // -1 costura com o pedaço anterior
    const i1 = Math.min(nEstacoes, (ic + 1) * porChunk)
    if (i1 - i0 < 2) continue

    const asf = { pos: [], uv: [], idx: [] }
    const aco = { pos: [], col: [], idx: [] }
    const cha = { pos: [], col: [], idx: [] }

    const zona = zonaEm(etapa, (i0 + 1) * DS)
    let k = 0

    for (let i = i0; i <= i1; i++, k++) {
      const s = i * DS
      const z = zonaEm(etapa, s)
      track.getFrame(s, fr)
      const hw = track.meiaLargura(s)
      const ac = z.acostamento ?? 4.5
      const rx = fr.rightX, rz = fr.rightZ
      const X = fr.x, Y = fr.y, Z = fr.z

      // -------- asfalto --------
      asf.pos.push(X - rx * hw, Y, Z - rz * hw, X + rx * hw, Y, Z + rz * hw)
      const v = s / (zona.terra ? 14 : 9)
      asf.uv.push(0, v, 1, v)
      if (k > 0) {
        const b = k * 2, p = b - 2
        asf.idx.push(p, p + 1, b, p + 1, b + 1, b)
      }

      // -------- acostamento --------
      corTerreno(etapa, s, cor); cor.offsetHSL(0, -0.06, -0.05)
      const o = hw + ac
      aco.pos.push(
        X - rx * hw, Y - 0.01, Z - rz * hw,
        X - rx * o, Y - 0.16, Z - rz * o,
        X + rx * hw, Y - 0.01, Z + rz * hw,
        X + rx * o, Y - 0.16, Z + rz * o,
      )
      for (let q = 0; q < 4; q++) aco.col.push(cor.r, cor.g, cor.b)
      if (k > 0) {
        const b = k * 4, p = b - 4
        // esquerda: interno(0) -> externo(1), ordem invertida pra normal pra cima
        aco.idx.push(p + 1, p + 0, b + 1, p + 0, b + 0, b + 1)
        // direita: interno(2) -> externo(3)
        aco.idx.push(p + 2, p + 3, b + 2, p + 3, b + 3, b + 2)
      }

      // -------- chão --------
      corTerreno(etapa, s, cor)
      const esq = perfilChao(track, s, hw, 0, fr.curvatura, Y)
      const dir = perfilChao(track, s, hw, 1, fr.curvatura, Y)
      // da borda de fora pra dentro à esquerda, depois de dentro pra fora à direita
      const pts = [
        ...esq.slice(1).reverse().map(([d, h, areia]) => [-d, Y + h, areia]),
        ...dir.slice(1).map(([d, h, areia]) => [d, Y + h, areia]),
      ]
      for (const [off, yy, areia] of pts) {
        cha.pos.push(X + rx * off, yy, Z + rz * off)
        const d = 1 + (rand() - 0.5) * 0.09
        const c = areia ? AREIA : cor
        cha.col.push(c.r * d, c.g * d, c.b * d)
      }
      if (k > 0) {
        const b = k * NPTS, p = b - NPTS
        for (let q = 0; q < NPTS - 1; q++) {
          cha.idx.push(p + q, p + q + 1, b + q, p + q + 1, b + q + 1, b + q)
        }
      }
    }

    const trc = tracejado(track, etapa, i0 * DS, i1 * DS)
    const trcMesh = malha(trc, matFaixa, false)
    if (trcMesh) { trcMesh.renderOrder = 2; grupo.add(trcMesh) }

    const asfMesh = malha(asf, zona.terra ? matTerra : matAsfalto, true)
    if (asfMesh) { asfMesh.renderOrder = 1; grupo.add(asfMesh) }
    const acoMesh = malha(aco, matAcost, false)
    if (acoMesh) grupo.add(acoMesh)
    const chaMesh = malha(cha, matChao, false)
    if (chaMesh) { chaMesh.renderOrder = 0; grupo.add(chaMesh) }
  }

  // -------- pista do outro sentido, onde a estrada é dupla --------
  // a do outro lado tem a sua quantidade de faixas: uma textura pra cada
  const matsContra = new Map()
  const matContra = (n) => {
    if (!matsContra.has(n)) {
      matsContra.set(n, new THREE.MeshLambertMaterial({
        map: texturaFaixas({ fundo: '#413c4e', linha: '#f6f1e6', faixas: n }),
      }))
    }
    return matsContra.get(n)
  }
  for (const m of constroiContramao(track, matContra)) grupo.add(m)

  // -------- forro: um chão baixo e largo embaixo de tudo --------
  // Onde as fitas de chão de dois trechos não se encontram (miolo de grampo), o que
  // aparece pelo buraco é terra lá embaixo, não o céu.
  {
    const m = mapaDeDono(track)
    const fr = {}
    let minY = Infinity
    for (let s = 0; s <= track.comprimento; s += 50) minY = Math.min(minY, track.getFrame(s, fr).y)
    const w = m.W * CELULA_FOLGA + 4000, h = m.H * CELULA_FOLGA + 4000
    const g = new THREE.PlaneGeometry(w, h, 1, 1).rotateX(-Math.PI / 2)
    const corForro = new THREE.Color(COR_FORRO)
    const cols = []
    for (let i = 0; i < g.attributes.position.count; i++) cols.push(corForro.r, corForro.g, corForro.b)
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
    const forro = new THREE.Mesh(g, matChao)
    forro.position.set(m.x0 + (m.W * CELULA_FOLGA) / 2, minY - FUNDO_FORRO, m.z0 + (m.H * CELULA_FOLGA) / 2)
    forro.renderOrder = -1
    grupo.add(forro)
  }

  // -------- lagos, rios e mar --------
  const matAgua = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })
  for (const m of constroiAguas(track, matAgua)) grupo.add(m)
  /** o jogo chama a cada quadro: a água reflete o céu da hora */
  grupo.userData.atualizaAgua = (paleta) => corDaAgua(paleta, matAgua.color)

  grupo.userData.dispose = () => {
    grupo.traverse((o) => o.geometry?.dispose())
    texAsf.dispose(); texTerra.dispose()
    matAsfalto.dispose(); matTerra.dispose(); matChao.dispose(); matAcost.dispose(); matAgua.dispose()
    matFaixa.dispose()
    for (const m of matsContra.values()) { m.map?.dispose(); m.dispose() }
  }
  return grupo
}

function malha(d, mat, comUv) {
  if (!d.idx.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3))
  if (comUv) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2))
  if (d.col?.length) g.setAttribute('color', new THREE.Float32BufferAttribute(d.col, 3))
  g.setIndex(d.idx)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const m = new THREE.Mesh(g, mat)
  m.matrixAutoUpdate = false
  return m
}
