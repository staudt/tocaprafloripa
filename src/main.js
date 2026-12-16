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
import { Player, TUNING, pilotoAutomatico, peAutomatico } from './entities/player.js'
import { Transito } from './entities/traffic.js'
import { criaUno, CORES_UNO } from './entities/car/unoMille.js'
import { POPULARES } from './entities/car/populares.js'
import { animaRodas, texturaTexto } from './entities/car/carFactory.js'
import { Cameras, VISOES, CAM } from './render/camera.js'
import { criaFarois } from './render/farois.js'
import { Particulas, FumacaDePneu, MarcasDePneu } from './render/particulas.js'
import { Hud, PULA_FOLGA } from './ui/hud.js'
import { ControlesToque, ehToque } from './ui/toque.js'
import { Dialogo, Marcos, FalasDeFora } from './ui/dialogue.js'
import { Som } from './audio/engine.js'
import { ESTACOES } from './data/musicas.js'

// ---------------------------------------------------------------- parâmetros de URL
const params = new URLSearchParams(location.search)
let sInicial = Number(params.get('s') ?? 0) || 0
const marcoPedido = params.get('marco')   // ?marco=beiraRio começa 800 m antes dele
const corEscolhida = params.get('cor')
const horaPedida = params.has('hora') ? Number(params.get('hora')) : null
const chuvaPedida = params.has('chuva') ? Number(params.get('chuva')) : null
let autoPiloto = params.get('auto') === '1'     // só pra tirar foto e conferir cenário
const camPedida = params.has('cam') ? Number(params.get('cam')) - 1 : null
// ?radio=2 abre na segunda estação, ?radio=0 desligado; sem isso, a última escolhida
const radioPedido = params.has('radio') ? Number(params.get('radio')) - 1 : null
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
// no celular a tela tem 3× de densidade e a GPU não: 1,5 já fica nítido
renderer.setPixelRatio(Math.min(devicePixelRatio, ehToque() ? 1.5 : 1.75))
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
player.obstaculos = cenario.userData.obstaculos
player.reset(sInicial)

const corUno = corEscolhida
  ? parseInt(corEscolhida, 16)
  : CORES_UNO[0].cor
const uno = criaUno({ cor: corUno })
uno.rotation.order = 'YXZ'
scene.add(uno)

// faróis de verdade, presos na carroceria (acendem quando escurece)
const farois = criaFarois(uno)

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
const falasDeFora = new FalasDeFora({ el: document.getElementById('hud-falas'), camera })
transito.falas = falasDeFora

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
  player.obstaculos = cenario.userData.obstaculos
  player.reset(s0)
  camRig.track = track
  camRig.encaixa(player, uno)
  falasDeFora.limpa()
  transito = new Transito(scene, track, POPULARES, { etapa })
  transito.falas = falasDeFora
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

// o que aconteceu na viagem, pro resumo da chegada (não é placar: é lembrança)
const viagem = { derrapadas: 0, pancadas: 0, rachas: 0 }
let chegou = false

/** No fim da etapa: cartão em tela cheia, troca por baixo dele, e segue. */
function fimDeEtapa() {
  if (trocando) return
  trocando = true
  const cartao = etapa.cartaoFim ?? { titulo: 'Fim da etapa', sub: '' }
  const proxima = etapaIdx + 1 < ETAPAS.length ? etapaIdx + 1 : null
  cortina.querySelector('.cortina-titulo').textContent = cartao.titulo
  cortina.querySelector('.cortina-sub').textContent = proxima === null
    ? (cartao.subFinal ?? cartao.sub) : cartao.sub
  cortina.classList.add('on')
  if (proxima === null) { chegada(); return }
  setTimeout(() => {
    montaEtapa(proxima, 0)
    setTimeout(() => { cortina.classList.remove('on'); trocando = false }, 1600)
  }, 1400)
}

/**
 * A chegada em Floripa: o cartão fica na tela, com o resumo da viagem e o
 * botão de ir de novo. O Uno para (a simulação congela por trás do cartão).
 */
function chegada() {
  chegou = true
  const n = (k, um, varios) => `${k} ${k === 1 ? um : varios}`
  document.getElementById('cortina-resumo').replaceChildren(
    document.createTextNode(`PORTO ALEGRE → FLORIANÓPOLIS · ${ETAPAS.length} ETAPAS`),
    document.createElement('br'),
    document.createTextNode([
      n(viagem.derrapadas, 'derrapada', 'derrapadas'),
      n(viagem.pancadas, 'pancada', 'pancadas'),
      n(viagem.rachas, 'racha ganho', 'rachas ganhos'),
    ].join(' · ')),
  )
  setTimeout(() => {
    rodando = false
    som.mudo(true)
    cortina.classList.add('final')
    document.getElementById('cortina-fim').classList.remove('hidden')
  }, 1300)
}

/** De volta pro começo: Porto Alegre, de manhã cedo, com a família inteira. */
function viajaDeNovo() {
  if (!chegou) return
  chegou = false
  viagem.derrapadas = viagem.pancadas = viagem.rachas = 0
  document.getElementById('cortina-fim').classList.add('hidden')
  cortina.classList.remove('final')
  montaEtapa(0, 0)
  hud.mostra()
  rodando = true
  som.mudo(document.hidden)
  setTimeout(() => { cortina.classList.remove('on'); trocando = false }, 600)
}
document.getElementById('cortina-botao')?.addEventListener('click', (e) => {
  e.currentTarget.blur()
  viajaDeNovo()
})

// ---------------------------------------------------------------- pular
// O botão à direita do trilho (ou o N) leva pro começo do próximo lugar da
// etapa: o Uno aparece um pouco antes, andando, a tempo de ver a placa de
// boas-vindas. Depois do último lugar, pula pra próxima etapa.
const PULA_ANTES = 90
function pulaProximo() {
  if (!rodando || trocando) return
  const prox = etapa.marcos.find((m) => m.s > player.s + PULA_FOLGA)
  if (!prox) { fimDeEtapa(); return }
  const s0 = Math.max(0, prox.s - PULA_ANTES)
  const v = Math.max(player.v, TUNING.vMax * 0.55)
  player.reset(s0)
  player.v = v
  player.marcha = 3
  transito.reinicia(s0)
  falasDeFora.limpa()
  marcas.limpa?.()
  camRig.encaixa(player, uno)
  dialogo.limpa()
  dialogo.sincroniza(s0)
  marcos.sincroniza(s0)
}
document.getElementById('rota-pula')?.addEventListener('mousedown', (e) => e.preventDefault())
document.getElementById('rota-pula')?.addEventListener('click', (e) => {
  e.currentTarget.blur()
  pulaProximo()
})

const input = new Input()
const debug = new Debug()
input.onDebugToggle = () => debug.alterna()
input.onPula = () => pulaProximo()
input.onCamera = (i) => {
  const v = camRig.troca(i)
  hud.avisaCamera(v)
}
if (camPedida !== null) camRig.troca(camPedida)

// controles de toque: liga já no celular, ou no primeiro dedo que encostar
// (tablet com teclado, notebook com tela de toque)
const toque = new ControlesToque(input, document.getElementById('hud'))
if (ehToque()) toque.liga()
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') toque.liga() }, { capture: true })
const som = new Som()

// ---------------------------------------------------------------- rádio
// No menu, ← → giram o dial (e o primeiro toque já liga o som, pra ouvir a
// estação antes de sair); no jogo, o R troca. A escolha fica guardada; quem
// nunca escolheu começa com o rádio desligado.
const radio = som.radio
const LEMBRA_RADIO = 'tocaprafloripa.radio'
{
  let ini = radioPedido
  if (ini === null) { try { ini = Number(localStorage.getItem(LEMBRA_RADIO) ?? -1) } catch { ini = -1 } }
  radio.estacao = Number.isFinite(ini) && ini >= -1 && ini < ESTACOES.length ? ini : 0
}
function mostraRadioNoMenu(info) {
  const est = document.getElementById('radio-estacao')
  const mus = document.getElementById('radio-musica')
  if (!est || !mus) return
  if (info.desligado) {
    est.textContent = 'RÁDIO DESLIGADO'
  } else {
    const b = document.createElement('b')
    b.textContent = info.estacao.freq
    est.replaceChildren(document.createTextNode(info.estacao.nome + ' '), b)
  }
  mus.textContent = info.desligado ? 'silêncio na estrada'
    : info.musica ? `♪ ${info.musica.nome}` : `${info.estacao.jeito} · ◀ ▶ troca`
}
radio.onMusica = (info) => {
  mostraRadioNoMenu(info)
  if (rodando) hud.avisaRadio(info)
}
mostraRadioNoMenu(radio.info)
function giraRadio(passo) {
  som.iniciar()
  const info = passo ? radio.gira(passo) : radio.proxima()
  try { localStorage.setItem(LEMBRA_RADIO, String(radio.estacao)) } catch { /* sem localStorage */ }
  return info
}
input.onRadio = () => {
  if (!rodando || trocando) return
  const info = giraRadio(0)
  dialogo.reage('radio_' + (info.estacao?.id ?? 'desligado'))
}
for (const [id, passo] of [['radio-ant', -1], ['radio-prox', 1]]) {
  const b = document.getElementById(id)
  b?.addEventListener('mousedown', (e) => e.preventDefault())
  b?.addEventListener('click', (e) => { e.currentTarget.blur(); giraRadio(passo) })
}

// ---------------------------------------------------------------- simulação
const _fr = {}
let rodando = false

function update(dt) {
  if (!rodando) return
  input.update()
  if (autoPiloto) {
    // segue o meio da pista e tira o pé antes da curva que não dá — serve
    // pra percorrer a etapa sem ninguém no volante
    input.steer = pilotoAutomatico(player, 0)
    const pe = peAutomatico(player)
    input.throttle = pe.throttle
    input.brake = pe.brake
    input.freioMao = false
    // agora que bater existe, o piloto automático freia atrás de quem está
    // na faixa dele (senão não atravessa um engarrafamento sem rodar)
    let gap = Infinity, vLider = 0
    for (const c of transito.ativos) {
      const ds = c.s - player.s - (c.def.comp + 3.7) * 0.5
      if (ds > -1 && ds < gap && Math.abs(c.x - player.x) < (c.def.larg + 1.58) * 0.5 + 0.4) {
        gap = ds; vLider = c.v
      }
    }
    const seguro = 6 + Math.max(0, player.vs - vLider) * 1.1
    if (gap < seguro) {
      input.throttle = 0
      input.brake = player.vs > vLider ? Math.min(1, 0.4 + (seguro - gap) / 8) : 0
    }
  }
  player.molhado = clima.molhado
  player.update(dt, input)
  if (player.s > track.comprimento - 60) fimDeEtapa()
  if (player.trocou) som.trocaMarcha()
  transito.update(dt, player, som)
  trataEventos()
  dialogo.update(dt, player.s, clima)
  falasDeFora.update(dt)
  marcos.update(dt, player.s)
  som.update(dt, player, clima)
}

// ---------------------------------------------------------------- eventos
// O que aconteceu neste passo (batida, derrapada, racha...) vira letreiro,
// som, faísca e falação. Quem gera é o player e o trânsito.
const sorteia = (l) => l[(Math.random() * l.length) | 0]
let relogio = 0, ultimoSentaOPe = -99
const nomeDe = (c) => (c?.def?.nome ?? 'carro').toUpperCase()

function trataEventos() {
  relogio += 1 / 60
  for (const e of player.eventos) {
    switch (e.tipo) {
      case 'acidente':
        viagem.pancadas++
        hud.aviso(sorteia(['PANCADA!', 'CATAPIMBA!', 'BAH!', 'EITA, LOCO!']),
          e.forca > 0.7 ? 'que rodada' : '', 'ruim', 1.6)
        dialogo.reage('acidente')
        estouro(e.forca)
        break
      case 'recuperou': dialogo.agenda('depoisDoAcidente', 2.2); break
      case 'derrapada':
        viagem.derrapadas++
        hud.aviso('DERRAPADA!', `${e.t.toFixed(1).replace('.', ',')} s · senta o pé carregado`, 'bom', 1.2)
        dialogo.reage('derrapada')
        break
      case 'turboLiga':
        if (relogio - ultimoSentaOPe > 10) hud.aviso('SENTA O PÉ!', '', '', 0.8)
        ultimoSentaOPe = relogio
        break
      case 'corredor':
        hud.aviso('RACHA!', `${nomeDe(e.carro)} QUER CORRER`, '', 1.6)
        dialogo.reage('corredor')
        break
      case 'ganhouRacha': viagem.rachas++; hud.aviso('DEIXOU PRA TRÁS!', '', 'bom'); dialogo.reage('ganhouRacha'); break
      case 'perdeuRacha': hud.aviso('PERDEU O RACHA', '', 'ruim'); dialogo.reage('perdeuRacha'); break
      case 'brabo':
        hud.aviso('BRABO NA COLA!', 'senta o pé pra despistar', 'ruim', 1.8)
        dialogo.reage('brabo')
        break
      case 'braboDesistiu': hud.aviso('DESPISTOU!', '', 'bom'); dialogo.reage('braboDesistiu'); break
      case 'fechou': hud.aviso('FECHOU!', '', '', 0.9); dialogo.reage('fechou'); break
      case 'levouPancada': dialogo.reage('levouPancada'); break
      case 'contramao':
        hud.aviso('CONTRAMÃO!', 'Floripa é pro outro lado', 'ruim', 1.8)
        dialogo.reage('contramao')
        break
      case 'desvirou': dialogo.reage('desvirou'); break
      case 'obstaculo':
        som.toque(0.4 + e.forca * 0.6)
        dialogo.reage('obstaculo')
        break
      case 'batida': case 'raspao': case 'guardrail': case 'foraDaPista':
      case 'turbo': case 'buzinaram':
        dialogo.reage(e.tipo)
        break
    }
  }
  player.eventos.length = 0
}

// cacos, fumaça e faísca no lugar da pancada
const _pb = new THREE.Vector3()
const FAISCA = [1.0, 0.78, 0.3], CACO = [0.85, 0.88, 0.9], POEIRA = [0.75, 0.7, 0.66]
function estouro(forca) {
  uno.updateMatrixWorld()
  const e = uno.matrixWorld.elements
  const fx = -e[8], fz = -e[10]          // pra frente (nariz em −Z)
  _pb.set(0, 0.6, -1.9).applyMatrix4(uno.matrixWorld)
  const v = player.v
  for (let k = 0; k < 26 + forca * 30; k++) {
    const cor = k % 3 === 0 ? FAISCA : k % 3 === 1 ? CACO : POEIRA
    const fumo = cor === POEIRA
    particulas.emite(
      _pb.x + (Math.random() - 0.5) * 1.2, _pb.y + Math.random() * 0.4, _pb.z + (Math.random() - 0.5) * 1.2,
      fx * v * 0.5 + (Math.random() - 0.5) * 7, 1 + Math.random() * 4, fz * v * 0.5 + (Math.random() - 0.5) * 7,
      cor, fumo ? 0.35 + Math.random() * 0.3 : 0.05 + Math.random() * 0.06,
      fumo ? 1.2 + Math.random() * 0.6 : 0.5 + Math.random() * 0.4,
      fumo ? { cresce: 1.2, sobe: 0.5, pico: 0.7 } : { cresce: 0, sobe: -9, pico: 1 },
    )
  }
}

/** faísca saindo do flanco que raspa no guard-rail */
function faiscas(dt) {
  if (!player.raspandoGuard || player.v < 14) return
  const lado = player.raspandoGuard
  const e = uno.matrixWorld.elements
  const fx = -e[8], fz = -e[10]
  for (let k = 0; k < 3; k++) {
    _pb.set(lado * 0.78, 0.3 + Math.random() * 0.2, -1.2 + Math.random() * 2.4).applyMatrix4(uno.matrixWorld)
    particulas.emite(
      _pb.x, _pb.y, _pb.z,
      fx * player.v * 0.55 + e[0] * lado * (1 + Math.random() * 2), 0.5 + Math.random() * 2.5,
      fz * player.v * 0.55 + e[2] * lado * (1 + Math.random() * 2),
      Math.random() < 0.5 ? FAISCA : [1, 0.95, 0.7], 0.04 + Math.random() * 0.04, 0.25 + Math.random() * 0.2,
      { cresce: 0, sobe: -8, pico: 1 },
    )
  }
}

const _vis = {}

function render(dt, alfa) {
  // ---- posiciona o Uno, interpolando entre dois passos da simulação ----
  const v = player.interpola(rodando ? alfa : 1, _vis)
  track.getFrame(v.s, _fr)
  // o rumo do Uno é de verdade (pode estar de lado, de ré, na contramão):
  // a pista só dá a base. A ladeira vale pela direção em que ele aponta.
  const ang = anguloDoRumo(_fr.rumo) - v.guinada
  // capotando, o carro precisa subir meia largura pra não afundar no chão
  const ergue = Math.abs(Math.sin(v.capota)) * 0.8
  uno.position.set(
    _fr.x + _fr.rightX * v.x,
    _fr.y + v.altura + ergue,
    _fr.z + _fr.rightZ * v.x,
  )
  uno.rotation.set(
    -Math.atan(_fr.subida * Math.cos(v.guinada)) + v.arfagem,
    ang - v.giro,
    v.rolagem + v.capota - Math.atan(_fr.subida * Math.sin(v.guinada)),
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
  if (rodando) faiscas(dt)
  particulas.ajustaEscala(camera, renderer.domElement.height)
  particulas.update(dt)
  marcas.update(dt)
  farois.update(dt, clima.escuridao)

  renderer.render(scene, camera)
  dialogo._posiciona()
  falasDeFora.posiciona()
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
  if (toque.ativo) deitaATela()
  menu.classList.add('saindo')
  setTimeout(() => menu.classList.add('hidden'), 500)
  hud.mostra()
  hud.avisaRadio(radio.info)
}
btn.addEventListener('click', comeca)

/**
 * No celular: tela cheia e deitada. O Android aceita travar a orientação só
 * em tela cheia; o iPhone não faz nem um nem outro, e aí o jogo segue em pé
 * (tem layout pros dois jeitos). Falhar aqui é normal e silencioso.
 */
function deitaATela() {
  const raiz = document.documentElement
  if (document.fullscreenElement || !raiz.requestFullscreen) return
  raiz.requestFullscreen({ navigationUI: 'hide' })
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {})
}
addEventListener('keydown', (e) => {
  if (!rodando && !chegou && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    giraRadio(e.code === 'ArrowLeft' ? -1 : 1)
    return
  }
  if (rodando || (e.code !== 'Enter' && e.code !== 'Space')) return
  e.preventDefault()
  if (chegou) viajaDeNovo()
  else comeca()
})

document.addEventListener('visibilitychange', () => som.mudo(document.hidden || chegou))

// primeiro quadro desenhado já no menu, pra não abrir numa tela preta
loop.start()

// ---------------------------------------------------------------- atalhos de dev
if (import.meta.env?.DEV) {
  window.__jogo = { toque, player, track, etapa, camRig, VISOES, CAM, TUNING, renderer, scene, transito, clima, particulas, marcas, camera, uno, som, input,
    piloto: (liga) => { autoPiloto = !!liga } }
}
