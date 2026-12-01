// stick3DD (Capítulo 6): filtro de recuerdo (flashback): sepia, viñeta, granito y bordes redondeados como foto vieja.
// Uso: "has": [{ "thing": "memory tint" }]  (los subtítulos se dibujan después y no se tiñen)
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0 }) {
    ctx.save()
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, W, H)   // blanco y negro
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.55; ctx.fillStyle = '#a5784a'; ctx.fillRect(0, 0, W, H)   // sepia
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72)
    g.addColorStop(0, 'rgba(40,24,10,0)'); g.addColorStop(1, 'rgba(40,24,10,0.65)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const f = Math.floor(t * 12)
    ctx.fillStyle = 'rgba(255,240,210,0.08)'
    for (let i = 0; i < 90; i++) ctx.fillRect(hash(i + f * 97) * W, hash(i * 3 + f * 31) * H, 3, 3)
    ctx.strokeStyle = 'rgba(255,240,210,0.12)'; ctx.lineWidth = 2; const x = hash(f) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, H); ctx.stroke()
    ctx.restore()
  },
}
