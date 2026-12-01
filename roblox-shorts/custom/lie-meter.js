// stick3DD (Capítulo 4): lo que marca el collar detector, sobre la cabeza de alguien.
// Uso: "has": [{ "thing": "lie meter", "state": "lie" }]  (sobre la primera persona de la toma)
// (Capítulo 5: "ok" ✔ SIN PARPADEAR, "blink" ✖ PARPADEÓ, "what" ⚠ ERROR: ¿QUÉ ES ESO?, que parpadea como "error")
// state: "scan" (ESCANEANDO...), "lie" (✔ MENTIRA, verde), "truth" (✖ VERDAD, rojo), "error" (⚠ ERROR, rojo que parpadea).
// "from": "scan" + "at_s": 1.0 = escanea y luego da el resultado. "pos": [0.5, 0.3] = lugar fijo en pantalla (fracciones).
const LOOK = { scan: ['ESCANEANDO...', '#2a7af2'], lie: ['✔ MENTIRA', '#1fb64a'], truth: ['✖ VERDAD', '#e0202a'], error: ['⚠ ERROR: PARADOJA', '#e0202a'],
  ok: ['✔ SIN PARPADEAR', '#1fb64a'], blink: ['✖ PARPADEÓ', '#e0202a'], what: ['⚠ ERROR: ¿QUÉ ES ESO?', '#e0202a'] }   // Capítulo 5
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, pos = null, state = 'lie', from = null, at_s = 1.0 }) {
    const p = pos ? [pos[0] * W, pos[1] * H] : at; if (!p) return
    const s = W / 1080, st = from && shotTe < at_s ? from : state, t0 = from && st === state ? shotTe - at_s : shotTe
    const k = t0 < 0.12 ? 0.6 + (t0 / 0.12) * 0.5 : t0 < 0.22 ? 1.1 - ((t0 - 0.12) / 0.1) * 0.1 : 1
    if ((st === 'error' || st === 'what') && Math.floor(shotTe * 6) % 2) return
    const [txt, col] = LOOK[st] ?? LOOK.lie
    ctx.font = `${Math.round(54 * s)}px "Lilita One", sans-serif`
    const label = st === 'scan' ? 'ESCANEANDO' + '.'.repeat(1 + (Math.floor(shotTe * 4) % 3)) : txt
    const w = Math.max(ctx.measureText('ESCANEANDO...').width, ctx.measureText(label).width) + 60 * s, h = 82 * s
    const x = Math.min(W - w / 2 - W * 0.05, Math.max(w / 2 + W * 0.05, p[0]))   // nunca se sale de la pantalla
    ctx.save(); ctx.translate(x, pos ? p[1] : Math.max(H * 0.2, p[1] - 170 * s)); ctx.scale(k, k)
    ctx.shadowColor = col; ctx.shadowBlur = 30 * s
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.shadowBlur = 0
    ctx.lineWidth = 7 * s; ctx.strokeStyle = '#ffffff'; ctx.stroke()
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3 * s)
    ctx.restore()
  },
}
