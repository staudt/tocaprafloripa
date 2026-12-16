// node dev/batida.mjs — mede as pancadas sem abrir o navegador: o Uno a toda
// entrando na traseira de um carro mais lento, do meio até a quina, e o que
// acontece com os dois. Quanto o Uno gira e escorrega, quanto tempo fica sem
// controle, pra onde aponta quando o pai pega o volante de novo; quanto o
// outro gira e anda de lado. Mais o guard-rail e o poste.
import { Track, anguloDoRumo } from '../src/world/track.js'
import { Player, TUNING, pilotoAutomatico, vPraKmh, kmhPraV } from '../src/entities/player.js'
import { Transito } from '../src/entities/traffic.js'
import { POPULARES } from '../src/entities/car/populares.js'

const dt = 1 / 60
const grau = (r) => (r * 180 / Math.PI).toFixed(0) + '°'
const kmh = (v) => vPraKmh(v).toFixed(0)
// pista reta de 3 faixas, sem guard-rail nem obstáculo
const reta = new Track({ segmentos: [{ len: 30000, curva: 0, subida: 0 }],
  zonas: [{ ate: 99999, chao: 0, relevo: 1, acostamento: 4, largura: 12, faixas: 3 }] })
const def = (id) => POPULARES.find((d) => d.id === id)

function cenario(id, kmhUno, offset, { acelera = 1, depois = 1.2 } = {}) {
  const p = new Player(reta)
  p.reset(500)
  p.v = kmhPraV(kmhUno); p.marcha = 5; p.turbo = 100
  const tr = Object.assign(Object.create(Transito.prototype), {
    track: reta, ativos: [], falas: null, som: null, _fr: {}, etapa: null, densidade: 1, t: 0,
  })
  const fr = {}; reta.getFrame(510, fr)
  const c = {
    def: def(id), s: 512, x: offset, v: 24, ang: anguloDoRumo(fr.rumo), giro: 0, giroAnt: 0,
    alvoX: offset, estado: 'normal', jeito: 'calmo', falaEm: 0, buzinaEm: 0, tocou: false, desvio: 0,
  }
  tr.ativos.push(c)
  let t = 0, bateu = -1, semControle = 0, giroUno = 0, giroOutro = 0, rMax = 0
  let devolveu = null, xOutro = offset, vDepois = 0
  const ev = new Set(), pancadas = []
  while (t < 14) {
    // o pai: pé no fundo e segue a pista; depois da pancada larga tudo um
    // instante e volta a acelerar (ou não)
    const tPancada = bateu >= 0 ? t - bateu : -1
    const pe = tPancada < 0 ? 1 : tPancada < depois ? 0 : acelera
    const antes = !!p.rodopio
    p.update(dt, { steer: p.rodopio ? 0 : pilotoAutomatico(p, 0), throttle: pe, brake: 0,
      boost: tPancada < 0, freioMao: false })
    for (const e of p.eventos) ev.add(e.tipo)
    p.eventos.length = 0
    c.sAnt = c.s; c.xAnt = c.x; c.giroAnt = c.giro
    if (c.batida) { const g = c.giro; tr._desliza(c, dt, p); giroOutro += Math.abs(c.giro - g) }
    else {
      if (c.endireita) {
        c.endireita -= Math.sign(c.endireita) * Math.min(Math.abs(c.endireita), (0.9 + c.v * 0.04) * dt)
        c.giro = -c.endireita
      }
      c.s += c.v * dt
    }
    const rAntes = c.batida?.r
    tr._choque(c, p, c.s - p.s, dt)
    if (c.batida && c.batida.t === 0) pancadas.push(`${(c.batida.r).toFixed(1)}`)
    if (p.rodopio && bateu < 0) bateu = t
    if (bateu < 0 && ev.has('batida')) bateu = t
    if (p.rodopio) { semControle += dt; giroUno += Math.abs(p.r) * dt; rMax = Math.max(rMax, Math.abs(p.r)) }
    if (antes && !p.rodopio && !devolveu) devolveu = { t: t - bateu, psi: p.psi, v: p.v, s: p.s }
    xOutro = Math.max(xOutro, Math.abs(c.x - offset))
    if (!Number.isFinite(p.s + p.x + p.psi + c.s + c.x)) { console.log('NaN!'); break }
    t += dt
    if (devolveu && t - bateu > devolveu.t + 3) { vDepois = p.v; break }
  }
  return { pancadas, p, c, bateu, semControle, giroUno, rMax, devolveu, giroOutro, xOutro, ev, vDepois }
}

console.log('=== UNO A TODA NA TRASEIRA DE UM FUSCA A 66 (painel), do meio pra quina ===')
for (const kmhUno of [100, 140, 160]) {
  for (const off of [0, 0.5, 1.0, 1.4]) {
    const r = cenario('fusca', kmhUno, off)
    const d = r.devolveu
    console.log(`${kmhUno} km/h, ${off.toFixed(1)} m de lado: ` +
      (r.bateu < 0 ? 'não bateu' :
        `${r.ev.has('acidente') ? 'ACIDENTE' : 'pancada'} · Uno girou ${grau(r.giroUno)} (pico ${r.rMax.toFixed(1)} rad/s), ` +
        `${r.semControle.toFixed(1)} s sem controle` +
        (d ? `, volta a ${kmh(d.v)} km/h apontado ${grau(d.psi)}` : ', não voltou') +
        ` · fusca girou ${grau(r.giroOutro)}, andou ${r.xOutro.toFixed(1)} m de lado · r do outro ${r.pancadas.join(',')}`))
  }
}

console.log('\n=== QUEM É MAIS PESADO ANDA MENOS (140 km/h, 0,8 m de lado) ===')
for (const id of ['fusca', 'opala', 'kombi', 'caminhao']) {
  const r = cenario(id, 140, 0.8)
  console.log(`${id.padEnd(9)}: Uno girou ${grau(r.giroUno)}, ${r.semControle.toFixed(1)} s sem controle · ${id} girou ${grau(r.giroOutro)}, ${r.xOutro.toFixed(1)} m de lado`)
}

console.log('\n=== SEM ACELERAR DE NOVO: o carro assenta onde parar ===')
for (const off of [0.6, 1.2]) {
  const r = cenario('fusca', 160, off, { acelera: 0 })
  console.log(`160 km/h, ${off} m: ${r.semControle.toFixed(1)} s, parou apontado ${grau(r.p.psi)} a ${kmh(r.p.v)} km/h · fase ${r.p.rodopio?.fase ?? 'devolvido'}`)
}

console.log('\n=== GUARD-RAIL E POSTE ===')
{
  const tr = new Track({ segmentos: [{ len: 30000, curva: 0, subida: 0 }],
    zonas: [{ ate: 99999, chao: 0, relevo: 1, acostamento: 3, largura: 8, guardrail: true }] })
  for (const ang of [0.35, 0.6]) {
    const p = new Player(tr); p.reset(500)
    p.psi = ang; p.v = kmhPraV(150); p.marcha = 5
    let t = 0, sem = 0, giro = 0, acidente = false
    while (t < 10) {
      p.update(dt, { steer: 0, throttle: t > 1.5 ? 1 : 0, brake: 0, boost: false, freioMao: false })
      if (p.eventos.some((e) => e.tipo === 'acidente')) acidente = true
      p.eventos.length = 0
      if (p.rodopio) { sem += dt; giro += Math.abs(p.r) * dt }
      t += dt
      if (acidente && !p.rodopio && t > 3) break
    }
    console.log(`guard-rail a 150, entrando a ${grau(ang)}: ${acidente ? 'ACIDENTE' : 'raspou'} · girou ${grau(giro)}, ${sem.toFixed(1)} s sem controle · sai a ${kmh(p.v)} km/h apontado ${grau(p.psi)}, x ${p.x.toFixed(1)}`)
  }
}

console.log('\n=== ACELERANDO DE NOVO, O PAI TRAZ O CARRO PRO RUMO (de onde ele parou) ===')
for (const [psi0, v0] of [[2.9, 0], [1.6, 0], [2.6, 12], [-2.0, 25]]) {
  const p = new Player(reta); p.reset(500)
  p.psi = psi0; p.mudaVel(v0, 0); p.r = 0
  p.acidente(0.5, 'teste')
  let t = 0, xMin = 0, xMax = 0, sai = null
  const ACEL = { steer: 0, throttle: 1, brake: 0, boost: false, freioMao: false }
  while (t < 8) {
    p.update(1 / 60, ACEL); t += 1 / 60
    xMin = Math.min(xMin, p.x); xMax = Math.max(xMax, p.x)
    if (!p.rodopio && !sai) sai = { t, psi: p.psi, kmh: vPraKmh(p.v) }
    if (sai && t > sai.t + 2) break
  }
  console.log(`rumo ${(psi0 * 57.3).toFixed(0)}° a ${v0} m/s, acelerando: devolvido em ${sai?.t.toFixed(2)} s, rumo ${(sai?.psi * 57.3).toFixed(0)}°, ${sai?.kmh.toFixed(0)} km/h · ocupou x ${xMin.toFixed(1)}..${xMax.toFixed(1)} · 2 s depois ${vPraKmh(p.v).toFixed(0)} km/h rumo ${(p.psi * 57.3).toFixed(0)}°`)
}
