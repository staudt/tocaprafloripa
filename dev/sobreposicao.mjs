// node dev/sobreposicao.mjs [etapa]
// Procura chão de um trecho passando por cima (ou por baixo) do chão ou da pista
// de outro trecho — a "folha" verde boiando no ar. Amostra o chão de cada lado,
// joga num grid e acusa célula onde dois trechos longe em s discordam de altura.
import { Track } from '../src/world/track.js'
import { perfilDoChao } from '../src/world/trackBuilder.js'

const nome = process.argv[2] ?? 'etapa1'
const etapa = (await import(`../src/world/stages/${nome}.js`))[nome]
const track = new Track(etapa)

const PASSO_S = 10, PASSO_D = 12, CELULA = 12
const LONGE = 450       // m em s pra contar como outro trecho
const DESNIVEL = 3      // m de diferença que já aparece na tela

const grid = new Map()
const fr = {}
for (let s = 0; s <= track.comprimento; s += PASSO_S) {
  track.getFrame(s, fr)
  for (const lado of [0, 1]) {
    const sinal = lado === 1 ? 1 : -1
    const pts = perfilDoChao(track, s, lado)
    const fim = pts[pts.length - 1][0]
    for (let d = 0; d <= fim; d += PASSO_D) {
      let h = 0
      for (let i = 1; i < pts.length; i++) {
        if (d <= pts[i][0]) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
          h = d <= x0 ? y0 : y0 + ((y1 - y0) * (d - x0)) / Math.max(1e-6, x1 - x0)
          break
        }
      }
      const x = fr.x + fr.rightX * d * sinal, z = fr.z + fr.rightZ * d * sinal
      const k = Math.round(x / CELULA) + ',' + Math.round(z / CELULA)
      let l = grid.get(k)
      if (!l) grid.set(k, (l = []))
      l.push([s, fr.y + h, d * sinal])
    }
  }
}

const achados = []
for (const [k, l] of grid) {
  for (let i = 0; i < l.length; i++) {
    for (let j = i + 1; j < l.length; j++) {
      const [sa, ya, la] = l[i], [sb, yb, lb] = l[j]
      if (Math.abs(sa - sb) < LONGE) continue
      const dy = Math.abs(ya - yb)
      if (dy > DESNIVEL) achados.push({ sa: Math.min(sa, sb), sb: Math.max(sa, sb), dy, la, lb, alto: ya > yb ? sa : sb })
    }
  }
}
// agrupa por trecho (de 200 em 200 m)
const grupos = new Map()
for (const a of achados) {
  const k = Math.floor(a.sa / 200) * 200 + ' × ' + Math.floor(a.sb / 200) * 200
  const g = grupos.get(k) ?? { n: 0, dy: 0, ex: a }
  g.n++
  if (a.dy > g.dy) { g.dy = a.dy; g.ex = a }
  grupos.set(k, g)
}
const lista = [...grupos].sort((a, b) => b[1].dy * b[1].n - a[1].dy * a[1].n)
console.log(`${etapa.nome ?? nome}: ${achados.length} pontos em conflito, ${lista.length} trechos`)
for (const [k, g] of lista.slice(0, 30)) {
  const e = g.ex
  console.log(`  s ${k.padEnd(16)} ${String(g.n).padStart(5)} pts  pior ${g.dy.toFixed(1)} m  (s=${e.sa} lat ${e.la.toFixed(0)} × s=${e.sb} lat ${e.lb.toFixed(0)}, por cima: s=${e.alto})`)
}
