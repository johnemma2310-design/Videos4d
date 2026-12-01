// stick3DD (Capítulo 3): la pantalla del reloj digital de Sticky sobre la imagen (la hora exacta del guion).
// Uso: "has": [{ "thing": "digital watch", "time": "12:00" }]. "from": "11:59" la hace saltar a "time" a los 0.5 s.
// "corner": true = chiquito en la esquina superior derecha (el contador que acompaña toda la historia).
// "since": 6.0 = cronómetro en vivo (mm:ss) que cuenta desde ese segundo del video (Capítulo 5: tiempo sin parpadear).
// "until": 52.4 = cuenta regresiva en vivo (mm:ss) que llega a 00:00 en ese segundo del video.
export default {
  kind: 'screen',
  draw(ctx, { W, H, t = 0, shotTe = 9, time = '12:00', from = null, corner = false, until = null, since = null }) {
    const s = W / 1080, pop = shotTe < 0.12 ? 0.75 + (shotTe / 0.12) * 0.3 : shotTe < 0.22 ? 1.05 - ((shotTe - 0.12) / 0.1) * 0.05 : 1
    const k = corner ? 0.42 : pop
    // "until": segundo del video en que llega a 00:00; muestra en vivo lo que falta (mm:ss) (Capítulo 4)
    const cd = until != null ? Math.max(0, Math.ceil(until - t)) : since != null ? Math.max(0, Math.floor(t - since)) : null
    const txt = cd != null ? `${String(Math.floor(cd / 60)).padStart(2, '0')}:${String(cd % 60).padStart(2, '0')}` : from && shotTe < 0.5 ? from : time, blink = cd != null || Math.floor(shotTe * 2) % 2 === 0
    ctx.save(); ctx.translate(corner ? W - 140 * s : W / 2, corner ? H * 0.075 : H * 0.2); ctx.scale(k, k)
    if (!corner) { ctx.fillStyle = '#16161c'; ctx.beginPath(); ctx.roundRect(-70 * s, -190 * s, 140 * s, 380 * s, 30 * s); ctx.fill() }   // la correa
    ctx.beginPath(); ctx.roundRect(-230 * s, -115 * s, 460 * s, 230 * s, 40 * s); ctx.fillStyle = '#2a2a32'; ctx.fill(); ctx.lineWidth = 10 * s; ctx.strokeStyle = '#39ff6a'; ctx.stroke()
    ctx.beginPath(); ctx.roundRect(-190 * s, -80 * s, 380 * s, 160 * s, 18 * s); ctx.fillStyle = '#0d2a14'; ctx.fill()
    ctx.fillStyle = '#39ff6a'; ctx.shadowColor = '#39ff6a'; ctx.shadowBlur = 24 * s; ctx.font = `${Math.round(118 * s)}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const [h, m] = txt.split(':'); ctx.fillText(h, -82 * s, 6 * s); ctx.fillText(m, 82 * s, 6 * s); if (blink) ctx.fillText(':', 0, 0)
    ctx.restore()
  },
}
