// stick3DD (Capítulo 14): EL ENREDO, el gigante hecho de todas las luces de Navidad que el pueblo tiró. Monstruo original nuestro.
// Unos 78 studs (más alto que la torre del reloj). Cuerpo de cables verdes enredados; cientos de foquitos de colores que se prenden
// en ola; cabeza-nudo con dos focos grandes por ojos (blancos o rojos), boca de cables; esferas rotas y etiquetas colgando;
// dedos de cable con clavija. Mira a +z; los pies en y 0.
// const E = enredo(); scene.add(E.root)
// E.pon({ pos, giro, t, paso (fase de caminata, null = quieto), agacha: grados (se dobla en la cadera), cabeza: [inclina, gira],
//         ojos: 0..1, rojo: 0..1, mira: [x, y], boca: 0..1, luz: 0..1 (foquitos), manoI, manoD: [x,y,z] mundo, abre: 0..1, baja: studs (se hinca), pies: [[x,(y,)z],[x,(y,)z]] mundo })
// arbolE() = El Enredo enroscado como árbol de la plaza (con la misma cabeza arriba). foquitos() sirve para cualquier tira de luces.
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, mez } from './nucleo.js'
import { rotulo } from './nombres.js'

export const COLORES = ['#ff3b30', '#2bd94a', '#3b82ff', '#ffd23a', '#ff8a1f', '#ff5ec8', '#8af6ff']
let YY = null; const Yv = () => (YY ??= new T.Vector3(0, 1, 0))
let CAB = null
export const cableM = () => (CAB ??= new T.MeshStandardMaterial({ color: '#1f5229', roughness: 0.42, metalness: 0.05, emissive: '#0d2e16', emissiveIntensity: 0.55 }))

/** Foquitos con color propio (InstancedMesh). Con pupila = true cada foquito es un ojo (pupila negra en la punta).
 *  add(pos, normal, color, fase, orden) y luce(t, k, ola, vivo(i, orden) -> 1 prendido, 0..1 tenue, -1 apagado). esconde(vivo) los quita. */
export function foquitos(max, R = 0.42, pupila = false) {
  const g = new T.SphereGeometry(R, 10, 8); g.scale(1, 1.45, 1)
  const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff' }), max); m.count = 0; m.frustumCulled = false
  const gp = new T.SphereGeometry(R * 0.5, 10, 6); gp.scale(1, 0.32, 1)
  const pm = pupila ? new T.InstancedMesh(gp, new T.MeshBasicMaterial({ color: '#050505' }), max) : null; if (pm) { pm.count = 0; pm.frustumCulled = false }
  const grp = new T.Group(); grp.add(m); if (pm) grp.add(pm)
  const base = [], fase = [], orden = [], o = new T.Object3D(), c = new T.Color()
  m.setColorAt(0, c.set('#000'))
  return { mesh: grp, orden,
    add(p, n, col, f = 0, ord = 0) {
      if (m.count >= max) return -1; const i = m.count++; n = n.clone().normalize(); o.position.copy(p); o.quaternion.setFromUnitVectors(Yv(), n); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix)
      if (pm) { pm.count++; o.position.copy(p).addScaledVector(n, R * 1.33); o.updateMatrix(); pm.setMatrixAt(i, o.matrix) }
      base.push(new T.Color(col)); fase.push(f); orden.push(ord); m.setColorAt(i, base[i]); return i },
    luce(t, k = 1, ola = 1, vivo = null) {
      for (let i = 0; i < m.count; i++) { const w = 0.5 + 0.5 * Math.sin(t * 3.4 * ola - fase[i]), on = vivo ? vivo(i, orden[i]) : 1; c.copy(base[i]).multiplyScalar(on < 0 ? 0.06 : 0.1 + 1.5 * k * on * (0.45 + 0.55 * w)); m.setColorAt(i, c) }
      m.instanceColor.needsUpdate = true },
    esconde(vivo) {
      for (const q of pm ? [m, pm] : [m]) {
        if (!q.userData.orig) q.userData.orig = Float32Array.from(q.instanceMatrix.array)
        const a = q.instanceMatrix.array, b = q.userData.orig; for (let i = 0; i < q.count; i++) { const on = vivo(i, orden[i]); for (let j = 0; j < 16; j++) a[i * 16 + j] = on ? b[i * 16 + j] : (j === 15 ? 1 : 0) }
        q.instanceMatrix.needsUpdate = true }
    },
  }
}
/** Un cable (tubo) por una curva, con foquitos cada "cada" studs. normal(p) = hacia dónde apunta el foquito. */
export function cable(grupo, F, cur, { r = 0.3, cada = 2.2, seed = 1, normal = null, fase = 0, seg = 48, ordenDe = null } = {}) {
  const rr = azar(seed), tubo = new T.Mesh(new T.TubeGeometry(cur, seg, r, 6, cur.closed), cableM()); tubo.castShadow = true; grupo.add(tubo)
  const L = cur.getLength(), nb = Math.max(1, Math.floor(L / cada))
  for (let j = 0; j < nb; j++) {
    const u = (j + 0.25 + rr() * 0.5) / nb, p = cur.getPointAt(u), tg = cur.getTangentAt(u)
    let n = normal ? normal(p) : new T.Vector3(rr() - 0.5, rr() - 0.5, rr() - 0.5); n.sub(tg.clone().multiplyScalar(n.dot(tg))); if (n.lengthSq() < 1e-4) n.set(0, 1, 0); n.normalize()
    F.add(p.clone().addScaledVector(n, r * 0.9), n, COLORES[Math.floor(rr() * COLORES.length)], fase + u * 6, ordenDe ? ordenDe(u) : u)
  }
  return tubo
}
/** Haz de n cables enredados a lo largo de +y (de 0 a L), radio R1 abajo y R2 arriba. */
function haz(L, R1, R2, n, seed, { vueltas = 1.3, cada = 2.3, fase = 0 } = {}) {
  const g = new T.Group(), F = foquitos(Math.ceil(n * (L / cada + 2) * 1.2) + 4, 0.34, true), r = azar(seed); g.add(F.mesh)
  for (let k = 0; k < n; k++) {
    const a0 = r() * 6.28, dir = r() < 0.5 ? 1 : -1, vu = vueltas * (0.5 + r()), pts = [], N = 9, rk = 0.55 + 0.45 * r()
    for (let i = 0; i <= N; i++) { const u = i / N, R = mez(R1, R2, u) * mez(rk, 1, Math.sin(u * 7 + k) * 0.5 + 0.5), a = a0 + dir * vu * 6.28 * u; pts.push(new T.Vector3(Math.cos(a) * R, u * L + (i % N ? (r() - 0.5) * 0.8 : 0), Math.sin(a) * R)) }
    cable(g, F, new T.CatmullRomCurve3(pts), { r: 0.32 + r() * 0.16, cada, seed: seed * 31 + k, fase: fase + k * 0.7, normal: (p) => new T.Vector3(p.x, 0.15, p.z) })
  }
  const core = new T.Mesh(new T.CylinderGeometry(R2 * 0.55, R1 * 0.55, L, 12), cableM()); core.position.y = L / 2; g.add(core)
  return { g, F }
}
/** Cabeza-nudo: maraña de cables con dos focos grandes por ojos y una boca de cables. Cara hacia +z. */
export function cabezaNudo(seed = 5, R = 6.5) {
  const g = new T.Group(), F = foquitos(260, 0.32, true), r = azar(seed); g.add(F.mesh)
  const core = new T.Mesh(new T.SphereGeometry(R * 0.78, 28, 20), cableM()); core.scale.set(1, 0.95, 0.85); g.add(core)
  for (let k = 0; k < 13; k++) {
    const pts = []
    for (let i = 0; i < 7; i++) { const v = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(R * (0.72 + r() * 0.36)); if (v.z > 0 && Math.abs(v.x) < 4.6 && v.y > -5 && v.y < 3.6) v.z = R * 0.3; pts.push(v) }
    cable(g, F, new T.CatmullRomCurve3(pts, true), { r: 0.42, cada: 1.9, seed: seed * 7 + k, fase: k, seg: 64, normal: (p) => p.clone() })
  }
  // cara: placa oscura, ojos de foco grande, boca de cables
  const placa = new T.Mesh(new T.SphereGeometry(R * 0.7, 28, 20), M('#0c1a10', { rug: 0.6 })); placa.scale.set(0.95, 0.9, 0.45); placa.position.z = R * 0.42; g.add(placa)
  const ojoM = new T.MeshBasicMaterial({ color: '#fff6d8' }), pupM = M('#05060a', { rug: 0.3 })
  const ojos = [-1, 1].map((s) => {
    const o = new T.Group(); o.position.set(s * 2.5, 1.0, R * 0.62); g.add(o)
    const sock = new T.Mesh(new T.CylinderGeometry(1.25, 1.05, 1.4, 16), M('#174222', { rug: 0.5 })); sock.rotation.x = Math.PI / 2; o.add(sock)
    const b = new T.Mesh(new T.SphereGeometry(1.55, 24, 18), ojoM); b.scale.set(1, 1.2, 1.15); b.position.z = 1.4; o.add(b)
    const pu = new T.Mesh(new T.SphereGeometry(0.55, 16, 12), pupM); pu.scale.set(1, 1.3, 0.35); pu.position.z = 3.1; o.add(pu)
    return { o, b, pu }
  })
  const boca = new T.Group(); boca.position.set(0, -2.7, R * 0.6); g.add(boca)
  const hueco = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: '#020403' })); hueco.scale.set(3.2, 0.4, 0.6); boca.add(hueco)
  const FL = foquitos(24, 0.32); boca.add(FL.mesh)
  const labios = [1, -1].map((s, i) => { const l = new T.Group(); boca.add(l); const pts = [-3.6, -1.8, 0, 1.8, 3.6].map((x) => new T.Vector3(x, s * (0.3 - Math.abs(x) * 0.06), 0.4)); const F2 = foquitos(10, 0.3); l.add(F2.mesh); cable(l, F2, new T.CatmullRomCurve3(pts), { r: 0.36, cada: 1.1, seed: 90 + i, normal: () => new T.Vector3(0, s * 0.4, 1) }); return { l, F2, s } })
  const luzO = new T.PointLight('#fff2d0', 0, 46, 1.4); luzO.position.set(0, 1, R + 3); g.add(luzO)
  const ojoC = new T.Color()
  return { g, F, ojos,
    pon({ t = 0, ojos: oj = 1, rojo = 0, mira = [0, 0], boca: ab = 0, luz = 1 }) {
      ojoC.set('#fff4d0').lerp(new T.Color('#ff2414'), cl(rojo)).multiplyScalar(0.2 + (1.25 - 0.35 * cl(rojo)) * cl(oj)); ojoM.color.copy(ojoC)
      for (const o of ojos) { o.pu.position.x = mira[0] * 0.7; o.pu.position.y = mira[1] * 0.7; o.pu.visible = oj > 0.05 }
      luzO.color.set(rojo > 0.5 ? '#ff4a30' : '#fff2d0'); luzO.intensity = oj * 22
      const k = cl(ab); hueco.scale.y = 0.35 + k * 1.6; for (const l of labios) l.l.position.y = l.s * k * 1.3
      F.luce(t, luz, 1); for (const l of labios) l.F2.luce(t, luz * 0.8 + 0.2, 1.6)
    } }
}

function ik(A, P, a, b, polo) {
  const d = P.clone().sub(A); let L = cl(d.length(), Math.abs(a - b) + 0.05, a + b - 0.05); const dir = d.normalize()
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), pp = polo.clone().sub(dir.clone().multiplyScalar(polo.dot(dir))).normalize()
  return [A.clone().addScaledVector(dir, x).addScaledVector(pp, h), A.clone().addScaledVector(dir, L)]
}
const orienta = (g, A, B) => { g.position.copy(A); g.quaternion.setFromUnitVectors(Yv(), B.clone().sub(A).normalize()) }

export function enredo() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo); const r = azar(14), segs = []
  const pelvis = haz(8, 7.5, 8.5, 8, 2, { fase: 0 }); pelvis.g.position.y = 30; cuerpo.add(pelvis.g); segs.push(pelvis)
  const piv = new T.Group(); piv.position.y = 34; cuerpo.add(piv)
  const torso = haz(26, 8.5, 11.5, 12, 3, { vueltas: 1.6, fase: 2 }); piv.add(torso.g); segs.push(torso)
  // costillas: aros de cable alrededor del pecho
  const Fc = foquitos(120, 0.34, true); piv.add(Fc.mesh)
  for (let k = 0; k < 4; k++) { const y = 9 + k * 3.6, R = 11 + k * 0.5, pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; pts.push(new T.Vector3(Math.cos(a) * R * (0.95 + r() * 0.12), y + (r() - 0.5) * 1.4, Math.sin(a) * R * 0.75 * (0.95 + r() * 0.12))) } cable(piv, Fc, new T.CatmullRomCurve3(pts, true), { r: 0.45, cada: 2, seed: 40 + k, fase: k, normal: (p) => new T.Vector3(p.x, 0, p.z) }) }
  // cuello y cabeza
  const cuello = haz(6, 4.5, 3.5, 6, 6, { fase: 4 }); cuello.g.position.y = 25; piv.add(cuello.g); segs.push(cuello)
  const cab = cabezaNudo(5, 6.8), cpiv = new T.Group(); cpiv.position.y = 31; piv.add(cpiv); cab.g.position.y = 5; cpiv.add(cab.g)
  // etiquetas de la ferretería en el pecho y esferas rotas colgando
  const etiquetas = new T.Group(); piv.add(etiquetas)
  for (let i = 0; i < 26; i++) {
    const a = (r() - 0.5) * 1.5, y = 8 + r() * 15, R = 11.6 + y * 0.03, e = rotulo(r() < 0.8 ? 'FERRETERÍA REMIGIO' : '$ 9.90', 2.8, 1.0, { fondo: '#f6ecd0', tinta: '#b01e18', fuente: '900 92px Arial' }), cu = new T.Group()
    cu.position.set(Math.sin(a) * R, y, Math.cos(a) * R * 0.8); cu.rotation.y = a; cu.rotation.z = (r() - 0.5) * 0.7; e.position.set(0, -0.9, 0.12); cu.add(e)
    const hilo = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.6, 4), M('#e8e0c8')); hilo.position.y = -0.2; cu.add(hilo); etiquetas.add(cu)
  }
  const esferas = []
  for (let i = 0; i < 14; i++) {
    const a = r() * 6.28, y = 2 + r() * 14, R = 10.5 + r() * 1.5, cu = new T.Group(); cu.position.set(Math.cos(a) * R, y, Math.sin(a) * R * 0.78); piv.add(cu)
    const l = 1.2 + r() * 2.2, hilo = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, l, 4), cableM()); hilo.position.y = -l / 2; cu.add(hilo)
    const rota = r() < 0.5, s = new T.Mesh(new T.SphereGeometry(0.9 + r() * 0.6, 20, 14, 0, Math.PI * 2, 0, rota ? Math.PI * 0.65 : Math.PI), new T.MeshStandardMaterial({ color: COLORES[i % COLORES.length], metalness: 0.75, roughness: 0.22, side: T.DoubleSide, emissive: COLORES[i % COLORES.length], emissiveIntensity: 0.12 }))
    s.position.y = -l - 0.9; s.rotation.x = rota ? Math.PI : 0; cu.add(s); esferas.push({ cu, f: r() * 6 })
  }
  // brazos y piernas (segmentos de largo fijo; IK)
  const brazos = [-1, 1].map((s) => {
    const sup = haz(18, 4.2, 3.6, 7, 10 + s, { fase: 5 }), inf = haz(17, 3.6, 2.8, 6, 12 + s, { fase: 7 }); segs.push(sup, inf)
    const mano = new T.Group(), Fm = foquitos(40, 0.38); mano.add(Fm.mesh); segs.push({ F: Fm }); const palma = haz(3.4, 2.6, 2.2, 5, 20 + s); mano.add(palma.g); segs.push(palma)
    const dedos = [-1.5, -0.5, 0.5, 1.5].map((x, i) => {
      const d = new T.Group(); d.position.set(x * 1.3, 3.2, 0); mano.add(d); cable(d, Fm, new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(0.2 * x, 2.4, 0.3), new T.Vector3(0.3 * x, 4.6, 0)]), { r: 0.42, cada: 1.6, seed: 60 + i, normal: () => new T.Vector3(0, 0, 1) })
      const pl = new T.Group(); pl.position.y = 4.9; d.add(pl); const cj = new T.Mesh(new T.BoxGeometry(1.0, 1.4, 0.7), M('#0f2a16', { rug: 0.5 })); cj.position.y = 0.6; pl.add(cj)
      for (const px of [-0.22, 0.22]) { const pr = new T.Mesh(new T.BoxGeometry(0.14, 0.8, 0.07), M('#d8dde2', { metal: 0.9, rug: 0.25 })); pr.position.set(px, 1.65, 0); pl.add(pr) }
      return d })
    root.add(sup.g, inf.g, mano); return { s, sup, inf, mano, dedos }
  })
  const piernas = [-1, 1].map((s) => { const mus = haz(18, 5, 4.2, 8, 30 + s, { fase: 1 }), pan = haz(17, 4.2, 3.4, 7, 32 + s, { fase: 3 }); segs.push(mus, pan); const pie = haz(3, 4, 3.6, 6, 34 + s); segs.push(pie); root.add(mus.g, pan.g, pie.g); return { s, mus, pan, pie } })
  const luces = ['#ff5040', '#40ff70', '#5a8cff'].map((c, i) => { const l = new T.PointLight(c, 0, 60, 1.3); l.position.set([-9, 0, 9][i], [44, 56, 44][i], 10); cuerpo.add(l); return l })
  return { root, cab, etiquetas,
    pon({ pos = [0, 0, 0], giro = 0, t = 0, paso = null, agacha = 0, cabeza = [0, 0], ojos = 1, rojo = 0, mira = [0, 0], boca = 0, luz = 1, manoI = null, manoD = null, abre = 0.4, pies = null, gira = 0, baja = 0 }) {
      root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180
      const res = Math.sin(t * 0.9) * 0.5, bob = paso == null ? 0 : Math.abs(Math.cos(paso)) * 1.4
      cuerpo.position.y = res * 0.4 + bob - (agacha > 0 ? agacha * 0.06 : 0) - baja; cuerpo.rotation.z = paso == null ? Math.sin(t * 0.6) * 0.01 : Math.sin(paso) * 0.035
      piv.rotation.x = agacha * Math.PI / 180; piv.rotation.y = gira * Math.PI / 180
      cpiv.rotation.set(cabeza[0] * Math.PI / 180, cabeza[1] * Math.PI / 180, Math.sin(t * 0.7) * 0.03)
      cab.pon({ t, ojos, rojo, mira, boca, luz })
      for (const e of esferas) e.cu.rotation.z = Math.sin(t * 1.3 + e.f) * 0.15
      root.updateMatrixWorld(true)
      const W = (v) => root.worldToLocal(v)
      for (const b of brazos) {
        const A = W(piv.localToWorld(new T.Vector3(b.s * 11.5, 23, 0)))
        const P = (b.s < 0 ? manoI : manoD) ? W(new T.Vector3(...(b.s < 0 ? manoI : manoD))) : A.clone().add(new T.Vector3(b.s * 5, -30 + Math.sin(t * 0.8 + b.s) * 0.8, 4))
        const [E, H] = ik(A, P, 18, 17, new T.Vector3(b.s * 0.7, -0.3, -0.7)); orienta(b.sup.g, A, E); orienta(b.inf.g, E, H); orienta(b.mano, H, H.clone().add(H.clone().sub(E)))
        for (const [i, d] of b.dedos.entries()) { d.rotation.x = mez(1.2, 0.1, abre) + Math.sin(t * 1.5 + i) * 0.05; d.rotation.z = (i - 1.5) * mez(0.05, 0.22, abre) }
      }
      for (const p of piernas) {
        const A = new T.Vector3(p.s * 6, 31 + cuerpo.position.y, 0)
        let F
        if (pies) { const q = pies[p.s < 0 ? 0 : 1]; F = W(new T.Vector3(q[0], q.length > 2 ? q[1] : 0, q[q.length - 1])) }
        else if (paso == null) F = new T.Vector3(p.s * 8, 0, 0)
        else { const f = paso + (p.s > 0 ? Math.PI : 0); F = new T.Vector3(p.s * 8, Math.max(0, Math.sin(f)) * 4, Math.cos(f) * 7) }
        F.y += 3; const [K, Pf] = ik(A, F, 18, 17, new T.Vector3(0, 0, 1)); orienta(p.mus.g, A, K); orienta(p.pan.g, K, Pf); p.pie.g.position.set(Pf.x, Pf.y - 3, Pf.z + 1); p.pie.g.rotation.set(Math.PI / 2, 0, 0)
      }
      segs.forEach((q, i) => q.F.luce(t, luz, 1, null)); Fc.luce(t, luz, 1)
      luces.forEach((l, i) => (l.intensity = luz * 90 * (0.7 + 0.3 * Math.sin(t * 2 + i))))
    } }
}

/** El Enredo enroscado como árbol: espirales de cable con foquitos y la cabeza-nudo arriba ("el foco más alto").
 *  pon({ t, k: 0..1 (qué tanto se ha enroscado, de abajo arriba), luz, ojos, rojo, mira, boca, gira: grados de la cabeza }) */
export function arbolE(H = 54, R = 17) {
  const root = new T.Group(), F = foquitos(1400, 0.3, true), r = azar(71); root.add(F.mesh); const tubos = []
  for (let k = 0; k < 6; k++) {
    const pts = [], a0 = k / 6 * 6.28, N = 90
    for (let i = 0; i <= N; i++) { const u = i / N, rr = R * Math.pow(1 - u, 0.92) * (0.9 + 0.2 * r()) + 0.6, a = a0 + u * 7.5 * 6.28; pts.push(new T.Vector3(Math.cos(a) * rr, u * H, Math.sin(a) * rr)) }
    tubos.push(cable(root, F, new T.CatmullRomCurve3(pts), { r: 0.5, cada: 1.9, seed: 80 + k, seg: 420, fase: k, normal: (p) => new T.Vector3(p.x, 0.3, p.z) }))
  }
  const base = new T.Mesh(new T.CylinderGeometry(R * 0.35, R * 0.45, 3, 18), cableM()); base.position.y = 1.5; root.add(base)
  const cab = cabezaNudo(9, 5.2), cg = new T.Group(); cg.position.y = H + 2; root.add(cg); cg.add(cab.g)
  const tira = new T.Group(); cg.add(tira)   // la tira de Sticky enrollada en la punta
  { const Ft = foquitos(30, 0.36); tira.add(Ft.mesh); const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * 3 * 6.28; pts.push(new T.Vector3(Math.cos(a) * 5.4, -5.5 + u * 2.2, Math.sin(a) * 4.8)) } cable(tira, Ft, new T.CatmullRomCurve3(pts), { r: 0.28, cada: 1.4, seed: 99 }); tira.F = Ft }
  return { root, cab, cg, tira,
    pon({ t = 0, k = 1, luz = 1, ojos = 1, rojo = 0, mira = [0, 0], boca = 0, gira = 0, inclina = 0, conTira = true }) {
      root.visible = true
      for (const tb of tubos) { const n = tb.geometry.index.count; tb.geometry.setDrawRange(0, Math.floor(n * cl(k) / 6) * 6) }
      F.luce(t, luz, 0.8, (i, o) => (o <= k ? 1 : -1)); F.esconde((i, o) => o <= k)
      cg.visible = k > 0.97; cg.rotation.set(inclina * Math.PI / 180, gira * Math.PI / 180, 0); cab.pon({ t, ojos, rojo, mira, boca, luz })
      tira.visible = conTira; if (conTira) tira.F.luce(t, 1, 1.3)
    } }
}

// ------------------------------------------------------------------ utilería de luces (reutilizable)
const linea = (pts, paso = 0.8) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]), n = Math.max(1, Math.ceil(a.distanceTo(b) / paso)); for (let k = 0; k < n; k++) o.push(a.clone().lerp(b, k / n)) } o.push(new T.Vector3(...pts[pts.length - 1])); return new T.CatmullRomCurve3(o) }
/** Tira de luces colgada (catenaria) de a a b, con "cuelga" studs de comba. Devuelve la curva; los foquitos van a F. */
export function guirnalda(grupo, F, a, b, { cuelga = 0.8, cada = 0.9, r = 0.07, seed = 1, orden = null } = {}) {
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new T.Vector3(mez(a[0], b[0], u), mez(a[1], b[1], u) - cuelga * Math.sin(u * Math.PI), mez(a[2], b[2], u))) }
  const c = new T.CatmullRomCurve3(pts); cable(grupo, F, c, { r, cada, seed, normal: () => new T.Vector3(0, -1, 0), ordenDe: orden }); return c
}
/** Rollo (madeja) de luces para llevar en la mano o tirar. rollo.luce(t, k) · rollo.apagados = fracción de foquitos fundidos. */
export function rollo(seed = 1, R = 0.8, apagados = 0) {
  const g = new T.Group(), F = foquitos(90, 0.075), r = azar(seed); g.add(F.mesh)
  for (let k = 0; k < 6; k++) { const pts = []; for (let i = 0; i < 7; i++) pts.push(new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(R * (0.6 + r() * 0.5))); cable(g, F, new T.CatmullRomCurve3(pts, true), { r: 0.035, cada: 0.3, seed: seed * 9 + k, fase: k, normal: (p) => p.clone() }) }
  const muertos = F.orden.map(() => r() < apagados)
  g.luce = (t, k = 1, vivo = null) => F.luce(t, k, 1.4, vivo ?? ((i) => (muertos[i] ? -1 : 1))); g.luce(0, 1); return g
}
/** Montón de basura de luces enredadas (basurero). luce(t, k, prendidos 0..1 = cuántos ya se prendieron, uno por uno). */
export function monton(R = 7, seed = 3) {
  const g = new T.Group(), F = foquitos(420, 0.2), r = azar(seed); g.add(F.mesh)
  const dom = new T.Mesh(new T.SphereGeometry(R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#2b2a22', { rug: 1 })); dom.scale.y = 0.5; g.add(dom)
  for (let k = 0; k < 24; k++) { const pts = []; for (let i = 0; i < 7; i++) { const a = r() * 6.28, b = r() * 1.4, q = R * (0.85 + r() * 0.3); pts.push(new T.Vector3(Math.cos(a) * Math.cos(b) * q, Math.sin(b) * q * 0.5 + 0.2, Math.sin(a) * Math.cos(b) * q)) } cable(g, F, new T.CatmullRomCurve3(pts, true), { r: 0.12, cada: 0.9, seed: seed * 5 + k, fase: k, normal: (p) => p.clone(), ordenDe: () => r() }) }
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.BoxGeometry(1.4, 0.9, 1), M(['#b8473f', '#c9b48a', '#3f7f9c'][i % 3], { rug: 0.9 })); const a = r() * 6.28; b.position.set(Math.cos(a) * R * 0.7, 1 + r() * 1.6, Math.sin(a) * R * 0.7); b.rotation.set(r(), r() * 3, r()); g.add(b) }
  g.luce = (t, k = 1, prendidos = 1) => F.luce(t, k, 1, (i, o) => (o <= prendidos ? 1 : -1)); return g
}
/** Amarra una casa de calle.js como regalo: bandas de cable que bajan desde el techo y un moño arriba.
 *  const A = amarre(casa); A.pon(t, k 0..1 (cuánto han bajado los cables), luz). El grupo va dentro de la casa. */
export function amarre(casaG, seed = 1) {
  const g = new T.Group(), F = foquitos(500, 0.22), tubos = []; g.add(F.mesh); casaG.add(g)
  const top = [0, 20.7, 0], halves = []
  for (const z of [-2.6, 2.6]) for (const s of [-1, 1]) halves.push([top.map((v, i) => (i === 2 ? z : v)), [s * 7.7, 13.5, z], [s * 7.7, 12.6, z], [s * 7.7, 0.1, z]])
  halves.push([top, [0, 20.7, 5.4], [0, 19.6, 6.2], [0, 7.7, 6.2], [0, 7.4, 10], [0, 0.1, 10.1]], [top, [0, 20.7, -5.4], [0, 19.6, -6.3], [0, 0.1, -6.3]])
  halves.forEach((h, j) => tubos.push(cable(g, F, linea(h), { r: 0.42, cada: 1.5, seed: seed * 17 + j, fase: j, normal: (p) => new T.Vector3(p.x, 0.5, p.z), ordenDe: (u) => u })))
  const mo = new T.Group(); mo.position.set(0, 21, 0); g.add(mo); const Fm = foquitos(60, 0.22); mo.add(Fm.mesh)
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; pts.push(new T.Vector3(s * (2.2 + Math.cos(a) * 2.1), 1.4 + Math.sin(a) * 1.3, 0)) } cable(mo, Fm, new T.CatmullRomCurve3(pts, true), { r: 0.45, cada: 1.1, seed: 50 + s, normal: () => new T.Vector3(0, 0, 1) }) }
  const nudo = new T.Mesh(new T.SphereGeometry(0.9, 16, 12), cableM()); nudo.position.y = 1.3; mo.add(nudo)
  return { g, pon(t = 0, k = 1, luz = 1) {
    g.visible = k > 0; for (const tb of tubos) { const n = tb.geometry.index.count; tb.geometry.setDrawRange(0, Math.floor(n * cl(k) / 6) * 6) }
    F.esconde((i, o) => o <= k); F.luce(t, luz, 0.8); const b = cl((k - 0.9) / 0.1); mo.visible = b > 0; mo.scale.setScalar(0.01 + b * (1 + 0.15 * Math.sin(b * Math.PI))); Fm.luce(t, luz, 1.2)
  } }
}
/** Lazo de cable a la cintura de un muñeco (para que El Enredo lo cargue). Se pega a c.root. */
export function lazo(c) {
  const g = new T.Group(), F = foquitos(30, 0.1); g.add(F.mesh); c.root.add(g)
  const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; pts.push(new T.Vector3(Math.cos(a) * 1.35, 2.75 + Math.sin(a * 2) * 0.12, Math.sin(a) * 0.85)) }
  cable(g, F, new T.CatmullRomCurve3(pts, true), { r: 0.22, cada: 0.6, seed: 77, normal: (p) => new T.Vector3(p.x, 0, p.z) })
  cable(g, F, new T.CatmullRomCurve3([new T.Vector3(1.3, 2.7, 0.2), new T.Vector3(2.4, 1.2, 0.6), new T.Vector3(3.2, -2.5, 1.0)]), { r: 0.3, cada: 0.7, seed: 78 })
  g.visible = false; g.luce = (t, k = 1) => F.luce(t, k, 1.5); return g
}
