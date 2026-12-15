// node dev/fisica.mjs — mede a condução sem abrir o navegador: 0–100, topo,
// senta o pé, direção, centrífuga, fora-de-pista, ladeira, derrapada e acidente.
import { Track } from '../src/world/track.js'
import { Player, TUNING } from '../src/entities/player.js'
import { etapa1 } from '../src/world/stages/etapa1.js'

const tr = new Track(etapa1)
const dt = 1 / 60
const sim = (ticks, inp, p) => { for (let i = 0; i < ticks; i++) p.update(dt, inp) }
const ACEL = { steer: 0, throttle: 1, brake: 0, boost: false }

console.log('=== PISTA ===')
console.log('comprimento   ', tr.comprimento.toFixed(0), 'm   estações', tr.n)
let kMax = 0, kMin = 0, subMax = 0
for (let i = 0; i < tr.n; i++) {
  kMax = Math.max(kMax, tr.curvatura[i]); kMin = Math.min(kMin, tr.curvatura[i])
  subMax = Math.max(subMax, Math.abs(tr.subida[i]))
}
console.log('curvatura     ', (kMin*1000).toFixed(2), '..', (kMax*1000).toFixed(2), 'mrad/m',
  ' (raio mín', (1/Math.max(kMax,-kMin)).toFixed(0), 'm)')
console.log('subida máx    ', (subMax*100).toFixed(1), '%')

// continuidade: passo entre estações deve ser DS
let pior = 0
for (let i = 0; i < tr.n - 1; i++) {
  const d = Math.hypot(tr.px[i+1]-tr.px[i], tr.pz[i+1]-tr.pz[i])
  pior = Math.max(pior, Math.abs(d - 4))
}
console.log('erro de passo ', pior.toFixed(4), 'm  (deve ser ~0)')

// sinal da curvatura: curva positiva deve puxar o mundo pra +X
{
  const f0 = tr.getFrame(0, {}), f1 = tr.getFrame(400, {})
  console.log('rumo em 400m  ', (f1.rumo*180/Math.PI).toFixed(1), '°  (1º seg é curva -1.4 => negativo)')
}

console.log('\n=== ACELERAÇÃO (reta, plana, km/h do painel) ===')
const plana = new Track({ segmentos: [{len: 30000, curva: 0, subida: 0}], zonas: etapa1.zonas })
for (const boost of [false, true]) {
  const p = new Player(plana)
  const marcas = [60, 100, 120, 130, 135, 138, 140, 150, 160]
  const t = {}
  for (let i = 0; i < 60 * 60; i++) {
    p.update(dt, { ...ACEL, boost: boost && p.kmh > 100 })
    if (boost && p.turbo < 50) p.turbo = 100
    for (const m of marcas) if (t[m] === undefined && p.kmh >= m) t[m] = i * dt
  }
  console.log(boost ? 'senta o pé >100' : 'pé normal      ', marcas.map(m => `${m}:${t[m]?.toFixed(1) ?? '—'}`).join('  '), '· final', p.kmh.toFixed(1), 'marcha', p.marcha, 'rpm', p.rotacao.toFixed(0))
}
{
  const p = new Player(plana); sim(60*60, ACEL, p)
  const v0 = p.kmh
  let t = 0; while (p.turbo > 0) { p.update(dt, {...ACEL, boost: true}); t += dt }
  console.log(`barra cheia de senta o pé a partir de ${v0.toFixed(0)}: dura ${t.toFixed(1)} s, chega a ${p.kmh.toFixed(0)}`)
  sim(60*10, ACEL, p)
  console.log(`  10 s depois de soltar: ${p.kmh.toFixed(0)} km/h`)
}

console.log('\n=== FRENAGEM ===')
{
  const p = new Player(plana); sim(60*40, ACEL, p)
  const v0 = p.kmh; let t = 0
  while (p.kmh > 1 && t < 20) { p.update(dt, {steer:0, throttle:0, brake:1, boost:false}); t += dt }
  console.log('de', v0.toFixed(0), 'km/h até parar:', t.toFixed(2), 's')
}
{
  const p = new Player(plana); sim(60*40, ACEL, p)
  const v0 = p.kmh
  sim(60*5, {steer:0, throttle:0, brake:0, boost:false}, p)
  console.log('só tirando o pé 5 s:', v0.toFixed(0), '->', p.kmh.toFixed(0), 'km/h')
}

console.log('\n=== DIREÇÃO ===')
{
  const p = new Player(plana); sim(60*40, ACEL, p)
  const vTopo = p.v
  // resposta: quanto tempo até 90% da velocidade lateral alvo
  let t = 0, alvoVL = 0
  const inp = {steer: 1, throttle: 1, brake: 0, boost: false}
  const autoridade = TUNING.esterco * (1 - (1-TUNING.estercoTopo) * Math.min(1, vTopo/TUNING.vMax))
  while (t < 2 && p.vLat < autoridade*0.9) { p.update(dt, inp); t += dt }
  console.log('resposta a 90%', (t*1000).toFixed(0), 'ms  (autoridade lateral', autoridade.toFixed(1), 'm/s a', (vTopo*3.6).toFixed(0), 'km/h)')
}
{
  // quanto desloca em 1 s de volante cheio, a toda
  const p = new Player(plana); sim(60*40, ACEL, p)
  const x0 = p.x
  sim(60, {steer:1, throttle:1, brake:0, boost:false}, p)
  console.log('1 s de volante cheio desloca', (p.x-x0).toFixed(2), 'm  (pista tem ±9 m)')
}

console.log('\n=== FORÇA CENTRÍFUGA ===')
for (const curva of [2, 3.4, 5]) {
  const t2 = new Track({ segmentos: [{len: 30000, curva, subida: 0}], zonas: etapa1.zonas })
  // acelera segurando o carro no eixo, pra medir a toda e NA pista
  const p = new Player(t2)
  for (let i = 0; i < 60*45; i++) {
    const k = t2.curvaturaEm(p.s)
    const corrige = Math.max(-1, Math.min(1, (0 - p.x) * 0.9 + (k * p.v * p.v * TUNING.centrifuga) / 6))
    p.update(dt, {steer: corrige, throttle: 1, brake: 0, boost: false})
  }
  const k = t2.curvaturaEm(p.s)
  const empurra = k * p.v * p.v * TUNING.centrifuga
  const aut = TUNING.esterco * (1 - (1-TUNING.estercoTopo)*Math.min(1, p.v/TUNING.vMax))
  // e agora largando o volante a partir do eixo, a toda
  const x0 = p.x, v0 = p.v
  let tSaiu = null
  for (let i = 0; i < 60*6; i++) {
    p.update(dt, {steer: 0, throttle: 1, brake: 0, boost: false})
    if (tSaiu === null && p.foraDaPista) tSaiu = i*dt
  }
  console.log(`curva ${curva} (raio ${(1/k).toFixed(0)} m, a ${(v0*3.6).toFixed(0)} km/h): empurra ${empurra.toFixed(2)} m/s = ${(empurra/aut*100).toFixed(0)}% do volante · largando o volante sai da pista em ${tSaiu===null?'>6':tSaiu.toFixed(1)} s`)
}

console.log('\n=== FORA DA PISTA ===')
{
  const p = new Player(plana); sim(60*40, ACEL, p)
  const v0 = p.kmh
  sim(60*4, {steer:1, throttle:1, brake:0, boost:false}, p)
  console.log('4 s saindo pela direita: x =', p.x.toFixed(1), 'm, vel', v0.toFixed(0), '->', p.kmh.toFixed(0), 'km/h, fora =', p.foraDaPista, ', tremor', p.tremor.toFixed(2))
  sim(60*10, {steer:1, throttle:1, brake:0, boost:false}, p)
  console.log('mais 10 s no barranco: x =', p.x.toFixed(1), 'm (trava em ±', (9+4.5+TUNING.margemFora).toFixed(1)+'), vel', p.kmh.toFixed(0), 'km/h')
}

console.log('\n=== LADEIRA ===')
for (const sub of [0.05, -0.05]) {
  const t2 = new Track({ segmentos: [{len: 20000, curva: 0, subida: sub}], zonas: etapa1.zonas })
  const p = new Player(t2); sim(60*60, ACEL, p)
  console.log(`inclinação ${(sub*100).toFixed(0)}%: velocidade estabiliza em ${p.kmh.toFixed(0)} km/h`)
}

console.log('\n=== NaN / estabilidade ===')
{
  const p = new Player(tr)
  for (let i = 0; i < 60 * 400; i++) {
    p.update(dt, {steer: Math.sin(i/37)*1.4, throttle: 1, brake: i%600<20?1:0, boost: i%300<90})
    if (!Number.isFinite(p.x+p.v+p.s+p.vLat)) { console.log('NaN no tick', i); break }
  }
  console.log('400 s de volante maluco: s =', p.s.toFixed(0), 'x =', p.x.toFixed(2), 'v =', p.kmh.toFixed(0), '— tudo finito:', Number.isFinite(p.x+p.v+p.s+p.vLat))
}

console.log('\n=== GUARD-RAIL ===')
{
  const p = new Player(tr); p.reset(4400)
  for (let i = 0; i < 60*25; i++) p.update(dt, {steer: 1, throttle: 1, brake: 0, boost: false})
  const z = etapa1.zonas.find(z => 4400 + 0 < z.ate)
  console.log('25 s de volante travado na direita, zona com guard-rail:')
  console.log('  x parou em', p.x.toFixed(2), 'm · guard-rail fica em', (7.5 + 5.0 + 0.45).toFixed(2), 'm · velocidade', p.kmh.toFixed(0), 'km/h')
}
{
  const p = new Player(tr); p.reset(10500)   // Viamão, sem guard-rail
  for (let i = 0; i < 60*25; i++) p.update(dt, {steer: 1, throttle: 1, brake: 0, boost: false})
  console.log('o mesmo em Viamão (sem guard-rail): x =', p.x.toFixed(2), 'm · velocidade', p.kmh.toFixed(0), 'km/h')
}

console.log('\n=== DERRAPAGEM ===')
{
  const reta = new Track({ segmentos: [{len: 30000, curva: 0, subida: 0}], zonas: etapa1.zonas })
  const base = { steer: 0, throttle: 1, brake: 0, boost: false, freioMao: false }
  const med = (rot, seg = 3) => {
    const p = new Player(reta); sim(60*40, base, p)
    const v0 = p.kmh
    let pico = 0
    for (let i = 0; i < 60*seg; i++) { p.update(dt, rot); pico = Math.max(pico, Math.abs(p.deriva)) }
    return { pico: pico*180/Math.PI, v0, v: p.kmh, x: p.x, der: p.derrapando }
  }
  const g = (r) => `deriva até ${r.pico.toFixed(0)}° · ${r.v0.toFixed(0)}→${r.v.toFixed(0)} km/h · desviou ${r.x.toFixed(1)} m`
  console.log('volante cheio a toda          ', g(med({...base, steer: 1})))
  console.log('volante + freio               ', g(med({...base, steer: 1, brake: 1})))
  console.log('volante + FREIO DE MÃO        ', g(med({...base, steer: 1, freioMao: true})))
  console.log('só freio de mão, reto         ', g(med({...base, freioMao: true})))

  // recuperação
  const p = new Player(reta); sim(60*40, base, p)
  for (let i = 0; i < 60*2; i++) p.update(dt, {...base, steer: 1, freioMao: true})
  const pico = Math.abs(p.deriva)*180/Math.PI
  let t = 0
  while (Math.abs(p.deriva) > 0.02 && t < 6) { p.update(dt, base); t += dt }
  console.log(`recupera sozinho de ${pico.toFixed(0)}° em ${t.toFixed(2)} s (volante solto)`)

  // na terra
  const terra = new Track({ segmentos: [{len: 30000, curva: 3, subida: 0}],
    zonas: [{ ate: 99999, chao: 0, relevo: 1, acostamento: 6, terra: true }] })
  const p2 = new Player(terra)
  let picoT = 0
  for (let i = 0; i < 60*45; i++) {
    const k = terra.curvaturaEm(p2.s)
    const corrige = Math.max(-1, Math.min(1, -p2.x*0.5 + (k*p2.v*p2.v*TUNING.centrifuga)/6))
    p2.update(dt, {...base, steer: corrige})
    if (i > 60*20) picoT = Math.max(picoT, Math.abs(p2.deriva))
  }
  console.log(`em curva de terra, só segurando o carro: deriva ${(picoT*180/Math.PI).toFixed(0)}° · ${p2.kmh.toFixed(0)} km/h · aderência ${p2.aderencia.toFixed(2)}`)

  // nunca pode travar nem explodir
  const p3 = new Player(tr)
  let max = 0
  for (let i = 0; i < 60*400; i++) {
    p3.update(dt, { steer: Math.sin(i/23)*1.5, throttle: 1, brake: i%700<30?1:0,
      boost: i%300<90, freioMao: i%420<50 })
    max = Math.max(max, Math.abs(p3.deriva))
    if (!Number.isFinite(p3.x+p3.v+p3.deriva)) { console.log('NaN no tick', i); break }
  }
  console.log(`400 s de palhaçada: deriva máx ${(max*180/Math.PI).toFixed(0)}° (teto ${(TUNING.derivaMax*180/Math.PI).toFixed(0)}°) · v ${p3.kmh.toFixed(0)} km/h · finito ${Number.isFinite(p3.x+p3.v+p3.deriva)}`)
}

console.log('\n=== DERRAPADA DE VERDADE ===')
const segura = (t2, p) => {
  const k = t2.curvaturaEm(p.s)
  return Math.max(-1, Math.min(1, -p.x*0.9 + k*p.v*p.v*TUNING.centrifuga/6))
}
for (const curva of [0, 3.4, 5]) {
  const t2 = new Track({ segmentos: [{len: 40000, curva, subida: 0}], zonas: etapa1.zonas })
  const p = new Player(t2)
  for (let i = 0; i < 60*45; i++) p.update(dt, {steer: segura(t2, p), throttle: 1, brake: 0, boost: false})
  p.turbo = 0
  const v0 = p.kmh
  const lado = Math.sign(t2.curvaturaEm(p.s) || 1)
  let tDrift = 0, picoD = 0
  for (let i = 0; i < 60*3.2; i++) {
    const brake = i < 9 ? 1 : 0
    const st = i < 12 ? 1 : Math.max(0.25, Math.min(1, 0.6 - p.x * lado * 0.3))
    p.update(dt, {steer: st * lado, throttle: 1, brake, boost: false})
    if (p.drift) tDrift += dt
    picoD = Math.max(picoD, Math.abs(p.deriva))
  }
  const vMeio = p.kmh, x = p.x, turbo = p.turbo
  for (let i = 0; i < 60*2.5; i++) p.update(dt, {steer: segura(t2, p), throttle: 1, brake: 0, boost: false})
  const ev = p.eventos.map(e => e.tipo + (e.t ? e.t.toFixed(1) : '')).join(',')
  console.log(`curva ${curva}: ${v0.toFixed(0)} → ${vMeio.toFixed(0)} km/h derrapando ${tDrift.toFixed(1)} s · ângulo máx ${(picoD*180/Math.PI).toFixed(0)}° · x=${x.toFixed(1)} · turbo 0→${turbo.toFixed(0)} · 2,5 s depois ${p.kmh.toFixed(0)} · eventos ${ev}`)
}

console.log('\n=== ACIDENTE ===')
{
  const p = new Player(plana); sim(60*40, ACEL, p)
  const v0 = p.kmh
  p.acidente(0.9, 1)
  let t = 0, alt = 0
  while (p.rodopio && t < 5) { p.update(dt, ACEL); t += dt; alt = Math.max(alt, p.altura) }
  console.log(`batida forte a ${v0.toFixed(0)}: rodou ${t.toFixed(2)} s, pulou ${alt.toFixed(2)} m, saiu a ${p.kmh.toFixed(0)} km/h · eventos ${p.eventos.map(e=>e.tipo).join(',')}`)
  let t100 = 0; while (p.kmh < 100 && t100 < 30) { p.update(dt, ACEL); t100 += dt }
  console.log(`  volta a 100 em ${t100.toFixed(1)} s`)
}
