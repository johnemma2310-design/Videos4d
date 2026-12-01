// stick3DD (Capítulo 5): la burbuja gigante que atrapa a quien parpadea, dibujada sobre la imagen alrededor de su dueño.
// Uso: "has": [{ "thing": "bubble trap", "owner": "nino", "at_s": 0.4 }]  ("gum": true = burbuja de chicle rosa)
// Aparece con un rebote en at_s, brilla con reflejos de arcoíris y se mece; el personaje flota dentro (secuencia st_flotar).
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, at_s = 0, gum = false, size = 1 }) {
    if (!at) return; const t = shotTe - at_s; if (t < 0) return
    const s = W / 1080, k = t < 0.16 ? 0.3 + (t / 0.16) * 0.85 : t < 0.3 ? 1.15 - ((t - 0.16) / 0.14) * 0.15 : 1
    const R = Math.max(150 * s, r * 3.1) * size * k, wob = 1 + Math.sin(t * 5.5) * 0.025
    const cx = at[0], cy = at[1] + r * 2.1
    ctx.save(); ctx.translate(cx, cy); ctx.scale(wob, 2 - wob)
    const base = gum ? [255, 120, 190] : [150, 210, 255]
    // el cuerpo: transparente en el centro, más denso en el borde
    const g = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R)
    g.addColorStop(0, `rgba(${base},0.06)`); g.addColorStop(0.8, `rgba(${base},${gum ? 0.32 : 0.18})`); g.addColorStop(1, `rgba(${base},${gum ? 0.6 : 0.45})`)
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill()
    // reflejos de arcoíris que giran por el borde
    const hues = gum ? [330, 300, 350] : [190, 280, 330, 60, 140]
    ctx.lineWidth = 9 * s; ctx.lineCap = 'round'
    hues.forEach((h, i) => { const a0 = t * 0.9 + i * (Math.PI * 2 / hues.length); ctx.strokeStyle = `hsla(${h},95%,65%,0.55)`; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, a0, a0 + 0.7); ctx.stroke() })
    ctx.lineWidth = 6 * s; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke()
    // brillos blancos
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.5, R * 0.16, R * 0.08, -0.7, 0, 7); ctx.fill()
    ctx.beginPath(); ctx.arc(-R * 0.62, -R * 0.24, R * 0.045, 0, 7); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(R * 0.5, R * 0.55, R * 0.12, R * 0.05, -0.7, 0, 7); ctx.fill()
    ctx.restore()
    // gotitas que salen al aparecer
    if (t < 0.5) { ctx.fillStyle = `rgba(${base},${1 - t * 2})`; for (let i = 0; i < 10; i++) { const a = i * 0.63, d = R * (1 + t * 1.4); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 9 * s, 0, 7); ctx.fill() } }
  },
}
