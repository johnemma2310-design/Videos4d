// stick3DD (Capítulo 12): utilería de nombres. Reutilizable.
// gafete(texto) = etiqueta "HOLA, ME LLAMO" para el pecho (apodos) · rotulo(texto, w, h, fondo, tinta) = letrero con borra(0..1)
// cuaderno(nombre) y mochila(nombre) con el nombre que se borra · vidrio(w, h) = una aguja escribe letras rayadas en un vidrio
// farolillo() = linterna de sereno con luz · silbato() · bigote(color)
import { T } from '../lib/blocky/index.js'
import { M, caja, cl } from './nucleo.js'

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return [c.getContext('2d'), t] }
/** Letrero plano con texto que se puede borrar (borra 0 = se lee, 1 = ya no está). */
export function rotulo(texto, w = 2, h = 1, { fondo = '#f3eee2', tinta = '#1a1620', fuente = 'italic 700 150px "Comic Sans MS", cursive', banda = null, lado = 0 } = {}) {
  const [g, tx] = lienzo(512, Math.round(512 * h / w)), H = g.canvas.height, o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, roughness: 0.9, side: lado ? T.DoubleSide : T.FrontSide })); o.castShadow = true
  let k = -1; o.borra = (b = 0) => { b = Math.round(cl(b) * 20) / 20; if (b === k) return; k = b
    g.fillStyle = fondo; g.fillRect(0, 0, 512, H); if (banda) { g.fillStyle = banda; g.fillRect(0, 0, 512, H * 0.34); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.13}px Arial`; g.fillText('HOLA, ME LLAMO', 256, H * 0.17) }
    g.globalAlpha = 1 - b; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = fuente; let f = 1; const an = g.measureText(texto).width; if (an > 460) f = 460 / an
    g.save(); g.translate(256, banda ? H * 0.66 : H / 2); g.scale(f, f); g.fillText(texto, 0, 0); g.restore(); g.globalAlpha = 1; tx.needsUpdate = true }
  o.borra(0); return o
}
/** Etiqueta de apodo para el pecho del muñeco (se pega en parts.torso.parent). */
export const gafete = (texto) => { const o = rotulo(texto, 0.95, 0.72, { banda: '#c4262c', fuente: `italic 700 130px "Comic Sans MS", cursive` }); o.position.set(0.32, 0.45, 0.56); return o }

/** Cuaderno abierto sobre una superficie, con el nombre en la portada (borra 0..1). Mide unos 2.6 x 1.8. */
export function cuaderno(nombre = 'LUNA') {
  const g = new T.Group(); caja(g, 2.6, 0.12, 1.9, M('#2f6fb0', { rug: 0.7 })); caja(g, 2.45, 0.1, 1.78, M('#f8f6ee', { rug: 0.9 }), 0, 0.1, 0)
  for (let i = 0; i < 9; i++) caja(g, 0.06, 0.05, 0.12, M('#9aa0a8', { metal: 0.6 }), -1.2, 0.18, -0.8 + i * 0.2)
  const r = rotulo(nombre, 1.7, 0.6, { fondo: '#ffffff', tinta: '#1d3f7a', fuente: '700 180px "Comic Sans MS", cursive' }); r.rotation.x = -Math.PI / 2; r.position.set(0.1, 0.215, -0.35); g.add(r)
  for (let i = 0; i < 5; i++) caja(g, 1.9, 0.005, 0.03, M('#9cc0e8'), 0.1, 0.21, 0.1 + i * 0.16)
  g.borra = (k) => r.borra(k); return g
}
/** Mochila amarilla con la etiqueta del nombre colgando al frente (borra 0..1). Frente a +z, unos 2.2 de alto. */
export function mochila(nombre = 'LUNA') {
  const g = new T.Group(), tela = M('#f2b630', { tex: 'fabric', liso: 1, rug: 1 }), osc = M('#c98a1c', { tex: 'fabric', liso: 1, rug: 1 })
  caja(g, 1.9, 2.3, 1.0, tela); caja(g, 1.5, 1.0, 0.35, osc, 0, 0.25, 0.62); caja(g, 1.95, 0.5, 1.05, osc, 0, 1.95, 0)
  for (const x of [-0.55, 0.55]) caja(g, 0.25, 2, 0.15, M('#3a3f4a', { rug: 0.8 }), x, 0.2, -0.58)
  const r = rotulo(nombre, 1.1, 0.5, { fondo: '#ffffff', tinta: '#7a1f24', fuente: '700 170px "Comic Sans MS", cursive' }); r.position.set(0, 1.55, 0.53); g.add(r); caja(g, 0.05, 0.3, 0.05, M('#c4262c'), 0, 1.75, 0.52)
  g.borra = (k) => r.borra(k); return g
}
/** Vidrio donde una aguja raya letras. escribe(texto, k): k = letras escritas (puede ser fracción). punto(texto, k) = dónde está la aguja (local). */
export function vidrio(w = 4.6, h = 5.2) {
  const [g, tx] = lienzo(512, Math.round(512 * h / w)), H = g.canvas.height, o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false })); o.renderOrder = 3
  // trazos de cada letra en una caja de 100 x 140 (y hacia abajo)
  const L = { L: [[[20, 10], [20, 130], [85, 130]]], U: [[[15, 10], [15, 100], [50, 132], [85, 100], [85, 10]]], N: [[[15, 130], [15, 10], [85, 130], [85, 10]]], A: [[[10, 130], [50, 10], [90, 130]], [[28, 80], [72, 80]]] }
  const paso = 118, sx = 512 / w, ruta = (txt) => { const P = []; [...txt].forEach((c, i) => (L[c] ?? []).forEach((tr) => P.push({ i, tr: tr.map(([x, y]) => [256 - (txt.length * paso) / 2 + i * paso + x + 9, H / 2 - 70 + y]) }))); return P }
  let k0 = ''
  const escribe = (txt, k) => {
    const key = txt + Math.round(k * 40); if (key === k0) return; k0 = key; g.clearRect(0, 0, 512, H)
    g.fillStyle = 'rgba(190,215,235,0.06)'; g.fillRect(0, 0, 512, H); g.lineCap = g.lineJoin = 'round'
    for (const s of ruta(txt)) {
      const f = cl(k - s.i); if (f <= 0) continue; const tot = s.tr.slice(1).reduce((a, p, j) => a + Math.hypot(p[0] - s.tr[j][0], p[1] - s.tr[j][1]), 0); let quedan = tot * f
      g.beginPath(); g.moveTo(...s.tr[0]); for (let j = 1; j < s.tr.length && quedan > 0; j++) { const [a, b] = s.tr[j - 1], [c, d] = s.tr[j], l = Math.hypot(c - a, d - b), q = Math.min(1, quedan / l); g.lineTo(a + (c - a) * q, b + (d - b) * q); quedan -= l }
      for (const [lw, col] of [[16, 'rgba(255,60,50,0.25)'], [7, 'rgba(255,235,230,0.95)'], [2.5, '#ffffff']]) { g.lineWidth = lw; g.strokeStyle = col; g.stroke() }
    }
    tx.needsUpdate = true
  }
  const punto = (txt, k) => { const P = ruta(txt).filter((s) => s.i === Math.min(txt.length - 1, Math.floor(k))); const s = P[P.length - 1]; if (!s) return new T.Vector3(); const f = cl(k - s.i); let q = s.tr[0]; const tot = s.tr.slice(1).reduce((a, p, j) => a + Math.hypot(p[0] - s.tr[j][0], p[1] - s.tr[j][1]), 0); let quedan = tot * f; for (let j = 1; j < s.tr.length && quedan > 0; j++) { const [a, b] = s.tr[j - 1], [c, d] = s.tr[j], l = Math.hypot(c - a, d - b), m = Math.min(1, quedan / l); q = [a + (c - a) * m, b + (d - b) * m]; quedan -= l } return new T.Vector3((q[0] - 256) / sx, -(q[1] - H / 2) / sx, 0.05) }
  o.escribe = escribe; o.punto = punto; escribe('', 0); return o
}
/** Linterna de sereno (se cuelga de la mano con lleva()). luz(k) */
export function farolillo() {
  const g = new T.Group(), h = M('#1c1f26', { metal: 0.5, rug: 0.4 }), vid = new T.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffc060', emissiveIntensity: 1.6 })
  caja(g, 0.9, 0.12, 0.9, h, 0, -1.3, 0); caja(g, 0.7, 1.0, 0.7, vid, 0, -1.2, 0); for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) caja(g, 0.08, 1.05, 0.08, h, x, -1.22, z)
  const t = new T.Mesh(new T.ConeGeometry(0.6, 0.45, 4), h); t.position.y = -0.02; t.rotation.y = Math.PI / 4; g.add(t); const a = new T.Mesh(new T.TorusGeometry(0.22, 0.04, 6, 14), h); a.position.y = 0.3; g.add(a)
  const l = new T.PointLight('#ffc070', 9, 16, 1.6); l.position.y = -0.7; g.add(l); g.luz = (k) => { l.intensity = 9 * k; vid.emissiveIntensity = 1.6 * k }; return g
}
export const silbato = () => { const g = new T.Group(), m = M('#d8b04a', { metal: 0.7, rug: 0.3 }); caja(g, 0.25, 0.22, 0.55, m); const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.3, 16), m); c.rotation.z = Math.PI / 2; c.position.set(0, 0.11, -0.25); g.add(c); return g }
/** Bigote de panadero (se pega en parts.head.parent, delante de la cara). */
export const bigote = (color = '#3a2418') => { const g = new T.Group(), m = M(color, { rug: 1 }); for (const s of [-1, 1]) { const o = new T.Mesh(new T.CapsuleGeometry(0.11, 0.38, 4, 10), m); o.rotation.z = s * 1.25; o.position.set(s * 0.22, 0, 0); g.add(o) } return g }
