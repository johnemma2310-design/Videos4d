// stick3DD: interiores para el motor de cine: cuarto() con ventana, cortinas y puerta; cocina() con microondas; vitrina() = el pecho del Relojero por dentro.
// Cada uno devuelve { root, ... }. El frente (+z) está abierto para la cámara. Luces: 'interior', 'interior_azul' (apagón), 'ambar' (vitrina), 'dia' (cocina).
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir } from './nucleo.js'
const BL = '#f2ede2'
const cil = (p, r1, r2, h, m, x, y, z) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 24), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }

/** Dormitorio de 18 x 15, techo a 11. Ventana en la pared del fondo (centro x 2.5, y 5.9); puerta en la pared derecha; cama a la izquierda (colchón a y 1.7).
 * cortina(0 abierta..1 cerrada) · puerta(0 cerrada..1 abierta) · lampara(0..1) · cobija(bool) */
export function cuarto({ pared = '#7d9bb5' } = {}) {
  const root = new T.Group(), q = new T.Group(), P = M(pared, { rug: 0.95 }), zoc = M(BL), mad = M('#8a5a36', { tex: 'wood', rug: 0.6 }); root.add(q)
  caja(q, 18, 0.5, 15, M('#a87448', { tex: 'planks', rug: 0.6 }), 0, -0.5, 0, 6); caja(q, 18.8, 0.4, 15.4, M('#e6e2d8'), 0, 11, 0)
  caja(q, 9, 11, 0.5, P, -4.5, 0, -7.7); caja(q, 4, 11, 0.5, P, 7, 0, -7.7); caja(q, 5, 3.1, 0.5, P, 2.5, 0, -7.7); caja(q, 5, 2.3, 0.5, P, 2.5, 8.7, -7.7)   // fondo, con el hueco de la ventana
  caja(q, 0.5, 11, 15.4, P, -9.2, 0, 0); caja(q, 0.5, 11, 6.2, P, 9.2, 0, -4.4); caja(q, 0.5, 11, 5.2, P, 9.2, 0, 4.9); caja(q, 0.5, 3.6, 3.6, P, 9.2, 7.4, 0.5)
  for (const [w, d, x, z] of [[18, 0.2, 0, -7.4], [0.2, 15, -8.9, 0], [0.2, 6, 8.9, -4.4]]) caja(q, w, 0.6, d, zoc, x, 0, z)
  for (const x of [0, 5]) caja(q, 0.35, 6.1, 0.8, zoc, x, 2.9, -7.6)
  for (const y of [2.9, 8.6]) caja(q, 5.6, 0.35, 0.9, zoc, 2.5, y, -7.6)
  caja(q, 0.16, 5.6, 0.2, zoc, 2.5, 3.1, -7.7); caja(q, 5, 0.16, 0.2, zoc, 2.5, 5.8, -7.7); caja(q, 7.4, 0.14, 0.14, M('#5a4630', { metal: 0.4 }), 2.5, 9.2, -7.1)
  caja(q, 4.2, 0.9, 7.2, mad, -6, 0.3, -3.7); caja(q, 4.4, 3.6, 0.35, mad, -6, 0, -7.2); caja(q, 3.9, 0.6, 6.9, M('#f4f1ea', { tex: 'fabric', liso: 1 }), -6, 1.1, -3.7); caja(q, 2.8, 0.5, 1.4, M('#ffffff', { tex: 'fabric', liso: 1 }), -6, 1.6, -6.2)
  caja(q, 1.7, 2.1, 1.6, mad, -2.8, 0, -6.4); cil(q, 0.14, 0.3, 1.1, M('#3a3f4a', { metal: 0.4 }), -2.8, 2.65, -6.4)
  caja(q, 7, 0.06, 5.5, M('#b8473f', { tex: 'fabric', liso: 1, rug: 1 }), 2.2, 0, 0.6); caja(q, 6.2, 0.07, 4.7, M('#e8d2a4', { tex: 'fabric', liso: 1, rug: 1 }), 2.2, 0, 0.6)
  caja(q, 2.2, 2.8, 0.15, mad, -2.6, 5.4, -7.35); caja(q, 1.8, 2.4, 0.18, M('#2a7af2', { luz: '#2a7af2', k: 0.05 }), -2.6, 5.6, -7.34); caja(q, 2.6, 6.8, 2, mad, 7.4, 0, -6.2); for (const x of [-0.5, 0.5]) caja(q, 0.12, 0.8, 0.12, M('#d8b04a', { metal: 0.6, rug: 0.3 }), 7.4 + x * 0.5, 3, -5.15)
  fundir(q)
  const pant = new T.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffca78', emissiveIntensity: 1, side: T.DoubleSide }), l = new T.PointLight('#ffd2a0', 0, 26, 1.4); cil(root, 0.45, 0.85, 1, pant, -2.8, 3.6, -6.4).castShadow = false; l.position.set(-2.6, 4.4, -5.2); root.add(l)
  const vid = new T.Mesh(new T.PlaneGeometry(5, 5.6), M('#a8c8ff', { vidrio: 0.1, rug: 0.1 })); vid.position.set(2.5, 5.9, -7.72); root.add(vid)
  const tela = M('#7a2f3a', { tex: 'fabric', liso: 1, rug: 1, lado: 1 }), cor = [-1, 1].map((s) => {
    const g = new T.PlaneGeometry(3.3, 7, 60, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.16)
    g.translate(-s * 1.65, 0, 0); g.computeVertexNormals(); const o = new T.Mesh(g, tela); o.position.set(2.5 + s * 3.3, 5.6, -7.0); o.castShadow = o.receiveShadow = true; root.add(o); return o
  })
  const pu = new T.Group(); pu.position.set(9.1, 0, -1.3); root.add(pu); caja(pu, 0.3, 7.3, 3.5, M('#e8e2d4', { tex: 'planks', rel: 0.4 }), 0, 0, 1.8); caja(pu, 0.3, 0.3, 0.3, M('#d8b04a', { metal: 0.6, rug: 0.3 }), -0.3, 3.4, 3.1)
  const cob = new T.Group(); root.add(cob); caja(cob, 4.2, 0.9, 4.6, M('#3f6fb0', { tex: 'fabric', liso: 1, rug: 1 }), -6, 1.6, -2.4); caja(cob, 4.22, 0.94, 0.8, M('#e6edf6', { tex: 'fabric', liso: 1, rug: 1 }), -6, 1.6, -4.5)
  return { root, cortina(k) { for (const c of cor) c.scale.x = 0.26 + 0.74 * k }, puerta(k) { pu.rotation.y = k * 1.4 }, lampara(k) { l.intensity = 30 * k; pant.emissiveIntensity = 1.4 * k }, cobija(v) { cob.visible = v } }
}

/** Cocina con el microondas tapado con cinta (centro en x 1, y 5.05, z -3.2). */
export function cocina() {
  const root = new T.Group(), mueble = M('#4f7a6a', { rug: 0.7 }), mes = M('#d9d2c4', { tex: 'stone', rug: 0.5 }), cr = M('#c9ccd2', { metal: 0.5, rug: 0.35 }), neg = M('#17181d', { rug: 0.25 }), cin = M('#b9bec8', { rug: 0.45, metal: 0.25 })
  caja(root, 20, 0.5, 14, M('#e2d6c2', { tex: 'tiles', rug: 0.6 }), 0, -0.5, 0, 5); caja(root, 20, 14, 0.5, M('#f0d9a8', { rug: 0.95 }), 0, 0, -5.5); caja(root, 20, 2.2, 0.1, M('#f6f6f2', { tex: 'tiles', rug: 0.35 }), 0, 3.6, -5.2, 3)
  caja(root, 13, 3.3, 3, mueble, -1.5, 0, -3.7); caja(root, 13.3, 0.35, 3.3, mes, -1.5, 3.3, -3.7); for (let x = -7; x < 5; x += 2.4) { caja(root, 2.1, 2.6, 0.12, M('#5b8a78', { rug: 0.7 }), x + 0.9, 0.35, -2.15); caja(root, 0.7, 0.12, 0.14, cr, x + 0.9, 2.6, -2.05) }
  caja(root, 3.6, 9, 3.2, M('#e9ecef', { rug: 0.4 }), 7.2, 0, -3.6); caja(root, 0.16, 2.6, 0.2, cr, 5.7, 5, -1.9); caja(root, 3.6, 0.1, 0.1, M('#9aa0a8'), 7.2, 4, -1.98)
  for (const x of [-6.2, -2.6]) { caja(root, 3.2, 3.2, 1.7, mueble, x, 8, -4.5); caja(root, 0.12, 0.8, 0.14, cr, x + 1.2, 8.3, -3.6) }
  const m = new T.Group(); m.position.set(1, 3.65, -3.5); root.add(m)   // el microondas
  caja(m, 4.2, 2.7, 2.4, M('#d9dce1', { metal: 0.3, rug: 0.4 })); caja(m, 2.7, 2.1, 0.1, neg, -0.55, 0.3, 1.22); caja(m, 0.14, 1.9, 0.2, cr, 0.95, 0.4, 1.3); caja(m, 0.8, 0.5, 0.1, M('#0d2a14', { luz: '#39ff6a', k: 0.25 }), 1.55, 1.85, 1.22)
  for (let i = 0; i < 9; i++) caja(m, 0.2, 0.2, 0.1, M('#8d939c'), 1.3 + (i % 3) * 0.26, 0.4 + Math.floor(i / 3) * 0.34, 1.22)
  for (const a of [0.62, -0.62, 0.05]) { const o = caja(m, a === 0.05 ? 1.6 : 1.9, 0.36, 0.04, cin, 1.5, 0, 1.32 + Math.abs(a) * 0.05); o.position.y = 2.1; o.rotation.z = a }   // cinta sobre la hora
  for (const a of [0.7, -0.7]) { const o = caja(m, 4.3, 0.42, 0.04, cin, -0.5, 0, 1.36 + a * 0.04); o.position.y = 1.35; o.rotation.z = a }
  caja(root, 1.3, 1.4, 1.2, M('#b8473f', { rug: 0.5 }), -2.6, 3.65, -3.8); caja(root, 1, 0.14, 0.9, M('#2a2f38'), -2.6, 5.05, -3.8)
  const rollo = new T.Mesh(new T.TorusGeometry(0.42, 0.2, 12, 28), cin); rollo.rotation.x = Math.PI / 2; rollo.position.set(-0.6 - 1, 3.85, -2.6); rollo.castShadow = true; root.add(rollo)
  return { root }
}

/** El pecho del Relojero por dentro: pasillo de madera ámbar con un péndulo gigante al fondo. péndulo(grados). Gente: x -4..4, z -10..8. */
export function vitrina() {
  const root = new T.Group(), q = new T.Group(), mad = M('#5a3216', { tex: 'wood', rug: 0.6 }), osc = M('#3a1e0c', { tex: 'wood', rug: 0.6 }), lat = M('#c8963c', { metal: 0.5, rug: 0.45 }); root.add(q)
  caja(q, 14, 0.5, 44, M('#6b3d1c', { tex: 'planks', rug: 0.5 }), 0, -0.5, 0, 6)
  for (const s of [-1, 1]) { caja(q, 0.6, 22, 44, mad, s * 7.2, 0, 0, 8); for (let z = -18; z < 20; z += 6) { caja(q, 0.8, 22, 0.8, osc, s * 6.7, 0, z); caja(q, 0.4, 0.3, 5.2, lat, s * 6.8, 7, z + 3) } }
  fundir(q)
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 130, 5, 32, 130, 150); gr.addColorStop(0, '#e0a850'); gr.addColorStop(0.4, '#b0641a'); gr.addColorStop(1, '#4a1c04'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256)
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const f = new T.Mesh(new T.PlaneGeometry(14, 24), new T.MeshBasicMaterial({ map: tx, fog: false })); f.position.set(0, 11.5, -20); root.add(f)
  const pe = new T.Group(); pe.position.set(0, 24, -17); root.add(pe); caja(pe, 0.35, 14, 0.2, lat, 0, -14, 0); const d = cil(pe, 2.4, 2.4, 0.5, lat, 0, -14.6, 0); d.rotation.x = Math.PI / 2
  const l = new T.PointLight('#ffb050', 45, 40, 1.3); l.position.set(0, 9, -8); root.add(l)
  return { root, pendulo(a) { pe.rotation.z = a * Math.PI / 180 } }
}

/** Baño chico (Cap. 16): 14 x 12, techo a 11, azulejo. Lavabo de pedestal con la tarja en [0, 3.2, -4.4] y la coladera al centro
 * (en [0, 3.06, -4.4]); espejo arriba; vaso con cepillo. agua(k): agua en la tarja (0 vacía..1); gira(t, v): el agua se va girando.
 * El frente (+z) está abierto para la cámara. */
export function bano(remolinoTx) {
  const root = new T.Group(), q = new T.Group(), az = M('#d8e4e8', { tex: 'tiles', rug: 0.35 }), azO = M('#5a8aa0', { tex: 'tiles', rug: 0.35 }), por = M('#f4f4f0', { rug: 0.18 }), cr = M('#d4d8de', { metal: 0.8, rug: 0.2 }); root.add(q)
  caja(q, 14, 0.5, 12, M('#e8e4dc', { tex: 'tiles', rug: 0.5 }), 0, -0.5, 0, 2.5); caja(q, 14.6, 0.4, 12.4, M('#e6e2d8'), 0, 11, 0)
  caja(q, 14, 4, 0.5, azO, 0, 0, -6.2, 2.5); caja(q, 14, 7, 0.5, az, 0, 4, -6.2, 2.5); for (const s of [-1, 1]) { caja(q, 0.5, 4, 12.4, azO, s * 7.2, 0, 0, 2.5); caja(q, 0.5, 7, 12.4, az, s * 7.2, 4, 0, 2.5) }
  cil(q, 0.55, 0.9, 2.6, por, 0, 1.3, -4.8)
  const tarja = new T.Mesh(new T.CylinderGeometry(1.9, 1.3, 0.8, 40, 1, true), M('#f4f4f0', { rug: 0.18, lado: 1 })); tarja.position.set(0, 3.0, -4.4); tarja.castShadow = tarja.receiveShadow = true; q.add(tarja)
  const fondo = new T.Mesh(new T.CircleGeometry(1.3, 40), por); fondo.rotation.x = -Math.PI / 2; fondo.position.set(0, 2.62, -4.4); q.add(fondo)
  const borde = new T.Mesh(new T.TorusGeometry(1.95, 0.22, 10, 40), por); borde.rotation.x = Math.PI / 2; borde.position.set(0, 3.4, -4.4); borde.castShadow = true; q.add(borde)
  caja(q, 5.6, 0.3, 1.6, por, 0, 3.2, -5.6); cil(q, 0.14, 0.14, 1.2, cr, 0, 4.0, -5.7); const ca = cil(q, 0.12, 0.12, 1.1, cr, 0, 4.55, -5.2); ca.rotation.x = Math.PI / 2; for (const x of [-0.8, 0.8]) cil(q, 0.22, 0.22, 0.3, cr, x, 3.6, -5.7)
  caja(q, 5.4, 4.2, 0.2, M('#c8ccd4', { metal: 0.9, rug: 0.04 }), 0, 5.4, -5.9); caja(q, 5.8, 4.6, 0.15, M('#8a6a48', { tex: 'wood' }), 0, 5.2, -6.0)
  cil(q, 0.32, 0.26, 0.8, M('#7ac4d8', { rug: 0.2 }), 1.9, 3.75, -5.5); for (const [x, c] of [[1.82, '#2a7af2'], [2.0, '#e84a6a']]) { const o = cil(q, 0.05, 0.05, 1.4, M(c, { rug: 0.4 }), x, 4.4, -5.5); o.rotation.z = (x - 1.9) * 2 }
  caja(q, 2.2, 0.15, 1.2, M('#f2f2f2', { tex: 'fabric', liso: 1 }), 5.4, 6.2, -5.6); caja(q, 1.6, 2.8, 0.1, M('#7ad4a0', { tex: 'fabric', liso: 1, rug: 1 }), -4.8, 3.6, -5.9)
  fundir(q)
  const col = new T.Mesh(new T.CircleGeometry(0.34, 24), M('#9aa0a8', { metal: 0.8, rug: 0.3 })); col.rotation.x = -Math.PI / 2; col.position.set(0, 2.635, -4.4); root.add(col)
  for (let a = 0; a < 6; a++) { const s = new T.Mesh(new T.BoxGeometry(0.2, 0.01, 0.04), M('#101010')); s.position.set(Math.cos(a / 6 * 6.283) * 0.18, 2.645, -4.4 + Math.sin(a / 6 * 6.283) * 0.18); s.rotation.y = -a / 6 * 6.283; root.add(s) }
  const ag = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshStandardMaterial({ map: remolinoTx, color: '#bfe8f0', transparent: true, opacity: 0.8, roughness: 0.05, metalness: 0.2, depthWrite: false })); ag.rotation.x = -Math.PI / 2; root.add(ag)
  const l = new T.PointLight('#fff2dc', 0, 24, 1.3); l.position.set(0, 9.5, -1); root.add(l)
  return { root, coladera: [0, 2.64, -4.4], agua(k, t = 0, v = 1) { ag.visible = k > 0.02; ag.position.set(0, 2.66 + k * 0.6, -4.4); ag.scale.setScalar(1.3 + k * 0.55); ag.material.map.rotation = -t * v * 6 }, lampara(k) { l.intensity = 40 * k } }
}
