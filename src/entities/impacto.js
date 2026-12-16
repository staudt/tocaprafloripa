/**
 * Pancada de corpo rígido no plano da pista, (s, x).
 *
 * Dois carros (ou um carro e o que não se mexe: guard-rail, poste) trocam
 * um impulso no PONTO onde se tocam. O impulso pela normal separa os dois e
 * troca quantidade de movimento conforme a massa; o que passa longe do
 * centro de massa vira giro. Por isso uma traseira bem no meio só freia o
 * Uno, e pegar a quina do outro joga os dois rodando, cada um pro lado que a
 * física manda. Depois disso quem decide o resto é o pneu (`forcasDeslize`):
 * carro atravessado escorrega, come velocidade e o giro morre.
 *
 * Convenção: +s pra frente na pista, +x pra direita, rumo `psi` positivo é o
 * nariz pra direita e giro `r` positivo é girando pra direita. Um ponto a
 * `(ρs, ρx)` do centro anda `r·(−ρx, ρs)` por causa do giro.
 *
 * Massa em "Unos": o Uno é 1. O momento de inércia vai junto (m·k²).
 */

/** produto vetorial no plano (s, x), com o sinal do giro do jogo */
const cruz = (as, ax, bs, bx) => as * bx - ax * bs

/** quanto cada um pesa, em Unos (Mille ~800 kg) */
export const MASSA = { fusca: 1, brasilia: 1.1, chevette: 1.1, opala: 1.45, kombi: 1.5, caminhao: 9 }

/** momento de inércia por massa de um carro de comprimento/largura dados */
export const inerciaDe = (comp, larg) => (comp * comp + larg * larg) / 12

const _cA = new Float64Array(8)
const _cB = new Float64Array(8)

function cantos(c, out) {
  const cs = Math.cos(c.psi), sn = Math.sin(c.psi)
  let i = 0
  for (const l of [1, -1]) {
    for (const w of [1, -1]) {
      out[i++] = c.s + l * c.L * cs - w * c.W * sn
      out[i++] = c.x + l * c.L * sn + w * c.W * cs
    }
  }
  return out
}

/**
 * Onde as duas caixas se tocam. `A` e `B` são { s, x, psi, L, W } (meio
 * comprimento, meia largura); a normal (ns, nx) aponta de B pra A. Pega a
 * face (ou quina) de A virada pra B, a de B virada pra A, e o meio do
 * trecho em que as duas se sobrepõem. Sem `B` (guard-rail, poste), vale só
 * o lado de A.
 */
export function pontoDeContato(A, B, ns, nx) {
  const ts = -nx, tx = ns
  const ca = cantos(A, _cA)
  // A: os cantos mais pra dentro de B (menor projeção na normal)
  let minA = Infinity
  for (let i = 0; i < 8; i += 2) minA = Math.min(minA, ca[i] * ns + ca[i + 1] * nx)
  let a0 = Infinity, a1 = -Infinity
  for (let i = 0; i < 8; i += 2) {
    if (ca[i] * ns + ca[i + 1] * nx > minA + 0.12) continue
    const t = ca[i] * ts + ca[i + 1] * tx
    a0 = Math.min(a0, t); a1 = Math.max(a1, t)
  }
  let pn = minA, pt = (a0 + a1) * 0.5
  if (B) {
    const cb = cantos(B, _cB)
    let maxB = -Infinity
    for (let i = 0; i < 8; i += 2) maxB = Math.max(maxB, cb[i] * ns + cb[i + 1] * nx)
    let b0 = Infinity, b1 = -Infinity
    for (let i = 0; i < 8; i += 2) {
      if (cb[i] * ns + cb[i + 1] * nx < maxB - 0.12) continue
      const t = cb[i] * ts + cb[i + 1] * tx
      b0 = Math.min(b0, t); b1 = Math.max(b1, t)
    }
    const lo = Math.max(a0, b0), hi = Math.min(a1, b1)
    pt = lo <= hi ? (lo + hi) * 0.5 : (a1 < b0 ? (a1 + b0) * 0.5 : (b1 + a0) * 0.5)
    pn = (minA + maxB) * 0.5
  }
  return { s: pn * ns + pt * ts, x: pn * nx + pt * tx }
}

/**
 * Troca o impulso entre A e B no ponto (ps, px), normal (ns, nx) de B pra A.
 * Cada corpo é { s, x, vs, vx, r, m, I } (I = m·k²; m = Infinity é parede).
 * `e` é o quique, `atrito` o raspão entre as latarias. Mexe nas velocidades
 * e devolve o impulso na normal (0 se já estavam se afastando).
 */
export function impacto(A, B, ns, nx, ps, px, { e = 0.2, atrito = 0.35 } = {}) {
  const iA = 1 / A.m, iB = 1 / B.m, jA = 1 / A.I, jB = 1 / B.I
  const ras = ps - A.s, rax = px - A.x, rbs = ps - B.s, rbx = px - B.x
  const vel = () => [
    (A.vs - A.r * rax) - (B.vs - B.r * rbx),
    (A.vx + A.r * ras) - (B.vx + B.r * rbs),
  ]
  const aplica = (Js, Jx) => {
    A.vs += Js * iA; A.vx += Jx * iA; A.r += cruz(ras, rax, Js, Jx) * jA
    B.vs -= Js * iB; B.vx -= Jx * iB; B.r -= cruz(rbs, rbx, Js, Jx) * jB
  }
  let [ws, wx] = vel()
  const vn = ws * ns + wx * nx
  if (vn >= 0) return 0
  const an = cruz(ras, rax, ns, nx), bn = cruz(rbs, rbx, ns, nx)
  const j = -(1 + e) * vn / (iA + iB + an * an * jA + bn * bn * jB)
  aplica(j * ns, j * nx)

  // raspão entre as latarias: freia o escorregar de uma na outra
  ;[ws, wx] = vel()
  const vn2 = ws * ns + wx * nx
  ws -= vn2 * ns; wx -= vn2 * nx
  const vt = Math.hypot(ws, wx)
  if (vt > 1e-3 && atrito > 0) {
    const ts = ws / vt, tx = wx / vt
    const at = cruz(ras, rax, ts, tx), bt = cruz(rbs, rbx, ts, tx)
    const jt = Math.min(vt / (iA + iB + at * at * jA + bt * bt * jB), atrito * j)
    aplica(-jt * ts, -jt * tx)
  }
  return j
}

/**
 * O pneu de quem perdeu o controle: cada eixo é um atrito que se opõe ao
 * escorregar dele (de lado, até o tanto que o pneu agarra) e quase não
 * segura rolando (`rola`, o motorista no freio). Devolve forças por massa
 * no referencial do carro (ax pra frente, ay pra direita) e o giro.
 *
 * O pneu satura aos poucos (tanh), não de uma vez: saturado de vez nos dois
 * eixos, o atrito da frente e o de trás se anulam no giro (a carga de cada
 * eixo é inversa ao braço) e um toquezinho virava rodada de 180°. E a roda
 * freada esfrega o chão dos dois lados do carro (`bitola`), o que também
 * come o giro.
 *
 * p = { a, b, k2, mu (m/s²), cargaF, rola, pico (rad), vSat (m/s), bitola (m) }
 */
export function forcasDeslize(vf, vl, r, p, out = {}) {
  let ax = 0, ay = 0, yaw = 0
  for (let e = 0; e < 2; e++) {
    const braco = e === 0 ? p.a : -p.b
    const carga = e === 0 ? p.cargaF : 1 - p.cargaF
    const u = vf, w = vl + braco * r
    const rap = Math.hypot(u, w)
    if (rap < 1e-4) continue
    let lat = Math.tanh(Math.atan2(Math.abs(w), Math.abs(u)) / p.pico) * Math.sign(w)
    let lon = p.rola * Math.sign(u) * Math.min(1, Math.abs(u) / p.vSat)
    const tot = Math.hypot(lat, lon)
    if (tot > 1) { lat /= tot; lon /= tot }
    // devagar o atrito vira viscoso: o carro para sem tremer
    const F = p.mu * carga * Math.min(1, rap / p.vSat)
    ax -= lon * F
    ay -= lat * F
    yaw -= braco * lat * F
  }
  // as rodas de um lado andam pra frente, as do outro pra trás
  yaw -= p.mu * p.rola * p.bitola * Math.sign(r) * Math.min(1, Math.abs(r) / 0.4)
  out.ax = ax; out.ay = ay; out.yaw = yaw / p.k2
  return out
}
