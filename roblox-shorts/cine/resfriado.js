// stick3DD (Capítulo 11): EL RESFRIADO, el gigante que estornuda y al que nunca se le dice "salud". Monstruo original nuestro.
// Cara pálida y hundida, nariz de farol rojo, cobija de retazos y un cuello larguísimo envuelto en las bufandas de otros.
// const R = resfriado(); scene.add(R.root)
// R.pon({ pos, giro, cabeza:[x,y,z] (mundo), mira:[x,y,z], boca:0..1, ojos:0 cerrados..1, nariz:0..1 (luz), feliz:0..1, manoI, manoD, abre:0..1 (dedos), inclina, ladeo, paso, t,
//         bufandas:0..1 (cuántas le quedan), azul:true (solo la bufanda azul tejida) })
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, mez } from './nucleo.js'
const V = (a) => new T.Vector3(...a), PIEL = '#b9c0ba', LANA = ['#b8473f', '#d9a441', '#3f7f9c', '#6f9a5a', '#a0627e', '#d8d2c4', '#c97a48', '#4d4f8c', '#2f8f86']

/** La cara, pintada alrededor de la esfera (el centro del frente está en x 512 de 2048). */
function rostro(g, boca, ojos, feliz, rojo) {
  const C = 512, Y = 512, r = azar(8); g.fillStyle = PIEL; g.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 260; i++) { const x = r() * 2048, y = r() * 1024, R = 20 + r() * 90, q = g.createRadialGradient(x, y, 0, x, y, R), c = r() < 0.5 ? '70,84,88' : '210,214,200'; q.addColorStop(0, `rgba(${c},0.13)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
  const man = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.75})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore() }
  man(C, Y + 20, 190, 130, '190,40,30', 0.28 + 0.4 * rojo)   // irritado alrededor de la nariz
  for (const s of [-1, 1]) {
    const x = C + s * 152, y = Y - 100, k = 1 - feliz * 0.55
    man(x, y + 12, 135, 150, '26,18,34', 0.95 * k); man(x, y + 92, 92, 42, '88,34,58', 0.7 * k)   // ojeras
    g.save(); g.beginPath(); g.ellipse(x, y, 70, 64, 0, 0, 7); g.clip(); g.fillStyle = '#f3efe4'; g.fillRect(x - 80, y - 80, 160, 160); g.strokeStyle = 'rgba(190,50,44,0.55)'; g.lineWidth = 2.5
    for (let i = 0; i < 14; i++) { const a = i * 0.45, l = 30 + r() * 22; g.beginPath(); g.moveTo(x + Math.cos(a) * 72, y + Math.sin(a) * 66); g.lineTo(x + Math.cos(a + 0.12) * l, y + Math.sin(a + 0.12) * l); g.stroke() }
    const R = mez(13, 34, feliz); g.fillStyle = '#0c0708'; g.beginPath(); g.arc(x - s * 6, y + 8, R, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * 6 - R * 0.3, y + 8 - R * 0.35, Math.max(4, R * 0.26), 0, 7); g.fill()
    const cae = mez(1, 0.2, cl(ojos)), arr = y - 66 + 134 * cae; g.fillStyle = '#8f8f90'; g.beginPath(); g.moveTo(x - 90, y - 90); g.lineTo(x + 90, y - 90); g.lineTo(x + 90, arr + s * 12); g.quadraticCurveTo(x, arr + 20, x - 90, arr - s * 12); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a1c26'; g.beginPath(); g.moveTo(x - 90, arr - s * 12); g.quadraticCurveTo(x, arr + 20, x + 90, arr + s * 12); g.stroke(); g.restore()
    g.lineWidth = 13; g.lineCap = 'round'; g.strokeStyle = 'rgba(50,48,54,0.85)'; g.beginPath(); g.moveTo(x - s * 64, y - 118 - feliz * 8); g.quadraticCurveTo(x, y - 108 - feliz * 24, x + s * 72, y - 78 - feliz * 12); g.stroke()   // cejas caídas
  }
  const W = 185, y = Y + 196, cur = mez(-34, 46, feliz), ab = 6 + boca * 120, p = new Path2D(); p.moveTo(C - W, y - cur); p.quadraticCurveTo(C, y + cur - ab * 0.55, C + W, y - cur); p.quadraticCurveTo(C, y + cur + ab * 1.9, C - W, y - cur); p.closePath()
  man(C, y + 10, 250, 90 + ab, '40,24,34', 0.35 * (1 - feliz)); g.fillStyle = '#120508'; g.fill(p); g.lineWidth = 10; g.strokeStyle = '#3c2430'; g.stroke(p)
  if (boca > 0.12) { g.save(); g.clip(p); g.fillStyle = '#d6cfae'; for (let i = -4; i <= 4; i++) if (i % 3) { g.beginPath(); g.roundRect(C + i * 36 - 14, y - 60, 28, 62 + cur - ab * 0.28 + Math.abs(i) * 2, 9); g.fill() } g.fillStyle = '#7c2f3a'; g.beginPath(); g.ellipse(C, y + cur + ab * 1.05, 100, ab * 0.5, 0, 0, 7); g.fill(); g.restore() }
}
function retazos() {   // la cobija: cuadros de tela gastada cosidos a mano
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = azar(21), P = ['#4a5363', '#5e4650', '#3e5a58', '#6a5f4c', '#4b4468', '#58443a', '#707a80']
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 128, y = j * 128; g.fillStyle = P[Math.floor(r() * P.length)]; g.fillRect(x, y, 128, 128); const k = r(); g.fillStyle = 'rgba(255,255,255,0.09)'
    if (k < 0.3) for (let q = 0; q < 8; q += 2) g.fillRect(x + q * 16, y, 16, 128); else if (k < 0.5) for (let q = 0; q < 16; q++) { g.beginPath(); g.arc(x + 16 + (q % 4) * 32, y + 16 + Math.floor(q / 4) * 32, 6, 0, 7); g.fill() }
    g.strokeStyle = 'rgba(225,215,190,0.5)'; g.lineWidth = 4; g.setLineDash([12, 10]); g.strokeRect(x + 6, y + 6, 116, 116); g.setLineDash([]); g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3; g.strokeRect(x, y, 128, 128)
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}

export function resfriado() {
  const root = new T.Group(), cuerpo = new T.Group(), rel = M('#fff', { tex: 'fabric', liso: 1 }).normalMap; root.add(cuerpo)
  const piel = M(PIEL, { rug: 0.75 }), tela = new T.MeshStandardMaterial({ map: retazos(), roughness: 1, side: T.DoubleSide, normalMap: rel })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  { // cobija que arrastra, con pliegues y borde irregular
    const pts = [[4.3, 0.3], [3.7, 1.6], [3.0, 4.6], [2.65, 8], [2.75, 10.8], [3.0, 12.2], [2.5, 13.5], [1.4, 14.3], [0.6, 14.6]].map((p) => new T.Vector2(...p)), g = new T.LatheGeometry(new T.SplineCurve(pts).getPoints(44), 110), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = cl(1 - y / 13), f = 1 + b * 0.13 * Math.sin(a * 9 + Math.sin(a * 2) * 1.5) + 0.025 * Math.sin(a * 19 + y * 0.7); p.setXYZ(i, x * f, y - (y < 1.4 ? Math.abs(Math.sin(a * 5)) * 0.35 : 0), z * f * 0.82); uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.9) }
    g.computeVertexNormals(); add(cuerpo, g, tela)
  }
  add(cuerpo, new T.SphereGeometry(2.35, 30, 22), tela, 0, 12.9, -1.1).scale.set(1.2, 0.85, 0.85)   // joroba
  for (const s of [-1, 1]) { add(cuerpo, new T.SphereGeometry(1.4, 24, 18), tela, s * 2.2, 12.6, 0).scale.set(1, 0.95, 0.95); add(cuerpo, new T.SphereGeometry(1, 20, 14), M('#8a6f8e', { tex: 'fabric', liso: 1, rug: 1 }), s * 1.5, 0.35, 3.2).scale.set(0.95, 0.55, 1.6) }
  // cuello y bufandas
  const cuello = new T.Mesh(new T.BufferGeometry(), piel); cuello.castShadow = cuello.receiveShadow = true; cuello.frustumCulled = false; root.add(cuello)
  const N = 15, aros = new T.InstancedMesh(new T.TorusGeometry(1, 0.42, 14, 30), new T.MeshStandardMaterial({ roughness: 1, normalMap: rel, normalScale: new T.Vector2(1.6, 1.6) }), N); aros.castShadow = aros.receiveShadow = true; aros.frustumCulled = false; root.add(aros)
  const colas = [[-1.3, 1.9, 5.2], [-0.5, 2.4, 6.4], [0.5, 2.4, 4.6], [1.25, 2.0, 7.0], [-2.0, 1.2, 4], [2.0, 1.2, 4.6]].map(([x, z, l], i) => {
    const m = new T.MeshStandardMaterial({ color: LANA[i], roughness: 1, normalMap: rel }), g = new T.BoxGeometry(0.95, l, 0.2); g.translate(0, -l / 2, 0); const o = add(cuerpo, g, m, x, 13.3, z); o.rotation.y = x * 0.25
    for (let k = -2; k <= 2; k++) add(o, new T.BoxGeometry(0.1, 0.55, 0.1), m, k * 0.2, -l - 0.2, 0)
    return o
  })
  // cabeza
  const cab = new T.Group(); root.add(cab); const cc = document.createElement('canvas'); cc.width = 2048; cc.height = 1024; const g2 = cc.getContext('2d'), tc = new T.CanvasTexture(cc); tc.colorSpace = T.SRGBColorSpace; tc.anisotropy = 8
  add(cab, new T.SphereGeometry(2, 64, 48), new T.MeshStandardMaterial({ map: tc, roughness: 0.6, emissiveMap: tc, emissive: '#ffffff', emissiveIntensity: 0.1 })).scale.set(1.02, 1.3, 1)
  for (const s of [-1, 1]) { const o = add(cab, new T.SphereGeometry(0.6, 20, 14), piel, s * 2.05, -0.1, -0.1); o.scale.set(0.35, 1.15, 0.8); o.rotation.z = -s * 0.25 }
  const r = azar(4), pelo = M('#5a5560', { rug: 0.9 }); for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, c = new T.QuadraticBezierCurve3(V([Math.sin(a) * 0.7, 2.45, -0.2]), V([Math.sin(a) * 1.9, 3.3 + r() * 0.5, 0]), V([Math.sin(a) * (2.3 + r()), 1.9 - r() * 0.8, 0.5])); add(cab, new T.TubeGeometry(c, 14, 0.035, 6), pelo) }
  const matN = new T.MeshStandardMaterial({ color: '#c4453c', roughness: 0.35, emissive: '#ff2410', emissiveIntensity: 0 }), nariz = add(cab, new T.SphereGeometry(0.72, 32, 24), matN, 0, -0.12, 2.25); nariz.castShadow = false
  const luz = new T.PointLight('#ff3418', 0, 34, 1.5); luz.position.set(0, -0.2, 4.2); cab.add(luz)
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hg = hc.getContext('2d'), hr = hg.createRadialGradient(64, 64, 4, 64, 64, 62); hr.addColorStop(0, 'rgba(255,90,60,0.9)'); hr.addColorStop(0.25, 'rgba(255,50,25,0.34)'); hr.addColorStop(1, 'rgba(255,20,0,0)'); hg.fillStyle = hr; hg.fillRect(0, 0, 128, 128)
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(hc), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); halo.position.set(0, -0.12, 3.1); cab.add(halo)
  // brazos
  const seg = (m, r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 18), m); o.geometry.translate(0, 0.5, 0); return o }
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, new T.SphereGeometry(0.58, 18, 14), piel).scale.set(1, 0.55, 1.15)
    const dedos = [-0.42, -0.14, 0.14, 0.42].map((x, i) => { const d = new T.Group(), d2 = new T.Group(); d.position.set(x, 0, 0.42); d.rotation.y = x * 0.5; mano.add(d); add(d, new T.CapsuleGeometry(0.14, 0.8, 6, 12), piel, 0, 0, 0.45).rotation.x = Math.PI / 2; d2.position.z = 0.95; d.add(d2); add(d2, new T.CapsuleGeometry(0.125, 0.7, 6, 12), piel, 0, 0, 0.4).rotation.x = Math.PI / 2; return { d, d2, i } })
    return { s, sup: seg(tela, 0.8, 0.62), inf: seg(tela, 0.7, 0.55), mun: seg(piel, 0.3, 0.26), codo: add(root, new T.SphereGeometry(0.68, 16, 12), tela), mano, dedos }
  })
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  const AZUL = new T.Color('#2a7af2'), AZ2 = new T.Color('#1f62cc'), col = new T.Color(); let clave = ''
  return { root, cab, halo: halo.material, pon({ pos = [0, 0, 0], giro = 0, cabeza = null, mira = null, boca = 0, ojos = 0.7, nariz: n = 0, feliz = 0, manoI = null, manoD = null, t = 0, inclina = 0, ladeo = 0, paso = null, bufandas = 1, azul = false, abre = 0 }) {
    root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; const res = Math.sin(t * 1.1) * 0.12
    cuerpo.rotation.set(inclina * Math.PI / 180, 0, paso == null ? 0 : Math.sin(paso) * 0.05); cuerpo.position.y = paso == null ? 0 : Math.abs(Math.cos(paso)) * 0.22; root.updateMatrixWorld(true)
    const base = cuerpo.localToWorld(new T.Vector3(0, 13.9 + res * 0.4, 0.2)), H = cabeza ? V(cabeza) : root.localToWorld(new T.Vector3(0, 19, 4)); H.y += res; H.x += Math.sin(t * 0.7) * 0.06
    cab.position.copy(root.worldToLocal(H.clone())); const Q = V(mira ?? [H.x, H.y - 1, H.z + 10]), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(Q, H, Y)).multiply(new T.Quaternion().setFromAxisAngle(Z, ladeo * Math.PI / 180))
    cab.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw))
    const atras = Z.clone().negate().applyQuaternion(qw), fin = H.clone().addScaledVector(atras, 1.1).add(new T.Vector3(0, -0.9, 0)), alto = Math.max(2.2, (base.y - H.y) * 0.45 + 2.4)
    const c1 = base.clone().add(new T.Vector3(0, alto, 0)), c2 = fin.clone().addScaledVector(atras, 2.4).add(new T.Vector3(0, H.y < base.y ? 2.8 : -0.6, 0))
    const cur = new T.CubicBezierCurve3(...[base, c1, c2, fin].map((q) => root.worldToLocal(q.clone()))); cuello.geometry.dispose(); cuello.geometry = new T.TubeGeometry(cur, 48, 0.62, 16)
    const o = new T.Object3D(), vis = azul ? N : Math.round(N * bufandas); aros.count = vis
    for (let i = 0; i < vis; i++) { const k = (i + 0.3) / N * 0.92; o.position.copy(cur.getPointAt(k)); o.quaternion.setFromUnitVectors(Z, cur.getTangentAt(k)); o.rotateX(Math.sin(i * 2.3) * 0.2); o.scale.setScalar(1.12 - 0.32 * k + 0.08 * Math.sin(i * 3)); o.scale.z = 1.25; o.updateMatrix(); aros.setMatrixAt(i, o.matrix); aros.setColorAt(i, azul ? (i % 2 ? AZUL : AZ2) : col.set(LANA[(i * 4) % LANA.length])) }
    aros.instanceMatrix.needsUpdate = true; if (aros.instanceColor) aros.instanceColor.needsUpdate = true
    colas.forEach((q, i) => { q.visible = azul ? i === 1 || i === 3 : i < Math.round(colas.length * bufandas); q.material.color.set(azul ? '#2a7af2' : LANA[i]); q.rotation.z = Math.sin(t * 1.3 + i) * 0.06; q.rotation.x = -0.12 - Math.abs(Math.sin(t * 0.9 + i)) * 0.05 })
    for (const b of brazos) {
      const h = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(b.s * 2.6, 12.6, 0.1))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 3.5, 2.6 + res, 1.6 + (paso == null ? 0 : Math.sin(paso) * b.s * 1.2)), d = m.clone().sub(h), l = Math.min(d.length(), 13.2); if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
      const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.75, 0.1, -0.65).normalize().multiplyScalar(Math.sqrt(Math.max(0, 44 - l * l / 4)))), mu = codo.clone().lerp(m, 0.8)
      tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, mu); tiende(b.mun, mu, m); b.mano.position.copy(m); b.mano.quaternion.setFromUnitVectors(Z, m.clone().sub(codo).normalize())
      for (const f of b.dedos) { f.d.rotation.x = mez(0.2, 0, abre) + Math.sin(t * 0.9 + f.i) * 0.05; f.d2.rotation.x = mez(0.5, 0.05, abre) }
    }
    matN.emissiveIntensity = n * 2.2; luz.intensity = n * 60; halo.visible = n > 0.02; halo.scale.setScalar(2.6 + n * 2.6); halo.material.opacity = n * 0.6
    const q = [boca, ojos, feliz, n].map((v) => Math.round(cl(v) * 12) / 12); if (q.join() !== clave) { clave = q.join(); rostro(g2, ...q); tc.needsUpdate = true }
  } }
}
