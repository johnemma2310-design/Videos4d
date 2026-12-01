// stick3DD (Capítulo 4): notificación misteriosa que aparece flotando frente a la cámara (el gancho del próximo capítulo).
// Uso: "has": [{ "thing": "notification", "title": "PUEBLO #2", "text": "PROHIBIDO PARPADEAR", "at_s": 0.4, "y": 0.3 }]
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, title = 'PUEBLO #2', text = 'PROHIBIDO PARPADEAR', at_s = 0, y = 0.3 }) {
    const t = shotTe - at_s; if (t < 0) return
    const s = W / 1080, k = t < 0.14 ? 0.4 + (t / 0.14) * 0.7 : t < 0.26 ? 1.1 - ((t - 0.14) / 0.12) * 0.1 : 1, bob = Math.sin(t * 2.4) * 8 * s
    const w = 820 * s, h = 250 * s
    ctx.save(); ctx.translate(W / 2, H * y + bob); ctx.scale(k, k)
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40 * s; ctx.shadowOffsetY = 12 * s
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 44 * s); ctx.fillStyle = 'rgba(250,250,252,0.96)'; ctx.fill(); ctx.shadowColor = 'transparent'
    ctx.lineWidth = 8 * s; ctx.strokeStyle = '#e0202a'; ctx.stroke()
    ctx.beginPath(); ctx.roundRect(-w / 2 + 34 * s, -62 * s, 124 * s, 124 * s, 30 * s); ctx.fillStyle = '#e0202a'; ctx.fill()
    ctx.fillStyle = '#fff'; ctx.font = `${Math.round(92 * s)}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', -w / 2 + 96 * s, 6 * s)
    ctx.textAlign = 'left'; ctx.fillStyle = '#e0202a'; ctx.font = `${Math.round(62 * s)}px "Lilita One", sans-serif`; ctx.fillText(title, -w / 2 + 190 * s, -40 * s)
    ctx.fillStyle = '#16161c'; let fs = 58; ctx.font = `${Math.round(fs * s)}px "Lilita One", sans-serif`
    while (ctx.measureText(text).width > w - 230 * s && fs > 30) { fs -= 2; ctx.font = `${Math.round(fs * s)}px "Lilita One", sans-serif` }
    ctx.fillText(text, -w / 2 + 190 * s, 40 * s)
    ctx.restore()
  },
}
