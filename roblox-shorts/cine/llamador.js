// stick3DD (Capítulo 12): EL QUE TE LLAMA, el coleccionista de nombres. Monstruo original nuestro.
// Alto como un farol, abrigo larguísimo que arrastra cubierto de etiquetas "Hola, me llamo…" cosidas con hilo rojo,
// cabeza de costal con ojos de botón, un cuello de tela lleno de bocas cosidas y dedos de aguja.
// const Q = llamador(); scene.add(Q.root)
// Q.pon({ pos, giro, cabeza:[x,y,z] (mundo), mira:[x,y,z], boca:0..1 (la del centro), bocas:0..1 (las del cuello), ojos:0..1 (brillo),
//         manoI, manoD, inclina, ladeo, paso, t, etiquetas:0..1 (cuántas lleva), vuelan:0..1 (salen volando como pájaros), blanca:0..1 (brillo de la del pecho) })
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, mez } from './nucleo.js'
const V = (a) => new T.Vector3(...a), TELA = '#2b2733', COSTAL = '#cdbf9f', HILO = '#c22a2a'
export const NOMBRES = ['ANA', 'LUIS', 'SOFÍA', 'TEO', 'MARA', 'PACO', 'NICO', 'RUTH', 'LEO', 'EVA', 'TOMÁS', 'IRIS', 'BETO', 'JULIA', 'DANI', 'OLGA', 'RAÚL', 'ELSA', 'MATEO', 'LIA', 'HUGO', 'NORA', 'SAÚL', 'ALMA', 'TINO', 'VERA', 'PABLO', 'ROSA', 'GIL', 'EMA', 'ÍÑIGO', 'ZOE']

/** Atlas de etiquetas: 8 x 8 tarjetitas blancas con banda roja, "HOLA, ME LLAMO" y un nombre escrito a mano. */
function atlas() {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'), r = azar(5), W = 256, H = 256
  for (let i = 0; i < 64; i++) {
    const x = (i % 8) * W, y = Math.floor(i / 8) * H, n = NOMBRES[i % NOMBRES.length]
    g.fillStyle = '#f3eee2'; g.fillRect(x, y, W, H); g.fillStyle = 'rgba(120,90,60,' + (0.08 + r() * 0.14) + ')'; g.fillRect(x, y + H * 0.6, W, H * 0.4)
    g.fillStyle = '#c4262c'; g.fillRect(x, y, W, 78); g.fillRect(x, y + H - 26, W, 26)
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 34px Arial'; g.fillText('HOLA', x + W / 2, y + 26); g.font = '700 22px Arial'; g.fillText('ME LLAMO', x + W / 2, y + 58)
    g.fillStyle = '#1a1620'; g.font = `italic 700 ${n.length > 5 ? 56 : 66}px "Comic Sans MS", cursive`; g.save(); g.translate(x + W / 2, y + 152); g.rotate((r() - 0.5) * 0.16); g.fillText(i === 63 ? '' : n, 0, 0); g.restore()
    g.strokeStyle = HILO; g.lineWidth = 5; g.setLineDash([14, 10]); g.strokeRect(x + 9, y + 9, W - 18, H - 18); g.setLineDash([])
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}
/** Cara de costal: boca cosida grande en el centro (se abre), cicatrices y puntadas. Centro del frente en x 512 de 2048. */
function rostro(g, boca) {
  const C = 512, r = azar(14); g.fillStyle = COSTAL; g.fillRect(0, 0, 2048, 1024)
  g.globalAlpha = 0.16; for (let y = 0; y < 1024; y += 6) { g.fillStyle = y % 12 ? '#7a6a4c' : '#f2e6c8'; g.fillRect(0, y, 2048, 2) } for (let x = 0; x < 2048; x += 6) { g.fillStyle = '#7a6a4c'; g.fillRect(x, 0, 2, 1024) } g.globalAlpha = 1
  for (let i = 0; i < 40; i++) { const x = r() * 2048, y = r() * 1024, R = 40 + r() * 120, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(60,40,30,0.16)'); q.addColorStop(1, 'rgba(60,40,30,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
  const cose = (pts, w = 7) => { g.strokeStyle = '#4a2a22'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.strokeStyle = HILO; g.lineWidth = 6; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], nx = -(d - b), ny = c - a, l = Math.hypot(nx, ny) || 1; for (let k = 0.2; k < 1; k += 0.3) { const px = a + (c - a) * k, py = b + (d - b) * k; g.beginPath(); g.moveTo(px - nx / l * 16, py - ny / l * 16); g.lineTo(px + nx / l * 16, py + ny / l * 16); g.stroke() } } }
  cose([[C - 330, 250], [C - 200, 300], [C - 120, 260]]); cose([[C + 280, 210], [C + 200, 330], [C + 340, 420]]); cose([[C - 60, 120], [C + 40, 90], [C + 140, 130]])
  const W = 230, y = 640, ab = 8 + boca * 150, p = new Path2D(); p.moveTo(C - W, y); p.quadraticCurveTo(C, y - 30 - ab * 0.4, C + W, y); p.quadraticCurveTo(C, y + 30 + ab * 1.6, C - W, y); p.closePath()
  g.fillStyle = '#16080a'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#6b1f2a'; g.beginPath(); g.ellipse(C, y + ab * 0.8, 120, ab * 0.45, 0, 0, 7); g.fill(); g.restore()
  g.strokeStyle = HILO; g.lineWidth = 9; g.lineCap = 'round'; for (let k = -W + 30; k < W; k += 42) { const yy = y + 6 * Math.cos(k / W * 1.5); g.beginPath(); g.moveTo(C + k, yy - 26 - ab * 0.32); g.lineTo(C + k + 6, yy + 26 + ab * 1.05); g.stroke() }   // puntadas que se estiran al abrir
  g.lineWidth = 12; g.strokeStyle = '#3a2420'; g.stroke(p)
}
/** El cuello: tela oscura con 7 bocas cosidas que se abren a la vez (bocas 0..1). */
function cuelloTx(g, k) {
  g.fillStyle = '#3a3340'; g.fillRect(0, 0, 1024, 512); g.globalAlpha = 0.18; for (let y = 0; y < 512; y += 8) { g.fillStyle = '#1a1620'; g.fillRect(0, y, 1024, 3) } g.globalAlpha = 1
  const B = [[90, 120], [300, 330], [520, 150], [700, 380], [880, 200], [180, 420], [620, 60]]
  B.forEach(([x, y], i) => { const a = 6 + k * (24 + (i % 3) * 8), w = 50 + (i % 2) * 14; g.fillStyle = '#c9a898'; g.beginPath(); g.ellipse(x, y, w + 12, a + 14, 0, 0, 7); g.fill(); g.fillStyle = '#150709'; g.beginPath(); g.ellipse(x, y, w, a, 0, 0, 7); g.fill(); g.strokeStyle = HILO; g.lineWidth = 4; for (let q = -w + 10; q < w; q += 16) { g.beginPath(); g.moveTo(x + q, y - a - 8); g.lineTo(x + q, y + a + 8); g.stroke() } })
}

export function llamador() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo)
  const rel = M('#fff', { tex: 'fabric', liso: 1 }).normalMap, abrigo = new T.MeshStandardMaterial({ color: TELA, roughness: 1, side: T.DoubleSide, normalMap: rel }), piel = M(COSTAL, { tex: 'fabric', liso: 1, rug: 1 })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  // abrigo largo que arrastra (perfil = radio por altura; se usa también para pegar las etiquetas)
  const PER = [[4.6, 0.15], [4.0, 1.4], [3.3, 4.6], [2.8, 8.2], [2.7, 10.6], [3.1, 12.2], [2.6, 13.4], [1.4, 14.1], [0.7, 14.3]], curva = new T.SplineCurve(PER.map((p) => new T.Vector2(...p)))
  const radio = (y) => { let best = PER[0][0], d = 1e9; for (const q of curva.getPoints(80)) { const e = Math.abs(q.y - y); if (e < d) { d = e; best = q.x } } return best }
  { const g = new T.LatheGeometry(curva.getPoints(44), 90), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = cl(1 - y / 12), f = 1 + b * 0.1 * Math.sin(a * 7 + Math.sin(a * 3)) ; p.setXYZ(i, x * f, y - (y < 1.2 ? Math.abs(Math.sin(a * 6)) * 0.3 : 0), z * f * 0.78) }
    g.computeVertexNormals(); add(cuerpo, g, abrigo) }
  for (const s of [-1, 1]) { const o = add(cuerpo, new T.BoxGeometry(1.1, 6.5, 0.18), abrigo, s * 1.25, 10.6, 2.0); o.rotation.set(-0.12, s * 0.35, s * 0.08) }   // solapas
  for (let i = 0; i < 5; i++) add(cuerpo, new T.CylinderGeometry(0.22, 0.22, 0.12, 16), M('#8a6a3a', { metal: 0.5, rug: 0.4 }), 0, 4.5 + i * 1.6, radio(4.5 + i * 1.6) * 0.78 + 0.05).rotation.x = Math.PI / 2   // botones
  // etiquetas: 124 tarjetas del atlas cosidas por todo el abrigo
  const atl = atlas(), N = 124, r = azar(23), geo = new T.PlaneGeometry(1.05, 1.05), uvB = geo.attributes.uv.array.slice(), uv = new Float32Array(N * 2)
  const et = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map: atl, roughness: 0.9, side: T.DoubleSide }), N); et.castShadow = true; et.frustumCulled = false; cuerpo.add(et)
  geo.setAttribute('cel', new T.InstancedBufferAttribute(uv, 2))
  et.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cel;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (uv + cel) / 8.0;') }
  const base = Array.from({ length: N }, (_, i) => {
    const y = 1.2 + r() * 11.6, a = (r() - 0.5) * Math.PI * 1.75, R = radio(y) + 0.06, x = Math.sin(a) * R, z = Math.cos(a) * R * 0.78, cel = Math.floor(r() * 63); uv[i * 2] = cel % 8; uv[i * 2 + 1] = 7 - Math.floor(cel / 8)
    return { p: V([x, y, z]), ry: a, rz: (r() - 0.5) * 0.5, s: 0.75 + r() * 0.45, d: r() * 0.45, v: V([Math.sin(a) * (6 + r() * 14), 9 + r() * 16, Math.cos(a) * (4 + r() * 10) + (r() - 0.5) * 8]), f: r() * 6 }
  })
  const blanca = add(cuerpo, new T.PlaneGeometry(1.9, 1.9), new T.MeshStandardMaterial({ map: atl, roughness: 0.8, emissive: '#fff3d0', emissiveMap: atl, emissiveIntensity: 0 }), 0.15, 9.3, radio(9.3) * 0.78 + 0.12)
  { const q = blanca.geometry.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) + 7) / 8, (q.getY(i) + 0) / 8) }   // la celda 63: sin nombre
  // cuello de tela con bocas
  const cc = document.createElement('canvas'); cc.width = 1024; cc.height = 512; const gc = cc.getContext('2d'), tcu = new T.CanvasTexture(cc); tcu.colorSpace = T.SRGBColorSpace; tcu.wrapS = T.RepeatWrapping; tcu.repeat.set(2, 1)
  const cuello = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ map: tcu, roughness: 1 })); cuello.castShadow = true; cuello.frustumCulled = false; root.add(cuello)
  // cabeza: costal con ojos de botón
  const cab = new T.Group(); root.add(cab); const fc = document.createElement('canvas'); fc.width = 2048; fc.height = 1024; const g2 = fc.getContext('2d'), tc = new T.CanvasTexture(fc); tc.colorSpace = T.SRGBColorSpace; tc.anisotropy = 8
  add(cab, new T.SphereGeometry(2, 64, 48), new T.MeshStandardMaterial({ map: tc, roughness: 1, normalMap: rel })).scale.set(1.05, 1.32, 0.95)
  { const nudo = add(cab, new T.ConeGeometry(0.9, 1.6, 18), piel, 0, 2.9, -0.3); nudo.rotation.x = -0.3; for (let i = 0; i < 6; i++) { const o = add(cab, new T.ConeGeometry(0.25, 1.2, 8), piel, Math.sin(i) * 0.6, 3.6, Math.cos(i) * 0.6 - 0.3); o.rotation.set(Math.cos(i) * 0.7, 0, -Math.sin(i) * 0.7) } }
  const pup = new T.MeshStandardMaterial({ color: '#ffe9a0', emissive: '#ffd060', emissiveIntensity: 0 })
  const ojo = [[-0.78, 0.55, 0.62, '#2a2a30'], [0.82, 0.62, 0.48, '#7a1f24']].map(([x, y, R, col]) => {
    const b = new T.Group(); b.position.set(x, y, 1.78); b.lookAt(x * 3, y * 1.5, 6); cab.add(b)
    add(b, new T.CylinderGeometry(R, R, 0.2, 32), M(col, { rug: 0.35 })).rotation.x = Math.PI / 2
    add(b, new T.TorusGeometry(R * 0.8, R * 0.09, 8, 28), M(col, { rug: 0.3 }), 0, 0, 0.1)
    for (const [a, c] of [[R * 0.3, R * 0.3], [-R * 0.3, R * 0.3], [R * 0.3, -R * 0.3], [-R * 0.3, -R * 0.3]]) add(b, new T.CylinderGeometry(0.07, 0.07, 0.24, 10), M('#0a0a0c'), a, c, 0.02).rotation.x = Math.PI / 2
    for (const s of [-1, 1]) { const h = add(b, new T.BoxGeometry(R * 1.3, 0.08, 0.06), M(HILO), 0, 0, 0.13); h.rotation.z = s * 0.78 }
    add(b, new T.SphereGeometry(0.1, 12, 10), pup, R * 0.05, R * 0.05, 0.2); return b
  })
  const luzO = new T.PointLight('#ffd27a', 0, 14, 1.6); luzO.position.set(0, 0.6, 3.2); cab.add(luzO)
  // brazos largos en mangas, con dedos de aguja
  const seg = (m, r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 18), m); o.geometry.translate(0, 0.5, 0); return o }
  const acero = M('#c9ced6', { metal: 0.85, rug: 0.22 }), ojal = M('#8a8f98', { metal: 0.8, rug: 0.3 })
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, new T.SphereGeometry(0.5, 18, 14), piel).scale.set(1, 0.6, 1.1)
    const dedos = [-0.36, -0.12, 0.12, 0.36].map((x, i) => { const d = new T.Group(); d.position.set(x, 0, 0.35); d.rotation.y = x * 0.45; mano.add(d); const l = 2.3 + (i === 1 || i === 2 ? 0.5 : 0), a = add(d, new T.ConeGeometry(0.075, l, 10), acero, 0, 0, l / 2 + 0.1); a.rotation.x = Math.PI / 2; const o = add(d, new T.TorusGeometry(0.09, 0.03, 6, 12), ojal, 0, 0, 0.18); o.rotation.y = Math.PI / 2; return { d, i } })
    const hilo = add(mano, new T.CylinderGeometry(0.018, 0.018, 3, 6), M(HILO, { rug: 1 }), 0.12, -1.4, 0.6); hilo.rotation.x = 0.3
    return { s, sup: seg(abrigo, 0.72, 0.58), inf: seg(abrigo, 0.62, 0.52), mun: seg(piel, 0.26, 0.22), codo: add(root, new T.SphereGeometry(0.6, 16, 12), abrigo), mano, dedos }
  })
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  const o3 = new T.Object3D(); let clave = '', claveC = ''
  return { root, cab, blanca, punta(lado = 'D') { const b = brazos[lado === 'I' ? 0 : 1]; return b.mano.localToWorld(new T.Vector3(0, 0, 3.0)) },
    pon({ pos = [0, 0, 0], giro = 0, cabeza = null, mira = null, boca = 0, bocas = 0, ojos = 0.6, manoI = null, manoD = null, t = 0, inclina = 0, ladeo = 0, paso = null, etiquetas = 1, vuelan = 0, blanca: bl = 0, abre = 0 }) {
      root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; const res = Math.sin(t * 0.9) * 0.1
      cuerpo.rotation.set(inclina * Math.PI / 180, 0, paso == null ? 0 : Math.sin(paso) * 0.045); cuerpo.position.y = paso == null ? 0 : Math.abs(Math.cos(paso)) * 0.18; root.updateMatrixWorld(true)
      // etiquetas (pegadas, o volando como pájaros de papel)
      const vis = Math.round(N * etiquetas); et.count = N
      base.forEach((e, i) => {
        const k = cl((vuelan - e.d) / 0.55), ok = i < vis || k > 0; o3.position.copy(e.p).addScaledVector(e.v, k * k * (3 - 2 * k)); o3.position.y += Math.sin(t * 2 + e.f) * 0.3 * k
        o3.rotation.set(-0.08 + k * Math.sin(t * 3 + e.f) * 0.6, e.ry + k * e.f, e.rz + Math.sin(t * 1.1 + e.f) * 0.04); const al = 1 - k * 0.65 * Math.abs(Math.sin(t * 13 + e.f))   // aletean
        const g = 1 + k * 0.9; o3.scale.set(ok ? e.s * al * g : 0, ok ? e.s * g : 0, 1); o3.updateMatrix(); et.setMatrixAt(i, o3.matrix)
      }); et.instanceMatrix.needsUpdate = true
      blanca.material.emissiveIntensity = bl * 0.9
      // cabeza y cuello
      const B = cuerpo.localToWorld(new T.Vector3(0, 14.1 + res * 0.3, 0.3)), H = cabeza ? V(cabeza) : root.localToWorld(new T.Vector3(0, 18.2, 2.2)); H.y += res; H.x += Math.sin(t * 0.6) * 0.05
      cab.position.copy(root.worldToLocal(H.clone())); const Qm = V(mira ?? [H.x, H.y - 1, H.z + 10]), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(Qm, H, Y)).multiply(new T.Quaternion().setFromAxisAngle(Z, ladeo * Math.PI / 180))
      cab.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw))
      const atras = Z.clone().negate().applyQuaternion(qw), fin = H.clone().addScaledVector(atras, 0.4).add(new T.Vector3(0, -2.1, 0)), alto = Math.max(1.5, (B.y - H.y) * 0.4 + 1.6)
      const cur = new T.CubicBezierCurve3(...[B, B.clone().add(new T.Vector3(0, alto, 0)), fin.clone().addScaledVector(atras, 1.6).add(new T.Vector3(0, H.y < B.y ? 2.2 : -0.6, 0)), fin].map((q) => root.worldToLocal(q.clone())))
      cuello.geometry.dispose(); cuello.geometry = new T.TubeGeometry(cur, 40, 0.85, 18)
      for (const b of brazos) {
        const h = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(b.s * 2.4, 12.4, 0.2))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 3.2, 3.4 + res, 1.8 + (paso == null ? 0 : Math.sin(paso) * b.s)), d = m.clone().sub(h), l = Math.min(d.length(), 13); if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
        const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.75, 0.1, -0.65).normalize().multiplyScalar(Math.sqrt(Math.max(0, 42.25 - l * l / 4)))), mu = codo.clone().lerp(m, 0.82)
        tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, mu); tiende(b.mun, mu, m); b.mano.position.copy(m); b.mano.quaternion.setFromUnitVectors(Z, m.clone().sub(codo).normalize())
        for (const f of b.dedos) { f.d.rotation.x = mez(0.35, -0.05, abre) + Math.sin(t * 1.7 + f.i) * 0.06; f.d.rotation.y = (f.i - 1.5) * mez(0.06, 0.3, abre) }
      }
      pup.emissiveIntensity = ojos * 5; luzO.intensity = ojos * 14
      const q = Math.round(cl(boca) * 12) / 12; if (q + '' !== clave) { clave = q + ''; rostro(g2, q); tc.needsUpdate = true }
      const qc = Math.round(cl(bocas) * 8) / 8; if (qc + '' !== claveC) { claveC = qc + ''; cuelloTx(gc, qc); tcu.needsUpdate = true }
    } }
}
