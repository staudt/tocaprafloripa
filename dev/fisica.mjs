// node dev/fisica.mjs — mede a condução sem abrir o navegador: 0–100, topo,
// senta o pé, curva por velocidade, arrasto de curva, derrapada, meia-volta,
// ré, contramão, guard-rail e acidente.
import { Track } from '../src/world/track.js'
import { Player, TUNING, pilotoAutomatico, peAutomatico, vPraKmh } from '../src/entities/player.js'
import { etapa1 } from '../src/world/stages/etapa1.js'

const tr = new Track(etapa1)
const dt = 1 / 60
const sim = (ticks, inp, p) => { for (let i = 0; i < ticks; i++) p.update(dt, typeof inp === 'function' ? inp(p, i) : inp) }
const ACEL = { steer: 0, throttle: 1, brake: 0, boost: false, freioMao: false }
const grau = (r) => (r * 180 / Math.PI).toFixed(0) + '°'
const kmh = (v) => vPraKmh(v).toFixed(0)
const pista = (segs) => new Track({ segmentos: segs, zonas: etapa1.zonas })
const plana = pista([{ len: 30000, curva: 0, subida: 0 }])
// segue o meio da pista com o pé no fundo
const piloto = (extra = {}) => (p) => ({ ...ACEL, ...extra, steer: pilotoAutomatico(p, 0) })
const embala = (p, s = 40) => sim(60 * s, piloto(), p)
// põe o carro embalado num ponto: na velocidade, apontado pra pista
const lanca = (t2, s, kmhIni) => { const p = new Player(t2); p.reset(s); p.v = kmhIni / 3.6 * TUNING.escalaVel; p.marcha = 5; return p }
// pista larga sem guard-rail, pra manobrar
const larga = new Track({ segmentos: [{ len: 30000, curva: 0, subida: 0 }],
  zonas: [{ ate: 99999, chao: 0, relevo: 1, acostamento: 6, largura: 40 }] })

console.log('=== ACELERAÇÃO (reta, plana, km/h do painel) ===')
for (const boost of [false, true]) {
  const p = new Player(plana)
  const marcas = [60, 100, 120, 130, 135, 138, 140, 150, 160]
  const t = {}
  for (let i = 0; i < 60 * 60; i++) {
    p.update(dt, { ...ACEL, boost: boost && p.kmh > 100 })
    if (boost && p.turbo < 50) p.turbo = 100
    for (const m of marcas) if (t[m] === undefined && p.kmh >= m) t[m] = i * dt
  }
  console.log(boost ? 'senta o pé >100' : 'pé normal      ', marcas.map(m => `${m}:${t[m]?.toFixed(1) ?? '—'}`).join('  '), '· final', p.kmh.toFixed(1), 'marcha', p.marcha)
}

console.log('\n=== FRENAGEM ===')
{
  const p = new Player(plana); embala(p)
  const v0 = p.kmh; let t = 0
  while (p.kmh > 1 && t < 20) { p.update(dt, { ...ACEL, throttle: 0, brake: 1 }); t += dt }
  console.log('de', v0.toFixed(0), 'km/h até parar:', t.toFixed(2), 's · desviou', p.x.toFixed(2), 'm, rumo', grau(p.psi))
}

console.log('\n=== VOLANTE CHEIO NA RETA (3 s, pé no fundo) ===')
for (const kmhAlvo of [30, 60, 100, 140]) {
  const p = lanca(larga, 500, kmhAlvo)
  const v0 = p.kmh
  let latMax = 0, betaMax = 0, rMax = 0
  sim(60 * 2, (q) => {
    latMax = Math.max(latMax, Math.abs(q.aLat)); betaMax = Math.max(betaMax, Math.abs(q.beta)); rMax = Math.max(rMax, Math.abs(q.r))
    return { ...ACEL, steer: 1 }
  }, p)
  const raio = p.v / Math.max(1e-3, Math.abs(p.r))
  console.log(`${String(kmhAlvo).padStart(3)} km/h: lateral máx ${latMax.toFixed(1)} m/s² (${(latMax / 9.81).toFixed(2)} g) · raio ${raio.toFixed(0)} m · giro ${grau(rMax)}/s · escorregou ${grau(betaMax)} · ${v0.toFixed(0)}→${p.kmh.toFixed(0)} km/h em 2 s`)
}

console.log('\n=== VOLANTE CHEIO NA RETA, SEM ACELERAR (1 s) — devagar tem que virar fácil ===')
for (const kmhAlvo of [30, 60, 100, 140]) {
  const p = lanca(larga, 500, kmhAlvo)
  const v0 = p.kmh
  let latMax = 0, rMax = 0
  sim(60, (q) => {
    latMax = Math.max(latMax, Math.abs(q.aLat)); rMax = Math.max(rMax, Math.abs(q.r))
    return { steer: 1, throttle: 0, brake: 0, boost: false, freioMao: false }
  }, p)
  const raio = p.v / Math.max(1e-3, Math.abs(p.r))
  console.log(`${String(kmhAlvo).padStart(3)} km/h: lateral máx ${latMax.toFixed(1)} m/s² (${(latMax / 9.81).toFixed(2)} g) · raio ${raio.toFixed(0)} m · giro ${grau(rMax)}/s · ${v0.toFixed(0)}→${p.kmh.toFixed(0)} km/h`)
}

console.log('\n=== CURVAS: piloto automático, pé no fundo ===')
for (const curva of [1, 2, 3.4, 4.8]) {
  const t2 = pista([{ len: 2500, curva: 0 }, { len: 30000, curva }])
  for (const boost of [false, true]) {
    const p = lanca(t2, 2000, 140)
    let xMax = 0, fora = 0
    const vReta = (() => { const q = new Player(plana); embala(q); return q.kmh })()
    sim(60 * 40, (q, i) => {
      if (q.s > 2700) { xMax = Math.max(xMax, Math.abs(q.x)); if (q.foraDaPista) fora += dt }
      if (boost) q.turbo = 100
      return { ...ACEL, boost, steer: pilotoAutomatico(q, 0) }
    }, p)
    const k = t2.curvaturaEm(p.s)
    console.log(`curva ${curva} (raio ${(1 / k).toFixed(0)} m)${boost ? ' +pé' : '    '}: assenta em ${p.kmh.toFixed(0)} km/h (reta ${vReta.toFixed(0)}) · lateral ${p.aLat.toFixed(1)} m/s² · desvio máx ${xMax.toFixed(1)} m · fora ${fora.toFixed(1)} s`)
  }
}

console.log('\n=== CURVA FECHADA CHEGANDO A TODA, SEM FREAR ===')
for (const curva of [3.4, 4.8]) {
  const t2 = pista([{ len: 3000, curva: 0 }, { len: 600, curva }, { len: 3000, curva: 0 }])
  const p = lanca(t2, 2600, 140)
  let xMax = 0, vMin = 999
  sim(60 * 25, (q) => {
    if (q.s > 2900 && q.s < 3800) { xMax = Math.max(xMax, Math.abs(q.x)); vMin = Math.min(vMin, q.kmh) }
    return { ...ACEL, steer: pilotoAutomatico(q, 0) }
  }, p)
  const pe = lanca(t2, 2600, 140)
  let xMaxP = 0, vMinP = 999
  sim(60 * 25, (q) => {
    if (q.s > 2900 && q.s < 3800) { xMaxP = Math.max(xMaxP, Math.abs(q.x)); vMinP = Math.min(vMinP, q.kmh) }
    return { ...ACEL, ...peAutomatico(q), steer: pilotoAutomatico(q, 0) }
  }, pe)
  console.log(`curva ${curva} tirando o pé: saiu ${xMaxP.toFixed(1)} m · mínima ${vMinP.toFixed(0)} km/h`)
  console.log(`curva ${curva}: pé embaixo, saiu ${xMax.toFixed(1)} m do meio (asfalto ±${t2.meiaLargura(3000).toFixed(1)}) · mínima ${vMin.toFixed(0)} km/h`)
}

console.log('\n=== DERRAPADA ===')
for (const curva of [0, 3.4, 4.8]) {
  const t2 = pista([{ len: 3000, curva: 0 }, { len: 40000, curva }])
  const p = lanca(t2, 3300, 140)
  sim(60 * 4, piloto(), p)
  p.turbo = 0
  const v0 = p.kmh
  const lado = Math.sign(t2.curvaturaEm(p.s) || 1)
  let tDrift = 0, pico = 0, xMax = 0
  for (let i = 0; i < 60 * 3.2; i++) {
    const brake = i < 9 ? 1 : 0
    // volante pra dentro, aliviando se o carro abrir demais
    const st = i < 12 ? 1 : Math.max(0.5, Math.min(1, 0.8 - p.x * lado * 0.25))
    p.update(dt, { ...ACEL, steer: st * lado, brake })
    if (p.drift) tDrift += dt
    pico = Math.max(pico, Math.abs(p.beta)); xMax = Math.max(xMax, Math.abs(p.x))
  }
  const vMeio = p.kmh, turbo = p.turbo
  let betaDepois = 0
  sim(60 * 2.5, (q) => { betaDepois = Math.max(betaDepois, Math.abs(q.beta)); return { ...ACEL, steer: pilotoAutomatico(q, 0) } }, p)
  const ev = p.eventos.map(e => e.tipo + (e.t ? e.t.toFixed(1) : '')).join(',')
  console.log(`curva ${curva}: ${v0.toFixed(0)} → ${vMeio.toFixed(0)} km/h derrapando ${tDrift.toFixed(1)} s · ângulo ${grau(pico)} · desvio máx ${xMax.toFixed(1)} m · turbo 0→${turbo.toFixed(0)} · depois ${p.kmh.toFixed(0)} km/h, chicote ${grau(betaDepois)} · ${ev}`)
}
// leve (tapinha) × pesada (espaço segurado), na mesma curva e com o mesmo volante
for (const mao of [false, true]) {
  const t2 = pista([{ len: 3000, curva: 0 }, { len: 40000, curva: 3.4 }])
  const p = lanca(t2, 3300, 140)
  sim(60 * 4, piloto(), p)
  p.turbo = 0
  const v0 = p.kmh, s0 = p.s
  let soma = 0, nAng = 0
  const x0 = p.x
  for (let i = 0; i < 60 * 2.5; i++) {
    p.update(dt, { ...ACEL, steer: 0.7, brake: !mao && i < 9 ? 1 : 0, freioMao: mao })
    if (i > 50) { soma += Math.abs(p.beta); nAng++ }
  }
  console.log(`derrapada ${mao ? 'PESADA (espaço)' : 'leve (tapinha) '}: ângulo médio ${grau(soma / nAng)} · ${v0.toFixed(0)} → ${p.kmh.toFixed(0)} km/h · em 2,5 s foi ${(p.x - x0).toFixed(1)} m pra dentro da curva · andou ${(p.s - s0).toFixed(0)} m`)
}
{
  const p = new Player(plana); embala(p)
  let pico = 0
  sim(60 * 2, (q) => { pico = Math.max(pico, Math.abs(q.beta)); return { ...ACEL, steer: 1, freioMao: true } }, p)
  console.log(`freio de mão + volante a toda: ângulo ${grau(pico)} · ${p.kmh.toFixed(0)} km/h`)
  let t = 0
  while (Math.abs(p.beta) > 0.03 && t < 6) { p.update(dt, ACEL); t += dt }
  console.log(`  soltando tudo, endireita em ${t.toFixed(2)} s`)
}
{
  // freada forte com volante (sem tapinha: segurando) — a traseira alivia
  const p = new Player(plana); embala(p)
  let pico = 0
  sim(60 * 1.5, (q) => { pico = Math.max(pico, Math.abs(q.beta)); return { ...ACEL, throttle: 0, brake: 1, steer: 1 } }, p)
  console.log(`freando forte com volante cheio: escorrega ${grau(pico)} · ${p.kmh.toFixed(0)} km/h · deriva? ${p.drift}`)
}

console.log('\n=== NINGUÉM RODA SOZINHO (400 s de palhaçada) ===')
{
  const p = new Player(tr)
  let max = 0, nan = false, antes = 0
  for (let i = 0; i < 60 * 400; i++) {
    p.update(dt, {
      steer: Math.sign(Math.sin(i / 23)) * (i % 97 < 60 ? 1 : 0), throttle: i % 500 < 440 ? 1 : 0,
      brake: i % 700 < 30 ? 1 : 0, boost: i % 300 < 90, freioMao: i % 420 < 50,
    })
    // conta só escorregada CRESCENDO a toda (a que começou devagar e embalou não é rodar)
    // e não logo depois de bater (guard-rail, poste): aí rodar pode
    if (p.rapidez > 25 && Math.abs(p.beta) > antes && !(p.bateu > 0)) max = Math.max(max, Math.abs(p.beta))
    antes = Math.abs(p.beta)
    if (!Number.isFinite(p.x + p.vf + p.vl + p.psi + p.s)) { nan = i; break }
  }
  console.log(`escorregada máx acima de 70 km/h: ${grau(max)} (teto ${grau(TUNING.betaMax)}) · s ${p.s.toFixed(0)} · ${nan === false ? 'tudo finito' : 'NaN no tick ' + nan}`)
}

console.log('\n=== MEIA-VOLTA, RÉ E CONTRAMÃO ===')
{
  const p = new Player(larga); p.reset(500)
  // anda devagar, vira tudo
  let t = 0
  while (Math.abs(p.psi) < Math.PI - 0.15 && t < 15) {
    p.update(dt, { ...ACEL, throttle: p.kmh < 25 ? 1 : 0, steer: 1 }); t += dt
  }
  console.log(`meia-volta a 25 km/h: ${t.toFixed(1)} s · ocupou de x=${p.x.toFixed(1)} m · rumo ${grau(p.psi)}`)
  sim(60 * 6, ACEL, p)
  console.log(`  e acelerando de volta: s ${p.s.toFixed(0)} m, vs ${kmh(p.vs)} km/h · eventos ${p.eventos.map(e => e.tipo).join(',')}`)
}
{
  const p = new Player(larga); p.reset(500)
  sim(60 * 4, { ...ACEL, throttle: 0, brake: 1 }, p)
  console.log(`ré: ${p.re ? 'engatada' : 'NÃO'} · ${p.kmh.toFixed(0)} km/h · s ${p.s.toFixed(1)} · marcha ${p.marchaPainel}`)
  sim(60 * 2, ACEL, p)
  console.log(`  acelerador depois: ré ${p.re} · ${p.kmh.toFixed(0)} km/h`)
}
{
  // cavalo de pau: freio de mão a uns 45 km/h
  const p = new Player(larga); p.reset(500)
  sim(60 * 3, (q) => ({ ...ACEL, throttle: q.kmh < 40 ? 1 : 0 }), p)
  let t = 0
  while (Math.abs(p.psi) < 2.6 && t < 5) { p.update(dt, { ...ACEL, throttle: 0, steer: 1, freioMao: true }); t += dt }
  console.log(`cavalo de pau a 40 km/h: rumo ${grau(p.psi)} em ${t.toFixed(1)} s`)
}

console.log('\n=== GUARD-RAIL ===')
{
  const p = new Player(tr); p.reset(4400)
  sim(60 * 25, { ...ACEL, steer: 1 }, p)
  console.log('25 s de volante travado na direita, com guard-rail: x', p.x.toFixed(2), '· rumo', grau(p.psi), '·', p.kmh.toFixed(0), 'km/h · eventos', [...new Set(p.eventos.map(e => e.tipo))].join(','))
}
{
  const p = new Player(tr); p.reset(10500)
  sim(60 * 25, { ...ACEL, steer: 1 }, p)
  console.log('o mesmo em Viamão (sem guard-rail): x', p.x.toFixed(2), '· rumo', grau(p.psi), '·', p.kmh.toFixed(0), 'km/h')
}

console.log('\n=== LADEIRA ===')
for (const sub of [0.05, -0.05]) {
  const t2 = pista([{ len: 20000, curva: 0, subida: sub }])
  const p = new Player(t2); embala(p, 60)
  console.log(`inclinação ${(sub * 100).toFixed(0)}%: estabiliza em ${p.kmh.toFixed(0)} km/h`)
}

console.log('\n=== ACIDENTE ===')
{
  // o giro e a velocidade vêm do impulso (impacto.js; ver dev/batida.mjs):
  // aqui, uma pancada na quina que deixa o Uno girando a 4 rad/s
  const p = new Player(plana); embala(p)
  const v0 = p.kmh
  p.mudaVel(p.vs * 0.75, p.vx); p.r = 4
  p.acidente(0.9, 'teste')
  let t = 0, alt = 0, giro = 0
  while (p.rodopio && t < 12) { p.update(dt, t > 1 ? ACEL : { ...ACEL, throttle: 0 }); t += dt; alt = Math.max(alt, p.altura); giro += Math.abs(p.r) * dt }
  console.log(`batida forte a ${v0.toFixed(0)}: girou ${grau(giro)} em ${t.toFixed(2)} s sem controle (acelerando depois de 1 s), sacolejou ${alt.toFixed(2)} m, saiu a ${p.kmh.toFixed(0)} km/h apontado ${grau(p.psi)}`)
  let t100 = 0; while (p.kmh < 100 && t100 < 30) { p.update(dt, { ...ACEL, steer: pilotoAutomatico(p, 0) }); t100 += dt }
  console.log(`  volta a 100 em ${t100.toFixed(1)} s`)
}

console.log('\n=== ETAPA 1 INTEIRA NO PILOTO AUTOMÁTICO ===')
{
  const p = new Player(tr)
  let t = 0, fora = 0, xMax = 0
  while (p.s < tr.comprimento - 100 && t < 900) {
    p.update(dt, { ...ACEL, ...peAutomatico(p), steer: pilotoAutomatico(p, 0) }); t += dt
    if (p.foraDaPista) fora += dt
    xMax = Math.max(xMax, Math.abs(p.x))
  }
  console.log(`${(tr.comprimento / 1000).toFixed(1)} km em ${t.toFixed(0)} s (média ${kmh(tr.comprimento / t)} km/h) · desvio máx ${xMax.toFixed(1)} m · fora ${fora.toFixed(1)} s`)
}
