// Escenarios propios del remaster de ep025 "¿Qué pasaría si la Luna desapareciera esta noche?" (scenes/luna25.js), para
// narrador({ sets }). Cada uno: x (lejos de las salas de cine/narrador.js), marcas de los personajes, centro de cámara,
// crea(scene, x) y, si hace falta, luz(v) y cada(set, v, t, env, activo) para lo que se mueve (Luna que se va, marea, polillas).
// Banderas por línea: v.luna (1 se ve, 0 no está, 'va' desaparece durante la línea), v.marea (0 a 1), v.polillas, v.poster.
import * as T from 'three'
import { caja, cil, esfera, lienzo, cartel, planta, Mt } from './toon.js'
import { cl, suave } from './nucleo.js'

const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
const sol = (o, n) => { o.userData.solido = n; return o }
const basico = (tex, o = {}) => new T.MeshBasicMaterial({ map: tex, transparent: !!o.alfa, side: o.lado ?? T.FrontSide, fog: o.niebla ?? false, depthWrite: !o.alfa })

// cielo de fondo: cilindro abierto que rodea el set por detrás (la cámara mira a -z)
function ciclo(g, tex, { r = 16, h = 18, y = -2, z = 0 } = {}) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 72, 1, true, Math.PI - 2.1, 4.2), basico(tex, { lado: T.BackSide })); m.position.set(0, y + h / 2, z); g.add(m)
  let col = '#050a24'; try { const d = tex.image.getContext('2d').getImageData(8, 2, 1, 1).data; col = `rgb(${d[0]},${d[1]},${d[2]})` } catch (e) {}
  const tapa = new T.Mesh(new T.CircleGeometry(r * 1.02, 72), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, fog: false })); tapa.rotation.x = Math.PI / 2; tapa.position.y = h / 2 - 0.05; m.add(tapa); return m
}
function cieloNoche(semilla, { arriba = '#050a24', abajo = '#1c2a6a', via = false, horizonte = '#2a3a8a', estrellas = 700 } = {}) {
  return lienzo(2048, 1024, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, arriba); gr.addColorStop(0.72, abajo); gr.addColorStop(1, horizonte); c.fillStyle = gr; c.fillRect(0, 0, w, h)
    const R = rnd(semilla)
    if (via) { c.save(); c.translate(w * 0.5, h * 0.4); c.rotate(-0.35); for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * w * 1.2, y = (R() - 0.5) * h * 0.16 * (1 + R()); const gg = c.createRadialGradient(x, y, 0, x, y, 30 + R() * 50); gg.addColorStop(0, `rgba(${200 + R() * 55},${190 + R() * 50},255,0.10)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - 80, y - 80, 160, 160) } for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; c.fillRect((R() - 0.5) * w * 1.2, (R() - 0.5) * h * 0.2, 1.5, 1.5) } c.restore() }
    for (let i = 0; i < estrellas; i++) { const x = R() * w, y = R() * h * 0.8, s = R() < 0.06 ? 2.6 + R() * 2 : 0.8 + R() * 1.4; c.fillStyle = ['#ffffff', '#cfe0ff', '#fff0c8'][i % 3]; c.globalAlpha = 0.5 + R() * 0.5; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); if (s > 2.6) { c.globalAlpha = 0.35; c.fillRect(x - s * 3, y - 0.6, s * 6, 1.2); c.fillRect(x - 0.6, y - s * 3, 1.2, s * 6) } }
    c.globalAlpha = 1
  })
}
// textura de la Luna (mares, cráteres y borde con brillo)
export function lunaTex() {
  return lienzo(512, 512, (c) => {
    const R = rnd(77), g = c.createRadialGradient(220, 210, 20, 256, 256, 250); g.addColorStop(0, '#fffbea'); g.addColorStop(0.75, '#e6e0cc'); g.addColorStop(1, '#bdb6a0')
    c.fillStyle = g; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.save(); c.clip()
    for (const [x, y, r] of [[200, 190, 80], [300, 230, 60], [260, 330, 70], [170, 300, 40], [340, 150, 35]]) { c.fillStyle = 'rgba(150,145,130,0.45)'; c.beginPath(); c.ellipse(x, y, r, r * 0.8, R() * 3, 0, 7); c.fill() }
    for (let i = 0; i < 40; i++) { const x = 30 + R() * 450, y = 30 + R() * 450, r = 5 + R() * 22; c.strokeStyle = 'rgba(120,115,100,0.5)'; c.lineWidth = 2 + r * 0.12; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,245,0.25)'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, 7); c.fill() }
    c.restore()
  })
}
function halo(color, a = 0.55) { return lienzo(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, color.replace('A', a)); g.addColorStop(0.4, color.replace('A', a * 0.35)); g.addColorStop(1, color.replace('A', 0)); c.fillStyle = g; c.fillRect(0, 0, 256, 256) }) }
// Luna 3D lejana: disco que siempre mira a la cámara + halo
function lunaLejana(g, x, y, z, r) {
  const L = new T.Group(); L.position.set(x, y, z); g.add(L)
  const disco = new T.Mesh(new T.CircleGeometry(r, 64), basico(lunaTex(), { alfa: true })); L.add(disco)
  const h = new T.Mesh(new T.PlaneGeometry(r * 6, r * 6), basico(halo('rgba(220,230,255,A)'), { alfa: true })); h.position.z = -0.1; L.add(h)
  const anillo = new T.Mesh(new T.RingGeometry(r * 1.0, r * 1.25, 64), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, depthWrite: false })); L.add(anillo)
  return { L, disco, h, anillo, r }
}
function ponLuna(m, v, env) {
  const modo = v.luna ?? 0
  if (modo === 1) { m.L.visible = true; m.L.scale.setScalar(1); m.disco.material.opacity = 1; m.h.material.opacity = 1; m.anillo.material.opacity = 0; return }
  if (modo !== 'va') { m.L.visible = false; return }
  const k = suave(cl((env.raw - 1.4) / 0.35)); m.L.visible = true
  m.disco.material.opacity = 1 - k; m.h.material.opacity = 1 - k; m.disco.scale.setScalar(1 - 0.25 * k)
  const a = cl((env.raw - 1.4) / 1.2); m.anillo.scale.setScalar(1 + a * 2.5); m.anillo.material.opacity = a > 0 && a < 1 ? 0.8 * (1 - a) : 0
}
function edificios(g, semilla, { z0 = -14, z1 = -55, n = 46, ancho = 70, alto = [6, 30], tono = '#1a2040' } = {}) {
  const R = rnd(semilla), vent = [0, 1, 2].map((s) => lienzo(128, 256, (c) => { const Q = rnd(semilla + s * 13); c.fillStyle = tono; c.fillRect(0, 0, 128, 256); for (let y = 8; y < 250; y += 18) for (let x = 8; x < 124; x += 20) { const on = Q() < 0.42; c.fillStyle = on ? ['#ffd88a', '#ffe9b0', '#a8d8ff'][Math.floor(Q() * 3)] : '#121630'; c.fillRect(x, y, 11, 11) } }))
  const ms = vent.map((tx) => { tx.wrapS = tx.wrapT = T.RepeatWrapping; return tx })
  for (let i = 0; i < n; i++) {
    const w = 3 + R() * 6, q = R(), h = alto[0] + R() * (alto[1] - alto[0]) * (0.25 + 0.75 * q), d = 3 + R() * 4, x = (R() - 0.5) * ancho, z = z0 + (z1 - z0) * q
    const tx = ms[i % 3].clone(); tx.repeat.set(w / 3, h / 6); tx.needsUpdate = true
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ map: tx, fog: true })); m.position.set(x, h / 2 - 3, z); g.add(m)
    if (R() < 0.25) { const an = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.5), new T.MeshBasicMaterial({ color: '#30344a' })); an.position.set(x, h - 3 + 1.25, z); g.add(an); const fo = new T.Mesh(new T.SphereGeometry(0.15), new T.MeshBasicMaterial({ color: '#ff3a3a' })); fo.position.set(x, h - 3 + 2.6, z); fo.userData.foco = i; g.add(fo) }
  }
}
function telescopio(g, x, z, color = '#e8e8f0') {
  const q = sol(new T.Group(), 'telescopio'); q.position.set(x, 0, z); g.add(q)
  for (let i = 0; i < 3; i++) { const a = i * 2.1, p = cil(q, 0.025, 0.025, 1.25, '#3a3a44', Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22); p.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2) }
  const tubo = new T.Group(); tubo.position.y = 1.25; q.add(tubo); tubo.rotation.z = 0.7; tubo.rotation.y = -0.6
  cil(tubo, 0.1, 0.12, 1.1, color, 0, -0.45, 0); cil(tubo, 0.135, 0.135, 0.14, '#2a2a6a', 0, 0.55, 0); cil(tubo, 0.03, 0.03, 0.18, '#2a2a30', 0.13, -0.3, 0)
  return q
}
const tablas = (c, w, h, a, b) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += h / 8) { c.fillStyle = b; c.fillRect(0, y, w, 3); for (let x = (y / 7) % 90; x < w; x += 140) c.fillRect(x, y, 3, h / 8) } }

// paletas de la cocina: la de la abuela en la Luna (terracota y azul) y la original, que usa ep022 (scenes/nariz22.js)
export const COCINA_LUNA = { t1: '#b0503a', t2: '#f6ead8', p1: '#c4ecc0', p2: '#acdca6', la: '#9cd096', m1: '#c8783a', m2: '#d8884a', te: '#eef2fa' }
export const COCINA_NARIZ = { t1: '#3a8a8a', t2: '#f4f0e4', p1: '#ffd98a', p2: '#ffcf70', la: '#f4c868', m1: '#3a8a7a', m2: '#4a9a8a', te: '#f4e8c8' }
export const SETS_LUNA = {
  // ---------------------------------------------------------------- balcón de Sticky, de noche, sobre la ciudad
  balcon: {
    x: 4800, marcas: { S: [4800 - 0.3, -1.0], A: [4800 + 1.0, -1.1] }, centro: [4800, -1.2],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const piso = lienzo(256, 256, (c) => { c.fillStyle = '#b86a4a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#8a4a34'; c.lineWidth = 5; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke() } }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3)
      caja(g, 11, 0.25, 11, '#ffffff', 0, -0.25, 3.3, { map: piso, borde: false }); caja(g, 160, 0.2, 120, '#0a0e22', 0, -3.4, -40, { borde: false }); caja(g, 11.2, 0.22, 0.3, '#d8d0c4', 0, -0.25, -2.25)
      const ba = sol(new T.Group(), 'baranda'); g.add(ba); caja(ba, 11, 0.09, 0.12, '#2a2a34', 0, 1.05, -2.2); caja(ba, 11, 0.06, 0.08, '#2a2a34', 0, 0.35, -2.2); for (let i = -27; i <= 27; i++) caja(ba, 0.035, 1.05, 0.035, '#2a2a34', i * 0.2, 0, -2.2, { borde: false })
      // pared del edificio a la izquierda con puerta de vidrio y la lámpara de las polillas
      const pa = lienzo(256, 256, (c) => { c.fillStyle = '#d8c4a8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c8b090'; for (let y = 0; y < 256; y += 32) c.fillRect(0, y, 256, 4) })
      caja(g, 0.3, 4.2, 5.4, '#ffffff', -5.3, -0.1, 0.4, { map: pa, borde: false }); const pu = caja(g, 0.06, 2.4, 1.3, '#a8d8ff', -5.12, 0, -0.4, { alfa: 0.55 }); pu.material.emissive?.set('#ffcf80')
      caja(g, 0.1, 2.5, 0.08, '#4a3a2a', -5.1, 0, -1.08); caja(g, 0.1, 2.5, 0.08, '#4a3a2a', -5.1, 0, 0.28); caja(g, 0.1, 0.08, 1.4, '#4a3a2a', -5.1, 2.42, -0.4)
      const fa = sol(new T.Group(), 'farol'); g.add(fa); cil(fa, 0.16, 0.2, 0.08, '#2a2a30', -1.9, 0, -1.75); cil(fa, 0.035, 0.035, 2.25, '#2a2a30', -1.9, 0.08, -1.75); cil(fa, 0.2, 0.12, 0.16, '#2a2a30', -1.9, 2.45, -1.75); S.lampara = esfera(g, 0.13, '#ffe9a8', -1.9, 2.36, -1.75, { brilla: '#ffcc66' })
      S.luzLamp = new T.PointLight('#ffcc77', 6, 7, 1.6); S.luzLamp.position.set(-1.9, 2.2, -1.5); g.add(S.luzLamp)
      S.halo = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), basico(halo('rgba(255,210,120,A)', 0.7), { alfa: true })); S.halo.position.set(-1.9, 2.36, -1.7); g.add(S.halo)
      const polilla = lienzo(64, 48, (c) => { c.fillStyle = '#c8b898'; c.strokeStyle = '#4a3a2a'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(32 + s * 14, 22, 15, 10, s * 0.4, 0, 7); c.fill(); c.stroke() } c.fillStyle = '#5a4a3a'; c.fillRect(29, 10, 6, 28) })
      S.polillas = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.PlaneGeometry(0.14, 0.1), basico(polilla, { alfa: true, lado: T.DoubleSide })); g.add(m); return m })
      planta(g, -4.2, -1.5, 1.1); planta(g, 4.6, -1.6, 0.9); const si = sol(new T.Group(), 'silla'); g.add(si); caja(si, 0.6, 0.45, 0.6, '#5a8ad0', 3.2, 0, -0.9); caja(si, 0.6, 0.6, 0.1, '#4a7ac0', 3.2, 0.45, -1.15)
      S.lucho = telescopio(g, 1.0, -1.45)
      edificios(g, 31, { z0: -30, z1: -110, n: 60, ancho: 150, alto: [5, 26] }); S.cielo = ciclo(g, cieloNoche(5, { horizonte: '#3a3a8a' }), { r: 70, h: 80, y: -8, z: -10 })
      S.luna = lunaLejana(g, 9, 15, -60, 3.4)
      return S
    },
    luz: (v) => v.luna === 0 ? ['#4a5498', 0.95, '#ffc890', 0.55, '#0c1236'] : ['#6070c0', 1.05, '#c8d8ff', 1.0, '#101a44'],
    cada(S, v, t, env, activo) {
      if (!activo) return; ponLuna(S.luna, v, env); S.luna.L.lookAt(env.camera.position)
      const on = v.polillas !== 0; S.lampara.visible = on; S.luzLamp.visible = on; S.halo.visible = on
      S.halo.lookAt(env.camera.position); S.polillas.forEach((m, i) => { m.visible = on && (v.polillas ?? 0) > 0 && i < (v.polillas === 2 ? 14 : 7); const a = t * (2.2 + i * 0.17) + i, r = 0.25 + (i % 4) * 0.08; m.position.set(-1.9 + Math.cos(a) * r, 2.3 + Math.sin(a * 1.3) * r * 0.6, -1.75 + Math.sin(a) * r * 0.7); m.lookAt(env.camera.position); m.scale.y = 0.6 + 0.4 * Math.abs(Math.sin(t * 30 + i)) })
    },
  },
  // ---------------------------------------------------------------- muelle y playa al amanecer (marea animada)
  muelle: {
    x: 5200, marcas: { S: [5200 - 0.9, -0.3], B: [5200 + 0.7, -0.5], F: [5200 - 2.4, -0.1] }, centro: [5200, -1.0],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const arena = lienzo(256, 256, (c) => { c.fillStyle = '#f0d49a'; c.fillRect(0, 0, 256, 256); const R = rnd(9); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? '#e2c084' : '#fae4b0'; c.fillRect(R() * 256, R() * 256, 2, 2) } }); arena.wrapS = arena.wrapT = T.RepeatWrapping; arena.repeat.set(8, 4)
      caja(g, 40, 0.3, 10, '#ffffff', 0, -0.3, 3.4, { map: arena, borde: false })
      const rampa = new T.Mesh(new T.BoxGeometry(40, 0.3, 14), Mt('#ffffff', { map: arena })); rampa.position.set(0, -0.15 - Math.sin(0.11) * 7, -1.6 - 7 * Math.cos(0.11)); rampa.rotation.x = -0.11; rampa.receiveShadow = true; g.add(rampa)
      // agua con olas (malla que se mueve)
      const geo = new T.PlaneGeometry(90, 70, 90, 50); geo.rotateX(-Math.PI / 2); S.agua = new T.Mesh(geo, new T.MeshToonMaterial({ color: '#2f9ad0', transparent: true, opacity: 0.88 })); S.agua.position.set(0, -0.3, -37); g.add(S.agua); S.base = geo.attributes.position.array.slice()
      S.espuma = new T.Mesh(new T.PlaneGeometry(40, 0.35), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); S.espuma.rotation.x = -Math.PI / 2; g.add(S.espuma)
      // muelle de madera, bote y rocas con charcos
      const ma = lienzo(256, 128, (c) => tablas(c, 256, 128, '#9a6a3a', '#6a4424')); ma.wrapS = ma.wrapT = T.RepeatWrapping; ma.repeat.set(1, 6)
      const mu = sol(new T.Group(), 'muelle'); g.add(mu); caja(mu, 2.0, 0.18, 16, '#ffffff', 4.6, 0.55, -10, { map: ma }); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) cil(mu, 0.12, 0.12, 3.2, '#5a3a20', 4.6 + s * 0.9, -2.6, -2.8 - i * 2)
      S.bote = new T.Group(); g.add(S.bote); S.bote.position.set(7.4, -0.2, -6.5); caja(S.bote, 1.4, 0.55, 3.2, '#e8f0f4', 0, 0, 0); caja(S.bote, 1.42, 0.14, 3.22, '#d8322c', 0, 0.42, 0); caja(S.bote, 0.8, 0.7, 0.9, '#3a7ac8', 0, 0.55, 0.5); cil(S.bote, 0.04, 0.04, 2.0, '#4a3a2a', 0, 0.55, -0.6)
      cartel(S.bote, 1.0, 0.25, lienzo(256, 64, (c) => { c.fillStyle = '#e8f0f4'; c.fillRect(0, 0, 256, 64); c.font = '44px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1e3a6a'; c.fillText('LA ABUELA', 128, 34) }), 0.72, 0.25, 0.4, { ry: Math.PI / 2 })
      const ro = sol(new T.Group(), 'rocas'); g.add(ro); for (const [x, z, s] of [[-5.5, -2.8, 1.0], [-6.6, -3.6, 1.4], [-4.6, -3.9, 0.8], [-7.8, -2.4, 0.9], [-3.6, -2.4, 0.5]]) { const r = esfera(ro, s, '#7a7a86', x, -0.25, z); r.scale.set(1.3, 0.6, 1); esfera(ro, s * 0.3, '#e86a3a', x + s * 0.4, 0.1, z + s * 0.6).scale.set(1, 0.4, 1) }
      for (const [x, z] of [[-3.0, -1.4], [2.4, -1.9]]) { const ch = new T.Mesh(new T.CircleGeometry(0.45, 24), new T.MeshToonMaterial({ color: '#4ab0d8' })); ch.rotation.x = -Math.PI / 2; ch.position.set(x, 0.005 - 0.02, z); g.add(ch) }
      const ga = lienzo(64, 32, (c) => { c.strokeStyle = '#2a2a30'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, 20); c.quadraticCurveTo(18, 4, 32, 18); c.quadraticCurveTo(46, 4, 60, 20); c.stroke() })
      S.gaviotas = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.PlaneGeometry(0.6, 0.3), basico(ga, { alfa: true, lado: T.DoubleSide })); g.add(m); return m })
      const cielo = lienzo(2048, 1024, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a8ad8'); gr.addColorStop(0.5, '#f4b0a0'); gr.addColorStop(0.7, '#ffd890'); gr.addColorStop(1, '#fff0c8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const s = c.createRadialGradient(w * 0.6, h * 0.72, 0, w * 0.6, h * 0.72, 220); s.addColorStop(0, '#fffef0'); s.addColorStop(0.15, '#ffe9a0'); s.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h); const R = rnd(4); for (let i = 0; i < 14; i++) { const x = R() * w, y = h * (0.25 + R() * 0.35); c.fillStyle = 'rgba(255,235,240,0.8)'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * 40, y - Math.sin(j) * 10, 70, 18, 0, 0, 7); c.fill() } } })
      S.cielo = ciclo(g, cielo, { r: 80, h: 80, y: -12, z: -10 })
      return S
    },
    luz: () => ['#ffe0d0', 1.25, '#fff0c8', 2.2, '#f8d8b8'],
    cada(S, v, t, env, activo) {
      if (!activo) return
      const m = v.marea ?? 1, nivel = -0.62 + 0.42 * m * (0.5 + 0.5 * Math.sin(t * 0.35)), p = S.agua.geometry.attributes.position, a = p.array
      for (let i = 0; i < a.length; i += 3) { const x = S.base[i], z = S.base[i + 2]; a[i + 1] = Math.sin(x * 0.35 + t * 1.6) * 0.06 + Math.sin(z * 0.5 + t * 1.1 + x * 0.1) * 0.08 }
      p.needsUpdate = true; S.agua.geometry.computeVertexNormals(); S.agua.position.y = nivel
      const zc = -1.6 + nivel / Math.tan(0.11); S.espuma.position.set(0, nivel + 0.04, zc + Math.sin(t * 1.4) * 0.15); S.espuma.material.opacity = 0.55 + 0.25 * Math.sin(t * 2)
      S.bote.position.y = nivel + 0.1 + Math.sin(t * 1.3) * 0.05; S.bote.rotation.z = Math.sin(t * 1.1) * 0.05
      S.gaviotas.forEach((g, i) => { g.position.set(((t * (1.2 + i * 0.2) + i * 9) % 40) - 20, 6 + (i % 3) * 1.4 + Math.sin(t + i) * 0.3, -14 - i * 3); g.scale.y = 0.6 + 0.4 * Math.sin(t * 8 + i); g.lookAt(env.camera.position) })
    },
  },
  // ---------------------------------------------------------------- observatorio: sala de control con pantallas
  observatorio: {
    x: 5600, marcas: { R: [5600 + 0.6, -0.9], S: [5600 - 1.0, -0.7], E: [5600 - 2.6, -1.4] }, centro: [5600, -1.2],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const piso = lienzo(256, 256, (c) => { c.fillStyle = '#2a3244'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#3a4458'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke() } }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(6, 5)
      caja(g, 18, 0.1, 14, '#ffffff', 0, -0.1, 0, { map: piso, borde: false })
      const pa = lienzo(512, 256, (c) => { c.fillStyle = '#1e2a4a'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#26345a'; for (let i = 0; i < 512; i += 96) c.fillRect(i, 0, 8, 256); c.fillStyle = '#3a5aa0'; c.fillRect(0, 200, 512, 6) }); pa.wrapS = T.RepeatWrapping; pa.repeat.set(3, 1)
      caja(g, 18, 6, 0.3, '#ffffff', 0, 0, -5.15, { map: pa, borde: false }); caja(g, 0.3, 6, 14, '#1a2440', -8.9, 0, 0, { borde: false }); caja(g, 0.3, 6, 14, '#1a2440', 8.9, 0, 0, { borde: false })
      // ventanal con la cúpula y el gran telescopio bajo las estrellas
      const ve = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#050a20'; c.fillRect(0, 0, w, h); const R = rnd(3); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + R() * 0.6})`; c.fillRect(R() * w, R() * h * 0.7, 1.6, 1.6) } c.fillStyle = '#c8ccd8'; c.beginPath(); c.arc(w * 0.7, h, h * 0.62, Math.PI, 0); c.fill(); c.fillStyle = '#08102a'; c.fillRect(w * 0.67, h * 0.38, w * 0.06, h * 0.62); c.fillStyle = '#e8ecf4'; c.save(); c.translate(w * 0.7, h * 0.8); c.rotate(-0.5); c.fillRect(-14, -120, 28, 130); c.restore(); c.fillStyle = '#1a2a40'; c.fillRect(0, h * 0.86, w, h * 0.14) })
      cartel(g, 6.4, 3.2, ve, -3.4, 3.0, -4.98, { basica: true }); caja(g, 6.6, 0.15, 0.2, '#8a9ab8', -3.4, 1.3, -4.9); caja(g, 6.6, 0.15, 0.2, '#8a9ab8', -3.4, 4.55, -4.9)
      // pantalla grande que se actualiza (diagrama Tierra–Luna con la Luna perdida)
      S.pan = lienzo(512, 288, () => {}); S.panM = cartel(g, 4.2, 2.36, S.pan, 3.6, 3.1, -4.95, { basica: true }); caja(g, 4.4, 2.56, 0.12, '#0a0e18', 3.6, 1.82, -5.02)
      const esc = sol(new T.Group(), 'escritorios'); g.add(esc)
      for (const [x, z, r] of [[-2.2, -3.4, 0], [2.6, -3.3, 0], [6.2, -2.2, -0.5]]) { const q = new T.Group(); q.position.set(x, 0, z); q.rotation.y = r; esc.add(q); caja(q, 2.6, 0.08, 0.9, '#c8d0dc', 0, 0.8, 0); caja(q, 2.4, 0.8, 0.7, '#5a6478', 0, 0, -0.05)
        for (let k = 0; k < 3; k++) { const mo = lienzo(160, 100, (c) => { c.fillStyle = '#0a1a2a'; c.fillRect(0, 0, 160, 100); c.strokeStyle = ['#5aff8a', '#5ac8ff', '#ffd23a'][k]; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 160; i += 4) c.lineTo(i, 50 + Math.sin(i * 0.08 + k + x) * 28 * Math.cos(i * 0.02)); c.stroke() }); caja(q, 0.7, 0.45, 0.05, '#1a1a22', (k - 1) * 0.78, 1.05, -0.2); cartel(q, 0.62, 0.38, mo, (k - 1) * 0.78, 1.28, -0.17, { basica: true }) }
        for (let k = 0; k < 3; k++) cil(q, 0.05, 0.045, 0.12, '#ffffff', 0.9 + k * 0.12, 0.88, 0.25) }
      cil(g, 0.4, 0.5, 0.5, '#3a4458', 7.2, 0, 2.0); esfera(g, 0.55, '#5a8ad8', 7.2, 1.0, 2.0)
      caja(g, 18, 0.2, 14, '#141c34', 0, 6, 0, { borde: false }); return S
    },
    luz: () => ['#8aa0e0', 1.15, '#c8d8ff', 1.4, '#1a2240'],
    cada(S, v, t, env, activo) {
      if (!activo || Math.floor(t * 10) === S.tq) return; S.tq = Math.floor(t * 10)
      const c = S.pan.userData.c, w = 512, h = 288; c.fillStyle = '#071226'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,200,255,0.18)'; c.lineWidth = 1; for (let i = 0; i < w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke() } for (let i = 0; i < h; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() }
      c.fillStyle = '#2a7ad8'; c.beginPath(); c.arc(150, 150, 46, 0, 7); c.fill(); c.fillStyle = '#5ac84a'; c.beginPath(); c.ellipse(140, 140, 20, 14, 0.4, 0, 7); c.fill()
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.setLineDash([6, 8]); c.beginPath(); c.arc(150, 150, 120, 0, 7); c.stroke(); c.setLineDash([])
      const a = t * 0.6, lx = 150 + Math.cos(a) * 120, ly = 150 + Math.sin(a) * 120
      if (v.luna === 1) { c.fillStyle = '#e8e4d4'; c.beginPath(); c.arc(lx, ly, 14, 0, 7); c.fill() } else { c.strokeStyle = Math.sin(t * 6) > 0 ? '#ff3a3a' : '#7a1a1a'; c.lineWidth = 3; c.beginPath(); c.arc(lx, ly, 16, 0, 7); c.stroke(); c.font = '30px "Anton"'; c.fillStyle = '#ff5a5a'; c.textAlign = 'left'; c.fillText('?', lx - 6, ly + 10) }
      c.font = '26px "Anton"'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText(v.luna === 1 ? 'LUNA: EN ÓRBITA' : 'LUNA: SIN SEÑAL', 300, 70); c.fillStyle = '#5ac8ff'; c.font = '20px "Anton"'; c.fillText('384.400 KM', 300, 110); c.fillText('MAREA: ' + (v.luna === 1 ? '100%' : '33%'), 300, 145); c.fillStyle = '#ffd23a'; c.fillText(`SEÑAL ${String(Math.floor(t * 7) % 1000).padStart(3, '0')}`, 300, 180)
      S.pan.needsUpdate = true
    },
  },
  // ---------------------------------------------------------------- cerro lejos de la ciudad: cielo lleno de estrellas
  cerro: {
    x: 6000, marcas: { S: [6000 - 0.4, -0.6], R: [6000 + 1.6, -0.9] }, centro: [6000, -1.0],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const pasto = lienzo(256, 256, (c) => { c.fillStyle = '#1e3a2e'; c.fillRect(0, 0, 256, 256); const R = rnd(8); for (let i = 0; i < 700; i++) { c.strokeStyle = R() < 0.5 ? '#2a4a3a' : '#16302a'; c.lineWidth = 2; const x = R() * 256, y = R() * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y - 8); c.stroke() } }); pasto.wrapS = pasto.wrapT = T.RepeatWrapping; pasto.repeat.set(8, 6)
      caja(g, 40, 0.3, 24, '#ffffff', 0, -0.3, -4, { map: pasto, borde: false })
      for (let i = 0; i < 9; i++) { const x = -14 + i * 3.6 + (i % 2) * 0.8, z = -9 - (i % 3) * 2.5, h = 3 + (i % 4) * 0.8; cil(g, 0.12, 0.15, 0.8, '#2a1e18', x, 0, z); for (let k = 0; k < 3; k++) { const co = new T.Mesh(new T.ConeGeometry(1.1 - k * 0.28, h * 0.45, 10), Mt('#14302a')); co.position.set(x, 0.8 + k * h * 0.22 + h * 0.2, z); g.add(co) } }
      const ro = sol(new T.Group(), 'rocas'); g.add(ro); for (const [x, z, s] of [[-3.6, -2.4, 0.7], [-4.4, -2.0, 0.45], [4.2, -2.6, 0.6]]) esfera(ro, s, '#5a5a6a', x, 0, z).scale.set(1.4, 0.7, 1)
      const ca = sol(new T.Group(), 'carpa'); g.add(ca); const tc = new T.Mesh(new T.ConeGeometry(1.4, 1.6, 4), Mt('#e8703a')); tc.position.set(-5.8, 0.8, -3.6); tc.rotation.y = Math.PI / 4; ca.add(tc)
      S.lucho = telescopio(g, 0.7, -1.3, '#f4f4fa')
      S.cielo = ciclo(g, cieloNoche(21, { arriba: '#02040e', abajo: '#0a1238', via: true, horizonte: '#1a2450', estrellas: 2200 }), { r: 60, h: 70, y: -6, z: -8 })
      const an = lienzo(256, 128, (c) => { const gr = c.createRadialGradient(128, 64, 0, 128, 64, 120); gr.addColorStop(0, 'rgba(255,250,235,0.95)'); gr.addColorStop(0.15, 'rgba(220,210,255,0.45)'); gr.addColorStop(1, 'rgba(120,120,220,0)'); c.fillStyle = gr; c.save(); c.translate(128, 64); c.scale(1, 0.35); c.translate(-128, -64); c.fillRect(0, 0, 256, 128); c.restore() })
      S.andro = new T.Mesh(new T.PlaneGeometry(5, 2.5), basico(an, { alfa: true })); S.andro.position.set(-8, 16, -50); S.andro.rotation.z = 0.5; g.add(S.andro)
      return S
    },
    luz: () => ['#4a5aa8', 1.0, '#9ab0ff', 0.75, '#060a1e'],
    cada(S, v, t, env, activo) { if (activo) S.andro.lookAt(env.camera.position) },
  },
  // ---------------------------------------------------------------- noticiero de la noche
  noticiero: {
    x: 6400, marcas: { Q: [6400 + 0.0, -1.7] }, centro: [6400, -1.6],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      caja(g, 18, 0.1, 14, '#20202c', 0, -0.1, 0, { borde: false }); const ci = new T.Mesh(new T.CircleGeometry(3.2, 48), Mt('#2a3a6a')); ci.rotation.x = -Math.PI / 2; ci.position.set(0, 0.01, -1.6); g.add(ci)
      const fondoTx = lienzo(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0a1a4a'); gr.addColorStop(1, '#3a0a3a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,180,255,0.25)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(w * 0.5, h * 1.4, 200 + i * 40, Math.PI, 0); c.stroke() } c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < w; i += 64) c.fillRect(i, 0, 2, h) })
      caja(g, 18, 6, 0.3, '#ffffff', 0, 0, -5.15, { map: fondoTx, borde: false }); caja(g, 0.3, 6, 14, '#14142a', -8.9, 0, 0, { borde: false }); caja(g, 0.3, 6, 14, '#14142a', 8.9, 0, 0, { borde: false })
      S.pan = lienzo(512, 288, (c, w, h) => { c.fillStyle = '#04081a'; c.fillRect(0, 0, w, h); const R = rnd(6); for (let i = 0; i < 160; i++) { c.fillStyle = '#ffffff'; c.fillRect(R() * w, R() * h, 1.6, 1.6) } c.strokeStyle = '#ff3a3a'; c.lineWidth = 6; c.setLineDash([12, 10]); c.beginPath(); c.arc(w * 0.5, h * 0.45, 70, 0, 7); c.stroke(); c.setLineDash([]); c.font = '70px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff5a5a'; c.fillText('?', w * 0.5, h * 0.46); c.fillStyle = '#d8322c'; c.fillRect(0, h * 0.8, w, h * 0.2); c.font = '34px "Anton"'; c.fillStyle = '#ffffff'; c.fillText('ÚLTIMA HORA: LA LUNA NO ESTÁ', w / 2, h * 0.9) })
      cartel(g, 5.4, 3.04, S.pan, 0, 2.7, -4.95, { basica: true }); caja(g, 5.6, 3.24, 0.1, '#06060c', 0, 1.08, -5.02)
      const me = new T.Group(); g.add(me); caja(me, 3.4, 0.7, 0.9, '#e8ecf4', 0, 0, -0.7); caja(me, 3.5, 0.08, 1.0, '#2a3a6a', 0, 0.7, -0.7); cartel(me, 2.4, 0.4, lienzo(512, 108, (c) => { c.fillStyle = '#d8322c'; c.fillRect(0, 0, 512, 108); c.font = '72px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('NOTICIAS 24', 256, 58) }), 0, 0.36, -0.24)
      for (const s of [-1, 1]) { cil(g, 0.04, 0.04, 3.4, '#3a3a44', s * 6.5, 0, -3.5); const fo = caja(g, 0.6, 0.45, 0.4, '#2a2a32', s * 6.5, 3.4, -3.5); fo.rotation.y = -s * 0.6; esfera(g, 0.16, '#fff6d8', s * 6.3, 3.62, -3.2, { brilla: '#fff0c0' }) }
      caja(g, 18, 0.2, 14, '#0c0c1a', 0, 6, 0, { borde: false }); return S
    },
    luz: () => ['#b8c0ff', 1.2, '#fff4e0', 2.0, '#18183a'],
  },
  // ---------------------------------------------------------------- cocina de la abuela con el calendario de lunas
  cocina: {
    x: 6800, marcas: { A: [6800 + 1.2, -0.9], S: [6800 - 0.7, -0.6] }, centro: [6800, -1.0],
    crea(scene, x0, P = COCINA_LUNA) {   // P: paleta (ep022 usa la suya para no parecerse)
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const ba = lienzo(256, 256, (c) => { c.fillStyle = P.t2; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { c.fillStyle = (x + y) % 64 ? P.t1 : P.t2; c.fillRect(x + 2, y + 2, 28, 28) } }); ba.wrapS = ba.wrapT = T.RepeatWrapping; ba.repeat.set(7, 5)
      caja(g, 18, 0.1, 14, '#ffffff', 0, -0.1, 0, { map: ba, borde: false })
      const pa = lienzo(512, 256, (c) => { c.fillStyle = P.p1; c.fillRect(0, 0, 512, 256); c.fillStyle = P.p2; for (let i = 0; i < 512; i += 40) c.fillRect(i, 0, 18, 256); c.fillStyle = '#e8f0f0'; c.fillRect(0, 150, 512, 106); c.fillStyle = '#c8dcdc'; for (let x = 0; x < 512; x += 32) for (let y = 150; y < 256; y += 32) c.fillRect(x, y, 2, 106) })
      caja(g, 18, 5, 0.3, '#ffffff', 0, 0, -5.15, { map: pa, borde: false }); caja(g, 0.3, 5, 14, P.la, -8.9, 0, 0, { borde: false }); caja(g, 0.3, 5, 14, P.la, 8.9, 0, 0, { borde: false })
      const mu = sol(new T.Group(), 'mueble de cocina'); g.add(mu); caja(mu, 7, 0.9, 0.8, P.m1, -2.0, 0, -4.55); caja(mu, 7.1, 0.08, 0.86, '#e8e2d4', -2.0, 0.9, -4.55); for (let i = 0; i < 6; i++) caja(mu, 0.9, 0.6, 0.03, P.m2, -4.9 + i * 1.15, 0.15, -4.13)
      caja(mu, 1.1, 1.0, 0.8, '#e8e8ec', 3.2, 0, -4.55); for (const [a, b] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) cil(mu, 0.13, 0.13, 0.02, '#2a2a30', 3.2 + a, 1.0, -4.55 + b)
      const ol = cil(g, 0.22, 0.2, 0.3, '#c8502a', 3.0, 1.03, -4.7); cil(g, 0.23, 0.23, 0.04, '#a8401a', 3.0, 1.33, -4.7)
      const ne = sol(new T.Group(), 'nevera'); g.add(ne); caja(ne, 1.2, 2.4, 0.9, '#f4f4f8', 5.2, 0, -4.4); caja(ne, 0.06, 0.6, 0.06, '#9a9aa4', 4.7, 1.2, -3.93)
      // ventana con macetas de cilantro y el calendario de lunas
      const ve = lienzo(256, 192, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ac8ff'); gr.addColorStop(1, '#d8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#6ab04a'; c.beginPath(); c.ellipse(60, h, 120, 50, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(210, h, 110, 40, 0, 0, 7); c.fill(); c.strokeStyle = '#f4f4f4'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke() })
      cartel(g, 2.0, 1.5, ve, -2.2, 2.6, -4.97, { basica: true }); for (let i = 0; i < 3; i++) { const x = -2.9 + i * 0.7; cil(g, 0.16, 0.12, 0.25, '#d0704a', x, 0.98, -4.7); for (let k = 0; k < 7; k++) { const h = esfera(g, 0.06, '#3ab04a', x + Math.cos(k) * 0.09, 1.28 + (k % 3) * 0.05, -4.7 + Math.sin(k) * 0.07); h.scale.set(1, 0.5, 1) } }
      const cal = lienzo(320, 400, (c) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 320, 400); c.fillStyle = '#c8322c'; c.fillRect(0, 0, 320, 62); c.font = '40px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('LUNAS', 160, 33); for (let i = 0; i < 30; i++) { const x = 30 + (i % 6) * 52, y = 100 + Math.floor(i / 6) * 60, f = i / 29.5; c.fillStyle = '#1a2a4a'; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(x, y, 18, 0, 7); c.clip(); c.fillStyle = '#ffe9a0'; c.fill(); c.fillStyle = '#1a2a4a'; c.beginPath(); c.arc(x + (f < 0.5 ? -1 : 1) * 36 * (1 - Math.abs(2 * f - 1)), y, 18, 0, 7); c.fill(); c.restore() } c.fillStyle = '#3ab04a'; c.font = '22px "Anton"'; c.fillText('SEMBRAR ✿', 160, 386) })
      cartel(g, 0.9, 1.12, cal, 1.4, 2.7, -4.97); cil(g, 0.04, 0.04, 0.02, '#c8322c', 1.4, 3.3, -4.95)
      const me = sol(new T.Group(), 'mesa'); g.add(me); caja(me, 1.6, 0.07, 1.0, '#c88a50', -5.2, 0.78, -2.2); for (const [a, b] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) caja(me, 0.07, 0.78, 0.07, '#9a6a3a', -5.2 + a, 0, -2.2 + b); cil(me, 0.12, 0.1, 0.14, '#ffffff', -5.0, 0.85, -2.2)
      for (let i = 0; i < 4; i++) { const sa = cil(g, 0.18, 0.18, 0.04, '#5a5a64', -6.8 + i * 0.45, 3.6, -4.85); sa.rotation.x = Math.PI / 2 }
      caja(g, 18, 0.2, 14, P.te, 0, 5, 0, { borde: false }); return S
    },
    luz: () => ['#fff0d0', 1.35, '#fff0d8', 1.9, '#f6dca8'],
  },
  // ---------------------------------------------------------------- cuarto de Sticky (estrellas en el techo, Pancha, el cohete)
  cuarto: {
    x: 7200, marcas: { S: [7200 + 0.3, -0.8] }, centro: [7200, -1.1],
    cama: { cab: [7200 - 3.0, 0.8, -4.25], dir: [0, 1], cam: [7200 - 3.0 + 2.7, 1.55, -2.9], mira: [7200 - 3.0, 0.9, -3.7], color: '#f2c230' },
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const al = lienzo(256, 256, (c) => { c.fillStyle = '#5a6ab8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#4a5aa8'; for (let i = 0; i < 256; i += 16) c.fillRect(0, i, 256, 3) }); al.wrapS = al.wrapT = T.RepeatWrapping; al.repeat.set(6, 5)
      caja(g, 18, 0.1, 14, '#ffffff', 0, -0.1, 0, { map: al, borde: false })
      const pa = lienzo(512, 256, (c) => { c.fillStyle = '#26306a'; c.fillRect(0, 0, 512, 256); const R = rnd(12); for (let i = 0; i < 40; i++) { const x = R() * 512, y = R() * 140; c.fillStyle = '#e8ff9a'; c.save(); c.translate(x, y); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, a = k * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.fill(); c.restore() } })
      caja(g, 18, 5, 0.3, '#ffffff', 0, 0, -5.15, { map: pa, borde: false }); caja(g, 0.3, 5, 14, '#202a5a', -8.9, 0, 0, { borde: false }); caja(g, 0.3, 5, 14, '#202a5a', 8.9, 0, 0, { borde: false })
      const ca = sol(new T.Group(), 'cama'); g.add(ca); caja(ca, 1.8, 0.5, 2.4, '#8a5a3a', -3.0, 0, -3.6); caja(ca, 1.7, 0.25, 2.3, '#f2c230', -3.0, 0.5, -3.6); caja(ca, 1.3, 0.2, 0.45, '#ffffff', -3.0, 0.75, -4.45); caja(ca, 1.8, 1.3, 0.12, '#6a4a2a', -3.0, 0, -4.8)
      // Pancha, la tortuga de peluche
      const pt = new T.Group(); pt.position.set(-2.35, 0.86, -4.05); g.add(pt); const ca2 = esfera(pt, 0.22, '#3a9a4a', 0, 0.06, 0); ca2.scale.set(1.2, 0.6, 1.0); esfera(pt, 0.09, '#9ad86a', 0.27, 0.06, 0.02); for (const [a, b] of [[0.16, 0.14], [-0.16, 0.14], [0.16, -0.14], [-0.16, -0.14]]) esfera(pt, 0.05, '#9ad86a', a, 0, b)
      // ventana de noche, póster del cohete y escritorio con el cuaderno
      const ve = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#0a1240'; c.fillRect(0, 0, w, h); const R = rnd(14); for (let i = 0; i < 70; i++) { c.fillStyle = '#fff'; c.fillRect(R() * w, R() * h, 2, 2) } c.fillStyle = '#1a2050'; for (let i = 0; i < 6; i++) c.fillRect(i * 46, h - 40 - (i % 3) * 30, 40, 200); c.fillStyle = '#ffd88a'; for (let i = 0; i < 20; i++) c.fillRect(6 + (i % 6) * 46 + (i % 2) * 14, h - 30 - Math.floor(i / 6) * 22, 8, 8); c.strokeStyle = '#e8e2d4'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke() })
      cartel(g, 1.8, 1.8, ve, 2.4, 2.6, -4.97, { basica: true })
      const po = lienzo(256, 360, (c) => { c.fillStyle = '#ff7a3a'; c.fillRect(0, 0, 256, 360); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(190, 70, 40, 0, 7); c.fill(); c.fillStyle = '#f4f4f8'; c.beginPath(); c.moveTo(128, 60); c.quadraticCurveTo(180, 150, 160, 260); c.lineTo(96, 260); c.quadraticCurveTo(76, 150, 128, 60); c.fill(); c.fillStyle = '#d8322c'; c.beginPath(); c.moveTo(96, 220); c.lineTo(60, 290); c.lineTo(100, 260); c.fill(); c.beginPath(); c.moveTo(160, 220); c.lineTo(196, 290); c.lineTo(156, 260); c.fill(); c.fillStyle = '#5ac8ff'; c.beginPath(); c.arc(128, 150, 20, 0, 7); c.fill(); c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(108, 262); c.lineTo(128, 330); c.lineTo(148, 262); c.fill(); c.font = '30px "Anton"'; c.textAlign = 'center'; c.fillStyle = '#1a1a3a'; c.fillText('A LA LUNA', 128, 350) })
      S.poster = cartel(g, 1.0, 1.4, po, -0.6, 2.5, -4.97); S.posterD = cartel(g, 1.0, 0.7, lienzo(256, 180, (c) => { c.fillStyle = '#ff7a3a'; c.fillRect(0, 0, 256, 180); c.fillStyle = '#e86a2a'; c.fillRect(0, 86, 256, 8); c.font = '28px "Anton"'; c.textAlign = 'center'; c.fillStyle = '#1a1a3a'; c.fillText('A LA LUNA', 128, 150) }), -0.6, 2.15, -4.97)
      const es = sol(new T.Group(), 'escritorio'); g.add(es); caja(es, 1.8, 0.07, 0.8, '#e8e2d4', 4.6, 0.8, -4.2); for (const s of [-1, 1]) caja(es, 0.07, 0.8, 0.7, '#c8c0b0', 4.6 + s * 0.85, 0, -4.2)
      cartel(es, 0.5, 0.35, lienzo(128, 90, (c) => { c.fillStyle = '#d8322c'; c.fillRect(0, 0, 128, 90); c.font = '16px "Anton"'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('COSAS', 64, 38); c.fillText('ÉPICAS', 64, 60) }), 4.4, 0.9, -4.1).rotation.x = -Math.PI / 2
      const la = esfera(g, 0.18, '#ffe9a8', 5.2, 1.25, -4.3, { brilla: '#ffcc66' }); cil(g, 0.03, 0.03, 0.4, '#2a2a30', 5.2, 0.85, -4.3)
      caja(g, 18, 0.2, 14, '#1a2050', 0, 5, 0, { borde: false }); return S
    },
    luz: (v) => v.dia ? ['#fff0d8', 1.4, '#fff0d8', 1.8, '#c8d0f0'] : ['#6a7ad0', 1.05, '#ffd8a0', 1.0, '#1a2050'],
    cada(S, v) { S.poster.visible = !v.poster; S.posterD.visible = !!v.poster },
  },
  // ---------------------------------------------------------------- planetario: cúpula de estrellas, maqueta Sol–Tierra–Luna
  planetario: {
    x: 7600, marcas: { S: [7600 - 0.2, -0.8], R: [7600 + 1.6, -1.1] }, centro: [7600, -1.2],
    crea(scene, x0) {
      const g = new T.Group(); g.position.x = x0; scene.add(g); const S = { g }
      const al = lienzo(256, 256, (c) => { c.fillStyle = '#2a1e4a'; c.fillRect(0, 0, 256, 256); const R = rnd(17); for (let i = 0; i < 160; i++) { c.fillStyle = ['#5a4a9a', '#ffd23a', '#5ac8ff'][i % 3]; c.globalAlpha = 0.35; c.beginPath(); c.arc(R() * 256, R() * 256, 2 + R() * 2, 0, 7); c.fill() } c.globalAlpha = 1 }); al.wrapS = al.wrapT = T.RepeatWrapping; al.repeat.set(6, 6)
      caja(g, 26, 0.1, 26, '#ffffff', 0, -0.1, 0, { map: al, borde: false })
      S.cupula = new T.Mesh(new T.SphereGeometry(11, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), basico(cieloNoche(41, { arriba: '#0a0620', abajo: '#1e1450', via: true, horizonte: '#3a2a7a', estrellas: 1500 }), { lado: T.BackSide })); S.cupula.position.set(0, -0.6, -1); g.add(S.cupula)
      for (const r of [2.2, 3.4]) { const an = new T.Mesh(new T.RingGeometry(r, r + 0.06, 64), new T.MeshBasicMaterial({ color: '#5ac8ff', transparent: true, opacity: 0.55 })); an.rotation.x = -Math.PI / 2; an.position.set(0, 0.01, -1.2); g.add(an) }
      const as = sol(new T.Group(), 'butacas'); g.add(as); for (const sg of [-1, 1]) for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) { const q = new T.Group(); q.position.set(sg * (5.4 + f * 1.3), 0, -3.6 + k * 1.0); q.rotation.y = sg * 1.2; as.add(q); caja(q, 0.7, 0.45, 0.7, '#c8322c', 0, 0, 0); caja(q, 0.7, 0.8, 0.14, '#a82a24', 0, 0.45, -0.3) }
      const pr = sol(new T.Group(), 'proyector'); g.add(pr); cil(pr, 0.22, 0.4, 1.1, '#8a92ac', -3.0, 0, -3.2); cil(pr, 0.5, 0.55, 0.12, '#6a7290', -3.0, 0, -3.2); S.proy = esfera(pr, 0.42, '#c4ccdc', -3.0, 1.5, -3.2); caja(pr, 1.0, 0.06, 0.06, '#8a92ac', -3.0, 1.47, -3.2, { borde: false }); for (let i = 0; i < 36; i++) { const a = i * 2.39996, b = Math.asin(1 - 2 * (i + 0.5) / 36); esfera(S.proy, 0.028, '#7ad8ff', Math.cos(a) * Math.cos(b) * 0.42, Math.sin(b) * 0.42, Math.sin(a) * Math.cos(b) * 0.42, { brilla: '#7ad8ff', borde: false }) }
      const or = sol(new T.Group(), 'maqueta'); or.position.set(2.8, 0, -3.4); g.add(or); cil(or, 0.5, 0.6, 0.15, '#3a3a52', 0, 0, 0); cil(or, 0.05, 0.05, 1.6, '#c8c8d8', 0, 0.15, 0); esfera(or, 0.38, '#ffd23a', 0, 1.9, 0, { brilla: '#ff9a2a' })
      S.brazo = new T.Group(); S.brazo.position.y = 1.9; or.add(S.brazo); caja(S.brazo, 1.7, 0.04, 0.04, '#c8c8d8', 0.85, -0.02, 0, { borde: false }); S.tie = new T.Group(); S.tie.position.x = 1.7; S.brazo.add(S.tie); esfera(S.tie, 0.17, '#2a7ad8', 0, 0, 0); esfera(S.tie, 0.1, '#4aa84a', 0.07, 0.05, 0.1, { borde: false })
      S.lunita = esfera(S.tie, 0.06, '#e8e4d4', 0.42, 0, 0); S.aro = new T.Mesh(new T.TorusGeometry(0.42, 0.008, 6, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 })); S.aro.rotation.x = Math.PI / 2; S.tie.add(S.aro)
      cil(g, 0.01, 0.01, 2.2, '#c8c8d8', -1.6, 3.0, -4.2, { borde: false }); S.lunaM = new T.Mesh(new T.SphereGeometry(0.85, 48, 24), Mt('#ffffff', { map: lunaTex() })); S.lunaM.position.set(-1.6, 2.6, -4.2); g.add(S.lunaM)
      S.gancho = new T.Mesh(new T.TorusGeometry(0.12, 0.02, 8, 24), Mt('#c8c8d8')); S.gancho.position.set(-1.6, 3.0, -4.2); g.add(S.gancho)
      return S
    },
    luz: () => ['#7a6ad8', 1.15, '#e0d4ff', 1.4, '#120a2a'],
    cada(S, v, t, env, activo) { if (!activo) return; S.brazo.rotation.y = t * 0.25; S.tie.rotation.y = t * 1.6; const l = v.luna === 1; S.lunita.visible = l; S.lunaM.visible = l; S.lunaM.rotation.y = t * 0.1; S.cupula.rotation.y = t * 0.008; S.proy.rotation.y = t * 0.2 },
  },
}
