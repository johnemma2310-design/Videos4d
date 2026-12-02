// stick3DD (Capítulo 7): la burbuja de pensamiento que todos tienen sobre la cabeza ("todos pueden ver lo que piensas").
// Uso: "has": [{ "thing": "mind bubble", "owner": "profe", "text": "QUIERO DORMIR" }]
//   "of": "pizza" | "heart" | "cat" | "smile" | "question" -> un dibujo en vez de texto
//   "empty": true -> burbuja vacía con tres puntitos grises (la de Sticky)
//   "lit": true + "at_s": 0.4 -> empieza vacía y en at_s se enciende (brillo amarillo) y aparece el texto
//   "at_s": segundos de la toma en que aparece (con rebote); "size": tamaño
// Cada persona usa siempre su propia copia: "mind bubble", "mind bubble b"... "mind bubble f".
function icon(c, of, r) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'
  if (of === 'heart') { c.fillStyle = '#ff3b6b'; c.beginPath(); c.moveTo(0, r * 0.5); c.bezierCurveTo(-r, -r * 0.1, -r * 0.45, -r * 0.8, 0, -r * 0.3); c.bezierCurveTo(r * 0.45, -r * 0.8, r, -r * 0.1, 0, r * 0.5); c.fill() }
  else if (of === 'pizza') { c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(0, r * 0.6); c.lineTo(-r * 0.55, -r * 0.45); c.lineTo(r * 0.55, -r * 0.45); c.fill(); c.fillStyle = '#d58a2a'; c.fillRect(-r * 0.6, -r * 0.55, r * 1.2, r * 0.16); c.fillStyle = '#c8392f'; for (const [x, y] of [[-0.18, -0.2], [0.18, -0.22], [0, 0.15]]) { c.beginPath(); c.arc(x * r, y * r, r * 0.1, 0, 7); c.fill() } }
  else if (of === 'cat') { c.fillStyle = '#f2a33a'; c.beginPath(); c.arc(0, r * 0.05, r * 0.5, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.45, -r * 0.15); c.lineTo(s * r * 0.4, -r * 0.65); c.lineTo(s * r * 0.1, -r * 0.4); c.fill() } c.fillStyle = '#16161c'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.18, 0, r * 0.07, 0, 7); c.fill() } c.beginPath(); c.arc(0, r * 0.18, r * 0.06, 0, 7); c.fill() }
  else if (of === 'smile') { c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(0, 0, r * 0.55, 0, 7); c.fill(); c.strokeStyle = '#16161c'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(0, r * 0.02, r * 0.3, 0.3, Math.PI - 0.3); c.stroke(); c.fillStyle = '#16161c'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.18, -r * 0.15, r * 0.07, 0, 7); c.fill() } }
  else { c.fillStyle = '#16161c'; c.font = `${Math.round(r * 1.1)}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, r * 0.05) }
  c.restore()
}
function wrap(c, text, maxW) {
  const words = String(text).split(' '); const lines = []; let cur = ''
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
  if (cur) lines.push(cur); return lines
}
export default {
  kind: 'screen',
  draw(ctx, { W, H, shotTe = 9, at, r = 60, text = '', of = null, empty = false, lit = false, at_s = 0, size = 1 }) {
    if (!at) return; const t = shotTe - at_s
    const s = W / 1080, appear = lit ? Math.max(0, shotTe) : t; if (appear < 0) return
    const pop = Math.min(1, appear / 0.2), k = (pop < 1 ? 0.5 + 0.5 * pop + 0.15 * Math.sin(pop * Math.PI) : 1) * size
    const on = lit ? t >= 0 : true, showEmpty = empty || (lit && !on)
    ctx.save()
    ctx.font = `${Math.round(46 * s)}px "Lilita One", sans-serif`
    const lines = !showEmpty && text ? wrap(ctx, text, 300 * s) : []
    const tw = lines.length ? Math.max(...lines.map((l) => ctx.measureText(l).width)) : 0
    const bw = Math.max(150 * s, tw + 70 * s), bh = lines.length ? (lines.length * 52 + 50) * s : 120 * s
    const cx = Math.min(W - bw / 2 - W * 0.04, Math.max(bw / 2 + W * 0.04, at[0])), cy = Math.max(H * 0.1 + bh / 2, at[1] - Math.max(r * 1.4, 60 * s) - bh / 2 - 26 * s)
    // los puntitos que suben desde la cabeza
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#16161c'; ctx.lineWidth = 6 * s
    for (const [f, pr] of [[0.35, 9], [0.7, 14]]) { const y = at[1] - r * 0.9 + (cy + bh / 2 - at[1] + r * 0.9) * f; ctx.beginPath(); ctx.arc(at[0] + (cx - at[0]) * f, y, pr * s * k, 0, 7); ctx.fill(); ctx.stroke() }
    ctx.translate(cx, cy); ctx.scale(k, k)
    if (lit && on) { const g = Math.min(1, t / 0.3); ctx.shadowColor = '#ffd21f'; ctx.shadowBlur = 50 * s * g }
    // la nube: bultos alrededor de un rectángulo redondeado
    const n = Math.max(5, Math.round(bw / (55 * s)))
    ctx.beginPath()
    for (let i = 0; i < n; i++) { const x = -bw / 2 + (i + 0.5) * (bw / n); ctx.moveTo(x + bh * 0.28, -bh / 2); ctx.arc(x, -bh / 2 + 6 * s, bh * 0.28, 0, 7); ctx.moveTo(x + bh * 0.28, bh / 2); ctx.arc(x, bh / 2 - 6 * s, bh * 0.28, 0, 7) }
    ctx.moveTo(-bw / 2 + bh * 0.42, 0); ctx.arc(-bw / 2, 0, bh * 0.42, 0, 7); ctx.moveTo(bw / 2 + bh * 0.42, 0); ctx.arc(bw / 2, 0, bh * 0.42, 0, 7)
    ctx.stroke(); ctx.shadowBlur = 0
    ctx.fillStyle = lit && on ? '#fffbe6' : '#ffffff'
    ctx.beginPath()
    for (let i = 0; i < n; i++) { const x = -bw / 2 + (i + 0.5) * (bw / n); ctx.moveTo(x + bh * 0.28, -bh / 2); ctx.arc(x, -bh / 2 + 6 * s, bh * 0.28, 0, 7); ctx.moveTo(x + bh * 0.28, bh / 2); ctx.arc(x, bh / 2 - 6 * s, bh * 0.28, 0, 7) }
    ctx.moveTo(-bw / 2 + bh * 0.42, 0); ctx.arc(-bw / 2, 0, bh * 0.42, 0, 7); ctx.moveTo(bw / 2 + bh * 0.42, 0); ctx.arc(bw / 2, 0, bh * 0.42, 0, 7)
    ctx.fill(); ctx.fillRect(-bw / 2, -bh / 2, bw, bh)
    if (showEmpty) { ctx.fillStyle = '#9a9aa2'; for (let i = -1; i <= 1; i++) { const b = Math.sin(shotTe * 3 + i) > 0.6 ? -4 * s : 0; ctx.beginPath(); ctx.arc(i * 30 * s, b, 9 * s, 0, 7); ctx.fill() } }
    else if (lines.length) { ctx.fillStyle = '#16161c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * 52 * s + 3 * s)) }
    else if (of) icon(ctx, of, 60 * s)
    ctx.restore()
  },
}
