// stick3DD: bufandas tejidas (Cap. 19, "tu bufanda se teje con tus recuerdos").
// tira()   = bufanda larga que sigue una curva (cuelga del cuello, se arrastra, se cuelga como tendedero), vueltas de colores.
// muestra() = pedazo de tejido para primeros planos: vueltas que se tejen punto por punto y bandas con dibujo (pastel, Sticky).
// agujas(), taza(), banca(), escuela() y nudo(c) (punto del cuello de un Classic para colgar una tira).
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir, cl } from './nucleo.js'

let PUNTO = null
/** Textura gris de puntos de tejido: un renglón de alto y 4 puntos de ancho (se repite). */
function texPunto() {
  if (PUNTO) return PUNTO
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d')
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 256, 64)
  for (let i = 0; i < 4; i++) {
    const x = i * 64 + 32
    for (const s of [-1, 1]) { g.save(); g.translate(x + s * 13, 30); g.rotate(-s * 0.55); const q = g.createLinearGradient(0, -26, 0, 26); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#c8c8c8'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 13, 29, 0, 0, 7); g.fill(); g.strokeStyle = '#6a6a6a'; g.lineWidth = 3; g.stroke(); g.restore() }
  }
  PUNTO = new T.CanvasTexture(c); PUNTO.wrapS = PUNTO.wrapT = T.RepeatWrapping; PUNTO.colorSpace = T.SRGBColorSpace; PUNTO.anisotropy = 8; return PUNTO
}
/** Colores de lana del pueblo. */
export const LANA = ['#d8463c', '#f2b630', '#3f8fc8', '#6fae4a', '#b45ea8', '#f07a3a', '#e8e0cc', '#2fb0a0', '#e85a8a', '#8a5ad0']
export const AZULES = ['#2a7af2', '#1f62cc', '#4a92ff', '#2a6ad8', '#3a86f0', '#1c56b8']

/** Bufanda larga. pon(puntos [[x,y,z]...], { color(i) => '#hex' por vuelta, ancho, lado: [x,y,z] para tramos verticales }) */
export function tira({ fila = 0.3, max = 3000 } = {}) {
  const geo = new T.BufferGeometry(), P = new Float32Array(max * 6), N = new Float32Array(max * 6), U = new Float32Array(max * 4), C = new Float32Array(max * 6), I = []
  for (let i = 0; i < max - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  geo.setIndex(I); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); geo.setAttribute('color', new T.BufferAttribute(C, 3))
  const mat = new T.MeshStandardMaterial({ map: texPunto(), vertexColors: true, roughness: 1, side: T.DoubleSide }), root = new T.Mesh(geo, mat)
  root.castShadow = root.receiveShadow = true; root.frustumCulled = false
  const col = new T.Color(), up = new T.Vector3(0, 1, 0), s = new T.Vector3(), n = new T.Vector3(), h = new T.Vector3()
  /** parado: el ancho va hacia arriba (tendedero, cola que cuelga) en vez de acostado (bufanda tirada en el piso). */
  return { root, pon(pts, { color = () => '#2a7af2', ancho = 0.8, lado = [1, 0, 0], paso = 0.14, parado = false } = {}) {
    root.visible = true
    const cu = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = cu.getLength(), k = Math.min(max - 1, Math.max(2, Math.ceil(L / paso)))
    for (let i = 0; i <= k; i++) {
      const t = i / k, p = cu.getPointAt(t), tg = cu.getTangentAt(t)
      if (parado) s.copy(up).addScaledVector(tg, -up.dot(tg)); else s.crossVectors(tg, up)
      if (s.lengthSq() < 0.04) { h.set(...lado); s.copy(h).addScaledVector(tg, -h.dot(tg)) } s.normalize(); n.crossVectors(s, tg).normalize()
      const d = t * L, v = d / fila; col.set(color(Math.floor(v)))
      for (const [j, m] of [[0, -1], [1, 1]]) { const q = (i * 2 + j) * 3; P[q] = p.x + s.x * m * ancho / 2; P[q + 1] = p.y + s.y * m * ancho / 2; P[q + 2] = p.z + s.z * m * ancho / 2; N[q] = n.x; N[q + 1] = n.y; N[q + 2] = n.z; C[q] = col.r; C[q + 1] = col.g; C[q + 2] = col.b; U[(i * 2 + j) * 2] = j * ancho / 0.25 / 4; U[(i * 2 + j) * 2 + 1] = v }
    }
    geo.setDrawRange(0, k * 6); for (const a of ['position', 'normal', 'uv', 'color']) geo.attributes[a].needsUpdate = true; geo.computeBoundingSphere()
  } }
}

/** Punto del cuello de un Classic (al frente, donde empieza la cola de la bufanda), en coordenadas del mundo. */
export function nudo(c) {
  if (!c.nudo) { c.nudo = new T.Object3D(); c.nudo.position.set(0.3, 1.75, 0.62); c.parts.torso.parent.add(c.nudo) }
  c.root.updateMatrixWorld(true); return c.nudo.getWorldPosition(new T.Vector3()).toArray()
}

// ---------------------------------------------------------------- muestra para primeros planos
const DIB = {   // dibujos en puntos de tejido (cada letra = un punto; '.' = fondo de la banda)
  pastel: ['.....y.....', '.....r.....', '...wwwww...', '..ppppppp..', '..pwpwpwp..', '..ppppppp..', '.ppppppppp.', '.pwpwpwpwp.', '.ppppppppp.'],
  sticky: ['...wwwww...', '..wwwwwww..', '.kkkwwwkkk.', '.kwkkkkkwk.', '.kkkwwwkkk.', '.wwwwwwwww.', '.wwkwwwkww.', '..wwkkkww..', '...wwwww...'],
}
const PAL = { y: '#ffd23a', r: '#ff5a2a', w: '#fbfaf4', p: '#ff8ab8', k: '#151518', b: '#2a7af2' }
/** Pedazo de bufanda de `ancho` de ancho, colgando hacia abajo desde su borde de arriba (frente +z).
 * pon({ filas: [{ c: '#hex', d: 'pastel' | 'sticky' (banda de 9 vueltas) }], n: vueltas tejidas (decimales = la vuelta que se está tejiendo) }) */
export function muestra(ancho = 1, puntos = 13) {
  const root = new T.Group(), cv = document.createElement('canvas'), PX = 40, MAX = 48; cv.width = puntos * PX; cv.height = Math.ceil(MAX * PX * 0.82); const g = cv.getContext('2d')
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const mat = new T.MeshStandardMaterial({ map: tx, roughness: 1, side: T.DoubleSide, transparent: true, alphaTest: 0.4 }), pl = new T.Mesh(new T.PlaneGeometry(1, 1), mat); pl.castShadow = true; root.add(pl)
  const ph = (ancho / puntos) * 0.82, punto = (x, y, w, h, c) => {
    for (const s of [-1, 1]) { g.save(); g.translate(x + w / 2 + s * w * 0.2, y + h / 2); g.rotate(-s * 0.55); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, w * 0.22, h * 0.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3; g.stroke(); g.restore() }
  }
  let key = ''
  return { root, pon({ filas = [], n = filas.length } = {}) {
    root.visible = true
    const vueltas = []; for (const f of filas) { if (f.d) DIB[f.d].forEach((r) => vueltas.push({ c: f.c, r })); else vueltas.push({ c: f.c }) }
    const tot = Math.min(vueltas.length, Math.max(0, n)), k = JSON.stringify([filas, Math.round(tot * 20)])
    const rows = Math.min(MAX, Math.ceil(tot))
    if (k !== key) {
      key = k; const RH = PX * 0.82; g.clearRect(0, 0, cv.width, cv.height)
      for (let i = 0; i < rows; i++) {
        const v = vueltas[i], hechos = i < Math.floor(tot) ? puntos : Math.floor((tot - i) * puntos), y = i * RH
        g.fillStyle = 'rgba(0,0,0,0)'
        for (let j = 0; j < hechos; j++) { const ch = v.r?.[j - Math.floor((puntos - 11) / 2)] ?? '.', c = ch === '.' || !PAL[ch] ? v.c : PAL[ch]; g.fillStyle = c; g.globalAlpha = 1; g.fillRect(j * PX, y + 2, PX, RH - 2); punto(j * PX, y, PX, RH, c) }
      }
      tx.needsUpdate = true
    }
    const h = Math.max(0.001, rows * ph); pl.scale.set(ancho, h, 1); pl.position.y = -h / 2; tx.repeat.set(1, Math.max(1, rows) / MAX); tx.offset.set(0, 1 - Math.max(1, rows) / MAX)
  } }
}

/** Agujas de tejer cruzadas (largo 2.4), punta hacia +x. */
export function agujas() {
  const g = new T.Group(), m = M('#c89a5a', { tex: 'wood', rug: 0.5 }), b = M('#d8463c', { rug: 0.4 })
  for (const s of [-1, 1]) { const a = new T.Group(); const c = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.4, 10), m); c.rotation.z = Math.PI / 2; a.add(c); const p = new T.Mesh(new T.ConeGeometry(0.035, 0.16, 10), m); p.rotation.z = -Math.PI / 2; p.position.x = 1.28; a.add(p); const k = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), b); k.position.x = -1.22; a.add(k); a.rotation.set(0, s * 0.18, s * 0.35); g.add(a) }
  return g
}
/** Taza con café (alto 0.7). */
export function taza(color = '#e8e0cc') {
  const g = new T.Group(), m = M(color, { rug: 0.4 }), o = new T.Mesh(new T.CylinderGeometry(0.32, 0.28, 0.7, 24), m); o.position.y = 0.35; o.castShadow = true; g.add(o)
  const a = new T.Mesh(new T.TorusGeometry(0.17, 0.05, 8, 20), m); a.position.set(0.36, 0.38, 0); g.add(a)
  const c = new T.Mesh(new T.CircleGeometry(0.28, 24), M('#5a3418', { rug: 0.2 })); c.rotation.x = -Math.PI / 2; c.position.y = 0.66; g.add(c); return g
}
/** Banca de madera de 6 de largo (asiento a y 1.6), frente +z. */
export function banca(largo = 6) {
  const g = new T.Group(), m = M('#9a6a3a', { tex: 'planks', rug: 0.8 }), h = M('#24262c', { metal: 0.4, rug: 0.5 })
  for (const x of [-largo / 2 + 0.4, largo / 2 - 0.4]) { caja(g, 0.2, 1.6, 1.4, h, x, 0, 0); caja(g, 0.2, 1.6, 0.2, h, x, 1.6, -0.7) }
  caja(g, largo, 0.2, 1.5, m, 0, 1.5, 0); caja(g, largo, 0.9, 0.18, m, 0, 2.1, -0.72); return g
}
/** Escuela con patio nevado: fachada de 34 x 13 en z -14 (frente +z), letrero ESCUELA, reja a los lados, bancas en el patio. */
export function escuela() {
  const root = new T.Group(), q = new T.Group(); root.add(q); const BL = '#f2ede2', pared = M('#d9a441', { tex: 'brick', rug: 0.9, rel: 0.5 })
  caja(q, 34, 13, 10, pared, 0, 0, -19, 5); caja(q, 35, 1, 11, M('#7a1f24'), 0, 13, -19); caja(q, 35, 0.6, 11, M(BL), 0, 6.4, -19)
  for (const x of [-12, -6, 6, 12]) for (const y of [2.4, 8.4]) { caja(q, 3.4, 3.4, 0.3, M(BL), x, y, -13.9); caja(q, 2.8, 2.8, 0.3, M('#7fa8c0', { rug: 0.15 }), x, y + 0.3, -13.8) }
  caja(q, 4.4, 6, 0.3, M(BL), 0, 0, -13.9); for (const x of [-1, 1]) caja(q, 1.8, 5.4, 0.3, M('#7a1f24'), x, 0, -13.75)
  for (const s of [-1, 1]) for (let z = -13; z < 30; z += 1.2) caja(q, 0.15, 3.2, 0.15, M('#24262c', { metal: 0.4 }), s * 24, 0, z)
  for (const s of [-1, 1]) for (const y of [1, 2.8]) caja(q, 0.12, 0.12, 43, M('#24262c', { metal: 0.4 }), s * 24, y, 8.5)
  fundir(q)
  const c = document.createElement('canvas'); c.width = 1200; c.height = 240; const g = c.getContext('2d'); g.fillStyle = '#7a1f24'; g.fillRect(0, 0, 1200, 240); g.fillStyle = '#fbf3dc'; g.font = '170px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ESCUELA', 600, 130)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const p = new T.Mesh(new T.PlaneGeometry(10, 2), new T.MeshStandardMaterial({ map: t, roughness: 0.8 })); p.position.set(0, 7.9, -13.7); root.add(p)
  for (const [x, z, r] of [[-15, 4, 0.5], [15, 2, -0.5]]) { const b = banca(); b.position.set(x, 0, z); b.rotation.y = r; root.add(b) }
  return { root }
}
/** Montón de bufanda enrollada en el piso (espiral), para la abuela. Devuelve puntos para tira(). */
export function espiral([x, y, z], vueltas = 5, R = 3.2) {
  const pts = []; for (let i = 0; i <= vueltas * 24; i++) { const a = i / 24 * Math.PI * 2, r = R * (1 - i / (vueltas * 24) * 0.6); pts.push([x + Math.cos(a) * r, y + 0.1 + i * 0.005, z + Math.sin(a) * r]) } return pts
}
export { cl }
