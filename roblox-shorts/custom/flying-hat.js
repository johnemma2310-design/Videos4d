// stick3DD (Capítulo 7): el gorro gigante amarillo de Luna que el viento le vuela de la cabeza (dibujado sobre la imagen).
// Uso: "has": [{ "thing": "flying hat", "owner": "luna2", "at_s": 0.1 }] -> sale de su cabeza girando hacia arriba a la derecha.
function beanie(c, R) {
  c.fillStyle = '#ffd21f'; c.strokeStyle = '#16161c'; c.lineWidth = R * 0.06
  c.beginPath(); c.moveTo(-R, R * 0.3); c.quadraticCurveTo(-R * 0.95, -R * 0.9, 0, -R * 0.95); c.quadraticCurveTo(R * 0.95, -R * 0.9, R, R * 0.3); c.closePath(); c.fill(); c.stroke()
  c.fillStyle = '#e8a90f'; c.fillRect(-R * 1.05, R * 0.15, R * 2.1, R * 0.4); c.strokeRect(-R * 1.05, R * 0.15, R * 2.1, R * 0.4)
  c.fillStyle = '#ff7a3a'; c.beginPath(); c.arc(0, -R, R * 0.28, 0, 7); c.fill(); c.stroke()
}
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, at_s = 0 }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0 || t > 1.6) return
    const s = W / 1080, R = Math.max(70 * s, r * 1.1)
    const x = at[0] + t * t * 700 * s + t * 200 * s, y = at[1] - r * 0.6 - t * 520 * s + t * t * 80 * s
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5); beanie(ctx, R); ctx.restore()
  },
}
