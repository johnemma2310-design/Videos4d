// stick3DD (Capítulo 15): LA BAILARINA, una caja de música de madera lacada más alta que las casas, que camina sobre seis
// patas de latón. Monstruo original nuestro (no es la muñeca de porcelana de otros canales: aquí el monstruo es la CAJA).
// Caja roja con filos dorados y flores incrustadas; la tapa se abre como boca (espejo y terciopelo azul por dentro, el peine
// de metal hace de dientes); al frente una vitrina con el cilindro de púas; atrás una llave dorada que gira sola; arriba
// la bailarina de porcelana SIN CARA (~12 studs) y, en la orilla de la tapa, pedestales para las figuritas.
// const B = bailarina(); scene.add(B.root)
// B.pon({ pos, giro, t, paso (fase de caminata; null = quieta), baja: studs (se agacha), tapa: 0..1, cilindro: vueltas,
//         llave: grados, gira: grados (la bailarina), inclina: grados (se inclina hacia el frente), ladea: grados (la cabeza),
//         brazos: 0 (arco arriba) .. 1 (abiertos hacia el frente), luz: 0..1, pies: [[x,z] x6] mundo (opcional) })
// B.sitio(i) = [x, y, z] mundo de la cara de arriba del pedestal i (0..6) cuando la tapa está cerrada. B.cabeza() = [x,y,z] de su cabeza.
// figura(H) = la bailarina sola (también la mini de las cajitas). porcelana(c) = vuelve figurita a un personaje (de los pies
// a la cabeza, blanco brillante con un borde que brilla). pedestal(). taller() = el taller de Doña Inés. delantal(), despertador(), laptop().
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir, azar, cl, mez, suave } from './nucleo.js'
import { rotulo } from './nombres.js'

export const LACA = '#8a161c', ORO = '#d9ab45', PORC = '#f8f6f1', MARFIL = '#f2e8d4', TERCIO = '#1d2c78'
const oro = () => M(ORO, { metal: 0.7, rug: 0.28 }), laton = () => M('#c8963a', { metal: 0.75, rug: 0.32 })
let YY = null; const Yv = () => (YY ??= new T.Vector3(0, 1, 0))
const orienta = (g, A, B) => { g.position.copy(A); g.quaternion.setFromUnitVectors(Yv(), B.clone().sub(A).normalize()) }
function ik(A, P, a, b, polo) {
  const d = P.clone().sub(A); const L = cl(d.length(), Math.abs(a - b) + 0.05, a + b - 0.05); const dir = d.normalize()
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), pp = polo.clone().sub(dir.clone().multiplyScalar(polo.dot(dir))).normalize()
  return [A.clone().addScaledVector(dir, x).addScaledVector(pp, h), A.clone().addScaledVector(dir, L)]
}
/** Segmento (cilindro) de largo L a lo largo de +y desde el origen del grupo. */
function seg(L, r1, r2, m, n = 16) { const g = new T.Group(), o = new T.Mesh(new T.CylinderGeometry(r2, r1, L, n), m); o.position.y = L / 2; o.castShadow = true; g.add(o); return g }
const bola = (p, r, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o }
const cil = (p, r1, r2, h, m, x, y, z, n = 28) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
/** Filos dorados de una caja w x h x d con base en y0. */
function filos(p, w, h, d, y0, e = 0.35, m = oro()) {
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) caja(p, e, h + e, e, m, sx * w / 2, y0 - e / 2, sz * d / 2)
  for (const y of [y0, y0 + h]) { for (const sz of [-1, 1]) caja(p, w + e, e, e, m, 0, y - e / 2, sz * d / 2); for (const sx of [-1, 1]) caja(p, e, e, d + e, m, sx * w / 2, y - e / 2, 0) }
}
/** Flor dorada incrustada (en el plano de la cara; mira a +z del grupo). */
function flor(p, x, y, z, R, giroY = 0) {
  const g = new T.Group(), m = oro(); g.position.set(x, y, z); g.rotation.y = giroY; p.add(g)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, o = new T.Mesh(new T.SphereGeometry(R * 0.42, 14, 10), m); o.scale.set(1, 0.55, 0.22); o.position.set(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, 0); o.rotation.z = a; g.add(o) }
  bola(g, R * 0.28, M('#f2e0a0', { metal: 0.5, rug: 0.25 })).scale.z = 0.4
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.SphereGeometry(R * 0.5, 12, 8), m); h.scale.set(0.35, 1, 0.18); h.position.set(s * R * 1.25, -R * 0.9, 0); h.rotation.z = s * 0.9; g.add(h) }
  return g
}

// ------------------------------------------------------------------ la bailarina de porcelana sin cara
/** Bailarina de porcelana de alto H (a 12 es la del monstruo). Mira a +z; el pie de apoyo en el origen.
 *  pon({ gira, inclina, ladea, brazos: 0 arco arriba .. 1 abiertos al frente }) */
export function figura(H = 12) {
  const s = H / 12, root = new T.Group(), lean = new T.Group(), spin = new T.Group(); root.add(lean); lean.add(spin); spin.scale.setScalar(s)
  const P = M(PORC, { rug: 0.16 }), PZ = M('#f0d2d4', { rug: 0.2 }), TU = M(MARFIL, { rug: 0.55 }), PELO = M('#4a3a34', { rug: 0.22 })
  const v = (x, y, z) => new T.Vector3(x, y, z)
  const hueso = (a, b, r1, r2, m) => { const g = seg(a.distanceTo(b), r1, r2, m); orienta(g, a, b); spin.add(g); return g }
  // pierna de apoyo en punta y pierna doblada (passé)
  hueso(v(0, 0.35, 0), v(0.05, 5.3, 0), 0.17, 0.46, P); const pun = new T.Mesh(new T.ConeGeometry(0.2, 0.5, 12), PZ); pun.rotation.x = Math.PI; pun.position.y = 0.3; spin.add(pun)
  hueso(v(0.3, 5.1, 0), v(2.2, 4.7, 0.5), 0.44, 0.36, P); hueso(v(2.2, 4.7, 0.5), v(0.4, 3.1, 0.15), 0.34, 0.2, P); bola(spin, 0.36, P, 2.2, 4.7, 0.5)
  // tutú de encaje rígido (dos capas con olas) y corpiño
  for (const [R, y, n] of [[3.5, 5.1, 14], [2.7, 5.45, 11]]) {
    const g = new T.CylinderGeometry(R, R * 0.55, 0.32, 96, 1), q = g.attributes.position
    for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), rr = Math.hypot(q.getX(i), q.getZ(i)); q.setY(i, q.getY(i) + Math.sin(a * n) * 0.16 * rr / R - (rr / R) * 0.25) }
    g.computeVertexNormals(); const o = new T.Mesh(g, TU); o.position.y = y; o.castShadow = true; spin.add(o)
  }
  const cor = new T.Mesh(new T.CylinderGeometry(0.85, 0.52, 2.7, 24), TU); cor.scale.z = 0.72; cor.position.y = 6.75; cor.castShadow = true; spin.add(cor)
  hueso(v(0, 7.9, 0), v(0, 8.75, 0), 0.3, 0.26, P)
  // cabeza lisa, sin cara, con el pelo pintado y el moño
  const cab = new T.Group(); cab.position.y = 8.7; spin.add(cab)
  bola(cab, 0.95, P, 0, 0.95, 0).scale.set(0.9, 1.1, 0.92)
  const pelo = new T.Mesh(new T.SphereGeometry(0.985, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), PELO); pelo.scale.set(0.9, 1.1, 0.92); pelo.position.y = 0.95; pelo.rotation.x = -0.75; cab.add(pelo)
  bola(cab, 0.46, PELO, 0, 1.75, -0.55)
  // brazos larguísimos
  const brazos = [-1, 1].map((sx) => { const a = seg(3.1, 0.24, 0.2, P), b = seg(3.0, 0.2, 0.13, P), m = new T.Group(); bola(m, 0.22, P).scale.set(0.8, 1.4, 0.5); spin.add(a, b, m); bola(spin, 0.27, P, sx * 0.85, 7.75, 0); return { sx, a, b, m } })
  const pon = ({ gira = 0, inclina = 0, ladea = 0, brazos: k = 0, cabeza = 0 } = {}) => {
    root.visible = true; spin.rotation.y = gira * Math.PI / 180; lean.rotation.x = inclina * Math.PI / 180; cab.rotation.set(cabeza * Math.PI / 180, 0, ladea * Math.PI / 180)
    for (const q of brazos) {
      const A = v(q.sx * 0.85, 7.75, 0), d1 = v(q.sx * mez(0.42, 0.55, k), mez(0.9, 0.12, k), mez(0.05, 0.82, k)).normalize(), E = A.clone().addScaledVector(d1, 3.1)
      const d2 = v(q.sx * mez(-0.72, 0.12, k), mez(0.68, -0.05, k), mez(0.08, 0.99, k)).normalize(), M2 = E.clone().addScaledVector(d2, 3.0)
      orienta(q.a, A, E); orienta(q.b, E, M2); q.m.position.copy(M2.clone().addScaledVector(d2, 0.25)); q.m.quaternion.copy(q.b.quaternion)
    }
  }
  pon(); return { root, pon, cab }
}

// ------------------------------------------------------------------ el monstruo
export function bailarina() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo)
  const W = 22, D = 16, HB = 13, LAC = M(LACA, { rug: 0.3, metal: 0.08 }), m = oro(), r = azar(15)
  // caja: cuerpo macizo, interior de terciopelo y el peine (dientes) en la orilla de enfrente
  caja(cuerpo, W, HB, D, LAC, 0, 0, 0, 8); filos(cuerpo, W, HB, D, 0, 0.45)
  caja(cuerpo, W - 1.6, 0.2, D - 1.6, M(TERCIO, { tex: 'fabric', liso: 1, rug: 1 }), 0, HB - 0.05, 0)
  const peine = M('#d8dde4', { metal: 0.9, rug: 0.2 }); for (let i = 0; i < 22; i++) caja(cuerpo, 0.5, 1.3 + (i % 2) * 0.25, 0.35, peine, -9.5 + i * 0.9, HB, D / 2 - 1.3)
  caja(cuerpo, W - 1.2, 0.5, 0.6, m, 0, HB - 0.2, D / 2 - 1.0)
  for (const s of [-1, 1]) { flor(cuerpo, s * (W / 2 + 0.06), HB * 0.55, 3.6, 2.2, s * Math.PI / 2); flor(cuerpo, s * (W / 2 + 0.06), HB * 0.55, -3.6, 2.2, s * Math.PI / 2) }
  for (const x of [-7.8, 7.8]) flor(cuerpo, x, HB * 0.5, D / 2 + 0.06, 1.9)
  // vitrina con el cilindro de púas
  const vit = new T.Group(); vit.position.set(0, 2.6, D / 2); cuerpo.add(vit)
  caja(vit, 10.6, 7.2, 0.1, M('#140608', { rug: 0.9 }), 0, 0, 0.05); filos(vit, 10.6, 7.2, 2.6, 0, 0.4); vit.children.slice(1).forEach((o) => (o.position.z += 1.3))
  const vid = new T.Mesh(new T.PlaneGeometry(10.2, 6.8), M('#dfeeff', { vidrio: 0.14, rug: 0.05 })); vid.position.set(0, 3.6, 2.6); vit.add(vid)
  const cilG = new T.Group(); cilG.position.set(0, 3.6, 1.25); vit.add(cilG)
  { const c = new T.Mesh(new T.CylinderGeometry(1.85, 1.85, 8.6, 40), laton()); c.rotation.z = Math.PI / 2; cilG.add(c); const pu = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.1, 0.5, 6), M('#e8e8ee', { metal: 0.9, rug: 0.2 }), 160), o = new T.Object3D()
    for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, x = -4 + r() * 8; o.position.set(x, Math.cos(a) * 2.0, Math.sin(a) * 2.0); o.rotation.set(a, 0, 0); o.updateMatrix(); pu.setMatrixAt(i, o.matrix) } cilG.add(pu)
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1.2, 12), m); e.rotation.z = Math.PI / 2; e.position.x = s * 4.8; cilG.add(e) } }
  const luzV = new T.PointLight('#ffc070', 0, 16, 1.6); luzV.position.set(0, 3.6, 2); vit.add(luzV)
  // llave dorada en la espalda
  const llave = new T.Group(); llave.position.set(0, HB * 0.55, -D / 2); cuerpo.add(llave)
  { const ej = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 4, 16), m); ej.rotation.x = Math.PI / 2; ej.position.z = -2; llave.add(ej); bola(llave, 1.2, m, 0, 0, -4.2)
    for (const s of [-1, 1]) { const o = new T.Mesh(new T.TorusGeometry(2.4, 0.75, 12, 28), m); o.position.set(s * 3.4, 0, -4.4); o.scale.set(1, 1.25, 1); o.castShadow = true; llave.add(o); const p2 = new T.Mesh(new T.CircleGeometry(2.0, 24), M('#7a1a18', { rug: 0.4, lado: 1 })); p2.position.set(s * 3.4, 0, -4.4); p2.scale.y = 1.25; llave.add(p2) } }
  // tapa (bisagra atrás), con el espejo por dentro, la bailarina y los pedestales de las figuritas
  const tapa = new T.Group(); tapa.position.set(0, HB, -D / 2); cuerpo.add(tapa)
  caja(tapa, W + 0.6, 2.2, D + 0.6, LAC, 0, 0, D / 2, 8); filos(tapa, W + 0.6, 2.2, D + 0.6, 0, 0.45); tapa.children.slice(1).forEach((o) => (o.position.z += D / 2))
  caja(tapa, W - 3, 0.3, D - 3, m, 0, 2.2, D / 2); caja(tapa, W - 4, 0.32, D - 4, LAC, 0, 2.2, D / 2)
  const esp = new T.Mesh(new T.PlaneGeometry(W - 3, D - 3), M('#d6e6f2', { metal: 0.85, rug: 0.06, luz: '#8fb0d0', k: 0.45 })); esp.rotation.x = Math.PI / 2; esp.position.set(0, -0.03, D / 2); tapa.add(esp)
  caja(tapa, W - 2.4, 0.1, 0.5, m, 0, -0.1, 1.2); caja(tapa, W - 2.4, 0.1, 0.5, m, 0, -0.1, D - 1.2)
  const esc = new T.Group(); esc.position.set(0, 2.5, 3.2); tapa.add(esc); cil(esc, 2.2, 2.4, 0.8, m, 0, 0, 0, 40); cil(esc, 1.8, 1.8, 0.12, M(PORC, { rug: 0.2 }), 0, 0.8, 0, 40)
  const bal = figura(12); bal.root.position.y = 0.92; esc.add(bal.root)
  const PED = [[-7.6, 7.2], [-7.4, 12.8], [-2.6, 13.2], [2.6, 13.2], [7.4, 12.8], [7.6, 7.2], [0, 8.6]]
  for (const [x, z] of PED) { cil(tapa, 1.55, 1.7, 0.6, M(PORC, { rug: 0.2 }), x, 2.5, z, 32); cil(tapa, 1.75, 1.75, 0.16, m, x, 2.5, z, 32) }
  const luzB = new T.PointLight("#e8eeff", 0, 44, 1.5); luzB.position.set(0, 17, 9); esc.add(luzB)
  // seis patas de latón (muslo 12, pierna 13), con rodilla y pie de bola
  const patas = [-1, 1].flatMap((sx) => [-5.5, 0, 5.5].map((z, i) => {
    const a = seg(12, 0.85, 0.65, laton()), b = seg(13, 0.62, 0.42, laton()), rod = new T.Group(), pie = new T.Group(); bola(rod, 1.05, m); bola(pie, 1.25, m)
    for (const g of [a, b]) for (const y of [1.2, 2.2]) { const o = new T.Mesh(new T.TorusGeometry(0.75, 0.16, 8, 20), m); o.rotation.x = Math.PI / 2; o.position.y = y; g.add(o) }
    root.add(a, b, rod, pie); return { sx, z, g: (i + (sx > 0 ? 1 : 0)) % 2, a, b, rod, pie }
  }))
  let ultima = null
  return { root, tapa, bal, esc, alto: HB,
    pon({ pos = [0, 0, 0], giro = 0, t = 0, paso = null, baja = 0, tapa: k = 0, cilindro = null, llave: ll = null, gira = 0, inclina = 0, ladea = 0, brazos = 0, cabeza = 0, luz = 1, pies = null } = {}) {
      root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180
      const bob = paso == null ? Math.sin(t * 0.8) * 0.15 : Math.abs(Math.sin(paso)) * 0.9, B = 15 - baja
      cuerpo.position.y = B + bob; cuerpo.rotation.z = paso == null ? 0 : Math.sin(paso) * 0.03; cuerpo.rotation.x = paso == null ? 0 : Math.sin(paso * 2) * 0.012
      tapa.rotation.x = -k * 1.25; esc.rotation.x = k * 1.25
      cilG.rotation.x = (cilindro ?? t * 0.6) * Math.PI * 2; llave.rotation.z = (ll ?? t * 40) * Math.PI / 180
      bal.pon({ gira, inclina, ladea, brazos, cabeza }); luzV.intensity = 60 * luz; luzB.intensity = 70 * luz
      root.updateMatrixWorld(true)
      for (const [i, p] of patas.entries()) {
        const A = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(p.sx * 10.6, 1.4, p.z)))
        let F
        if (pies) { F = root.worldToLocal(new T.Vector3(pies[i][0], 0, pies[i][1])) }
        else { const fx = p.sx * (19 + baja * 0.35), fz = p.z * 1.35; if (paso == null) F = new T.Vector3(fx, 0, fz); else { const f = paso + p.g * Math.PI; F = new T.Vector3(fx, Math.max(0, Math.sin(f)) * 4.5, fz + Math.cos(f) * 5) } }
        F.y += 1.25; const [K, P] = ik(A, F, 12, 13, new T.Vector3(p.sx * 0.35, 1, 0)); orienta(p.a, A, K); orienta(p.b, K, P); p.rod.position.copy(K); p.pie.position.copy(P)
      }
      ultima = k
    },
    /** Dónde va la figurita i (cara de arriba del pedestal, en el mundo). Solo con la tapa cerrada. */
    sitio(i) { root.updateMatrixWorld(true); const [x, z] = PED[i]; const p = tapa.localToWorld(new T.Vector3(x, 3.1, z)); return [p.x, p.y, p.z] },
    cabeza() { root.updateMatrixWorld(true); const p = bal.cab.localToWorld(new T.Vector3(0, 1, 0)); return [p.x, p.y, p.z] },
  }
}

// ------------------------------------------------------------------ figuritas de porcelana
/** Vuelve figurita de porcelana a un personaje, de los pies a la cabeza, con un borde que brilla. p(k) cada cuadro: 0 = normal, 1 = porcelana.
 *  Los rasgos oscuros (ojos, boca, gafas) quedan como pintados en gris, igual que en las figuritas de verdad. */
export function porcelana(c, alto = 5.6) {
  const u = { value: -9 }, hecho = new Map()
  const cambia = (m) => {
    if (!m.isMeshStandardMaterial) return m
    if (hecho.has(m)) return hecho.get(m)
    const n = m.clone(); hecho.set(m, n)
    n.onBeforeCompile = (s) => {
      s.uniforms.uPor = u
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAltoP;').replace('#include <project_vertex>', '#include <project_vertex>\nvAltoP = (modelMatrix * vec4(transformed, 1.)).y;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPor; varying float vAltoP;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat kP = 1. - smoothstep(uPor - .1, uPor + .04, vAltoP); float lP = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.97, .955, .93) * mix(.3, 1., smoothstep(.04, .3, lP)), kP);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .14, kP);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. - kP * .7; totalEmissiveRadiance += vec3(.75, .85, 1.) * 1.3 * (1. - smoothstep(0., .13, abs(vAltoP - uPor)));')
    }
    n.customProgramCacheKey = () => 'porcelana'; return n
  }
  c.root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(cambia) : cambia(o.material) })
  return (k) => { u.value = k <= 0 ? -9 : k >= 1 ? 99 : c.root.position.y + k * alto }
}
/** Pedestal suelto de figurita (radio 1.6), para cuando una figurita está fuera de la tapa. */
export function pedestal() { const g = new T.Group(); cil(g, 1.55, 1.7, 0.6, M(PORC, { rug: 0.2 }), 0, 0, 0, 32); cil(g, 1.75, 1.75, 0.16, oro(), 0, 0, 0, 32); return g }

// ------------------------------------------------------------------ utilería
/** Delantal de juguetera con bolsillos llenos de llavecitas (se agrega a parts.torso.parent de un Classic). */
export function delantal(color = '#5a7a6a') {
  const g = new T.Group(), m = M(color, { tex: 'fabric', liso: 1, rug: 1 }); caja(g, 1.7, 2.0, 0.1, m, 0, -1.4, 0.56); caja(g, 1.0, 1.2, 0.1, m, 0, 0.6, 0.55)
  for (const x of [-0.45, 0.45]) { caja(g, 0.62, 0.5, 0.08, M('#3f5a4c', { tex: 'fabric', liso: 1 }), x, -0.9, 0.64); for (let i = 0; i < 3; i++) { const k = new T.Mesh(new T.TorusGeometry(0.07, 0.025, 6, 12), oro()); k.position.set(x - 0.15 + i * 0.15, -0.38, 0.66); g.add(k) } }
  return g
}
/** Despertador de dos campanas (mira a +z). suena(t) lo hace temblar. */
export function despertador() {
  const g = new T.Group(), q = new T.Group(); g.add(q); const r = M('#c4262c', { metal: 0.3, rug: 0.35 }), mt = M('#d8dde2', { metal: 0.8, rug: 0.25 })
  const c = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.4, 28), r); c.rotation.x = Math.PI / 2; c.position.y = 0.7; q.add(c)
  const d = new T.Mesh(new T.CircleGeometry(0.46, 28), M('#fbf6e8')); d.position.set(0, 0.7, 0.21); q.add(d)
  for (const a of [0, 2.1]) { const h = caja(q, 0.04, 0.34, 0.02, M('#111'), 0, 0, 0.23); h.position.y = 0.7; h.geometry.translate(0, 0.17, 0); h.rotation.z = -a }
  for (const s of [-1, 1]) { bola(q, 0.22, mt, s * 0.34, 1.22, 0).scale.y = 0.7; caja(q, 0.06, 0.4, 0.06, mt, s * 0.4, 0, 0).position.y = 0.18 }
  return { root: g, suena(t) { q.rotation.z = Math.sin(t * 60) * 0.12; q.position.y = Math.abs(Math.sin(t * 60)) * 0.03 } }
}
/** Laptop abierta (la pantalla brilla, mira a +z). */
export function laptop() { const g = new T.Group(), m = M('#9aa0a8', { metal: 0.5, rug: 0.35 }); caja(g, 1.6, 0.08, 1.1, m); const p = new T.Group(); p.position.set(0, 0.08, -0.55); p.rotation.x = -0.25; g.add(p); caja(p, 1.6, 1.05, 0.06, m, 0, 0, 0); caja(p, 1.45, 0.9, 0.02, M('#bfe0ff', { luz: '#9cc8ff', k: 1.2 }), 0, 0.08, 0.04); return g }

// ------------------------------------------------------------------ el taller de Doña Inés
/** Taller de 22 x 16: estantes con cajitas abiertas (cada una con su bailarina mini), mesa de trabajo con lámpara y el letrero
 *  de la regla. letrero(k): 0 = solo se lee "DENLE CUERDA" (la segunda parte, bajo el polvo), 1 = se lee también "Y ESCÚCHENLA".
 *  Gente: x -6..6, z -2..6. La mesa está en z 1.5 (cubierta a y 3.2). */
export function taller(cajitaFn) {
  const root = new T.Group(), q = new T.Group(); root.add(q); const mad = M('#6b4026', { tex: 'wood', rug: 0.6 }), P = M('#d9c09a', { rug: 0.95 }), r = azar(44)
  caja(q, 22, 0.5, 16, M('#7a5232', { tex: 'planks', rug: 0.6 }), 0, -0.5, 0); caja(q, 22, 15, 0.5, P, 0, 0, -7.8); for (const s of [-1, 1]) caja(q, 0.5, 15, 16, P, s * 11, 0, 0); caja(q, 22.4, 0.4, 16.4, M('#e6dcc8'), 0, 15, 0)
  for (const y of [3.2, 5.9, 8.6]) caja(q, 20, 0.3, 2.4, mad, 0, y, -6.4)
  for (const x of [-9.9, -3.3, 3.3, 9.9]) caja(q, 0.3, 10.4, 2.4, mad, x, 0, -6.4)
  const COL = ['#8a161c', '#2a4a8a', '#2e6a4a', '#7a4a2a', '#5a2a6a', '#c48a2a']
  for (const y of [3.5, 6.2, 8.9]) for (let x = -9.2; x < 9.4; x += 1.75) { if (Math.abs(x + 3.3) < 0.5 || Math.abs(x - 3.3) < 0.5) continue; const c = cajitaFn(COL[Math.floor(r() * COL.length)]); c.root.position.set(x, y, -6.2); c.root.rotation.y = (r() - 0.5) * 0.4; c.pon({ tapa: 0.75 + r() * 0.25, gira: r() * 360, llave: r() * 360, brazos: r() }); q.add(c.root) }
  caja(q, 12, 0.4, 3.6, mad, 0, 2.8, 1.5); for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(q, 0.4, 2.8, 0.4, mad, sx * 5.6, 0, 1.5 + sz * 1.5)
  for (let i = 0; i < 10; i++) { const o = new T.Mesh(new T.TorusGeometry(0.1, 0.035, 6, 12), oro()); o.position.set(-4 + r() * 3, 3.24, 0.6 + r() * 2); o.rotation.x = Math.PI / 2; q.add(o) }
  for (let i = 0; i < 6; i++) { const o = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), M('#9aa0a8', { metal: 0.8 })); o.position.set(2.6 + i * 0.3, 3.24, 2.4); o.rotation.z = Math.PI / 2; o.rotation.y = 0.3 * i; q.add(o) }
  fundir(q)
  const lamp = new T.Group(); lamp.position.set(4.6, 3.2, 0.6); root.add(lamp); caja(lamp, 0.8, 0.15, 0.8, M('#2a2f38', { metal: 0.4 })); const brazo = caja(lamp, 0.15, 2.6, 0.15, M('#2a2f38', { metal: 0.4 })); brazo.rotation.z = 0.25
  const pant = new T.Mesh(new T.ConeGeometry(0.6, 0.8, 20, 1, true), new T.MeshStandardMaterial({ color: '#2f6a4a', side: T.DoubleSide, emissive: '#ffd28a', emissiveIntensity: 0.15 })); pant.position.set(-0.6, 2.6, 0); pant.rotation.z = 0.6; lamp.add(pant)
  const l = new T.PointLight('#ffd6a0', 26, 18, 1.4); l.position.set(-1.6, 2.0, 0.4); lamp.add(l)
  // letrero tallado de la regla; la segunda línea está bajo el polvo
  const let1 = rotulo('DENLE CUERDA', 7.4, 1.5, { fondo: '#e8d8b0', tinta: '#5a2a14', fuente: '900 110px Georgia' }), let2 = rotulo('Y ESCÚCHENLA', 7.4, 1.5, { fondo: '#e8d8b0', tinta: '#5a2a14', fuente: '900 110px Georgia' })
  let1.position.set(0, 13.6, -7.42); let2.position.set(0, 12.05, -7.42); root.add(let1, let2)
  const polvo = new T.Mesh(new T.PlaneGeometry(7.5, 1.6), new T.MeshStandardMaterial({ color: '#9a8a70', roughness: 1, transparent: true })); polvo.position.set(0, 12.05, -7.36); root.add(polvo)
  caja(root, 8.2, 3.6, 0.2, M('#5a3216', { tex: 'wood' }), 0, 11.0, -7.55)
  return { root, letrero(k) { polvo.material.opacity = 1 - suave(k); polvo.visible = k < 1 }, lampara(k) { l.intensity = 26 * k } }
}
