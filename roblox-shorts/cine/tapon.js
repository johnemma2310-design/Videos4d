// stick3DD (Capítulo 16): EL TAPÓN, el gigante de basura que sale del lago a devolverte lo que tiraste. Monstruo original nuestro.
// ~60 studs sobre el agua. Montaña de basura (latas, llantas, botellas, zapatos, una bici, un carrito) pegada con pelo mojado y lama;
// cara de coladera oxidada con un remolino de agua detrás; ~100 ojos de muñecos, botones y patitos de hule regados por el cuerpo;
// manos de guantes de hule amarillos inflados (brazos por IK); lengua de manguera verde; goteo de lodo y líneas de olor verdes.
// const P = tapon(); scene.add(P.root)
// P.pon({ pos, giro, t, sube: 0..1 (sale del agua), escala, boca: 0..1 (abre el hoyo de la coladera), remolino: vueltas/s, ojos: 0..1,
//         mira: [x,y,z] mundo (a dónde voltean los ojos), manoI, manoD: [x,y,z] mundo, abreI, abreD: 0..1 (dedos), lengua: 0..1,
//         goteo: 0..1, olor: 0..1, inclina: grados (se agacha hacia +z), tiembla: 0..1, triste: 0..1 (párpados caídos), luz: 0..1 })
// basura(n, R, seed) = montón de basura suelta (para el fondo del lago y la orilla). chico() = El Tapón del tamaño de un patito.
// remolinoTx() = textura de agua girando (para la coladera, el lavabo y el lago).
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, mez, suave } from './nucleo.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bici } from './comida.js'
const V = (a) => new T.Vector3(...a)
let Y = null, Z = null
const ejes = () => { if (!Y) { Y = new T.Vector3(0, 1, 0); Z = new T.Vector3(0, 0, 1) } }

function canvasTx(w, h, pinta, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t
}
/** Lodo con lama: café verdoso con manchas, vetas y brillos mojados. */
function lodoTx(seed = 41) {
  return canvasTx(1024, 512, (g, w, h) => {
    const r = azar(seed); g.fillStyle = '#4a4a2c'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, R = 10 + r() * 70, q = g.createRadialGradient(x, y, 0, x, y, R), k = r(), col = k < 0.35 ? '58,74,30' : k < 0.6 ? '92,70,40' : k < 0.8 ? '40,40,26' : '120,140,60'; q.addColorStop(0, `rgba(${col},0.35)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
    g.strokeStyle = 'rgba(30,34,18,0.5)'; g.lineCap = 'round'; for (let i = 0; i < 300; i++) { let x = r() * w, y = r() * h; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 30; y += 6 + r() * 18; g.lineTo(x, y) } g.stroke() }
  }, [2, 1])
}
/** Agua girando hacia un hoyo (espiral), para la coladera, el lavabo y el remolino del lago. */
export function remolinoTx(c1 = '#2e5a50', c2 = '#9fd0c0') {
  return canvasTx(512, 512, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2)
    for (let b = 0; b < 7; b++) { g.beginPath(); for (let i = 0; i < 160; i++) { const k = i / 160, a = b / 7 * Math.PI * 2 + k * 9, R = 12 + k * 250; g.lineTo(Math.cos(a) * R, Math.sin(a) * R) } g.strokeStyle = c2; g.globalAlpha = 0.45; g.lineWidth = 10; g.stroke(); g.globalAlpha = 0.2; g.lineWidth = 26; g.stroke() }
    g.globalAlpha = 1; const q = g.createRadialGradient(0, 0, 0, 0, 0, 90); q.addColorStop(0, 'rgba(0,0,0,0.95)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-90, -90, 180, 180)
  })
}
/** Esfera abollada. */
function bulto(rx, ry, rz, seed, amp = 1) {
  const g = new T.SphereGeometry(1, 72, 48), p = g.attributes.position, r = azar(seed), f = [r() * 6, r() * 6, r() * 6, r() * 6]
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + amp * (0.07 * Math.sin(y * 7 + f[0]) + 0.05 * Math.sin(x * 6 + z * 5 + f[1]) + 0.04 * Math.sin(z * 13 + f[2]) + 0.03 * Math.sin(x * 17 + y * 11 + f[3])); p.setXYZ(i, x * rx * n, y * ry * n, z * rz * n) }
  g.computeVertexNormals(); return g
}

// ------------------------------------------------------------------ piezas de basura (geometrías compartidas)
const GEO = {}
function geos() {
  if (GEO.lata) return GEO
  GEO.lata = new T.CylinderGeometry(0.55, 0.55, 1.6, 16); GEO.llanta = new T.TorusGeometry(1.5, 0.62, 10, 22); GEO.botella = mergeGeometries([new T.CylinderGeometry(0.45, 0.45, 1.8, 14).translate(0, 0, 0), new T.CylinderGeometry(0.18, 0.4, 0.7, 12).translate(0, 1.25, 0)])
  GEO.zapato = new T.BoxGeometry(0.9, 0.7, 2.1); GEO.bolsa = new T.IcosahedronGeometry(1.3, 1); GEO.caja = new T.BoxGeometry(1.6, 1.2, 1.4); GEO.tapa = new T.CylinderGeometry(0.4, 0.4, 0.12, 14)
  return GEO
}
const COLLATA = ['#c4262c', '#c4c8cc', '#2f6fb0', '#f2c230', '#3a9a4a', '#e8e8e8'], COLBOT = ['#3a8a4a', '#a8d0e8', '#6a3a1a', '#d8e8f0']
/** Pone basura sobre una superficie: pts = [[pos, normal], ...]. Devuelve un grupo con InstancedMesh por tipo. */
function regar(pts, seed, escala = 1) {
  ejes()
  const G = geos(), r = azar(seed), root = new T.Group(), o = new T.Object3D()
  const tipos = [['lata', 0.36, () => M(COLLATA[Math.floor(r() * COLLATA.length)], { metal: 0.55, rug: 0.35 })], ['botella', 0.2, () => M(COLBOT[Math.floor(r() * COLBOT.length)], { rug: 0.12, vidrio: 0.75 })], ['llanta', 0.1, () => M('#1a1a1c', { rug: 0.7 })], ['zapato', 0.1, () => M(['#5a3a24', '#d8d8d8', '#2a4a8a'][Math.floor(r() * 3)], { rug: 0.8 })], ['bolsa', 0.12, () => M(['#1c1c20', '#e8e4dc', '#3a6a3a'][Math.floor(r() * 3)], { rug: 0.3 })], ['caja', 0.12, () => M('#9a7a4a', { rug: 0.95 })]]
  const cub = new Map()
  for (const [p, n] of pts) {
    let k = r(), t = tipos[0]; for (const q of tipos) { if (k < q[1]) { t = q; break } k -= q[1] }
    const m = t[2](), key = t[0] + '|' + m.uuid; if (!cub.has(key)) cub.set(key, { g: G[t[0]], m, l: [] })
    o.position.copy(p).addScaledVector(n, -0.2 * escala); o.quaternion.setFromUnitVectors(Y, n); o.rotateX((r() - 0.5) * 2.4); o.rotateZ((r() - 0.5) * 2.4); o.rotateY(r() * 6); o.scale.setScalar(escala * (0.8 + r() * 0.6)); o.updateMatrix(); cub.get(key).l.push(o.matrix.clone())
  }
  for (const { g, m, l } of cub.values()) { const im = new T.InstancedMesh(g, m, l.length); l.forEach((x, i) => im.setMatrixAt(i, x)); im.castShadow = im.receiveShadow = true; root.add(im) }
  return root
}
/** Puntos sobre un elipsoide (con normal), sólo de la mitad de arriba si arriba = true. */
function puntos(n, [rx, ry, rz], [cx, cy, cz], seed, { ymin = -1, frente = -1 } = {}) {
  const r = azar(seed), out = []
  while (out.length < n) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), d = [s * Math.cos(a), u, s * Math.sin(a)]; if (d[1] < ymin || d[2] < frente) continue; const p = new T.Vector3(cx + d[0] * rx, cy + d[1] * ry, cz + d[2] * rz), nn = new T.Vector3(d[0] / rx, d[1] / ry, d[2] / rz).normalize(); out.push([p, nn]) }
  return out
}
/** Montón de basura suelta en el piso (centro en el origen, altura ~R/2). */
export function basura(n = 220, R = 6, seed = 5, escala = 1) {
  const root = new T.Group(), b = new T.Mesh(bulto(R, R * 0.42, R, seed, 0.6), M('#4a4030', { tex: 'mud', rug: 0.7 })); b.castShadow = b.receiveShadow = true; root.add(b)
  root.add(regar(puntos(n, [R, R * 0.42, R], [0, 0, 0], seed + 1, { ymin: -0.05 }), seed + 2, escala)); return root
}

// ------------------------------------------------------------------ ojos: muñeca (azul o café, con pestañas), botón y patito de hule
function ojoMuneca(R, iris, pest) {
  const g = new T.Group(), bola = new T.Group(); g.add(bola)
  const b = new T.Mesh(new T.SphereGeometry(R, 22, 16), M('#f4f0e8', { rug: 0.18 })); bola.add(b)
  const ir = new T.Mesh(new T.CircleGeometry(R * 0.55, 24), M(iris, { rug: 0.2, luz: iris, k: 0.15 })); ir.position.z = R * 0.995; bola.add(ir)
  const pu = new T.Mesh(new T.CircleGeometry(R * 0.26, 18), M('#060606', { rug: 0.1 })); pu.position.z = R * 1.0; bola.add(pu)
  const br = new T.Mesh(new T.CircleGeometry(R * 0.1, 10), M('#ffffff', { luz: '#ffffff', k: 0.6 })); br.position.set(R * 0.18, R * 0.2, R * 1.005); bola.add(br)
  const par = new T.Mesh(new T.SphereGeometry(R * 1.08, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#e8c8b0', { rug: 0.5 })); par.rotation.x = -Math.PI / 2 + 0.2; g.add(par)   // párpado de arriba
  if (pest) for (let i = -2; i <= 2; i++) { const p = new T.Mesh(new T.BoxGeometry(R * 0.08, R * 0.5, R * 0.05), M('#0a0808')); p.position.set(i * R * 0.3, R * 1.1, R * 0.5); p.rotation.z = -i * 0.25; par.add(p) }
  return { g, bola, par, tipo: 0 }
}
function ojoBoton(R) {
  const g = new T.Group(), bola = new T.Group(); g.add(bola)
  const d = new T.Mesh(new T.CylinderGeometry(R, R, R * 0.3, 24), M('#141416', { rug: 0.3 })); d.rotation.x = Math.PI / 2; bola.add(d)
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = new T.Mesh(new T.CircleGeometry(R * 0.12, 10), M('#3a3a40')); h.position.set(x * R * 0.28, y * R * 0.28, R * 0.16); bola.add(h) }
  return { g, bola, par: null, tipo: 1 }
}
function patito(R) {
  const g = new T.Group(), bola = new T.Group(); g.add(bola); const am = M('#ffd21e', { rug: 0.3 })
  const c = new T.Mesh(new T.SphereGeometry(R, 20, 14), am); bola.add(c)
  const pico = new T.Mesh(new T.SphereGeometry(R * 0.45, 14, 10), M('#ff7a1a', { rug: 0.35 })); pico.scale.set(1.2, 0.45, 1); pico.position.set(0, -R * 0.15, R * 0.95); bola.add(pico)
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(R * 0.14, 10, 8), M('#0a0a0a')); o.position.set(s * R * 0.38, R * 0.3, R * 0.85); bola.add(o) }
  return { g, bola, par: null, tipo: 2 }
}

// ------------------------------------------------------------------ guante de hule amarillo inflado (la palma mira a -y; los dedos a +z)
function guante(e = 1) {
  ejes()
  const hule = M('#f2c81e', { rug: 0.32, metal: 0.02 }), root = new T.Group()
  const palma = new T.Mesh(bulto(3.6 * e, 1.7 * e, 3.4 * e, 71, 0.4), hule); palma.castShadow = true; root.add(palma)
  const puno = new T.Mesh(new T.CylinderGeometry(3.0 * e, 3.9 * e, 4.6 * e, 24, 1, true), M('#f2c81e', { rug: 0.32, lado: 1 })); puno.rotation.x = Math.PI / 2; puno.position.z = -4.4 * e; puno.castShadow = true; root.add(puno)
  const aro = new T.Mesh(new T.TorusGeometry(3.9 * e, 0.4 * e, 10, 32), hule); aro.position.z = -6.6 * e; root.add(aro)
  const dedos = [-2.4, -0.8, 0.8, 2.4].map((x, i) => {
    const a = new T.Group(); a.position.set(x * e, 0, 2.8 * e); root.add(a); const L1 = [4.2, 5, 4.8, 3.8][i] * e
    const s1 = new T.Mesh(new T.CapsuleGeometry(0.95 * e, L1, 6, 14), hule); s1.rotation.x = Math.PI / 2; s1.position.z = L1 / 2; s1.castShadow = true; a.add(s1)
    const b = new T.Group(); b.position.z = L1; a.add(b); const s2 = new T.Mesh(new T.CapsuleGeometry(0.85 * e, L1 * 0.8, 6, 14), hule); s2.rotation.x = Math.PI / 2; s2.position.z = L1 * 0.4; s2.castShadow = true; b.add(s2)
    return { a, b }
  })
  const pul = new T.Group(); pul.position.set(-3.2 * e, -0.3 * e, 0.6 * e); pul.rotation.y = -0.9; root.add(pul); const sp = new T.Mesh(new T.CapsuleGeometry(1.0 * e, 3.6 * e, 6, 14), hule); sp.rotation.x = Math.PI / 2; sp.position.z = 1.8 * e; sp.castShadow = true; pul.add(sp)
  return { root, dedos, pul, abre(k, t = 0) { for (const [i, d] of dedos.entries()) { const c = mez(1.25, 0.05, k) + Math.sin(t * 1.3 + i) * 0.04; d.a.rotation.x = c * 0.7; d.b.rotation.x = c * 0.9; d.a.rotation.y = (i - 1.5) * mez(0.02, 0.16, k) } pul.rotation.x = mez(0.9, 0.1, k) } }
}

/** Pelo mojado colgando: tiras que caen desde puntos de la superficie (una sola malla). */
function pelo(pts, seed, largo = [5, 16], r0 = 0.32) {
  const r = azar(seed), gs = []
  for (const [p, n] of pts) {
    const L = largo[0] + r() * (largo[1] - largo[0]), a = p.clone(), sale = n.clone().multiplyScalar(1.6), q1 = a.clone().add(sale).add(new T.Vector3((r() - 0.5) * 1.2, -L * 0.15, (r() - 0.5) * 1.2)), q2 = q1.clone().add(new T.Vector3((r() - 0.5) * 2.2, -L * 0.45, (r() - 0.5) * 2.2)), q3 = q2.clone().add(new T.Vector3((r() - 0.5) * 1.6, -L * 0.4, (r() - 0.5) * 1.6).addScaledVector(n, -0.6))
    gs.push(new T.TubeGeometry(new T.CatmullRomCurve3([a, q1, q2, q3]), 14, r0 * (0.5 + r() * 0.9), 5))
  }
  const o = new T.Mesh(mergeGeometries(gs), new T.MeshStandardMaterial({ color: '#1e2a12', roughness: 0.12, metalness: 0.2, emissive: '#0a1206', emissiveIntensity: 0.3 })); o.castShadow = true; return o
}

export function tapon() {
  ejes()
  const cara0 = (p) => p.z > 4 && Math.abs(p.x) < 11 && p.y > 28 && p.y < 50
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo)
  const lodo = new T.MeshStandardMaterial({ map: lodoTx(), roughness: 0.3, metalness: 0.08, normalMap: M('#fff', { tex: 'mud', liso: 1 }).normalMap, normalScale: new T.Vector2(1.2, 1.2) })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  // el cuerpo: montaña (hombros anchos, cabeza baja), con un cuello que se agacha
  const piv = new T.Group(); piv.position.set(0, 8, 0); cuerpo.add(piv); const B = new T.Group(); B.position.set(0, -8, 0); piv.add(B)
  add(B, bulto(19, 26, 15, 3), lodo, 0, 18, 0)                       // tronco (la mitad de abajo queda bajo el agua)
  add(B, bulto(15, 12, 12, 5), lodo, 0, 42, 2)                       // cabeza-hombros
  for (const s of [-1, 1]) add(B, bulto(9, 8, 9, 7 + s), lodo, s * 17, 35, 0)   // hombros
  B.add(regar(puntos(760, [19, 26, 15], [0, 18, 0], 11, { ymin: -0.2 }), 12, 1.9))
  B.add(regar(puntos(300, [15, 12, 12], [0, 42, 2], 13, { ymin: -0.3 }).filter(([p]) => !cara0(p)), 14, 1.6))
  for (const s of [-1, 1]) B.add(regar(puntos(150, [9, 8, 9], [s * 17, 35, 0], 15 + s, {}), 16 + s, 1.6))
  // cosas grandes pegadas: una bici, un carrito de súper, un paraguas roto, una llanta grande
  { const bi = bici(); bi.scale.setScalar(2.6); bi.position.set(-12, 26, 11); bi.rotation.set(0.4, 0.6, 0.9); B.add(bi)
    const ca = new T.Group(), al = M('#b8bcc4', { metal: 0.8, rug: 0.3 }); for (const [w, h, d, x, y, z] of [[4, 0.2, 3, 0, 0, 0], [4, 2.6, 0.2, 0, 1.3, 1.5], [4, 2.6, 0.2, 0, 1.3, -1.5], [0.2, 2.6, 3, 2, 1.3, 0], [0.2, 2.6, 3, -2, 1.3, 0], [0.15, 0.15, 3, -2.6, 2.8, 0]]) add(ca, new T.BoxGeometry(w, h, d), al, x, y, z); ca.position.set(13, 14, 11); ca.rotation.set(-0.3, -0.5, 0.5); B.add(ca)
    const pa = new T.Group(); add(pa, new T.ConeGeometry(4.5, 2.2, 8, 1, true), M('#2a2a8a', { rug: 0.6, lado: 1 }), 0, 0, 0); add(pa, new T.CylinderGeometry(0.15, 0.15, 6, 8), M('#222'), 0, -2.6, 0); pa.position.set(10, 47, -3); pa.rotation.set(0.6, 0, -0.7); B.add(pa)
    const ll = add(B, new T.TorusGeometry(3.4, 1.3, 12, 28), M('#151517', { rug: 0.7 }), -8, 50, -1); ll.rotation.set(1.2, 0.3, 0.4) }
  // pelo mojado y lama colgando de la cabeza, los hombros y el pecho
  B.add(pelo(puntos(300, [15, 12, 12], [0, 42, 2], 21, { ymin: 0.0 }).filter(([p]) => !cara0(p)), 22, [6, 22], 0.2))
  for (const s of [-1, 1]) B.add(pelo(puntos(90, [9, 8, 9], [s * 17, 35, 0], 23 + s, { ymin: 0.1 }), 24 + s, [6, 18], 0.2))
  B.add(pelo(puntos(200, [19, 26, 15], [0, 18, 0], 26, { ymin: 0.15 }), 27, [4, 14], 0.17))
  // la cara: coladera oxidada (rejilla con ranuras) y un remolino de agua detrás que gira
  const cara = new T.Group(); cara.position.set(0, 39, 14.2); B.add(cara)
  const rejTx = canvasTx(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); const q = g.createRadialGradient(0, 0, 40, 0, 0, 250); q.addColorStop(0, '#9a5a2a'); q.addColorStop(0.6, '#7a4220'); q.addColorStop(1, '#5a2e14'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill()
    const r = azar(5); for (let i = 0; i < 160; i++) { const a = r() * 7, R = r() * 240; g.fillStyle = `rgba(${r() < 0.5 ? '200,110,40' : '60,30,14'},0.35)`; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, 4 + r() * 16, 0, 7); g.fill() }
    g.globalCompositeOperation = 'destination-out'
    for (let a = 0; a < 16; a++) { g.save(); g.rotate(a / 16 * Math.PI * 2); g.beginPath(); g.roundRect(70, -13, 150, 26, 13); g.fill(); g.restore() }
    g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill()
  })
  rejTx.wrapS = rejTx.wrapT = T.ClampToEdgeWrapping
  const rej = new T.Mesh(new T.CircleGeometry(8, 48), new T.MeshStandardMaterial({ map: rejTx, transparent: true, alphaTest: 0.5, roughness: 0.55, metalness: 0.6, side: T.DoubleSide })); rej.position.z = 0.4; rej.castShadow = true; cara.add(rej)
  const marco = add(cara, new T.TorusGeometry(8.1, 0.75, 14, 48), M('#6a3a1c', { metal: 0.6, rug: 0.5 }), 0, 0, 0.3)
  const remTx = remolinoTx('#223f38', '#8fc4b2'); remTx.center.set(0.5, 0.5); remTx.wrapS = remTx.wrapT = T.ClampToEdgeWrapping
  const rem = new T.Mesh(new T.CircleGeometry(7.9, 48), new T.MeshStandardMaterial({ map: remTx, emissiveMap: remTx, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.05, metalness: 0.2 })); rem.position.z = -0.2; cara.add(rem)
  const hoyo = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: '#020302' })); hoyo.position.z = 0.0; cara.add(hoyo)
  const luzC = new T.PointLight('#7affc0', 0, 30, 1.6); luzC.position.set(0, 0, 3); cara.add(luzC)
  // lengua de manguera verde con boquilla de latón
  const mangM = M('#2f8a3a', { rug: 0.35 }), lengua = new T.Mesh(new T.BufferGeometry(), mangM), boq = new T.Mesh(new T.CylinderGeometry(0.45, 0.7, 1.6, 14), M('#c8963c', { metal: 0.7, rug: 0.3 })); lengua.frustumCulled = false; B.add(lengua, boq)
  // ~100 ojos regados: muchos en la cabeza, el resto por el pecho y los hombros
  const ojos = [], rO = azar(33)
  const sitios = [...puntos(46, [15.3, 12.3, 12.3], [0, 42, 2], 34, { frente: 0.15 }), ...puntos(40, [19.3, 26.3, 15.3], [0, 18, 0], 35, { frente: 0.25, ymin: 0.15 }), ...puntos(16, [9.3, 8.3, 9.3], [17, 35, 0], 36, { frente: -0.2 }), ...puntos(16, [9.3, 8.3, 9.3], [-17, 35, 0], 37, { frente: -0.2 })]
  for (const [p, n] of sitios) {
    if (Math.hypot(p.x - cara.position.x, p.y - cara.position.y) < 9.5 && p.z > 8) continue   // no tapar la coladera
    const k = rO(), R = 0.7 + rO() * 1.5, o = k < 0.55 ? ojoMuneca(R, rO() < 0.6 ? '#3a7ad8' : '#6a3a1a', rO() < 0.6) : k < 0.8 ? ojoBoton(R) : patito(R * 1.1)
    o.g.position.copy(p).addScaledVector(n, R * 0.35); o.g.quaternion.setFromUnitVectors(Z, n); B.add(o.g); o.n = n; o.f = rO() * 20; o.v = 0.3 + rO() * 0.6; o.R = R; ojos.push(o)
  }
  // goteo de lodo: gotas que caen del cuerpo
  const goM = new T.MeshStandardMaterial({ color: '#4a5a2a', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85 }), NG = 90, gotas = new T.InstancedMesh(new T.SphereGeometry(0.35, 8, 6), goM, NG), gP = puntos(NG, [17, 24, 14], [0, 22, 0], 44, { ymin: -0.1 }), rG = azar(45), gV = gP.map(() => [0.6 + rG() * 1.2, rG() * 5]); gotas.frustumCulled = false; B.add(gotas)
  // líneas de olor (sprites verdes que suben)
  const olTx = canvasTx(64, 256, (g, w, h) => { g.strokeStyle = 'rgba(150,220,90,0.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let y = 10; y < h - 10; y += 4) g.lineTo(w / 2 + Math.sin(y / 18) * 16, h - y); g.stroke() }), olor = Array.from({ length: 12 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: olTx, transparent: true, depthWrite: false })); s.scale.set(2.4, 9, 1); B.add(s); return { s, x: (i / 11 - 0.5) * 34, z: 4 + (i % 3) * 3, f: i * 0.37 } })
  // brazos: hombro → codo → guante, de cuerda de basura y pelo
  const brazoM = lodo, seg = (r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 18), brazoM); o.geometry.translate(0, 0.5, 0); return o }
  const brazos = [-1, 1].map((s) => { const gu = guante(1); root.add(gu.root); return { s, sup: seg(4.2, 3.4), inf: seg(3.4, 2.8), codo: add(root, new T.SphereGeometry(4, 16, 12), brazoM), gu } })
  // ondas en el agua alrededor del cuerpo
  const ondM = new T.MeshBasicMaterial({ color: '#d8f0e8', transparent: true, opacity: 0.5, depthWrite: false }), ondas = [0, 1, 2].map(() => { const o = new T.Mesh(new T.RingGeometry(0.92, 1, 64), ondM.clone()); o.rotation.x = -Math.PI / 2; root.add(o); return o })
  const tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  const mt = new T.Matrix4(), q0 = new T.Quaternion(), sc = new T.Vector3(1, 1, 1), tmp = new T.Vector3()
  return { root, cara, brazos, ojos,
    pon({ pos = [0, 0, 0], giro = 0, t = 0, sube = 1, escala = 1, boca = 0.2, remolino = 0.35, ojos: oj = 1, mira = null, manoI = null, manoD = null, abreI = 0.5, abreD = 0.5, lengua: le = 0, goteo = 1, olor: ol = 0, inclina = 0, tiembla = 0, triste = 0, luz = 0 }) {
      root.visible = true; root.scale.setScalar(escala); root.position.set(pos[0], pos[1] + mez(-75, 0, suave(sube)) * escala, pos[2]); root.rotation.y = giro * Math.PI / 180
      const res = Math.sin(t * 0.7) * 0.6, tb = tiembla * Math.sin(t * 41) * 0.5
      cuerpo.position.set(tb, res, 0); cuerpo.rotation.z = Math.sin(t * 0.5) * 0.02; piv.rotation.x = inclina * Math.PI / 180
      // la coladera: el remolino gira y el hoyo se abre
      remTx.rotation = -t * remolino * Math.PI * 2; hoyo.scale.setScalar(mez(0.6, 4.6, cl(boca))); luzC.intensity = luz * 22; rem.material.emissiveIntensity = 0.15 + luz * 0.25
      // ojos: parpadean a destiempo, voltean a "mira" y se cierran con ojos < 1
      root.updateMatrixWorld(true)
      const objetivo = mira ? V(mira) : null
      for (const o of ojos) {
        const pp = Math.sin(t * o.v * 2.2 + o.f), cierra = o.tipo === 0 && pp > 0.95 ? (pp - 0.95) / 0.05 : 0, ab = cl(oj * 1.3 - (o.f % 1) * 0.3)
        if (o.tipo === 0) { o.par.rotation.x = -Math.PI / 2 + 0.2 + mez(1.35, 0, ab) * (1 - cierra) + cierra * 1.35 + triste * 0.55; o.bola.visible = true }
        else { o.bola.scale.setScalar(Math.max(0.05, ab)); o.bola.rotation.z = o.tipo === 2 ? Math.sin(t * 2 + o.f) * 0.15 : 0 }
        if (objetivo && o.tipo !== 1) { const w = o.g.getWorldPosition(tmp); o.bola.quaternion.setFromRotationMatrix(mt.lookAt(objetivo, w, Y)); o.bola.quaternion.premultiply(o.g.getWorldQuaternion(q0).invert()) } else o.bola.quaternion.identity()
      }
      // goteo
      for (let i = 0; i < NG; i++) { const [p] = gP[i], [v, f] = gV[i], k = ((t * v + f) % 2.2) / 2.2, y = p.y - k * k * 40; tmp.set(p.x, y, p.z + 1); const s = goteo * (y > -2 ? 1 : 0) * (0.7 + 0.6 * k); sc.set(s * 0.8, s * (1 + k * 2), s * 0.8); mt.compose(tmp, q0.identity(), sc); gotas.setMatrixAt(i, mt) } gotas.instanceMatrix.needsUpdate = true
      for (const e of olor) { const k = ((t * 0.25 + e.f) % 1); e.s.position.set(e.x + Math.sin(t + e.f * 9) * 1.5, 54 + k * 16, e.z); e.s.material.opacity = ol * Math.sin(k * Math.PI) * 0.9; e.s.visible = ol > 0.01 }
      // lengua de manguera
      lengua.visible = boq.visible = le > 0.02
      if (lengua.visible) { const a = cara.position.clone().add(new T.Vector3(0, 0, 1)), L = le * 22, pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(new T.Vector3(Math.sin(k * 6 + t * 2) * 2.5 * k, -k * L * 0.55 + Math.sin(k * 4 + t * 1.6) * 1.5, k * L)) } pts.forEach((p) => p.add(a)); const cur = new T.CatmullRomCurve3(pts); lengua.geometry.dispose(); lengua.geometry = new T.TubeGeometry(cur, 48, 0.65, 10); boq.position.copy(pts[24]); boq.quaternion.setFromUnitVectors(Y, cur.getTangent(1)) }
      // brazos por IK
      root.updateMatrixWorld(true)
      for (const b of brazos) {
        const h = root.worldToLocal(B.localToWorld(new T.Vector3(b.s * 20, 36, 2))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 27, 3.5, 12), d = m.clone().sub(h), l = Math.min(d.length(), 54); if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
        const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 1, 0.5, -0.6).normalize().multiplyScalar(Math.sqrt(Math.max(0, 27.5 ** 2 - l * l / 4))))
        tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, m)
        const dir = m.clone().sub(codo).normalize(); b.gu.root.position.copy(m).addScaledVector(dir, 3); b.gu.root.quaternion.setFromUnitVectors(Z, dir); b.gu.root.rotateZ(b.s * -0.3); b.gu.abre(b.s < 0 ? abreI : abreD, t)
      }
      // ondas
      ondas.forEach((o, i) => { const k = ((t * 0.35 + i / 3) % 1); o.visible = sube > 0.05; o.position.set(0, (-mez(-75, 0, suave(sube))) + 0.15, 0); o.scale.setScalar(20 + k * 30); o.material.opacity = (1 - k) * 0.5 })
    } }
}

/** El Tapón chiquito (del tamaño de un patito, ~1.6 de alto): coladera de cara, dos ojos de botón, guantecitos. pon({ pos, giro, t, saluda: 0..1, salta: 0..1 }) */
export function chico() {
  ejes()
  const root = new T.Group(), cu = new T.Group(); root.add(cu)
  const lodo = M('#5a5a32', { tex: 'mud', rug: 0.35 }), cuerpo = new T.Mesh(bulto(0.8, 0.7, 0.7, 9, 0.6), lodo); cuerpo.position.y = 0.7; cuerpo.castShadow = true; cu.add(cuerpo)
  cu.add(Object.assign(regar(puntos(14, [0.8, 0.7, 0.7], [0, 0.7, 0], 3, { ymin: 0.1 }), 4, 0.22), {}))
  const cara = new T.Group(); cara.position.set(0, 0.85, 0.62); cu.add(cara)
  const disco = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.08, 24), M('#8a4e24', { metal: 0.6, rug: 0.5 })); disco.rotation.x = Math.PI / 2; cara.add(disco)
  for (let a = 0; a < 8; a++) { const s = new T.Mesh(new T.BoxGeometry(0.26, 0.05, 0.02), M('#1a0e06')); s.position.set(Math.cos(a / 8 * 6.283) * 0.24, Math.sin(a / 8 * 6.283) * 0.24, 0.05); s.rotation.z = a / 8 * 6.283; cara.add(s) }
  for (const s of [-1, 1]) { const o = ojoBoton(0.16); o.g.position.set(s * 0.32, 0.62, 0.36); o.g.scale.set(1, 1.15, 1); cu.add(o.g); const b = new T.Mesh(new T.CircleGeometry(0.04, 8), M('#ffffff', { luz: '#ffffff', k: 0.5 })); b.position.set(0.05, 0.05, 0.05); o.bola.add(b) }
  const manos = [-1, 1].map((s) => { const g = guante(0.11); g.root.position.set(s * 0.85, 0.65, 0.15); g.root.rotation.set(-0.6, s * 0.7, 0); cu.add(g.root); return g })
  const pelo1 = pelo(puntos(16, [0.8, 0.7, 0.7], [0, 0.7, 0], 7, { ymin: 0.5 }), 8, [0.3, 0.7], 0.035); cu.add(pelo1)
  return { root, pon({ pos = [0, 0, 0], giro = 0, t = 0, saluda = 0, salta = 0 }) {
    root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; cu.position.y = Math.abs(Math.sin(t * 5)) * 0.25 * salta; cu.rotation.z = Math.sin(t * 3) * 0.06
    manos[1].root.rotation.set(-0.6 - saluda * 1.6, 0.7, Math.sin(t * 9) * 0.5 * saluda); manos[1].root.position.y = 0.65 + saluda * 0.5; manos[0].abre(0.8, t); manos[1].abre(1, t)
  } }
}
/** Guante de hule suelto (para el dedo que sale de la coladera del lavabo). */
export const guanteSuelto = guante
