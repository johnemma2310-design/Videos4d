// stick3DD (Capítulo 10): EL RELOJERO, la criatura que pregunta la hora. Monstruo original nuestro.
// Cara = esfera de reloj antiguo sin manecillas (los ojos son los agujeros de darle cuerda). Cuello larguísimo que se dobla,
// brazos que alcanzan cualquier punto y, en el pecho, un reloj de péndulo con gente quieta adentro.
// const R = relojero(); scene.add(R.root)
// R.pon({ pos:[x,y,z], giro, cabeza:[x,y,z] (mundo), mira:[x,y,z], boca:0..1, manoI, manoD, pecho:0..1 (luz), puerta:0..1, inclina, ladeo, vuelta (giran los números), apunta, paso, t, sienta:0..1 (sentado en el suelo), navidad: true }); apunta: 1 o [x,y,z] = señala con un solo dedo hacia ese punto
import { T } from '../lib/blocky/index.js'
import { M, azar, cl } from './nucleo.js'
const V = (a) => new T.Vector3(...a), HUESO = '#8d8a86'

function esfera(g, boca, vuelta) {
  const S = 1024, c = S / 2; g.clearRect(0, 0, S, S); g.save(); g.translate(c, c)
  const gr = g.createRadialGradient(0, -40, 90, 0, 0, c); gr.addColorStop(0, '#f4f1ea'); gr.addColorStop(0.5, '#dcd7cb'); gr.addColorStop(0.8, '#97907f'); gr.addColorStop(1, '#3d3830'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, c, 0, 7); g.fill()
  const r = azar(5)
  for (let i = 0; i < 90; i++) { const a = r() * 7, d = c * (0.4 + r() * 0.6), R = 14 + r() * 80, x = Math.cos(a) * d, y = Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(40,30,22,0.15)'); q.addColorStop(1, 'rgba(40,30,22,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
  g.strokeStyle = 'rgba(20,14,10,0.7)'; g.lineWidth = 3   // grietas
  for (let k = 0; k < 11; k++) { let a = r() * 7, d = c * 0.98; g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); for (let i = 0; i < 8; i++) { d -= 16 + r() * 28; a += (r() - 0.5) * 0.2; g.lineTo(Math.cos(a) * d, Math.sin(a) * d) } g.stroke() }
  g.save(); g.rotate(vuelta); g.fillStyle = '#1a1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 70px Georgia, serif'
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(i % 5 ? -1.5 : -4, -c + 18, i % 5 ? 3 : 8, i % 5 ? 14 : 24); g.restore() }
  ;['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { g.save(); g.rotate(i * Math.PI / 6); g.translate(0, -c + 78); g.scale(0.75, 1); g.globalAlpha = 0.62; g.fillText(n, 0, 0); g.restore() })
  g.restore()
  for (const s of [-1, 1]) {   // ojos: dos pozos alargados que chorrean negro, con una pupila diminuta
    const x = s * 150, y = -92
    for (const [dx, l, w] of [[-34, 190, 13], [8, 290, 20], [42, 150, 10]]) { const q = g.createLinearGradient(0, y + 60, 0, y + 60 + l); q.addColorStop(0, 'rgba(8,5,4,0.85)'); q.addColorStop(1, 'rgba(8,5,4,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + dx - w, y + 60); g.lineTo(x + dx + w, y + 60); g.lineTo(x + dx + w * 0.2, y + 60 + l); g.lineTo(x + dx - w * 0.2, y + 60 + l); g.fill() }
    g.save(); g.translate(x, y); g.rotate(s * 0.16); g.scale(0.86, 1.22); const q = g.createRadialGradient(0, 0, 40, 0, 0, 142); q.addColorStop(0, '#000'); q.addColorStop(0.62, 'rgba(3,2,2,0.98)'); q.addColorStop(0.8, 'rgba(20,12,8,0.6)'); q.addColorStop(1, 'rgba(30,20,12,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 142, 0, 7); g.fill(); g.restore()
    g.shadowColor = '#fff'; g.shadowBlur = 22; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * 14, y + 18, 8.5, 0, 7); g.fill(); g.shadowBlur = 0
  }
  // boca: un tajo de lado a lado, casi recto, que se abre lleno de agujas de reloj
  const W = 330, n = 46, arr = (x) => 178 - 74 * Math.pow(Math.abs(x) / W, 2.6), ab = (x) => (9 + boca * 225) * Math.pow(Math.max(0, 1 - (x / W) ** 2), boca > 0.1 ? 0.6 : 0.5)
  g.beginPath(); for (let i = 0; i <= n; i++) { const x = -W + 2 * W * i / n; g.lineTo(x, arr(x) - ab(x) * 0.3) } for (let i = n; i >= 0; i--) { const x = -W + 2 * W * i / n; g.lineTo(x, arr(x) + ab(x) * 0.7) } g.closePath()
  g.fillStyle = '#050202'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#140b08'; g.stroke()
  if (boca > 0.04) { g.clip(); for (let i = -17; i <= 17; i++) { const x = i * 19 + Math.sin(i * 5) * 4, h = ab(x) * (0.34 + 0.16 * Math.abs(Math.sin(i * 2.3))), ya = arr(x) - ab(x) * 0.3, yb = arr(x) + ab(x) * 0.7; g.fillStyle = i % 2 ? '#efe6d2' : '#c9b994'; g.beginPath(); g.moveTo(x - 8, ya - 8); g.lineTo(x + 8, ya - 8); g.lineTo(x + 1, ya + h); g.fill(); g.beginPath(); g.moveTo(x + 2, yb + 8); g.lineTo(x + 17, yb + 8); g.lineTo(x + 9, yb - h); g.fill() } }
  g.restore()
}
function gente(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a1804'); gr.addColorStop(0.5, '#c8741c'); gr.addColorStop(1, '#f2a83c'); g.fillStyle = gr; g.fillRect(0, 0, W, H)
  for (const [x, y, s, a] of [[70, 210, 0.8, 0.5], [190, 200, 0.8, 0.5], [128, 250, 0.95, 0.7], [56, 330, 1.2, 0.9], [200, 330, 1.2, 0.9], [128, 400, 1.4, 1]]) {
    g.fillStyle = `rgba(20,8,2,${a})`
    for (const [dx, dy, w, h] of [[-13, 0, 26, 26], [-24, 28, 48, 50], [-46, 28, 20, 50], [26, 28, 20, 50], [-24, 80, 22, 60], [2, 80, 22, 60]]) g.fillRect(x + dx * s, y + dy * s, w * s, h * s)
  }
}

export function relojero() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo); root.userData.suelto = true
  const tela = M('#3b3a46', { tex: 'fabric', liso: 1, rug: 0.95, lado: 1 }), hueso = M(HUESO, { rug: 0.7 }), laton = M('#8a6a34', { rug: 0.38, metal: 0.55 }), hierro = M('#4a4038', { rug: 0.5, metal: 0.4 }), madera = M('#5a351d', { tex: 'wood', rug: 0.6 })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  { // abrigo largo con pliegues y borde roto
    const pts = [[3.5, 0.5], [3.2, 2.5], [2.75, 5.5], [2.35, 8.5], [2.2, 11], [2.5, 12.6], [2.3, 13.8], [1.3, 14.7], [0.5, 15]].map((p) => new T.Vector2(...p)), g = new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40), 96), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = cl(1 - y / 12), f = 1 + b * 0.1 * Math.sin(a * 11 + Math.sin(a * 3)) + 0.02 * Math.sin(a * 23 + y); p.setXYZ(i, x * f, y - (y < 1.6 ? Math.abs(Math.sin(a * 17)) * 0.7 - 0.5 : 0), z * f * 0.78); uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 5) }
    g.computeVertexNormals(); add(cuerpo, g, tela)
  }
  for (const s of [-1, 1]) { add(cuerpo, new T.SphereGeometry(1.35, 24, 18), tela, s * 2.1, 13.1, 0).scale.set(1, 0.95, 0.95); add(cuerpo, new T.BoxGeometry(1.1, 0.5, 2.2), M('#0e0d12'), s * 1.2, 0.26, 2.0) }
  add(cuerpo, new T.SphereGeometry(2.1, 28, 20), tela, 0, 13.3, -0.9).scale.set(1.15, 0.85, 0.8)
  // el reloj de péndulo del pecho
  const caj = new T.Group(); caj.position.set(0, 4.6, 1.9); cuerpo.add(caj); add(caj, new T.BoxGeometry(2.7, 6.9, 0.7), madera, 0, 3.45, -0.1)
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 620; gente(cv.getContext('2d'), 256, 620); const tp = new T.CanvasTexture(cv); tp.colorSpace = T.SRGBColorSpace
  const matP = new T.MeshBasicMaterial({ map: tp, fog: false }), fondo = new T.Mesh(new T.PlaneGeometry(2.0, 6.0), matP); fondo.position.set(0, 3.45, 0.27); caj.add(fondo)
  const pend = new T.Group(); pend.position.set(0, 6.2, 0.4); caj.add(pend); add(pend, new T.BoxGeometry(0.08, 3.6, 0.05), laton, 0, -1.8, 0); add(pend, new T.CylinderGeometry(0.48, 0.48, 0.1, 28), laton, 0, -3.7, 0).rotation.x = Math.PI / 2
  const pu = new T.Group(); pu.position.set(-1.2, 0, 0.5); caj.add(pu)
  for (const x of [0.12, 2.28]) add(pu, new T.BoxGeometry(0.26, 6.6, 0.2), madera, x, 3.45, 0)
  for (const y of [0.25, 3.45, 6.65]) add(pu, new T.BoxGeometry(2.4, 0.22, 0.2), madera, 1.2, y, 0)
  add(pu, new T.SphereGeometry(0.12, 12, 10), laton, 2.28, 3.1, 0.18)
  const luzP = new T.PointLight('#ffa040', 0, 30, 1.4); luzP.position.set(0, 4, 2.4); caj.add(luzP)
  // cuello
  const cuello = new T.Mesh(new T.BufferGeometry(), hueso); cuello.castShadow = cuello.receiveShadow = true; cuello.frustumCulled = false; root.add(cuello)
  const N = 22, aros = new T.InstancedMesh(new T.TorusGeometry(1, 0.2, 10, 22), M('#6f6b68', { rug: 0.75 }), N); aros.castShadow = true; aros.frustumCulled = false; root.add(aros)
  // cabeza
  const cab = new T.Group(); root.add(cab); const cc = document.createElement('canvas'); cc.width = cc.height = 1024; const g2 = cc.getContext('2d'), tc = new T.CanvasTexture(cc); tc.colorSpace = T.SRGBColorSpace; tc.anisotropy = 8
  const dial = new T.Mesh(new T.CircleGeometry(2.2, 64), new T.MeshStandardMaterial({ map: tc, roughness: 0.55, emissiveMap: tc, emissive: '#ffffff', emissiveIntensity: 0.16 })); dial.position.z = 0.42; dial.receiveShadow = true; cab.add(dial)
  add(cab, new T.TorusGeometry(2.22, 0.15, 18, 72), hierro, 0, 0, 0.38)
  const nuca = add(cab, new T.SphereGeometry(2.3, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), M('#3a2c20', { rug: 0.5 }), 0, 0, 0.36); nuca.rotation.x = -Math.PI / 2; nuca.scale.y = 0.55
  // brazos
  const seg = (m, r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 16), m); o.geometry.translate(0, 0.5, 0); return o }
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, new T.SphereGeometry(0.5, 18, 14), hueso).scale.set(1, 0.55, 1.2)
    const dedos = [-0.36, -0.12, 0.12, 0.36].map((x, i) => {
      const d = new T.Group(), d2 = new T.Group(); d.position.set(x, 0, 0.4); d.rotation.y = x * 0.5; mano.add(d); add(d, new T.CylinderGeometry(0.1, 0.13, 1.1, 10), hueso, 0, 0, 0.5).rotation.x = Math.PI / 2
      d2.position.z = 1.05; d.add(d2); add(d2, new T.ConeGeometry(0.1, 1.3, 10), M('#4a4644'), 0, 0, 0.6).rotation.x = Math.PI / 2; add(d2, new T.SphereGeometry(0.12, 10, 8), hueso); return { d, d2, i }
    })
    return { s, sup: seg(tela, 0.75, 0.55), inf: seg(tela, 0.62, 0.42), mun: seg(hueso, 0.28, 0.24), codo: add(root, new T.SphereGeometry(0.62, 16, 12), tela), mano, dedos }
  })
  // sentado: rodillas dobladas al frente; Navidad: luces de colores y gorro
  const rod = new T.Group(); root.add(rod)
  for (const s of [-1, 1]) {
    const tubo = (a, b, r1, r2) => { const A = V(a), B = V(b), o = add(rod, new T.CylinderGeometry(r2, r1, A.distanceTo(B), 18), tela); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()) }
    tubo([s * 1.5, 1.2, 1], [s * 2.6, 4.6, 4.4], 1.15, 0.85); add(rod, new T.SphereGeometry(0.88, 18, 14), tela, s * 2.6, 4.6, 4.4); tubo([s * 2.5, 0.4, 6.2], [s * 2.6, 4.6, 4.4], 0.6, 0.82); add(rod, new T.BoxGeometry(1.2, 0.7, 2.4), M('#0e0d12'), s * 2.5, 0.35, 6.8)
  }
  const nav = new T.Group(), gor = new T.Group(); cuerpo.add(nav); cab.add(gor)
  for (let i = 0; i < 90; i++) { const k = i / 90, y = 4.7 + k * 8.6, a = k * 34, R = (y < 11 ? 2.95 - (y - 4.7) * 0.07 : 2.95), o = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), M(['#ff3b30', '#ffd21f', '#34d058', '#3aa0ff', '#ff6ad5'][i % 5], { luz: ['#ff3b30', '#ffd21f', '#34d058', '#3aa0ff', '#ff6ad5'][i % 5], k: 2.2 })); o.position.set(Math.cos(a) * R, y, Math.sin(a) * R * 0.85); nav.add(o) }
  add(gor, new T.CylinderGeometry(1.45, 1.45, 0.6, 28), M('#ffffff', { rug: 1 }), 0, 2.15, 0); add(gor, new T.ConeGeometry(1.35, 2.8, 28), M('#d8242c', { rug: 0.9 }), 0, 3.7, 0); add(gor, new T.SphereGeometry(0.45, 18, 14), M('#ffffff', { rug: 1 }), 0, 5.1, 0)
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  let clave = ''
  return { root, cab, pon({ pos = [0, 0, 0], giro = 0, cabeza = null, mira = null, boca = 0, manoI = null, manoD = null, pecho = 0.15, puerta = 0, t = 0, inclina = 0, vuelta = 0, ladeo = 0, apunta = 0, paso = null, sienta = 0, navidad = false }) {
    root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; const res = Math.sin(t * 1.1) * 0.12
    cuerpo.rotation.set(inclina * Math.PI / 180, 0, paso == null ? 0 : Math.sin(paso) * 0.045); cuerpo.position.y = paso == null ? 0 : Math.abs(Math.cos(paso)) * 0.25; cuerpo.position.y -= sienta * 4.4; rod.visible = sienta > 0.05; rod.position.y = -5 * (1 - sienta); nav.visible = gor.visible = navidad; root.updateMatrixWorld(true)
    const base = cuerpo.localToWorld(new T.Vector3(0, 14.3 + res * 0.5, 0.2)), H = cabeza ? V(cabeza) : root.localToWorld(new T.Vector3(0, 20, 4)); H.y += res; H.x += Math.sin(t * 0.7) * 0.06
    cab.scale.set(0.92, 1.14, 1); cab.position.copy(root.worldToLocal(H.clone()))
    const Q = V(mira ?? [H.x, H.y - 1, H.z + 10]), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(Q, H, Y)).multiply(new T.Quaternion().setFromAxisAngle(Z, ladeo * Math.PI / 180))
    cab.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw))
    // el cuello sale del abrigo hacia arriba, se arquea y llega a la nuca
    const atras = Z.clone().negate().applyQuaternion(qw), fin = H.clone().addScaledVector(atras, 0.8), alto = Math.max(2.5, (base.y - H.y) * 0.45 + 3)
    const c1 = base.clone().add(new T.Vector3(0, alto, 0)).add(new T.Vector3(0, 0, 0.6).applyQuaternion(root.quaternion)), c2 = fin.clone().addScaledVector(atras, 2.6).add(new T.Vector3(0, H.y < base.y ? 3.2 : 0.2, 0))
    const cur = new T.CubicBezierCurve3(...[base, c1, c2, fin].map((q) => root.worldToLocal(q.clone()))); cuello.geometry.dispose(); cuello.geometry = new T.TubeGeometry(cur, 48, 0.5, 14)
    const o = new T.Object3D()
    for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; o.position.copy(cur.getPointAt(k)); o.quaternion.setFromUnitVectors(Z, cur.getTangentAt(k)); o.scale.setScalar(0.56 - 0.1 * k); o.updateMatrix(); aros.setMatrixAt(i, o.matrix) }
    aros.instanceMatrix.needsUpdate = true
    for (const b of brazos) {
      const h = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(b.s * 2.5, 13.1, 0.1))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 3.1, 2.2 + res, 1.4 + (paso == null ? 0 : Math.sin(paso) * b.s * 1.2)), d = m.clone().sub(h), l = Math.min(d.length(), 13.2)
      if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
      const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.75, 0.1, -0.65).normalize().multiplyScalar(Math.sqrt(Math.max(0, 44 - l * l / 4))))
      const mu = codo.clone().lerp(m, 0.78); tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, mu); tiende(b.mun, mu, m); b.mano.position.copy(m); b.mano.quaternion.setFromUnitVectors(Z, (obj && Array.isArray(apunta) ? root.worldToLocal(V(apunta)).sub(m) : m.clone().sub(codo)).normalize())
      for (const f of b.dedos) { const solo = apunta && obj && f.i !== 1; const un = apunta && obj && !solo; f.d.scale.set(un ? 1.5 : solo ? 0.6 : 1, un ? 1.5 : solo ? 0.6 : 1, solo ? 0.32 : 1); f.d.rotation.x = solo ? 1.9 : 0.1 + Math.sin(t * 0.9 + f.i) * 0.06; f.d2.rotation.x = solo ? 1.9 : apunta && obj ? 0.08 : 0.3 }
    }
    matP.color.setScalar(0.12 + pecho * 1.5); luzP.intensity = pecho * 90; pend.rotation.z = Math.sin(t * Math.PI) * 0.16; pu.rotation.y = -puerta * 1.9
    const k2 = [Math.round(boca * 24), Math.round(vuelta * 60)].join(); if (k2 !== clave) { clave = k2; esfera(g2, Math.round(boca * 24) / 24, vuelta); tc.needsUpdate = true }
  } }
}
