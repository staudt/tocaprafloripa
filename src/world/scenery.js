import * as THREE from 'three'
import { DS, anguloDoRumo } from './track.js'
import { rnd, junta, pinta } from './geo.js'
import { zonaEm, alturaDoChao, aguaEm, contramaoEm } from './trackBuilder.js'
import { Obstaculos } from './obstaculos.js'

/**
 * Semeia o cenário ao longo da pista e assa tudo em poucos meshes.
 *
 * A colocação é dado puro (ver `cenario` na etapa):
 *   { prop:'poste', lado:'dir', off:11, cada:55, de:0, ate:2300 }
 *   { prop:'monumentoCuia', s:1180, lado:'esq', off:34, escala:1.2 }
 *
 * Nada de reciclagem de instância: a etapa inteira é assada uma vez em pedaços
 * de 500 m, dois materiais (fosco e emissivo), e o frustum culling cuida do resto.
 * Guard-rail e defensa não são props — são fitas contínuas, senão seriam
 * milhares de cópias.
 */

const CHUNK = 500

/**
 * Peças de fundo (morros): ficam a 300 m ou mais da pista e são baratíssimas, então
 * vão pro seu próprio balde. Se entrassem no pedaço normal, o bounding sphere dele
 * inchava e o pedaço inteiro (prédios, árvores, tudo) era desenhado por causa de um morro.
 */
const FUNDO = new Set(['morroMata', 'morroSeco'])
const CHUNK_FUNDO = 1500    // pedaços maiores: poucos triângulos, então vale gastar menos draw calls

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _v = new THREE.Vector3()
const _s = new THREE.Vector3()

export function constroiCenario(track, etapa, PROPS, { texturaPainel } = {}) {
  const grupo = new THREE.Group()
  grupo.name = 'cenario'

  const matFosco = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const matEmissivo = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })
  const nChunks = Math.ceil(track.comprimento / CHUNK) + 1
  const baldes = []
  for (let i = 0; i < nChunks; i++) baldes.push({ fosco: [], emissivo: [] })
  const baldesFundo = Array.from({ length: Math.ceil(track.comprimento / CHUNK_FUNDO) + 1 }, () => [])

  // marcos: mesmos dois materiais, mas a névoa pega só uma parte
  const matMarco = comMenosNevoa(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
  const matMarcoEmissivo = comMenosNevoa(new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }))
  const marcos = []          // { id, s, lateral, pos } — pra ferramenta de enquadramento e ?marco=
  const obstaculos = new Obstaculos(track.comprimento)
  const vivos = []           // partes que se mexem: pá de cata-vento, avião, trem, luz piscando

  const rand = rnd(etapa.semente ?? 11)
  const fr = {}
  const paineis = []

  // Onde a pista passa, pra valer. Um morro é semeado a tantos metros do eixo
  // *no s em que nasce*, e isso basta enquanto a estrada segue em frente. Na
  // meia-volta de Viamão ela dá 180° e volta por trás: o morro que estava a
  // 300 m da ida fica a 170 m da volta, bem na cara de quem vem — parece que a
  // estrada entra no morro. Então mede-se a distância à pista INTEIRA.
  const eixo = gradeDaPista(track)

  // ------------------------------------------------- coloca um prop
  const coloca = (nome, s, lateral, opts = {}) => {
    const fab = PROPS[nome]
    if (!fab) { if (!coloca._avisou?.[nome]) { (coloca._avisou ??= {})[nome] = 1; console.warn('prop desconhecido:', nome) } return }
    if (s < 0 || s > track.comprimento - 10) return

    const r = fab(rand, opts.params)
    if (!r) return

    track.getFrame(s, fr)
    const esc = opts.escala ?? 1
    const giro = (opts.giro ?? 0) + anguloDoRumo(fr.rumo) + (opts.encara ? Math.PI : 0)
    // o chão longe da pista sobe e desce: assenta o prop no terreno de verdade
    // (em cima do asfalto, p.ex. pórtico, a função devolve 0)
    let chao = alturaDoChao(track, etapa, s, lateral)

    // Dentro d'água só entra o que foi feito pra isso (ponte, plataforma,
    // ilha): o resto do roteiro semeia "ambos os lados" sem saber da margem.
    const agua = aguaEm(track, s, lateral)
    if (agua != null) {
      if (!opts.agua) { r.fosco?.dispose?.(); r.emissivo?.dispose?.(); return }
      chao = Math.max(chao, agua)
    }
    // Nem em cima da pista do outro sentido (o 'centro' é pórtico e viaduto, passa por cima)
    if (lateral < 0 && !opts.sobrePista) {
      const cm = contramaoEm(track, s)
      if (cm && -lateral > cm.dentro - 2 && -lateral < cm.fora + 2) {
        r.fosco?.dispose?.(); r.emissivo?.dispose?.(); return
      }
    }
    const yExtra = (opts.y ?? 0) + chao

    _v.set(fr.x + fr.rightX * lateral, fr.y + yExtra, fr.z + fr.rightZ * lateral)
    _e.set(0, giro, 0, 'YXZ')
    _q.setFromEuler(_e)
    _s.setScalar(esc)
    if (opts.escalaXYZ) _s.set(...opts.escalaXYZ)
    _m.compose(_v, _q, _s)

    // Morro que chegou mais perto de outro trecho do que do seu não nasce: só
    // vale pros morros de fundo, que são enormes e tapam o horizonte inteiro.
    if (FUNDO.has(nome) && eixo.invade(_v.x, _v.z, Math.abs(lateral) - FOLGA_MORRO)) {
      r.fosco?.dispose?.(); r.emissivo?.dispose?.()
      return
    }

    // Marco (Beira-Rio, aeroporto, ponte...): malha própria, fora do pedaço de
    // 500 m, com menos névoa — tem que aparecer de longe, feito silhueta.
    if (opts.marco) {
      const peca = new THREE.Group()
      peca.name = 'marco:' + opts.marco
      peca.matrixAutoUpdate = false
      peca.matrix.copy(_m)
      peca.matrixWorldNeedsUpdate = true
      if (r.fosco) peca.add(new THREE.Mesh(r.fosco, matMarco))
      if (r.emissivo) { const e = new THREE.Mesh(r.emissivo, matMarcoEmissivo); e.renderOrder = 2; peca.add(e) }
      for (const v of r.vivos ?? []) {
        const pivo = new THREE.Group()
        pivo.position.set(v.pivo?.x ?? 0, v.pivo?.y ?? 0, v.pivo?.z ?? 0)
        if (v.fosco) pivo.add(new THREE.Mesh(v.fosco, matMarco))
        if (v.emissivo) pivo.add(new THREE.Mesh(v.emissivo, matMarcoEmissivo))
        // solto: anda em coordenada de mundo (trem que segue a curva da pista),
        // não preso ao lugar onde o marco foi assentado
        if (v.solto) grupo.add(pivo)
        else peca.add(pivo)
        vivos.push({ s, lateral, pivo, update: v.update, fase: v.fase ?? rand() * 10 })
      }
      grupo.add(peca)
      marcos.push({ id: opts.marco, s, lateral, pos: _v.clone() })
      if (r.painel && opts.texto) {
        const p = r.painel
        const pv = new THREE.Vector3(p.x ?? 0, p.y ?? 0, p.z ?? 0).applyMatrix4(_m)
        paineis.push({ pos: pv, giro, painel: p, texto: opts.texto, escala: esc })
      }
      return
    }

    // o que é duro e fica ao alcance do carro vira obstáculo. O que invade o
    // asfalto ou o acostamento é coisa que passa por cima (pórtico, viaduto)
    if (!FUNDO.has(nome) && !Obstaculos.mole(nome)) {
      const z = zonaEm(etapa, s)
      const beira = track.meiaLargura(s) + (z.acostamento ?? 4.5)
      obstaculos.adiciona([r.fosco, r.emissivo], s, lateral,
        (opts.giro ?? 0) + (opts.encara ? Math.PI : 0),
        opts.escalaXYZ ?? [esc, esc, esc],
        { y: opts.y ?? 0, aceita: (o) => Math.abs(o.x) - o.meiaX >= beira && Math.abs(o.x) - o.meiaX < beira + 8 })
    }

    const ic = Math.min(nChunks - 1, Math.floor(s / CHUNK))
    for (const k of ['fosco', 'emissivo']) {
      const g = r[k]
      if (!g) continue
      const c = g.clone()
      c.applyMatrix4(_m)
      if (FUNDO.has(nome)) baldesFundo[Math.floor(s / CHUNK_FUNDO)].push(c)
      else baldes[ic][k].push(c)
    }
    // painéis de texto (pórtico, placa de rodovia, outdoor)
    if (r.painel && opts.texto) {
      const p = r.painel
      const pv = new THREE.Vector3(p.x ?? 0, p.y ?? 0, p.z ?? 0).applyMatrix4(_m)
      paineis.push({ pos: pv, giro, painel: p, texto: opts.texto, escala: esc })
    }
    // descarta as geometrias-fonte (foram clonadas)
    r.fosco?.dispose?.(); r.emissivo?.dispose?.()
  }

  // ------------------------------------------------- lê o roteiro
  for (const regra of (etapa.cenario ?? [])) {
    const lados = regra.lado === 'ambos' ? ['esq', 'dir']
      : regra.lado === 'centro' ? ['centro'] : [regra.lado ?? 'dir']

    if (regra.s != null) {
      for (const lado of lados) {
        coloca(regra.prop, regra.s, desvio(track, regra, lado, 0), giraPorLado(regra, lado))
      }
      continue
    }

    const de = regra.de ?? 0
    const ate = Math.min(regra.ate ?? track.comprimento, track.comprimento)
    const cada = regra.cada ?? 50
    for (let s = de; s < ate; s += cada) {
      for (const lado of lados) {
        if (regra.chance != null && rand() > regra.chance) continue
        const j = (rand() - 0.5) * (regra.jitter ?? 0) * cada
        const ss = s + j
        const esc = regra.escala
          ? (Array.isArray(regra.escala)
            ? regra.escala[0] + rand() * (regra.escala[1] - regra.escala[0])
            : regra.escala)
          : 1
        const giro = regra.giroAleatorio ? rand() * Math.PI * 2 : (regra.giro ?? 0)
        coloca(regra.prop, ss, desvio(track, regra, lado, rand() - 0.5),
          giraPorLado({ ...regra, escala: esc, giro }, lado))
      }
    }
  }

  // ------------------------------------------------- guard-rail contínuo
  const rails = fitaGuardrail(track, etapa)
  for (const { ic, geo } of rails) baldes[Math.min(nChunks - 1, ic)].fosco.push(geo)

  // ------------------------------------------------- assa
  for (let i = 0; i < nChunks; i++) {
    const b = baldes[i]
    if (b.fosco.length) {
      const g = junta(b.fosco)
      if (g) {
        g.computeBoundingSphere()
        const m = new THREE.Mesh(g, matFosco)
        m.matrixAutoUpdate = false
        grupo.add(m)
      }
    }
    if (b.emissivo.length) {
      const g = junta(b.emissivo)
      if (g) {
        g.computeBoundingSphere()
        const m = new THREE.Mesh(g, matEmissivo)
        m.matrixAutoUpdate = false
        m.renderOrder = 2
        grupo.add(m)
      }
    }
    b.fosco.length = 0; b.emissivo.length = 0
  }

  // morros do fundo, em pedaços grandes
  for (const lista of baldesFundo) {
    const g = lista.length ? junta(lista) : null
    if (!g) continue
    g.computeBoundingSphere()
    const m = new THREE.Mesh(g, matFosco)
    m.matrixAutoUpdate = false
    grupo.add(m)
    lista.length = 0
  }

  // ------------------------------------------------- painéis com texto
  if (texturaPainel) {
    for (const p of paineis) {
      const tex = texturaPainel(p.texto, p.painel)
      if (!tex) continue
      const g = new THREE.PlaneGeometry(p.painel.largura * p.escala, p.painel.altura * p.escala)
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({
        map: tex, transparent: true, side: THREE.DoubleSide,
      }))
      mesh.position.copy(p.pos)
      mesh.rotation.y = p.giro
      grupo.add(mesh)
    }
  }

  grupo.userData.marcos = marcos
  grupo.userData.obstaculos = obstaculos
  /**
   * Anima as partes vivas dos marcos. Longe (em s) elas nem são desenhadas.
   * Cada `update(pivo, t, dt, ctx)` mexe só no próprio pivô. No ctx vêm o
   * `s` e o `lateral` do marco, o `sJogador`, e `naPista(s, lateral, out)`, que dá o ponto
   * de mundo ali, assentado no chão como os props (pra quem anda junto da pista).
   */
  let t = 0
  const _frV = {}
  const ctx = {
    escuridao: 0, clima: null, s: 0, lateral: 0, sJogador: 0,
    naPista(s, lateral, out) {
      track.getFrame(s, _frV)
      out.x = _frV.x + _frV.rightX * lateral
      out.y = _frV.y + alturaDoChao(track, etapa, s, lateral)
      out.z = _frV.z + _frV.rightZ * lateral
      return out
    },
  }
  grupo.userData.atualizaVivos = (dt, sJogador, clima) => {
    t += dt
    ctx.clima = clima
    ctx.escuridao = clima?.escuridao ?? 0
    ctx.sJogador = sJogador
    for (const v of vivos) {
      const perto = Math.abs(v.s - sJogador) < JANELA_VIVOS
      v.pivo.visible = perto
      if (!perto) continue
      ctx.s = v.s; ctx.lateral = v.lateral
      v.update?.(v.pivo, t + v.fase, dt, ctx)
    }
  }

  grupo.userData.dispose = () => {
    grupo.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) o.material.map.dispose() })
    matFosco.dispose(); matEmissivo.dispose(); matMarco.dispose(); matMarcoEmissivo.dispose()
  }
  return grupo
}

const JANELA_VIVOS = 3000     // m pra frente e pra trás em que as partes vivas rodam
const NEVOA_MARCO = 0.6       // quanto da névoa normal os marcos levam

/**
 * Troca o pedaço de névoa do shader por um que pega só NEVOA_MARCO dela: o
 * marco fica como silhueta enevoada no horizonte em vez de sumir.
 */
function comMenosNevoa(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', /* glsl */`
#ifdef USE_FOG
  float fogFactor = smoothstep( fogNear, fogFar, vFogDepth ) * ${NEVOA_MARCO.toFixed(2)};
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`)
  }
  mat.customProgramCacheKey = () => 'marco-menos-nevoa'
  return mat
}

/**
 * Índice grosseiro do eixo da pista, pra perguntar barato se um ponto está
 * perto de qualquer trecho dela (e não só do trecho que o semeou).
 */
const CELULA = 128          // m, lado da célula
const FOLGA_MORRO = 25      // m de tolerância antes de considerar invasão

function gradeDaPista(track) {
  const f = {}
  const celulas = new Map()
  for (let s = 0; s <= track.comprimento; s += 10) {
    track.getFrame(s, f)
    const k = Math.floor(f.x / CELULA) + ',' + Math.floor(f.z / CELULA)
    let l = celulas.get(k)
    if (!l) celulas.set(k, l = [])
    l.push(f.x, f.z)
  }
  return {
    /** há pista a menos de `limite` metros de (x, z)? */
    invade(x, z, limite) {
      if (limite <= 0) return false
      const lim2 = limite * limite
      const r = Math.ceil(limite / CELULA)
      const cx = Math.floor(x / CELULA), cz = Math.floor(z / CELULA)
      for (let i = -r; i <= r; i++) {
        for (let j = -r; j <= r; j++) {
          const l = celulas.get((cx + i) + ',' + (cz + j))
          if (!l) continue
          for (let k = 0; k < l.length; k += 2) {
            const dx = x - l[k], dz = z - l[k + 1]
            if (dx * dx + dz * dz < lim2) return true
          }
        }
      }
      return false
    },
  }
}

/** peças com braço/frente (poste, placa) viram pra encarar o asfalto */
function giraPorLado(regra, lado) {
  // prédio de cidade: a fachada (+Z do modelo) vira pro asfalto, dos dois lados
  if (regra.fachadaPraPista && lado !== 'centro') {
    return { ...regra, giro: (regra.giro ?? 0) + (lado === 'dir' ? -Math.PI / 2 : Math.PI / 2) }
  }
  if (!regra.apontaPista || lado !== 'dir') return regra
  return { ...regra, giro: (regra.giro ?? 0) + Math.PI }
}

function desvio(track, regra, lado, jitter) {
  if (lado === 'centro') return (regra.off ?? 0) + jitter * (regra.espalha ?? 0)
  const sinal = lado === 'esq' ? -1 : 1
  const base = regra.off ?? (track.meiaLargura(0) + 6)
  return sinal * (base + jitter * (regra.espalha ?? 0))
}

// ---------------------------------------------------------------- guard-rail

/** Fita contínua de guard-rail nas zonas que pedem, em pedaços. */
function fitaGuardrail(track, etapa) {
  const saida = []
  const PASSO = 4
  const POSTE_CADA = 8
  const fr = {}
  const n = Math.floor(track.comprimento / PASSO)

  let atual = null
  let icAtual = -1

  const fecha = () => {
    if (atual && atual.pos.length) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(atual.pos, 3))
      g.computeVertexNormals()
      pinta(g, 0xaab0b4, 0.07)
      saida.push({ ic: atual.ic, geo: g })
    }
    atual = null
  }

  const pos = []
  const quad = (a, b, c, d) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d) }

  let anterior = null
  for (let i = 0; i <= n; i++) {
    const s = i * PASSO
    const z = zonaEm(etapa, s)
    const ic = Math.floor(s / CHUNK)
    if (ic !== icAtual) { fecha(); icAtual = ic; atual = { ic, pos: [] } }
    if (!z.guardrail) { anterior = null; continue }

    track.getFrame(s, fr)
    const hw = track.meiaLargura(s) + (z.acostamento ?? 4.5) + 0.6
    const atualPt = []
    for (const sinal of [-1, 1]) {
      const bx = fr.x + fr.rightX * hw * sinal
      const bz = fr.z + fr.rightZ * hw * sinal
      atualPt.push({ x: bx, y: fr.y, z: bz, nx: fr.rightX * sinal, nz: fr.rightZ * sinal })
    }

    if (anterior) {
      for (let k = 0; k < 2; k++) {
        const p = anterior[k], c = atualPt[k]
        const esp = 0.05
        // viga W: duas faixas horizontais
        for (const [y0, y1] of [[0.62, 0.78], [0.80, 0.96]]) {
          const a = [p.x - p.nx * esp, p.y + y0, p.z - p.nz * esp]
          const b = [c.x - c.nx * esp, c.y + y0, c.z - c.nz * esp]
          const cc = [c.x - c.nx * esp, c.y + y1, c.z - c.nz * esp]
          const d = [p.x - p.nx * esp, p.y + y1, p.z - p.nz * esp]
          atual.pos.push(...a, ...b, ...cc, ...a, ...cc, ...d)
          // verso, pra não sumir de lado
          atual.pos.push(...a, ...cc, ...b, ...a, ...d, ...cc)
        }
      }
    }

    // postes
    if (i % (POSTE_CADA / PASSO) === 0) {
      for (const c of atualPt) {
        const w = 0.07
        const px = c.x, pz = c.z, py = c.y
        const ax = -c.nz * w, az = c.nx * w
        const bx = c.nx * w, bz = c.nz * w
        const cantos = [
          [px + ax + bx, pz + az + bz], [px - ax + bx, pz - az + bz],
          [px - ax - bx, pz - az - bz], [px + ax - bx, pz + az - bz],
        ]
        for (let k = 0; k < 4; k++) {
          const [x0, z0] = cantos[k], [x1, z1] = cantos[(k + 1) % 4]
          atual.pos.push(x0, py, z0, x1, py, z1, x1, py + 0.98, z1)
          atual.pos.push(x0, py, z0, x1, py + 0.98, z1, x0, py + 0.98, z0)
        }
      }
    }

    anterior = atualPt
  }
  fecha()
  return saida
}
