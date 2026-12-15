// stick3DD (Capítulo 18): EL ASCENSORISTA, el que te sube a tu piso. Monstruo original nuestro (mismo esqueleto que el Relojero y el Pastelero).
// Cara = indicador de pisos de latón: medio círculo con los números 1–13, una AGUJA dorada que sale como nariz y apunta al piso,
// dos ojos de pozo negro y una sonrisa de reja de acordeón que se abre en dientes de reja. Arriba, flechas ▲▼ que se prenden
// y un gorrito de botones. Uniforme rojo de botones dorados, charreteras, cuello de acordeón y brazos de reja con guantes blancos.
// const A = ascensorista(); scene.add(A.root)
// A.pon({ pos, giro, cabeza:[x,y,z] (mundo), mira:[x,y,z], boca:0..1 (dientes de reja), piso:1..14 (aguja), baja:0..1 (flecha ▼ roja),
//         manoI, manoD, inclina, ladeo, paso, t, lupe: true (el 7 ya tiene la cara de Lupe), catorce: true (aparece el 14) })
// dial() = solo la carátula (para el indicador del vestíbulo): { root, pon({ piso, rojo, lupe, catorce }) }
import { T } from '../lib/blocky/index.js'
import { M, azar, cl } from './nucleo.js'
const V = (a) => new T.Vector3(...a), ORO = '#d6a93a', ROJO = '#a8141c'

// ---------- texturas ----------
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t } }
const ang = (n) => Math.PI - (n - 1) / 12 * Math.PI   // piso 1 a la izquierda, 13 a la derecha; 14 se pasa de la raya
function laton(g, W, H, seed = 3) {
  const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#5a3c0a'); q.addColorStop(0.45, '#a87a22'); q.addColorStop(0.6, '#c89a40'); q.addColorStop(1, '#4a3008'); g.fillStyle = q; g.fillRect(0, 0, W, H)
  const r = azar(seed); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,36,6,${0.05 + r() * 0.12})`; g.beginPath(); g.arc(r() * W, r() * H, 4 + r() * 26, 0, 7); g.fill() }   // pátina
}
function lupita(g, x, y, R) {   // carita de Lupe pintada sobre el número 7
  g.fillStyle = '#e8b48a'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(x, y - R * 0.2, R * 1.05, Math.PI, 0); g.fill(); g.fillRect(x - R * 1.05, y - R * 0.2, R * 0.35, R * 1.3); g.fillRect(x + R * 0.7, y - R * 0.2, R * 0.35, R * 1.3)
  g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * R * 0.35, y + R * 0.15, R * 0.12, 0, 7); g.fill() } g.lineWidth = R * 0.1; g.strokeStyle = '#111'; g.beginPath(); g.arc(x, y + R * 0.45, R * 0.18, Math.PI, 0); g.stroke()   // boca de susto
}
// carátula del indicador: placa crema con los pisos en arco; cx, cy = pivote de la aguja; R = radio de los números
function caratula(g, cx, cy, R, { rojo = false, lupe = false, catorce = false } = {}) {
  g.save(); g.fillStyle = '#e6dabc'; g.strokeStyle = '#3a2808'; g.lineWidth = R * 0.05; g.beginPath(); g.arc(cx, cy, R * 1.28, Math.PI, 0); g.closePath(); g.fill(); g.stroke()
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(R * 0.2)}px Georgia, serif`
  for (let n = 1; n <= 13; n++) { const a = ang(n), x = cx + Math.cos(a) * R, y = cy - Math.sin(a) * R; g.fillStyle = rojo && n === 7 ? '#c0141c' : '#1c1408'; g.fillText(String(n), x, y); g.fillRect(cx + Math.cos(a) * R * 1.13 - 2, cy - Math.sin(a) * R * 1.13 - 2, 5, 5)
    if (n === 7 && lupe) lupita(g, x, y - R * 0.02, R * 0.12) }
  if (catorce) { const a = ang(14), x = cx + Math.cos(a) * R * 1.02, y = cy - Math.sin(a) * R * 1.02; g.fillStyle = '#d0141c'; g.font = `700 ${Math.round(R * 0.22)}px Georgia, serif`; g.fillText('14', x, y); g.strokeStyle = 'rgba(208,20,28,0.8)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - R * 0.16 + i * 7, y - R * 0.14); g.lineTo(x - R * 0.2 + i * 9, y + R * 0.16); g.stroke() } }
  g.restore()
}
function cara(g, W, H, o) {
  laton(g, W, H, 11)
  const cx = W / 2, cy = H * 0.46, R = W * 0.3
  caratula(g, cx, cy, R, o)
  g.fillStyle = '#3a2808'; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, 7); g.fill()
  for (const s of [-1, 1]) {   // ojos de pozo negro bajo la carátula, que escurren óxido
    const x = cx + s * W * 0.25, y = H * 0.6
    for (const [dx, l, w] of [[-14, 90, 8], [8, 150, 12]]) { const q = g.createLinearGradient(0, y + 30, 0, y + 30 + l); q.addColorStop(0, 'rgba(40,20,6,0.9)'); q.addColorStop(1, 'rgba(40,20,6,0)'); g.fillStyle = q; g.fillRect(x + dx - w / 2, y + 30, w, l) }
    g.save(); g.translate(x, y); g.rotate(-s * 0.12); g.scale(1, 0.8); const q = g.createRadialGradient(0, 0, 18, 0, 0, 74); q.addColorStop(0, '#000'); q.addColorStop(0.7, 'rgba(2,1,0,0.98)'); q.addColorStop(1, 'rgba(40,20,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.fill(); g.restore()
    g.shadowColor = '#fff'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 8, y + 8, 6, 0, 7); g.fill(); g.shadowBlur = 0
  }
  // sonrisa de reja de acordeón; con boca > 0 se abre y salen dientes de reja afilados
  const y0 = H * 0.82, A = W * 0.34, ab = 10 + o.boca * 110
  g.save(); g.fillStyle = '#120404'; g.beginPath(); g.moveTo(cx - A, y0 - 10); g.quadraticCurveTo(cx, y0 + 40, cx + A, y0 - 10); g.lineTo(cx + A * 0.92, y0 + ab * 0.5); g.quadraticCurveTo(cx, y0 + ab + 50, cx - A * 0.92, y0 + ab * 0.5); g.closePath(); g.fill(); g.clip()
  g.strokeStyle = '#e8c060'; g.lineWidth = 5
  if (o.boca < 0.1) { for (let x = -A; x <= A; x += 26) { g.beginPath(); g.moveTo(cx + x, y0 - 20); g.lineTo(cx + x + 26, y0 + 70); g.moveTo(cx + x + 26, y0 - 20); g.lineTo(cx + x, y0 + 70); g.stroke() } }
  else { g.fillStyle = '#efd27a'; for (let x = -A; x <= A; x += 30) { const top = y0 + 8 - 18 * Math.pow(Math.abs(x) / A, 2), bot = y0 + ab + 30 - 30 * Math.pow(Math.abs(x) / A, 2); g.beginPath(); g.moveTo(cx + x - 9, top - 30); g.lineTo(cx + x + 9, top - 30); g.lineTo(cx + x, top + 20 + o.boca * 30); g.fill(); g.beginPath(); g.moveTo(cx + x + 6, bot + 30); g.lineTo(cx + x + 24, bot + 30); g.lineTo(cx + x + 15, bot - 20 - o.boca * 30); g.fill() } }
  g.restore(); g.lineWidth = 12; g.strokeStyle = '#5a3c0a'; g.beginPath(); g.moveTo(cx - A, y0 - 10); g.quadraticCurveTo(cx, y0 + 40, cx + A, y0 - 10); g.stroke()
}
function texReja(color = '#2a2418') {   // reja de acordeón: fondo oscuro con X doradas
  const L = lienzo(256, 256); L.g.fillStyle = color; L.g.fillRect(0, 0, 256, 256); L.g.strokeStyle = ORO; L.g.lineWidth = 10
  for (const [a, b] of [[0, 256], [256, 0]]) { L.g.beginPath(); L.g.moveTo(0, a); L.g.lineTo(256, b); L.g.stroke() } L.g.fillStyle = '#f6d886'; for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { L.g.beginPath(); L.g.arc(x, y, 12, 0, 7); L.g.fill() }
  L.t.wrapS = L.t.wrapT = T.RepeatWrapping; return L.t
}
export { texReja }

// ---------- piezas ----------
const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
function aguja(largo) { const g = new T.Group(), m = M(ORO, { metal: 0.9, rug: 0.25 }); add(g, new T.BoxGeometry(0.16, largo, 0.12), m, 0, largo / 2, 0); add(g, new T.ConeGeometry(0.32, 0.8, 4), m, 0, largo + 0.3, 0).rotation.y = Math.PI / 4; add(g, new T.CylinderGeometry(0.28, 0.28, 0.3, 16), m, 0, 0, 0).rotation.x = Math.PI / 2; return g }

export function dial(ancho = 4) {   // indicador de pisos del vestíbulo (frente +z)
  const root = new T.Group(), C = lienzo(1024, 600), m = new T.MeshStandardMaterial({ map: C.t, roughness: 0.35, metalness: 0.3, emissiveMap: C.t, emissive: '#ffffff', emissiveIntensity: 0.12 })
  const pl = new T.Mesh(new T.PlaneGeometry(ancho, ancho * 600 / 1024), m); pl.position.z = 0.06; root.add(pl)
  add(root, new T.BoxGeometry(ancho + 0.3, ancho * 600 / 1024 + 0.3, 0.1), M('#5a3c0a', { metal: 0.6, rug: 0.4 }))
  const ag = aguja(ancho * 0.24); ag.position.set(0, -ancho * 600 / 1024 * 0.5 + ancho * 600 / 1024 * (1 - 0.78), 0.14); ag.scale.z = 0.5; root.add(ag)
  let clave = ''
  return { root, pon({ piso = 1, rojo = false, lupe = false, catorce = false } = {}) {
    ag.rotation.z = ang(piso) - Math.PI / 2; const k = [rojo, lupe, catorce].join()
    if (k !== clave) { clave = k; laton(C.g, 1024, 600, 5); caratula(C.g, 512, 600 * 0.78, 330, { rojo, lupe, catorce }); C.t.needsUpdate = true }
  } }
}

export function ascensorista() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo); root.userData.suelto = true
  const rojo = M(ROJO, { tex: 'fabric', liso: 1, rug: 0.8, lado: 1 }), oro = M(ORO, { metal: 0.85, rug: 0.3 }), guante = M('#f6f4ee', { tex: 'fabric', liso: 1, rug: 0.9 }), negro = M('#14100e', { rug: 0.4 }), reja = new T.MeshStandardMaterial({ map: texReja(), roughness: 0.5, metalness: 0.4 })
  { // levita roja de botones, larga hasta el suelo
    const pts = [[3.0, 0.5], [2.8, 2.5], [2.45, 5.5], [2.1, 8.5], [2.0, 11], [2.4, 12.6], [2.2, 13.8], [1.3, 14.7], [0.5, 15]].map((p) => new T.Vector2(...p)), g = new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40), 96), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = cl(1 - y / 12), f = 1 + b * 0.06 * Math.sin(a * 9); p.setXYZ(i, x * f, y - (y < 1.6 ? Math.abs(Math.sin(a * 13)) * 0.4 - 0.3 : 0), z * f * 0.78); uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 5) }
    g.computeVertexNormals(); add(cuerpo, g, rojo)
    const o = add(cuerpo, new T.TorusGeometry(2.95, 0.12, 8, 64), oro, 0, 0.7, 0); o.rotation.x = Math.PI / 2; o.scale.y = 0.78
  }
  for (const s of [-1, 1]) {
    add(cuerpo, new T.SphereGeometry(1.25, 24, 18), rojo, s * 2.0, 13.1, 0).scale.set(1, 0.9, 0.95)
    const ch = add(cuerpo, new T.CylinderGeometry(1.1, 1.1, 0.25, 24), oro, s * 2.15, 14.15, 0); ch.rotation.z = s * 0.25   // charreteras con fleco
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI - Math.PI / 2; add(cuerpo, new T.CylinderGeometry(0.06, 0.06, 0.7, 6), oro, s * (2.15 + Math.cos(a) * 1.0), 13.7, Math.sin(a) * 1.0) }
    add(cuerpo, new T.BoxGeometry(1.0, 0.45, 2.0), negro, s * 1.1, 0.23, 1.8)
  }
  add(cuerpo, new T.SphereGeometry(2.0, 28, 20), rojo, 0, 13.3, -0.9).scale.set(1.1, 0.85, 0.8)
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(cuerpo, new T.SphereGeometry(0.2, 12, 10), oro, s * 0.6, 12.6 - i * 1.25, 1.55 + i * 0.13)   // botones dorados
  add(cuerpo, new T.BoxGeometry(0.25, 11, 0.1), oro, 0, 6.8, 2.1).rotation.x = -0.07
  add(cuerpo, new T.CylinderGeometry(1.0, 1.3, 0.6, 24), M('#f6f4ee', { rug: 0.6 }), 0, 14.7, 0)   // cuello de camisa
  // cuello de acordeón: tubo oscuro con anillos de latón
  const cuello = new T.Mesh(new T.BufferGeometry(), M('#2a2418', { metal: 0.4, rug: 0.5 })); cuello.castShadow = cuello.receiveShadow = true; cuello.frustumCulled = false; root.add(cuello)
  const N = 24, aros = new T.InstancedMesh(new T.TorusGeometry(1, 0.16, 8, 4), oro, N); aros.castShadow = true; aros.frustumCulled = false; root.add(aros)
  // cabeza = indicador de pisos de latón con remate de medio círculo
  const cab = new T.Group(), lat = M('#c99a34', { metal: 0.8, rug: 0.35 }); root.add(cab)
  add(cab, new T.BoxGeometry(6.4, 3.6, 2.2), lat, 0, -1.0, 0)
  { const o = add(cab, new T.CylinderGeometry(3.2, 3.2, 2.2, 48, 1, false, -Math.PI / 2, Math.PI), lat, 0, 0.8, 0); o.rotation.x = -Math.PI / 2 }
  for (const [x, y] of [[-3.25, -1], [3.25, -1]]) add(cab, new T.BoxGeometry(0.3, 3.8, 2.4), M('#6a4a10', { metal: 0.6, rug: 0.4 }), x, y, 0)
  const CF = lienzo(1024, 1024), fm = new T.MeshStandardMaterial({ map: CF.t, roughness: 0.6, metalness: 0.1, emissiveMap: CF.t, emissive: '#ffffff', emissiveIntensity: 0.05, transparent: true })
  { // frente con la forma del indicador (medio círculo + rectángulo)
    const s = new T.Shape(); s.moveTo(-3.1, -2.7); s.lineTo(3.1, -2.7); s.lineTo(3.1, 0.8); s.absarc(0, 0.8, 3.1, 0, Math.PI, false); s.lineTo(-3.1, -2.7)
    const g = new T.ShapeGeometry(s, 48), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 3.1) / 6.2, (p.getY(i) + 2.7) / 6.6)
    const f = new T.Mesh(g, fm); f.position.z = 1.12; cab.add(f)
  }
  const ag = aguja(1.85); ag.position.set(0, -2.7 + 6.6 * (1 - 0.46), 1.3); cab.add(ag)
  const flechas = [1, -1].map((s) => { const m = new T.MeshStandardMaterial({ color: '#3a1010', emissive: '#ff2a1a', emissiveIntensity: 0 }), o = add(cab, new T.ConeGeometry(0.42, 0.7, 3), m, s * 0.8, 4.4, 0.4); o.rotation.z = s > 0 ? 0 : Math.PI; return m })
  const luzF = new T.PointLight('#ff3020', 0, 14, 1.6); luzF.position.set(0, 4.6, 2); cab.add(luzF)
  const gorro = new T.Group(); gorro.position.set(-1.3, 3.75, 0); gorro.rotation.set(0.05, 0, 0.32); cab.add(gorro)
  add(gorro, new T.CylinderGeometry(1.15, 1.2, 1.3, 32), M(ROJO, { tex: 'fabric', liso: 1, rug: 0.8 }), 0, 0.65, 0); add(gorro, new T.CylinderGeometry(1.22, 1.22, 0.25, 32), oro, 0, 0.25, 0); add(gorro, new T.CylinderGeometry(1.16, 1.16, 0.1, 32), oro, 0, 1.32, 0)
  // brazos de reja de acordeón; guantes blancos de dedos largos
  const seg = (m, r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 16), m); o.geometry.translate(0, 0.5, 0); return o }
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, new T.SphereGeometry(0.55, 18, 14), guante).scale.set(1, 0.55, 1.2); add(mano, new T.CylinderGeometry(0.55, 0.62, 0.5, 16), guante, 0, 0, -0.5).rotation.x = Math.PI / 2
    const dedos = [-0.36, -0.12, 0.12, 0.36].map((x, i) => {
      const d = new T.Group(), d2 = new T.Group(); d.position.set(x, 0, 0.4); d.rotation.y = x * 0.5; mano.add(d); add(d, new T.CylinderGeometry(0.11, 0.13, 1.2, 10), guante, 0, 0, 0.55).rotation.x = Math.PI / 2
      d2.position.z = 1.15; d.add(d2); add(d2, new T.CylinderGeometry(0.08, 0.11, 1.1, 10), guante, 0, 0, 0.5).rotation.x = Math.PI / 2; add(d2, new T.SphereGeometry(0.12, 10, 8), guante); return { d, d2, i }
    })
    const sup = seg(reja, 0.55, 0.45), inf = seg(reja, 0.45, 0.35); return { s, sup, inf, mun: seg(rojo, 0.42, 0.38), codo: add(root, new T.SphereGeometry(0.55, 16, 12), oro), mano, dedos }
  })
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  let clave = ''
  return { root, cab, pon({ pos = [0, 0, 0], giro = 0, cabeza = null, mira = null, boca = 0, piso = 1, baja = 0, manoI = null, manoD = null, t = 0, inclina = 0, ladeo = 0, paso = null, lupe = false, catorce = false }) {
    root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; const res = Math.sin(t * 1.1) * 0.12
    cuerpo.rotation.set(inclina * Math.PI / 180, 0, paso == null ? 0 : Math.sin(paso) * 0.045); cuerpo.position.y = paso == null ? 0 : Math.abs(Math.cos(paso)) * 0.25; root.updateMatrixWorld(true)
    const base = cuerpo.localToWorld(new T.Vector3(0, 14.6 + res * 0.5, 0.2)), H = cabeza ? V(cabeza) : root.localToWorld(new T.Vector3(0, 21, 3.5)); H.y += res; H.x += Math.sin(t * 0.7) * 0.06
    const esc = root.scale.x; cab.position.copy(root.worldToLocal(H.clone()))
    const Q = V(mira ?? [H.x, H.y - 1, H.z + 10]), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(Q, H, Y)).multiply(new T.Quaternion().setFromAxisAngle(Z, ladeo * Math.PI / 180))
    cab.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw))
    const atras = Z.clone().negate().applyQuaternion(qw), abajo = Y.clone().negate().applyQuaternion(qw), fin = H.clone().addScaledVector(atras, 0.4 * esc).addScaledVector(abajo, 2.4 * esc), alto = Math.max(2.5, (base.y - H.y) * 0.45 + 3) * esc
    const c1 = base.clone().add(new T.Vector3(0, alto, 0)).add(new T.Vector3(0, 0, 0.6).applyQuaternion(root.quaternion)), c2 = fin.clone().addScaledVector(atras, 2.6 * esc).add(new T.Vector3(0, (H.y < base.y ? 3.2 : 0.2) * esc, 0))
    const cur = new T.CubicBezierCurve3(...[base, c1, c2, fin].map((q) => root.worldToLocal(q.clone()))); cuello.geometry.dispose(); cuello.geometry = new T.TubeGeometry(cur, 48, 0.45, 12)
    const o = new T.Object3D()
    for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; o.position.copy(cur.getPointAt(k)); o.quaternion.setFromUnitVectors(Z, cur.getTangentAt(k)); o.rotateZ(Math.PI / 4); o.scale.set(0.62, 0.62, 0.9); o.updateMatrix(); aros.setMatrixAt(i, o.matrix) }
    aros.instanceMatrix.needsUpdate = true
    for (const b of brazos) {
      const h = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(b.s * 2.4, 13.1, 0.1))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 3.0, 2.4 + res, 1.4 + (paso == null ? 0 : Math.sin(paso) * b.s * 1.2)), d = m.clone().sub(h), l = Math.min(d.length(), 15)
      if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
      const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.75, 0.1, -0.65).normalize().multiplyScalar(Math.sqrt(Math.max(0, 58 - l * l / 4))))
      const mu = codo.clone().lerp(m, 0.85); tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, mu); tiende(b.mun, mu, m); b.mano.position.copy(m); b.mano.quaternion.setFromUnitVectors(Z, m.clone().sub(codo).normalize())
      for (const f of b.dedos) { f.d.rotation.x = 0.15 + Math.sin(t * 0.9 + f.i) * 0.1; f.d2.rotation.x = 0.35 + Math.sin(t * 1.3 + f.i) * 0.12 }
    }
    ag.rotation.z = ang(piso) - Math.PI / 2
    flechas[1].emissiveIntensity = baja * 3; flechas[0].emissiveIntensity = 0; luzF.intensity = baja * 10
    const k2 = [Math.round(boca * 20), lupe, catorce].join(); if (k2 !== clave) { clave = k2; cara(CF.g, 1024, 1024, { boca: Math.round(boca * 20) / 20, lupe, catorce }); CF.t.needsUpdate = true }
  } }
}
