import * as THREE from 'three'

/**
 * Céu de fim de tarde: cúpula com degradê magenta → coral → dourado, sol em
 * faixas (aquele disco listrado de outrun) e algumas nuvens chapadas.
 * A cor da névoa sai do próprio degradê na altura do horizonte, então o cenário
 * distante dissolve exatamente na cor do céu.
 */

export const PALETAS = {
  entardecer: {
    topo: '#3d1a63',
    meio: '#a8348d',
    horizonte: '#f4708b',
    baixo: '#ffab63',
    sol: '#ffe24a',
    solBorda: '#ff9a4d',
    nuvem: '#ff9ec2',
    nuvemEscura: '#8e3f82',
    solAltura: 0.055,
    solTam: 0.17,
    luz: '#ffd2a0',
    luzIntensidade: 2.35,
    ceuHemi: '#ffb8d4',
    chaoHemi: '#8a6a95',
    hemiIntensidade: 1.45,
    nevoaPerto: 120,
    nevoaLonge: 1050,
  },
  noitinha: {
    topo: '#1a0f3d',
    meio: '#4a1f6b',
    horizonte: '#b4407e',
    baixo: '#ff7e5a',
    sol: '#ffd36a',
    solBorda: '#ff6a4d',
    nuvem: '#c0609a',
    nuvemEscura: '#4a1f55',
    solAltura: 0.012,
    solTam: 0.2,
    luz: '#ff8f6a',
    luzIntensidade: 1.0,
    ceuHemi: '#c4609a',
    chaoHemi: '#2e1a44',
    hemiIntensidade: 0.7,
    nevoaPerto: 200,
    nevoaLonge: 1200,
  },
}

const VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
}
`

const FRAG = /* glsl */`
precision highp float;
varying vec3 vDir;

uniform vec3 cTopo, cMeio, cHorizonte, cBaixo;
uniform vec3 cSol, cSolBorda, cNuvem, cNuvemEscura;
uniform float solAltura, solTam, solAzimute;
uniform float tempo;

float suave(float a, float b, float x) { return smoothstep(a, b, x); }

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;

  // ---- degradê vertical ----
  vec3 cor = mix(cBaixo, cHorizonte, suave(-0.14, 0.015, h));
  cor = mix(cor, cMeio, suave(0.01, 0.26, h));
  cor = mix(cor, cTopo, suave(0.22, 0.72, h));

  // ---- sol em faixas ----
  // posição do sol na direção -Z (frente da pista) por padrão
  vec3 dirSol = normalize(vec3(sin(solAzimute), solAltura, -cos(solAzimute)));
  float dist = length(d - dirSol * dot(d, dirSol)) / max(0.0001, dot(d, dirSol));
  float dentro = dot(d, dirSol) > 0.0 ? 1.0 - suave(solTam * 0.975, solTam, dist) : 0.0;

  // faixas horizontais cortando o disco, mais grossas embaixo
  float alturaRel = (h - solAltura) / max(0.0001, solTam);
  float faixa = step(0.18, sin(alturaRel * 26.0 + 1.2));
  float corteFaixa = mix(1.0, faixa, suave(0.95, -0.25, alturaRel));
  float disco = dentro * corteFaixa;

  vec3 corSol = mix(cSolBorda, cSol, suave(solTam * 0.85, 0.0, dist));
  cor = mix(cor, corSol, disco);

  // brilho ao redor
  float halo = dot(d, dirSol) > 0.0 ? pow(1.0 - suave(0.0, solTam * 6.5, dist), 2.2) : 0.0;
  cor += cSol * halo * 0.17;

  // ---- faixas de nuvem ----
  float n = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y0 = 0.085 + fi * 0.105;
    float esp = 0.034 + fi * 0.010;
    float onda = sin(d.x * (3.1 - fi * 0.6) + d.z * (1.9 + fi * 0.4) + fi * 2.3) * 0.030
               + sin(d.x * (6.5 + fi * 1.5) - d.z * 1.3) * 0.011;
    float banda = 1.0 - suave(esp * 0.45, esp, abs(h - y0 - onda));
    float recorte = suave(-0.10, 0.30, sin(d.x * 1.35 + d.z * 0.8 + fi * 4.1));
    n = max(n, banda * recorte * (0.92 - fi * 0.11));
  }
  float alto = suave(0.06, 0.32, h);
  cor = mix(cor, mix(cNuvemEscura, cNuvem, alto), n * 0.75);

  // granulado sutil, mata o banding do degradê
  float ruido = fract(sin(dot(d.xy * 437.7, vec2(12.9898, 78.233))) * 43758.5453);
  cor += (ruido - 0.5) * 0.012;

  gl_FragColor = vec4(cor, 1.0);
}
`

export class Ceu {
  constructor(scene, nomePaleta = 'entardecer') {
    this.scene = scene
    this.paleta = PALETAS[nomePaleta]
    const p = this.paleta

    this.uniforms = {
      cTopo: { value: new THREE.Color(p.topo) },
      cMeio: { value: new THREE.Color(p.meio) },
      cHorizonte: { value: new THREE.Color(p.horizonte) },
      cBaixo: { value: new THREE.Color(p.baixo) },
      cSol: { value: new THREE.Color(p.sol) },
      cSolBorda: { value: new THREE.Color(p.solBorda) },
      cNuvem: { value: new THREE.Color(p.nuvem) },
      cNuvemEscura: { value: new THREE.Color(p.nuvemEscura) },
      solAltura: { value: p.solAltura },
      solTam: { value: p.solTam },
      solAzimute: { value: 0.18 },
      tempo: { value: 0 },
    }

    const geo = new THREE.SphereGeometry(1, 32, 20)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
    this.mesh = new THREE.Mesh(geo, mat)
    this.mesh.scale.setScalar(1800)   // tem que caber FOLGADO dentro do far da câmera
    this.mesh.renderOrder = -1000
    this.mesh.frustumCulled = false
    scene.add(this.mesh)

    // névoa na cor do céu logo acima do horizonte
    const corNevoa = new THREE.Color(p.horizonte).lerp(new THREE.Color(p.baixo), 0.45)
    scene.fog = new THREE.Fog(corNevoa, p.nevoaPerto, p.nevoaLonge)
    this.corNevoa = corNevoa

    // ---- luzes ----
    this.sol = new THREE.DirectionalLight(new THREE.Color(p.luz), p.luzIntensidade)
    this.sol.position.set(Math.sin(0.18) * 100, 26, -Math.cos(0.18) * 100)
    scene.add(this.sol)
    scene.add(this.sol.target)

    this.hemi = new THREE.HemisphereLight(
      new THREE.Color(p.ceuHemi), new THREE.Color(p.chaoHemi), p.hemiIntensidade,
    )
    scene.add(this.hemi)

    this.ambiente = new THREE.AmbientLight(0xffd9c0, 0.5)
    scene.add(this.ambiente)
  }

  /** a cúpula acompanha a câmera; o sol fica sempre à frente, no rumo da pista */
  update(dt, cam, rumo = 0) {
    this.mesh.position.copy(cam.position)
    this.uniforms.tempo.value += dt
    const az = rumo * 0.25 + 0.18
    this.uniforms.solAzimute.value += (az - this.uniforms.solAzimute.value) * Math.min(1, dt * 1.5)
    const a = this.uniforms.solAzimute.value
    this.sol.position.set(
      cam.position.x + Math.sin(a) * 160,
      cam.position.y + 48,
      cam.position.z - Math.cos(a) * 160,
    )
    this.sol.target.position.copy(cam.position)
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
