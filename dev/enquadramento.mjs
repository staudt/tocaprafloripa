// node dev/enquadramento.mjs [minimo_m]   (todas as etapas)
//
// Para cada marco da etapa (regra do cenário com `marco: 'id'`), mede por
// quantos metros de estrada ele fica dentro do quadro da câmera ANTES de o
// carro passar por ele. Marco que ninguém vê não serve: a estrada tem que
// apontar pra ele. Não olha morro nem prédio na frente, só ângulo e distância.
//
// Sai com código 1 se algum marco ficar abaixo do mínimo (padrão 600 m).

import { Track, anguloDoRumo } from '../src/world/track.js'
import { ETAPAS } from '../src/world/stages/index.js'

const MINIMO = Number(process.argv[2] ?? 600)
const MEIO_FOV = 34 * Math.PI / 180   // ~metade do FOV horizontal a 16:9, com folga de borda
const LONGE = 2300                    // far da câmera, menos um tico
const PERTO = 35                      // colado demais não conta como "ver chegando"
const OLHA_ANTES = 3500               // m antes do marco em que começa a contar
const PASSO = 5

let falhou = false
for (const etapa of ETAPAS) {
  const track = new Track(etapa)
  const fr = {}, fm = {}
  console.log(`\n${etapa.nome}`)
  for (const regra of etapa.cenario ?? []) {
    if (!regra.marco || regra.s == null) continue
    const sinal = regra.lado === 'esq' ? -1 : 1
    const lateral = regra.lado === 'centro' ? (regra.off ?? 0) : sinal * (regra.off ?? 0)
    track.getFrame(regra.s, fm)
    const mx = fm.x + fm.rightX * lateral, mz = fm.z + fm.rightZ * lateral

    let visto = 0, primeiro = null, maiorTrecho = 0, trecho = 0
    for (let s = Math.max(0, regra.s - OLHA_ANTES); s <= regra.s; s += PASSO) {
      track.getFrame(s, fr)
      const dx = mx - fr.x, dz = mz - fr.z
      const d = Math.hypot(dx, dz)
      // ângulo entre o rumo e a direção do marco (rumo: -Z é frente)
      const a = Math.atan2(dx, -dz)
      let delta = a - fr.rumo
      while (delta > Math.PI) delta -= Math.PI * 2
      while (delta < -Math.PI) delta += Math.PI * 2
      const dentro = d > PERTO && d < LONGE && Math.abs(delta) < MEIO_FOV
      if (dentro) {
        visto += PASSO; trecho += PASSO
        if (primeiro == null) primeiro = regra.s - s
      } else {
        maiorTrecho = Math.max(maiorTrecho, trecho); trecho = 0
      }
    }
    maiorTrecho = Math.max(maiorTrecho, trecho)
    const ok = visto >= MINIMO
    if (!ok) falhou = true
    console.log(
      `${ok ? ' ok ' : 'FALHA'}  ${regra.marco.padEnd(16)} s=${String(regra.s).padStart(6)}  ` +
      `visto ${String(visto).padStart(5)} m  (maior trecho ${String(maiorTrecho).padStart(5)} m, ` +
      `aparece ${primeiro == null ? '—' : primeiro + ' m antes'})`)
  }
}
void anguloDoRumo
process.exit(falhou ? 1 : 0)
