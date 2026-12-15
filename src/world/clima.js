import * as THREE from 'three'

/**
 * Hora do dia e tempo.
 *
 * A hora anda com a distância percorrida, não com o relógio — a viagem é que
 * faz o dia passar. Cada hora-chave é uma paleta; entre elas é tudo
 * interpolado, então o céu nunca "troca", ele vira.
 *
 * A chuva é uma camada por cima: puxa todas as cores pro cinza-azulado, fecha
 * a névoa, apaga o sol e molha a pista (o que o player sente como menos
 * aderência).
 */

const KM_POR_DIA = 20000     // metros de estrada que valem 24 h

// ---------------------------------------------------------------- paletas

/** listras = aquele sol de outrun; estrelas = céu estrelado */
export const HORAS = [
  { h: 0, nome: 'madrugada',
    topo: '#07081c', meio: '#0d1130', horizonte: '#1b1b44', baixo: '#2a2250',
    sol: '#cdd8ff', solBorda: '#8a99d8', solAlt: 0.42, solTam: 0.030, listras: 0,
    nuvem: '#2a2a52', nuvemEsc: '#15152e',
    luz: '#6f82c8', luzI: 0.30, ceuH: '#3a4a8a', chaoH: '#141427', hemiI: 0.50, amb: 0.14,
    estrelas: 1, nevoa: [200, 1400], cumulos: 0.35, faixasNuvem: 0.5 },

  { h: 5.1, nome: 'amanhecer',
    topo: '#1b2a60', meio: '#6a4a92', horizonte: '#e07a6a', baixo: '#ffb07a',
    sol: '#fff0b0', solBorda: '#ff9a5a', solAlt: 0.020, solTam: 0.145, listras: 1,
    nuvem: '#ffa8a0', nuvemEsc: '#6a4a7a',
    luz: '#ffc89a', luzI: 1.15, ceuH: '#ffb0b8', chaoH: '#5a4a6a', hemiI: 1.10, amb: 0.34,
    estrelas: 0.3, nevoa: [90, 820], cumulos: 0.55, faixasNuvem: 1 },

  { h: 7.6, nome: 'manhã',
    topo: '#3c8be6', meio: '#7cc3f4', horizonte: '#d2eefb', baixo: '#fff0d8',
    sol: '#fffbe8', solBorda: '#ffe8a0', solAlt: 0.30, solTam: 0.055, listras: 0,
    nuvem: '#ffffff', nuvemEsc: '#b2cde6',
    luz: '#fff4de', luzI: 2.10, ceuH: '#bcdcf5', chaoH: '#7a8a6a', hemiI: 1.50, amb: 0.50,
    estrelas: 0, nevoa: [200, 1700], cumulos: 1, faixasNuvem: 0.2 },

  { h: 12.5, nome: 'meio-dia',
    topo: '#2f88ea', meio: '#6cbcf5', horizonte: '#cdeefc', baixo: '#f2f8fb',
    sol: '#ffffff', solBorda: '#ffeec0', solAlt: 0.72, solTam: 0.040, listras: 0,
    nuvem: '#ffffff', nuvemEsc: '#b4cfe6',
    luz: '#fffdf6', luzI: 2.45, ceuH: '#cfe6f8', chaoH: '#8a8a70', hemiI: 1.60, amb: 0.55,
    estrelas: 0, nevoa: [280, 1900], cumulos: 1, faixasNuvem: 0.15 },

  { h: 16.6, nome: 'tarde',
    topo: '#3f5aa0', meio: '#a874ac', horizonte: '#f59a72', baixo: '#ffc98a',
    sol: '#fff2b8', solBorda: '#ffa854', solAlt: 0.185, solTam: 0.10, listras: 0.35,
    nuvem: '#ffc0a8', nuvemEsc: '#8a5a86',
    luz: '#ffd9a0', luzI: 2.25, ceuH: '#ffd0b8', chaoH: '#7a6a60', hemiI: 1.35, amb: 0.48,
    estrelas: 0, nevoa: [170, 1400], cumulos: 0.85, faixasNuvem: 0.6 },

  // esta é a paleta das imagens de referência
  { h: 19.2, nome: 'entardecer',
    topo: '#3d1a63', meio: '#a8348d', horizonte: '#f4708b', baixo: '#ffab63',
    sol: '#ffe24a', solBorda: '#ff9a4d', solAlt: 0.055, solTam: 0.170, listras: 1,
    nuvem: '#ff9ec2', nuvemEsc: '#8e3f82',
    luz: '#ffd2a0', luzI: 2.35, ceuH: '#ffb8d4', chaoH: '#8a6a95', hemiI: 1.45, amb: 0.50,
    estrelas: 0, nevoa: [120, 1050], cumulos: 0.55, faixasNuvem: 1 },

  { h: 20.4, nome: 'boca da noite',
    topo: '#190d3c', meio: '#4a1f6b', horizonte: '#b4407e', baixo: '#ff7e5a',
    sol: '#ffd36a', solBorda: '#ff6a4d', solAlt: -0.045, solTam: 0.200, listras: 1,
    nuvem: '#c0609a', nuvemEsc: '#4a1f55',
    luz: '#ff8f6a', luzI: 1.05, ceuH: '#c4609a', chaoH: '#2e1a44', hemiI: 0.85, amb: 0.33,
    estrelas: 0.4, nevoa: [110, 950], cumulos: 0.45, faixasNuvem: 1 },

  { h: 21.8, nome: 'noite',
    topo: '#070a24', meio: '#101a44', horizonte: '#243060', baixo: '#3a3a6e',
    sol: '#dce6ff', solBorda: '#8a9ad8', solAlt: 0.38, solTam: 0.034, listras: 0,
    nuvem: '#2e3360', nuvemEsc: '#171a38',
    luz: '#7f92d8', luzI: 0.42, ceuH: '#46588f', chaoH: '#17172c', hemiI: 0.60, amb: 0.17,
    estrelas: 1, nevoa: [190, 1300], cumulos: 0.35, faixasNuvem: 0.5 },
]

const CHAVES_COR = ['topo', 'meio', 'horizonte', 'baixo', 'sol', 'solBorda', 'nuvem', 'nuvemEsc',
  'luz', 'ceuH', 'chaoH']
const CHAVES_NUM = ['solAlt', 'solTam', 'listras', 'luzI', 'hemiI', 'amb', 'estrelas', 'cumulos', 'faixasNuvem']

const suave = (t) => t * t * (3 - 2 * t)

/** Mistura as duas horas-chave que cercam `h` (com volta à meia-noite). */
export function paletaEm(h) {
  h = ((h % 24) + 24) % 24
  let i = 0
  while (i < HORAS.length - 1 && h >= HORAS[i + 1].h) i++
  const a = HORAS[i]
  const b = HORAS[(i + 1) % HORAS.length]
  const hb = b.h > a.h ? b.h : b.h + 24
  const t = suave(Math.min(1, Math.max(0, (h - a.h) / (hb - a.h))))

  const out = { nome: t < 0.5 ? a.nome : b.nome }
  for (const k of CHAVES_COR) out[k] = new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t)
  for (const k of CHAVES_NUM) out[k] = a[k] + (b[k] - a[k]) * t
  out.nevoa = [
    a.nevoa[0] + (b.nevoa[0] - a.nevoa[0]) * t,
    a.nevoa[1] + (b.nevoa[1] - a.nevoa[1]) * t,
  ]
  return out
}

const CINZA_CHUVA = new THREE.Color('#5d6473')

/** Aplica a chuva por cima da paleta: cinza, escuro e fechado. */
function molha(p, chuva) {
  if (chuva <= 0.001) return p
  const c = Math.min(1, chuva)
  for (const k of CHAVES_COR) {
    const alvo = CINZA_CHUVA.clone().multiplyScalar(0.55 + p[k].getHSL({}).l * 0.8)
    p[k].lerp(alvo, c * (k === 'sol' || k === 'solBorda' ? 0.9 : 0.68))
  }
  p.luzI *= 1 - c * 0.62
  p.hemiI *= 1 - c * 0.2
  p.amb *= 1 - c * 0.15
  p.listras *= 1 - c
  p.estrelas *= 1 - c
  p.solTam *= 1 - c * 0.5
  p.nevoa[0] *= 1 - c * 0.55
  p.nevoa[1] *= 1 - c * 0.62
  return p
}

// ---------------------------------------------------------------- shader

const VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAG = /* glsl */`
precision highp float;
varying vec3 vDir;

uniform vec3 cTopo, cMeio, cHorizonte, cBaixo, cSol, cSolBorda, cNuvem, cNuvemEscura;
uniform float solAltura, solTam, solAzimute, listras, estrelas, nublado, cumulos, faixasNuvem, tempo;

float suave(float a, float b, float x) { return smoothstep(a, b, x); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruidoV(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * ruidoV(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;

  // ---- degradê vertical ----
  vec3 cor = mix(cBaixo, cHorizonte, suave(-0.14, 0.015, h));
  cor = mix(cor, cMeio, suave(0.01, 0.26, h));
  cor = mix(cor, cTopo, suave(0.22, 0.72, h));

  // ---- estrelas ----
  if (estrelas > 0.01 && h > 0.0) {
    vec2 cel = floor(d.xz / max(0.0006, 0.0022 / max(0.25, h + 0.25)));
    float r = hash(cel);
    float brilho = step(0.9955, r) * (0.45 + hash(cel + 3.3) * 0.55);
    cor += vec3(0.92, 0.95, 1.0) * brilho * estrelas * suave(0.0, 0.32, h);
  }

  // ---- sol (ou lua) ----
  vec3 dirSol = normalize(vec3(sin(solAzimute), solAltura, -cos(solAzimute)));
  float frente = dot(d, dirSol);
  float dist = length(d - dirSol * frente) / max(0.0001, frente);
  float dentro = frente > 0.0 ? 1.0 - suave(solTam * 0.975, solTam, dist) : 0.0;

  float alturaRel = (h - solAltura) / max(0.0001, solTam);
  float faixa = step(0.18, sin(alturaRel * 26.0 + 1.2));
  float corteFaixa = mix(1.0, mix(1.0, faixa, listras), suave(0.95, -0.25, alturaRel));
  float disco = dentro * corteFaixa;

  vec3 corSol = mix(cSolBorda, cSol, suave(solTam * 0.85, 0.0, dist));
  cor = mix(cor, corSol, disco);

  float halo = frente > 0.0 ? pow(1.0 - suave(0.0, solTam * 6.5, dist), 2.2) : 0.0;
  cor += cSol * halo * 0.17 * (1.0 - nublado * 0.8);

  // ---- faixas de nuvem ----
  float n = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y0 = 0.085 + fi * 0.105;
    float esp = (0.034 + fi * 0.010) * (1.0 + nublado * 1.9);
    float onda = sin(d.x * (3.1 - fi * 0.6) + d.z * (1.9 + fi * 0.4) + fi * 2.3) * 0.030
               + sin(d.x * (6.5 + fi * 1.5) - d.z * 1.3) * 0.011;
    float banda = 1.0 - suave(esp * 0.45, esp, abs(h - y0 - onda));
    float recorte = suave(-0.10 - nublado * 0.8, 0.30, sin(d.x * 1.35 + d.z * 0.8 + fi * 4.1));
    n = max(n, banda * recorte * (0.92 - fi * 0.11));
  }
  float alto = suave(0.06, 0.32, h);
  cor = mix(cor, mix(cNuvemEscura, cNuvem, alto), n * (0.75 + nublado * 0.22) * faixasNuvem);

  // ---- cúmulos: bolas de algodão espalhadas, em dois tons chapados ----
  // projeta a direção num teto de nuvens; perto do horizonte elas se achatam e somem
  if (h > 0.0 && cumulos > 0.01) {
    vec2 q = d.xz / (h + 0.09) * 0.85 + vec2(tempo * 0.012, tempo * 0.004);
    float forma = fbm(q * 0.55) + 0.35 * fbm(q * 2.1);
    float corte = mix(0.86, 0.6, clamp(cumulos * 0.6 + nublado, 0.0, 1.0));
    float c = suave(corte, corte + 0.05, forma);
    // luz por cima, sombra na barriga: compara com a forma um tico abaixo
    float barriga = fbm((q + vec2(0.0, 0.22)) * 0.55) + 0.35 * fbm((q + vec2(0.0, 0.22)) * 2.1);
    float sombra = suave(corte + 0.02, corte + 0.16, barriga);
    vec3 tom = mix(cNuvem, cNuvemEscura, floor(sombra * 2.0 + 0.5) * 0.5);
    // sol por trás: borda acesa
    tom += cSol * pow(max(0.0, frente), 24.0) * 0.35;
    float some = suave(0.015, 0.11, h) * (1.0 - suave(0.55, 0.95, h) * 0.6);
    cor = mix(cor, tom, c * some * cumulos * 0.95);
  }

  float ruido = fract(sin(dot(d.xy * 437.7, vec2(12.9898, 78.233))) * 43758.5453);
  cor += (ruido - 0.5) * 0.012;

  gl_FragColor = vec4(cor, 1.0);
}
`

// ---------------------------------------------------------------- chuva

/** Risquinhos de chuva presos na câmera, com o vento vindo da velocidade. */
class Chuva {
  constructor(scene, n = 1400) {
    this.n = n
    this.alcance = 46
    const pos = new Float32Array(n * 6)
    this.base = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      this.base[i * 3] = (Math.random() - 0.5) * this.alcance * 2
      this.base[i * 3 + 1] = Math.random() * 26
      this.base[i * 3 + 2] = (Math.random() - 0.5) * this.alcance * 2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
    this.mat = new THREE.LineBasicMaterial({
      color: 0xc6d4e8, transparent: true, opacity: 0, depthWrite: false, fog: false,
    })
    this.linhas = new THREE.LineSegments(g, this.mat)
    this.linhas.frustumCulled = false
    this.linhas.renderOrder = 5
    this.linhas.visible = false
    scene.add(this.linhas)
    this.geo = g
    this.t = 0
  }

  update(dt, cam, chuva, vel) {
    this.linhas.visible = chuva > 0.02
    if (!this.linhas.visible) return
    this.mat.opacity = 0.28 * Math.min(1, chuva)
    this.t += dt

    const p = this.geo.attributes.position.array
    const A = this.alcance
    const queda = 42 + vel * 0.25
    const compr = 0.8 + vel * 0.055
    // o vento empurra a chuva pra trás, na direção de onde a câmera olha
    const dirX = -Math.sin(cam.rotation.y)
    const dirZ = -Math.cos(cam.rotation.y)
    const arrasto = Math.min(26, vel * 0.42)

    for (let i = 0; i < this.n; i++) {
      const i3 = i * 3
      let y = this.base[i3 + 1] - ((queda * this.t) % 30)
      if (y < -3) y += 30
      const x = cam.position.x + this.base[i3]
      const z = cam.position.z + this.base[i3 + 2]
      const yy = cam.position.y + y - 10
      const j = i * 6
      p[j] = x; p[j + 1] = yy; p[j + 2] = z
      p[j + 3] = x - dirX * compr * 0.35 + dirX * arrasto * 0.012
      p[j + 4] = yy - compr
      p[j + 5] = z - dirZ * compr * 0.35 + dirZ * arrasto * 0.012
    }
    this.geo.attributes.position.needsUpdate = true
  }

  dispose() { this.geo.dispose(); this.mat.dispose() }
}

// ---------------------------------------------------------------- clima

const RAMPA_TUNEL = 45        // m da boca até o escuro de dentro
const BRANCO = new THREE.Color(0xffffff)
const SODIO = new THREE.Color(0xffc07a)

export class Clima {
  constructor(scene, { hora = 5.4, etapa = null } = {}) {
    this.scene = scene
    this.hora = hora
    this.chuva = 0
    this.chuvaAlvo = 0
    this.tunel = 0             // 0..1, o quanto o carro está dentro de um túnel (`tuneis` na etapa)
    this.etapa = etapa
    this.paleta = paletaEm(hora)

    this.uniforms = {
      cTopo: { value: new THREE.Color() },
      cMeio: { value: new THREE.Color() },
      cHorizonte: { value: new THREE.Color() },
      cBaixo: { value: new THREE.Color() },
      cSol: { value: new THREE.Color() },
      cSolBorda: { value: new THREE.Color() },
      cNuvem: { value: new THREE.Color() },
      cNuvemEscura: { value: new THREE.Color() },
      solAltura: { value: 0.1 },
      solTam: { value: 0.1 },
      solAzimute: { value: 0.18 },
      listras: { value: 1 },
      estrelas: { value: 0 },
      nublado: { value: 0 },
      cumulos: { value: 1 },
      faixasNuvem: { value: 1 },
      tempo: { value: 0 },
    }

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 20),
      new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms,
        side: THREE.BackSide, depthWrite: false, fog: false,
      }),
    )
    this.mesh.scale.setScalar(1800)
    this.mesh.renderOrder = -1000
    this.mesh.frustumCulled = false
    scene.add(this.mesh)

    scene.fog = new THREE.Fog(0x000000, 100, 1000)

    this.sol = new THREE.DirectionalLight(0xffffff, 1)
    scene.add(this.sol, this.sol.target)
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1)
    scene.add(this.hemi)
    this.ambiente = new THREE.AmbientLight(0xffffff, 0.3)
    scene.add(this.ambiente)

    this.gotas = new Chuva(scene)
    this._aplica()
  }

  /** 0..1 — o quanto está escuro; o jogo acende os faróis com isto */
  get escuridao() {
    const p = this.paleta
    const ceu = Math.min(1, Math.max(0, 1 - p.luzI / 1.6)) * 0.75 + this.chuva * 0.25
    return Math.max(ceu, this.tunel)
  }

  get molhado() { return Math.min(1, this.chuva * 1.1) }

  _aplica() {
    const p = molha(paletaEm(this.hora), this.chuva)
    this.paleta = p
    const u = this.uniforms
    u.cTopo.value.copy(p.topo); u.cMeio.value.copy(p.meio)
    u.cHorizonte.value.copy(p.horizonte); u.cBaixo.value.copy(p.baixo)
    u.cSol.value.copy(p.sol); u.cSolBorda.value.copy(p.solBorda)
    u.cNuvem.value.copy(p.nuvem); u.cNuvemEscura.value.copy(p.nuvemEsc)
    u.solAltura.value = p.solAlt
    u.solTam.value = p.solTam
    u.listras.value = p.listras
    u.estrelas.value = p.estrelas
    u.nublado.value = this.chuva
    u.cumulos.value = p.cumulos
    u.faixasNuvem.value = p.faixasNuvem

    this.sol.color.copy(p.luz); this.sol.intensity = p.luzI
    this.hemi.color.copy(p.ceuH); this.hemi.groundColor.copy(p.chaoH)
    this.hemi.intensity = p.hemiI
    this.ambiente.intensity = p.amb
    // dentro do túnel o céu some: sobra a luz de sódio das luminárias
    const t = this.tunel
    if (t > 0) {
      this.sol.intensity *= 1 - 0.95 * t
      this.hemi.intensity *= 1 - 0.85 * t
      this.ambiente.intensity += (0.55 - this.ambiente.intensity) * t
    }
    this.ambiente.color.copy(BRANCO).lerp(SODIO, t)

    this.scene.fog.color.copy(p.horizonte).lerp(p.baixo, 0.12)
    this.scene.fog.near = p.nevoa[0]
    this.scene.fog.far = p.nevoa[1]
  }

  /** 0..1: dentro de um túnel da etapa, com rampa nas bocas */
  _tunelDaEtapa(s) {
    for (const t of this.etapa?.tuneis ?? []) {
      if (s < t.de || s > t.ate) continue
      return Math.min(1, (s - t.de) / RAMPA_TUNEL, (t.ate - s) / RAMPA_TUNEL)
    }
    return 0
  }

  /** quanta chuva a etapa manda neste ponto */
  _chuvaDaEtapa(s) {
    const lista = this.etapa?.clima
    if (!lista) return 0
    let maior = 0
    for (const c of lista) {
      if (s < c.de || s > c.ate) continue
      const entra = Math.min(1, (s - c.de) / (c.rampa ?? 350))
      const sai = Math.min(1, (c.ate - s) / (c.rampa ?? 350))
      maior = Math.max(maior, (c.chuva ?? 1) * Math.min(entra, sai))
    }
    return maior
  }

  update(dt, cam, player, rumo = 0) {
    if (!this.horaTravada) {
      const e = this.etapa
      if (e?.horaFinal != null && player.track) {
        // cada etapa cobre um pedaço do dia: a hora é a fração da estrada já feita
        const f = Math.min(1, Math.max(0, player.s / player.track.comprimento))
        this.hora = e.horaInicial + (e.horaFinal - e.horaInicial) * f
      } else {
        this.hora += (player.v * dt / KM_POR_DIA) * 24
      }
    }
    if (!this.chuvaTravada) {
      this.chuvaAlvo = this._chuvaDaEtapa(player.s)
      this.chuva += (this.chuvaAlvo - this.chuva) * Math.min(1, dt * 0.7)
    }
    this.tunel = this._tunelDaEtapa(player.s)
    this._aplica()
    this.uniforms.tempo.value += dt

    this.mesh.position.copy(cam.position)
    const az = rumo * 0.25 + 0.18
    this.uniforms.solAzimute.value += (az - this.uniforms.solAzimute.value) * Math.min(1, dt * 1.5)
    const a = this.uniforms.solAzimute.value
    const alt = Math.max(0.12, this.paleta.solAlt)
    this.sol.position.set(
      cam.position.x + Math.sin(a) * 160,
      cam.position.y + alt * 420 + 30,
      cam.position.z - Math.cos(a) * 160,
    )
    this.sol.target.position.copy(cam.position)

    this.gotas.update(dt, cam, this.chuva * (1 - this.tunel), player.v)
  }

  dispose() {
    this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.gotas.dispose()
  }
}
