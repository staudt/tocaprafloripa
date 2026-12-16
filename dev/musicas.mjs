// node dev/musicas.mjs
// Confere as músicas do rádio: cada compasso fecha a conta, nota e acorde
// existem, a forma só chama parte que existe, e toda estação aponta pra
// música de verdade. Mostra a duração de cada uma.
import { MUSICAS, ESTACOES, RITMOS } from '../src/data/musicas.js'
import { compila } from '../src/audio/partitura.js'

let ruins = 0
for (const [id, m] of Object.entries(MUSICAS)) {
  const p = compila(m)
  const seg = p.duracao * 60 / m.bpm
  const notas = p.eventos.filter((e) => e.tipo === 'nota').map((e) => e.midi)
  const faixa = notas.length ? `${Math.min(...notas)}–${Math.max(...notas)}` : '—'
  const ok = p.erros.length === 0
  if (!ok) ruins++
  console.log(`${ok ? 'ok ' : 'RUIM'} ${id.padEnd(22)} ${m.ritmo.padEnd(10)} ${String(m.bpm).padStart(3)} bpm  ` +
    `${Math.floor(seg / 60)}:${String(Math.round(seg % 60)).padStart(2, '0')}  ${String(p.eventos.length).padStart(5)} eventos  melodia ${faixa}`)
  for (const e of p.erros) console.log('      ' + e)
  if (!RITMOS[m.ritmo]) console.log('      ritmo não existe')
}
for (const e of ESTACOES) {
  for (const id of e.musicas) {
    if (!MUSICAS[id]) { ruins++; console.log(`RUIM estação ${e.id}: música "${id}" não existe`) }
  }
}
const usadas = new Set(ESTACOES.flatMap((e) => e.musicas))
for (const id of Object.keys(MUSICAS)) if (!usadas.has(id)) console.log(`aviso: "${id}" não está em nenhuma estação`)
console.log(ruins ? `\n${ruins} com problema` : '\ntudo certo')
process.exit(ruins ? 1 : 0)
