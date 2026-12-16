import { zonaEm } from '../world/trackBuilder.js'
import { invasao } from '../world/obstaculos.js'
import { impacto, pontoDeContato, forcasDeslize } from './impacto.js'

/**
 * Condução de carro de verdade, com tempero de fliperama.
 *
 * O Uno é um "modelo de bicicleta": um eixo na frente, um atrás, cada um com
 * um pneu que agarra até um limite e depois escorrega. O carro tem RUMO
 * próprio (`psi`, em relação à pista) e velocidade própria, então ele aponta
 * pra onde quiser — inclusive pra trás. Disso sai o que um jogo pseudo-3D não
 * tem:
 *
 *   - curva depende da velocidade: a aderência dá no máximo ~1 g de lado, e
 *     a curva fechada a toda pede tirar o pé ou atravessar o carro;
 *   - curva come velocidade: pneu fazendo força de lado arrasta;
 *   - freio com volante joga peso pra frente, a traseira alivia e o carro
 *     gira — é assim que entra uma derrapada;
 *   - dá pra dar meia-volta, andar de ré e ir na contramão.
 *
 * Por cima, as ajudas de fliperama: o volante tem curso que encolhe com a
 * velocidade (tecla cheia é o limite do pneu, não além), a derrapada tem um
 * "segura-ângulo" que mantém o carro atravessado enquanto o volante estiver
 * pra dentro, e nenhum carro roda sozinho a toda — rodar é só batendo.
 *
 * O resto continua igual: motor com joelho nos 100, "senta o pé", marchas,
 * batida de corpo rígido (impacto.js), e tudo que é importante vira `evento`.
 *
 * Unidades: metros, segundos e radianos do MUNDO. O velocímetro mostra menos
 * (ver `escalaVel`). Ângulos e lados: +x é a direita da pista, `psi` positivo
 * é o nariz apontando pra direita, `r` positivo é girando pra direita.
 */

export const TUNING = {
  // ---- velocímetro ----
  // 140 no painel é um Uno no limite e é o número que soa certo; a estrada,
  // porém, passa como se fossem uns 180. Isso aqui é a conversão.
  escalaVel: 1.3,
  kmhJoelho: 100,        // até aqui o Uno vai ligeiro
  kmhTopo: 140,          // daqui pra cima não passa sem sentar o pé
  kmhTurbo: 162,         // sentando o pé, o motor urra e passa do topo

  // ---- longitudinal (m/s² do mundo) ----
  potencia: 11.5,        // empuxo saindo do zero
  quedaAteJoelho: 0.42,  // fração do empuxo perdida até o joelho
  cauda: 1.45,           // empuxo no joelho, minguando até zero no topo
  folgaTopo: 0.8,        // m/s além do topo pra onde a cauda mira (pra chegar)
  sangra: 0.6,           // 1/s: acima do topo, o quanto devolve
  freio: 16,
  arrasto: 0.9,          // m/s² de resistência no topo, sem acelerador
  reRolamento: 1.4,      // m/s² constante quando sem acelerador
  ladeira: 16,           // m/s² por unidade de inclinação

  // ---- ré ----
  reEngata: 0.35,        // s parado segurando o freio até engatar a ré
  reForca: 5,
  reVMax: 7,

  // ---- marchas ----
  marchas: [0.25, 0.45, 0.65, 0.83, 1.0],   // fração do topo em que troca
  histerese: 0.88,
  // giro de verdade, só pro som: a marcha leva o motor até rpmTroca e, na
  // troca, o giro cai pela razão entre as marchas
  rpmLenta: 900,
  rpmTroca: 5000,
  rpmCorte: 6200,
  rpmArrancada: 2100,    // embreagem patinando na saída, pé no fundo
  dipTroca: 0.26,        // s de queda de torque ao trocar
  dipForca: 0.42,

  // ---- senta o pé ----
  turboMax: 100,
  turboGasto: 15,        // por segundo (dá ~6,5 s de barra cheia)
  turboCarga: 2.6,       // por segundo cruzando: quem enche mesmo é a derrapada
  turboPot: 1.45,        // multiplica o empuxo até o joelho
  turboCauda: 3.6,       // empuxo no joelho com o pé sentado
  turboTroca: 1.13,      // segura a marcha: troca com o giro lá em cima
  turboResfria: 3.2,     // s de descanso depois de secar a barra

  // ---- chassi (Uno: 2,36 m entre-eixos, motor e peso na frente) ----
  entreEixos: 2.36,
  cgFrente: 0.95,        // m do centro de massa ao eixo dianteiro (~60% na frente)
  inercia: 1.0,          // Iz/(m·a·b): abaixo de 1 o carro vira mais solto
  transfere: 0.2,        // altura do CG / entre-eixos: quanto peso o freio joga pra frente
  cargaMin: 0.38,        // fração mínima do peso num eixo
  subpassos: 4,

  // ---- pneu ----
  // Força lateral cresce com o ângulo de escorregamento até o pico e depois
  // cai pra `deslizando`: pneu passado do pico é pneu de lado, sem segurar.
  grip: 10.4,            // m/s² de aderência no asfalto seco (~1,06 g)
  picoFrente: 0.12,      // rad de escorregamento no pico, dianteira
  picoTras: 0.1,
  deslizando: 0.8,
  // A traseira agarra um tanto mais que a frente: no limite o carro sai de
  // frente (abre a curva) em vez de rodar. Quem solta a traseira é o freio,
  // o freio de mão e a derrapada — de propósito.
  gripTraseira: 1.18,
  // Tempero de fliperama: devagar o pneu agarra muito mais (manobra fácil na
  // cidade, curva de esquina sem drama) e a toda um tanto menos que o honesto
  // — a curva rápida é que pede tirar o pé. `grip` é o valor no joelho.
  gripBaixa: 1.75,       // × grip até kmhGripBaixa
  gripAlta: 0.92,        // × grip a partir de kmhGripAlta
  kmhGripBaixa: 40,
  kmhGripAlta: 145,
  agarreVolta: 1.2,      // s pra recuperar esse agarre depois da derrapada
  arrastoPneu: 0.35,     // m/s² de arrasto por m/s² de força lateral × escorregamento
  aderencia: { asfalto: 1, terra: 0.62, molhado: 0.78, terraMolhada: 0.5 },

  // ---- volante ----
  // O curso máximo encolhe com a velocidade: tecla cheia dá o pneu no pico
  // (a curva mais fechada que o carro faz naquela velocidade), nunca além.
  volanteMax: 0.6,       // rad nas rodas, parado: dá meia-volta numa rua
  volantePico: 1.05,     // × pico do pneu: folga do curso a toda
  volanteRapido: 0.2,    // s pra ir de centro a batente (teclado)
  volanteCentra: 0.11,   // s pra voltar ao centro
  autoContra: 0.6,       // quanto a roda se alinha sozinha com o carro escorregando

  // ---- estabilidade ----
  amorteceGiro: 2.2,     // 1/s: segura o carro quando ele escorrega sem querer
  betaMax: 0.85,         // rad (~49°): a toda, daqui o carro não passa — não roda sozinho
  segura: 40,            // força do limite acima
  vRoda: 18,             // m/s (~50 no painel) acima dos quais o limite vale inteiro

  // ---- fora da pista ----
  foraArrasto: 3.0,      // m/s² extra na terra
  foraVMax: 0.52,        // fração do topo no barranco
  margemFora: 4,         // m além do acostamento onde trava de vez

  // ---- derrapada ----
  driftVMin: 17,         // m/s (~47 no painel) pra conseguir atravessar
  driftTapinha: 0.35,    // s: freio segurado mais que isso é frear, não derrapar
  driftFreio: 0.3,       // fração do freio que vale durante o tapinha
  driftAng: 0.38,        // ~22° atravessado, volante neutro-pra-dentro
  driftAngExtra: 0.22,   // a mais com o volante todo pra dentro
  // Freio de mão (espaço) segurado na derrapada: atravessa mais e fecha mais
  // a linha. É a derrapada pesada; a do tapinha é a leve.
  driftMaoAng: 0.16,
  driftMaoCorta: 2.6,    // × driftCorta
  driftMaoTraseira: 0.75, // a traseira já está solta: o freio de mão tira só mais um pouco
  contraEsterco: 0.6,    // o quanto o contra-esterço fecha o ângulo
  driftTraseira: 0.55,   // aderência que sobra na traseira atravessada
  driftMola: 26,         // 1/s²: o segura-ângulo
  driftAmorte: 10,       // 1/s
  driftContra: 0.9,      // quanto as rodas se alinham sozinhas com o caminho, atravessado
  driftVolante: 1.3,     // × curso: o quanto o volante ainda fecha/abre a linha
  driftCorta: 0.25,      // × grip de força extra pra dentro, volante todo pra dentro
  driftRaspa: 2.4,       // m/s² que a derrapada come com o pé no fundo (mais sem)
  driftCarrega: 17,      // turbo por segundo bem atravessado
  driftSolta: 0.35,      // s de volante solto/contra até sair da derrapada
  driftMinima: 0.7,      // s pra derrapada contar (estilingue, aviso, falas)
  driftNatural: 0.2,     // rad de escorregada que vira derrapada se o volante for junto
  // Saindo da derrapada o carro endireita sozinho por um instante: amortece o
  // giro, puxa o ângulo pra zero e devolve o agarre da traseira aos poucos.
  // Sem isso ele saía feito pêndulo — a traseira agarrava de uma vez, chicoteava
  // pro outro lado, e a tecla de quem corrigia virava uma derrapada nova.
  endireita: 0.9,        // s de ajuda depois da derrapada (some aos poucos)
  endireitaMola: 14,     // 1/s²: puxa o ângulo de volta pra zero
  endireitaAmorte: 7,    // 1/s: segura o giro que sobrou
  endireitaVolante: 0.6, // quanto do volante some nesse instante (as rodas seguem o caminho)
  estilingue: 4.2,       // m/s² de empurrão na saída
  estilingueMax: 1.3,    // s de empurrão, no máximo
  maoTraseira: 0.3,      // aderência da traseira com o freio de mão puxado
  maoFreio: 5.5,

  // ---- contramão ----
  contramaoAng: 1.9,     // rad (~110°) de rumo contra a pista
  contramaoT: 1.2,       // s andando assim até a família reparar

  // ---- caixa do Uno (pra beira, guard-rail e o que tem plantado nela) ----
  meioComp: 1.85,
  meiaLarg: 0.77,
  faceGuardrail: 0.55,   // m além do acostamento onde fica a face da viga (scenery.js)

  // ---- batida ----
  // Quem decide a pancada é a física (impacto.js): um impulso no ponto onde
  // as latarias se tocam, com a massa de cada um. Pegou no meio, freia;
  // pegou na quina, gira — o Uno e o outro, cada um pro seu lado. Forte o
  // bastante, o Uno perde o controle e escorrega até o pneu segurar.
  batidaForte: 12,       // m/s de aproximação no ponto de contato: daí pra cima é acidente
  batidaParede: 18,      // m/s entrando no guard-rail (~25° a 140): idem
  pancada: 6,            // m/s: daí pra cima a batida é impulso de verdade (abaixo, encostão)
  quique: 0.2,           // fração da aproximação que volta (lataria amassa, não quica)
  quiqueParede: 0.15,
  atritoLataria: 0.35,   // raspão entre as latarias no impulso
  giroPerde: 2.2,        // rad/s de giro depois da pancada: daí pra cima também perde o controle
  // o pneu de quem perdeu o controle (forcasDeslize): escorrega de lado
  // segurando quase tudo, e rolando segura pouco (o pai no freio)
  deslizeMu: 0.9,        // × grip
  deslizeRola: 0.3,      // fração do atrito que vale rolando
  deslizePico: 0.3,      // rad: o pneu vai saturando até uns 2× isso (tanh)
  deslizeVSat: 1.5,      // m/s: abaixo disso o atrito amacia (para sem tremer)
  bitola: 0.65,          // m, meia bitola: a roda freada esfrega dos dois lados e come o giro
  descontroleMin: 0.45,  // s sem volante, no mínimo
  // acelerando de novo, o pai traz o carro de volta pro rumo da viagem
  voltaGiro: 2.8,        // rad/s, no máximo
  voltaGanho: 14,        // 1/s: o quanto ele brigar com o carro
  voltaLibera: 3.2,      // rad/s: girando mais que isso, o acelerador ainda não pega
  pulo: 2.2,             // m/s de sacolejo numa pancada forte (no máximo)
  gravidade: 22,
  imune: 1.0,            // s sem contar acidente novo depois de recuperar

  // ---- visual ----
  rolagem: 0.0085,       // rad por m/s² de força lateral
  arfagem: 0.016,
  estercoVisual: 1.35,
}

/** m/s do mundo para um número do painel, e vice-versa */
export const kmhPraV = (kmh) => kmh / 3.6 * TUNING.escalaVel
export const vPraKmh = (v) => v * 3.6 / TUNING.escalaVel
// Referência de "a toda" pra quem só quer uma fração (câmera, som, HUD)
TUNING.vMax = kmhPraV(TUNING.kmhTopo)

const G = 9.81
const expSmooth = (atual, alvo, tau, dt) =>
  atual + (alvo - atual) * (1 - Math.exp(-dt / Math.max(1e-4, tau)))
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
/** ângulo em (−π, π] */
const embrulha = (a) => a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2))
/** interpola ângulo pelo caminho mais curto */
const mixAng = (a, b, t) => a + embrulha(b - a) * t

/** quanto o pneu agarra a mais (ou a menos) nesta velocidade do mundo */
export function fatorGrip(v) {
  const T = TUNING
  const t = smooth(kmhPraV(T.kmhGripBaixa), kmhPraV(T.kmhGripAlta), Math.abs(v))
  return T.gripBaixa + (T.gripAlta - T.gripBaixa) * t
}

/**
 * Força lateral do pneu (m/s², por massa do carro) para um escorregamento
 * `alfa`: sobe até o pico e cai pra `deslizando`. `fmax` já vem com carga,
 * piso e o que o pneu está gastando pra frente.
 */
function pneu(alfa, pico, fmax) {
  const u = Math.abs(alfa) / pico
  const f = u < 1 ? u * (2 - u)
    : Math.max(TUNING.deslizando, 1 - (u - 1) * (1 - TUNING.deslizando) * 0.7)
  return -Math.sign(alfa) * f * fmax
}

const NINGUEM = { steer: 0, throttle: 0, brake: 0, boost: false, freioMao: false }
// trazendo o carro de volta depois da pancada: só o acelerador vale
const SO_ACEL = { steer: 0, throttle: 0, brake: 0, boost: false, freioMao: false }
// o que não sai do lugar (guard-rail, poste) pra impacto.js
const FIXO = { s: 0, x: 0, vs: 0, vx: 0, r: 0, m: Infinity, I: Infinity }
const _fd = {}

export class Player {
  constructor(track) {
    this.track = track
    this.reset()
  }

  reset(s = 0) {
    this.s = s
    this.x = 0
    this.psi = 0              // rumo do nariz em relação à pista, rad
    this.r = 0                // velocidade de giro, rad/s
    this.vf = 0               // m/s pra onde o nariz aponta
    this.vl = 0               // m/s pro lado direito do carro
    this.vs = 0               // m/s ao longo da pista (negativo = voltando)
    this.vx = 0               // m/s de lado na pista
    this.delta = 0            // rad de esterço nas rodas
    this.beta = 0             // rad: pra onde o carro anda em relação ao nariz
    this.aLat = 0             // m/s² de força lateral (pra rolagem e câmera)
    this.aLong = 0
    this.aPedal = 0
    this.alfaF = 0; this.alfaR = 0
    this.re = false
    this.reT = 0
    this.marcha = 1
    this.dip = 0
    this.turbo = TUNING.turboMax
    this.turboAtivo = false
    this.turboT = 0           // s seguidos de pé sentado
    this.resfria = 0
    this.resfriando = 0
    this.foraDaPista = false
    this.foraT = 0
    this.deriva = 0           // = −beta: + é a traseira indo pra esquerda (fumaça, som)
    this.derrapando = 0       // 0..1, pra fumaça e som
    this.aderencia = 1
    this.agarre = 1           // 0..1: quanto do agarre de fliperama o pneu tem agora
    this.contramao = false
    this.contramaoT = 0
    // derrapada
    this.drift = false
    this.driftLado = 0
    this.driftT = 0
    this.driftSoltaT = 0
    this.endireita = 0        // s que ainda restam da ajuda pra sair da derrapada
    this.freioT = 0
    this.impulso = 0          // s de estilingue que ainda faltam
    // batida: { t, fase } enquanto o Uno está sem controle depois de uma
    // pancada. 'solto' escorrega por conta da física; 'volta' é o pai
    // acelerando e trazendo o carro pro rumo da viagem
    this.rodopio = null
    this.altura = 0           // m, só visual: o sacolejo
    this.vy = 0
    this.imune = 0
    this.sacode = 0           // guinada de susto quando alguém dá pancada
    this.raspandoGuard = 0
    this.naParede = false
    this._noObstaculo = 0
    this.eventos = []

    this.rodaAng = 0
    this.rodaEsterco = 0
    this.rolagem = 0
    this.arfagem = 0
    this.guinada = 0          // rumo desenhado: psi + susto
    this.tremor = 0
    this.aceleracao = 0
    this.pedal = 0
    this.piso = 0
    this.trocou = false
    this.bateu = 0
    this.ant = {
      s, x: 0, rolagem: 0, arfagem: 0, guinada: 0, rodaAng: 0, rodaEsterco: 0,
      altura: 0,
    }
  }

  /** algo aconteceu: o main entrega pro HUD, som e falas no fim do passo */
  evento(tipo, dados = {}) {
    this.eventos.push({ tipo, ...dados })
  }

  _fotografa() {
    const a = this.ant
    a.s = this.s; a.x = this.x; a.rolagem = this.rolagem; a.arfagem = this.arfagem
    a.guinada = this.guinada; a.rodaAng = this.rodaAng
    a.rodaEsterco = this.rodaEsterco
    a.altura = this.altura
  }

  /** estado desenhável, misturando o passo anterior com o atual (alfa 0..1) */
  interpola(alfa, out = {}) {
    const a = this.ant, m = (p, q) => p + (q - p) * alfa
    out.s = m(a.s, this.s)
    out.x = m(a.x, this.x)
    out.rolagem = m(a.rolagem, this.rolagem)
    out.arfagem = m(a.arfagem, this.arfagem)
    out.guinada = mixAng(a.guinada, this.guinada, alfa)
    out.rodaAng = m(a.rodaAng, this.rodaAng)
    out.rodaEsterco = m(a.rodaEsterco, this.rodaEsterco)
    out.altura = m(a.altura, this.altura)
    return out
  }

  /** velocidade no chão (módulo) — velocímetro, som, câmera. Atravessado
   * o carro continua andando o mesmo tanto, então o ponteiro não despenca. */
  get v() { return Math.hypot(this.vf, this.vl) }
  set v(val) {
    // muda o tamanho da velocidade sem mudar a direção
    const atual = Math.hypot(this.vf, this.vl)
    if (atual > 0.1) { const k = val / atual; this.vf *= k; this.vl *= k }
    else { this.vf = val; this.vl = 0 }
    this._praPista()
  }
  get rapidez() { return this.v }
  /** compatibilidade: velocidade de lado na pista */
  get vLat() { return this.vx }

  get kmh() { return vPraKmh(this.v) }
  get vMaxAtual() { return kmhPraV(this.turboAtivo ? TUNING.kmhTurbo : TUNING.kmhTopo) }
  get marchaPainel() { return this.re ? 'R' : this.marcha }

  /**
   * Troca a velocidade pelo referencial da pista (quem bate é o trânsito, que
   * vive em (s, x)). O carro continua apontado pro mesmo lado.
   */
  mudaVel(vs, vx) {
    const c = Math.cos(this.psi), sn = Math.sin(this.psi)
    this.vs = vs; this.vx = vx
    this.vf = vs * c + vx * sn
    this.vl = -vs * sn + vx * c
  }

  _praPista() {
    const c = Math.cos(this.psi), sn = Math.sin(this.psi)
    this.vs = this.vf * c - this.vl * sn
    this.vx = this.vf * sn + this.vl * c
  }

  /** fração do topo em que a marcha g (1..5) troca pra cima */
  _troca(g) {
    const T = TUNING
    return T.marchas[g - 1] * (this.turboAtivo && g < T.marchas.length ? T.turboTroca : 1)
  }

  /** 0..1 — barra de giro do HUD */
  get rpm() {
    return Math.max(0.08, Math.min(1, (this.rotacao - TUNING.rpmLenta) /
      (TUNING.rpmTroca - TUNING.rpmLenta)))
  }
  /** giro do motor em rpm, pro som: proporcional à roda na marcha engatada */
  get rotacao() {
    const T = TUNING
    const fim = T.marchas[this.marcha - 1] * T.vMax
    let r = this.v / fim * T.rpmTroca
    if (this.marcha === 1) r = Math.max(r, T.rpmLenta + (T.rpmArrancada - T.rpmLenta) * this.pedal)
    return Math.min(T.rpmCorte, Math.max(T.rpmLenta, r))
  }

  /**
   * Curso máximo do volante (rad nas rodas) a uma velocidade: o bastante pra
   * levar o pneu da frente ao pico na curva mais fechada que a aderência
   * deixa, e nunca mais que `volanteMax`.
   */
  volanteMaxEm(v) {
    const T = TUNING
    const v2 = Math.max(1, v * v)
    return Math.min(T.volanteMax,
      T.picoFrente * T.volantePico + T.entreEixos * T.grip * fatorGrip(v) * this.aderencia / v2)
  }

  /** empuxo líquido com o pé no fundo, em m/s² */
  _empuxo(v, turbo) {
    const T = TUNING
    const vJ = kmhPraV(T.kmhJoelho)
    const topo = kmhPraV(turbo ? T.kmhTurbo : T.kmhTopo) + T.folgaTopo
    const baixo = T.potencia * (turbo ? T.turboPot : 1) *
      (1 - T.quedaAteJoelho * Math.min(1, v / vJ))
    const cauda = (turbo ? T.turboCauda : T.cauda) *
      Math.max(0, topo - v) / Math.max(1, topo - vJ)
    const w = smooth(vJ * 0.84, vJ * 1.06, v)
    return baixo * (1 - w) + cauda * w
  }

  /**
   * O Uno como corpo rígido pra impacto.js, com o meio em s = 0 (quem chama
   * põe o outro corpo relativo a ele). Depois do impulso, `aplicaCorpo`.
   */
  corpo(L = TUNING.meioComp, W = TUNING.meiaLarg) {
    const T = TUNING
    const b = this._corpo ??= { m: 1 }
    b.s = 0; b.x = this.x; b.psi = this.psi; b.L = L; b.W = W
    b.vs = this.vs; b.vx = this.vx; b.r = this.r
    b.I = T.inercia * T.cgFrente * (T.entreEixos - T.cgFrente)
    return b
  }

  aplicaCorpo(b) {
    this.mudaVel(b.vs, b.vx)
    this.r = b.r
  }

  /**
   * Pancada no que não sai do lugar (guard-rail, poste, árvore): impulso na
   * quina que encostou, normal (ns, nx) apontando dele pro Uno.
   */
  _bateFixo(ns, nx) {
    const A = this.corpo()
    const p = pontoDeContato(A, null, ns, nx)
    FIXO.s = p.s; FIXO.x = p.x
    impacto(A, FIXO, ns, nx, p.s, p.x, { e: TUNING.quiqueParede, atrito: 0.4 })
    this.aplicaCorpo(A)
  }

  /**
   * Pancada forte. A velocidade e o giro já vieram do impulso (impacto.js):
   * aqui o Uno só perde o controle e escorrega até o pneu segurar de novo.
   * `forca` (0..1) é pro susto: som, cacos, letreiro. Devolve se contou como
   * acidente novo — batendo de novo enquanto ainda escorrega, a física vale
   * mas a família não se assusta duas vezes.
   */
  acidente(forca, motivo = 'batida') {
    const T = TUNING
    forca = clamp(forca, 0, 1)
    const novo = !this.rodopio && this.imune <= 0
    this.rodopio = { t: 0, fase: 'solto' }
    this.drift = false
    this.endireita = 0
    this.impulso = 0
    this.turboAtivo = false
    this.re = false
    this.reT = 0
    if (!novo) return false
    this.vy = Math.max(this.vy, T.pulo * forca)
    this.evento('acidente', { forca, motivo, giro: Math.abs(this.r) })
    return true
  }

  /**
   * Sem controle depois da pancada. A física leva o carro (ver `forcasDeslize`
   * no passo); o que se decide aqui é quando o pai pega o volante de volta:
   * assim que o carro assenta andando pra frente, ou quando ele acelera de
   * novo e traz o Uno pro rumo da viagem (fase 'volta'). Parado atravessado,
   * frear ou virar o volante também devolve o carro.
   */
  _descontrole(dt, input) {
    const T = TUNING
    const rd = this.rodopio
    rd.t += dt
    if (rd.t < T.descontroleMin) return
    const alinhado = Math.abs(this.psi) < (rd.fase === 'volta' ? 0.12 : 0.3) && Math.abs(this.r) < 1
      && this.vf > 1 && Math.abs(this.vl) < 2.5
    if (alinhado || rd.t > 10) return this._recupera()
    const parado = this.v < 2.5 && Math.abs(this.r) < 0.6
    if (rd.fase === 'volta') {
      if (input.brake > 0.5 || input.freioMao) this._recupera()
    } else if (input.throttle > 0.3 && Math.abs(this.r) < T.voltaLibera) {
      rd.fase = 'volta'
    } else if (parado && (input.brake > 0.5 || input.freioMao || Math.abs(input.steer) > 0.5)) {
      this._recupera()
    }
  }

  _recupera() {
    this.rodopio = null
    this.imune = TUNING.imune
    // andando, sai com a mesma ajuda de quem sai da derrapada
    if (this.vf > 5) this.endireita = TUNING.endireita
    this.evento('recuperou')
  }

  /** empurrão de lado (raspão, ou alguém brabo jogando o carro em cima) */
  empurrao(lado, forca) {
    this.mudaVel(this.vs, this.vx + lado * forca * 0.55)
    // a pancada torce o carro: quem leva do lado esquerdo vira o nariz pra direita
    this.r += lado * Math.min(0.9, forca * 0.08)
    this.sacode += lado * Math.min(0.2, forca * 0.03)
    this.bateu = Math.min(1, this.bateu + 0.5)
  }

  update(dt, input) {
    const T = TUNING
    const tr = this.track
    this.trocou = false
    this._fotografa()
    this.imune = Math.max(0, this.imune - dt)

    // sem controle, ninguém pilota (trazendo de volta, só o acelerador vale)
    if (this.rodopio) this._descontrole(dt, input)
    const rd = this.rodopio
    let inp = input
    if (rd?.fase === 'volta') { SO_ACEL.throttle = input.throttle; inp = SO_ACEL }
    else if (rd) inp = NINGUEM

    // ---------------- senta o pé ----------------
    if (this.resfria > 0) this.resfria = Math.max(0, this.resfria - dt)
    const querTurbo = inp.boost && this.resfria <= 0 && this.turbo > 0
      && this.vf > T.vMax * 0.22 && !this.re
    const ligouAgora = querTurbo && !this.turboAtivo
    this.turboAtivo = querTurbo
    if (querTurbo) {
      this.turbo = Math.max(0, this.turbo - T.turboGasto * dt)
      if (this.turbo <= 0) this.resfria = T.turboResfria
      this.turboT += dt
      if (ligouAgora) this.evento('turboLiga')
      if (this.turboT >= 1.3 && this.turboT - dt < 1.3) this.evento('turbo')
    } else {
      this.turboT = 0
      if (this.resfria <= 0 && inp.throttle > 0.1) {
        this.turbo = Math.min(T.turboMax, this.turbo + T.turboCarga * dt)
      }
    }
    this.resfriando = this.resfria > 0 ? this.resfria / T.turboResfria : 0

    // ---------------- fora da pista ----------------
    const zona = zonaEm(tr.etapa, this.s)
    const hw = tr.meiaLargura(this.s)
    const acost = zona.acostamento ?? 4.5
    const borda = hw + acost * 0.55
    const limite = zona.guardrail ? hw + acost + 0.45 : hw + acost + T.margemFora
    this.foraDaPista = Math.abs(this.x) > borda
    const quaoFora = this.foraDaPista
      ? Math.min(1, (Math.abs(this.x) - borda) / Math.max(1.5, limite - borda))
      : 0
    if (this.foraDaPista && this.v > 8) {
      this.foraT += dt
      if (this.foraT >= 2.2 && this.foraT - dt < 2.2) this.evento('foraDaPista')
    } else this.foraT = 0

    // ---------------- aderência ----------------
    const molhado = this.molhado ?? 0
    const terra = Math.min(1, (zona.terra ? 0.9 : 0) + quaoFora * 0.9)
    this.piso = terra
    this.pedal = inp.throttle
    const seco = T.aderencia.asfalto * (1 - terra) + T.aderencia.terra * Math.min(1, terra)
    const umido = T.aderencia.molhado * (1 - terra) + T.aderencia.terraMolhada * Math.min(1, terra)
    this.aderencia = seco * (1 - molhado) + umido * molhado

    // ---------------- ré: parado, segurando o freio ----------------
    if (!this.re) {
      if (this.vf < 0.6 && inp.brake > 0.5 && inp.throttle < 0.1 && !this.rodopio) {
        this.reT += dt
        if (this.reT > T.reEngata) this.re = true
      } else this.reT = 0
    } else if (inp.throttle > 0.1 && this.vf > -0.8) {
      this.re = false
      this.reT = 0
    }
    // de ré os pedais trocam: o freio puxa pra trás, o acelerador segura
    const acel = this.re ? inp.brake : inp.throttle
    const freia = this.re ? inp.throttle : inp.brake

    // ---------------- freio: tapinha ou frear de verdade ----------------
    this.freioT = freia > 0.5 ? this.freioT + dt : 0
    const tapinha = this.freioT > 0 && this.freioT <= T.driftTapinha

    // ---------------- derrapada: entra ----------------
    // pedida (tapinha ou freio de mão com volante), ou natural: o carro já
    // escorregou e o volante foi junto pra dentro
    const ladoNariz = -Math.sign(this.beta)
    if (!this.drift && !this.rodopio && !this.re && this.vf > T.driftVMin
      && Math.abs(inp.steer) > 0.45
      && ((inp.freioMao || tapinha)
        || (this.endireita <= 0 && Math.abs(this.beta) > T.driftNatural && inp.steer * ladoNariz > 0))) {
      this.drift = true
      this.driftLado = Math.sign(inp.steer)
      this.driftT = 0
      this.driftSoltaT = 0
      this.endireita = 0
    }

    // ---------------- longitudinal (força nas rodas da frente) ----------------
    const topo = this.vMaxAtual * (1 - quaoFora * (1 - T.foraVMax))
    let emp = this.re ? T.reForca * Math.max(0, 1 - (-this.vf) / T.reVMax)
      : this._empuxo(Math.max(0, this.vf), this.turboAtivo)
    if (this.dip > 0) { this.dip -= dt; emp *= T.dipForca }

    const sentido = this.re ? -1 : 1
    let motor = acel > 0.02 ? emp * acel * sentido : 0
    // resistências: sempre contra o movimento
    let resiste = acel > 0.02 ? 0 : T.reRolamento + T.arrasto * (this.v / T.vMax) ** 2
    if (this.vf > topo) resiste += (this.vf - topo) * (this.foraDaPista ? 1.4 : T.sangra)
    // durante a derrapada o freio é tapinha: segura um pouco, não mata
    const fFreio = this.drift || (tapinha && Math.abs(inp.steer) > 0.45 && this.vf > T.driftVMin)
      ? T.driftFreio : 1
    const freioDeVerdade = freia * T.freio * fFreio
    resiste += freioDeVerdade
    // roda travada freia o carro reto; atravessado, quem freia é o pneu de lado
    if (inp.freioMao) resiste += T.maoFreio * (this.drift ? 0.4 : 1) * (1 - smooth(0.12, 0.45, Math.abs(this.beta)))
    resiste += quaoFora * T.foraArrasto
    if (this.impulso > 0) {
      this.impulso = Math.max(0, this.impulso - dt)
      motor += T.estilingue
    }
    const ladeira = -tr.subidaEm(this.s) * T.ladeira * Math.cos(this.psi)

    // saindo da derrapada: 1 logo que saiu, 0 quando a ajuda acabou
    if (this.endireita > 0) this.endireita = Math.max(0, this.endireita - dt)
    const endireitando = T.endireita > 0 ? smooth(0, 1, this.endireita / T.endireita) : 0

    // ---------------- volante ----------------
    const vAbs = Math.abs(this.vf)
    const dMax = this.volanteMaxEm(vAbs)
    // escorregando sem derrapada pedida, a roda se alinha com pra onde o carro
    // anda (é o caster): o volante solto já segura
    const fora = Math.sign(this.beta) * Math.max(0, Math.abs(this.beta) - 0.07)
    const alinha = !this.drift && this.vf > 5 ? clamp(fora * T.autoContra, -0.3, 0.3) : 0
    // Atravessado, as rodas apontam sozinhas pra onde o carro anda (é o
    // contra-esterço que o piloto faria) e o volante só diz se a linha fecha
    // ou abre. Sem isso o pneu da frente arrasta de lado e a derrapada morre.
    // Logo depois dela, um tico disso continua: o contra-esterço que a pessoa
    // ainda segura não joga o carro pro outro lado.
    const alvoD = this.drift
      ? clamp(this.beta * T.driftContra + inp.steer * dMax * T.driftVolante, -T.volanteMax, T.volanteMax)
      : clamp(inp.steer * dMax * (1 - T.endireitaVolante * endireitando)
        + (endireitando > 0 ? this.beta * T.driftContra * endireitando : alinha), -T.volanteMax, T.volanteMax)
    const centrando = Math.abs(alvoD) < Math.abs(this.delta) || Math.sign(alvoD) !== Math.sign(this.delta)
    const curso = this.drift ? Math.max(dMax, 0.5) : dMax
    const passo = curso / (centrando ? T.volanteCentra : T.volanteRapido) * dt
    this.delta += clamp(alvoD - this.delta, -passo, passo)

    // ---------------- deriva pedida (segura-ângulo) ----------------
    let betaAlvo = 0
    if (this.drift) {
      const dentro = inp.steer * this.driftLado      // +1 = volante pra dentro
      let ang = T.driftAng + T.driftAngExtra * Math.max(0, dentro)
        + (inp.freioMao ? T.driftMaoAng : 0)
      if (dentro < 0) ang *= 1 - Math.min(1, -dentro) * T.contraEsterco
      ang *= Math.min(1, 0.6 + this.aderencia * 0.4)
      betaAlvo = -this.driftLado * ang
      const solto = inp.freioMao ? dentro < -0.2 : dentro < 0.2
      this.driftSoltaT = solto ? this.driftSoltaT + dt : 0
      this.driftT += dt
      const sai = this.driftSoltaT > T.driftSolta || this.vf < T.driftVMin * 0.7
        || this.freioT > 0.6 || this.rodopio
      if (sai) this._saiDaDerrapada()
    }
    const atravessado = this.drift ? Math.min(1, Math.abs(this.beta) / T.driftAng) : 0

    // ---------------- dinâmica, em subpassos ----------------
    const L = T.entreEixos, a = T.cgFrente, b = L - a
    const k2 = T.inercia * a * b
    const gripBase = T.grip * this.aderencia
    // Derrapando ou de freio de mão, o carro perde o agarre de fliperama na
    // hora (senão devagar a traseira não soltava nunca) e recupera devagar.
    // Os dois eixos juntos: se a frente voltasse a agarrar antes da
    // traseira, o carro saía da derrapada chicoteando. Raspando no
    // guard-rail também: o pneu agarrando a mais só empurrava o carro contra
    // a defensa, e ela comia a velocidade até quase parar.
    this.agarre = this.drift || inp.freioMao || this.naParede ? 0
      : Math.min(1, this.agarre + dt / T.agarreVolta)
    const n = T.subpassos, h = dt / n
    let latSoma = 0, longSoma = 0
    // peso: o freio joga pra frente, o acelerador pra trás
    const cargaF = clamp(b / L - T.transfere * this.aPedal / G, T.cargaMin, 1 - T.cargaMin)
    // o pneu de quem perdeu o controle (ver impacto.js)
    const pd = this._pd ??= {}
    if (rd) {
      pd.a = a; pd.b = b; pd.k2 = k2; pd.cargaF = b / L
      pd.mu = T.grip * this.aderencia * T.deslizeMu
      // trazendo de volta, a roda gira solta (quem freia é o pneu de lado)
      pd.rola = rd.fase === 'volta' ? 0.04 : T.deslizeRola
      pd.pico = T.deslizePico; pd.vSat = T.deslizeVSat; pd.bitola = T.bitola
    }
    for (let i = 0; i < n; i++) {
      let ax, ay, yaw
      if (rd) {
        // sem controle: a física da pancada manda, e o pneu só escorrega
        forcasDeslize(this.vf, this.vl, this.r, pd, _fd)
        ax = _fd.ax + ladeira
        ay = _fd.ay
        yaw = _fd.yaw
        if (rd.fase === 'volta') {
          // o pai acelerando e virando tudo: o carro volta pro rumo da viagem.
          // De lado ainda, o pé é leve (senão sai em arco pela pista afora)
          const rAlvo = clamp(embrulha(-this.psi) * 3, -T.voltaGiro, T.voltaGiro)
          yaw += (rAlvo - this.r) * T.voltaGanho
          ax += motor * (0.25 + 0.75 * smooth(0, 0.9, Math.cos(this.psi)))
        }
        this.alfaF = this.alfaR = 0
      } else {
        // O agarre de fliperama é pra quem anda reto no pneu: de lado, o
        // carro escorrega com o pneu honesto (senão ele chicoteava na volta)
        const rapG = Math.hypot(this.vf, this.vl)
        const deLado = rapG > 2 ? smooth(0.12, 0.4, Math.abs(Math.atan2(this.vl, Math.max(Math.abs(this.vf), 0.5)))) : 0
        const fVel = fatorGrip(rapG)
        const fGrip = fVel > 1 ? 1 + (fVel - 1) * (1 - deLado) * this.agarre : fVel
        const gripPiso = gripBase * fGrip
        // pneu que está freando ou puxando tem menos pra dar de lado
        const pedeF = (motor - Math.sign(this.vf) * freioDeVerdade * 0.7) / (gripPiso * 1.4)
        const pedeR = (freioDeVerdade * 0.3) / (gripPiso * 1.4)
        let fmaxF = gripPiso * cargaF * Math.sqrt(Math.max(0.3, 1 - pedeF * pedeF))
        let fmaxR = gripPiso * T.gripTraseira * (1 - cargaF) * Math.sqrt(Math.max(0.3, 1 - pedeR * pedeR))
        if (inp.freioMao && vAbs > 3) fmaxR *= this.drift ? T.driftMaoTraseira : T.maoTraseira
        if (this.drift) fmaxR *= 1 - (1 - T.driftTraseira) * Math.min(1, this.driftT / 0.15 + 0.3)
        else if (endireitando > 0) fmaxR *= 1 - (1 - T.driftTraseira) * endireitando

        // escorregamento de cada eixo (o denominador não deixa explodir parado)
        const vfA = Math.max(Math.abs(this.vf), 2)
        const c = Math.cos(this.delta), sn = Math.sin(this.delta)
        const vyF = this.vl + a * this.r
        const uF = this.vf * c + vyF * sn, wF = -this.vf * sn + vyF * c
        const alfaF = Math.atan2(wF, Math.max(Math.abs(uF), 2))
        const alfaR = Math.atan2(this.vl - b * this.r, vfA)
        const fyF = pneu(alfaF, T.picoFrente, fmaxF)
        const fyR = pneu(alfaR, T.picoTras, fmaxR)
        this.alfaF = alfaF; this.alfaR = alfaR

        // forças no carro (por massa)
        ax = -fyF * sn
        ay = fyF * c + fyR
        yaw = (a * fyF * c - b * fyR) / k2

        // atravessado de propósito, o carro corta a curva: um empurrão pra
        // dentro, a graça de derrapar
        // (de lado em relação a pra onde ele ANDA, não ao nariz: atravessado,
        // o lado do nariz aponta meio pra trás e o empurrão virava freio)
        const rapC = Math.hypot(this.vf, this.vl)
        if (this.drift && rapC > 1) {
          const corta = this.driftLado * T.driftCorta * gripBase * atravessado
            * clamp(inp.steer * this.driftLado + (inp.freioMao ? 0.3 : 0), 0, 1)
            * (inp.freioMao ? T.driftMaoCorta : 1)
          ax -= corta * this.vl / rapC
          ay += corta * this.vf / rapC
        }

        // motor, freio e arrasto
        const rap = Math.hypot(this.vf, this.vl)
        ax += motor + ladeira
        const contra = resiste
          // (o agarre extra de fliperama não arrasta: curva devagar não come o carro)
          + T.arrastoPneu * (Math.abs(fyF) * Math.abs(alfaF) + Math.abs(fyR) * Math.abs(alfaR)) / fGrip
          + (this.drift ? Math.abs(Math.sin(this.beta)) * T.driftRaspa * (acel > 0.5 ? 1 : 1.6) : 0)
        if (rap > 0.05) {
          ax -= contra * this.vf / rap
          ay -= contra * this.vl / rap * 0.3
        }

        // segura-ângulo da derrapada
        const beta = rap > 2 ? Math.atan2(this.vl, Math.max(Math.abs(this.vf), 0.5)) : 0
        const rCaminho = this.vf > 2 ? (ay) / this.vf : this.r
        if (this.drift) {
          yaw += T.driftMola * (beta - betaAlvo) - T.driftAmorte * (this.r - rCaminho)
        } else if (endireitando > 0 && this.vf > 5) {
          // acabou de sair da derrapada: endireita em vez de chicotear
          yaw += (T.endireitaMola * beta - T.endireitaAmorte * (this.r - rCaminho)) * endireitando
        } else if (Math.abs(beta) > 0.06 && this.vf > 5) {
          // escorregou sem querer: amortece o giro (é o que não deixa chicotear)
          yaw -= T.amorteceGiro * (this.r - rCaminho) * smooth(0.06, 0.25, Math.abs(beta))
        }
        // a toda, ninguém roda sozinho
        // (freio de mão devagar é cavalo de pau de propósito: aí pode)
        const passou = Math.abs(beta) - T.betaMax
        if (passou > 0) {
          const vale = inp.freioMao && !this.drift
            ? smooth(T.vRoda * 1.1, T.vRoda * 1.3, rap) : smooth(T.vRoda * 0.6, T.vRoda, rap)
          yaw += (T.segura * Math.sign(beta) * passou * 3 - T.driftAmorte * (this.r - rCaminho)) * vale
        }
      }

      // integra no referencial do carro
      const vfAnt = this.vf
      this.vf += (ax + this.vl * this.r) * h
      this.vl += (ay - vfAnt * this.r) * h
      this.r += yaw * h
      // (rodando sem controle o carro passa de frente pra trás à vontade)
      if (!rd) {
        // freio não dá ré
        if (Math.sign(this.vf) !== Math.sign(vfAnt) && vfAnt !== 0 && !this.re && motor <= 0) this.vf = 0
        if (this.re && this.vf > 0 && motor < 0) this.vf = 0

        // devagar, o carro é cinemático: vira pelo esterço e não escorrega
        // (devagar no CHÃO: rodando de lado o nariz anda pouco mas o carro não)
        const w = smooth(0.8, 4, Math.hypot(this.vf, this.vl))
        if (w < 1) {
          const rKin = this.vf * Math.tan(this.delta) / L
          this.r = rKin + (this.r - rKin) * w
          this.vl = (b * rKin) + (this.vl - b * rKin) * w
        }
      }

      // anda na pista
      this._praPista()
      const k = tr.curvaturaEm(this.s)
      const sPonto = this.vs / Math.max(0.2, 1 - k * this.x)
      this.s += sPonto * h
      this.x += this.vx * h
      this.psi = embrulha(this.psi + (this.r - k * sPonto) * h)

      latSoma += ay; longSoma += ax
    }
    this.aLat = latSoma / n
    this.aLong = expSmooth(this.aLong, longSoma / n, 0.12, dt)
    // o peso só passeia com o pedal (o arrasto do pneu não conta: senão a
    // própria curva aliviava a traseira e o carro rodava sozinho)
    this.aPedal = expSmooth(this.aPedal, motor - freioDeVerdade
      - (inp.freioMao ? T.maoFreio : 0), 0.15, dt)
    this.beta = this.rapidez > 2 ? Math.atan2(this.vl, Math.max(Math.abs(this.vf), 0.5)) : 0
    this.deriva = -this.beta
    this.aceleracao = this.aLong

    // ---------------- marcha ----------------
    const f = Math.max(0, this.vf) / T.vMax
    let nova = this.marcha
    while (nova < T.marchas.length && f > this._troca(nova)) nova++
    while (nova > 1 && f < T.marchas[nova - 2] * T.histerese) nova--
    if (nova !== this.marcha) {
      if (nova > this.marcha) { this.dip = T.dipTroca; this.trocou = true }
      this.marcha = nova
    }

    // ---------------- fumaça, barra do turbo ----------------
    const rap = this.rapidez
    const sobraF = Math.abs(this.alfaF) / T.picoFrente - 1.1
    const sobraR = Math.abs(this.alfaR) / T.picoTras - 0.9
    // sem controle, fumaça é o pneu arrastando de lado (ou o carro girando)
    this.derrapando = rd
      ? clamp(Math.max(Math.abs(this.vl) / 4, Math.abs(this.r) * 0.4), 0, 1) * Math.min(1, rap / 3)
      : clamp(Math.max((Math.abs(this.beta) - 0.07) / 0.3, sobraR * 1.2, sobraF * 0.7,
        inp.freioMao && rap > 5 ? 0.6 : 0), 0, 1) * Math.min(1, rap / 8)
    if (Math.abs(this.beta) > 0.16 && this.vf > T.driftVMin && this.resfria <= 0
      && !this.turboAtivo && !rd) {
      this.turbo = Math.min(T.turboMax, this.turbo +
        T.driftCarrega * Math.min(1, Math.abs(this.beta) / T.driftAng) * dt)
    }

    // ---------------- poste, árvore, muro, placa... ----------------
    this._bateNoCenario(dt)

    // ---------------- beira: guard-rail ou barranco ----------------
    // O guard-rail para a LATARIA, não o meio do carro: quanto o Uno ocupa
    // de lado depende de como ele está apontado (de lado, ocupa o comprimento)
    const ocupa = T.meioComp * Math.abs(Math.sin(this.psi)) + T.meiaLarg * Math.abs(Math.cos(this.psi))
    const parede = zona.guardrail ? hw + acost + T.faceGuardrail - ocupa : limite
    if (Math.abs(this.x) > parede) {
      const excesso = Math.abs(this.x) - parede
      const lado = Math.sign(this.x)
      const pra = this.vx * lado                    // quanto ainda vai pra fora
      let vs = this.vs, vx = this.vx
      if (zona.guardrail) {
        this.x = lado * parede
        if (this.rodopio) {
          // sem controle a defensa é física: a quina que encosta leva o
          // impulso — é a traseira batendo depois da frente que segura o giro
          this._bateFixo(0, -lado)
          vs = this.vs; vx = this.vx
        } else if (pra > 0) {
          if (pra > T.batidaParede) {
            // de frente demais no guard-rail é pancada de verdade: impulso na
            // quina que encostou, e o carro sai girando pra longe da defensa
            this._bateFixo(0, -lado)
            this.acidente((pra - T.batidaParede) / 18 + 0.35, 'guardrail')
            vs = this.vs; vx = this.vx
          } else {
            vx = -lado * pra * 0.2
            // a pancada come velocidade uma vez; encostado, é só raspar
            const perde = pra > 3 && !this.naParede ? pra * 0.35 : pra * 0.04 + 3 * dt
            vs -= Math.sign(vs) * Math.min(Math.abs(vs), perde)
          }
        }
        this.naParede = true
        vs -= Math.sign(vs) * Math.min(Math.abs(vs) * 0.01, 1.2 * dt)
        // raspando, a defensa vai deitando o carro junto dela, pro lado
        // paralelo mais perto (pra frente ou pra trás na pista): ninguém fica
        // de nariz — ou de traseira, de ré — enfiado no guard-rail
        // (sem controle quem manda é a física; trazendo de volta, a 'volta')
        const sentido = Math.sign(this.vf) || (this.re ? -1 : 1)
        const entra = Math.sin(this.psi) * lado * sentido
        if (!this.rodopio && entra > 0.02 && (Math.abs(this.vf) > 0.5 || acel > 0.1)) {
          const alvo = Math.cos(this.psi) >= 0 ? 0 : Math.PI * (Math.sign(this.psi) || 1)
          const falta = embrulha(alvo - this.psi)
          this.psi = embrulha(this.psi + Math.sign(falta) *
            Math.min(Math.abs(falta), (0.8 + Math.abs(this.vf) * 0.06) * dt))
          // e não deixa o pneu virar o carro pra dentro dela de novo
          if (this.r * Math.cos(this.psi) * lado * sentido > 0) this.r = 0
          this.mudaVel(vs, vx)
          vs = this.vs; vx = this.vx
        }
        if (Math.abs(vs) > 14) {
          if (!this.raspandoGuard && (pra > 3 || Math.abs(this.vx) > 4)) {
            this.evento('guardrail', { lado })
          }
          this.raspandoGuard = lado
        }
      } else {
        // barranco: resiste cada vez mais, nunca é uma parede
        this.x -= lado * Math.min(excesso, excesso * 14 * dt + 0.02)
        if (pra > 0) vx *= 0.78
      }
      this.mudaVel(vs, vx)
      this.bateu = Math.min(1, this.bateu + dt * 4)
    } else {
      this.naParede = false
      this.bateu = Math.max(0, this.bateu - dt * 3)
      if (Math.abs(this.x) < parede - 0.6) this.raspandoGuard = 0
    }
    if (Math.abs(this.vs) < 14) this.raspandoGuard = 0

    // ---------------- começo e fim da etapa ----------------
    if (this.s < 0) { this.s = 0; if (this.vs < 0) this.mudaVel(0, this.vx) }
    if (this.s > tr.comprimento - 40) this.s = tr.comprimento - 40

    // ---------------- contramão ----------------
    const voltando = Math.abs(this.psi) > T.contramaoAng && this.vs < -3
    if (voltando) {
      this.contramaoT += dt
      if (!this.contramao && this.contramaoT > T.contramaoT) {
        this.contramao = true
        this.evento('contramao')
      }
    } else {
      this.contramaoT = 0
      if (this.contramao && Math.abs(this.psi) < 1.2) {
        this.contramao = false
        this.evento('desvirou')
      }
    }

    // ---------------- sacolejo da pancada (só visual) ----------------
    if (this.altura > 0 || this.vy > 0) {
      this.vy -= T.gravidade * dt
      this.altura += this.vy * dt
      if (this.altura <= 0) {
        this.altura = 0
        this.vy = this.vy < -3 ? -this.vy * 0.3 : 0
      }
    }
    this.sacode = expSmooth(this.sacode, 0, 0.25, dt)

    // ---------------- visual (não realimenta a física) ----------------
    this.rolagem = expSmooth(this.rolagem, -this.aLat * T.rolagem, 0.13, dt)
    this.arfagem = expSmooth(this.arfagem, -this.aceleracao * T.arfagem * 0.1, 0.18, dt)
    this.guinada = embrulha(this.psi + this.sacode)
    this.rodaEsterco = clamp(this.delta * T.estercoVisual, -0.62, 0.62)
    this.rodaAng += (this.vf / 0.29) * dt

    const fv = this.v / T.vMax
    const tremAlvo = quaoFora * 0.85 + Math.max(0, fv - 0.8) * 0.9 + this.bateu * 0.5
      + this.derrapando * 0.35 + (this.turboAtivo ? 0.25 : 0)
      + (this.rodopio ? 0.4 : 0)
    this.tremor = expSmooth(this.tremor, tremAlvo, 0.07, dt)
  }

  /**
   * Bate no que está plantado na beira (ver world/obstaculos.js): desfaz a
   * invasão, come a velocidade que entrava e, de frente e forte, é acidente.
   */
  _bateNoCenario(dt) {
    const T = TUNING
    const obs = this.obstaculos
    if (!obs || this.altura > 0.6) return
    obs.perto(this.s, 8, (o) => {
      const inv = invasao(o, this.s, this.x, this.psi, T.meioComp, T.meiaLarg)
      if (!inv) return
      this.s += inv.ns * inv.prof
      this.x += inv.nx * inv.prof
      // velocidade pra dentro do obstáculo (a normal aponta dele pro carro)
      const vn = this.vs * inv.ns + this.vx * inv.nx
      if (vn >= 0) return
      const entra = -vn
      const primeiro = !(this._noObstaculo > 0)
      if (primeiro && entra > T.batidaParede * 0.85) {
        // poste não sai do lugar: impulso na quina, o Uno quica e gira
        this._bateFixo(inv.ns, inv.nx)
        this.acidente(Math.min(1, 0.35 + (entra - T.batidaParede * 0.85) / 18), 'poste')
        this._noObstaculo = 0.3
        return
      }
      // tira a parte que entra (com um tiquinho de quique) e raspa o resto
      let vs = this.vs - inv.ns * vn * 1.2, vx = this.vx - inv.nx * vn * 1.2
      const vt = Math.hypot(vs, vx)
      if (vt > 0.01) {
        const k = Math.max(0, vt - (primeiro ? entra * 0.35 : 4 * dt)) / vt
        vs *= k; vx *= k
      }
      this.mudaVel(vs, vx)
      // a pancada fora do meio torce o carro
      if (primeiro && entra > 2) {
        this.r += (Math.random() - 0.5) * Math.min(2, entra * 0.12)
        this.bateu = Math.min(1, this.bateu + 0.6)
        if (entra > 4) this.evento('obstaculo', { forca: Math.min(1, entra / 15) })
      }
      this._noObstaculo = 0.3
    })
    if (this._noObstaculo > 0) this._noObstaculo -= dt
  }

  _saiDaDerrapada() {
    const T = TUNING
    if (this.driftT >= T.driftMinima && !this.rodopio) {
      this.impulso = Math.min(T.estilingueMax, this.driftT * 0.32)
      this.evento('derrapada', { t: this.driftT })
    }
    this.drift = false
    this.driftLado = 0
    this.driftT = 0
    this.endireita = T.endireita
  }
}

/**
 * Volante de quem só quer seguir a pista (piloto automático e testes): mira
 * um rumo que leva o carro até `xAlvo` e compensa a curva que vem.
 */
export function pilotoAutomatico(p, xAlvo = 0) {
  const T = TUNING
  const v = Math.max(3, p.vf)
  const k = p.track.curvaturaEm(p.s + v * 0.25)
  const olha = Math.max(12, v * 0.9)
  const psiAlvo = Math.atan2(xAlvo - p.x, olha)
  const rAlvo = k * v + embrulha(psiAlvo - p.psi) * 2.2
  // esterço cinemático + o escorregamento que o pneu da frente precisa
  const delta = T.entreEixos * rAlvo / v + (rAlvo - p.r) * 0.1
    + rAlvo * v / (T.grip * 0.6) * T.picoFrente * 0.35
  return clamp(delta / p.volanteMaxEm(v), -1, 1)
}

/**
 * Pé de quem não quer sair da pista: olha a curva mais fechada dos próximos
 * metros e tira o pé (ou freia) se ela pedir mais do que `margem` do pneu.
 * Devolve { throttle, brake }.
 */
export function peAutomatico(p, margem = 0.82) {
  const T = TUNING
  const v = Math.max(0, p.vf)
  const olhar = 30 + v * v / (2 * 6)
  let vLim = Infinity
  for (let d = 0; d <= olhar; d += 10) {
    const k = Math.abs(p.track.curvaturaEm(p.s + d))
    if (k < 1e-5) continue
    // dá pra frear até a velocidade da curva até chegar nela?
    // (o agarre na velocidade de agora: devagar ele só cresce, então sobra)
    const vc = Math.sqrt(T.grip * fatorGrip(v) * p.aderencia * margem / k)
    vLim = Math.min(vLim, Math.sqrt(vc * vc + 2 * 6 * d))
  }
  if (v < vLim - 0.5) return { throttle: 1, brake: 0 }
  if (v < vLim + 2) return { throttle: 0, brake: 0 }
  return { throttle: 0, brake: Math.min(1, (v - vLim) / 6) }
}
