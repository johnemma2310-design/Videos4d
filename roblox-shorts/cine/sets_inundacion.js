// Escenarios del Short "Solo cabía uno más" (inundación del barrio, pedido de John, 28 dic 2026), para narrador({ sets }).
// calle_inundada: calle de casas con el río metido, agua café con corriente, escombros que flotan, relámpagos, el bote de Don Ramón
// y la azotea donde quedó la niña. plaza: un mes después, de día, con la estatua de piedra de Sticky tapada con una tela roja.
// Banderas por línea (v): agua (0 a 1, o [de, a] durante la línea), rayo, bote (quiénes van en el bote, en orden), botex ([de, a] en m),
// suben (los del bote van subiendo uno por uno), baja ('S' se baja del bote durante la línea), empuja (Sticky empuja el bote desde atrás),
// hunde ([de, a]: Sticky se hunde y la corriente lo jala), bufanda (la bufanda flota sola), corren (se alejan corriendo hacia la colina),
// cam ('aerea', 'bote', 'techo', 'techo2', 'agua', 'bufanda', 'estatua', 'plaza'), estatua (0 tapada, 'destapa', 1 descubierta).
import * as T from 'three'
import { caja, cil, esfera, lienzo, cartel, Mt } from './toon.js'
import { cl, suave } from './nucleo.js'
import { dibujaPersonaje, STICKY } from './recorte.js'

const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
const noSol = (o) => { o.userData.noSolido = true; o.traverse?.((x) => (x.userData.noSolido = true)); return o }
const XC = 6000, XP = 6400, BZ = -0.4   // centro de la calle, de la plaza y fila del bote
const ASIENTO = { S: -1.2, B: -0.4, L: 0.4, R: 1.2, N: -1.2 }
const TECHO = { x: XC + 3.4, z: -3.95, y: 2.9 }
const lp = (env) => cl(env.raw / Math.max(0.1, env.dur))
const entre = (q, env, def = 0) => Array.isArray(q) ? q[0] + (q[1] - q[0]) * suave(lp(env)) : (q ?? def)

function cielo(g, arriba, abajo, { r = 70, nubes = 0, semilla = 3 } = {}) {
  const tex = lienzo(2048, 1024, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, arriba); gr.addColorStop(1, abajo); c.fillStyle = gr; c.fillRect(0, 0, w, h)
    const R = rnd(semilla)
    for (let i = 0; i < nubes; i++) { const x = R() * w, y = R() * h * 0.6, s = 60 + R() * 160; const gg = c.createRadialGradient(x, y, 0, x, y, s); gg.addColorStop(0, 'rgba(20,26,40,0.55)'); gg.addColorStop(1, 'rgba(20,26,40,0)'); c.fillStyle = gg; c.fillRect(x - s, y - s, s * 2, s * 2) }
  })
  const m = new T.Mesh(new T.CylinderGeometry(r, r, r, 72, 1, true), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false })); m.position.y = r / 2 - 8; g.add(m)
  const tapa = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: arriba, side: T.DoubleSide, fog: false })); tapa.rotation.x = Math.PI / 2; tapa.position.y = r / 2 - 0.1; m.add(tapa)
  return m
}
function ventanas(c, w, h, color, luz) {
  for (let y = h * 0.12; y < h * 0.8; y += h * 0.42) for (let x = w * 0.14; x < w * 0.9; x += w * 0.36) {
    c.fillStyle = '#241a17'; c.fillRect(x - 6, y - 6, w * 0.22 + 12, h * 0.26 + 12); c.fillStyle = luz ? '#ffd890' : '#7aa0c8'; c.fillRect(x, y, w * 0.22, h * 0.26)
    c.fillStyle = color; c.fillRect(x + w * 0.105, y, 6, h * 0.26); c.fillRect(x, y + h * 0.125, w * 0.22, 6)
  }
}
function casa(g, x, z, w, h, d, color, techo, semilla, { luz = false, puerta = true } = {}) {
  const tex = lienzo(256, 256, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < H; y += 14) c.fillRect(0, y, W, 3); ventanas(c, W, H, color, luz) })
  const m = caja(g, w, h, d, '#ffffff', x, 0, z, { map: tex })
  caja(g, w + 0.3, 0.22, d + 0.3, techo, x, h, z)   // azotea plana con borde
  if (puerta) { caja(g, 0.9, 1.9, 0.08, '#8a4a2a', x - w * 0.2, 0, z + d / 2 + 0.02); esfera(g, 0.05, '#e8c04a', x - w * 0.2 + 0.3, 0.95, z + d / 2 + 0.08) }
  const R = rnd(semilla); if (R() < 0.6) caja(g, 0.5, 0.6, 0.5, '#5a6a7a', x + (R() - 0.5) * w * 0.5, h + 0.22, z - d * 0.2)   // tinaco
  return m
}
function remolino(c, w, h, base, claro, semilla) {
  c.fillStyle = base; c.fillRect(0, 0, w, h); const R = rnd(semilla)
  for (let i = 0; i < 220; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 90; c.strokeStyle = claro; c.globalAlpha = 0.15 + R() * 0.35; c.lineWidth = 1.5 + R() * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (R() - 0.5) * 10, x + l, y); c.stroke() }
  c.globalAlpha = 1
}
// estatua de piedra: el mismo dibujo de Sticky (pose de héroe) pasado a piedra; la bufanda queda azul de verdad
function estatuaTex() {
  const CW = 720, CH = 900, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d')
  c.translate(CW / 2, CH - 30); c.scale(1.15, 1.15)
  const s = { mira: 1, cara: 'calma', P: { brazoI: [20, 30], brazoD: [160, 15], piernaI: [8, 0], piernaD: [6, 0], torso: 0, cabeza: 0, alza: 0, sentado: false }, habla: 0, parpadeo: 0, pupila: [0, 0], giro: 0, rot: 0, espalda: false, acostado: 0 }
  dibujaPersonaje(c, { ...STICKY, nombre: 'estatua' }, s, 0)
  c.setTransform(1, 0, 0, 1, 0, 0)
  const im = c.getImageData(0, 0, CW, CH), a = im.data, R = rnd(41)
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 10) continue
    const r = a[i], gg = a[i + 1], b = a[i + 2]
    if (b > 160 && b - r > 100 && b - gg > 40) continue   // la bufanda azul de verdad
    const lum = 0.3 * r + 0.59 * gg + 0.11 * b, n = (R() - 0.5) * 14, v = 62 + lum * 0.7 + n
    a[i] = v; a[i + 1] = v * 0.97; a[i + 2] = v * 0.9
  }
  c.putImageData(im, 0, 0)
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return tex
}

export const SETS_INUNDACION = {
  // ---------------------------------------------------------------- la calle con el río adentro (de noche, lluvia y relámpagos)
  calle_inundada: {
    x: XC, centro: [XC, BZ],
    marcas: { S: [XC + ASIENTO.S, BZ], B: [XC + ASIENTO.B, BZ], L: [XC + ASIENTO.L, BZ], R: [XC + ASIENTO.R, BZ], N: [TECHO.x, TECHO.z] },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g, nivel: 0.2 }
      const asf = lienzo(256, 256, (c, w, h) => remolino(c, w, h, '#3a3c44', '#5a5e6a', 5)); asf.wrapS = asf.wrapT = T.RepeatWrapping; asf.repeat.set(16, 8)
      caja(g, 90, 0.1, 50, '#ffffff', 0, -0.1, 0, { map: asf, borde: false })
      // casas de atrás, la casa baja con la azotea de la niña y la colina a lo lejos
      const cols = [['#e8b04a', '#8a5a3a'], ['#7ab8d8', '#4a5a7a'], ['#e88a7a', '#7a3a3a'], ['#9ad08a', '#4a6a3a'], ['#f0e0b0', '#8a6a4a'], ['#c89ad8', '#5a3a6a'], ['#e8b04a', '#5a4a3a'], ['#7ab8d8', '#3a4a6a']]
      cols.forEach(([c1, c2], i) => { const w = 4.2 + (i % 3) * 0.6; casa(g, -16 + i * 4.8, -8.2, w, 4.6 + (i % 2) * 1.2, 4, c1, c2, i + 2, { luz: i % 3 === 1 }) })
      casa(g, TECHO.x - x0, -5.0, 3.6, TECHO.y - 0.22, 2.6, '#f2d27a', '#a86a3a', 9, { puerta: false })
      const col = esfera(g, 26, '#2a4a3a', -48, -16, -46); col.scale.set(1.6, 1, 1); col.material = Mt('#2a4a3a')
      for (let i = 0; i < 9; i++) caja(g, 1.6, 1.2, 1.4, i % 2 ? '#f2d27a' : '#e8e0d0', -52 + i * 3.4, 6.5 + Math.sin(i) * 1.2, -40)   // casas de la colina, a salvo
      // postes de luz, un árbol y un carro que se va tapando
      for (const x of [-7, -2.6, 9]) { cil(g, 0.08, 0.1, 4.2, '#3a3a44', x, 0, -2.6); caja(g, 0.9, 0.12, 0.25, '#3a3a44', x + 0.35, 4.1, -2.6); S['foco' + x] = esfera(g, 0.16, '#fff0b0', x + 0.7, 4.0, -2.6, { brilla: '#ffcf60' }) }
      cil(g, 0.22, 0.3, 2.2, '#6a4a2a', -10, 0, -4.2); for (let i = 0; i < 5; i++) esfera(g, 1.2, '#3a7a3a', -10 + Math.cos(i * 1.3) * 0.8, 2.6 + (i % 2) * 0.6, -4.2 + Math.sin(i * 1.3) * 0.6)
      const carro = new T.Group(); carro.position.set(6.5, 0, -2.4); g.add(carro); S.carro = carro; noSol(carro); caja(carro, 3.4, 0.8, 1.6, '#d8322c', 0, 0.25, 0); caja(carro, 1.9, 0.62, 1.5, '#d8322c', -0.2, 1.05, 0); for (const sz of [-0.76, 0.76]) { caja(carro, 0.75, 0.42, 0.02, '#9fd0f0', -0.62, 1.13, sz); caja(carro, 0.75, 0.42, 0.02, '#9fd0f0', 0.22, 1.13, sz) } caja(carro, 0.02, 0.42, 1.3, '#9fd0f0', 0.76, 1.13, 0); for (const sz of [-0.55, 0.55]) esfera(carro, 0.13, '#fff4c0', 1.71, 0.75, sz, { brilla: '#ffe08a' }); caja(carro, 0.12, 0.16, 1.62, '#c8ccd4', 1.72, 0.32, 0); for (const sx of [-1.1, 1.1]) for (const sz of [-0.8, 0.8]) cil(carro, 0.32, 0.32, 0.2, '#1a1a1a', sx, 0.1, sz, { rx: Math.PI / 2 })
      // el agua del río: café, con corriente que corre hacia la derecha y espuma
      const at = lienzo(512, 512, (c, w, h) => remolino(c, w, h, '#9a7c4c', '#f4ead0', 11)); at.wrapS = at.wrapT = T.RepeatWrapping; at.repeat.set(10, 6); S.at = at
      const geo = new T.PlaneGeometry(90, 50, 110, 60); geo.rotateX(-Math.PI / 2)
      S.agua = noSol(new T.Mesh(geo, new T.MeshToonMaterial({ color: '#ffffff', map: at, emissive: '#3a2c14', transparent: true, opacity: 0.9 }))); g.add(S.agua); S.base = geo.attributes.position.array.slice()
      S.espuma = [-7, -2.6, 9, -10].map((x) => { const e = noSol(new T.Mesh(new T.RingGeometry(0.18, 0.42, 24), new T.MeshBasicMaterial({ color: '#f4ecd8', transparent: true, opacity: 0.7 }))); e.rotation.x = -Math.PI / 2; e.position.set(x, 0, x === -10 ? -4.2 : -2.6); g.add(e); return e })
      // escombros que flotan con la corriente
      const R = rnd(21); S.flota = Array.from({ length: 22 }, (_, i) => {
        const o = new T.Group(); g.add(o); const tipo = i % 4
        if (tipo === 0) cil(o, 0.28, 0.28, 0.7, '#3a7ad8', 0, -0.2, 0, { rz: Math.PI / 2 })
        else if (tipo === 1) caja(o, 0.6, 0.35, 0.5, '#c8a060', 0, -0.15, 0)
        else if (tipo === 2) esfera(o, 0.22, '#f28a2a', 0, 0.02, 0)
        else caja(o, 1.2, 0.1, 0.25, '#8a5a3a', 0, -0.05, 0)
        noSol(o); o.userData.f = { x: R() * 40 - 20, z: i % 3 === 0 ? -2.2 - R() * 1.2 : 1.3 + R() * 1.4, v: 0.5 + R() * 0.6, g: R() * 6 }; return o
      })
      // el bote de Don Ramón (rojo y blanco, con remos)
      const b = new T.Group(); g.add(b); S.bote = b
      caja(b, 3.6, 0.55, 1.3, '#d8322c', 0, -0.35, 0); caja(b, 3.4, 0.08, 1.1, '#f4efe4', 0, 0.05, 0); caja(b, 3.62, 0.1, 1.32, '#f4efe4', 0, 0.18, 0)
      const proa = new T.Mesh(new T.ConeGeometry(0.66, 0.9, 4), Mt('#d8322c')); proa.rotation.z = -Math.PI / 2; proa.rotation.x = Math.PI / 4; proa.scale.set(1, 1, 0.42); proa.position.set(2.2, -0.08, 0); b.add(proa)
      cartel(b, 1.4, 0.28, lienzo(256, 52, (c) => { c.fillStyle = '#d8322c'; c.fillRect(0, 0, 256, 52); c.font = '40px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('DON RAMÓN', 128, 28) }), 0.6, -0.1, 0.66)
      S.remos = [-1, 1].map((sz) => { const r = new T.Group(); r.position.set(-0.8, 0.2, sz * 0.66); b.add(r); cil(r, 0.035, 0.035, 1.9, '#8a5a3a', 0, -0.95, 0); caja(r, 0.18, 0.5, 0.05, '#8a5a3a', 0, -1.15, 0); return r })
      noSol(b)
      // la bufanda azul que queda flotando
      const bt = lienzo(256, 64, (c, w, h) => { c.fillStyle = '#1e6bff'; c.fillRect(0, 8, w - 30, h - 16); c.fillStyle = '#4a8aff'; for (let x = 20; x < w - 40; x += 40) c.fillRect(x, 8, 12, h - 16); c.fillStyle = '#1e6bff'; for (let y = 10; y < h - 10; y += 8) c.fillRect(w - 30, y, 26, 4); c.strokeStyle = '#241a17'; c.lineWidth = 5; c.strokeRect(2, 8, w - 32, h - 16) })
      S.bufG = new T.PlaneGeometry(1.25, 0.3, 24, 4); S.bufB = S.bufG.attributes.position.array.slice(); S.buf = noSol(new T.Mesh(S.bufG, new T.MeshBasicMaterial({ map: bt, transparent: true, side: T.DoubleSide }))); S.buf.rotation.x = -Math.PI / 2; g.add(S.buf)
      S.burbujas = Array.from({ length: 10 }, () => { const m = noSol(new T.Mesh(new T.SphereGeometry(0.06, 10, 8), new T.MeshBasicMaterial({ color: '#f4ecd8', transparent: true, opacity: 0.8 }))); g.add(m); return m })
      S.rayo = new T.DirectionalLight('#dfe8ff', 0); S.rayo.position.set(-10, 30, 10); g.add(S.rayo); g.add(S.rayo.target)
      S.cielo = cielo(g, '#0c1020', '#3a4458', { nubes: 60 })
      S.flash = new T.Mesh(new T.PlaneGeometry(200, 80), new T.MeshBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0, fog: false, depthWrite: false })); S.flash.position.set(0, 20, -60); g.add(S.flash)
      return S
    },
    luz: () => ['#5a6a90', 1.05, '#b8c8e8', 1.0, '#2a3448'],
    cada(S, v, t, env, activo) {
      if (!activo) return
      const nivel = 0.05 + entre(v.agua, env, 0.6) * 1.0; S.nivel = nivel
      const p = S.agua.geometry.attributes.position, a = p.array
      for (let i = 0; i < a.length; i += 3) { const x = S.base[i], z = S.base[i + 2]; a[i + 1] = Math.sin(x * 0.6 - t * 2.4) * 0.05 + Math.sin(z * 0.9 + t * 1.7 + x * 0.2) * 0.05 }
      p.needsUpdate = true; S.agua.geometry.computeVertexNormals(); S.agua.position.y = nivel; S.at.offset.x = -t * 0.06
      S.espuma.forEach((e, i) => { e.position.y = nivel + 0.03; e.scale.setScalar(1 + 0.15 * Math.sin(t * 3 + i)) })
      const cerca = ['agua', 'bufanda', 'nina', 'stk', 'techo2', 'bote'].includes(v.cam); S.flota.forEach((o) => { const f = o.userData.f; o.visible = !(cerca && f.z > 0); const x = ((f.x + t * f.v + 25) % 50 + 50) % 50 - 25; o.position.set(x, nivel + 0.02 + Math.sin(t * 2 + f.g) * 0.04, f.z); o.rotation.y = t * 0.3 + f.g; o.rotation.z = Math.sin(t * 1.5 + f.g) * 0.08 })
      S.carro.position.y = Math.max(0, nivel - 0.75) + (nivel > 0.75 ? Math.sin(t * 1.3) * 0.05 : 0); S.carro.rotation.z = nivel > 0.75 ? Math.sin(t * 0.9) * 0.06 : 0; S.carro.rotation.y = nivel > 0.75 ? 0.15 + Math.sin(t * 0.4) * 0.08 : 0
      // el bote: sube con el agua, se mece y avanza si la línea lo pide
      const bx = entre(v.botex, env, 0), enBote = v.bote ?? []
      S.bote.visible = enBote.length > 0 || !!v.empuja
      S.bote.position.set(bx, nivel + 0.05 + Math.sin(t * 1.6) * 0.04, BZ); S.bote.rotation.z = Math.sin(t * 1.2) * 0.03; S.bote.rotation.x = Math.sin(t * 1.4) * 0.03
      S.remos.forEach((r) => (r.visible = !!v.rema)); S.remos.forEach((r, i) => { const rema = v.rema ? t * 3.2 : 0; r.rotation.z = v.rema ? Math.sin(rema) * 0.6 : 0.2; r.rotation.x = (i ? -1 : 1) * (0.5 + (v.rema ? Math.cos(rema) * 0.2 : 0)) })
      // la bufanda flota y se va con la corriente; burbujas donde se hundió Sticky
      S.buf.visible = !!v.bufanda; if (v.bufanda) { const pa = S.bufG.attributes.position.array; for (let i = 0; i < pa.length; i += 3) pa[i + 2] = Math.sin(S.bufB[i] * 5 + t * 2.2) * 0.05 + Math.sin(S.bufB[i + 1] * 9 + t * 1.3) * 0.015; S.bufG.attributes.position.needsUpdate = true; S.buf.position.set(1.0 + Math.sin(t * 0.3) * 0.1, nivel + 0.04, 0.4); S.buf.rotation.z = 0.35 + Math.sin(t * 0.7) * 0.15; S.buf.position.y = nivel + 0.04 + Math.sin(t * 1.8) * 0.03 }
      const hk = v.hunde ? suave(cl((lp(env) - 0.5) / 0.5)) : 0
      S.burbujas.forEach((m, i) => { const f = (t * 0.8 + i / 10) % 1; m.visible = (hk > 0.55 || v.bufanda) && i < (v.bufanda ? 3 : 10); if (v.bufanda) m.scale.setScalar(0.4 + f * 0.4); m.position.set((v.bufanda ? 1.7 : ASIENTO.S + lp(env) * 1.6) + Math.sin(i * 2.1) * 0.3, nivel - 0.2 + f * 0.3, BZ + Math.cos(i * 1.7) * 0.25); if (v.bufanda) m.position.z = 0.4 + Math.cos(i * 1.7) * 0.15; m.scale.setScalar(v.bufanda ? 0.4 + f * 0.4 : 0.6 + f) })
      // relámpagos
      // relámpago: sube en 3 cuadros y se apaga en medio segundo (nunca un salto de un cuadro, que parecería un corte)
      const fs = v.rayo ? ((t * 0.9) % 3.1) / 0.9 : 9, e = fs < 0.1 ? fs / 0.1 : Math.exp(-(fs - 0.1) / 0.22)
      S.rayo.intensity = v.rayo ? 1.3 * e : 0; S.flash.material.opacity = v.rayo ? 0.45 * e : 0
    },
    // acomoda a cada personaje: en el bote, subiendo, en la azotea, corriendo o hundiéndose
    ajusta(S, k, pj, v, t, env) {
      const o = pj.obj.position, q = lp(env), nivel = 0.05 + entre(v.agua, env, 0.6), bx = entre(v.botex, env, 0) + XC - XC
      let bote = [...(v.bote ?? [])]
      if (v.baja === k && q > 0.55) bote = bote.filter((x) => x !== k)
      const i = bote.indexOf(k)
      if (k === 'N' && v.techo) { o.set(TECHO.x - XC + S.g.position.x, TECHO.y + 0.04, TECHO.z); return { sinPiso: true } }
      if (i >= 0) {
        const orden = v.suben ? bote.indexOf(k) : -1, ya = orden <= 0 || q > orden * 0.27
        const sx = S.g.position.x + bx + (bote.length === 1 ? -0.6 : (i - (bote.length - 1) / 2) * 0.85)
        if (ya) { o.set(sx, nivel - 0.25 + Math.sin(t * 1.6) * 0.04, BZ); if (k === 'S' && v.rema) pj.pose({ brazoI: [60 + 30 * Math.sin(t * 3.2), 40], brazoD: [60 + 30 * Math.sin(t * 3.2), 40] }); if (k === 'N' && v.estira) { pj.s.mira = -1; pj.pose({ brazoD: [100, 0], brazoI: [80, 10] }) } }
        else { o.set(sx, 0, BZ + 1.05); pj.pose({ brazoI: [150, 10], brazoD: [150, 10] }) }
        return { sinPiso: true }
      }
      if (k === 'S' && v.empuja) { o.set(S.g.position.x + bx - 2.3, 0, BZ); pj.s.mira = 1; pj.pose({ brazoI: [90, 0], brazoD: [90, 0], torso: 10 }); return null }
      if (k === 'S' && v.baja === 'S') { o.set(S.g.position.x + bx - 0.6, 0, BZ + 1.0); return null }
      if (k === 'S' && v.hunde) { const h = suave(cl((q - 0.5) / 0.5)); o.set(S.g.position.x + ASIENTO.S + q * 1.6, -0.35 - h * 1.9, BZ); S.hx = ASIENTO.S + q * 1.6; pj.pose({ brazoD: [120 + 30 * Math.sin(t * 2), 10] }); return { sinPiso: true } }
      if ((v.corren ?? []).includes(k)) { const d = o.x < S.g.position.x + 0.4 ? -1 : 1; o.x += d * q * 1.6; o.z -= (v.pers?.S ? 1.4 : 0) + q * 0.8; pj.s.mira = d; return null }   // cada quien corre hacia su lado, nadie atraviesa a nadie
      return null
    },
    camara(S, camera, v, tm, p, t, env) {
      const n = 0.05 + entre(v.agua, env, 0.6), x = S.g.position.x, bx = x + entre(v.botex, env, 0), q = p
      const sg = (env.index + Math.round(tm.ini * 3)) % 2 ? 1 : -1
      let de, mira, fov = 50
      if (v.cam === 'aerea') { de = [x - 3 + q * 2, 9 - q * 1.5, 11]; mira = [x + 1, 0.5, -3] }
      else if (v.cam === 'bote') { const cx = bx - (v.empuja ? 1.0 : 0); de = sg > 0 ? [cx - 0.4 + q * 0.4, n + 2.1, BZ + (v.empuja ? 8.4 : 7.4)] : [cx + 3.4 - q * 0.4, n + 1.5, BZ + 6.0]; mira = [cx, n + 0.9, BZ]; fov = 46 }
      else if (v.cam === 'carro') { de = [x + 3.6 + q * 0.6, n + 1.7, 3.6]; mira = [x + 6.5, n + 0.3, -2.4]; fov = 46 }
      else if (v.cam === 'nina') { const sx = bx - 1.75; de = [sx + 0.2, n + 1.05, BZ + 4.4 - q * 0.4]; mira = [sx, n + 0.75, BZ]; fov = 46 }
      else if (v.cam === 'stk') { const sx = x + ASIENTO.S; de = [sx + 0.5, n + 1.0, BZ + 3.2 - q * 0.5]; mira = [sx - 0.3, n + 0.55, BZ - 0.6]; fov = 48 }
      else if (v.cam === 'techo') { de = [TECHO.x - XC + x - 0.7, TECHO.y - 0.4, TECHO.z + 4.6 - q * 0.9]; mira = [TECHO.x - XC + x, TECHO.y + 0.75, TECHO.z]; fov = 48 }
      else if (v.cam === 'techo2') { de = [TECHO.x - XC + x + 0.6, TECHO.y + 1.1, TECHO.z + 2.6 - q * 0.4]; mira = [TECHO.x - XC + x, TECHO.y + 0.85, TECHO.z]; fov = 42 }
      else if (v.cam === 'agua') { const hx = x + ASIENTO.S + lp(env) * 1.6; de = [hx - 0.4, n + 0.45, BZ + 3.2 - q * 0.6]; mira = [hx + 0.3, n + 0.3, BZ]; fov = 46 }
      else if (v.cam === 'bufanda') { const an = 0.5 + tm.ini * 1.9; de = [x + 1.0 + Math.sin(an) * 1.5, n + 1.15 - q * 0.15, 0.4 + Math.abs(Math.cos(an)) * 1.6 + 0.4]; mira = [x + 1.0, n + 0.05, 0.4]; fov = 42 }
      else return null
      de[0] += sg * 0.45; fov += sg * 3   // cada corte, otro ángulo (nunca dos tomas iguales seguidas)
      camera.position.set(...de); camera.lookAt(...mira); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true)
      return mira
    },
  },
  // ---------------------------------------------------------------- la plaza, un mes después (de día), con la estatua
  plaza: {
    x: XP, centro: [XP, -0.6],
    marcas: { N: [XP + 1.35, -0.7], B: [XP - 1.5, -0.3], L: [XP - 2.5, -0.8], R: [XP + 2.6, -0.9], M: [XP - 3.4, -1.2] },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const lo = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8a888'; c.lineWidth = 4; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() } }); lo.wrapS = lo.wrapT = T.RepeatWrapping; lo.repeat.set(20, 12)
      caja(g, 60, 0.1, 40, '#ffffff', 0, -0.1, 0, { map: lo, borde: false })
      const cols = ['#f2c230', '#7ab8d8', '#e88a7a', '#9ad08a', '#f0e0b0', '#c89ad8', '#e8b04a']
      cols.forEach((c1, i) => casa(g, -15 + i * 5, -10, 4.4, 5 + (i % 2) * 1.4, 4, c1, '#8a5a3a', i + 30))
      for (const x of [-6.5, 6.5]) { cil(g, 0.2, 0.28, 2.0, '#6a4a2a', x, 0, -4.5); for (let i = 0; i < 5; i++) esfera(g, 1.1, '#4aa04a', x + Math.cos(i * 1.3) * 0.7, 2.4 + (i % 2) * 0.5, -4.5 + Math.sin(i * 1.3) * 0.5) }
      for (const x of [-4.6, 4.6]) { caja(g, 1.8, 0.1, 0.5, '#8a5a3a', x, 0.45, -2.2); for (const s of [-0.7, 0.7]) caja(g, 0.1, 0.45, 0.45, '#3a3a44', x + s, 0, -2.2) }
      // papel picado de fiesta entre los árboles
      const pp = lienzo(512, 64, (c, w) => { const C = ['#ff5a7a', '#5ac8ff', '#ffd23a', '#8aff6a', '#c86aff']; for (let i = 0; i < 16; i++) { c.fillStyle = C[i % 5]; c.beginPath(); c.moveTo(i * 32 + 2, 0); c.lineTo(i * 32 + 30, 0); c.lineTo(i * 32 + 30, 44); c.lineTo(i * 32 + 16, 60); c.lineTo(i * 32 + 2, 44); c.fill() } })
      S.picado = noSol(new T.Mesh(new T.PlaneGeometry(13, 0.9), new T.MeshBasicMaterial({ map: pp, transparent: true, side: T.DoubleSide }))); S.picado.position.set(0, 4.3, -4.5); g.add(S.picado)
      // pedestal, placa, flores y la estatua tapada
      caja(g, 1.6, 1.1, 1.2, '#b8b2a6', 0, 0, -2.2); caja(g, 1.9, 0.18, 1.5, '#a8a296', 0, 0, -2.2)
      cartel(g, 1.3, 0.42, lienzo(320, 104, (c) => { c.fillStyle = '#c8a24a'; c.fillRect(0, 0, 320, 104); c.strokeStyle = '#7a5a20'; c.lineWidth = 8; c.strokeRect(4, 4, 312, 96); c.fillStyle = '#3a2a10'; c.textAlign = 'center'; c.font = '40px "Anton"'; c.fillText('STICKY', 160, 46); c.font = '24px "Anton"'; c.fillText('NUESTRO HÉROE', 160, 82) }), 0, 0.62, -1.59)
      for (let i = 0; i < 9; i++) { const x = -0.75 + i * 0.19; cil(g, 0.015, 0.015, 0.3, '#3a8a3a', x, 0, -1.5); esfera(g, 0.075, ['#ff5a7a', '#ffd23a', '#ffffff'][i % 3], x, 0.33, -1.5) }
      const alto = 1.85 * 1.4, ancho = 720 / (562 * 1.15) * alto, H = 900 / (562 * 1.15) * alto
      S.est = new T.Mesh(new T.PlaneGeometry(ancho, H), new T.MeshBasicMaterial({ map: estatuaTex(), transparent: true, alphaTest: 0.35, side: T.DoubleSide })); S.est.position.set(0, 1.1 + H / 2 - (30 / (562 * 1.15)) * alto, -2.2); g.add(S.est)
      S.tela = new T.Group(); S.tela.position.set(0, 1.1, -2.2); g.add(S.tela); cil(S.tela, 0.55, 1.0, 2.9, '#c8322c', 0, 0, 0); esfera(S.tela, 0.56, '#c8322c', 0, 2.9, 0); noSol(S.tela)
      S.cielo = cielo(g, '#5a9ae8', '#cfe8ff', { nubes: 0 })
      return S
    },
    luz: () => ['#fff4e0', 1.3, '#fff0d0', 2.1, '#cfe0f0'],
    cada(S, v, t, env, activo) {
      if (!activo) return
      S.est.rotation.y = Math.atan2(env.camera.position.x - S.g.position.x, env.camera.position.z + 2.2) * 0.85
      const e = v.estatua ?? 0, k = e === 'destapa' ? suave(cl((env.raw - (env.dur - 1.6)) / 1.1)) : e === 1 ? 1 : 0
      S.tela.visible = k < 1; S.tela.position.set(k * 1.6, 1.1 - k * 1.1, -2.2 + k * 0.9); S.tela.rotation.z = -k * 1.2; S.tela.scale.set(1, 1 - k * 0.7, 1)
      S.est.visible = k > 0.02 || e !== 0; S.picado.position.y = 4.3 + Math.sin(t * 1.5) * 0.04
    },
    ajusta(S, k, pj, v, t, env) {
      if (k === 'N' && v.estatua === 'destapa') { const q = suave(cl((env.raw - (env.dur - 1.8)) / 1.0)); pj.s.mira = -1; pj.pose({ brazoD: [100 - 40 * q, 0] }) }
      return null
    },
    camara(S, camera, v, tm, p, t, env) {
      const x = S.g.position.x; let de, mira, fov = 50
      if (v.cam === 'estatua') { de = [x + 0.9, 0.9, 1.9 - p * 0.4]; mira = [x, 2.4, -2.2]; fov = 52 }
      else if (v.cam === 'plaza') { de = [x + 1.4, 1.35, 5.6 - p * 0.7]; mira = [x + 0.5, 1.25, -1.6]; fov = 50 }
      else if (v.cam === 'nina_plaza') { de = [x + 2.0, 1.05, 2.5 - p * 0.3]; mira = [x + 1.15, 1.2, -0.9]; fov = 46 }
      else return null
      const sg = (env.index + Math.round(tm.ini * 3)) % 2 ? 1 : -1; de[0] += sg * 0.5; fov += sg * 3
      camera.position.set(...de); camera.lookAt(...mira); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true)
      return mira
    },
  },
}
