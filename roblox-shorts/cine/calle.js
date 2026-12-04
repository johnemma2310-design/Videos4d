// stick3DD: calle de casas victorianas para el motor de cine. La calle corre en z (de -120 a 90); el centro es x = 0.
// const C = calle(); scene.add(C.root); C.noche(L) prende ventanas y faroles según la luz. Reutilizable en cualquier capítulo.
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir, azar } from './nucleo.js'
const COL = ['#b8473f', '#3f7f9c', '#d9a441', '#6f9a5a', '#a0627e', '#e0d6c0', '#58708f', '#c97a48'], BL = '#f2ede2'
let VEN, BOM
function prep() {
  VEN ??= new T.MeshStandardMaterial({ color: '#33506c', roughness: 0.18, metalness: 0.1, emissive: '#ffbe62', emissiveIntensity: 0 })
  BOM ??= new T.MeshStandardMaterial({ color: '#fff4d8', emissive: '#ffd890', emissiveIntensity: 0 })
}
function prisma(p, w, h, d, m, x, y, z, esc = 7) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath()
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2)
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / esc, uv.getY(i) / esc)
  const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o
}
function techo(p, w, h, d, m, y) {
  const l = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2)
  for (const s of [-1, 1]) { const o = caja(p, l + 0.9, 0.35, d + 1.4, m, s * (w / 4 + 0.15), 0, 0, 5); o.position.y = y + h / 2 + 0.1; o.rotation.z = -s * a }
}
function ventana(p, x, y, z, w = 1.9, h = 3) {
  caja(p, w + 0.5, h + 0.5, 0.22, M(BL), x, y - 0.25, z); caja(p, w, h, 0.16, VEN, x, y, z + 0.1); caja(p, 0.14, h, 0.1, M(BL), x, y, z + 0.2)
  caja(p, w, 0.14, 0.1, M(BL), x, y + h / 2, z + 0.2); caja(p, w + 0.9, 0.25, 0.6, M(BL), x, y - 0.5, z + 0.15)
}
/** Una casa de dos pisos con porche, techo a dos aguas y chimenea. El frente mira a +z. */
export function casa(i) {
  prep()
  const r = azar(i * 13 + 5), g = new T.Group(), pared = M(COL[i % COL.length], { tex: 'planks', rug: 0.8, rel: 0.7 }), tej = M(['#5d6473', '#6f4840', '#4f5d56'][i % 3], { tex: 'shingle', rug: 0.9 }), piedra = M('#9a9086', { tex: 'stone' })
  const W = 12.5 + r() * 1.5, D = 11, H = 12.4, RH = 6.6, f = D / 2
  caja(g, W + 0.6, 1, D + 0.6, piedra); caja(g, W, H, D, pared, 0, 1, 0, 5)
  for (const x of [-1, 1]) for (const z of [-1, 1]) caja(g, 0.5, H, 0.5, M(BL), x * W / 2, 1, z * D / 2)
  caja(g, W + 0.5, 0.45, D + 0.5, M(BL), 0, 7, 0); prisma(g, W, RH, D, pared, 0, H + 1, 0); techo(g, W, RH, D, tej, H + 1)
  ventana(g, 0, H + 2.4, f + 0.05, 1.5, 2); for (const x of [-3.8, 0, 3.8]) ventana(g, x, 8.6, f + 0.05); ventana(g, 3.7, 2.7, f + 0.05, 2.6, 3.2)
  caja(g, 2.3, 4.9, 0.3, M(BL), -2.9, 1, f + 0.05); caja(g, 1.8, 4.4, 0.3, M(['#7a1f24', '#24423a', '#2a3350'][i % 3]), -2.9, 1, f + 0.15); caja(g, 0.2, 0.2, 0.2, M('#d8b04a', { metal: 0.6, rug: 0.3 }), -2.3, 3.1, f + 0.36)
  caja(g, W, 0.9, 3.6, M('#b9a88e', { tex: 'planks' }), 0, 0, f + 1.8); for (const x of [-W / 2 + 0.4, -0.9, W / 2 - 0.4]) caja(g, 0.4, 5.5, 0.4, M(BL), x, 0.9, f + 3.3)
  caja(g, W + 0.8, 0.35, 4.5, tej, 0, 6.5, f + 1.9, 5).rotation.x = 0.17; caja(g, W - 6, 0.2, 0.2, M(BL), 2.6, 2.6, f + 3.3); for (let x = -0.4; x < W / 2 - 0.5; x += 0.7) caja(g, 0.12, 1.7, 0.12, M(BL), x, 0.9, f + 3.3)
  caja(g, 2.6, 0.45, 1, piedra, -2.9, 0, f + 4.1); caja(g, 1.3, 5, 1.3, M('#8a4a3c', { tex: 'brick' }), W / 4, H + 3.4, -2, 4)
  return g
}
export function arbol(p, x, z, s, r) {
  const t = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.6 * s, 6 * s, 9), M('#5b3d28', { tex: 'wood' })); t.position.set(x, 3 * s, z); t.castShadow = true; p.add(t)
  for (let i = 0; i < 9; i++) {
    const g = new T.IcosahedronGeometry((1.5 + r()) * s, 1), q = g.attributes.position
    for (let k = 0; k < q.count; k++) { const a = q.getX(k), b = q.getY(k), c = q.getZ(k), f = 1 + 0.13 * Math.sin(a * 9 + b * 7 + c * 5); q.setXYZ(k, a * f, b * f, c * f) }
    g.computeVertexNormals()
    const o = new T.Mesh(g, M(['#3f7d35', '#4f9140', '#35702f'][i % 3], { rug: 1 })); o.position.set(x + (r() - 0.5) * 3.6 * s, (6.4 + r() * 2.8) * s, z + (r() - 0.5) * 3.6 * s); o.castShadow = o.receiveShadow = true; p.add(o)
  }
}
export function farol(p, x, z) {
  prep(); const h = M('#1c1f26', { rug: 0.5, metal: 0.4 })
  for (const [w, al, y] of [[0.8, 0.6, 0.3], [0.28, 8.4, 0.5], [1.3, 0.2, 10.7], [1.1, 0.15, 8.9], [0.5, 0.4, 10.9]]) caja(p, w, al, w, h, x, y, z)
  caja(p, 0.85, 1.6, 0.85, BOM, x, 9.05, z)
}
/** La torre del reloj sin manecillas. */
export function torre() {
  const t = new T.Group(), l = M('#a8604c', { tex: 'brick' })
  caja(t, 15, 40, 15, l, 0, 0, 0, 5); caja(t, 17, 1.5, 17, M(BL), 0, 40, 0); caja(t, 14, 13, 14, l, 0, 41.5, 0, 5); caja(t, 16.5, 1.2, 16.5, M(BL), 0, 54.5, 0)
  const k = new T.Mesh(new T.ConeGeometry(12, 17, 4), M('#5a6673', { tex: 'shingle' })); k.position.y = 64; k.rotation.y = Math.PI / 4; k.castShadow = true; t.add(k)
  const d = new T.Mesh(new T.CircleGeometry(5.2, 48), M('#f4ecd6', { luz: '#ffe9b8', k: 0.25 })); d.position.set(0, 48, 7.1); t.add(d)
  for (let i = 0; i < 12; i++) { const o = caja(t, 0.45, 1.2, 0.1, M('#2a211a'), Math.sin(i * Math.PI / 6) * 4.3, 0, 7.2); o.position.y = 48 + Math.cos(i * Math.PI / 6) * 4.3; o.rotation.z = -i * Math.PI / 6 }
  const a = new T.Mesh(new T.TorusGeometry(5.3, 0.4, 10, 48), M('#5a4630')); a.position.set(0, 48, 7.1); t.add(a); return t
}
export function calle() {
  prep()
  const root = new T.Group(), q = new T.Group(), r = azar(9), hierro = M('#15171d', { metal: 0.4, rug: 0.5 }), losa = M('#d8cdbb', { tex: 'tiles', rug: 0.85 }); root.add(q)
  caja(q, 400, 1, 400, M('#5f9a46', { tex: 'grass', rug: 1 }), 0, -1.06, -20, 12); caja(q, 14, 1, 220, M('#b3a398', { tex: 'cobble', rug: 0.9 }), 0, -1, -20, 7)
  for (const s of [-1, 1]) {
    caja(q, 0.5, 1.3, 220, M('#c9c4ba', { tex: 'stone' }), s * 7.2, -1, -20); caja(q, 4.6, 1.25, 220, losa, s * 9.7, -1, -20, 5)
    for (let z = -118; z < 88; z += 1) caja(q, 0.14, 3, 0.14, hierro, s * 12.6, 0.2, z)
    for (const y of [0.7, 2.6]) caja(q, 0.12, 0.12, 206, hierro, s * 12.6, y, -15)
    for (let k = 0; k < 12; k++) { const h = casa(k + (s > 0 ? 3 : 0)); h.position.set(s * 25, 0, -112 + k * 17); h.rotation.y = -s * Math.PI / 2; q.add(h); arbol(q, s * (15.4 + r() * 1.4), -104 + k * 17, 0.75 + r() * 0.25, r) }
    for (let z = -110; z < 80; z += 25) farol(q, s * 8.1, z + (s > 0 ? 12 : 0))
  }
  const t = torre(); t.position.set(0, 0, -132); q.add(t); fundir(q)
  const lz = [[-7, 15], [7, 2], [-7, -10], [7, -23]].map(([x, z]) => { const l = new T.PointLight('#ffcf8a', 0, 30, 1.5); l.position.set(x, 8.6, z); root.add(l); return l })
  return { root, noche(L) { VEN.emissiveIntensity = L.ventana; VEN.color.set(L.ventana > 0.1 ? '#8a6a3a' : '#33506c'); BOM.emissiveIntensity = L.farol / 18; for (const l of lz) l.intensity = L.farol } }
}
