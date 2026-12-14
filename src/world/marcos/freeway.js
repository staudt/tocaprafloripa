import { caixa, cilindro, cone, junta } from '../geo.js'

/**
 * Marcos da Freeway até Osório.
 *
 * Mesmo contrato do props.js — (rand, opts) => { fosco, emissivo, vivos? } —
 * e a mesma convenção: chão em y = 0, frente pra +Z. `vivos` são as partes que
 * se mexem; cada uma traz a geometria em volta do próprio pivô e um
 * `update(pivo, t, dt, ctx)` (ctx.escuridao 0..1).
 */

const BRANCO = 0xeef0ee
const PI = Math.PI

// Cata-vento do Parque Eólico de Osório: torre branca, nacele e rotor de três pás
// que gira devagar. De noite pisca a luz vermelha em cima da nacele.
const ALTURA_CUBO = 80
export function cataVento(rand) {
  const f = []
  f.push(cilindro(1.25, 2.3, ALTURA_CUBO, 10, BRANCO, { y: ALTURA_CUBO / 2, variacao: 0.03 }))
  f.push(cilindro(3.4, 3.6, 1.2, 10, 0xc9ccc8, { y: 0.6 }))                          // base
  f.push(caixa(2.6, 2.8, 8.5, BRANCO, { y: ALTURA_CUBO + 1.0, z: -0.8, variacao: 0.03 })) // nacele

  // rotor: cubo + três pás, girando em torno de Z (encara +Z)
  const pas = [cone(1.1, 2.2, 8, BRANCO, { rx: PI / 2, z: 1.1, variacao: 0.02 })]
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2
    // pá afinando: caixa comprida deslocada pra fora do cubo, girada no plano XY
    const comp = 39
    pas.push(caixa(1.5, comp, 0.32, BRANCO, {
      x: Math.sin(a) * (comp / 2 + 0.8), y: Math.cos(a) * (comp / 2 + 0.8), rz: -a, variacao: 0.03,
    }))
  }
  const giro = 1.3 + rand() * 0.5        // rad/s — nenhum gira igual ao vizinho

  const luz = caixa(0.5, 0.35, 0.5, 0xff2a2a, { variacao: 0 })

  return {
    fosco: junta(f),
    emissivo: null,
    vivos: [
      {
        fosco: junta(pas),
        pivo: { y: ALTURA_CUBO + 1.0, z: 3.6 },
        update: (p, t, dt) => { p.rotation.z -= giro * dt },
      },
      {
        emissivo: luz,
        pivo: { y: ALTURA_CUBO + 2.6, z: -2.5 },
        update: (p, t, dt, ctx) => { p.visible = ctx.escuridao > 0.3 && (t % 2) < 1 },
      },
    ],
  }
}
