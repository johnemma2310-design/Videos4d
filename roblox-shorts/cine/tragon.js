// stick3DD (Capítulo 13): EL TRAGÓN, el gigante que huele la comida tirada y se traga casas enteras. Monstruo original nuestro.
// Más alto que la torre del reloj (~85 studs). Camina en cuatro patas; panza transparente con lo que se ha tragado; boca vertical
// de la barbilla a la panza que se abre como cierre; 12 ojitos amarillos con parpadeo propio; nariz-flor; baba; dedos de cuchara.
// const G = tragon(); scene.add(G.root)
// G.pon({ pos, giro, t, paso, boca:0..1, ojos:0..1, mira:[x,y] (pupilas, -1..1), nariz:0..1, agacha: grados (baja el frente),
//         manoI, manoD: [x,y,z] mundo (dónde ponen las manos; por defecto en el piso), abre:0..1 (dedos), baba:0..1, casas:0..n,
//         panza:0..1 (brillo de adentro), tiembla:0..1 })
// panza() = el interior (verde, tibio, con casas flotando). velo() = la pared de la panza vista desde adentro, para ponerla frente a la cámara.
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, mez } from './nucleo.js'
import { casa } from './calle.js'
import { bici, sofa, buzon } from './comida.js'
const V = (a) => new T.Vector3(...a), PIEL = '#8f9c7c'

function pielTx() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), r = azar(41)
  g.fillStyle = PIEL; g.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 420; i++) { const x = r() * 2048, y = r() * 1024, R = 20 + r() * 110, q = g.createRadialGradient(x, y, 0, x, y, R), k = r(); const col = k < 0.4 ? '70,82,58' : k < 0.7 ? '170,150,120' : k < 0.85 ? '150,110,120' : '200,210,160'; q.addColorStop(0, `rgba(${col},0.22)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
  g.strokeStyle = 'rgba(60,64,48,0.35)'; g.lineCap = 'round'
  for (let i = 0; i < 260; i++) { let x = r() * 2048, y = r() * 1024; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += 8 + r() * 14; g.lineTo(x, y) } g.stroke() }   // arrugas
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t
}
/** Esfera abollada: lonjas y bultos. */
function bulto(rx, ry, rz, seed, caida = 0.12) {
  const g = new T.SphereGeometry(1, 96, 64), p = g.attributes.position, r = azar(seed), f = [r() * 6, r() * 6, r() * 6]
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.045 * Math.sin(y * 9 + f[0]) + 0.035 * Math.sin(x * 7 + z * 5 + f[1]) + 0.03 * Math.sin(z * 11 + f[2]); p.setXYZ(i, x * rx * n, (y - (y < 0 ? caida * (1 - y * y) * 0 : 0)) * ry * n - (y < 0 ? caida * ry * (1 + y) * (1 - (1 + y)) : 0), z * rz * n) }
  g.computeVertexNormals(); return g
}

export function tragon() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo)
  const tx = pielTx(), piel = new T.MeshStandardMaterial({ map: tx, roughness: 0.42, metalness: 0.02, normalMap: M('#fff', { tex: 'fabric', liso: 1 }).normalMap, normalScale: new T.Vector2(0.6, 0.6) })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  const piv = new T.Group(); piv.position.set(0, 30, -18); cuerpo.add(piv); const B = new T.Group(); B.position.set(0, -30, 18); piv.add(B)   // agacharse gira sobre la cadera de atrás
  add(B, bulto(20, 24, 27, 3), piel, 0, 52, -4)                                       // lomo
  add(B, bulto(15, 13, 12, 5), piel, 0, 64, 12)                                       // frente enorme
  for (const s of [-1, 1]) add(B, bulto(7, 6, 7, 7 + s), piel, s * 13, 44, 12)        // papadas a los lados de la boca
  { const r = azar(19), w = new T.InstancedMesh(new T.SphereGeometry(1, 12, 10), M('#b88a8a', { rug: 0.5 }), 70), o = new T.Object3D()   // verrugas
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, b = (r() - 0.3) * 1.3; o.position.set(Math.cos(a) * Math.cos(b) * 20, 52 + Math.sin(b) * 24, -4 + Math.sin(a) * Math.cos(b) * 27); o.scale.setScalar(0.5 + r() * 1.1); o.updateMatrix(); w.setMatrixAt(i, o.matrix) } w.castShadow = true; B.add(w) }
  // panza transparente con lo que se tragó
  const panzaM = new T.MeshStandardMaterial({ color: '#b6d99a', roughness: 0.15, transparent: true, opacity: 0.38, emissive: '#3f7a2a', emissiveIntensity: 0.25, depthWrite: false, side: T.DoubleSide })
  const pz = add(B, bulto(18, 15, 20, 11, 0), panzaM, 0, 31, 6); pz.castShadow = false; pz.renderOrder = 2
  const luzP = new T.PointLight('#9cff7a', 0, 40, 1.4); luzP.position.set(0, 30, 6); B.add(luzP)
  const dentro = new T.Group(); dentro.position.set(0, 31, 6); B.add(dentro)
  const tragadas = [0, 4, 7].map((k, i) => { const h = casa(k); h.scale.setScalar(0.3); h.position.set([-8, 6, 0][i], [-6, -3, -5][i], [-6, -2, 9][i]); h.rotation.set([0.3, -0.2, 0.5][i], [0.8, -0.6, 2.4][i], [0.2, 0.4, -0.3][i]); dentro.add(h); return h })
  const cosas = [[bici(), [7, 4, 8], 2.2], [sofa(), [-6, 3, 9], 1.6], [buzon(), [10, -2, -6], 1.8], [bici(), [-11, 0, 2], 1.8]].map(([o, p, s], i) => { o.position.set(...p); o.scale.setScalar(s); o.rotation.set(i * 0.9, i * 1.7, i * 0.6); dentro.add(o); return o })
  // la boca: dos labios verticales que se abren como cierre
  const boca = new T.Group(); boca.position.set(0, 46, 23.4); B.add(boca); boca.rotation.x = -0.12
  const labio = M('#7a5a5e', { rug: 0.4 }), encia = M('#6b1f2e', { rug: 0.5 }), diente = M('#e8e0c4', { rug: 0.35 })
  const hueco = add(boca, new T.SphereGeometry(1, 40, 30), new T.MeshStandardMaterial({ color: '#1a0508', roughness: 0.9 }), 0, 0, -1.2); hueco.scale.set(1, 12, 3)
  const lengua = add(boca, new T.SphereGeometry(1, 30, 20), M('#a8404e', { rug: 0.35 }), 0, -7, 0.2); lengua.scale.set(4, 3.5, 2.6)
  const labios = [-1, 1].map((s) => {
    const g = new T.Group(); boca.add(g); const l = add(g, new T.CapsuleGeometry(1.8, 21, 8, 20), labio); l.scale.set(1, 1, 1.3)
    for (let i = 0; i < 9; i++) { const d = add(g, new T.SphereGeometry(1, 16, 12), diente, -s * 1.3, -9.5 + i * 2.4, 0.9); d.scale.set(1.05, 1.1, 0.9) }
    add(g, new T.CapsuleGeometry(0.9, 20, 6, 12), encia, -s * 0.7, 0, 0.4); return g
  })
  // babas que cuelgan del labio de abajo
  const babaM = new T.MeshStandardMaterial({ color: '#dff2c4', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75, emissive: '#5a7a3a', emissiveIntensity: 0.15 })
  const babas = [[-3, 9], [-0.5, 14], [2.4, 7], [4, 11]].map(([x, l], i) => { const m = new T.Mesh(new T.BufferGeometry(), babaM), gota = add(B, new T.SphereGeometry(0.75, 16, 12), babaM); m.frustumCulled = false; B.add(m); return { m, gota, x, l, i } })
  // 12 ojitos en la frente
  const amar = new T.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb000', emissiveIntensity: 0.6, roughness: 0.25 }), neg = M('#0a0806', { rug: 0.2 })
  const ojos = []; { const r = azar(8); for (let i = 0; i < 12; i++) {
    const fila = i < 5 ? 0 : i < 9 ? 1 : 2, n = [5, 4, 3][fila], k = i - [0, 5, 9][fila], a = (k - (n - 1) / 2) * 0.32 + (r() - 0.5) * 0.06, y = 62 + fila * 4.2 + (r() - 0.5)
    const g = new T.Group(), R = 1.3 + r() * 0.9; g.position.set(Math.sin(a) * 15.5, y, 12 + Math.cos(a) * 11.6 * Math.sqrt(Math.max(0.15, 1 - ((y - 64) / 13) ** 2))); g.lookAt(g.position.x * 3, y + 2, 60); B.add(g)
    add(g, new T.SphereGeometry(R * 1.25, 18, 14), piel).scale.set(1, 1, 0.5)   // párpado/cuenca
    const bola = new T.Group(); bola.position.z = R * 0.35; g.add(bola); add(bola, new T.SphereGeometry(R, 22, 16), amar); const pu = add(bola, new T.BoxGeometry(R * 0.32, R * 1.3, 0.3), neg, 0, 0, R * 0.92)
    ojos.push({ g, bola, pu, R, f: r() * 9, v: 0.35 + r() * 0.5 })
  } }
  const luzO = new T.PointLight('#ffc040', 0, 40, 1.5); luzO.position.set(0, 68, 32); B.add(luzO)
  // nariz-flor
  const nariz = new T.Group(); nariz.position.set(0, 59.6, 27.6); nariz.rotation.x = 0.25; B.add(nariz); add(nariz, new T.SphereGeometry(1.4, 18, 14), M('#2a0e10'))
  const petalos = Array.from({ length: 7 }, (_, i) => { const p = new T.Group(); p.rotation.z = i / 7 * Math.PI * 2; nariz.add(p); const h = new T.Group(); p.add(h); const o = add(h, new T.SphereGeometry(1, 16, 12), M('#c98a8e', { rug: 0.45 }), 0, 2.2, 0); o.scale.set(1.2, 2.4, 0.5); return h })
  // patas de atrás
  const patas = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 15, 30, -20); cuerpo.add(g); add(g, new T.CylinderGeometry(7, 5.5, 18, 20), piel, 0, -8, 0); const sh = new T.Group(); sh.position.y = -16; g.add(sh); add(sh, new T.CylinderGeometry(5, 4.5, 14, 18), piel, 0, -7, 0); const pie = add(sh, bulto(6, 2.4, 8, 30 + s), piel, 0, -13.2, 2.5); for (let k = -1; k <= 1; k++) add(sh, new T.SphereGeometry(1.6, 12, 10), M('#3a3a30', { rug: 0.4 }), k * 3, -13.6, 9.6); return { g, sh, s } })
  // brazos (patas de adelante) con manos de cuchara, por IK
  const seg = (r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 20), piel); o.geometry.translate(0, 0.5, 0); return o }
  const metal = M('#c4c8cc', { metal: 0.85, rug: 0.25 })
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, bulto(5, 2.6, 5, 40 + s), piel)
    const dedos = [-3, -1, 1, 3].map((x, i) => { const d = new T.Group(); d.position.set(x * 1.2, 0, 4); mano.add(d); const c = add(d, new T.CylinderGeometry(0.55, 0.75, 6, 10), piel, 0, 0, 3); c.rotation.x = Math.PI / 2; const cu = add(d, new T.SphereGeometry(1.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal, 0, 0.2, 7.2); cu.scale.set(1, 0.5, 1.4); cu.rotation.x = Math.PI; return d })
    return { s, sup: seg(5.5, 4.6), inf: seg(4.6, 3.8), codo: add(root, new T.SphereGeometry(5, 18, 14), piel), mano, dedos }
  })
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  return { root, boca, pz, dentro, tragadas,
    pon({ pos = [0, 0, 0], giro = 0, t = 0, paso = null, boca: ab = 0, ojos: oj = 1, mira = [0, 0], nariz: na = 0, agacha = 0, manoI = null, manoD = null, abre = 0, baba = 0.6, casas = 3, panza = 0.4, tiembla = 0 }) {
      root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180
      const res = Math.sin(t * 0.8) * 0.5, tb = tiembla * Math.sin(t * 37) * 0.6
      cuerpo.position.set(tb, (paso == null ? 0 : Math.abs(Math.sin(paso)) * 1.2) + res * 0.4, 0); cuerpo.rotation.z = paso == null ? 0 : Math.sin(paso) * 0.03
      piv.rotation.x = agacha * Math.PI / 180 + res * 0.004
      for (const p of patas) { const a = paso == null ? 0 : Math.sin(paso + (p.s > 0 ? Math.PI : 0)) * 0.3; p.g.rotation.x = a; p.sh.rotation.x = paso == null ? 0 : Math.max(0, -Math.sin(paso + (p.s > 0 ? Math.PI : 0))) * 0.5 }
      // boca
      const k = cl(ab); labios[0].position.x = -1.6 - k * 7.5; labios[1].position.x = 1.6 + k * 7.5; for (const [i, l] of labios.entries()) l.rotation.z = (i ? -1 : 1) * k * 0.08
      hueco.scale.set(0.6 + k * 8.5, 11.5, 2 + k * 3); lengua.position.z = 0.2 + k * 1.5; lengua.visible = k > 0.08
      // ojos
      for (const o of ojos) { const pp = Math.sin(t * o.v * 2.6 + o.f), cierra = pp > 0.96 ? (pp - 0.96) / 0.04 : 0; o.bola.scale.set(1, Math.max(0.06, oj * (1 - cierra)), 1); o.pu.position.x = mira[0] * o.R * 0.45 + Math.sin(t * 0.7 + o.f) * 0.1; o.pu.position.y = mira[1] * o.R * 0.45 }
      amar.emissiveIntensity = 0.5 + oj * 0.9; luzO.intensity = oj * 45
      for (const p of petalos) p.rotation.x = mez(0.05, -1.1, cl(na)) + Math.sin(t * 6) * 0.05 * na
      // casas y cosas dentro de la panza
      tragadas.forEach((h, i) => { h.visible = i < casas; h.position.y += Math.sin(t * 0.6 + i) * 0.004; h.rotation.y += 0.0015 }); for (const [i, o] of cosas.entries()) o.rotation.y = i * 1.7 + t * 0.15
      panzaM.emissiveIntensity = 0.15 + panza * 0.5; luzP.intensity = panza * 220
      root.updateMatrixWorld(true)
      // babas
      const bl = boca.localToWorld(new T.Vector3(0, -11, 1.2)), bloc = B.worldToLocal(bl.clone())
      for (const b of babas) { const L = b.l * (0.3 + 0.7 * baba) * (1 + 0.1 * Math.sin(t * 1.3 + b.i)), sw = Math.sin(t * 1.1 + b.i * 2) * 1.4, a = bloc.clone().add(new T.Vector3(b.x, 0, 0)), c = a.clone().add(new T.Vector3(sw * 0.4, -L * 0.5, 1.2)), e = a.clone().add(new T.Vector3(sw, -L, 0.6))
        const cur = new T.QuadraticBezierCurve3(a, c, e); b.m.geometry.dispose(); b.m.geometry = new T.TubeGeometry(cur, 16, 0.32, 8); b.gota.position.copy(e); b.m.visible = b.gota.visible = baba > 0.02 }
      // brazos
      for (const b of brazos) {
        const h = root.worldToLocal(B.localToWorld(new T.Vector3(b.s * 16, 42, 12))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 19, 2.6, 28), d = m.clone().sub(h), l = Math.min(d.length(), 35); if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
        const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.9, 0.2, -0.4).normalize().multiplyScalar(Math.sqrt(Math.max(0, 324 - l * l / 4))))
        tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, m); b.mano.position.copy(m); const dir = m.clone().sub(codo).normalize(); dir.y *= 0.25; b.mano.quaternion.setFromUnitVectors(Z, dir.normalize())
        for (const [i, f] of b.dedos.entries()) { f.rotation.x = mez(0.9, 0.05, abre) + Math.sin(t * 1.4 + i) * 0.04; f.rotation.y = (i - 1.5) * mez(0.05, 0.22, abre) }
      }
    } }
}

/** Interior de la panza: domo verde tibio, piso de baba, casas enteras flotando con la luz prendida, burbujas. Centro en el origen; piso en y 0. */
export function panza() {
  const root = new T.Group(), c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = azar(61)
  g.fillStyle = '#4f7a36'; g.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 512, R = 20 + r() * 80, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${r() < 0.5 ? '160,210,110' : '40,70,30'},0.25)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
  g.strokeStyle = 'rgba(200,240,150,0.35)'; for (let i = 0; i < 90; i++) { let x = r() * 1024, y = r() * 512; g.lineWidth = 1 + r() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y) } g.stroke() }   // venas de luz
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(3, 2)
  const domo = new T.Mesh(new T.SphereGeometry(46, 64, 40), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.3, side: T.BackSide, fog: false })); domo.scale.set(1.3, 0.75, 1.1); domo.position.y = 18; root.add(domo)
  const piso = new T.Mesh(new T.CircleGeometry(52, 64), new T.MeshStandardMaterial({ color: '#7fae4a', roughness: 0.08, metalness: 0.1, emissive: '#2a4a14', emissiveIntensity: 0.4 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; root.add(piso)
  const casas = [[1, -20, 9, -26, 0.25, 0.6], [6, 18, 13, -30, -0.2, -0.5], [3, -2, 22, -44, 0.1, 0.2], [5, 30, 6, -12, 0.4, -1.2]].map(([k, x, y, z, a, b]) => { const h = casa(k); h.position.set(x, y, z); h.rotation.set(a * 0.4, b, a); h.scale.setScalar(0.62); root.add(h); return { h, y, k } })
  const bur = Array.from({ length: 26 }, (_, i) => { const o = new T.Mesh(new T.SphereGeometry(0.4 + r() * 1.1, 16, 12), new T.MeshStandardMaterial({ color: '#e6ffd0', transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false })); root.add(o); return { o, x: (r() - 0.5) * 70, z: -r() * 45 + 8, v: 1 + r() * 2.5, f: r() * 30 } })
  const l1 = new T.PointLight('#a8ff7a', 140, 90, 1.2); l1.position.set(0, 26, -10); root.add(l1)
  return { root, casas, pon(t) { root.visible = true; for (const c of casas) { c.h.position.y = c.y + Math.sin(t * 0.5 + c.k) * 0.8; c.h.rotation.y += 0.0008 } for (const b of bur) b.o.position.set(b.x + Math.sin(t + b.f) * 0.6, ((b.f + t * b.v) % 34), b.z) } }
}
/** Pared de la panza vista desde adentro: plano verde translúcido con venas, para poner frente a la cámara. */
export function velo() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = azar(66), q = g.createRadialGradient(256, 256, 60, 256, 256, 380)
  q.addColorStop(0, 'rgba(150,220,110,0.05)'); q.addColorStop(1, 'rgba(40,90,30,0.7)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512)
  g.strokeStyle = 'rgba(40,80,30,0.5)'; for (let i = 0; i < 40; i++) { let x = r() * 512, y = r() * 512; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y) } g.stroke() }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace
  const o = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false })); o.renderOrder = 10; return o
}
