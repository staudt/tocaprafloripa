/** Painel de números crus. F3 liga e desliga. */
export class Debug {
  constructor() {
    this.el = document.getElementById('debug')
    this.ativo = false
    this.extra = {}
  }
  alterna() {
    this.ativo = !this.ativo
    this.el.classList.toggle('hidden', !this.ativo)
  }
  update(loop, player, renderer, track) {
    if (!this.ativo) return
    const i = renderer.info
    const n = (v, c = 1) => v.toFixed(c).padStart(8)
    this.el.textContent =
      `fps      ${n(loop.fps, 0)}\n` +
      `s        ${n(player.s, 0)} / ${track.comprimento.toFixed(0)} m\n` +
      `x        ${n(player.x, 2)} m   (meia-larg ${track.meiaLargura(player.s).toFixed(1)})\n` +
      `v        ${n(player.v, 1)} m/s  = ${(player.v * 3.6).toFixed(0)} km/h\n` +
      `a        ${n(player.aceleracao, 2)} m/s²\n` +
      `marcha   ${n(player.marcha, 0)}   rpm ${player.rpm.toFixed(2)}\n` +
      `rumo     ${n(player.psi * 57.3, 1)}°   escorrega ${(player.beta * 57.3).toFixed(1)}°   giro ${(player.r * 57.3).toFixed(0)}°/s\n` +
      `pista    vs ${n(player.vs, 1)}   vx ${player.vx.toFixed(2)} m/s   lateral ${player.aLat.toFixed(1)} m/s²\n` +
      `pneu     frente ${(player.alfaF * 57.3).toFixed(1)}°  trás ${(player.alfaR * 57.3).toFixed(1)}°  volante ${(player.delta * 57.3).toFixed(1)}°${player.drift ? '  DERRAPADA' : ''}\n` +
      `curvatura${n(track.curvaturaEm(player.s) * 1000, 3)} mrad/m\n` +
      `subida   ${n(track.subidaEm(player.s) * 100, 1)} %\n` +
      `turbo    ${n(player.turbo, 0)} ${player.turboAtivo ? '<<<' : ''}\n` +
      `fora     ${player.foraDaPista ? 'SIM' : 'não'}   tremor ${player.tremor.toFixed(2)}\n` +
      `draws    ${String(i.render.calls).padStart(8)}\n` +
      `tris     ${String(i.render.triangles).padStart(8)}\n` +
      `geo/tex  ${i.memory.geometries} / ${i.memory.textures}\n` +
      Object.entries(this.extra).map(([k, v]) => `${k.padEnd(9)}${String(v).padStart(8)}`).join('\n')
  }
}
