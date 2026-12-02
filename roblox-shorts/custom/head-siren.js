// stick3DD (Capítulo 8): la sirenita que todos tienen sobre la cabeza y que suena cuando tienen miedo.
// Uso: "has": [{ "thing": "head siren", "owner": "luchador", "state": "on" }]
//   "state": "off" (apagada, roja oscura) | "on" (gira y brilla) | "loud" (más grande y más rápida) | "blue" (azul tranquila)
//          | "arrow" (gira sola y se vuelve una flecha que señala "dir": "left" | "right" | "up")
//   "at_s": segundos de la toma en que se enciende (antes está apagada); "off_at": segundos en que se apaga
//   "size": tamaño. Los destellos son suaves (≤ 2 Hz, nada de parpadeo "bugueado").
// Cada persona usa siempre su propia copia: "head siren", "head siren b"... "head siren g".
function dome(c, R, col, glow, s) {
  c.save()
  if (glow > 0) { c.shadowColor = col; c.shadowBlur = 60 * s * glow }
  // base gris
  c.fillStyle = '#3a3d48'; c.strokeStyle = '#111'; c.lineWidth = 5 * s
  c.beginPath(); c.roundRect(-R * 1.15, 0, R * 2.3, R * 0.42, R * 0.12); c.fill(); c.stroke()
  // cúpula
  c.fillStyle = col; c.beginPath(); c.moveTo(-R, 2 * s); c.lineTo(-R, -R * 0.55); c.arc(0, -R * 0.55, R, Math.PI, 0); c.lineTo(R, 2 * s); c.closePath(); c.fill()
  c.shadowBlur = 0; c.stroke()
  // brillo
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-R * 0.4, -R * 0.85, R * 0.18, R * 0.36, -0.4, 0, 7); c.fill()
  c.restore()
}
function beams(c, R, col, ang, s, len) {
  // luz giratoria vista de lado: dos haces que se abren y se cierran con el giro
  for (const side of [-1, 1]) {
    const a = Math.max(0, Math.cos(ang + (side > 0 ? 0 : Math.PI)))
    if (a < 0.02) continue
    const g = c.createLinearGradient(0, 0, side * len, 0)
    g.addColorStop(0, col.replace('A', String(0.55 * a))); g.addColorStop(1, col.replace('A', '0'))
    c.fillStyle = g; c.beginPath(); c.moveTo(side * R * 0.5, -R * 0.55); c.lineTo(side * len, -R * 0.55 - len * 0.28); c.lineTo(side * len, -R * 0.55 + len * 0.28); c.closePath(); c.fill()
  }
}
function arrow(c, L, s) {
  c.beginPath()
  c.moveTo(-L * 0.5, -L * 0.13); c.lineTo(L * 0.08, -L * 0.13); c.lineTo(L * 0.08, -L * 0.3); c.lineTo(L * 0.5, 0)
  c.lineTo(L * 0.08, L * 0.3); c.lineTo(L * 0.08, L * 0.13); c.lineTo(-L * 0.5, L * 0.13); c.closePath()
  c.fillStyle = '#ff3030'; c.shadowColor = '#ff3030'; c.shadowBlur = 40 * s; c.fill(); c.shadowBlur = 0
  c.lineWidth = L * 0.05; c.strokeStyle = '#111'; c.stroke()
}
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, state = 'on', at_s = 0, off_at = null, dir = 'left', size = 1 }) {
    if (!at) return
    const s = W / 1080, t = shotTe
    let st = state
    if (st !== 'off' && t < at_s) st = 'off'
    if (off_at != null && t >= off_at) st = 'off'
    const loud = st === 'loud', R = Math.max(26 * s, Math.min(70 * s, r * 0.42)) * size * (loud ? 1.35 : 1)
    const pop = st !== 'off' && st !== 'blue' ? Math.min(1, (t - at_s) / 0.25) : 1
    const k = pop < 1 ? 0.8 + 0.2 * pop + 0.15 * Math.sin(pop * Math.PI) : 1
    const x = at[0], y = Math.max(H * 0.08 + R * 2, at[1] - Math.max(r * 1.25, 58 * s) - R * 0.4)
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k)
    if (st === 'off') dome(ctx, R, '#7a2a2e', 0, s)
    else if (st === 'blue') {
      const p = 0.6 + 0.4 * Math.sin(t * Math.PI * 1.0)            // 0.5 Hz, respiración tranquila
      dome(ctx, R, '#3aa0ff', p, s)
    } else if (st === 'arrow') {
      const u = Math.min(1, Math.max(0, (t - at_s) / 0.9)), e = 1 - Math.pow(1 - u, 3)
      const target = dir === 'left' ? Math.PI : dir === 'up' ? -Math.PI / 2 : 0
      const ang = -Math.PI / 2 + (target + Math.PI / 2) * e
      dome(ctx, R, '#ff2d2d', 0.8, s)
      ctx.save(); ctx.translate(0, -R * 2.0); ctx.rotate(ang)
      const pulse = 1 + 0.08 * Math.sin(t * Math.PI * 2.4)          // 1.2 Hz
      ctx.scale(pulse, pulse); ctx.translate(R * 0.9, 0); arrow(ctx, R * 3.0, s); ctx.restore()
    } else {
      const hz = loud ? 1.8 : 1.2, ang = t * Math.PI * 2 * hz
      beams(ctx, R, 'rgba(255,60,50,A)', ang, s, R * (loud ? 6 : 4.2))
      const glow = 0.55 + 0.45 * (0.5 + 0.5 * Math.cos(ang * 2))
      dome(ctx, R, '#ff2d2d', glow, s)
      // ondas de sonido que salen hacia los lados (suaves)
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 6 * s
      for (let i = 0; i < (loud ? 3 : 2); i++) {
        const ph = ((t * 0.9 + i / 3) % 1), rr = R * (1.3 + ph * 1.4)
        ctx.globalAlpha = 1 - ph
        for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(0, -R * 0.4, rr, side > 0 ? -0.5 : Math.PI - 0.5, side > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke() }
      }
      ctx.globalAlpha = 1
    }
    ctx.restore()
  },
}
