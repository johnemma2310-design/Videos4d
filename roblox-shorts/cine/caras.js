// stick3DD: caras de cine (ojos blancos redondos con pupila, dientes) para los muñecos de bloques. Se dibujan por código.
// cara(personaje, 'terror', { piel: '#f4f4f4', habla: 0..1, mira: [x, y] })
// Nombres: cansado (ojos a media asta), normal, calma, terror, miedo, falsa (sonrisa forzada), triste, llanto, enojo, grito, feliz, asombro, dormido, sospecha, decidido
import { T } from '../lib/blocky/index.js'
const CARAS = {  //        ojo alto, pupila, cejas (giro, altura), boca, extra
  normal: { o: 1, p: 0.5, c: [0, 0], b: 'linea' }, calma: { o: 0.9, p: 0.55, c: [0, 0], b: 'sonrisa' }, terror: { o: 1.35, p: 0.2, c: [-18, 8], b: 'dientes' }, miedo: { o: 1.15, p: 0.3, c: [-16, 4], b: 'ondas' },
  falsa: { o: 1.2, p: 0.24, c: [-16, 5], b: 'sonrisota', sudor: 1 }, triste: { o: 0.95, p: 0.5, c: [-20, 2], b: 'triste' }, llanto: { o: 1, p: 0.45, c: [-24, 3], b: 'ondas', lagrimas: 1 }, enojo: { o: 0.8, p: 0.4, c: [22, -5], b: 'dientes' },
  grito: { o: 1.4, p: 0.18, c: [-14, 10], b: 'grito' }, feliz: { o: 1, p: 0.6, c: [0, 5], b: 'abierta' }, asombro: { o: 1.25, p: 0.34, c: [0, 9], b: 'o' }, cansado: { o: 0.42, p: 0.62, c: [-10, -6], b: 'linea' }, dormido: { o: 0, p: 0, c: [0, 0], b: 'linea' }, sospecha: { o: 0.5, p: 0.5, c: [8, -5], b: 'lado' }, decidido: { o: 0.85, p: 0.42, c: [15, -3], b: 'linea' },
}
export const NOMBRES_CARAS = Object.keys(CARAS)
const TX = new Map(), PX = { R: 0.62, H: 1.2 }   // medidas de la cabeza en classic.js
/** El color de piel del muñeco, leído de su propia cara. */
function pielDe(c) { if (c.piel) return c.piel; try { const i = c.parts.head.material.map.image, d = i.getContext('2d').getImageData(8, Math.floor(i.height / 2), 1, 1).data; c.piel = `rgb(${d[0]},${d[1]},${d[2]})` } catch { c.piel = '#f5d0a9' } return c.piel }
function boca(g, b, hab) {
  g.lineWidth = 7; g.strokeStyle = '#17100e'; g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#2a0d10'
  if (hab > 0.05) { g.beginPath(); g.ellipse(0, 0, 30 + hab * 8, 6 + hab * 30, 0, 0, 7); g.fill(); g.stroke(); return }
  const reja = (w, h, curva) => {
    const q = new Path2D(); q.moveTo(-w, -h + curva * -14); q.quadraticCurveTo(0, -h + curva * 14, w, -h + curva * -14); q.quadraticCurveTo(w + 8, h * 0.4, w * 0.8, h * 0.6 + curva * 2); q.quadraticCurveTo(0, h + curva * 24, -w * 0.8, h * 0.6 + curva * 2); q.quadraticCurveTo(-w - 8, h * 0.4, -w, -h + curva * -14); q.closePath()
    g.fillStyle = '#fbfaf4'; g.fill(q); g.save(); g.clip(q); g.lineWidth = 4; for (let x = -w + 8; x < w; x += 17) { g.beginPath(); g.moveTo(x, -70); g.lineTo(x, 70); g.stroke() }
    g.beginPath(); g.moveTo(-w, curva * -8); g.quadraticCurveTo(0, curva * 18, w, curva * -8); g.stroke(); g.restore(); g.lineWidth = 7; g.stroke(q)
  }
  g.beginPath()
  if (b === 'linea') { g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke() } else if (b === 'lado') { g.moveTo(-26, 6); g.lineTo(28, -6); g.stroke() }
  else if (b === 'sonrisa') { g.moveTo(-38, -6); g.quadraticCurveTo(0, 26, 38, -6); g.stroke() } else if (b === 'triste') { g.moveTo(-32, 12); g.quadraticCurveTo(0, -20, 32, 12); g.stroke() }
  else if (b === 'ondas') { g.moveTo(-40, 4); for (let i = 0; i < 4; i++) g.quadraticCurveTo(-30 + i * 20, i % 2 ? 18 : -12, -20 + i * 20, 4); g.stroke() }
  else if (b === 'dientes') reja(46, 20, -0.5); else if (b === 'sonrisota') reja(62, 17, 1)
  else if (b === 'o') { g.ellipse(0, 4, 18, 24, 0, 0, 7); g.fill(); g.stroke() } else if (b === 'grito') { g.ellipse(0, 12, 40, 48, 0, 0, 7); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#fbfaf4'; g.fillRect(-30, -42, 60, 18); g.restore() }
  else if (b === 'abierta') { g.moveTo(-42, -12); g.lineTo(42, -12); g.quadraticCurveTo(34, 38, 0, 38); g.quadraticCurveTo(-34, 38, -42, -12); g.closePath(); g.fill(); g.stroke() }
}
export function cara(c, nombre, { piel = pielDe(c), habla = 0, mira = [0, 0] } = {}) {
  const F = CARAS[nombre]; if (!F) throw new Error(`cara: no existe "${nombre}" (${NOMBRES_CARAS})`)
  const h = Math.round(habla * 4) / 4, mx = Math.round(mira[0] * 3) / 3, my = Math.round(mira[1] * 3) / 3, k = [nombre, piel, h, mx, my].join()
  if (!TX.has(k)) {
    const m = c.parts.head.material.map.image, W = m.width, H = m.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = piel; g.fillRect(0, 0, W, H)
    g.translate(W / 2, H / 2); g.scale(W / (2 * Math.PI * PX.R) / 256, H / PX.H / 256)   // 256 = 1 stud
    for (const s of [-1, 1]) {
      const x = s * 66, y = -42
      if (F.o > 0.1) { g.fillStyle = '#ffffff'; g.strokeStyle = '#17100e'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 32 * Math.min(1.1, F.o + 0.1), 32 * F.o, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#120c0a'; const r = 32 * F.p; g.beginPath(); g.arc(x + mx * (26 - r), y + my * (26 - r) * F.o, r, 0, 7); g.fill() }
      else { g.strokeStyle = '#17100e'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x, y + 16, x + 26, y); g.stroke() }
      if (F.o > 0.1 && (F.c[0] || F.c[1])) { g.save(); g.translate(x, y - 32 * F.o - 14 - F.c[1]); g.rotate(-s * F.c[0] * Math.PI / 180); g.fillStyle = '#17100e'; g.fillRect(-29, -5, 58, 10); g.restore() }
      if (F.lagrimas) { g.fillStyle = '#7fd0ff'; g.beginPath(); g.roundRect(x - 9, y + 28, 18, 82, 9); g.fill() }
    }
    if (F.sudor) { g.fillStyle = '#8fd8ff'; g.beginPath(); g.moveTo(118, -148); g.quadraticCurveTo(138, -108, 118, -104); g.quadraticCurveTo(98, -108, 118, -148); g.fill() }
    g.translate(0, 56); boca(g, F.b, h)
    const t = new T.CanvasTexture(cv), o = c.parts.head.material.map; t.colorSpace = o.colorSpace; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.flipY = o.flipY; t.anisotropy = 8; TX.set(k, t)
  }
  const mt = c.parts.head.material; if (mt.map !== TX.get(k)) { mt.map = TX.get(k); mt.needsUpdate = true }
}
