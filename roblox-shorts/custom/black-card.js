// stick3DD (Capítulo 7): pantalla negra de salto de tiempo, como en los Shorts de referencia (la voz sigue narrando).
// Uso: "has": [{ "thing": "black card", "dur": 1.2 }] -> negro total al inicio de la toma y se abre en 0.3 s después de dur.
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 0, dur = 1.2 }) {
    const a = shotTe < dur ? 1 : Math.max(0, 1 - (shotTe - dur) / 0.3); if (a <= 0) return
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore()
  },
}
