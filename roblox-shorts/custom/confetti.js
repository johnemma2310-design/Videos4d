// stick3DD (Capítulo 5): una explosión de confeti de colores frente a la cara de alguien, que luego cae.
// Uso: "has": [{ "thing": "confetti", "owner": "vecina", "at_s": 0.3 }]
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
const COL = ['#ff4d6d', '#ffd21f', '#2a7af2', '#39d98a', '#b06bff', '#ff9f1c']
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, at_s = 0 }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0 || t > 3) return
    const s = W / 1080
    ctx.save()
    for (let i = 0; i < 70; i++) {
      const a = hash(i) * Math.PI * 2, sp = (200 + hash(i + 9) * 520) * s, drag = 1 - Math.exp(-t * 3)
      const x = at[0] + Math.cos(a) * sp * drag / 3 + Math.sin(t * 5 + i) * 14 * s
      const y = at[1] + Math.sin(a) * sp * drag / 3 + t * t * 120 * s + t * 60 * s
      ctx.globalAlpha = t > 2.4 ? (3 - t) / 0.6 : 1
      ctx.translate(x, y); ctx.rotate(t * 8 + i); ctx.fillStyle = COL[i % COL.length]
      ctx.fillRect(-11 * s, -5 * s, 22 * s, 10 * s); ctx.setTransform(1, 0, 0, 1, 0, 0)
    }
    ctx.restore()
  },
}
