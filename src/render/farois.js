/**
 * Faróis do Uno.
 *
 * Duas luzes de verdade (SpotLight) presas na carroceria, uma em cada lente:
 * o facho vira junto com o carro (derrapando, rodando, capotando) e acende o
 * asfalto, o guard-rail e a traseira de quem vai na frente. E a lente
 * brilha, pra quem olha o Uno de frente (câmera de cinema).
 *
 * Farol de fliperama: na altura da lente (0,67 m) a luz chega rasante no
 * asfalto e o Lambert quase não acende nada (cosseno ~0,07 a 10 m). Então a
 * fonte fica mais alta, em cima do capô, onde não se vê de onde ela sai, e
 * cai devagar com a distância.
 *
 * As luzes ficam na cena o tempo todo, apagadas de dia: acender e apagar é
 * só mexer na intensidade, sem recompilar shader nenhum.
 */
import * as THREE from 'three'

// lentes do Uno (unoMille.js: farol em x ±0,515, y 0,672, no nariz)
const LENTES = [[-0.515, 0.672, -1.86], [0.515, 0.672, -1.86]]
const COR = 0xfff1d6
const FONTE_Y = 2.1         // m: a altura de onde a luz sai (de mentira)
const FONTE_Z = -1.2        // m: em cima do capô
const ALCANCE = 80          // m até onde a luz chega
const ABERTURA = 0.36       // rad, meio ângulo do facho
const MIRA = 26             // m à frente onde o meio do facho toca o chão
const QUEDA = 0.45          // decaimento com a distância (física seria 2)
const FORCA = 30            // intensidade de cada farol com a noite fechada

/** Bolinha de brilho em volta da lente. */
function texturaBrilho() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const c = cv.getContext('2d')
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,250,235,1)')
  g.addColorStop(0.18, 'rgba(255,238,200,0.85)')
  g.addColorStop(0.5, 'rgba(255,220,160,0.18)')
  g.addColorStop(1, 'rgba(255,220,160,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function criaFarois(uno) {
  const spots = []
  const brilho = new THREE.SpriteMaterial({
    map: texturaBrilho(), color: COR, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: true, opacity: 0,
  })
  const enfeites = []

  for (const [x, y, z] of LENTES) {
    const luz = new THREE.SpotLight(COR, 0, ALCANCE, ABERTURA, 0.6, QUEDA)
    luz.position.set(x, FONTE_Y, FONTE_Z)
    // abre um tiquinho pra fora, como farol de verdade
    luz.target.position.set(x * 2.2, 0, z - MIRA)
    uno.add(luz, luz.target)
    spots.push(luz)

    const sp = new THREE.Sprite(brilho)
    sp.position.set(x, y, z - 0.06)
    sp.scale.setScalar(0.34)     // de trás, fica escondido atrás do capô
    sp.renderOrder = 5
    uno.add(sp)
    enfeites.push(sp)

  }

  let aceso = 0
  return {
    /**
     * escuridao 0..1 (clima.escuridao). O farol acende devagar quando
     * escurece (ou fecha o tempo) e apaga de dia.
     */
    update(dt, escuridao) {
      const alvo = Math.min(1, Math.max(0, (escuridao - 0.28) / 0.4))
      aceso += (alvo - aceso) * Math.min(1, dt * 2.5)
      for (const s of spots) s.intensity = FORCA * aceso
      brilho.opacity = Math.min(1, aceso * 1.3)
      const ve = aceso > 0.01
      for (const e of enfeites) e.visible = ve
    },
  }
}
