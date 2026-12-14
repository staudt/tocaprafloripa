import * as THREE from 'three'

/**
 * Pool de partículas em THREE.Points, com tamanho, cor e alfa por partícula.
 * Serve pra fumaça de pneu e poeira — tudo num único draw call.
 */

const VERT = /* glsl */`
attribute float tam;
attribute float alfa;
attribute vec3 cor;
varying float vAlfa;
varying vec3 vCor;
uniform float escala;
void main() {
  vAlfa = alfa;
  vCor = cor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = tam * escala / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`

const FRAG = /* glsl */`
precision mediump float;
varying float vAlfa;
varying vec3 vCor;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float r = dot(d, d);
  if (r > 0.25) discard;
  float borda = smoothstep(0.25, 0.04, r);
  gl_FragColor = vec4(vCor, vAlfa * borda);
}
`

export class Particulas {
  constructor(scene, max = 220) {
    this.max = max
    this.pos = new Float32Array(max * 3)
    this.vel = new Float32Array(max * 3)
    this.cor = new Float32Array(max * 3)
    this.tam = new Float32Array(max)
    this.alfa = new Float32Array(max)
    this.vida = new Float32Array(max)
    this.vidaMax = new Float32Array(max)
    this.cresce = new Float32Array(max)
    this.prox = 0
    this.vivos = 0

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('cor', new THREE.BufferAttribute(this.cor, 3))
    g.setAttribute('tam', new THREE.BufferAttribute(this.tam, 1))
    g.setAttribute('alfa', new THREE.BufferAttribute(this.alfa, 1))
    g.setDrawRange(0, max)
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)

    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { escala: { value: 700 } },
      transparent: true, depthWrite: false,
      blending: THREE.NormalBlending,
    })
    this.pontos = new THREE.Points(g, this.mat)
    this.pontos.frustumCulled = false
    this.pontos.renderOrder = 6
    scene.add(this.pontos)
    this.geo = g
  }

  /** Solta uma partícula. cor em [r,g,b] 0..1. */
  emite(x, y, z, vx, vy, vz, cor, tam, vida, cresce = 1.8) {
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
    this.alfa[i] = 0
  }

  update(dt) {
    const { pos, vel, tam, alfa, vida, vidaMax, cresce } = this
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
      const amortece = 1 - Math.min(1, dt * 1.7)
      vel[i3] *= amortece; vel[i3 + 2] *= amortece
      vel[i3 + 1] = vel[i3 + 1] * amortece + dt * 0.55
      const t = vida[i] / vidaMax[i]        // 1 → 0
      tam[i] += cresce[i] * dt
      // sobe rápido e some devagar
      alfa[i] = Math.min(1, (1 - t) * 7) * t * t * 0.42
    }
    this.vivos = vivos
    this.geo.attributes.position.needsUpdate = true
    this.geo.attributes.alfa.needsUpdate = true
    this.geo.attributes.tam.needsUpdate = true
    this.geo.attributes.cor.needsUpdate = true
  }

  dispose() { this.geo.dispose(); this.mat.dispose() }
}

const CINZA = [0.86, 0.84, 0.88]

/**
 * Fumaça de pneu e poeira saindo das rodas de trás.
 * Chama-se todo quadro; ela decide sozinha quanto soltar.
 */
export class FumacaDePneu {
  constructor(particulas) {
    this.p = particulas
    this.acc = 0
  }

  update(dt, player, track, frame, corPoeira) {
    const forca = Math.max(
      player.derrapando > 0.22 ? player.derrapando : 0,
      player.foraDaPista ? 0.52 : 0,
      player.turboAtivo && player.v < 18 ? 0.5 : 0,
    )
    if (forca <= 0.01 || player.v < 4) { this.acc = 0; return }

    const taxa = 12 + forca * 40
    this.acc += dt * taxa
    const n = Math.min(8, Math.floor(this.acc))
    this.acc -= n
    if (n <= 0) return

    const naTerra = player.foraDaPista || corPoeira.terra
    const cor = naTerra ? corPoeira.cor : CINZA
    const rx = frame.rightX, rz = frame.rightZ
    const dx = frame.dirX, dz = frame.dirZ

    for (let k = 0; k < n; k++) {
      const lado = k % 2 === 0 ? -0.72 : 0.72
      const jx = (Math.random() - 0.5) * 0.35
      const x = frame.x + rx * (player.x + lado + jx) - dx * 1.2
      const z = frame.z + rz * (player.x + lado + jx) - dz * 1.2
      const y = frame.y + 0.12
      // sai pra trás e pro lado pra onde o carro escorrega
      const vt = -player.v * (0.1 + Math.random() * 0.1)
      const vl = -Math.sign(player.deriva || lado) * (1.2 + Math.random() * 2.6) * forca
      this.p.emite(
        x, y, z,
        dx * vt + rx * vl + (Math.random() - 0.5) * 0.8,
        0.5 + Math.random() * 1.1,
        dz * vt + rz * vl + (Math.random() - 0.5) * 0.8,
        cor,
        (naTerra ? 26 : 20) + Math.random() * 16,
        (naTerra ? 0.9 : 0.78) + Math.random() * 0.45,
        naTerra ? 22 : 20,
      )
    }
  }
}
