import * as THREE from 'three'

/**
 * Partículas e marcas de pneu.
 *
 * O tamanho da partícula é em METROS, não em pixel: o shader converte usando a
 * abertura da câmera. Antes era pixel cru vezes uma escala fixa, o que dava
 * `gl_PointSize` de uns 3500 — a GPU cortava no teto dela e a fumaça virava
 * uma laje cinza chapada em vez de baforada.
 */

const VERT = /* glsl */`
attribute float tam;
attribute float alfa;
attribute float giro;
attribute float semente;
attribute vec3 cor;
varying float vAlfa;
varying vec3 vCor;
varying float vGiro;
varying float vSemente;
uniform float escala;
void main() {
  vAlfa = alfa;
  vCor = cor;
  vGiro = giro;
  vSemente = semente;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(tam * escala / max(0.6, -mv.z), 1.0, 420.0);
  gl_Position = projectionMatrix * mv;
}
`

const FRAG = /* glsl */`
precision mediump float;
varying float vAlfa;
varying vec3 vCor;
varying float vGiro;
varying float vSemente;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float c = cos(vGiro), s = sin(vGiro);
  d = mat2(c, -s, s, c) * d;
  float r = length(d) * 2.0;                 // 0 no meio, 1 na borda
  // silhueta irregular: a baforada tem lóbulos, não é um disco perfeito
  float a = atan(d.y, d.x);
  float lob = 0.84
    + 0.12 * sin(a * 3.0 + vSemente * 6.283)
    + 0.07 * sin(a * 5.0 - vSemente * 11.0);
  // miolo cheio e beirada macia: é o que faz ler como baforada em vez de véu
  float f = 1.0 - smoothstep(lob * 0.42, lob, r);
  f = pow(f, 1.3);
  if (f < 0.003) discard;
  gl_FragColor = vec4(vCor, vAlfa * f);
}
`

export class Particulas {
  constructor(scene, max = 420) {
    this.max = max
    this.pos = new Float32Array(max * 3)
    this.vel = new Float32Array(max * 3)
    this.cor = new Float32Array(max * 3)
    this.tam = new Float32Array(max)        // diâmetro em metros
    this.alfa = new Float32Array(max)
    this.giro = new Float32Array(max)
    this.giroV = new Float32Array(max)
    this.semente = new Float32Array(max)
    this.vida = new Float32Array(max)
    this.vidaMax = new Float32Array(max)
    this.cresce = new Float32Array(max)     // metros por segundo
    this.sobe = new Float32Array(max)
    this.pico = new Float32Array(max)       // alfa máximo
    this.prox = 0
    this.vivos = 0

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('cor', new THREE.BufferAttribute(this.cor, 3))
    g.setAttribute('tam', new THREE.BufferAttribute(this.tam, 1))
    g.setAttribute('alfa', new THREE.BufferAttribute(this.alfa, 1))
    g.setAttribute('giro', new THREE.BufferAttribute(this.giro, 1))
    g.setAttribute('semente', new THREE.BufferAttribute(this.semente, 1))
    g.setDrawRange(0, max)
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)

    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { escala: { value: 780 } },
      transparent: true, depthWrite: false,
      blending: THREE.NormalBlending,
    })
    this.pontos = new THREE.Points(g, this.mat)
    this.pontos.frustumCulled = false
    this.pontos.renderOrder = 6
    scene.add(this.pontos)
    this.geo = g
  }

  /**
   * Converte metro em pixel do jeito certo: meia-altura da viewport dividida
   * pela tangente da meia-abertura. Como o FOV abre com a velocidade, isso
   * tem que ser refeito todo quadro, senão a fumaça incha no turbo.
   */
  ajustaEscala(camera, alturaPx) {
    this.mat.uniforms.escala.value =
      alturaPx / (2 * Math.tan((camera.fov * Math.PI) / 360))
  }

  emite(x, y, z, vx, vy, vz, cor, tam, vida, {
    cresce = 1.1, sobe = 0.5, pico = 0.42, giroV = 0,
  } = {}) {
    const i = this.prox
    this.prox = (this.prox + 1) % this.max
    const i3 = i * 3
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz
    this.cor[i3] = cor[0]; this.cor[i3 + 1] = cor[1]; this.cor[i3 + 2] = cor[2]
    this.tam[i] = tam
    this.vida[i] = vida
    this.vidaMax[i] = vida
    this.cresce[i] = cresce
    this.sobe[i] = sobe
    this.pico[i] = pico
    this.giro[i] = Math.random() * 6.283
    this.giroV[i] = giroV || (Math.random() - 0.5) * 1.6
    this.semente[i] = Math.random()
    this.alfa[i] = 0
  }

  update(dt) {
    const { pos, vel, tam, alfa, giro, giroV, vida, vidaMax, cresce, sobe, pico } = this
    let vivos = 0
    for (let i = 0; i < this.max; i++) {
      if (vida[i] <= 0) { if (alfa[i] !== 0) alfa[i] = 0; continue }
      vida[i] -= dt
      if (vida[i] <= 0) { alfa[i] = 0; continue }
      vivos++
      const i3 = i * 3
      pos[i3] += vel[i3] * dt
      pos[i3 + 1] += vel[i3 + 1] * dt
      pos[i3 + 2] += vel[i3 + 2] * dt
      const amortece = 1 - Math.min(1, dt * 2.1)
      vel[i3] *= amortece; vel[i3 + 2] *= amortece
      vel[i3 + 1] = vel[i3 + 1] * amortece + dt * sobe[i]
      giro[i] += giroV[i] * dt
      const t = vida[i] / vidaMax[i]        // 1 → 0
      tam[i] += cresce[i] * dt
      // abre rápido e some devagar. O t*t de antes derrubava o alfa cedo
      // demais e, contra o asfalto escuro, a baforada não aparecia.
      alfa[i] = Math.min(1, (1 - t) * 10) * t * (0.42 + 0.58 * t) * pico[i]
    }
    this.vivos = vivos
    const at = this.geo.attributes
    at.position.needsUpdate = true
    at.alfa.needsUpdate = true
    at.tam.needsUpdate = true
    at.cor.needsUpdate = true
    at.giro.needsUpdate = true
    at.semente.needsUpdate = true
  }

  dispose() { this.geo.dispose(); this.mat.dispose() }
}

// ---------------------------------------------------------------------------

const VERT_MARCA = /* glsl */`
attribute float alfa;
varying float vAlfa;
void main() {
  vAlfa = alfa;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
const FRAG_MARCA = /* glsl */`
precision mediump float;
varying float vAlfa;
uniform vec3 cor;
void main() {
  if (vAlfa < 0.004) discard;
  gl_FragColor = vec4(cor, vAlfa);
}
`

/**
 * Rastro de borracha no asfalto. Fita de quadriláteros num buffer circular,
 * uma por roda de trás: quando a roda anda o bastante, entra mais um pedaço.
 * Some com o tempo, então nunca enche a tela.
 */
export class MarcasDePneu {
  constructor(scene, maxSeg = 220) {
    this.maxSeg = maxSeg
    this.n = maxSeg * 2                      // duas rodas
    this.pos = new Float32Array(this.n * 4 * 3)
    this.alfa = new Float32Array(this.n * 4)
    this.vida = new Float32Array(this.n)
    this.forca = new Float32Array(this.n)
    this.prox = 0
    this.ultimo = [null, null]               // último ponto de cada roda
    this.VIDA = 5.5

    const idx = new Uint16Array(this.n * 6)
    for (let i = 0; i < this.n; i++) {
      const v = i * 4, o = i * 6
      idx[o] = v; idx[o + 1] = v + 1; idx[o + 2] = v + 2
      idx[o + 3] = v; idx[o + 4] = v + 2; idx[o + 5] = v + 3
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('alfa', new THREE.BufferAttribute(this.alfa, 1))
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)

    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT_MARCA, fragmentShader: FRAG_MARCA,
      uniforms: { cor: { value: new THREE.Color(0x0d0a11) } },
      transparent: true, depthWrite: false,
      // o quadrilátero da fita fica virado pra cima ou pra baixo conforme o
      // lado pra onde a roda escorrega: cortando face, some metade das marcas
      side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    })
    this.malha = new THREE.Mesh(g, this.mat)
    this.malha.frustumCulled = false
    this.malha.renderOrder = 3
    scene.add(this.malha)
    this.geo = g
  }

  /** a e b são pontos no mundo; `dir` é o vetor lateral da roda. */
  _pedaco(a, b, dirX, dirZ, larg, forca) {
    const i = this.prox
    this.prox = (this.prox + 1) % this.n
    const h = larg * 0.5
    const o = i * 12
    const p = this.pos
    p[o + 0] = a.x - dirX * h; p[o + 1] = a.y; p[o + 2] = a.z - dirZ * h
    p[o + 3] = b.x - dirX * h; p[o + 4] = b.y; p[o + 5] = b.z - dirZ * h
    p[o + 6] = b.x + dirX * h; p[o + 7] = b.y; p[o + 8] = b.z + dirZ * h
    p[o + 9] = a.x + dirX * h; p[o + 10] = a.y; p[o + 11] = a.z + dirZ * h
    this.vida[i] = this.VIDA
    this.forca[i] = forca
  }

  /**
   * rodas: [{pos, idx}] pontos de contato no mundo · dir: lateral do carro
   * forca: 0 apaga, 1 marca preta. Chamar todo quadro.
   */
  risca(rodas, dirX, dirZ, forca) {
    for (const r of rodas) {
      const ant = this.ultimo[r.idx]
      // roda no ar (pulo, capotada) não risca nada — e a fita recomeça onde
      // ela tocar o chão de novo, sem ponte entre um ponto e outro
      if (forca <= 0.02 || r.noAr) { this.ultimo[r.idx] = null; continue }
      if (!ant) { this.ultimo[r.idx] = r.pos.clone(); continue }
      const d = ant.distanceTo(r.pos)
      if (d < 0.28) continue
      if (d < 14) this._pedaco(ant, r.pos, dirX, dirZ, 0.23, forca)
      this.ultimo[r.idx] = r.pos.clone()
    }
  }

  update(dt) {
    const { vida, alfa, forca } = this
    for (let i = 0; i < this.n; i++) {
      if (vida[i] <= 0) continue
      vida[i] -= dt
      const t = Math.max(0, vida[i] / this.VIDA)
      const a = Math.min(1, t * 2.2) * 0.78 * forca[i]
      const o = i * 4
      alfa[o] = a; alfa[o + 1] = a; alfa[o + 2] = a; alfa[o + 3] = a
    }
    this.geo.attributes.position.needsUpdate = true
    this.geo.attributes.alfa.needsUpdate = true
  }

  dispose() { this.geo.dispose(); this.mat.dispose() }
}

// ---------------------------------------------------------------------------

const BRANCO = [0.97, 0.96, 1.0]
const FOGO = [1.0, 0.72, 0.22]
const FOGO2 = [1.0, 0.95, 0.72]
const FULIGEM = [0.44, 0.41, 0.46]

// Pontos de contato das quatro rodas, no espaço do modelo do Uno.
// No enquadramento normal as rodas de trás ficam abaixo da borda de baixo do
// quadro — por isso a câmera recua no turbo e na derrapagem (CAM.turboAtras e
// CAM.derrapaAtras). É esse recuo que descobre a traseira e, com ela, a
// fumaça e as marcas de pneu.
const RODAS = [
  new THREE.Vector3(-0.700, 0.015, 1.18),   // traseira esquerda
  new THREE.Vector3(0.700, 0.015, 1.18),    // traseira direita
  new THREE.Vector3(-0.705, 0.015, -1.18),  // dianteira esquerda
  new THREE.Vector3(0.705, 0.015, -1.18),   // dianteira direita
]
// Escapamento: o modelo põe a ponteira na ESQUERDA do carro (unoMille.js), e
// é desse lado que a labareda tem que sair. A altura da ponteira, porém, cai
// fora do quadro com a câmera tão perto, e nascendo colada na lataria o teste
// de profundidade come a baforada inteira. Então ela nasce logo atrás do
// para-choque e um palmo pra fora do flanco esquerdo, e sobe: o que se vê é o
// rastro quente lambendo o canto esquerdo do Uno.
const PONTEIRA = new THREE.Vector3(-0.86, 0.36, 2.02)

const _r = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
const _pt = new THREE.Vector3()
// o que vai pro chão: o ponto de contato rebaixado até o asfalto
const _riscos = _r.map((_, idx) => ({ pos: new THREE.Vector3(), idx, noAr: false }))

/**
 * Fumaça de pneu, poeira, marcas no chão e o estouro do turbo.
 * As partículas saem do PONTO DE CONTATO das rodas de trás, lido da matriz do
 * carro — então acompanham a derrapagem em vez de sair de um ponto chutado
 * no eixo da pista.
 */
export class FumacaDePneu {
  constructor(particulas, marcas) {
    this.p = particulas
    this.marcas = marcas
    this.acc = 0
    this.turboAnt = false
    this.chama = 0
  }

  update(dt, player, carro, frame, corPoeira) {
    const m = carro.matrixWorld
    const e = m.elements
    // eixos do carro no mundo: X é a direita, Z é pra trás (nariz em −Z)
    const dirX = e[0], dirZ = e[2]
    const trasX = e[8], trasZ = e[10]

    for (let i = 0; i < 4; i++) _r[i].copy(RODAS[i]).applyMatrix4(m)

    // a fumaça anda junto com o carro antes de ficar pra trás: sem herdar a
    // velocidade dela, some do quadro no quadro seguinte
    // velocidade de verdade no chão (o carro pode estar de lado, ou voltando)
    const vCarX = frame.dirX * (player.vs ?? player.v) + frame.rightX * (player.vx ?? 0)
    const vCarZ = frame.dirZ * (player.vs ?? player.v) + frame.rightZ * (player.vx ?? 0)
    // A fumaça precisa andar quase junto com o carro: herdando pouco, ela
    // dispara pra cima da câmera e se esparrama pelas bordas do quadro.
    const HERDA = 0.88

    const naTerra = player.foraDaPista || corPoeira.terra
    const derrapa = player.derrapando > 0.22 ? player.derrapando : 0

    // ---------------- estouro do turbo ----------------
    const entrouTurbo = player.turboAtivo && !this.turboAnt
    this.turboAnt = player.turboAtivo
    if (entrouTurbo) {
      this.chama = 0.9
      // A câmera recua no turbo (ver CAM.turboAtras), então a traseira entra
      // no quadro bem na hora da baforada. Ela sai das rodas de tração, pra
      // fora e pra cima, subindo pelos flancos do Uno.
      for (let k = 0; k < 34; k++) {
        const r = _r[k % 5 === 4 ? 2 + (k % 2) : k % 2]   // 4 de 5 na traseira
        const fora = r === _r[0] || r === _r[2] ? -1 : 1
        this.p.emite(
          r.x + dirX * fora * (0.1 + Math.random() * 0.25),
          r.y + 0.14 + Math.random() * 0.3,
          r.z + dirZ * fora * (0.1 + Math.random() * 0.25),
          vCarX * HERDA + dirX * fora * (0.5 + Math.random() * 1.3) + trasX * (0.8 + Math.random() * 2.4),
          0.45 + Math.random() * 0.8,
          vCarZ * HERDA + dirZ * fora * (0.5 + Math.random() * 1.3) + trasZ * (0.8 + Math.random() * 2.4),
          naTerra ? corPoeira.cor : BRANCO,
          0.2 + Math.random() * 0.16, 0.8 + Math.random() * 0.45,
          { cresce: 0.95, sobe: 0.22, pico: 0.95 },
        )
      }
    }
    // A baforada nasce uns 30 cm atrás do para-choque, em ar livre: nascendo
    // colada na ponteira ela subia pela carroceria e o teste de profundidade
    // comia ela inteira. Estouro de uma vez só na hora de engatar (um
    // punhado por quadro dependia do framerate e às vezes não saía nada), e
    // depois uns respingos enquanto o turbo pega.
    if (entrouTurbo) {
      _pt.copy(PONTEIRA).applyMatrix4(m)
      for (let k = 0; k < 12; k++) {
        this.p.emite(
          _pt.x, _pt.y + 0.02, _pt.z,
          vCarX * 0.94 + trasX * (0.9 + Math.random() * 2.6), 1.4 + Math.random() * 1.1,
          vCarZ * 0.94 + trasZ * (0.9 + Math.random() * 2.6),
          k % 3 ? FOGO : FOGO2,
          0.13 + Math.random() * 0.13, 0.55 + Math.random() * 0.3,
          { cresce: 0.55, sobe: 1.1, pico: 1 },
        )
      }
    }
    if (this.chama > 0) {
      this.chama = Math.max(0, this.chama - dt)
      this.accFogo = (this.accFogo ?? 0) + dt * 26
      const nf = Math.min(5, Math.floor(this.accFogo))
      this.accFogo -= nf
      if (nf > 0) _pt.copy(PONTEIRA).applyMatrix4(m)
      for (let k = 0; k < nf; k++) {
        this.p.emite(
          _pt.x, _pt.y + 0.02, _pt.z,
          vCarX * 0.94 + trasX * (0.9 + Math.random() * 2.2), 1.3 + Math.random() * 1.0,
          vCarZ * 0.94 + trasZ * (0.9 + Math.random() * 2.2),
          k % 3 ? FOGO : FOGO2,
          0.1 + Math.random() * 0.11, 0.5 + Math.random() * 0.3,
          { cresce: 0.5, sobe: 1.0, pico: 0.95 },
        )
      }
    } else { this.accFogo = 0 }

    // ---------------- turbo resfriando ----------------
    // Depois de secar o turbo o motor fica um tempo tossindo fuligem pela
    // ponteira: é o aviso de que não adianta apertar de novo ainda.
    const esfria = player.resfriando ?? 0
    if (esfria > 0.001) {
      this.accEsc = (this.accEsc ?? 0) + dt * (10 + esfria * 26)
      const ne = Math.min(4, Math.floor(this.accEsc))
      this.accEsc -= ne
      if (ne > 0) _pt.copy(PONTEIRA).applyMatrix4(m)
      for (let k = 0; k < ne; k++) {
        this.p.emite(
          _pt.x, _pt.y + 0.03, _pt.z,
          vCarX * 0.9 + trasX * (0.8 + Math.random() * 1.6),
          1.2 + Math.random() * 1.0,
          vCarZ * 0.9 + trasZ * (0.8 + Math.random() * 1.6),
          FULIGEM,
          0.11 + Math.random() * 0.12, 1.1 + Math.random() * 0.7,
          { cresce: 0.55, sobe: 0.9, pico: 0.34 + esfria * 0.34 },
        )
      }
    } else { this.accEsc = 0 }

    // ---------------- marcas no chão ----------------
    // borracha só pega no asfalto; na terra o que fica é poeira
    const riscando = naTerra ? 0 : Math.max(derrapa, this.chama > 0 ? 0.9 : 0)
    // A matriz do carro leva o pulo e a capotada do acidente: a roda que
    // subiu não encosta no chão. Quem encosta risca colado no asfalto (o chão
    // embaixo dela, pela ladeira da pista), não na altura em que o desenho
    // pôs a roda.
    for (let i = 0; i < 4; i++) {
      const r = _r[i]
      const chao = frame.y + frame.subida * ((r.x - frame.x) * frame.dirX + (r.z - frame.z) * frame.dirZ)
      _riscos[i].noAr = r.y - chao > 0.12
      _riscos[i].pos.set(r.x, chao + 0.015, r.z)
    }
    this.marcas?.risca(_riscos, dirX, dirZ, Math.min(1, riscando))

    // ---------------- fumaça contínua ----------------
    const forca = Math.max(derrapa, player.foraDaPista ? 0.52 : 0)
    if (forca <= 0.01 || player.v < 4) { this.acc = 0; return }

    this.acc += dt * (34 + forca * 96)
    const n = Math.min(18, Math.floor(this.acc))
    this.acc -= n
    if (n <= 0) return

    const cor = naTerra ? corPoeira.cor : BRANCO
    // pro lado pra onde o carro escorrega
    const lado = -Math.sign(player.deriva || 1)
    for (let k = 0; k < n; k++) {
      // duas de cada três saem da traseira, que é quem escorrega
      const r = _r[k % 3 === 0 ? 2 + (k % 2) : k % 2]
      const jx = (Math.random() - 0.5) * 0.22
      this.p.emite(
        r.x + dirX * jx, r.y + 0.08 + Math.random() * 0.14, r.z + dirZ * jx,
        vCarX * HERDA + trasX * (0.8 + Math.random() * 1.6)
          + dirX * lado * (0.7 + Math.random() * 1.5) * forca,
        0.4 + Math.random() * 0.7,
        vCarZ * HERDA + trasZ * (0.8 + Math.random() * 1.6)
          + dirZ * lado * (0.7 + Math.random() * 1.5) * forca,
        cor,
        (naTerra ? 0.24 : 0.19) + Math.random() * 0.16,
        (naTerra ? 0.85 : 0.7) + Math.random() * 0.35,
        { cresce: naTerra ? 0.9 : 0.75, sobe: 0.45, pico: naTerra ? 0.74 : 0.86 },
      )
    }
  }
}
