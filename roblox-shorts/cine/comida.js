// stick3DD (Capítulo 13): comida y cosas de casa para el motor de cine. Reutilizable.
// plato(lleno) · brocoli() · sandwich() · olla() con chorro(k) · bote() de basura con tapa(k) · mesa(largo) con platos ·
// perro(gordo) con cola(t) · bici() · sofa() · buzon() · cucharon() · luna()
import { T } from '../lib/blocky/index.js'
import { M, caja, azar } from './nucleo.js'
const cil = (p, r1, r2, h, m, x = 0, y = 0, z = 0, n = 28) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
const bola = (p, r, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.SphereGeometry(r, 18, 14), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o }

/** Plato (diámetro ~1.4). lleno: 0 vacío, 1 con comida. */
export function plato(lleno = 0, seed = 1) {
  const g = new T.Group(), r = azar(seed); cil(g, 0.72, 0.5, 0.12, M('#f4f1ea', { rug: 0.35 }), 0, 0.06); cil(g, 0.5, 0.5, 0.02, M('#e2ddd0', { rug: 0.4 }), 0, 0.13)
  const com = new T.Group(); g.add(com); for (let i = 0; i < 6; i++) bola(com, 0.16 + r() * 0.12, M(['#c98a45', '#6f9a3a', '#d8462f', '#f2c84a'][i % 4], { rug: 0.6 }), (r() - 0.5) * 0.6, 0.2, (r() - 0.5) * 0.6)
  g.lleno = (k) => { com.visible = k > 0.05; com.scale.setScalar(Math.max(0.01, k)) }; g.lleno(lleno); return g
}
export function brocoli(e = 1) {
  const g = new T.Group(); cil(g, 0.09, 0.14, 0.6, M('#8fbf5a', { rug: 0.7 }), 0, 0.3); const v = M('#3f8a2e', { rug: 0.9 })
  for (const [x, y, z, r] of [[0, 0.72, 0, 0.26], [0.2, 0.62, 0.05, 0.2], [-0.2, 0.64, 0, 0.21], [0.05, 0.66, 0.2, 0.19], [0, 0.62, -0.2, 0.2]]) bola(g, r, v, x, y, z)
  g.scale.setScalar(e); return g
}
export function sandwich(e = 1) {
  const g = new T.Group(); for (const [h, c, y, w] of [[0.18, '#e8c07a', 0, 1], [0.06, '#6fbf4a', 0.18, 1.08], [0.08, '#d8462f', 0.24, 0.95], [0.07, '#f2d36a', 0.32, 1.02], [0.2, '#e8c07a', 0.39, 1]]) caja(g, w, h, w * 0.9, M(c, { rug: 0.7 }), 0, y, 0)
  g.scale.setScalar(e); return g
}
/** Olla grande con asas; chorro(k) = sobras cayendo (0..1). */
export function olla() {
  const g = new T.Group(), m = M('#9aa0a8', { metal: 0.8, rug: 0.3 }); cil(g, 1.2, 1.05, 1.6, m, 0, 0.8); cil(g, 1.15, 1.15, 0.06, M('#6b4a2a', { rug: 0.6 }), 0, 1.5)
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 8, 16), m); a.position.set(s * 1.25, 1.3, 0); a.rotation.y = Math.PI / 2; g.add(a) }
  const cae = new T.Group(); g.add(cae); const r = azar(71), cs = ['#c98a45', '#6f9a3a', '#d8462f', '#e8c07a', '#7a4a2a']
  const gotas = Array.from({ length: 24 }, (_, i) => ({ o: bola(cae, 0.12 + r() * 0.16, M(cs[i % 5], { rug: 0.5 })), d: r(), x: (r() - 0.5) * 0.8, z: (r() - 0.5) * 0.8 }))
  g.chorro = (t, k = 1) => { cae.visible = k > 0; for (const q of gotas) { const u = (t * 0.9 + q.d) % 1; q.o.position.set(q.x + 1.4 + u * 0.8, 1.4 - u * u * 6, q.z) } }
  g.chorro(0, 0); return g
}
/** Bote de basura de lámina; tapa(0 cerrado..1 abierto). */
export function bote() {
  const g = new T.Group(), m = M('#7d858c', { metal: 0.6, rug: 0.45 }); cil(g, 0.95, 0.8, 2.4, m, 0, 1.2); for (const y of [0.5, 1.2, 1.9]) cil(g, 0.97, 0.97, 0.08, M('#5f666c', { metal: 0.6 }), 0, y)
  const tp = new T.Group(); tp.position.set(0, 2.42, -0.95); g.add(tp); cil(tp, 1.05, 1.05, 0.14, m, 0, 0, 0.95); cil(tp, 0.2, 0.2, 0.3, m, 0, 0.18, 0.95)
  g.tapa = (k) => { tp.rotation.x = -k * 1.9 }; return g
}
/** Mesa larguísima con mantel y platos (a lo largo de z). platos(k) = qué tan llenos. */
export function mesa(largo = 40) {
  const g = new T.Group(), mad = M('#8a5a36', { tex: 'wood', rug: 0.6 }); caja(g, 4.2, 0.35, largo, mad, 0, 2.6, 0, 5); caja(g, 4.5, 0.06, largo + 0.3, M('#f2ede2', { tex: 'fabric', liso: 1, rug: 1 }), 0, 2.95, 0)
  for (let z = -largo / 2 + 1; z <= largo / 2 - 1; z += 6) for (const x of [-1.7, 1.7]) caja(g, 0.35, 2.6, 0.35, mad, x, 0, z)
  for (let z = -largo / 2 + 1; z <= largo / 2 - 1; z += 4) caja(g, 4.5, 0.07, 0.6, M('#c4262c', { rug: 1 }), 0, 2.97, z)
  const ps = []; for (let z = -largo / 2 + 2; z < largo / 2 - 1; z += 2.6) for (const x of [-1.2, 1.2]) { const p = plato(1, ps.length + 3); p.position.set(x, 3.02, z); g.add(p); ps.push(p) }
  g.platos = (k) => ps.forEach((p) => p.lleno(k)); return g
}
/** Perro de bloques gordito. Frente a +z. cola(t) mueve la cola. */
export function perro(gordo = 1.4, color = '#c98a48') {
  const g = new T.Group(), m = M(color, { rug: 0.85 }), o = M('#3a2418'); caja(g, 1.4 * gordo, 1.3 * gordo, 2.4, m, 0, 0.7, 0)
  for (const [x, z] of [[-0.5, 0.8], [0.5, 0.8], [-0.5, -0.8], [0.5, -0.8]]) caja(g, 0.38, 0.75, 0.38, m, x * gordo, 0, z)
  const h = new T.Group(); h.position.set(0, 1.6 + 0.3 * gordo, 1.4); g.add(h); caja(h, 1.1, 1, 1, m, 0, -0.5, 0); caja(h, 0.6, 0.45, 0.5, M('#e8c79a'), 0, -0.72, 0.6); caja(h, 0.25, 0.2, 0.12, o, 0, -0.42, 0.88)
  for (const s of [-1, 1]) { caja(h, 0.2, 0.5, 0.35, o, s * 0.62, -0.5, 0); caja(h, 0.16, 0.16, 0.05, o, s * 0.24, -0.2, 0.51) }
  const c = new T.Group(); c.position.set(0, 1.3 * gordo, -1.2); g.add(c); caja(c, 0.2, 0.2, 0.8, m, 0, 0, -0.4).rotation.x = 0.6
  g.cola = (t) => { c.rotation.y = Math.sin(t * 14) * 0.6 }; return g
}
export function bici() {
  const g = new T.Group(), n = M('#1c1c22', { rug: 0.5 }), f = M('#d8322c', { metal: 0.4, rug: 0.4 })
  for (const z of [-1.1, 1.1]) { const w = new T.Mesh(new T.TorusGeometry(0.7, 0.08, 8, 28), n); w.position.set(0, 0.7, z); w.rotation.y = Math.PI / 2; g.add(w) }
  for (const [y, z, l, a] of [[1.15, 0, 2.1, 1.57], [0.95, -0.55, 1.1, 0.6], [0.95, 0.55, 1.1, -0.6]]) { const b = cil(g, 0.06, 0.06, l, f, 0, y, z, 8); b.rotation.x = a }
  caja(g, 0.3, 0.1, 0.5, n, 0, 1.55, -0.5); caja(g, 0.9, 0.08, 0.08, n, 0, 1.65, 0.85); return g
}
export function sofa(color = '#7a4a8a') {
  const g = new T.Group(), m = M(color, { tex: 'fabric', liso: 1, rug: 1 }); caja(g, 3, 0.7, 1.3, m, 0, 0.3, 0); caja(g, 3, 1.1, 0.35, m, 0, 0.8, -0.5); for (const s of [-1, 1]) caja(g, 0.35, 0.8, 1.3, m, s * 1.55, 0.6, 0)
  for (const s of [-1, 1]) caja(g, 1.35, 0.25, 1.1, M('#9a6aa8', { tex: 'fabric', liso: 1 }), s * 0.7, 1, 0.08); return g
}
export function buzon() { const g = new T.Group(); cil(g, 0.08, 0.08, 1.6, M('#5b3d28', { tex: 'wood' }), 0, 0.8, 0, 8); caja(g, 0.6, 0.55, 1.0, M('#2f6fb0', { metal: 0.4, rug: 0.4 }), 0, 1.6, 0); caja(g, 0.06, 0.4, 0.12, M('#d8322c'), 0.33, 1.9, 0.2); return g }
export function cucharon() { const g = new T.Group(), m = M('#c4c8cc', { metal: 0.85, rug: 0.25 }); cil(g, 0.05, 0.05, 1.6, m, 0, -0.8, 0, 8); const c = new T.Mesh(new T.SphereGeometry(0.3, 16, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), m); c.position.y = -1.7; g.add(c); return g }
/** Luna llena para el cielo de noche (no la afecta la niebla). */
export function luna(R = 14) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 60, 128, 128, 128); q.addColorStop(0, '#fff8e0'); q.addColorStop(0.45, '#f4ecc8'); q.addColorStop(0.5, 'rgba(255,240,200,0.5)'); q.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256)
  const r = azar(5); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(190,180,150,0.35)'; g.beginPath(); g.arc(80 + r() * 96, 80 + r() * 96, 6 + r() * 14, 0, 7); g.fill() }
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false, depthWrite: false })); s.scale.setScalar(R * 4); return s
}
