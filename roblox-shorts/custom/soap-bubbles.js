// stick3DD (Capítulo 5): burbujas de jabón que flotan por toda la imagen (la calle del Señor Pestañeo).
// Uso: "has": [{ "thing": "soap bubbles", "n": 14 }]  (n = cuántas; "front": true = más grandes, frente a la cámara)
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0, n = 14, front = false }) {
    const s = W / 1080
    ctx.save()
    for (let i = 0; i < n; i++) {
      const sp = 0.05 + hash(i + 3) * 0.06, u = (hash(i) + t * sp) % 1
      const x = W * (0.06 + hash(i + 7) * 0.88) + Math.sin(t * 1.3 + i) * 30 * s, y = H * (1.05 - u * 1.15)
      const R = (front ? 50 : 24) * s * (0.6 + hash(i + 11))
      ctx.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 1.6) * 0.9
      ctx.fillStyle = 'rgba(170,220,255,0.12)'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill()
      ctx.lineWidth = 3 * s; ctx.strokeStyle = `hsla(${(i * 47 + t * 40) % 360},90%,75%,0.8)`; ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - R * 0.38, y - R * 0.4, R * 0.18, R * 0.09, -0.7, 0, 7); ctx.fill()
    }
    ctx.restore()
  },
}
