// stick3DD (Capítulo 5): una ráfaga de viento suave que sopla a la cara de alguien (rayas blancas que pasan de lado).
// Uso: "has": [{ "thing": "wind gust", "owner": "nino2", "at_s": 0.2, "from": "left" }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, at_s = 0, from = 'left' }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0) return
    const s = W / 1080, dir = from === 'left' ? 1 : -1
    ctx.save(); ctx.lineCap = 'round'
    for (let i = 0; i < 9; i++) {
      const u = ((t * 1.3 + i * 0.37) % 1), y = at[1] + (i - 4) * r * 0.42 + Math.sin(t * 6 + i) * 6 * s
      const x = at[0] - dir * (r * 4.5) + dir * u * r * 7, len = r * (1.2 + (i % 3) * 0.5)
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = (5 + (i % 2) * 3) * s
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dir * len * 0.5, y - 10 * s, x + dir * len, y); ctx.stroke()
    }
    ctx.restore()
  },
}
