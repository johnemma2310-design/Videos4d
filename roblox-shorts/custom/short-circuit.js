// stick3DD (Capítulo 4): cortocircuito en los collares: chispas que saltan y humo azul que sube, dibujado sobre la imagen
// en el cuello de la primera persona de la toma (y, con "spread", también en los que están a sus lados).
// Uso: "has": [{ "thing": "short circuit", "at_s": 0.25, "spread": 0.27 }]
// (como pieza 3D el motor la escondía porque quedaba dentro de la gente; en pantalla siempre se ve)
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
function burst(ctx, x, y, t, s, k) {
  // humo azul que sube y se abre
  for (let i = 0; i < 7; i++) {
    const u = ((t + i * 0.31 + k) % 2.2) / 2.2, r = (26 + u * 90) * s
    ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = '#8fc0ff'
    ctx.beginPath(); ctx.arc(x + (hash(i + k * 7) - 0.5) * 60 * s, y - 20 * s - u * 260 * s, r, 0, 7); ctx.fill()
  }
  // chispas: rayitas amarillas que salen disparadas y caen
  ctx.globalAlpha = 1; ctx.lineCap = 'round'
  const b = Math.floor(t / 0.4), u = (t % 0.4) / 0.4
  for (let i = 0; i < 16; i++) {
    const sd = i * 13 + b * 101 + k * 977; if (hash(sd + 3) < 0.2) continue
    const a = hash(sd) * Math.PI * 2, sp = (60 + hash(sd + 2) * 120) * s, d = sp * u, gy = 160 * s * u * u
    const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d * 0.8 + gy, x0 = x + Math.cos(a) * d * 0.6, y0 = y + Math.sin(a) * d * 0.48 + gy * 0.6
    ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 7 * s * (1 - u * 0.6); ctx.shadowColor = '#ffd21f'; ctx.shadowBlur = 18 * s
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
  }
  // destello en el collar
  ctx.shadowBlur = 0; ctx.globalAlpha = 0.35 + 0.5 * hash(Math.floor(t * 20) + k); ctx.fillStyle = '#e8f4ff'
  ctx.beginPath(); ctx.arc(x, y, (22 + 18 * hash(Math.floor(t * 15) + k)) * s, 0, 7); ctx.fill(); ctx.globalAlpha = 1
}
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 0, at, at_s = 0.25, spread = 0, drop = 0.075 }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0) return
    const s = W / 1080, y = at[1] + H * drop
    ctx.save(); burst(ctx, at[0], y, t, s, 0)
    if (spread) { burst(ctx, at[0] - W * spread, y + 20 * s, t + 0.13, s * 0.8, 1); burst(ctx, at[0] + W * spread, y + 20 * s, t + 0.27, s * 0.8, 2) }
    ctx.restore()
  },
}
