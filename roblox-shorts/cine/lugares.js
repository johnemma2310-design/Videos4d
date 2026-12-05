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
