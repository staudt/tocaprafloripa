import * as THREE from 'three'
import { Loop } from './core/loop.js'
import { Input } from './core/input.js'
import { Debug } from './core/debug.js'
import { Track, anguloDoRumo } from './world/track.js'
import { constroiPista } from './world/trackBuilder.js'
import { constroiCenario } from './world/scenery.js'
import { Ceu } from './world/sky.js'
import { etapa1 } from './world/stages/etapa1.js'
import { PROPS } from './world/props.js'
import { Player, TUNING } from './entities/player.js'
import { Transito } from './entities/traffic.js'
import { criaUno, CORES_UNO } from './entities/car/unoMille.js'
import { POPULARES } from './entities/car/populares.js'
import { animaRodas, texturaTexto } from './entities/car/carFactory.js'
import { CameraPerseguicao } from './render/camera.js'
import { Hud } from './ui/hud.js'
import { Dialogo, Marcos } from './ui/dialogue.js'
import { Som } from './audio/engine.js'

// ---------------------------------------------------------------- parâmetros de URL
const params = new URLSearchParams(location.search)
const sInicial = Number(params.get('s') ?? 0) || 0
const corEscolhida = params.get('cor')
const autoPiloto = params.get('auto') === '1'   // só pra tirar foto e conferir cenário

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
const etapa = etapa1
const track = new Track(etapa)
const ceu = new Ceu(scene, etapa.paleta)

const pista = constroiPista(track, etapa)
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

const cenario = constroiCenario(track, etapa, PROPS, { texturaPainel })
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

const camRig = new CameraPerseguicao(camera, track)
camRig.encaixa(player)

const transito = new Transito(scene, track, POPULARES, { densidade: 1 })
transito.reinicia(sInicial)

// ---------------------------------------------------------------- interface
const hud = new Hud(etapa, track)
const dialogo = new Dialogo(etapa.id, document.getElementById('hud-falas'))
const marcos = new Marcos(etapa.entradas, document.getElementById('hud-marco'))
dialogo.sincroniza(sInicial)
marcos.sincroniza(sInicial)

const input = new Input()
const debug = new Debug()
input.onDebugToggle = () => debug.alterna()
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
  player.update(dt, input)
  if (player.trocou) som.trocaMarcha()
  transito.update(dt, player, som)
  dialogo.update(dt, player.s)
  marcos.update(dt, player.s)
  som.update(dt, player)
}

function render(dt) {
  // ---- posiciona o Uno ----
  track.getFrame(player.s, _fr)
  uno.position.set(
    _fr.x + _fr.rightX * player.x,
    _fr.y,
    _fr.z + _fr.rightZ * player.x,
  )
  uno.rotation.set(
    -Math.atan(_fr.subida) + player.arfagem,
    anguloDoRumo(_fr.rumo) - player.guinada,
    player.rolagem,
  )
  animaRodas(uno, player.rodaAng, player.rodaEsterco)

  camRig.update(dt, player, TUNING.vMax)
  ceu.update(dt, camera, _fr.rumo)

  renderer.render(scene, camera)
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
  window.__jogo = { player, track, etapa, camRig, TUNING, renderer, scene, transito }
}
