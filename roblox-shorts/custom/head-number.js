// stick3DD (Capítulo 6): el número que todos tienen sobre la cabeza (cuántas personas te extrañan), estilo contador gigante.
// Uso: "has": [{ "thing": "head number", "owner": "sticky", "n": 1 }]
//   "from": 0, "to": 40, "at_s": 0.3, "dur": 1.2  -> cuenta de from a to empezando en at_s (rebota al cambiar cada número)
//   "top": true  -> número gigante arriba al centro de la pantalla (el gancho, como un marcador), además del de la cabeza
//   "arrow": "right" | "left" | "up"  -> en vez del número, una flecha que parpadea y señala el camino (desde at_s)
//   "label": "te extrañan" -> letrerito debajo del número gigante; "head": false -> solo el gigante de arriba
// Para varios en la misma toma hay copias con otro nombre: "head number b", "head number c", "head number d".
const fmt = (v) => Math.round(v).toLocaleString('es-MX').replace(/,/g, '.')
function heart(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 6)
  ctx.bezierCurveTo(-14, -6, -8, -18, 0, -10); ctx.bezierCurveTo(8, -18, 14, -6, 0, 6); ctx.closePath()
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3 / s * 1.4; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore()
}
function arrowShape(ctx, x, y, L, dir) {
  const a = dir === 'left' ? Math.PI : dir === 'up' ? -Math.PI / 2 : 0
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath()
  ctx.moveTo(-L * 0.5, -L * 0.14); ctx.lineTo(L * 0.1, -L * 0.14); ctx.lineTo(L * 0.1, -L * 0.32); ctx.lineTo(L * 0.5, 0)
  ctx.lineTo(L * 0.1, L * 0.32); ctx.lineTo(L * 0.1, L * 0.14); ctx.lineTo(-L * 0.5, L * 0.14); ctx.closePath()
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = L * 0.06; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore()
}
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, n = null, from = null, to = null, at_s = 0, dur = 1.0, top = false, head = true, arrow = null, label = null, color = '#ffffff' }) {
    const s = W / 1080
    let v = n ?? to ?? 0, k = 1
    if (from != null && to != null) {
      const u = Math.min(1, Math.max(0, (shotTe - at_s) / dur)), e = 1 - Math.pow(1 - u, 3)
      v = from + (to - from) * e
      const step = (shotTe - at_s) * 12; k = u > 0 && u < 1 ? 1 + 0.12 * Math.abs(Math.sin(step * Math.PI)) : u >= 1 && shotTe - at_s - dur < 0.25 ? 1.25 - (shotTe - at_s - dur) : 1
    }
    const showArrow = arrow && shotTe >= at_s
    const txt = fmt(v)
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    // sobre la cabeza
    if (at && head) {
      const y = at[1] - Math.max(r * 1.5, 70 * s), fs = Math.round(Math.max(52 * s, Math.min(120 * s, r * 0.95)))
      if (showArrow) { if (Math.floor(shotTe * 3) % 3 !== 2) arrowShape(ctx, at[0], y, fs * 1.6, arrow) }
      else {
        ctx.font = `${Math.round(fs * k)}px "Lilita One", sans-serif`
        const w = ctx.measureText(txt).width
        ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#111111'; ctx.strokeText(txt, at[0] + fs * 0.28, y); ctx.fillStyle = color; ctx.fillText(txt, at[0] + fs * 0.28, y)
        heart(ctx, at[0] - w / 2 - fs * 0.05, y - fs * 0.02, fs / 34, '#ff4d6d')
      }
    }
    // el marcador gigante de arriba
    if (top) {
      const fs = 230 * s, y = H * 0.16
      if (showArrow) { if (Math.floor(shotTe * 3) % 3 !== 2) arrowShape(ctx, W / 2, y, 300 * s, arrow) }
      else {
        ctx.font = `${Math.round(fs * k)}px "Lilita One", sans-serif`
        const w = ctx.measureText(txt).width
        ctx.lineWidth = fs * 0.12; ctx.strokeStyle = '#111111'; ctx.strokeText(txt, W / 2 + fs * 0.22, y); ctx.fillStyle = color; ctx.fillText(txt, W / 2 + fs * 0.22, y)
        heart(ctx, W / 2 - w / 2 - fs * 0.08, y, fs / 30, '#ff4d6d')
      }
      if (label) { ctx.font = `${Math.round(54 * s)}px "Lilita One", sans-serif`; ctx.lineWidth = 12 * s; ctx.strokeStyle = '#111'; ctx.strokeText(label, W / 2, y + fs * 0.62); ctx.fillStyle = '#ffd21f'; ctx.fillText(label, W / 2, y + fs * 0.62) }
    }
    ctx.restore()
  },
}
