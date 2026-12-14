import * as THREE from 'three'
import { Loop } from './core/loop.js'
import { Input } from './core/input.js'
import { Debug } from './core/debug.js'
import { Track, anguloDoRumo } from './world/track.js'
import { constroiPista, zonaEm } from './world/trackBuilder.js'
import { constroiCenario } from './world/scenery.js'
import { Clima } from './world/clima.js'
import { ETAPAS } from './world/stages/index.js'
import { PROPS } from './world/props.js'
import { Player, TUNING } from './entities/player.js'
import { Transito } from './entities/traffic.js'
import { criaUno, CORES_UNO } from './entities/car/unoMille.js'
import { POPULARES } from './entities/car/populares.js'
import { animaRodas, texturaTexto } from './entities/car/carFactory.js'
import { Cameras, VISOES, CAM } from './render/camera.js'
import { Particulas, FumacaDePneu, MarcasDePneu } from './render/particulas.js'
import { Hud } from './ui/hud.js'
import { Dialogo, Marcos } from './ui/dialogue.js'
import { Som } from './audio/engine.js'

// ---------------------------------------------------------------- parâmetros de URL
const params = new URLSearchParams(location.search)
let sInicial = Number(params.get('s') ?? 0) || 0
const marcoPedido = params.get('marco')   // ?marco=beiraRio começa 800 m antes dele
const corEscolhida = params.get('cor')
const horaPedida = params.has('hora') ? Number(params.get('hora')) : null
const chuvaPedida = params.has('chuva') ? Number(params.get('chuva')) : null
const autoPiloto = params.get('auto') === '1'   // só pra tirar foto e conferir cenário
const camPedida = params.has('cam') ? Number(params.get('cam')) - 1 : null
let etapaIdx = Math.max(0, Math.min(ETAPAS.length - 1, (Number(params.get('etapa')) || 1) - 1))
// ?marco=pedagio sozinho acha em que etapa o marco mora
if (marcoPedido && !params.has('etapa')) {
  const i = ETAPAS.findIndex((e) => e.cenario.some((r) => r.marco === marcoPedido))
  if (i >= 0) etapaIdx = i
}

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('game')
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, powerPreference: 'high-performance',
})
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.NoToneMapping

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 2400)

function redimensiona() {
  const w = innerWidth, h = innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
addEventListener('resize', redimensiona)
redimensiona()

// ---------------------------------------------------------------- mundo
// Tudo o que depende da etapa é `let`: no fim de uma, montaEtapa() desmonta
// pista, cenário e trânsito e monta os da próxima, sem recarregar a página.
let etapa = ETAPAS[etapaIdx]
let track = new Track(etapa)
const clima = new Clima(scene, { hora: horaPedida ?? etapa.horaInicial ?? 5.4, etapa })
if (horaPedida !== null) clima.horaTravada = true
if (chuvaPedida !== null) { clima.chuva = chuvaPedida; clima.chuvaTravada = true }

let pista = constroiPista(track, etapa)
scene.add(pista)

/** painéis de texto das placas e do pórtico */
function texturaPainel(texto, painel) {
  const prop = texto.estilo ?? 'rodovia'
  const w = 512
  const h = Math.max(128, Math.round((painel.altura / painel.largura) * w))
  if (prop === 'portico') {
    return texturaTexto([
      { txt: texto.linhas[0], x: 0.5, y: 0.33, tam: h * 0.26, cor: '#dfe6d6', espaco: 3 },
      { txt: texto.linhas[1], x: 0.5, y: 0.68, tam: h * 0.42, cor: '#f2f6ea', espaco: 5 },
    ], { w, h, bg: '#4e5c45' })
  }
  if (prop === 'outdoor') {
    return texturaTexto([
      { txt: texto.linhas[0], x: 0.5, y: 0.36, tam: h * 0.24, cor: texto.cor ?? '#ffffff' },
      { txt: texto.linhas[1] ?? '', x: 0.5, y: 0.68, tam: h * 0.3, cor: texto.cor2 ?? '#ffd21e' },
    ], { w, h, bg: texto.fundo ?? '#2a4f9c' })
  }
  // placa verde de rodovia
  const n = texto.linhas.length
  const itens = texto.linhas.map((l, i) => ({
    txt: l, x: 0.5, y: (i + 0.62) / n, tam: (h / n) * 0.62, cor: '#f4f6f0',
    fonte: '"Segoe UI", Arial, sans-serif', estilo: 'bold',
  }))
  return texturaTexto(itens, { w, h, bg: '#1f6b4a' })
}

let cenario = constroiCenario(track, etapa, PROPS, { texturaPainel })
if (marcoPedido) {
  const m = cenario.userData.marcos.find((k) => k.id === marcoPedido)
  if (m) sInicial = Math.max(0, m.s - (m.antes ?? 800))
  else console.warn('marco desconhecido:', marcoPedido, cenario.userData.marcos.map((k) => k.id))
}
scene.add(cenario)

// ---------------------------------------------------------------- jogador
const player = new Player(track)
player.reset(sInicial)

const corUno = corEscolhida
  ? parseInt(corEscolhida, 16)
  : CORES_UNO[0].cor
const uno = criaUno({ cor: corUno })
uno.rotation.order = 'YXZ'
scene.add(uno)

// mancha de luz dos faróis no asfalto — truque barato, nada de shadow map
const farois = (() => {
  const cv = document.createElement('canvas')
  cv.width = 128; cv.height = 256
  const c = cv.getContext('2d')
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, 'rgba(255,240,205,0)')
  g.addColorStop(0.35, 'rgba(255,240,205,0.85)')
  g.addColorStop(1, 'rgba(255,240,205,0)')
  c.fillStyle = g
  c.beginPath(); c.moveTo(64, 256); c.lineTo(128, 0); c.lineTo(0, 0); c.closePath(); c.fill()
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const geo = new THREE.PlaneGeometry(11, 30).rotateX(-Math.PI / 2)
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false, opacity: 0.4,
    blending: THREE.AdditiveBlending, fog: true,
  }))
  m.renderOrder = 4
  m.visible = false
  scene.add(m)
  return m
})()

const _fFar = {}
function posicionaFarois(fr) {
  track.getFrame(player.s + 13, _fFar)
  farois.position.set(
    _fFar.x + _fFar.rightX * player.x * 0.8,
    _fFar.y + 0.06,
    _fFar.z + _fFar.rightZ * player.x * 0.8,
  )
  farois.rotation.y = anguloDoRumo(_fFar.rumo) + player.deriva * 0.5
}

/** cor da poeira levantada, conforme a zona */
const _poeira = { cor: [0.78, 0.62, 0.42], terra: false }
function corPoeira(s) {
  const z = zonaEm(etapa, s)
  const c = new THREE.Color(z.chao)
  _poeira.cor[0] = Math.min(1, c.r * 1.5 + 0.25)
  _poeira.cor[1] = Math.min(1, c.g * 1.5 + 0.22)
  _poeira.cor[2] = Math.min(1, c.b * 1.5 + 0.2)
  _poeira.terra = !!z.terra
  return _poeira
}

const camRig = new Cameras(camera, track)
camRig.encaixa(player, uno)

const particulas = new Particulas(scene, 560)
const marcas = new MarcasDePneu(scene)
const fumaca = new FumacaDePneu(particulas, marcas)

let transito = new Transito(scene, track, POPULARES, { etapa })
transito.reinicia(sInicial)

// ---------------------------------------------------------------- interface
let hud = new Hud(etapa, track, etapaIdx)
let dialogo = new Dialogo({
  etapa, el: document.getElementById('hud-falas'), carro: uno, camera,
})
let marcos = new Marcos(etapa.entradas, document.getElementById('hud-marco'))
dialogo.sincroniza(sInicial)
marcos.sincroniza(sInicial)

// ---------------------------------------------------------------- troca de etapa
const cortina = document.getElementById('cortina')
let trocando = false

/** Desmonta a etapa atual e monta a de índice `i`, com o carro em `s0`. */
function montaEtapa(i, s0 = 0) {
  scene.remove(pista); pista.userData.dispose?.()
  scene.remove(cenario); cenario.userData.dispose?.()
  for (const c of [...transito.ativos, ...transito.contra]) transito._solta(c)

  etapaIdx = i
  etapa = ETAPAS[i]
  track = new Track(etapa)
  pista = constroiPista(track, etapa)
  scene.add(pista)
  cenario = constroiCenario(track, etapa, PROPS, { texturaPainel })
  scene.add(cenario)

  player.track = track
  player.reset(s0)
  camRig.track = track
  camRig.encaixa(player, uno)
  transito = new Transito(scene, track, POPULARES, { etapa })
  transito.reinicia(s0)
  clima.etapa = etapa
  if (!clima.horaTravada) clima.hora = etapa.horaInicial ?? clima.hora
  marcas.limpa?.()

  hud = new Hud(etapa, track, i)
  dialogo.limpa?.()
  dialogo = new Dialogo({ etapa, el: document.getElementById('hud-falas'), carro: uno, camera })
  marcos = new Marcos(etapa.entradas, document.getElementById('hud-marco'))
  dialogo.sincroniza(s0)
  marcos.sincroniza(s0)
  if (import.meta.env?.DEV) Object.assign(window.__jogo, { player, track, etapa, transito })
}

/** No fim da etapa: cartão em tela cheia, troca por baixo dele, e segue. */
function fimDeEtapa() {
  if (trocando) return
  trocando = true
  const cartao = etapa.cartaoFim ?? { titulo: 'Fim da etapa', sub: '' }
  const proxima = etapaIdx + 1 < ETAPAS.length ? etapaIdx + 1 : null
  cortina.querySelector('.cortina-titulo').textContent = cartao.titulo
  cortina.querySelector('.cortina-sub').textContent = proxima === null
    ? (cartao.subFinal ?? 'a viagem continua na próxima versão') : cartao.sub
  cortina.classList.add('on')
  setTimeout(() => {
    montaEtapa(proxima ?? 0, 0)
    setTimeout(() => { cortina.classList.remove('on'); trocando = false }, 1600)
  }, 1400)
}

const input = new Input()
const debug = new Debug()
input.onDebugToggle = () => debug.alterna()
input.onCamera = (i) => {
  const v = camRig.troca(i)
  hud.avisaCamera(v)
}
if (camPedida !== null) camRig.troca(camPedida)
const som = new Som()

// ---------------------------------------------------------------- simulação
const _fr = {}
let rodando = false

function update(dt) {
  if (!rodando) return
  input.update()
  if (autoPiloto) {
    // mantém o carro no eixo contrapondo a força centrífuga — serve pra
    // percorrer a etapa sem ninguém no volante
    const k = track.curvaturaEm(player.s)
    const empurra = k * player.v * player.v * TUNING.centrifuga
    input.steer = Math.max(-1, Math.min(1, -player.x * 0.55 + empurra / 5))
    input.throttle = 1
    input.brake = 0
  }
  player.molhado = clima.molhado
  player.update(dt, input)
  if (player.s > track.comprimento - 60) fimDeEtapa()
  if (player.trocou) som.trocaMarcha()
  transito.update(dt, player, som)
  dialogo.update(dt, player.s, clima)
  marcos.update(dt, player.s)
  som.update(dt, player, clima)
}

const _vis = {}

function render(dt, alfa) {
  // ---- posiciona o Uno, interpolando entre dois passos da simulação ----
  const v = player.interpola(rodando ? alfa : 1, _vis)
  track.getFrame(v.s, _fr)
  const ang0 = anguloDoRumo(_fr.rumo)
  const ang = ang0 - v.guinada
  // gira em volta do eixo dianteiro, não do centro: desloca o corpo de volta
  // pelo tanto que o pivô andaria se o giro fosse no meio do carro
  const d = TUNING.pivoDeriva
  uno.position.set(
    _fr.x + _fr.rightX * v.x + d * (Math.sin(ang) - Math.sin(ang0)),
    _fr.y,
    _fr.z + _fr.rightZ * v.x + d * (Math.cos(ang) - Math.cos(ang0)),
  )
  uno.rotation.set(
    -Math.atan(_fr.subida) + v.arfagem,
    ang,
    v.rolagem,
  )
  animaRodas(uno, v.rodaAng, v.rodaEsterco)
  transito.desenha(rodando ? alfa : 1)

  // a fumaça lê as rodas da matriz do carro, e as câmeras presas ao Uno
  // (cabine, roda) leem a mesma matriz: ela precisa estar pronta antes
  uno.updateMatrixWorld()
  camRig.update(dt, player, TUNING.vMax, uno, input)
  clima.update(dt, camera, player, _fr.rumo)
  pista.userData.atualizaAgua(clima.paleta)
  cenario.userData.atualizaVivos(dt, player.s, clima)
  fumaca.update(dt, player, uno, _fr, corPoeira(player.s))
  particulas.ajustaEscala(camera, renderer.domElement.height)
  particulas.update(dt)
  marcas.update(dt)
  farois.visible = clima.escuridao > 0.35
  if (farois.visible) {
    farois.material.opacity = Math.min(0.5, (clima.escuridao - 0.35) * 1.1)
    posicionaFarois(_fr)
  }

  renderer.render(scene, camera)
  dialogo._posiciona()
  hud.update(dt, player)
  debug.extra.transito = transito.quantidade
  debug.update(loop, player, renderer, track)
}

const loop = new Loop({ update, render })

// ---------------------------------------------------------------- início
const menu = document.getElementById('menu')
const btn = document.getElementById('btn-jogar')

function comeca() {
  if (rodando) return
  rodando = true
  som.iniciar()
  menu.classList.add('saindo')
  setTimeout(() => menu.classList.add('hidden'), 500)
  hud.mostra()
}
btn.addEventListener('click', comeca)
addEventListener('keydown', (e) => {
  if (!rodando && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); comeca() }
})

document.addEventListener('visibilitychange', () => som.mudo(document.hidden))

// primeiro quadro desenhado já no menu, pra não abrir numa tela preta
loop.start()

// ---------------------------------------------------------------- atalhos de dev
if (import.meta.env?.DEV) {
  window.__jogo = { player, track, etapa, camRig, VISOES, CAM, TUNING, renderer, scene, transito, clima, particulas, marcas, camera, uno, som, input }
}
