// node dev/saida-derrapada.mjs — derrapada funda numa curva e a saída de quem
// segura o contra-esterço (de um tapa até o pânico de 1,5 s) e depois volta a
// dirigir. Mede o chicote pro outro lado (fora do guard-rail), se o carro
// entra numa derrapada nova do outro lado e quanto demora pra assentar.
//
// TUNE='endireita=1.2,endireitaMola=18' experimenta valores sem mexer no player.js.
import { Track } from '../src/world/track.js'
import { Player, TUNING, pilotoAutomatico } from '../src/entities/player.js'
import { etapa1 } from '../src/world/stages/etapa1.js'

for (const par of (process.env.TUNE ?? '').split(',').filter(Boolean)) {
  const [k, v] = par.split('=')
  TUNING[k] = Number(v)
}
const dt = 1 / 60
const ACEL = { steer: 0, throttle: 1, brake: 0, boost: false, freioMao: false }
const grau = (r) => (r * 180 / Math.PI).toFixed(0).padStart(3) + '°'

let pior = 0, novas = 0, somaAssenta = 0, nAssenta = 0
for (const [nome, mao, kmh] of [['leve  ', false, 120], ['pesada', true, 120], ['pesada', true, 90]]) {
  for (const segura of [0.25, 0.5, 0.9, 1.5]) {
    const tr = new Track({ segmentos: [{ len: 3000, curva: 0 }, { len: 3000, curva: 3.0 }], zonas: etapa1.zonas })
    const p = new Player(tr)
    p.reset(2700); p.v = p.vf = kmh / 3.6 * TUNING.escalaVel; p.marcha = 4
    for (let i = 0; i < 60 * 4; i++) p.update(dt, { ...ACEL, steer: pilotoAutomatico(p, 0) })
    // atravessa: volante todo pra dentro, tapinha ou freio de mão
    for (let i = 0; i < 60 * 2; i++) p.update(dt, { ...ACEL, steer: 1, brake: !mao && i < 9 ? 1 : 0, freioMao: mao })
    const ang = p.beta, sinal = Math.sign(ang)
    let t = 0, outro = 0, nova = false, assenta = null
    while (t < 4) {
      // contra-esterço segurado; depois a pessoa volta a dirigir (piloto)
      p.update(dt, { ...ACEL, steer: t < segura ? -1 : pilotoAutomatico(p, 0) })
      t += dt
      if (!p.naParede && Math.sign(p.beta) !== sinal) outro = Math.max(outro, Math.abs(p.beta))
      // entrou derrapando pra dentro (volante +1): do outro lado é driftLado −1
      if (p.drift && p.driftLado === -1) nova = true
      if (assenta === null && Math.abs(p.beta) < 0.05) assenta = t
      else if (assenta !== null && Math.abs(p.beta) > 0.08) assenta = null
    }
    pior = Math.max(pior, outro)
    if (nova) novas++
    if (assenta !== null) { somaAssenta += assenta; nAssenta++ }
    console.log(`${nome} ${kmh} km/h atravessado ${grau(Math.abs(ang))}, contra ${segura.toFixed(2)} s: chicote ${grau(outro)} · derrapada nova do outro lado ${nova ? 'SIM' : 'não'} · assenta ${assenta === null ? '  —  ' : assenta.toFixed(2) + ' s'}`)
  }
}
console.log(`\npior chicote ${grau(pior)} · derrapadas novas do outro lado: ${novas} · assenta em média ${nAssenta ? (somaAssenta / nAssenta).toFixed(2) + ' s' : '—'} (${nAssenta}/12)`)
