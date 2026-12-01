// stick3DD (Capítulo 5): el reloj digital de Sticky proyecta un holograma "PAUSA DEL SISTEMA" hacia un lado.
// Uso: "has": [{ "thing": "watch holo", "owner": "sticky", "at_s": 0.3, "side": "left" }]
// El rayo sale de la muñeca (abajo de la cabeza del dueño) y abre un panel azul con el ícono de pausa.
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, at_s = 0, side = 'left', title = 'PAUSA', text = 'DEL SISTEMA' }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0) return
    const s = W / 1080, dir = side === 'left' ? -1 : 1, k = Math.min(1, t / 0.3)
    const wx = at[0] + dir * r * 0.9, wy = at[1] + r * 2.6                     // la muñeca
    const px = Math.min(W - 230 * s, Math.max(230 * s, at[0] + dir * 330 * s)), py = Math.max(H * 0.2, at[1] - r * 1.6)   // el panel
    const w = 400 * s * k, h = 210 * s * k, flick = 0.85 + 0.15 * Math.sin(t * 40)
    ctx.save(); ctx.globalAlpha = flick
    // el rayo de luz
    const g = ctx.createLinearGradient(wx, wy, px, py); g.addColorStop(0, 'rgba(90,200,255,0.75)'); g.addColorStop(1, 'rgba(90,200,255,0.12)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(px - w / 2, py + h / 2); ctx.lineTo(px + w / 2, py + h / 2); ctx.closePath(); ctx.fill()
    if (k < 0.2) { ctx.restore(); return }
    // el panel
    ctx.shadowColor = '#5ac8ff'; ctx.shadowBlur = 30 * s
    ctx.beginPath(); ctx.roundRect(px - w / 2, py - h / 2, w, h, 24 * s); ctx.fillStyle = 'rgba(20,70,120,0.72)'; ctx.fill()
    ctx.lineWidth = 6 * s; ctx.strokeStyle = '#7fd8ff'; ctx.stroke(); ctx.shadowBlur = 0
    for (let y = py - h / 2 + 10 * s; y < py + h / 2; y += 12 * s) { ctx.fillStyle = 'rgba(127,216,255,0.08)'; ctx.fillRect(px - w / 2, y, w, 4 * s) }   // líneas de escaneo
    ctx.fillStyle = '#ffffff'; const bx = px - w / 2 + 70 * s * k
    ctx.fillRect(bx - 26 * s * k, py - 40 * s * k, 18 * s * k, 80 * s * k); ctx.fillRect(bx + 8 * s * k, py - 40 * s * k, 18 * s * k, 80 * s * k)   // el ícono de pausa
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `${Math.round(62 * s * k)}px "Lilita One", sans-serif`; ctx.fillText(title, bx + 60 * s * k, py - 30 * s * k)
    ctx.font = `${Math.round(40 * s * k)}px "Lilita One", sans-serif`; ctx.fillStyle = '#bfeaff'; ctx.fillText(text, bx + 60 * s * k, py + 36 * s * k)
    ctx.restore()
  },
}
