// stick3DD: lugares de cine sueltos: colina() con árboles y casas lejanas; centro() = fachada con letrero que se tapa con una tabla; boda() = mesa con pastel y arco de flores.
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir, azar, suave } from './nucleo.js'
import { casa, arbol } from './calle.js'
const BL = '#f2ede2'
/** Colina de 260 x 260. Los personajes van cerca de [0, 0, 0..12]; la loma grande queda detrás (z -50, altura 15). */
export function colina() {
  const root = new T.Group(), r = azar(17), pas = M('#4f8a42', { tex: 'grass', rug: 1 }); caja(root, 260, 1, 260, pas, 0, -1, 0, 12)
  const loma = (x, z, R, h) => { const g = new T.SphereGeometry(R, 48, 24, 0, 7, 0, 1.571), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * R / 2, uv.getY(i) * R / 8); const o = new T.Mesh(g, pas); o.scale.y = h / R; o.position.set(x, -0.2, z); o.receiveShadow = o.castShadow = true; root.add(o) }
  loma(2, -50, 34, 15); loma(-52, -66, 34, 20); loma(58, -70, 38, 17)
  caja(root, 5, 0.1, 120, M('#a98a64', { tex: 'ground', rug: 1 }), 0, 0, 34, 8)
  for (const [x, z, s] of [[-15, -8, 1], [17, -12, 1.2], [-22, 10, 1.1], [23, 8, 0.9], [-34, -22, 1.3], [36, -26, 1.2]]) arbol(root, x, z, s, r)
  for (const s of [-1, 1]) for (let z = -6; z < 60; z += 4) { caja(root, 0.4, 2.2, 0.4, M('#8a6a48', { tex: 'wood' }), s * 11, 0, z); caja(root, 0.2, 0.3, 4, M('#8a6a48', { tex: 'wood' }), s * 11, 1.4, z + 2) }
  for (const [x, k] of [[-34, 1], [34, 4]]) { const h = casa(k); h.position.set(x, 0, 34); h.rotation.y = -Math.sign(x) * 1.57; root.add(h) }
  return { root: fundir(root) }
}
/** Fachada del Centro de Salud. tabla(0..1): la tabla cae y tapa "DE SALUD". El letrero está en [0.4, 9.6, 0.5]. */
export function centro() {
  const root = new T.Group(), q = new T.Group(); root.add(q); caja(q, 60, 1, 40, M('#b3a398', { tex: 'cobble' }), 0, -1, 12, 7); caja(q, 22, 14, 8, M('#eef2ee', { tex: 'brick', rug: 0.9, rel: 0.5 }), 0, 0, -4.2, 5); caja(q, 23, 1, 9, M('#5fae96'), 0, 14, -4.2)
  for (const x of [-7.4, 7.4]) { caja(q, 4.4, 4.4, 0.3, M(BL), x, 2, 0); caja(q, 3.8, 3.8, 0.3, M('#7fa8c0', { rug: 0.15 }), x, 2.3, 0.1); caja(q, 0.2, 3.8, 0.2, M(BL), x, 2.3, 0.3) }
  for (const x of [-1.45, 1.45]) { caja(q, 2.7, 6, 0.3, M('#5fae96'), x, 0, 0.05); caja(q, 1.9, 3.6, 0.3, M('#7fa8c0', { rug: 0.15 }), x, 1.8, 0.15) }
  for (const [w, h] of [[2.2, 0.7], [0.7, 2.2]]) caja(q, w, h, 0.3, M('#2fae6a'), -7.4, 10 + (2.2 - h) / 2, 0.1)
  fundir(q)
  const letras = (t, w, h) => { const c = document.createElement('canvas'); c.width = w * 100; c.height = h * 100; const g = c.getContext('2d'); g.fillStyle = '#f6faf6'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1e5a48'; g.font = `${h * 74}px "Lilita One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c.width / 2, c.height * 0.54, c.width * 0.92); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: x, roughness: 0.7 })) }
  caja(root, 8.6, 4.6, 0.3, M('#2b6f5c'), 0.4, 7.4, 0.25); const a = letras('CENTRO', 8, 2), b = letras('DE SALUD', 8, 1.9); a.position.set(0.4, 10.7, 0.45); b.position.set(0.4, 8.6, 0.45); root.add(a, b)
  const t = new T.Group(), ma = M('#a0703f', { tex: 'planks', rug: 0.8 }); root.add(t)
  for (const y of [-0.5, 0.5]) { caja(t, 9.2, 0.94, 0.25, ma, 0, y - 0.47, 0); for (const x of [-4.1, 4.1]) caja(t, 0.2, 0.2, 0.12, M('#3a3f4a', { metal: 0.5 }), x, y - 0.1, 0.16) }
  return { root, tabla(k) { t.visible = k > 0; const e = k * k; t.position.set(0.4, 8.6 + (1 - e) * 7, 0.72 + (1 - e) * 1.2); t.rotation.z = (1 - suave(k)) * 0.5 - 0.035 } }
}
/** Arco de flores y mesa con pastel de tres pisos (centro en [0, 0, 0]). */
export function boda() {
  const root = new T.Group(), r = azar(6), cil = (R, h, m, y) => { const o = new T.Mesh(new T.CylinderGeometry(R, R, h, 36), m); o.position.set(0, y + h / 2, 0); o.castShadow = o.receiveShadow = true; root.add(o) }
  for (const x of [-4.4, 4.4]) caja(root, 0.35, 8.4, 0.35, M(BL), x, 0, -3)
  caja(root, 9.2, 0.35, 0.35, M(BL), 0, 8.3, -3)
  for (let i = 0; i < 150; i++) { const k = i / 150 * 25.4, [x, y] = k < 8.4 ? [-4.4, k] : k < 17 ? [k - 12.7, 8.5] : [4.4, 25.4 - k], o = new T.Mesh(new T.IcosahedronGeometry(0.28 + r() * 0.24, 1), M(['#ff9ab8', '#ffffff', '#ffd86a', '#5f9a5a', '#4f8a4a'][i % 5], { rug: 1 })); o.position.set(x + (r() - 0.5) * 0.6, y + (r() - 0.5) * 0.5, -2.9 + (r() - 0.5) * 0.7); o.castShadow = true; root.add(o) }
  const cr = M('#fff6ea', { rug: 0.8 }), ro = M('#ff9ab8', { rug: 0.8 }); cil(0.95, 0.85, cr, 2.4); cil(0.97, 0.12, ro, 2.4); cil(0.68, 0.7, cr, 3.25); cil(0.7, 0.1, ro, 3.25); cil(0.42, 0.55, cr, 3.95); cil(1.5, 2.4, M('#ffffff', { tex: 'fabric', liso: 1, rug: 1 }), 0)
  return { root: fundir(root) }
}

// ------------------------------------------------------------------ Capítulo 16 (El Tapón): el lago, la burbuja del fondo y la fuente de la plaza
/** Agua con ondas (normal map de ruido que se desliza). */
function aguaM(color = '#25463d', op = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = azar(91), d = g.createImageData(256, 256)
  const h = (x, y) => Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) + Math.sin(y * 0.13 + Math.sin(x * 0.05) * 3) * 0.8 + Math.sin((x + y) * 0.21) * 0.4
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1), i = (y * 256 + x) * 4; d.data[i] = 128 + dx * 40; d.data[i + 1] = 128 + dy * 40; d.data[i + 2] = 255; d.data[i + 3] = 255 }
  g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 14)
  return new T.MeshStandardMaterial({ color, roughness: 0.08, metalness: 0.35, normalMap: t, normalScale: new T.Vector2(0.5, 0.5), transparent: op < 1, opacity: op })
}
/** Letrero de madera con texto pintado (frente a +z). */
export function letrero(texto, w = 5, h = 1.6, fondo = '#f2ede2', tinta = '#b8261c') {
  const g = new T.Group(), mad = M('#7a5a36', { tex: 'wood' }); for (const x of [-w * 0.35, w * 0.35]) caja(g, 0.3, 3.2, 0.3, mad, x, 0, 0)
  caja(g, w + 0.3, h + 0.3, 0.25, mad, 0, 2.6, -0.05); const c = document.createElement('canvas'); c.width = w * 120; c.height = h * 120; const q = c.getContext('2d'); q.fillStyle = fondo; q.fillRect(0, 0, c.width, c.height); q.fillStyle = tinta; q.font = `${h * 70}px "Lilita One"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, c.width / 2, c.height * 0.54, c.width * 0.92)
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const p = new T.Mesh(new T.PlaneGeometry(w, h), M('#ffffff', { rug: 0.9 }).clone()); p.material.map = tx; p.position.set(0, 2.6 + (h + 0.3) / 2, 0.09); g.add(p); return g
}
/** El lago del pueblo. Agua (y 0.12) en un círculo de radio 64 con centro en [0, 0, -40]. Orilla de acá en z ~ +24.
 * Muelle de madera de la orilla (z 30) hasta z 6, piso a y 1.1, en x 0 (ancho 4). Playa de arena en x -36..-16, z 22..40.
 * Letrero "NO TOCAR EL AGUA" en [5, 0, 31]. remolino(t, k): el agua del centro gira y se hunde. */
export function lago() {
  const root = new T.Group(), q = new T.Group(), r = azar(23); root.add(q)
  caja(q, 400, 1, 400, M('#557f3c', { tex: 'grass', rug: 1 }), 0, -1, 0, 12)
  const lodoO = new T.Mesh(new T.RingGeometry(62, 69, 96), M('#5a4a32', { tex: 'mud', rug: 0.9 })); lodoO.rotation.x = -Math.PI / 2; lodoO.position.set(0, 0.04, -40); lodoO.receiveShadow = true; q.add(lodoO)
  caja(q, 22, 0.3, 20, M('#d8c49a', { tex: 'sand', rug: 1 }), -26, -0.2, 31, 6)
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, R = 61 + r() * 5, x = Math.cos(a) * R, z = -40 + Math.sin(a) * R; if (z > 18 && Math.abs(x) < 8) continue; if (x < -14 && x > -38 && z > 18) continue; for (let k = 0; k < 7; k++) { const o = new T.Mesh(new T.CylinderGeometry(0.05, 0.1, 2.5 + r() * 2.5, 5), M(['#5a7a3a', '#6a8a3e', '#4a6a30'][k % 3], { rug: 1 })); o.position.set(x + (r() - 0.5) * 2, 1.4, z + (r() - 0.5) * 2); o.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); o.castShadow = true; q.add(o) } }
  const mad = M('#8a6a48', { tex: 'planks', rug: 0.8 }), pos = M('#5b4430', { tex: 'wood' })
  caja(q, 4.2, 0.3, 26, mad, 0, 0.8, 18, 5); for (let z = 6; z <= 30; z += 4) for (const x of [-1.9, 1.9]) caja(q, 0.45, 2.6, 0.45, pos, x, -1.5, z)
  for (const s of [-1, 1]) caja(q, 0.25, 0.25, 26, pos, s * 2.05, 1.1, 18)
  const le = letrero('NO TOCAR EL AGUA', 6, 1.5); le.position.set(6, 0, 31); le.rotation.y = -0.25; q.add(le)
  for (const [x, z, s] of [[-50, 30, 1.2], [44, 28, 1.1], [-74, -10, 1.3], [76, -20, 1.2], [-60, -96, 1.4], [58, -100, 1.3], [24, 40, 1], [-6, 44, 1]]) arbol(q, x, z, s, r)
  for (const [x, z, k, g] of [[-40, -120, 1, 0], [-12, -126, 4, 0], [16, -124, 6, 0], [44, -118, 2, 0], [80, -70, 5, -1.57], [-82, -60, 3, 1.57]]) { const h = casa(k); h.position.set(x, 0, z); h.rotation.y = g; q.add(h) }
  fundir(q)
  const agua = new T.Mesh(new T.CircleGeometry(64, 96), aguaM()); agua.rotation.x = -Math.PI / 2; agua.position.set(0, 0.12, -40); agua.receiveShadow = true; root.add(agua)
  const remTx = remolinoTxL(); remTx.center.set(0.5, 0.5); const rem = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshStandardMaterial({ map: remTx, transparent: true, roughness: 0.05, metalness: 0.3, depthWrite: false })); rem.rotation.x = -Math.PI / 2; rem.renderOrder = 1; root.add(rem)
  return { root, agua, onda(t) { agua.material.normalMap.offset.set(t * 0.012, t * 0.008) }, remolino(t, k = 0, [x, z] = [0, -30], R = 30) { rem.visible = k > 0.01; rem.position.set(x, 0.16, z); rem.scale.setScalar(R * (0.3 + 0.7 * k)); rem.material.opacity = k; remTx.rotation = -t * 1.6 } }
}
function remolinoTxL() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256)
  const q0 = g.createRadialGradient(0, 0, 0, 0, 0, 256); q0.addColorStop(0, 'rgba(6,14,12,1)'); q0.addColorStop(0.25, 'rgba(20,50,42,0.9)'); q0.addColorStop(1, 'rgba(37,70,61,0)'); g.fillStyle = q0; g.fillRect(-256, -256, 512, 512)
  for (let b = 0; b < 9; b++) { g.beginPath(); for (let i = 0; i < 160; i++) { const k = i / 160, a = b / 9 * Math.PI * 2 + k * 8, R = 8 + k * 240; g.lineTo(Math.cos(a) * R, Math.sin(a) * R) } g.strokeStyle = `rgba(190,235,220,${0.5})`; g.lineWidth = 6; g.stroke() }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t
}
/** La burbuja de aire en el fondo del lago: domo de 34 de radio (centro en el origen, piso en y 0), techo de agua con luz que baila,
 * montañas de basura y montoncitos separados (latas, botellas, llantas). luz(t) mueve las cáusticas. */
export function burbuja(basura) {
  const root = new T.Group(), c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = azar(71)
  g.fillStyle = '#1d4a4e'; g.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 700; i++) { const x = r() * 1024, y = r() * 512, R = 6 + r() * 26; g.strokeStyle = `rgba(160,240,220,${0.08 + r() * 0.22})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.ellipse(x, y, R, R * 0.6, r() * 3, 0, 7); g.stroke() }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(4, 2)
  const domo = new T.Mesh(new T.SphereGeometry(34, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.1, side: T.DoubleSide, transparent: true, opacity: 0.88, fog: false })); domo.scale.y = 0.62; root.add(domo)
  const piso = new T.Mesh(new T.CircleGeometry(34, 64), M('#4f4432', { tex: 'mud', rug: 0.8 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; root.add(piso)
  const montes = [[-14, -14, 9, 3], [12, -16, 8, 4], [0, -24, 7, 6], [-22, 2, 5, 7], [22, 0, 6, 8]].map(([x, z, R, s]) => { const b = basura(Math.round(R * R * 5), R, s, 1); b.position.set(x, 0, z); b.scale.y = 1.4; root.add(b); return b })
  const pila = (x, z, tipo, s) => { const b = basura(40, 1.6, s, 0.7); b.position.set(x, 0, z); root.add(b); return b }
  pila(-6, 4, 0, 31); pila(-1, 6, 1, 32); pila(4, 4, 2, 33)
  const l1 = new T.PointLight('#8affd8', 160, 80, 1.1); l1.position.set(0, 18, 0); root.add(l1)
  const rayM = new T.MeshBasicMaterial({ color: '#bfffee', transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, fog: false }), rayos = [[-8, -6], [6, -10], [12, 6], [-14, 8]].map(([x, z]) => { const o = new T.Mesh(new T.ConeGeometry(4, 22, 16, 1, true), rayM); o.position.set(x, 10, z); o.rotation.z = 0.12; root.add(o); return o })
  return { root, domo, luz(t) { tx.offset.set(t * 0.01, Math.sin(t * 0.3) * 0.02); l1.intensity = 150 + Math.sin(t * 2) * 15; rayos.forEach((o, i) => { o.material.opacity = 0.05 + 0.03 * Math.sin(t * 1.3 + i) }) } }
}
/** Fuente de piedra para la plaza: pileta octagonal de radio 4 con agua (y 1.1) y una copa al centro con un chorrito. */
export function fuente() {
  const root = new T.Group(), pie = M('#b8b0a4', { tex: 'stone', rug: 0.8 }), cil = (R1, R2, h, m, y, n = 8) => { const o = new T.Mesh(new T.CylinderGeometry(R1, R2, h, n), m); o.position.y = y + h / 2; o.castShadow = o.receiveShadow = true; root.add(o); return o }
  cil(4.4, 4.6, 1.3, pie, 0); const ag = cil(3.9, 3.9, 0.1, aguaM('#4a8a9a'), 1.05, 32); cil(0.6, 0.8, 3.2, pie, 1, 12); cil(1.8, 0.7, 0.6, pie, 4.1, 16); cil(1.5, 1.5, 0.08, aguaM('#4a8a9a'), 4.62, 24)
  const ch = new T.Mesh(new T.CylinderGeometry(0.12, 0.3, 1.6, 10, 1, true), new T.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.55, roughness: 0.05 })); ch.position.y = 5.4; root.add(ch)
  return { root, agua: ag, chorro: ch }
}
