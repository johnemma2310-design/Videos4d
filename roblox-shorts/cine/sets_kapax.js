// Escenarios del Short de Kapax (pedido de John, 30 dic 2026), para narrador({ sets }). Diseño propio: nada del reel de referencia.
// rio: el río ancho entre selva, con la roca del salto, las casas sobre pilotes de Puerto Leguízamo, la orilla con basura,
//   el bejuco donde Kapax niño se columpia y las canoas de pescadores que se van sumando detrás de él.
// barranquilla: el malecón con la multitud, banderas de Colombia y el puente de tirantes al fondo.
// escuela: el patio de una escuela rural con su letrero, árboles y la matica que Kapax le entrega a una niña.
// Banderas por línea (v): salta (Kapax salta de la roca al agua), nada (nada río abajo), canoas (0 a 1, o [de, a]: cuántas lo siguen),
// basura (la orilla sucia), letrero (el letrero del pueblo), bejuco (el niño se columpia), sale (sale del agua en el malecón),
// planta ('da': la matica pasa de Kapax a la niña), cam (ver camara() de cada set).
import * as T from 'three'
import { caja, cil, esfera, lienzo, cartel, Mt } from './toon.js'
import { cl, suave } from './nucleo.js'

const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
const noSol = (o) => { o.userData.noSolido = true; o.traverse?.((x) => (x.userData.noSolido = true)); return o }
const XR = 7000, XB = 7400, XE = 7800, NV = -0.32   // centros de los sets y nivel del agua (las orillas quedan en y = 0)
const lp = (env) => cl(env.raw / Math.max(0.1, env.dur))
const entre = (q, env, def = 0) => Array.isArray(q) ? q[0] + (q[1] - q[0]) * suave(lp(env)) : (q ?? def)
const ROCA = { x: -2.6, z: 0.9, y: 1.25 }
const KX = (v, env) => v.nada ? entre(v.nx, env, 0) : 0
const mano = (S, t) => { const a = Math.sin(t * 2.2) * 0.6; return [S.rama.x + Math.sin(a) * 2.6, S.rama.y - Math.cos(a) * 2.6] }

function cielo(g, arriba, abajo, { r = 80, nubes = 14, semilla = 7 } = {}) {
  const tex = lienzo(2048, 1024, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, arriba); gr.addColorStop(1, abajo); c.fillStyle = gr; c.fillRect(0, 0, w, h)
    const R = rnd(semilla); for (let i = 0; i < nubes; i++) { const x = R() * w, y = h * (0.12 + R() * 0.38), s = 50 + R() * 90; c.fillStyle = 'rgba(255,255,255,0.92)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * s * 0.55, y + (k % 2) * s * 0.18, s * 0.6, s * 0.38, 0, 0, 7); c.fill() } }
  })
  const m = new T.Mesh(new T.CylinderGeometry(r, r, r, 72, 1, true), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false })); m.position.y = r / 2 - 10; g.add(m)
  const tapa = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: arriba, side: T.DoubleSide, fog: false })); tapa.rotation.x = Math.PI / 2; tapa.position.y = r / 2 - 0.1; m.add(tapa)
  return m
}
/** Textura de agua de río: base verdosa-café con remolinos claros. */
function aguaTex(base, claro, semilla) {
  return lienzo(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const R = rnd(semilla); c.strokeStyle = claro; c.lineCap = 'round'
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 70; c.globalAlpha = 0.25 + R() * 0.4; c.lineWidth = 2 + R() * 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6, x + l, y); c.stroke() } c.globalAlpha = 1 })
}
function agua(g, S, w, d, base, claro) {
  const at = aguaTex(base, claro, 11); at.wrapS = at.wrapT = T.RepeatWrapping; at.repeat.set(w / 8, d / 8); S.at = at
  const geo = new T.PlaneGeometry(w, d, Math.round(w * 1.2), Math.round(d * 1.2)); geo.rotateX(-Math.PI / 2)
  S.agua = noSol(new T.Mesh(geo, new T.MeshToonMaterial({ color: '#ffffff', map: at, emissive: '#10261e', transparent: true, opacity: 0.94 }))); S.agua.position.y = NV; g.add(S.agua); S.base = geo.attributes.position.array.slice()
}
function olas(S, t, vel = 0.05) {
  const p = S.agua.geometry.attributes.position, a = p.array
  for (let i = 0; i < a.length; i += 3) { const x = S.base[i], z = S.base[i + 2]; a[i + 1] = Math.sin(x * 0.7 - t * 2.0) * 0.04 + Math.sin(z * 1.1 + t * 1.5 + x * 0.3) * 0.035 }
  p.needsUpdate = true; S.agua.geometry.computeVertexNormals(); S.at.offset.x = -t * vel
}
/** Árbol de selva: tronco y copa de varias bolas en dos verdes; a veces palma. */
function arbol(g, x, z, k, R, palma = false) {
  if (palma) { cil(g, 0.12 * k, 0.18 * k, 4.2 * k, '#8a6a3a', x, 0, z); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, h = new T.Mesh(new T.ConeGeometry(0.25 * k, 2.2 * k, 4), Mt(i % 2 ? '#3aa04a' : '#2a8a3e')); h.position.set(x + Math.cos(a) * 0.9 * k, 4.2 * k, z + Math.sin(a) * 0.9 * k); h.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); h.scale.z = 0.3; g.add(h) } return }
  cil(g, 0.2 * k, 0.32 * k, 2.6 * k, '#6a4a2a', x, 0, z)
  for (let i = 0; i < 6; i++) esfera(g, (0.9 + R() * 0.6) * k, R() > 0.5 ? '#2f9a42' : '#1f7a38', x + (R() - 0.5) * 2.2 * k, (2.8 + R() * 1.4) * k, z + (R() - 0.5) * 1.6 * k)
}
/** Casa de madera sobre pilotes con techo de zinc. */
function palafito(g, x, z, color, techo) {
  for (const dx of [-1.1, 1.1]) for (const dz of [-0.8, 0.8]) cil(g, 0.09, 0.09, 1.6, '#5a3a22', x + dx, -1.0, z + dz)
  caja(g, 2.8, 0.14, 2.2, '#8a5a32', x, 0.6, z); caja(g, 2.5, 1.7, 1.9, color, x, 0.74, z)
  caja(g, 0.6, 1.0, 0.04, '#5a3a22', x - 0.5, 0.74, z + 0.96); caja(g, 0.55, 0.45, 0.04, '#9fd0f0', x + 0.55, 1.3, z + 0.96)
  const t = new T.Mesh(new T.ConeGeometry(2.1, 0.9, 4), Mt(techo)); t.rotation.y = Math.PI / 4; t.scale.set(1.05, 1, 0.85); t.position.set(x, 2.9, z); t.castShadow = true; g.add(t)
}
/** Canoa de pescador con su pescador (sombrero vueltiao de caricatura) y remo. */
function canoa(color, sombrero = true) {
  const g = new T.Group(); caja(g, 2.6, 0.32, 0.62, color, 0, -0.16, 0); caja(g, 2.3, 0.06, 0.48, '#5a3a22', 0, 0.1, 0)
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.ConeGeometry(0.31, 0.6, 4), Mt(color)); p.rotation.z = s * Math.PI / 2; p.rotation.x = Math.PI / 4; p.scale.set(1, 1, 0.55); p.position.set(s * 1.55, 0, 0); g.add(p) }
  const pz = new T.Group(); pz.position.set(-0.4, 0.1, 0); g.add(pz); cil(pz, 0.17, 0.2, 0.55, ['#f2f2f2', '#e8c840', '#e85a3a', '#5ab0e8'][(canoa.n = ((canoa.n ?? 0) + 1)) % 4], 0, 0, 0); esfera(pz, 0.16, '#a86a44', 0, 0.7, 0)
  if (sombrero) { cil(pz, 0.32, 0.32, 0.03, '#f4ecd0', 0, 0.8, 0); cil(pz, 0.13, 0.16, 0.16, '#f4ecd0', 0, 0.82, 0); cil(pz, 0.33, 0.33, 0.012, '#2a2a2a', 0, 0.83, 0) }
  const remo = new T.Group(); remo.position.set(-0.3, 0.45, 0.25); pz.add(remo); cil(remo, 0.025, 0.025, 1.4, '#8a5a32', 0, -1.2, 0); caja(remo, 0.14, 0.35, 0.03, '#8a5a32', 0, -1.25, 0); g.userData.remo = remo
  return noSol(g)
}
function letrero(g, texto, x, y, z, w = 2.6) {
  cil(g, 0.07, 0.07, y, '#5a3a22', x - w * 0.4, 0, z); cil(g, 0.07, 0.07, y, '#5a3a22', x + w * 0.4, 0, z)
  return cartel(g, w, 0.62, lienzo(512, 124, (c) => { c.fillStyle = '#2a6a3a'; c.fillRect(0, 0, 512, 124); c.strokeStyle = '#f4ecd8'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 112); c.fillStyle = '#f4ecd8'; c.font = '62px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, 256, 66) }), x, y + 0.31, z)
}
function camaraFin(camera, de, mira, fov) { camera.position.set(...de); camera.lookAt(...mira); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); return mira }

export const SETS_KAPAX = {
  // ---------------------------------------------------------------- el río entre la selva
  rio: {
    x: XR, centro: [XR, 0],
    marcas: { K: [XR + ROCA.x, ROCA.z], k: [XR - 6, -5.2], S: [XR + 2, -5.2] },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }; const R = rnd(31)
      agua(g, S, 140, 16, '#5a7a4a', '#c8d8b0')
      const tierra = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#5aa84a'; c.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 400; i++) { c.fillStyle = r() > 0.5 ? '#4a9a3e' : '#6ab854'; c.fillRect(r() * w, r() * h, 3 + r() * 6, 3 + r() * 6) } }); tierra.wrapS = tierra.wrapT = T.RepeatWrapping; tierra.repeat.set(30, 4)
      caja(g, 140, 0.6, 22, '#ffffff', 0, -0.6, -15, { map: tierra, borde: false }); caja(g, 140, 0.6, 14, '#ffffff', 0, -0.6, 15, { map: tierra, borde: false })
      caja(g, 140, 0.34, 0.9, '#b89a6a', 0, -0.62, -4.3, { borde: false }); caja(g, 140, 0.34, 0.9, '#b89a6a', 0, -0.62, 8.3, { borde: false })   // playita de arena
      for (let i = 0; i < 60; i++) { const x = -68 + i * 2.3 + R() * 1.2, z = -6 - R() * 14; if (x > -9 && x < 7 && z > -9) continue; arbol(g, x, z, 0.9 + R() * 0.7, R, R() > 0.75) }
      for (let i = 0; i < 26; i++) arbol(g, -60 + i * 4.8 + R() * 2, 12 + R() * 6, 0.9 + R() * 0.5, R, R() > 0.7)
      // Puerto Leguízamo: casas de colores sobre pilotes y su letrero
      ;[['#f2c230', '#8a8a92'], ['#5ab0e8', '#7a7a82'], ['#e86a5a', '#8a8a92'], ['#8ad06a', '#7a7a82']].forEach(([c1, c2], i) => palafito(g, -1 + i * 3.4, -5.6 - (i % 2) * 0.6, c1, c2))
      S.letrero = letrero(g, 'PUERTO LEGUÍZAMO', 3.6, 1.4, -4.6, 3.2); S.letreroG = S.letrero
      // la roca del salto
      const roca = new T.Mesh(new T.DodecahedronGeometry(1.5, 0), Mt('#8a8478')); roca.scale.set(1.2, 0.9, 1.0); roca.position.set(ROCA.x, ROCA.y - 1.3 + NV + 0.4, ROCA.z); roca.castShadow = true; g.add(roca)
      // basura en la orilla: llantas, botellas, vasos, bolsas
      S.basura = new T.Group(); g.add(S.basura); noSol(S.basura)
      for (let i = 0; i < 44; i++) { const x = -10.6 + R() * 7, z = -4.0 - R() * 0.9, tipo = i % 4
        if (tipo === 0) { const ll = new T.Mesh(new T.TorusGeometry(0.42, 0.17, 10, 20), Mt('#1e1e22')); ll.position.set(x, 0.12, z); ll.rotation.set(Math.PI / 2 + (R() - 0.5), R(), 0); S.basura.add(ll) }
        else if (tipo === 1) cil(S.basura, 0.1, 0.1, 0.5, ['#7ad0ff', '#8ae86a', '#ffffff'][i % 3], x, 0.04, z, { rz: Math.PI / 2 })
        else if (tipo === 2) cil(S.basura, 0.13, 0.09, 0.26, '#f4f4f0', x, 0.02, z, { rz: 1.2 })
        else esfera(S.basura, 0.28, ['#3a3a44', '#e8e0d0', '#2a5ad8'][i % 3], x, 0.12, z) }
      // el bejuco del niño (de una rama alta)
      S.rama = new T.Vector3(-6, 5.6, -5.6); caja(g, 4.4, 0.25, 0.3, '#6a4a2a', -7.2, 5.5, -5.6); cil(g, 0.32, 0.45, 7.4, '#6a4a2a', -9.4, 0, -5.8); for (let i = 0; i < 6; i++) esfera(g, 1.3 + R() * 0.5, i % 2 ? '#2f9a42' : '#1f7a38', -9.6 + (R() - 0.5) * 3, 7.6 + R() * 1.2, -6.2 + (R() - 0.5) * 1.6)
      S.bejuco = noSol(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 8), Mt('#4a8a2a'))); g.add(S.bejuco)
      // canoas que lo siguen
      S.canoas = Array.from({ length: 18 }, (_, i) => { const c = canoa(['#d8322c', '#2a6ad8', '#f2c230', '#3a9a4a', '#e8e0d0'][i % 5], i % 3 !== 2); c.userData.o = [-(2.5 + Math.floor(i / 3) * 3.0 + (i % 3) * 0.6), [-1.8, 1.4, -0.2][i % 3] + Math.sin(i) * 0.3, R() * 6]; g.add(c); return c })
      // salpicadura y anillos de brazada
      S.splash = Array.from({ length: 14 }, (_, i) => { const m = noSol(new T.Mesh(new T.SphereGeometry(0.07 + (i % 3) * 0.03, 10, 8), new T.MeshBasicMaterial({ color: '#f4f8f0' }))); g.add(m); return m })
      S.anillos = Array.from({ length: 4 }, () => { const e = noSol(new T.Mesh(new T.RingGeometry(0.25, 0.4, 28), new T.MeshBasicMaterial({ color: '#eef4e8', transparent: true, opacity: 0.6 }))); e.rotation.x = -Math.PI / 2; g.add(e); return e })
      S.cielo = cielo(g, '#3a8ee8', '#d8f0ff')
      return S
    },
    luz: () => ['#fff2d8', 1.25, '#fff6e4', 2.2, '#cfe8f0'],
    cada(S, v, t, env, activo) {
      if (!activo) return
      olas(S, t, v.nada ? 0.08 : 0.04)
      S.basura.visible = !!v.basura; S.letrero.visible = !!v.letrero
      const q = lp(env), kx = S.kx = KX(v, env)
      const nc = Math.round(entre(v.canoas, env, 0) * S.canoas.length)
      S.canoas.forEach((c, i) => { const [dx, z, f] = c.userData.o; c.visible = i < nc; c.position.set(kx + dx - (1 - cl((entre(v.canoas, env, 0) * S.canoas.length - i) / 1.5)) * 3, NV + 0.06 + Math.sin(t * 1.4 + f) * 0.04, z); c.rotation.z = Math.sin(t * 1.1 + f) * 0.03; c.userData.remo.rotation.z = Math.sin(t * 2.6 + f) * 0.5 })
      // bejuco: péndulo desde la rama
      S.bejuco.visible = !!v.bejuco
      if (v.bejuco) { const a = Math.sin(t * 2.2) * 0.6, L = 2.6, [hx, hy] = mano(S, t); S.bejuco.position.set((S.rama.x + hx) / 2, (S.rama.y + hy) / 2, S.rama.z + 0.05); S.bejuco.scale.y = L; S.bejuco.rotation.z = a }
      // salpicaduras: al caer del salto y en cada brazada
      const caida = v.salta ? q - 0.62 : -1
      S.splash.forEach((m, i) => { const u = caida; m.visible = u > 0 && u < 0.3; if (!m.visible) return; const a = i * 2.4, r = u * 9; m.position.set(ROCA.x + 3.2 + Math.cos(a) * r * 0.35, NV + Math.max(0, (2.2 + (i % 3)) * u * 3 - 22 * u * u), ROCA.z + Math.sin(a) * r * 0.25) })
      S.anillos.forEach((e, i) => { const f = (t * 0.9 + i / 4) % 1; e.visible = !!v.nada; e.position.set(kx - 0.6 - f * 1.5, NV + 0.02, 0.1); e.scale.setScalar(0.6 + f * 1.8); e.material.opacity = 0.6 * (1 - f) })
    },
    ajusta(S, k, pj, v, t, env) {
      const o = pj.obj.position, q = lp(env), x = S.g.position.x
      if (k === 'K' && v.salta) {   // en la roca, toma impulso y salta al agua
        const s = cl((q - 0.3) / 0.35), sx = x + ROCA.x - 0.6 + s * 3.8, sy = ROCA.y + NV + 0.45 + Math.sin(Math.PI * Math.min(s, 0.5) * 1) * 1.2 * (s < 0.5 ? 1 : 1) - (s > 0.5 ? (s - 0.5) * 2 * 2.6 : 0)
        o.set(sx, sy, ROCA.z); if (q > 0.65) { pj.obj.visible = false; return { sinPiso: true } } pj.s.mira = 1; pj.pose(s > 0 ? { brazoI: [165, 10], brazoD: [165, 10], piernaI: [20, 30], piernaD: [-10, 20] } : { brazoI: [-20, 10], brazoD: [-20, 10] }); return { sinPiso: true }
      }
      if (k === 'K' && v.nada) {   // nadando: solo se ve de la cintura para arriba, los brazos alternan
        const b = t * 4.2; o.set(x + KX(v, env), NV - 0.95 + Math.sin(t * 4.2) * 0.04, 0.1); pj.s.mira = 1
        pj.pose({ brazoI: [90 + Math.sin(b) * 85, 20], brazoD: [90 - Math.sin(b) * 85, 20], torso: 25 }); return { sinPiso: true }
      }
      if (k === 'k' && v.bejuco) { const [hx, hy] = mano(S, t); o.set(x + hx, hy - 1.45, -5.5); pj.s.mira = Math.cos(t * 2.2) > 0 ? 1 : -1; pj.pose({ brazoI: [158, -15], brazoD: [158, -15], piernaI: [30, 40], piernaD: [10, 30] }); return { sinPiso: true } }
      if (k === 'K' && v.basura) { o.set(x - 7.2, 0, -5.3); return null }
      if (k === 'K' && v.letrero) { o.set(x - 0.2 + q * 1.0, 0, -4.25); pj.s.mira = 1; return null }
      return null
    },
    camara(S, camera, v, tm, p, t, env) {
      const x = S.g.position.x, sg = (env.index + Math.round(tm.ini * 3)) % 2 ? 1 : -1, q = p
      if (v.cam === 'salto') return camaraFin(camera, [x + ROCA.x + 2.0 + sg * 0.6, 1.2, ROCA.z + 9.0 - q * 0.6], [x + ROCA.x + 1.4, 2.2, ROCA.z], 54)
      if (v.cam === 'nado') { const kx = KX(v, env); return camaraFin(camera, [x + kx + 0.6 + sg * 0.5, 0.75, 3.6 - q * 0.3], [x + kx, NV + 0.35, 0.1], 48) }
      if (v.cam === 'canoas') { const kx = KX(v, env); return sg > 0 ? camaraFin(camera, [x + kx + 1.5 + q * 0.8, 6.5, 8.5], [x + kx - 1.3, NV, -0.2], 50) : camaraFin(camera, [x + kx + 3.4 - q * 0.4, 1.6, 3.2], [x + kx - 1.6, 0.1, -0.4], 52) }
      if (v.cam === 'pueblo') return camaraFin(camera, [x + 1.8 + q * 0.5, 1.7, 5.6], [x + 1.8, 1.3, -4.4], 50)
      if (v.cam === 'nino') return camaraFin(camera, [x - 5.6 + sg * 0.5, 2.4, 1.4], [x - 6, 2.5, -5.6], 52)
      if (v.cam === 'basura') return camaraFin(camera, [x - 6.4 + sg * 0.5, 1.5, 0.6 - q * 0.3], [x - 7.0, 0.7, -4.6], 52)
      return null
    },
  },
  // ---------------------------------------------------------------- Barranquilla: malecón, multitud, banderas y el puente
  barranquilla: {
    x: XB, centro: [XB, -2.4],
    marcas: { K: [XB, -2.2], S: [XB - 1.6, -3.0] },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }; const R = rnd(77)
      agua(g, S, 140, 30, '#7a7a52', '#e0dcc0'); S.agua.position.z = 12
      const piedra = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8a888'; c.lineWidth = 4; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() } }); piedra.wrapS = piedra.wrapT = T.RepeatWrapping; piedra.repeat.set(30, 5)
      caja(g, 140, 0.6, 26, '#ffffff', 0, -0.6, -15.8, { map: piedra, borde: false }); caja(g, 140, 0.7, 0.3, '#a89878', 0, -0.7, -2.7)
      // la multitud: gente de caricatura que salta y agita los brazos
      S.gente = []; const cols = ['#e83a3a', '#f2c230', '#2a6ad8', '#f4f4f0', '#3aa04a', '#e86aa0', '#8a5ad8']
      for (let i = 0; i < 90; i++) { const p = new T.Group(), z = -3.8 - Math.floor(i / 18) * 0.9 - R() * 0.3, xx = -16 + (i % 18) * 1.8 + R() * 0.6; if (Math.abs(xx) < 1.4 && z > -5) continue
        p.position.set(xx, 0, z); g.add(p); cil(p, 0.26, 0.3, 0.95, cols[i % 7], 0, 0.55, 0); cil(p, 0.1, 0.1, 0.55, '#2a2a3a', -0.12, 0, 0); cil(p, 0.1, 0.1, 0.55, '#2a2a3a', 0.12, 0, 0); esfera(p, 0.24, ['#a86a44', '#e8b48a', '#6a4a2a', '#d89a6a'][i % 4], 0, 1.75, 0)
        const bi = new T.Group(); bi.position.set(-0.3, 1.38, 0); p.add(bi); cil(bi, 0.07, 0.07, 0.6, cols[i % 7], 0, 0, 0); const bd = new T.Group(); bd.position.set(0.3, 1.38, 0); p.add(bd); cil(bd, 0.07, 0.07, 0.6, cols[i % 7], 0, 0, 0)
        p.userData = { bi, bd, f: R() * 6, sube: R() > 0.4 }; noSol(p); S.gente.push(p) }
      // banderas de Colombia que ondean
      const flag = lienzo(192, 128, (c) => { c.fillStyle = '#fcd116'; c.fillRect(0, 0, 192, 64); c.fillStyle = '#003893'; c.fillRect(0, 64, 192, 32); c.fillStyle = '#ce1126'; c.fillRect(0, 96, 192, 32) })
      S.flags = [-11, -6.5, 5.5, 10.5, -2.8, 3].map((xx, i) => { const grp = new T.Group(); grp.position.set(xx, 0, -5.2 - (i % 2)); g.add(grp); cil(grp, 0.04, 0.04, 3.4, '#d8d8d8', 0, 0, 0); const geo = new T.PlaneGeometry(1.4, 0.92, 16, 4); const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: flag, side: T.DoubleSide })); m.position.set(0.72, 2.9, 0); grp.add(m); grp.userData = { geo, b: geo.attributes.position.array.slice() }; noSol(grp); return grp })
      // el puente de tirantes al fondo, sobre el río
      const blanco = '#eef0f2'; caja(g, 120, 0.7, 2.2, '#c8ccd2', 0, 7.0, -19); for (const xx of [-18, 18]) { caja(g, 1.2, 22, 1.4, blanco, xx, -1, -19); for (let k = 1; k <= 7; k++) for (const s of [-1, 1]) { const len = Math.hypot(k * 2.2, 13 - 7.3), m = noSol(new T.Mesh(new T.CylinderGeometry(0.04, 0.04, len, 6), Mt('#f4f4f4'))); m.position.set(xx + s * k * 1.1, 7.3 + (20 - 7.3) / 2 - 3.2, -19); m.rotation.z = -s * Math.atan2(k * 2.2, 13 - 7.3); g.add(m) } }
      const ven = lienzo(128, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let yy = 14; yy < h - 20; yy += 34) for (let xx = 14; xx < w - 20; xx += 36) { c.fillStyle = '#7ab0d8'; c.fillRect(xx, yy, 22, 22) } })
      for (let i = 0; i < 9; i++) { const hh = 5 + R() * 7; caja(g, 3 + R() * 2, hh, 3, ['#f2e0c0', '#c8d8e8', '#e8c8b0', '#f4f4f0'][i % 4], -40 + i * 10 + (i === 4 ? 6 : 0), 0, -27, { map: ven }) }   // edificios de la ciudad
      for (let i = 0; i < 10; i++) arbol(g, -34 + i * 7.5, -9.5 - R() * 2, 1.0, R, true)
      S.cielo = cielo(g, '#2f86e8', '#e8f6ff', { semilla: 12 })
      return S
    },
    luz: () => ['#fff2d8', 1.3, '#fff4e0', 2.3, '#d8ecf8'],
    cada(S, v, t, env, activo) {
      if (!activo) return
      olas(S, t, 0.03)
      S.gente.forEach((p) => { const d = p.userData, b = Math.abs(Math.sin(t * 5 + d.f)); p.position.y = d.sube ? b * 0.18 : 0; d.bi.rotation.z = 2.4 + Math.sin(t * 6 + d.f) * 0.4; d.bd.rotation.z = -2.4 - Math.sin(t * 6 + d.f + 1) * 0.4 })
      S.flags.forEach((grp, i) => { const { geo, b } = grp.userData, a = geo.attributes.position.array; for (let j = 0; j < a.length; j += 3) a[j + 2] = Math.sin(b[j] * 4 - t * 6 + i) * 0.08 * (b[j] + 0.7); geo.attributes.position.needsUpdate = true })
    },
    ajusta(S, k, pj, v, t, env) {
      const o = pj.obj.position, q = lp(env), x = S.g.position.x
      if (k === 'K' && v.sale) { const s = suave(cl(q / 0.4)); o.set(x, NV - 0.9 + s * (0.9 - NV), -1.6 - s * 0.6); pj.s.mira = 1; pj.pose(q > 0.45 ? { brazoD: [175, 0], brazoI: [140, 20] } : { brazoD: [120, 20], brazoI: [120, 20] }); return { sinPiso: true } }
      if (k === 'K' && v.arriba) { o.set(x, 0, -2.2); pj.s.mira = 1; pj.pose({ brazoD: [175 + Math.sin(t * 5) * 6, 0], brazoI: [150, 25] }); return null }
      if (k === 'S') { pj.pose({ brazoI: [160 + Math.sin(t * 6) * 10, 10], brazoD: [160 - Math.sin(t * 6) * 10, 10] }); return null }
      return null
    },
    camara(S, camera, v, tm, p, t, env) {
      const x = S.g.position.x, sg = (env.index + Math.round(tm.ini * 3)) % 2 ? 1 : -1, q = p
      if (v.cam === 'puente') return camaraFin(camera, [x + 1.2 + sg * 0.5, 3.2, 6.8 - q * 0.6], [x, 0.9, -2.4], 56)
      if (v.cam === 'sale') return camaraFin(camera, [x - 0.8 + sg * 0.5, 1.4, 3.6 - q * 0.3], [x - 0.9, 1.3, -2.4], 52)
      if (v.cam === 'gente') return camaraFin(camera, [x - 1.6 + sg * 0.4, 1.5, 1.6], [x - 1.4, 1.4, -3.6], 52)
      return null
    },
  },
  // ---------------------------------------------------------------- la escuela rural
  escuela: {
    x: XE, centro: [XE, -1.2],
    marcas: { K: [XE - 0.9, -1.0], A: [XE + 0.6, -0.9], E: [XE + 1.7, -1.3], S: [XE + 2.8, -1.1] },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }; const R = rnd(55)
      const pasto = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#7ac05a'; c.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? '#6ab04a' : '#8ad06a'; c.fillRect(r() * w, r() * h, 3, 6) } }); pasto.wrapS = pasto.wrapT = T.RepeatWrapping; pasto.repeat.set(20, 14)
      caja(g, 80, 0.1, 50, '#ffffff', 0, -0.1, 0, { map: pasto, borde: false }); caja(g, 9, 0.04, 5, '#c8a878', 0, 0, -1.4, { borde: false })
      // la escuelita: paredes blancas con zócalo azul, techo de teja y ventanas
      const pared = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a7ad8'; c.fillRect(0, h * 0.78, w, h * 0.22); for (const x of [0.12, 0.38, 0.62, 0.86]) { c.fillStyle = '#5a3a22'; c.fillRect(w * x - 34, h * 0.22, 68, 74); c.fillStyle = '#9fd0f0'; c.fillRect(w * x - 28, h * 0.25, 56, 66) } })
      caja(g, 12, 3.2, 4, '#ffffff', 0, 0, -7.5, { map: pared }); const tj = new T.Mesh(new T.ConeGeometry(8.6, 2.0, 4), Mt('#c8583a')); tj.rotation.y = Math.PI / 4; tj.scale.set(1, 1, 0.38); tj.position.set(0, 4.2, -7.5); tj.castShadow = true; g.add(tj)
      letrero(g, 'ESCUELA RURAL', 0, 2.4, -5.3, 3.4)
      for (let i = 0; i < 9; i++) arbol(g, -16 + i * 4 + R() * 1.5, -12 - R() * 5, 1.1 + R() * 0.5, R, R() > 0.6)
      for (const xx of [-6.5, 6.8]) arbol(g, xx, -3.4, 1.0, R)
      // la matica en su maceta
      S.mata = new T.Group(); S.mata.scale.setScalar(1.25); g.add(S.mata); cil(S.mata, 0.16, 0.12, 0.26, '#c8683a', 0, 0, 0); for (let i = 0; i < 5; i++) { const h = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), Mt('#3aa04a')); h.scale.set(1, 0.5, 1.4); h.position.set(Math.cos(i * 1.3) * 0.1, 0.36 + i * 0.05, Math.sin(i * 1.3) * 0.1); h.rotation.y = i; S.mata.add(h) } cil(S.mata, 0.015, 0.015, 0.3, '#2a7a2a', 0, 0.22, 0); noSol(S.mata)
      S.cielo = cielo(g, '#3a8ee8', '#dff2ff', { semilla: 21 })
      return S
    },
    luz: () => ['#fff2d8', 1.3, '#fff6e4', 2.2, '#d8ecf0'],
    cada(S, v, t, env) {
      const q = suave(cl((lp(env) - 0.25) / 0.45)), x = S.g.position.x
      S.mata.visible = !!v.planta; S.mata.position.set(-0.45 + q * 0.75, 0.88 + Math.sin(Math.PI * q) * 0.12, -0.6)
    },
    ajusta(S, k, pj, v, t, env) {
      const q = lp(env)
      if (k === 'K' && v.encoge) { pj.s.mira = 1; pj.pose(q > 0.5 ? { brazoD: [60, 70], brazoI: [60, 70] } : { brazoD: [100, 20], brazoI: [10, 10] }); return null }
      if (k === 'K' && v.planta) { pj.s.mira = 1; pj.pose({ brazoD: [70, 10], brazoI: [55, 10] }); return null }
      if (k === 'A' && v.planta) { pj.s.mira = -1; pj.pose(q > 0.55 ? { brazoD: [70, 10], brazoI: [70, 10] } : {}); return null }
      return null
    },
    camara(S, camera, v, tm, p, t, env) {
      const x = S.g.position.x, sg = (env.index + Math.round(tm.ini * 3)) % 2 ? 1 : -1, q = p
      if (v.cam === 'patio') return camaraFin(camera, [x + 0.3 + sg * 0.5, 1.6, 6.4 - q * 0.5], [x + 0.6, 1.3, -2.2], 52)
      if (v.cam === 'mata') return camaraFin(camera, [x - 0.1 + sg * 0.4, 1.4, 3.6], [x - 0.1, 1.0, -0.9], 50)
      return null
    },
  },
}
