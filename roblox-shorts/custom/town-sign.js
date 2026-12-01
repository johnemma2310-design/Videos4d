// stick3DD (Capítulo 5): copia de rule-sign.js con otro nombre, para un segundo cartel en el mismo video (el motor arma cada
// pieza una sola vez por nombre: dos "rule sign" con textos distintos salían iguales). Mismas opciones que rule-sign.
// Uso: "has": [{ "thing": "rule sign", "at": [x, z], "facing": "camera", "title": "REGLA #1", "text": "PROHIBIDO|DECIR LA VERDAD" }]
// "|" parte el texto en renglones. Se apoya en el piso con dos postes.
// Capítulo 5: "eye": true dibuja un ojo abierto tachado con una X roja a la izquierda; "float": true quita los postes y
// lo deja flotando (sube y baja); "color": "#2a7af2" cambia el color del texto (rojo por defecto).
const eyeX = (x, cx, cy, R, on) => {
  x.save(); x.shadowBlur = 0; x.lineWidth = 16; x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'
  x.beginPath(); x.moveTo(cx - R, cy); x.quadraticCurveTo(cx, cy - R * 1.05, cx + R, cy); x.quadraticCurveTo(cx, cy + R * 1.05, cx - R, cy); x.closePath(); x.fill()
  x.fillStyle = '#2a7af2'; x.beginPath(); x.arc(cx, cy, R * 0.38, 0, 7); x.fill(); x.fillStyle = '#0b0b10'; x.beginPath(); x.arc(cx, cy, R * 0.17, 0, 7); x.fill()
  x.strokeStyle = on ? '#ff2a2a' : '#7a1010'; x.lineWidth = 26; x.lineCap = 'round'; x.shadowColor = '#ff2020'; x.shadowBlur = on ? 24 : 0
  x.beginPath(); x.moveTo(cx - R * 0.9, cy - R * 0.9); x.lineTo(cx + R * 0.9, cy + R * 0.9); x.moveTo(cx + R * 0.9, cy - R * 0.9); x.lineTo(cx - R * 0.9, cy + R * 0.9); x.stroke(); x.restore()
}
const draw = (cv, title, lines, on, eye = false, color = null) => {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height
  x.shadowBlur = 0; x.fillStyle = '#0b0b0f'; x.fillRect(0, 0, W, H)
  x.fillStyle = '#1a0606'; for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) x.fillRect(i + 2, j + 2, 4, 4)   // la rejilla de LEDs
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff2020'; x.shadowBlur = on ? 28 : 6
  x.fillStyle = on ? '#ffd21f' : '#6b5a10'; x.font = 'bold 118px Arial'; x.fillText(title, W / 2, H * 0.2)
  const cx = eye ? W * 0.64 : W / 2, mw = eye ? W * 0.6 : W * 0.92
  if (eye) eyeX(x, W * 0.17, H * 0.62, 130, on)
  x.fillStyle = on ? (color ?? '#ff2a2a') : '#7a1010'; let fs = 120; x.font = `bold ${fs}px Arial`
  while (lines.some((l) => x.measureText(l).width > mw) && fs > 30) { fs -= 6; x.font = `bold ${fs}px Arial` }
  lines.forEach((l, i) => x.fillText(l, cx, H * 0.6 + (i - (lines.length - 1) / 2) * fs * 1.12))
}
export default {
  kind: 'thing',
  build({ T, size = 1, title = 'REGLA #1', text = 'PROHIBIDO|DECIR LA VERDAD', eye = false, float = false, color = null }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o })
    if (!float) for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.7, 9, 0.7), M('#3a3d45', { metalness: 0.5 })); p.position.set(s * 5.2, 4.5, -0.2); g.add(p) }
    const frame = new T.Mesh(new T.BoxGeometry(13.4, 7.4, 0.8), M('#22252c', { metalness: 0.4 })); frame.position.set(0, 9.2, 0); g.add(frame)
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 560
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace
    const screen = new T.Mesh(new T.PlaneGeometry(12.6, 6.8), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.set(0, 9.2, 0.42); g.add(screen)
    const glow = new T.PointLight('#ff3030', 30, 22, 1.6); glow.position.set(0, 9, 4); g.add(glow)
    g.scale.setScalar(size)
    root.userData.parts = { cv, tex, glow, title, lines: String(text).split('|'), last: null, eye, color, g, float }
    return root
  },
  update(root, { te = 0 }) {
    const P = root.userData.parts; if (!P) return
    const on = Math.floor(te * 2.2) % 4 !== 3   // parpadea: 3 tiempos encendido, 1 bajo
    if (P.last !== on) { draw(P.cv, P.title, P.lines, on, P.eye, P.color); P.tex.needsUpdate = true; P.last = on }
    if (P.float) P.g.position.y = 1.5 + Math.sin(te * 1.8) * 0.4
    P.glow.intensity = on ? 30 : 8
  },
}
