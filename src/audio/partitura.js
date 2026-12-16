/**
 * Lê as músicas de src/data/musicas.js e transforma num roteiro de eventos
 * (nota, baixo, acorde, bumbo…), com o tempo em tempos de música. Não toca
 * nada: quem toca é o radio.js. Sem DOM, pra o `node dev/musicas.mjs` poder
 * conferir as músicas.
 */
import { RITMOS } from '../data/musicas.js'

const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const TIPOS = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11], dim: [0, 3, 6], 6: [0, 4, 7, 9], sus4: [0, 5, 7],
}
const EPS = 1e-6

/** 'F#5' → 78 (MIDI); null se não for nota */
export function midi(txt) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(txt)
  if (!m) return null
  return 12 * (Number(m[3]) + 1) + NOTAS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
}

export const freq = (m) => 440 * 2 ** ((m - 69) / 12)

/** 'Bbm7' → { raiz: 10, intervalos: [0,3,7,10], nome } ; null se não entender */
export function acorde(txt) {
  const m = /^([A-G])(#|b)?(.*)$/.exec(txt)
  if (!m || !(m[3] in TIPOS)) return null
  const raiz = (NOTAS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12
  return { raiz, intervalos: TIPOS[m[3]], nome: txt }
}

/** notas do acorde na região de `centro` (a mais perto de cada uma) */
function voz(ac, centro) {
  return ac.intervalos.map((iv) => centro + (((ac.raiz + iv - centro) % 12) + 12) % 12).sort((a, b) => a - b)
}

/** Lê uma parte: compassos de notas e compassos de acordes. */
export function leParte(parte, compasso, nomeParte = '?') {
  const erros = []
  const comp = (parte.melodia ?? '').split('|').map((c) => c.trim()).filter(Boolean)
  const melodia = comp.map((c, i) => {
    let t = 0
    const notas = []
    for (const tok of c.split(/\s+/)) {
      const [n, d] = tok.split(':')
      const dur = Number(d)
      if (!(dur > 0)) { erros.push(`${nomeParte}, compasso ${i + 1}: duração ruim em "${tok}"`); continue }
      const m = n === '-' ? null : midi(n)
      if (n !== '-' && m === null) erros.push(`${nomeParte}, compasso ${i + 1}: nota ruim em "${tok}"`)
      notas.push({ t, dur, midi: m })
      t += dur
    }
    if (Math.abs(t - compasso) > EPS) erros.push(`${nomeParte}, compasso ${i + 1}: soma ${t}, devia ser ${compasso}`)
    return notas
  })
  const acordes = (parte.acordes ?? '').split('|').map((c) => c.trim()).filter(Boolean).map((c, i) => {
    const l = c.split(/\s+/).map((a) => {
      const ac = acorde(a)
      if (!ac) erros.push(`${nomeParte}, compasso ${i + 1}: acorde ruim "${a}"`)
      return ac ?? acorde('C')
    })
    if (l.length > 2) erros.push(`${nomeParte}, compasso ${i + 1}: mais de dois acordes`)
    return l
  })
  if (melodia.length && melodia.length !== acordes.length) {
    erros.push(`${nomeParte}: ${melodia.length} compassos de melodia e ${acordes.length} de acordes`)
  }
  return { melodia, acordes, erros }
}

/**
 * A música inteira vira uma lista de eventos ordenada pelo tempo `t` (em
 * tempos). Devolve também a duração, as seções (pra vitrine) e os erros.
 */
export function compila(musica) {
  const r = RITMOS[musica.ritmo]
  const erros = []
  if (!r) return { eventos: [], duracao: 0, secoes: [], erros: [`ritmo desconhecido "${musica.ritmo}"`], compasso: 2 }
  const C = r.compasso
  const partes = {}
  for (const [k, p] of Object.entries(musica.partes)) {
    partes[k] = leParte(p, C, k)
    erros.push(...partes[k].erros)
  }
  const sw = (x) => {
    if (!r.swing) return x
    const f = x - Math.floor(x)
    return Math.abs(f - 0.5) < EPS ? x + r.swing : x
  }
  const ev = []
  const secoes = []
  let t = 0
  let parteAnt = null
  const tonica = partes.A?.acordes[0]?.[0] ?? acorde('C')

  const compassoDeFundo = (acs, t0, iComp, bateria, arpejo, acAnt) => {
    const acNo = (x) => acs[acs.length > 1 && x >= C / 2 - EPS ? 1 : 0]
    // pad: segura cada acorde do compasso
    const meio = acs.length > 1 ? C / 2 : C
    acs.forEach((ac, k) => ev.push({ t: t0 + k * meio, tipo: 'pad', midis: voz(ac, 60), dur: meio }))
    if (bateria !== 'nada') {
      r.baixo.forEach(([x, grau, dur], k) => {
        const ac = acNo(x)
        let g = grau
        // rancheira: no compasso par, se o acorde não mudou, abre na quinta
        if (k === 0 && r.baixoAlterna && iComp % 2 === 1 && acAnt?.raiz === ac.raiz) g = '5'
        const terca = ac.intervalos[1]
        const base = 36 + ((ac.raiz - 36) % 12 + 12) % 12
        const m = base + ({ R: 0, 5: 7, 8: 12, 3: terca }[g] ?? 0)
        ev.push({ t: t0 + sw(x), tipo: 'baixo', midi: m, dur })
      })
    }
    for (const [x, dur] of r.acomp) ev.push({ t: t0 + sw(x), tipo: 'acomp', midis: voz(acNo(x), 55), dur })
    if (bateria === 'cheia' || bateria === 'leve') {
      const leve = bateria === 'leve'
      for (const x of r.bumbo ?? []) ev.push({ t: t0 + x, tipo: 'bumbo', vel: leve ? 0.6 : 1 })
      if (!leve) for (const x of r.caixa ?? []) ev.push({ t: t0 + sw(x), tipo: 'caixa', vel: 1 })
      if (!leve) for (const x of r.chimbal ?? []) ev.push({ t: t0 + sw(x), tipo: 'chimbal', vel: 1 })
      for (const x of r.chimbalFraco ?? []) ev.push({ t: t0 + sw(x), tipo: 'chimbal', vel: 0.45 })
      for (const x of r.leguero ?? []) ev.push({ t: t0 + x, tipo: 'leguero', vel: leve ? 0.7 : 1 })
      for (const x of r.aro ?? []) ev.push({ t: t0 + sw(x), tipo: 'aro', vel: 1 })
    }
    if (arpejo) {
      // arpejo de fliperama: semicolcheias subindo e descendo pelo acorde
      const PADRAO = [0, 1, 2, 3, 4, 3, 2, 1]
      for (let k = 0; k < C * 4; k++) {
        const x = k / 4
        const v = voz(acNo(x), 72)
        const escada = [...v.slice(0, 3), v[0] + 12, v[1] + 12]
        ev.push({ t: t0 + sw(x), tipo: 'arpejo', midi: escada[PADRAO[k % 8]], dur: 0.2 })
      }
    }
  }

  for (const sec of musica.forma.trim().split(/\s+/)) {
    const [nome, voz_ = 'principal', bateria = 'cheia'] = sec.split(':')
    if (nome === 'fim') {
      // acorde final segurado, prato e bumbo
      ev.push({ t, tipo: 'prato' }, { t, tipo: 'bumbo', vel: 1 })
      ev.push({ t, tipo: 'pad', midis: voz(tonica, 60), dur: C * 1.5 })
      ev.push({ t, tipo: 'acomp', midis: voz(tonica, 55), dur: C * 1.2 })
      ev.push({ t, tipo: 'nota', voz: 'principal', midi: voz(tonica, 72)[0], dur: C * 1.2, vel: 1 })
      ev.push({ t, tipo: 'baixo', midi: 36 + ((tonica.raiz - 36) % 12 + 12) % 12, dur: C * 1.2 })
      secoes.push({ nome, t })
      t += C * 2
      break
    }
    const intro = nome === 'intro'
    const p = intro ? partes.A : partes[nome]
    if (!p) { erros.push(`forma: parte "${nome}" não existe`); continue }
    secoes.push({ nome: sec, t })
    if (bateria === 'cheia' && parteAnt !== null && parteAnt !== nome) ev.push({ t, tipo: 'prato' })
    const acs = intro ? p.acordes.slice(0, 4) : p.acordes
    const arpejo = voz_ === 'solo' || voz_ === 'dobra'
    acs.forEach((a, i) => compassoDeFundo(a, t + i * C, i, bateria, arpejo, acs[i - 1]?.[0]))
    if (!intro && voz_ !== 'nada') {
      p.melodia.forEach((notas, i) => {
        for (const n of notas) {
          if (n.midi === null) continue
          const tt = t + i * C + sw(n.t)
          if (voz_ === 'principal' || voz_ === 'dobra') ev.push({ t: tt, tipo: 'nota', voz: 'principal', midi: n.midi, dur: n.dur, vel: 1 })
          if (voz_ === 'solo') ev.push({ t: tt, tipo: 'nota', voz: 'solo', midi: n.midi, dur: n.dur, vel: 1 })
          if (voz_ === 'dobra') ev.push({ t: tt, tipo: 'nota', voz: 'solo', midi: n.midi + 12, dur: n.dur, vel: 0.5 })
        }
      })
    }
    t += acs.length * C
    parteAnt = intro ? null : nome
  }
  ev.sort((a, b) => a.t - b.t)
  return { eventos: ev, duracao: t, secoes, erros, compasso: C }
}
