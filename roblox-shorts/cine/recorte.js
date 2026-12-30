// Personajes recortados (2D) dentro de escenas 3D: el mismo dibujo del motor ilustrado de animacion-stick
// (ilustrado/personajes.py), pasado a Canvas 2D. Cada personaje es un plano con su propio lienzo que mira siempre a la
// cámara (como un recorte de papel parado en el set). Se redibuja en cada cuadro: cara, boca, pose y parpadeo.
// Uso: const st = recorte(THREE, STICKY); scene.add(st.obj); en update: st.pon(x, z, { mira, cara, pose }).dibuja(t, camera)
const R = Math.PI / 180
export const TINTA = '#241a17'
const GROSOR = 7

const hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] }
const css = ([r, g, b], a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`
export const oscuro = (c, k = 0.22) => { const [r, g, b] = hex(c); return css([r * (1 - k) * 0.96, g * (1 - k) * 0.97, Math.min(255, b * (1 - k) + 8)]) }
const aHex = (s) => s   // colores ya en css

// formas: { p(ctx), bb: [x0, y0, x1, y1] }
export const elipse = (cx, cy, rx, ry, rot = 0) => ({ p: (c) => c.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2), bb: [cx - rx, cy - ry, cx + rx, cy + ry] })
export const cajaR = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return { p: (c) => c.roundRect(x, y, w, h, r), bb: [x, y, x + w, y + h] } }
export const poli = (pts) => ({ p: (c) => { c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.closePath() }, bb: bbox(pts) })
export const suave = (pts) => ({
  p: (c) => {
    const n = pts.length; c.moveTo(...pts[0])
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
      c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    }
    c.closePath()
  }, bb: bbox(pts),
})
function bbox(pts) { const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }

let LADO = 1
/** Rellena la forma con su color, una sombra recortada al lado contrario de la luz, un brillo y el contorno. */
export function forma(c, f, color, { sombra = [0.28, 0], brillo = true, linea = 1, k = 0.22 } = {}) {
  const [x0, y0, x1, y1] = f.bb, w = x1 - x0, h = y1 - y0
  c.save(); c.beginPath(); f.p(c); c.fillStyle = color; c.fill(); c.clip()
  if (sombra) {
    c.beginPath(); c.rect(x0 - w, y0 - h, w * 3, h * 3); c.save(); c.translate(-w * sombra[0] * LADO, -h * sombra[1]); f.p(c); c.restore()
    c.fillStyle = oscuro(color, k); c.fill('evenodd')
  }
  if (brillo && w > 30) { c.beginPath(); c.ellipse(x0 + w * (LADO > 0 ? 0.3 : 0.7), y0 + h * 0.22, w * 0.16, h * 0.09, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill() }
  c.restore()
  if (linea) { c.beginPath(); f.p(c); c.strokeStyle = TINTA; c.lineWidth = GROSOR * linea; c.lineJoin = 'round'; c.stroke() }
}
export function trazo(c, pts, ancho, color = TINTA) {
  c.beginPath(); c.moveTo(...pts[0])
  if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1])
  else for (const q of pts.slice(1)) c.lineTo(...q)
  c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke()
}
const circulo = (c, x, y, r, color) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill() }

export const CARAS = {
  normal: { ojo: 1, pup: 1, ceja: [0, 0], boca: 'linea' }, calma: { ojo: 0.85, pup: 1, ceja: [-4, 0], boca: 'sonrisa' },
  feliz: { ojo: 1, pup: 1.05, ceja: [-6, 6], boca: 'abierta' }, asombro: { ojo: 1.25, pup: 0.8, ceja: [0, 14], boca: 'o' },
  grito: { ojo: 1.3, pup: 0.65, ceja: [-10, 16], boca: 'grito' }, miedo: { ojo: 1.2, pup: 0.7, ceja: [-18, 8], boca: 'ondas' },
  triste: { ojo: 0.9, pup: 1, ceja: [-20, 4], boca: 'triste' }, llanto: { ojo: 0.8, pup: 1, ceja: [-24, 4], boca: 'ondas', lagrimas: 1 },
  enojo: { ojo: 0.85, pup: 0.9, ceja: [22, -4], boca: 'dientes' }, sospecha: { ojo: 0.55, pup: 1, ceja: [12, -2], boca: 'lado' },
  decidido: { ojo: 0.9, pup: 1, ceja: [14, 0], boca: 'sonrisa' }, cansado: { ojo: 0.42, pup: 1, ceja: [-8, -6], boca: 'linea', ojeras: 1 },
  dormido: { ojo: 0, pup: 1, ceja: [-4, -4], boca: 'linea' }, presumido: { ojo: 0.5, pup: 1, ceja: [-6, 4], boca: 'sonrisa' },
  loco: { ojo: 1.25, pup: 0.42, ceja: [-12, 16], boca: 'abierta', ojeras: 1 },
}

export const STICKY = { nombre: 'sticky', piel: '#f7f5f0', cuerpo: '#1f2b5c', rayas: '#33468a', pantalon: '#2a2a36', zapato: '#141216', gafas: true, bufanda: '#1e6bff', mano: '#f7f5f0' }
export const LUPE = { nombre: 'lupe', piel: '#c98d5e', cuerpo: '#2f8a66', bata: true, pantalon: '#2a3a5a', pelo: 'cola', pelo_color: '#2a1810', ancho: 0.92 }
export const CHICO = { nombre: 'chico', piel: '#f0c8a8', cuerpo: '#c8a040', pantalon: '#3a4a72', zapato: '#f2f2f2', pelo: 'puntas', pelo_color: '#5a3a20' }
export function extra(i, mas = {}) {
  let s = i * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, el = (a) => a[Math.floor(r() * a.length)]
  return { nombre: `x${i}`, piel: el(['#f0c8a8', '#c98d5e', '#8a5a3a', '#e8b890', '#a86a44']), cuerpo: el(['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a', '#b05ad0', '#e87aa0', '#5a6a7a']),
    pantalon: el(['#2a3a5a', '#3a3a3a', '#5a4a3a']), pelo: el(['corto', 'puntas', 'cola']), pelo_color: el(['#2a1a12', '#5a3a20', '#a87a3a', '#1a1a1a']), alto: 0.92 + r() * 0.14, ancho: 0.9 + r() * 0.2, ...mas }
}

/** Dibuja al personaje d en el contexto c (origen = entre los pies). s: estado {mira, cara, P (pose), habla, parpadeo, pupila, giro} */
export function dibujaPersonaje(c, d, s, t = 0) {
  if (d.camaleon) d.piel = d.mano = { miedo: `hsl(${(t * 220) % 360},75%,58%)`, grito: `hsl(${(t * 300) % 360},80%,55%)`, calma: '#5a8ad8', feliz: '#ff9ab8', triste: '#e8eef4', normal: '#e8eef4', sospecha: '#e8eef4', presumido: '#e8eef4', asombro: '#f2c230' }[s.cara] ?? '#e8eef4'
  const P = s.P, A = d.alto ?? 1, W = d.ancho ?? 1, sen = P.sentado
  LADO = s.mira
  c.save(); c.scale(s.mira, 1)
  const cadY = sen ? -150 * A + 70 : -150 * A, homY = cadY - 160 * A
  c.translate(0, -(P.alza || 0))
  for (const [lado, n] of [[-1, 'piernaI'], [1, 'piernaD']]) { let [a, r] = P[n]; if (sen) { a = 90; r = 90 } pierna(c, d, lado * 38 * W, cadY, a, r, A) }
  c.save(); c.translate(0, cadY); c.rotate((P.torso || 0) * R); c.translate(0, -cadY)
  brazo(c, d, -1, homY, P.brazoI, A, W, true)
  torso(c, d, cadY, homY, A, W)
  if (d.bufanda) bufanda(c, d, homY, W, t)
  const mD = brazo(c, d, 1, homY, P.brazoD, A, W, false)
  if (P.taza && !s.espalda) tazaMano(c, mD[0], mD[1], t)
  if (P.objeto && !s.espalda) objetoMano(c, mD[0], mD[1], P.objeto, t)
  c.save(); c.translate(0, homY - 8); c.rotate((P.cabeza || 0) * R); cabeza(c, d, s, t); c.restore()
  c.restore(); c.restore(); LADO = 1
}
function pierna(c, d, x, y, a, rod, A) {
  const L1 = 78 * A, L2 = 74 * A, ax = x + Math.sin(a * R) * L1, ay = y + Math.cos(a * R) * L1, b = a - rod
  const bx = ax + Math.sin(b * R) * L2, by = ay + Math.cos(b * R) * L2, pts = [[x, y], [ax, ay], [bx, by]]
  if (d.short) {   // pantaloneta: el muslo lleva la tela; la canilla y el pie, piel (descalzo)
    const mx = x + (ax - x) * 0.62, my = y + (ay - y) * 0.62
    lineas(c, [[ax, ay], [bx, by]], 40 + GROSOR * 2, TINTA); lineas(c, [[ax, ay], [bx, by]], 40, d.piel); lineas(c, [[ax + 9, ay], [bx + 7, by]], 12, oscuro(d.piel, 0.14))
    lineas(c, [[x, y], [mx, my]], 52 + GROSOR * 2, TINTA); lineas(c, [[x, y], [mx, my]], 52, d.pantalon); lineas(c, [[x + 11, y], [mx + 11, my]], 15, oscuro(d.pantalon, 0.18))
    if (d.guarda) lineas(c, [[mx - (ax - x) * 0.08, my - 6], [mx, my]], 52, d.guarda)
    lineas(c, [[mx, my], [ax, ay]], 40 + GROSOR * 2, TINTA); lineas(c, [[mx, my], [ax, ay]], 40, d.piel)
    forma(c, cajaR(bx - 22, by - 12, 54, 24, 12), d.piel, { sombra: [0, -0.3], linea: 0.9 }); return
  }
  lineas(c, pts, 46 + GROSOR * 2, TINTA); lineas(c, pts, 46, d.pantalon); lineas(c, [[x + 10, y], [ax + 10, ay], [bx + 8, by]], 14, oscuro(d.pantalon, 0.18))
  forma(c, cajaR(bx - 26, by - 16, 62, 30, 14), d.zapato ?? '#1c1614', { sombra: [0, -0.3], linea: 0.9 })
}
function lineas(c, pts, w, col) { c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke() }
function brazo(c, d, lado, homY, [a, cd], A, W, atras) {
  const x0 = lado * 78 * W, y0 = homY + 22, L1 = 72 * A, L2 = 66 * A
  const ex = x0 + lado * Math.sin(a * R) * L1, ey = y0 + Math.cos(a * R) * L1, b = a + cd, hx = ex + lado * Math.sin(b * R) * L2, hy = ey + Math.cos(b * R) * L2
  const manga = d.bata ? '#f3f4f2' : d.cuerpo, col = atras ? oscuro(manga, 0.12) : manga
  lineas(c, [[x0, y0], [ex, ey], [hx, hy]], 40 + GROSOR * 2, TINTA); lineas(c, [[x0, y0], [ex, ey], [hx, hy]], 40, col)
  const mano = d.mano ?? d.piel; forma(c, elipse(hx, hy + 4, 21, 21), atras ? oscuro(mano, 0.1) : mano, { sombra: [0.3, 0.1], brillo: false, linea: 0.9 })
  return [hx, hy]
}
function tazaMano(c, x, y, t) {
  forma(c, elipse(x + 30, y - 8, 16, 20), '#fbf3e4', { sombra: null, brillo: false, linea: 0.8 }); forma(c, cajaR(x - 26, y - 44, 52, 64, 12), '#fbf3e4', { sombra: [0.3, 0] })
  forma(c, elipse(x, y - 42, 22, 7), '#6a3a1c', { sombra: null, brillo: false, linea: 0.6 })
  c.save(); c.globalAlpha = 0.55; for (const k of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - 54 - i * 6; c.lineTo(x + k * 9 + Math.sin(i * 0.8 + t * 4 + k) * 6, yy) } c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke() } c.restore()
}
// objetos en la mano (v.mano = {clave: 'pan'}): mismo trazo que el personaje, sin texto (el dibujo se espeja con mira)
function objetoMano(c, x, y, tipo, t) {
  const F = (p, col, o) => forma(c, p, col, o ?? { sombra: [0.3, 0] })
  switch (tipo) {
    case 'pan': F(elipse(x, y - 18, 40, 26), '#e0a456'); c.save(); c.strokeStyle = '#a8662a'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-16, 0, 16]) { c.beginPath(); c.moveTo(x + k - 6, y - 32); c.lineTo(x + k + 6, y - 6); c.stroke() } c.restore(); break
    case 'plato': F(elipse(x, y - 6, 64, 18), '#f4f4f0'); F(elipse(x, y - 10, 40, 10), '#7ab84a', { sombra: null, brillo: false, linea: 0.6 })
      for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.7; F(elipse(x - 24 + i * 16, y - 16 + Math.sin(a) * 5, 8, 6), '#4a8a2a', { sombra: null, brillo: false, linea: 0.5 }) } break
    case 'tornillo': c.save(); c.translate(x, y - 20); c.rotate(-0.5); F(cajaR(-10, -10, 20, 60, 6), '#b8bcc4'); F(cajaR(-22, -24, 44, 18, 6), '#9aa0aa'); c.strokeStyle = '#6a7078'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-10, i * 10); c.lineTo(10, i * 10 + 6); c.stroke() } c.restore(); break
    case 'pastel': F(cajaR(x - 36, y - 46, 72, 46, 8), '#8a8a92'); F(cajaR(x - 36, y - 54, 72, 14, 7), '#b0b0b8'); F(elipse(x + 6, y - 60, 10, 8), '#d04848'); break
    case 'celular': F(cajaR(x - 22, y - 70, 44, 80, 10), '#1c1c24'); F(cajaR(x - 16, y - 62, 32, 60, 5), '#5ab0ff', { sombra: null, brillo: true, linea: 0.4 }); break
    case 'vaso': c.save(); c.strokeStyle = '#ff5a7a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 6, y - 60); c.lineTo(x + 6, y - 92); c.lineTo(x + 46, y - 96); c.stroke(); c.restore()
      F(cajaR(x - 24, y - 64, 48, 62, 8), '#bfe6ff'); F(cajaR(x - 20, y - 40, 40, 36, 6), '#ff9a2a', { sombra: null, brillo: false, linea: 0.5 }); break
    case 'sopa': F(elipse(x, y - 10, 58, 24), '#f4f4f0'); F(elipse(x, y - 18, 46, 12), '#e8a040', { sombra: null, brillo: false, linea: 0.6 })
      c.save(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-18, 0, 18]) { c.beginPath(); for (let j = 0; j <= 8; j++) { const yy = y - 30 - j * 7, xx = x + k + Math.sin(j * 0.9 + t * 3 + k) * 6; j ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.stroke() } c.restore(); break
    case 'pastel': F(poli([[x - 40, y - 4], [x + 40, y - 4], [x + 40, y - 34], [x - 40, y - 46]]), '#8a8a94'); F(poli([[x - 40, y - 46], [x + 40, y - 34], [x + 30, y - 44], [x - 44, y - 54]]), '#a8a8b4', { sombra: null, brillo: false, linea: 0.6 }); for (const [a, b] of [[-20, -20], [8, -16], [24, -26]]) F(elipse(x + a, y + b, 5, 4), '#6a6a74', { sombra: null, brillo: false, linea: 0.4 }); break
    case 'curita': c.save(); c.translate(x, y - 16); c.rotate(-0.35); F(cajaR(-40, -12, 80, 24, 12), '#f0c090'); F(cajaR(-12, -10, 24, 20, 5), '#f8e0c0', { sombra: null, brillo: false, linea: 0.5 }); c.restore(); break
    case 'gota': F(elipse(x, y - 30, 12, 12), '#e02020', { sombra: null, brillo: true, linea: 0.7 }); break
    case 'gota_azul': F(elipse(x, y - 30, 12, 12), '#2a7aff', { sombra: null, brillo: true, linea: 0.7 }); break
    case 'reloj': F(elipse(x, y - 30, 34, 34), '#f2d04a'); F(elipse(x, y - 30, 26, 26), '#fffdf4', { sombra: null, brillo: false, linea: 0.6 }); c.save(); c.strokeStyle = '#241a17'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 48); c.moveTo(x, y - 30); c.lineTo(x + 12, y - 30); c.stroke(); c.restore(); break
    case 'cuaderno': F(cajaR(x - 34, y - 66, 68, 84, 6), '#e8503a'); F(cajaR(x - 26, y - 58, 52, 68, 4), '#fff8ea', { sombra: null, brillo: false, linea: 0.5 }); c.save(); c.strokeStyle = '#9ab8e0'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 20, y - 46 + i * 12); c.lineTo(x + 20, y - 46 + i * 12); c.stroke() } c.restore(); break
    case 'estetoscopio': c.save(); c.strokeStyle = '#3a3a44'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 40, y + 40, x - 10, y + 70); c.stroke(); c.restore(); F(elipse(x - 10, y + 76, 16, 16), '#c8ccd4'); break
    case 'brazo': c.save(); c.translate(x, y - 10); c.rotate(-0.9); F(cajaR(-16, -10, 120, 32, 16), '#7cc04a'); F(elipse(112, 6, 22, 20), '#7cc04a'); c.restore(); break
    case 'peluche': F(elipse(x, y - 30, 40, 30), '#4a9a4a'); F(elipse(x + 38, y - 40, 16, 14), '#6ab86a'); F(elipse(x - 6, y - 36, 24, 18), '#3a7a3a', { sombra: null, brillo: false, linea: 0.5 }); break
    case 'carta': F(cajaR(x - 40, y - 54, 80, 54, 4), '#fbf3e4'); c.save(); c.strokeStyle = '#241a17'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 40, y - 54); c.lineTo(x, y - 24); c.lineTo(x + 40, y - 54); c.stroke(); c.restore(); break
  }
}
function torso(c, d, cadY, homY, A, W) {
  const wh = 96 * W, wc = 82 * W
  const pts = [[-wh, homY + 10], [-wh * 0.55, homY - 6], [wh * 0.55, homY - 6], [wh, homY + 10], [wc + 6, cadY + 14], [0, cadY + 22], [-wc - 6, cadY + 14]]
  if (d.bata) {
    forma(c, suave(pts), '#f3f4f2', { sombra: [0.3, 0] }); forma(c, poli([[-26, homY - 2], [26, homY - 2], [18, cadY + 16], [-18, cadY + 16]]), d.cuerpo, { sombra: null, linea: 0.7 })
    trazo(c, [[-4, homY + 10], [-6, cadY + 10]], 9, oscuro(d.cuerpo, 0.3)); trazo(c, [[0, homY], [-30, homY + 60]], 5); trazo(c, [[0, homY], [30, homY + 60]], 5)
    forma(c, cajaR(36, homY + 92, 34, 26, 5), '#e6e8e6', { sombra: null, brillo: false, linea: 0.6 }); return
  }
  forma(c, suave(pts), d.cuerpo, { sombra: [0.3, 0] })
  if (d.rayas) {
    c.save(); c.beginPath(); suave(pts).p(c); c.clip(); c.fillStyle = d.rayas
    for (let i = 0; i < 5; i++) c.fillRect(-150, homY + 40 + i * 30 * A, 300, 10 * A)
    c.restore(); c.beginPath(); suave(pts).p(c); c.strokeStyle = TINTA; c.lineWidth = GROSOR; c.stroke()
  }
  if (d.short) {   // la pretina de la pantaloneta con su guarda (zigzag) y el cuchillo al cinto
    const y0 = cadY - 34 * A, pb = [[-wc - 6, y0], [wc + 6, y0], [wc + 8, cadY + 16], [0, cadY + 24], [-wc - 8, cadY + 16]]
    forma(c, poli(pb), d.pantalon, { sombra: [0.3, 0], linea: 0.9 })
    if (d.guarda) { c.save(); c.beginPath(); poli(pb).p(c); c.clip(); c.strokeStyle = d.guarda; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -wc - 6 + i * (2 * wc + 12) / 12; c.lineTo(xx, y0 + 16 + (i % 2 ? 12 : 0)) } c.stroke(); c.restore() }
    if (d.cuchillo) { forma(c, cajaR(wc * 0.35, y0 + 6, 22, 58, 6), '#7a4a22', { sombra: null, linea: 0.8 }); forma(c, cajaR(wc * 0.35 + 3, y0 - 12, 16, 22, 4), '#3a2414', { sombra: null, linea: 0.8 }) }
  }
  if (d.collar) {   // collar de hilo con un colmillo
    c.save(); c.strokeStyle = TINTA; c.lineWidth = 9; c.beginPath(); c.moveTo(-40 * W, homY + 4); c.quadraticCurveTo(0, homY + 70 * A, 40 * W, homY + 4); c.stroke(); c.strokeStyle = d.collar; c.lineWidth = 5; c.stroke(); c.restore()
    for (let i = -3; i <= 3; i++) if (i) { const u = (i + 3) / 6, xx = -40 * W + u * 80 * W, yy = homY + 4 + (1 - Math.pow(2 * u - 1, 2)) * 33 * A; forma(c, elipse(xx, yy, 6, 6), i % 2 ? '#e84a3a' : '#f2c230', { sombra: null, brillo: false, linea: 0.6 }) }
    forma(c, poli([[-10, homY + 36 * A], [10, homY + 36 * A], [0, homY + 76 * A]]), '#f4ecd8', { sombra: [0.2, 0], linea: 0.8 })
  }
  if (d.corbata) { forma(c, poli([[-14, homY - 4], [14, homY - 4], [0, homY + 14]]), '#f4f4f0', { sombra: null, brillo: false, linea: 0.6 }); forma(c, poli([[-7, homY + 6], [7, homY + 6], [12, homY + 96], [0, homY + 116], [-12, homY + 96]]), d.corbata, { sombra: null, linea: 0.7 }) }
}
function bufanda(c, d, homY, W, t) {
  const col = d.bufanda, y = homY - 4, o = Math.sin(t * 3) * 4
  forma(c, cajaR(-74 * W, y - 22, 148 * W, 44, 22), col, { sombra: [0, -0.35] })
  forma(c, suave([[18, y + 8], [52, y + 10], [58 + o, y + 90], [44 + o, y + 118], [22 + o * 0.6, y + 112], [20, y + 40]]), col, { sombra: [0.25, 0], brillo: false })
  for (const k of [0, 1]) trazo(c, [[26 + o * 0.5, y + 98 + k * 9], [52 + o, y + 100 + k * 9]], 4, oscuro(col, 0.35))
}
export function cabeza(c, d, s, t) {
  const k = d.cabeza ?? 1, R0 = 122 * k, cy = -R0 + 6, g = (s.giro || 0) * 26 * k
  if (d.pelo === 'cola') forma(c, suave([[-R0 * 0.7, cy - R0 * 0.2], [-R0 * 1.25, cy + R0 * 0.1], [-R0 * 1.35, cy + R0 * 0.9], [-R0 * 1.0, cy + R0 * 1.15], [-R0 * 0.8, cy + R0 * 0.5]]), d.pelo_color, { sombra: [0.3, 0] })
  if (!d.gafas || d.pelo) for (const sg of [-1, 1]) forma(c, elipse(sg * R0 * 0.98 + g * 0.3, cy + 10, 20 * k, 28 * k), d.piel, { sombra: [0.3, 0], brillo: false, linea: 0.9 })
  forma(c, suave([[0, cy - R0], [R0 * 0.78, cy - R0 * 0.72], [R0 * 1.02, cy], [R0 * 0.84, cy + R0 * 0.7], [0, cy + R0 * 0.96], [-R0 * 0.84, cy + R0 * 0.7], [-R0 * 1.02, cy], [-R0 * 0.78, cy - R0 * 0.72]]), d.piel, { sombra: [0.2, 0], k: 0.09 })
  if (d.manchas) for (const [mx, my, mr] of [[-0.45, -0.45, 0.16], [0.5, -0.3, 0.12], [0.62, 0.3, 0.1], [-0.6, 0.25, 0.09]]) forma(c, elipse(mx * R0 + g * 0.5, cy + my * R0, mr * R0, mr * R0 * 0.8), d.manchas, { sombra: null, brillo: false, linea: 0.5 })
  if (d.pelo) pelo(c, d, R0, cy, g)
  if (d.cuernos) for (const sg of [-1, 1]) forma(c, suave([[sg * R0 * 0.35, cy - R0 * 0.86], [sg * R0 * (0.5 + 0.25 * d.cuernos), cy - R0 * (1.05 + 0.4 * d.cuernos)], [sg * R0 * 0.62, cy - R0 * 0.72]]), d.cuerno_color ?? '#f2e6c8', { sombra: [0.3, 0], linea: 0.9 })
  if (d.antenas) for (const sg of [-1, 1]) { const ax = sg * R0 * 0.62 + Math.sin(t * 3 + sg) * 6, ay = cy - R0 * 1.45; trazo(c, [[sg * R0 * 0.3, cy - R0 * 0.9], [sg * R0 * 0.48, cy - R0 * 1.2], [ax, ay]], 7, TINTA); forma(c, elipse(ax, ay, 15, 15), d.antena_color ?? '#ffe04a', { sombra: [0.3, 0], linea: 0.8 }) }
  if (d.orejas) for (const sg of [-1, 1]) forma(c, poli([[sg * R0 * 0.95, cy - R0 * 0.05], [sg * R0 * 1.38, cy - R0 * 0.5], [sg * R0 * 0.98, cy + R0 * 0.3]]), d.piel, { sombra: [0.3, 0], linea: 0.9 })
  if (!s.espalda) cara(c, d, s, R0, cy, g, t)
  if (!s.espalda && d.ojo3) { forma(c, elipse(g * 1.05, cy - R0 * 0.52, 24 * k, 26 * k), '#ffffff', { sombra: null, brillo: false, linea: 0.8 }); const cerr = s.cara === 'dormido' && d.ojo3 !== 'abierto' ? 0 : 1; if (cerr) forma(c, elipse(g * 1.05 + (s.pupila?.[0] ?? 0) * 6, cy - R0 * 0.52, 11 * k, 12 * k), '#141216', { sombra: null, brillo: false, linea: 0 }) }
  if (!s.espalda && d.colmillos) for (const sg of [-1, 1]) forma(c, poli([[g * 1.05 + sg * 10 * k, cy + 60 * k], [g * 1.05 + sg * 24 * k, cy + 60 * k], [g * 1.05 + sg * 17 * k, cy + 84 * k]]), '#ffffff', { sombra: null, brillo: false, linea: 0.6 })
}
function pelo(c, d, R0, cy, g) {
  if (d.pelo === 'corto' || d.pelo === 'cola') {
    forma(c, suave([[-R0 * 1.03, cy + R0 * 0.05], [-R0 * 0.98, cy - R0 * 0.55], [-R0 * 0.5, cy - R0 * 1.02], [R0 * 0.25, cy - R0 * 1.05], [R0 * 0.9, cy - R0 * 0.7], [R0 * 1.04, cy - R0 * 0.05],
      [R0 * 0.82, cy - R0 * 0.35], [R0 * 0.2 + g, cy - R0 * 0.52], [-R0 * 0.35 + g, cy - R0 * 0.62], [-R0 * 0.8, cy - R0 * 0.3]]), d.pelo_color, { sombra: [0.25, 0.1] })
  } else if (d.pelo === 'puntas') {
    const pts = [[-R0 * 1.02, cy - R0 * 0.1]]
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.11), r = R0 * (i % 2 === 0 ? 1.22 : 0.98); pts.push([Math.cos(a) * r, cy + Math.sin(a) * r - R0 * 0.08]) }
    pts.push([R0 * 1.02, cy - R0 * 0.1], [R0 * 0.6 + g, cy - R0 * 0.45], [-R0 * 0.1 + g, cy - R0 * 0.55], [-R0 * 0.7, cy - R0 * 0.4])
    forma(c, poli(pts), d.pelo_color, { sombra: [0.2, 0.1] })
  }
}
function cara(c, d, s, R0, cy, g, t) {
  const C = CARAS[s.cara] ?? CARAS.normal, k = d.cabeza ?? 1, ab = C.ojo * (1 - (s.parpadeo || 0))
  const ex = 46 * k, ey = cy - 6 * k, erx = 30 * k, ery = 36 * k, [px, py] = s.pupila ?? [0, 0], fo = Math.min(1.15, Math.max(0.2, C.ojo))
  for (const sg of [-1, 1]) {
    const x = sg * ex + g
    if (ab > 0.06) {
      forma(c, elipse(x, ey, erx, ery * fo), '#ffffff', { sombra: null, brillo: false, linea: 0.75 })
      c.save(); c.beginPath(); elipse(x, ey, erx, ery * fo).p(c); c.clip()
      const rp = 15 * k * C.pup, qx = x + px * 10 * k + g * 0.25, qy = ey + 4 * k + py * 8 * k
      circulo(c, qx, qy, rp, TINTA); circulo(c, qx - rp * 0.35, qy - rp * 0.4, rp * 0.32, '#fff')
      if (ab < 1) { const top = ey - ery * 1.2; c.fillStyle = d.piel; c.fillRect(x - erx * 1.3, top, erx * 2.6, ery * 2.4 * (1 - ab)) }
      c.restore()
      if (ab < 1) { const yy = ey - ery * 1.2 + ery * 2.4 * (1 - ab); trazo(c, [[x - erx * 1.02, yy + 2], [x, yy - 3], [x + erx * 1.02, yy + 2]], 6 * k) }
    } else trazo(c, [[x - erx, ey + 2], [x, ey + 12 * k], [x + erx, ey + 2]], 7 * k)
    if (C.ojeras) trazo(c, [[x - erx * 0.8, ey + ery + 6], [x, ey + ery + 14], [x + erx * 0.8, ey + ery + 6]], 4 * k, 'rgba(140,115,155,0.8)')
    const [ca, ch] = C.ceja, by = ey - ery - 20 * k - ch * k
    c.save(); c.translate(x, by); c.rotate(-sg * ca * R); trazo(c, [[-24 * k, 0], [24 * k, 0]], 11 * k); c.restore()
    if (C.lagrimas) trazo(c, [[x + sg * 8, ey + ery], [x + sg * 12, ey + ery + 40 + 10 * Math.sin(t * 6)]], 9 * k, 'rgba(90,180,255,0.9)')
  }
  if (d.gafas) {
    for (const sg of [-1, 1]) { const x = sg * ex + g; c.beginPath(); cajaR(x - 44 * k, ey - 40 * k, 88 * k, 80 * k, 20 * k).p(c); c.strokeStyle = TINTA; c.lineWidth = 10 * k; c.stroke() }
    trazo(c, [[-ex + 44 * k + g, ey - 6 * k], [ex - 44 * k + g, ey - 6 * k]], 9 * k)
    for (const sg of [-1, 1]) trazo(c, [[sg * (ex + 44 * k) + g, ey - 10 * k], [sg * R0 * 0.98 + g * 0.3, ey - 14 * k]], 9 * k)
  }
  for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * 70 * k + g, cy + 42 * k, 22 * k, 12 * k, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,115,115,0.28)'; c.fill() }
  boca(c, d, s, C.boca, g * 1.05, cy + 66 * k, k)
}
function boca(c, d, s, b, x, y, k) {
  const h = s.habla || 0
  if (h > 0.08 && b !== 'grito') {
    const e = elipse(x, y + 4 * k, (22 + h * 8) * k, (6 + h * 22) * k); forma(c, e, '#5a1a22', { sombra: null, brillo: false, linea: 0.8 })
    c.save(); c.beginPath(); e.p(c); c.clip(); circulo(c, x, y + (10 + h * 22) * k, 16 * k, '#f27380'); c.restore(); return
  }
  if (b === 'linea') trazo(c, [[x - 20 * k, y], [x + 20 * k, y]], 7 * k)
  else if (b === 'lado') trazo(c, [[x - 18 * k, y + 4 * k], [x + 22 * k, y - 5 * k]], 7 * k)
  else if (b === 'sonrisa') trazo(c, [[x - 28 * k, y - 6 * k], [x, y + 16 * k], [x + 28 * k, y - 6 * k]], 7 * k)
  else if (b === 'triste') trazo(c, [[x - 24 * k, y + 10 * k], [x, y - 8 * k], [x + 24 * k, y + 10 * k]], 7 * k)
  else if (b === 'ondas') trazo(c, Array.from({ length: 7 }, (_, i) => [x - 30 * k + i * 10 * k, y + (i % 2 ? 5 : -5) * k]), 6 * k)
  else if (b === 'o') forma(c, elipse(x, y + 6 * k, 15 * k, 20 * k), '#5a1a22', { sombra: null, brillo: false, linea: 0.8 })
  else if (b === 'grito') { const e = elipse(x, y + 12 * k, 30 * k, 38 * k); forma(c, e, '#5a1a22', { sombra: null, brillo: false, linea: 0.9 }); c.save(); c.beginPath(); e.p(c); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - 30 * k, y - 30 * k, 60 * k, 16 * k); c.restore() }
  else if (b === 'abierta') { const f = suave([[x - 32 * k, y - 8 * k], [x + 32 * k, y - 8 * k], [x + 20 * k, y + 22 * k], [x - 20 * k, y + 22 * k]]); forma(c, f, '#5a1a22', { sombra: null, brillo: false, linea: 0.8 }); c.save(); c.beginPath(); f.p(c); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - 34 * k, y - 12 * k, 68 * k, 10 * k); c.restore() }
  else if (b === 'dientes') { forma(c, cajaR(x - 30 * k, y - 10 * k, 60 * k, 22 * k, 8 * k), '#ffffff', { sombra: null, brillo: false, linea: 0.8 }); for (const i of [-1, 0, 1]) trazo(c, [[x + i * 14 * k, y - 10 * k], [x + i * 14 * k, y + 12 * k]], 3 * k) }
}

const POSE0 = () => ({ brazoI: [8, 10], brazoD: [8, 10], piernaI: [4, 0], piernaD: [4, 0], torso: 0, cabeza: 0, alza: 0, sentado: false })
export const GESTOS = {
  explica: (u) => { const s = Math.sin(u * 5); return { brazoD: [60 + 25 * s, 40], cabeza: 4 * s } },
  brazos: (u) => { const s = Math.sin(u * 5); return { brazoI: [140 + 15 * s, 10], brazoD: [140 - 15 * s, 10], alza: Math.abs(s) * 18 } },
  señala: () => ({ brazoD: [95, 0] }), cruzado: () => ({ brazoI: [50, 110], brazoD: [50, 110] }), cabeza: () => ({ brazoD: [150, 60], brazoI: [150, 60] }),
  taza: () => ({ brazoD: [30, 110], taza: true }), come: (u) => ({ brazoD: [40 + 22 * Math.max(0, Math.sin(u * 4)), 125], cabeza: 3 * Math.sin(u * 8) }), muestra: () => ({ brazoD: [70, 40] }), rie: (u) => { const s = Math.sin(u * 14); return { brazoI: [20, 60], brazoD: [20, 60], torso: 4 * s, alza: Math.abs(s) * 8, cabeza: 5 * s } }, saluda: (u) => ({ brazoD: [160 + 15 * Math.sin(u * 9), 10] }),
  grita: (u) => { const s = Math.sin(u * 5); return { brazoI: [120, -10], brazoD: [120, -10], torso: -6, alza: Math.abs(s) * 10 } },
  camina: (u, amp = 24) => { const s = Math.sin(u * 6); return { piernaI: [-s * amp + 2, Math.max(0, s) * amp * 0.9], piernaD: [s * amp + 2, Math.max(0, -s) * amp * 0.9], brazoI: [10 + s * amp * 0.8, 14], brazoD: [10 - s * amp * 0.8, 14], alza: Math.abs(Math.cos(u * 6)) * 10 } },
}

/** Un personaje recortado: plano 3D con lienzo propio. ALTO = alto en unidades del mundo de un personaje de alto 1. */
export function recorte(THREE, d, { alto = 1.85, px = 1.15 } = {}) {
  const CW = 720, CH = 900, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const escala = alto / (562 * px) * px   // 562 px de alto a escala 1 → alto unidades
  const ancho = CW / CH * (CH / (562 * px)) * alto
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, depthWrite: true })
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(ancho, CH / (562 * px) * alto), mat)
  plano.position.y = CH / (562 * px) * alto / 2 - (30 / (562 * px)) * alto
  const Y0 = plano.position.y
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x1a1020, transparent: true, opacity: 0.28, depthWrite: false }))
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.012; sombra.scale.set(1, 0.55, 1)
  const obj = new THREE.Group(); obj.userData.personaje = d.nombre ?? 'extra'; obj.add(plano, sombra)
  const s = { mira: 1, cara: 'normal', P: POSE0(), habla: 0, parpadeo: 0, pupila: [0, 0], giro: 0, rot: 0 }
  const api = {
    obj, d, s, plano,
    pon(x, z, o = {}) {
      obj.visible = true; obj.position.set(x, o.y ?? 0, z); obj.scale.setScalar(o.esc ?? 1)
      s.mira = o.mira ?? 1; s.cara = o.cara ?? 'normal'; s.P = { ...POSE0(), ...(o.pose ?? {}) }; s.habla = o.habla ?? 0; s.rot = o.rot ?? 0
      s.espalda = !!o.espalda; s.acostado = o.acostado ?? 0; s.giro = o.giro ?? 0; s.parpadeo = o.parpadeo ?? 0; s.pupila = o.pupila ?? [0, 0]; sombra.visible = !o.sinSombra && !s.P.sentado; return api
    },
    pose(p) { Object.assign(s.P, p); return api },
    dibuja(t, camera) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW, CH)
      ctx.translate(CW / 2, CH - 30); ctx.scale(px, px); ctx.rotate(s.rot * R * s.mira); dibujaPersonaje(ctx, d, s, t); tex.needsUpdate = true
      if (camera) { const dx = camera.position.x - obj.position.x, dz = camera.position.z - obj.position.z, dy = camera.position.y - obj.position.y - 1.0; plano.rotation.order = 'YXZ'; plano.rotation.y = Math.atan2(dx, dz) - obj.rotation.y; plano.rotation.x = dy > 0 ? -Math.min(0.6, Math.atan2(dy, Math.hypot(dx, dz)) * 0.65) : 0
        // acostado (±1: la cabeza a la izquierda o a la derecha de la pantalla): el plano gira 90° sobre los pies
        const ac = s.acostado || 0, fy = plano.geometry.parameters.height / 2 - (30 / (562 * px)) * alto
        if (ac) { const fi = plano.rotation.y; plano.rotation.x = 0; plano.rotation.z = ac * Math.PI / 2; plano.position.set(-ac * fy * Math.cos(fi), 0, ac * fy * Math.sin(fi)) }
        else { plano.rotation.z = 0; plano.position.set(0, Y0, 0) }
      }
      return api
    },
  }
  // nariz (ep022): dibujada en 2D con el mismo trazo del personaje (contorno grueso, luz arriba, sombra abajo, punta redonda)
  // largo en unidades del mundo; sale del centro de la cara hacia donde mira. Se redibuja solo cuando cambia el largo.
  let nz = null
  api.nariz = (largo = 0) => {
    largo = Number.isFinite(largo) ? Math.max(0, largo) : 0
    if (!largo || s.espalda || s.acostado) { if (nz) nz.visible = false; return api }
    const k = d.cabeza ?? 1, A = d.alto ?? 1, u = alto / 562, piel = d.piel ?? '#f7f5f0'
    const grueso = Math.max(0.09, 0.115 * k), L = largo + grueso * 0.75, PXU = Math.min(420, 2000 / L)
    if (!nz) {
      const c = document.createElement('canvas'), t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 4
      const g = new THREE.PlaneGeometry(1, 1); g.translate(0.5, 0, 0)
      nz = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t2, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); nz.userData = { c, t2, L: -1 }; plano.add(nz)
    }
    if (Math.abs(nz.userData.L - L) > 0.004) {
      const c = nz.userData.c, H = Math.round(grueso * 2.2 * PXU), W = Math.max(H, Math.round(L * PXU)); c.width = W; c.height = H
      const x = c.getContext('2d'), lw = Math.max(3, H * 0.07), cy = H / 2, rb = H * 0.34, rt = Math.max(H * 0.17, rb * 0.5), xb = rb + lw, xt = Math.max(xb, W - rt - lw)
      x.clearRect(0, 0, W, H); x.lineJoin = 'round'
      // cono redondeado: círculo de la base, círculo de la punta y las dos tangentes
      const dd = xt - xb, al = dd > rb - rt ? Math.asin((rb - rt) / Math.max(dd, 1e-3)) : 0
      const forma = () => { x.beginPath(); if (dd < 1) { x.arc(xb, cy, rb, 0, 7); return } x.arc(xb, cy, rb, Math.PI / 2 + al, Math.PI * 1.5 - al); x.arc(xt, cy, rt, -Math.PI / 2 - al, Math.PI / 2 + al); x.closePath() }
      forma(); x.lineWidth = lw * 2; x.strokeStyle = '#241a17'; x.stroke()
      const gr = x.createLinearGradient(0, cy - rb, 0, cy + rb); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, piel); gr.addColorStop(1, '#d6cabe'); forma(); x.fillStyle = gr; x.fill()
      x.save(); forma(); x.clip(); x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.ellipse((xb + xt) / 2, cy - rb * 0.45, Math.max(rb * 0.4, dd * 0.42), Math.max(1.5, H * 0.045), -al, 0, 7); x.fill()
      x.fillStyle = 'rgba(255,130,130,0.32)'; x.beginPath(); x.arc(xt, cy + rt * 0.15, rt * 0.75, 0, 7); x.fill(); x.restore()
      nz.userData.t2.needsUpdate = true; nz.userData.L = L; nz.userData.H = H / PXU
    }
    nz.visible = true
    nz.position.set(s.mira * 10 * k * u, (310 * A + 2 + 84 * k + (s.P.alza || 0)) * u - (plano.position.y || 0), 0.02)
    nz.scale.set(s.mira * L, nz.userData.H, 1)
    return api
  }
  obj.visible = false
  return api
}
