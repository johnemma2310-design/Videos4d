// stick3DD: utilería de cine: cajita() de música (Cap. 15); muneca() = la muñeca de Sticky con reloj digital; nieve(); rafaga() de estornudo; neblina(); pan, moneda, copa, sombrero, techo y bufanda sueltos.
import { T } from '../lib/blocky/index.js'
import { M, caja, azar, cl, suave } from './nucleo.js'
import { figura } from './bailarina.js'

/** pon({ pos, texto: '08:15', tapa: 0..1 (la manga cubre el reloj), color }). El reloj mira a +z y mide unos 1.9 de ancho. */
export function muneca() {
  const root = new T.Group(), piel = M('#f4f4f4', { rug: 0.7 }), neg = M('#1c1c26', { tex: 'fabric', liso: 1, rug: 0.95 }), cor = M('#26262c', { rug: 0.6 })
  const red = (w, h, d, m, x, y, z, r = 0.22) => { const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4 }), m); o.position.set(x, y, z - d / 2); o.castShadow = o.receiveShadow = true; root.add(o); return o }
  red(4.6, 1.5, 1.3, piel, -0.9, 0, 0, 0.4)                                     // mano y antebrazo
  red(0.95, 1.66, 1.46, cor, 0, 0, 0, 0.3); red(2.0, 1.36, 0.34, M('#101014', { rug: 0.3 }), 0, 0, 0.92, 0.28)
  const man = new T.Group(); root.add(man); caja(man, 6, 2.1, 2.3, neg, 3, -1.05, 0.3); caja(man, 0.35, 1.95, 2.15, M('#ffffff', { rug: 0.9 }), -0.1, -0.975, 0.28); for (let i = 0; i < 3; i++) caja(man, 0.14, 0.14, 0.1, M('#d8b04a', { metal: 0.6, rug: 0.3 }), 0.5 + i * 0.4, -0.75, 1.47)
  const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const pa = new T.Mesh(new T.PlaneGeometry(1.66, 1.0), new T.MeshBasicMaterial({ map: tx, fog: false })); pa.position.set(0, 0, 1.17); root.add(pa); let k = ''
  return { root, pon({ pos = [0, 0, 0], texto = '08:15', tapa = 0, color = '#39ff6a', gira = 0 }) {
    root.visible = true; root.position.set(...pos); root.rotation.set(0, 0, gira * Math.PI / 180); man.position.x = 1.35 - 2.6 * tapa
    if (k !== texto + color) { k = texto + color; g.shadowBlur = 0; g.fillStyle = '#06170b'; g.fillRect(0, 0, 512, 300); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 26; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '190px "Lilita One"'; g.fillText(texto, 256, 160, 470); tx.needsUpdate = true }
  } }
}

/** Nieve: cae con cae(t) alrededor de [x, y, z]. */
export function nieve(n = 900, [x, y, z] = [0, 0, 0], R = 34) {
  const r = azar(3), b = Array.from({ length: n }, () => [(r() - 0.5) * 2 * R, r() * 30, (r() - 0.5) * 2 * R, 2 + r() * 2, r() * 7]), g = new T.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3))
  const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), d = q.createRadialGradient(16, 16, 2, 16, 16, 15); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = d; q.fillRect(0, 0, 32, 32)
  const root = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: 0.4, transparent: true, depthWrite: false, opacity: 0.9 })); root.frustumCulled = false
  return { root, cae(t) { root.visible = true; b.forEach((e, i) => { p[i * 3] = x + e[0] + Math.sin(t + e[4]) * 0.6; p[i * 3 + 1] = y + ((e[1] - t * e[3]) % 30 + 30) % 30; p[i * 3 + 2] = z + e[2] }); g.attributes.position.needsUpdate = true } }
}

/** Ráfaga de estornudo: nubecitas que salen de un punto. sopla(t 0..1.6, [x,y,z], [dx,dy,dz], fuerza, color) */
export function rafaga(n = 70) {
  const root = new T.Group(), r = azar(12), c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')
  for (let i = 0; i < 16; i++) { const x = 64 + (r() - 0.5) * 60, y = 64 + (r() - 0.5) * 60, R = 18 + r() * 24, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,0.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128) }
  const tx = new T.CanvasTexture(c), b = Array.from({ length: n }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, rotation: r() * 6 })); root.add(o); return { o, d: r() * 0.22, v: 0.45 + r() * 0.7, a: r() * 7, w: r(), s: 0.7 + r() * 1.1 } })
  return { root, sopla(t, de, dir, fuerza = 26, color = '#f4f8ff') {
    root.visible = t > 0 && t < 1.7; const D = new T.Vector3(...dir).normalize(), A = new T.Vector3().crossVectors(D, new T.Vector3(0.1, 1, 0)).normalize(), B = new T.Vector3().crossVectors(D, A)
    for (const e of b) { const k = cl((t - e.d) / 1.2), l = fuerza * e.v * (1 - (1 - k) ** 2.4), ab = l * 0.34 * Math.sqrt(e.w); e.o.position.set(...de).addScaledVector(D, l).addScaledVector(A, Math.cos(e.a) * ab).addScaledVector(B, Math.sin(e.a) * ab); e.o.scale.setScalar(e.s * (0.6 + l * 0.16)); e.o.material.opacity = k > 0 ? 0.75 * (1 - k) ** 1.3 : 0; e.o.material.color.set(color) }
  } }
}
/** Bancos de niebla: nubes grandes y suaves que flotan despacio. flota(t, color, opacidad, [x,y,z]) */
export function neblina(n = 26, R = 34) {
  const root = new T.Group(), r = azar(31), c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')
  for (let i = 0; i < 30; i++) { const x = 60 + r() * 136, y = 50 + r() * 34, q = g.createRadialGradient(x, y, 0, x, y, 46); q.addColorStop(0, 'rgba(255,255,255,0.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 128) }
  const tx = new T.CanvasTexture(c), b = Array.from({ length: n }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); o.scale.set(16 + r() * 14, 6 + r() * 5, 1); root.add(o); return { o, x: (r() - 0.5) * 2 * R, y: 0.8 + r() * 4, z: (r() - 0.5) * 2 * R, f: r() * 7, v: 0.3 + r() * 0.5 } })
  return { root, flota(t, color = '#dfe6ee', op = 0.6, [x, y, z] = [0, 0, 0]) { root.visible = true; for (const e of b) { e.o.position.set(x + ((e.x + t * e.v + R * 5) % (2 * R)) - R, y + e.y + Math.sin(t * 0.5 + e.f) * 0.3, z + e.z); e.o.material.color.set(color); e.o.material.opacity = op } } }
}
/** Pan redondo (para la boca o la mano), moneda dorada, copa, sombrero suelto y techo suelto. */
export const pan = (e = 1) => { const g = new T.Group(), c = M('#c98a45', { rug: 0.8 }), o = new T.Mesh(new T.SphereGeometry(0.42, 24, 16), c); o.scale.set(1.15, 0.72, 0.8); o.castShadow = true; g.add(o); for (const x of [-0.2, 0.02, 0.24]) { const s = new T.Mesh(new T.CapsuleGeometry(0.035, 0.24, 4, 8), M('#f0d29a')); s.position.set(x, 0.27 - Math.abs(x) * 0.22, 0.1); s.rotation.set(1.3, 0, 0.5); g.add(s) } g.scale.setScalar(e); return g }
export const moneda = (R = 0.8) => { const g = new T.Group(), m = M('#f0b92e', { metal: 0.6, rug: 0.28, luz: '#a86a00', k: 0.4 }), o = new T.Mesh(new T.CylinderGeometry(R, R, R * 0.2, 40), m); o.castShadow = true; g.add(o); const a = new T.Mesh(new T.TorusGeometry(R * 0.86, R * 0.07, 10, 40), M('#ffdc70', { metal: 0.5, rug: 0.3 })); a.rotation.x = Math.PI / 2; a.position.y = R * 0.1; g.add(a); caja(g, R * 0.2, R * 0.06, R * 0.9, M('#ffdc70', { metal: 0.5, rug: 0.3 }), 0, R * 0.09, 0); return g }
export const copa = () => { const g = new T.Group(), v = M('#eaf4ff', { rug: 0.1, vidrio: 0.5 }); const cy = (a, b, h, m, y) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 20), m); o.position.y = y; g.add(o) }; cy(0.2, 0.2, 0.04, v, 0); cy(0.035, 0.035, 0.36, v, 0.2); cy(0.22, 0.1, 0.5, v, 0.62); cy(0.19, 0.1, 0.36, M('#f2b84a', { luz: '#f2a030', k: 0.3 }), 0.57); return g }
export const sombrero = (color, alto = 0.9) => { const g = new T.Group(), m = M(color, { rug: 0.9 }); for (const [a, h, y] of [[1.05, 0.08, 0], [0.6, alto, alto / 2]]) { const o = new T.Mesh(new T.CylinderGeometry(a, a, h, 28), m); o.position.y = y; o.castShadow = true; g.add(o) } const c = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.16, 28), M('#f2ede2')); c.position.y = 0.14; g.add(c); return g }
export const techo = (color = '#6f4840') => { const g = new T.Group(), m = M(color, { tex: 'shingle', rug: 0.9 }); for (const s of [-1, 1]) { const o = caja(g, 8.6, 0.4, 11, m, s * 3.2, 0, 0, 5); o.position.y = 0; o.rotation.z = -s * 0.78 } return g }
/** Bufanda de lana suelta (en las manos o volando). */
export const bufanda = (color, l = 4) => { const g = new T.PlaneGeometry(l, 0.75, 40, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) + Math.sin(p.getX(i) * 1.5) * 0.3, Math.cos(p.getX(i) * 1.8) * 0.35); g.computeVertexNormals(); const o = new T.Mesh(g, M(color, { tex: 'fabric', liso: 1, rug: 1, lado: 1 })); o.castShadow = true; return o }
const cil = (g, a, b, h, m, y, seg = 28) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, seg), m); o.position.y = y; o.castShadow = true; g.add(o); return o }
/** Bufanda puesta (se agrega a parts.torso.parent de un Classic). */
export const puesta = (color) => { const g = new T.Group(), m = M(color, { tex: 'fabric', liso: 1, rug: 1 }); cil(g, 0.72, 0.78, 0.32, m, 2.02); caja(g, 0.34, 0.9, 0.12, m, 0.34, 1.05, 0.56); return g }
/** Bola de lana de radio R. */
export const ovillo = (R, c1 = '#2a7af2', c2 = '#1f62cc') => { const g = new T.Group(), o = new T.Mesh(new T.SphereGeometry(R, 32, 22), M(c1, { tex: 'fabric', liso: 1, rug: 1 })), g2 = new T.TorusGeometry(R, R * 0.045, 8, 48), m = M(c2, { tex: 'fabric', liso: 1, rug: 1 }); o.castShadow = true; g.add(o); for (let k = 0; k < 14; k++) { const a = new T.Mesh(g2, m); a.rotation.set(k * 0.6, k * 0.97, 0); g.add(a) } return g }

/** Cajita de música de casa (Cap. 15): 1.4 x 0.75 x 1, tapa con espejo, bailarina mini que sube con la tapa y llave al costado (+x).
 *  pon({ tapa: 0..1, gira: grados (la bailarina), llave: grados, brazos: 0..1 }). Mira a +z; la base en y 0. */
export function cajita(color = '#7a1f24') {
  const root = new T.Group(), L = M(color, { rug: 0.3, metal: 0.08 }), o = M('#d9ab45', { metal: 0.7, rug: 0.28 })
  caja(root, 1.4, 0.75, 1.0, L); caja(root, 1.25, 0.04, 0.85, M('#1d2c78', { tex: 'fabric', liso: 1, rug: 1 }), 0, 0.73, 0)
  for (const y of [0.04, 0.72]) for (const z of [-0.5, 0.5]) caja(root, 1.44, 0.05, 0.05, o, 0, y, z)
  for (const x of [-0.7, 0.7]) for (const z of [-0.5, 0.5]) caja(root, 0.05, 0.75, 0.05, o, x, 0, z)
  const fl = new T.Mesh(new T.CircleGeometry(0.16, 6), o); fl.position.set(0, 0.38, 0.505); root.add(fl)
  const tp = new T.Group(); tp.position.set(0, 0.75, -0.5); root.add(tp); caja(tp, 1.44, 0.16, 1.04, L, 0, 0, 0.5); caja(tp, 1.0, 0.02, 0.6, o, 0, 0.16, 0.5)
  const es = new T.Mesh(new T.PlaneGeometry(1.2, 0.85), M('#d6e6f2', { metal: 0.85, rug: 0.06, luz: '#8fb0d0', k: 0.1 })); es.rotation.x = Math.PI / 2; es.position.set(0, -0.01, 0.5); tp.add(es)
  const re = new T.Group(); re.position.set(0, 0.75, 0.05); root.add(re); const d = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.05, 20), o); d.position.y = 0.03; re.add(d)
  const bal = figura(0.95); bal.root.position.y = 0.06; re.add(bal.root)
  const ll = new T.Group(); ll.position.set(0.72, 0.38, 0); root.add(ll); { const e = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.22, 8), o); e.rotation.z = Math.PI / 2; e.position.x = 0.11; ll.add(e); for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(0.09, 0.03, 6, 14), o); a.rotation.y = Math.PI / 2; a.position.set(0.24, s * 0.1, 0); ll.add(a) } }
  root.traverse((q) => { if (q.isMesh) q.castShadow = true })
  return { root, pon({ tapa = 1, gira = 0, llave = 0, brazos = 0 } = {}) {
    root.visible = true; tp.rotation.x = -tapa * 1.7; const k = suave((tapa - 0.35) / 0.5); re.scale.set(1, Math.max(0.001, k), 1); re.visible = k > 0.01
    bal.pon({ gira, brazos }); ll.rotation.x = llave * Math.PI / 180 } }
}
