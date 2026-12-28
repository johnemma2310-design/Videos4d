// Narrador: director automático para los largos "¿Qué pasaría si…?" en el estilo documental 3D (mundo 3D + personajes 2D
// recortados). Cada episodio es solo datos: una entrada por línea de voz con { lugar, quien, pers: {S: 'feliz', L: 'sospecha'},
// cel, ins, rot, cap, d (día), din (dinero en el cuarto), fx, gente, billetes, tele, maquina }. Arma los lugares, pone a los
// personajes en sus marcas, elige los planos solo (corte cada 1.5–2.6 s al empezar una palabra, sin repetir el tipo de plano)
// y dibuja subtítulos, contador, rótulos, celular e insertos 2D. Revisión visual: node cine/revisar.mjs. Primer uso: scenes/dinero40.js.
import * as T from 'three'
import { sonidos, camara, cl, suave } from './nucleo.js'
import { barrio, sol, Z, carro } from './barrio.js'
import { depa, caja, cil, esfera, lienzo, cartel, planta } from './toon.js'
import { recorte, STICKY, LUPE, CHICO, GESTOS, extra } from './recorte.js'
import { revisar } from './revisor.js'

const R = Math.PI / 180, A = Z.aceraA
export const MAMA = { nombre: 'mama', piel: '#e8b890', cuerpo: '#c8506a', pantalon: '#4a3a5a', pelo: 'cola', pelo_color: '#3a2418', alto: 0.95 }
export const BRUNO = { ...CHICO, nombre: 'bruno' }
export const POLICIA = { nombre: 'policia', piel: '#a86a44', cuerpo: '#1f3a6a', pantalon: '#16243e', zapato: '#0c0c10', pelo: 'corto', pelo_color: '#1a1a1a', alto: 1.06, ancho: 1.1 }
export const RAMON = { nombre: 'ramon', piel: '#c98d5e', cuerpo: '#e8e2d4', bata: true, pantalon: '#3a3a3a', pelo: 'corto', pelo_color: '#8a8a8a', alto: 1.0, ancho: 1.15 }
export const ABUELA = { nombre: 'abuela', piel: '#e2b48c', cuerpo: '#8a4a9a', pantalon: '#5a3a5a', pelo: 'cola', pelo_color: '#e4e4ea', gafas: true, alto: 0.88 }
export const DOCTOR = { nombre: 'doctor', piel: '#d8a47a', cuerpo: '#eef2f6', bata: true, pantalon: '#2a3440', pelo: 'corto', pelo_color: '#2a2a2a', gafas: true }
const ELENCO = { S: ['Sticky', STICKY], L: ['Lupe', LUPE], M: ['Mamá', MAMA], B: ['Bruno', BRUNO], P: ['Capitán', POLICIA], R: ['Don Ramón', RAMON] }

// ------------------------------------------------------------------ cámaras (polar alrededor de p = [x, z]; a = grados desde +z)
const K = (de, a, mira, miraA, fov = 50, fovA, o = {}) => ({ de, a: a ?? de, mira, miraA: miraA ?? mira, fov, fovA: fovA ?? fov, ...o })
function cam(p, { a = 0, a2, d = 2.4, d2, h = 1.2, h2, lh = 1.35, lh2, fov = 48, fov2, of = 0 } = {}) {
  const pos = (aa, r, hh) => [p[0] + Math.sin(aa * R) * r, hh, p[1] + Math.cos(aa * R) * r]
  const m = [p[0] + Math.cos(a * R) * of, p[1] - Math.sin(a * R) * of]   // of: corre el punto de mira de lado (el personaje queda en un tercio)
  return K(pos(a, d, h), pos(a2 ?? a, d2 ?? d, h2 ?? h), [m[0], lh, m[1]], [m[0], lh2 ?? lh, m[1]], fov, fov2 ?? fov)
}
const PLANOS = {
  cu: (p, a, s, of = 0) => cam(p, { a, a2: a + 4, d: 1.35, d2: 1.18, h: 1.6 - s, lh: 1.55 - s, fov: 50, of: of * 0.2 }),
  med: (p, a, s, of = 0) => cam(p, { a, a2: a - 5, d: 2.5, d2: 2.2, h: 1.25 - s * 0.8, lh: 1.3 - s, fov: 48, of: of * 0.42 }),
  bajo: (p, a, s, of = 0) => cam(p, { a, a2: a + 6, d: 1.75, d2: 1.6, h: 0.55 + s, lh: 1.45 - s, fov: 54, of: of * 0.3 }),
  ancho: (p, a, s, of = 0) => cam(p, { a, a2: a + 8, d: 6.4, d2: 5.7, h: 2.8, h2: 2.5, lh: 1.0, fov: 52, of: of * 0.9 }),
  alto: (p, a) => cam(p, { a, a2: a + 18, d: 1.3, h: 6.0, h2: 5.4, lh: 0.5, fov: 50 }),
}
const dos = (p1, p2, a) => { const d = Math.max(3.0, Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) * 1.25 + 1.6); return cam([(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], { a, a2: a + 3, d, d2: d * 0.92, h: 1.2, lh: 1.3, fov: 50 }) }
// por encima del hombro de q, mirando a p; la cámara siempre del lado abierto (+z)
const ots = (p, q, s) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, x = q[0] + ux * 0.7, z = Math.max(q[1], p[1]) + 0.55 + Math.abs(ux) * 0.15; return K([x, 1.62 - s, z], [x - ux * 0.14, 1.62 - s, z - 0.08], [p[0], 1.4 - s, p[1]], null, 46, 42) }
const pov = (p) => K([p[0] + 0.1, 1.55, p[1] + 0.1], [p[0] + 0.12, 1.5, p[1] + 0.2], [p[0] + 0.25, 0, p[1] + 1.7], null, 52)

// ------------------------------------------------------------------ lugares
const D = -400   // el depa vive lejos del barrio; los demás interiores, a la derecha
const SALAS = { tienda: 400, banco: 800, comisaria: 1200, casa_mama: 1600, laboratorio: 2000, museo: 2400, aula: 2800, profes: 3200, hospital: 3600, consultorio: 4000, cuarto_h: 4400 }
const MARCAS = {
  hospital: { S: [3600 - 0.4, -0.2], V: [3600 + 1.6, -0.6], U: [3600 - 2.4, -0.4], C: [3600 + 3.0, -0.3], I: [3600 - 3.8, -0.2], E: [3600 + 4.2, -0.6] },
  consultorio: { S: [4000 + 0.6, -1.0], U: [4000 - 1.4, -2.2], E: [4000 - 1.4, -2.2], V: [4000 + 2.6, -0.9], I: [4000 - 3.4, -0.6], C: [4000 + 3.6, -0.6] },
  cuarto_h: { S: [4400 + 1.0, -1.0], I: [4400 - 0.2, -1.6], C: [4400 + 2.6, -1.4], V: [4400 + 3.4, -0.8], U: [4400 - 3.5, -0.6] },
  aula: { S: [2800 + 0.2, -2.5], O: [2800 + 2.8, -2.2], M: [2800 - 3.4, -2.4], B: [2800 - 3.3, 1.5], L: [2800 - 1.05, 1.5], F: [2800 + 1.25, 1.5], T: [2800 + 3.6, 1.5], J: [2800 + 4.2, -2.0] },
  profes: { S: [3200 - 0.6, -0.6], J: [3200 + 1.4, -0.9], O: [3200 - 2.6, -0.6], M: [3200 + 3.0, -0.6] },
  museo: { S: [2400 - 0.6, -0.8], A: [2400 + 1.0, -1.0], L: [2400 + 2.4, -0.6], B: [2400 - 2.4, -0.6], P: [2400 + 2.6, -0.4], M: [2400 - 2.6, -0.4], R: [2400 + 3.2, -0.6] },
  laboratorio: { D: [2000 + 1.9, -0.9], S: [2000 - 0.4, -1.2], L: [2000 + 1.6, -1.0], P: [2000 - 2.2, -1.0], A: [2000 + 3.0, -0.6], M: [2000 + 2.6, -0.8], B: [2000 - 3.2, -0.6] },
  calle: { K: [2.6, A - 0.1], S: [0, A], L: [1.6, A - 0.1], B: [-1.6, A + 0.1], F: [3.0, A + 0.3], T: [-3.0, A + 0.4], O: [2.2, A + 0.6], J: [-2.4, A + 0.7], P: [3.7, A + 0.2], R: [-0.9, A + 0.9], M: [3.4, A], A: [2.1, A + 0.6], Q: [1.45, A + 0.05] },
  depa: { S: [D - 1.4, 0.7], L: [D + 0.5, 0.9], P: [D + 0.6, 1.0], B: [D - 3.2, 0.9], M: [D + 0.5, 0.9], R: [D + 2.3, 1.0], A: [D + 2.3, 1.0] },
  cuarto: { S: [D - 1.4, 0.7], L: [D + 0.6, 1.2], P: [D + 0.6, 1.2] },
  tienda: { A: [400 - 3.4, -0.2], M: [400 - 3.4, -0.2], S: [400 - 0.6, -0.6], R: [400 + 1.3, -3.3], B: [400 - 2.4, -0.4], L: [400 - 2.4, -0.4], P: [400 - 2.4, -0.4] },
  banco: { S: [800 - 1.1, -0.5], L: [800 + 1.5, -3.3], P: [800 - 2.4, -0.3] },
  comisaria: { S: [1200 - 1.2, -0.4], P: [1200 + 1.0, -0.8], L: [1200 - 3.0, -0.2] },
  casa_mama: { S: [1600 - 0.6, -0.4], M: [1600 + 1.3, -0.9], B: [1600 - 2.4, -0.3], L: [1600 + 3.0, -0.6], P: [1600 - 3.6, -0.2], R: [1600 + 3.2, -0.5], A: [1600 - 4.0, -2.6] },
}
const CENTRO = { calle: [0.5, A], depa: [D - 0.4, 0.8], cuarto: [D - 0.4, 0.8], tienda: [400, -1.8], banco: [800, -1.8], comisaria: [1200, -1.4], laboratorio: [2000, -1.2], museo: [2400, -1.0], aula: [2800, -1.0], profes: [3200, -1.0], hospital: [3600, -0.8], consultorio: [4000, -1.2], cuarto_h: [4400, -1.2], casa_mama: [1600, -0.8] }

function texto(ctx, s, x, y, px, color = '#fff', o = {}) {
  ctx.save(); ctx.font = `${px}px "Anton"`; ctx.textAlign = o.al ?? 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
  const mx = o.max ?? ((o.al ?? 'center') === 'center' ? ctx.canvas.width * 0.8 : Infinity), w0 = ctx.measureText(s).width * (1 + (o.borde ?? 0.2) * 0.3)
  if (w0 > mx) { px *= mx / w0; ctx.font = `${px}px "Anton"` }   // nunca toca el 10 % de los lados (en vertical, una palabra larga se achica)
  if (o.borde !== 0) { ctx.lineWidth = px * (o.borde ?? 0.2); ctx.strokeStyle = '#111'; ctx.strokeText(s, x, y) }
  ctx.fillStyle = color; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore()
  const al = o.al ?? 'center'; return { x: al === 'center' ? x - w / 2 : al === 'left' ? x : x - w, y: y - px * 0.6, w, h: px * 1.2 }
}
const ajusta = (c, s, px, max) => { c.font = `${px}px "Anton"`; const m = c.measureText(s).width; if (m > max) c.font = `${px * max / m}px "Anton"` }
const billeteTex = (color = '#7ac08a', serie = 'AB 123456') => lienzo(256, 120, (c) => {
  c.fillStyle = color; c.fillRect(0, 0, 256, 120); c.strokeStyle = '#2a4a32'; c.lineWidth = 8; c.strokeRect(6, 6, 244, 108)
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(70, 60, 32, 0, 7); c.fill(); c.font = '44px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1e3a24'; c.fillText('$', 70, 62)
  c.font = '18px "Anton"'; c.fillText(serie, 180, 30); c.font = '34px "Anton"'; c.fillText('100.000', 180, 82)
})

// un interior de caricatura con frente abierto (+z): piso, fondo, paredes y la utilería del tipo
function sala(scene, x0, tipo) {
  const g = new T.Group(); g.position.x = x0; scene.add(g)
  const col = { tienda: ['#f6e3b4', '#e9cf94', '#b98a5a'], banco: ['#dfe8ef', '#c8d6e2', '#8a96a8'], comisaria: ['#cfd8c8', '#b8c4b0', '#6a6a72'], casa_mama: ['#f8d8d0', '#f0c4b8', '#c98a54'], laboratorio: ['#e8f4f4', '#d0e8ea', '#9aa8b0'], museo: ['#3a2a3a', '#4a3444', '#6a4a3a'], aula: ['#f2eccc', '#e6dcb0', '#b8865a'], profes: ['#dce8e0', '#c8dccf', '#8a7a6a'], hospital: ['#bfe4d8', '#a8d4c6', '#6a7a8a'], consultorio: ['#d8e4f4', '#c4d4ec', '#7a8aa0'], cuarto_h: ['#e8d8f0', '#d8c4e8', '#6a5a7a'] }[tipo]
  const pared = lienzo(512, 256, (c) => { c.fillStyle = col[0]; c.fillRect(0, 0, 512, 256); c.fillStyle = col[1]; for (let i = 0; i < 512; i += 64) c.fillRect(i, 0, 30, 256) }); pared.wrapS = pared.wrapT = T.RepeatWrapping; pared.repeat.set(4, 1)
  const piso = lienzo(256, 256, (c) => { c.fillStyle = col[2]; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke() } }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(6, 5)
  caja(g, 18, 0.1, 14, '#ffffff', 0, -0.1, 0, { map: piso, borde: false })
  caja(g, 18, 5, 0.3, '#ffffff', 0, 0, -5.15, { map: pared, borde: false }); caja(g, 0.3, 5, 14, col[1], -8.9, 0, 0, { borde: false }); caja(g, 0.3, 5, 14, col[1], 8.9, 0, 0, { borde: false })
  caja(g, 18, 0.25, 0.1, '#ffffff', 0, 0, -4.96, { borde: false })
  const letrero = (s, w, y, fondo, tinta, x = 0) => cartel(g, w, w * 0.22, lienzo(512, 112, (c) => { c.fillStyle = fondo; c.fillRect(0, 0, 512, 112); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tinta; ajusta(c, s, 78, 480); c.fillText(s, 256, 60) }), x, y, -4.92)
  const solido = (o, n) => { o.userData.solido = n; return o }
  const S = { g }
  if (tipo === 'tienda') {
    const m = solido(new T.Group(), 'mostrador'); g.add(m); caja(m, 3.6, 1.05, 0.9, '#c8743e', 1.3, 0, -2.45); caja(m, 3.8, 0.08, 1.0, '#f2e4c4', 1.3, 1.05, -2.45)
    for (let i = 0; i < 3; i++) { caja(g, 6, 0.08, 0.5, '#9a6a40', -1.5, 1.2 + i * 0.9, -4.7); for (let j = 0; j < 9; j++) caja(g, 0.42, 0.5 + (j % 3) * 0.1, 0.36, ['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a', '#b05ad0'][(i + j) % 5], -4.2 + j * 0.62, 1.28 + i * 0.9, -4.7) }
    letrero('TIENDA DON RAMÓN', 4.4, 4.0, '#d8322c', '#fff6dc', 1.4)
    cil(g, 0.5, 0.42, 0.25, '#a86a3a', 0.6, 1.13, -2.4); for (let i = 0; i < 5; i++) { const p = esfera(g, 0.16, '#d89a4a', 0.4 + (i % 3) * 0.18, 1.42, -2.45 + Math.floor(i / 3) * 0.16); p.scale.set(1.3, 0.8, 1) }
    caja(g, 0.6, 0.4, 0.45, '#4a4a52', 2.4, 1.13, -2.5)
  } else if (tipo === 'banco') {
    const m = solido(new T.Group(), 'mostrador'); g.add(m); caja(m, 4.2, 1.1, 0.9, '#5a6a8a', 1.3, 0, -2.45); caja(m, 4.4, 0.08, 1.0, '#e8eef4', 1.3, 1.1, -2.45)
    const vidrio = new T.Mesh(new T.PlaneGeometry(4.2, 1.1), new T.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, depthWrite: false })); vidrio.position.set(1.3, 1.75, -2.62); g.add(vidrio)
    letrero('BANCO DE LA ESQUINA', 5.2, 4.0, '#1e4a8a', '#ffd23a', 1.2)
    for (const x of [-6, 6]) cil(g, 0.35, 0.35, 5, '#eef2f6', x, 0, -4.4)
    S.maquina = new T.Group(); g.add(S.maquina); caja(S.maquina, 0.7, 0.45, 0.5, '#2a2a34', 0.6, 1.18, -2.45); S.luzM = caja(S.maquina, 0.4, 0.14, 0.04, '#40ff80', 0.6, 1.45, -2.19, { borde: false })
    esfera(g, 0.06, '#ff2a2a', 2.1, 1.2, -2.1)
    S.maletas = new T.Group(); g.add(S.maletas); for (const [x, c] of [[-2.4, '#2a6ad8'], [-3.0, '#d8322c']]) { caja(S.maletas, 0.5, 0.75, 0.3, c, x, 0.05, 0.3); cil(S.maletas, 0.05, 0.05, 0.5, '#222', x, 0.8, 0.3) }
    S.maletas.userData.solido = 'maletas'
    planta(g, -7.4, -3.8, 1.1)
  } else if (tipo === 'comisaria') {
    const m = solido(new T.Group(), 'escritorio'); g.add(m); caja(m, 2.6, 0.9, 1.2, '#7a5a3a', 1.6, 0, -2.6); caja(m, 2.7, 0.08, 1.3, '#9a7a5a', 1.6, 0.9, -2.6)
    cil(g, 0.04, 0.04, 0.6, '#222', 2.5, 0.98, -2.8, { borde: false }); cil(g, 0.12, 0.25, 0.25, '#2a8a4a', 2.5, 1.55, -2.8)
    letrero('POLICÍA', 3.2, 4.0, '#1f3a6a', '#ffffff', 0.8)
    for (let i = 0; i < 4; i++) cartel(g, 0.6, 0.8, lienzo(128, 170, (c) => { c.fillStyle = '#f4ead0'; c.fillRect(0, 0, 128, 170); c.font = '22px "Anton"'; c.textAlign = 'center'; c.fillStyle = '#c8322c'; c.fillText('SE BUSCA', 64, 26); c.fillStyle = '#5a4a3a'; c.beginPath(); c.arc(64, 90, 34, 0, 7); c.fill() }), -6.6 + i * 0.8, 2.4, -4.95)
    caja(g, 1.6, 2.9, 0.15, '#6a6a72', -3.0, 0, -4.9); cartel(g, 1.3, 0.3, lienzo(256, 60, (c) => { c.fillStyle = '#222'; c.fillRect(0, 0, 256, 60); c.font = '34px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23a'; c.fillText('EVIDENCIAS', 128, 32) }), -3.0, 3.2, -4.8)
  } else if (tipo === 'laboratorio') {
    const cm = solido(new T.Group(), 'camilla'); g.add(cm); caja(cm, 2.2, 0.75, 0.9, '#c8d0d8', -0.4, 0, -3.4); caja(cm, 2.2, 0.16, 0.9, '#ffffff', -0.4, 0.75, -3.4)
    const mq = solido(new T.Group(), 'máquinas'); g.add(mq)
    for (const [x, h, c] of [[-5.6, 2.2, '#5a6a7a'], [-4.4, 1.6, '#4a5a6a'], [4.4, 1.9, '#5a6a7a'], [5.6, 2.4, '#3a4a5a']]) { caja(mq, 1.0, h, 0.8, c, x, 0, -4.4); caja(mq, 0.7, 0.4, 0.03, '#40ff9a', x, h - 0.7, -3.99, { borde: false }) }
    S.tubo = cil(g, 0.55, 0.55, 2.4, '#bfe8ff', 2.6, 0, -4.2); S.tubo.material.transparent = true; S.tubo.material.opacity = 0.45; solido(S.tubo, 'tubo de vidrio')
    esfera(g, 0.22, '#ff7ab0', 2.6, 1.4, -4.2).scale.set(1, 0.6, 1)
    letrero('LABORATORIO', 4.0, 4.0, '#1a6a7a', '#ffffff', 0)
  } else if (tipo === 'museo') {
    const pu = solido(new T.Group(), 'puerta de la bóveda'); g.add(pu); cil(pu, 1.7, 1.7, 0.35, '#8a8a94', 0, 1.9, -4.85, { rx: Math.PI / 2 }); cil(pu, 1.2, 1.2, 0.1, '#a8a8b4', 0, 1.9, -4.6, { rx: Math.PI / 2 })
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cil(pu, 0.06, 0.06, 1.0, '#5a5a64', Math.cos(a) * 0.5, 1.9 + Math.sin(a) * 0.5, -4.5, { rz: a, borde: false }) }
    for (const [x, c] of [[-5.6, '#5a6a3a'], [-3.4, '#3a4a6a'], [3.4, '#6a4a3a'], [5.6, '#6a5a2a']]) { caja(g, 1.4, 1.7, 0.08, '#c8a03a', x, 1.6, -4.95); caja(g, 1.15, 1.42, 0.05, c, x, 1.74, -4.9, { borde: false }) }
    const pe = solido(new T.Group(), 'pedestal'); g.add(pe); caja(pe, 0.7, 1.0, 0.7, '#e8e2d4', 2.2, 0, -3.0); S.cuadro = caja(pe, 0.55, 0.7, 0.06, '#2a2a34', 2.2, 1.0, -3.0)
    for (const x of [-1.6, 1.6]) { cil(g, 0.05, 0.05, 0.9, '#c8a03a', x, 0, -2.2); esfera(g, 0.08, '#c8a03a', x, 0.95, -2.2) } cil(g, 0.035, 0.035, 3.2, '#b0202a', 0, 0.82, -2.2, { rz: Math.PI / 2, borde: false })
  } else if (tipo === 'aula') {
    caja(g, 5.6, 2.2, 0.12, '#7a5a3a', 0, 1.3, -4.95); S.piz = lienzo(512, 200, (c) => {}); cartel(g, 5.3, 1.95, S.piz, 0, 2.4, -4.86)
    caja(g, 5.0, 0.08, 0.2, '#9a7a5a', 0, 1.28, -4.8, { borde: false })
    const es = solido(new T.Group(), 'escritorio del profe'); g.add(es); caja(es, 2.2, 0.85, 0.9, '#8a5a34', 1.6, 0, -3.5); caja(es, 2.3, 0.07, 1.0, '#a8784a', 1.6, 0.85, -3.5)
    for (let i = 0; i < 5; i++) caja(g, 0.5, 0.06 + i * 0.03, 0.36, ['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a', '#b05ad0'][i], 1.1 + (i % 2) * 0.05, 0.92 + i * 0.07, -3.5)
    esfera(g, 0.16, '#d8322c', 2.3, 1.05, -3.5)
    for (const x of [-4.4, -2.2, 0.1, 2.4]) { const pu = solido(new T.Group(), 'pupitre'); g.add(pu); caja(pu, 1.2, 0.72, 0.6, '#c89a5a', x, 0, 1.0); caja(pu, 1.25, 0.05, 0.65, '#e0b878', x, 0.72, 1.0); caja(pu, 0.62, 0.42, 0.45, '#3a6ad8', x, 0, 1.65) }
    for (const x of [-7.2, 7.2]) { caja(g, 0.1, 1.8, 1.8, '#bfe8ff', x * 1.2, 1.4, -1.0, { borde: false }) }
    for (let i = 0; i < 6; i++) cartel(g, 0.7, 0.5, lienzo(128, 90, (c) => { c.fillStyle = ['#ffd23a', '#8dd0ff', '#ff9ad0', '#a8f08a', '#ffb070', '#d8b0ff'][i]; c.fillRect(0, 0, 128, 90); c.fillStyle = '#3a2a1a'; c.font = '40px "Anton"'; c.textAlign = 'center'; c.fillText(['A', 'B', 'C', '1', '2', '3'][i], 64, 62) }), -7.6 + i * 0.85, 3.9, -4.95)
    caja(g, 0.5, 0.5, 0.06, '#ffffff', 4.6, 3.6, -4.95); cil(g, 0.03, 0.03, 0.2, '#222', 4.6, 3.6, -4.9, { rz: 1, borde: false })
    planta(g, 7.4, -3.8, 1.0)
  } else if (tipo === 'profes') {
    const me = solido(new T.Group(), 'mesa de profes'); g.add(me); caja(me, 3.4, 0.8, 1.3, '#8a6a4a', 0, 0, -3.0); caja(me, 3.5, 0.07, 1.4, '#a88a6a', 0, 0.8, -3.0)
    for (let i = 0; i < 6; i++) caja(g, 0.55, 0.04, 0.4, '#f4f4f0', -1.2 + (i % 3) * 0.8, 0.9 + Math.floor(i / 3) * 0.05, -3.1 + Math.floor(i / 3) * 0.3)
    const mi = solido(new T.Group(), 'microondas'); g.add(mi); caja(mi, 2.4, 1.0, 0.7, '#e8e2d4', -4.4, 0, -4.4); caja(mi, 0.8, 0.5, 0.55, '#3a3a44', -4.8, 1.0, -4.4); caja(mi, 0.5, 0.32, 0.03, '#202028', -4.9, 1.1, -4.12, { borde: false })
    cil(g, 0.13, 0.11, 0.3, '#ffffff', -3.8, 1.0, -4.4); cil(g, 0.13, 0.11, 0.3, '#c8506a', -3.4, 1.0, -4.4)
    for (let i = 0; i < 5; i++) { caja(g, 0.75, 2.4, 0.55, ['#5a8ad0', '#4a7ac0'][i % 2], 2.6 + i * 0.8, 0, -4.6); cil(g, 0.03, 0.03, 0.12, '#222', 2.85 + i * 0.8, 1.3, -4.3, { borde: false }) }
    letrero('SALA DE PROFESORES', 4.6, 4.0, '#2a6a4a', '#ffffff', -1.8)
    planta(g, -7.4, -3.8, 1.2)
  } else if (tipo === 'hospital') {
    letrero('URGENCIAS DE MONSTRUOS', 5.4, 4.0, '#d8322c', '#ffffff', 0)
    const ca = solido(new T.Group(), 'camillas'); g.add(ca); for (const x of [-6.2, 6.2]) { caja(ca, 1.0, 0.7, 2.2, '#c8d0d8', x, 0, -3.6); caja(ca, 1.0, 0.14, 2.2, '#ffffff', x, 0.7, -3.6); caja(ca, 0.9, 0.2, 0.5, '#bfe8ff', x, 0.84, -4.4) }
    for (const x of [-4.8, 4.8]) { cil(g, 0.03, 0.03, 1.9, '#8a8a94', x, 0, -4.4, { borde: false }); caja(g, 0.3, 0.45, 0.12, '#8dff5a', x, 1.75, -4.4); cil(g, 0.3, 0.3, 0.05, '#4a4a52', x, 0, -4.4) }
    for (let i = 0; i < 3; i++) cartel(g, 0.9, 1.2, lienzo(150, 200, (c) => { c.fillStyle = ['#ffd23a', '#8dd0ff', '#ff9ad0'][i]; c.fillRect(0, 0, 150, 200); c.fillStyle = '#2a2a3a'; c.font = '30px "Anton"'; c.textAlign = 'center'; c.fillText(['¡LÁVATE', 'NO MUERDAS', 'SILENCIO'][i], 75, 50); c.fillText(['LOS TENTÁCULOS!', 'AL MÉDICO', 'SE DUERME'][i], 75, 90); c.beginPath(); c.arc(75, 150, 30, 0, 7); c.fill() }), -2.6 + i * 1.6, 2.4, -4.95)
    const me = solido(new T.Group(), 'mesa de la cafetería'); g.add(me); caja(me, 2.0, 0.75, 0.9, '#7a6a5a', 2.6, 0, -3.2); caja(me, 2.1, 0.06, 1.0, '#9a8a7a', 2.6, 0.75, -3.2)
    for (let i = 0; i < 3; i++) { cil(g, 0.22, 0.22, 0.04, '#ffffff', 2.0 + i * 0.6, 0.82, -3.2); for (let j = 0; j < 3; j++) caja(g, 0.05, 0.05, 0.16, '#8a8a94', 1.94 + i * 0.6 + j * 0.06, 0.86, -3.2, { borde: false }) }
    S.luzH = []; for (const x of [-4, 0, 4]) { const l = caja(g, 1.6, 0.06, 0.4, '#f4fff8', x, 4.6, -2.0, { borde: false }); S.luzH.push(l) }
  } else if (tipo === 'consultorio') {
    const cm = solido(new T.Group(), 'camilla'); g.add(cm); caja(cm, 2.0, 0.75, 0.9, '#5a8ad0', -1.4, 0, -3.3); caja(cm, 2.0, 0.12, 0.9, '#e8eef4', -1.4, 0.75, -3.3)
    const ar = solido(new T.Group(), 'vitrina'); g.add(ar); caja(ar, 1.6, 2.4, 0.6, '#f4f4f0', 4.6, 0, -4.5); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) cil(ar, 0.08, 0.08, 0.28, ['#ff7ab0', '#5ac8ff', '#8dff5a', '#ffd23a'][j], 4.1 + j * 0.32, 0.5 + i * 0.7, -4.4)
    cartel(g, 1.4, 1.9, lienzo(200, 270, (c) => { c.fillStyle = '#1a2a4a'; c.fillRect(0, 0, 200, 270); c.strokeStyle = '#e8eef4'; c.lineWidth = 6; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(100, 60 + k * 70, 26, 0, 7); c.stroke() } c.font = '22px "Anton"'; c.fillStyle = '#8dff5a'; c.textAlign = 'center'; c.fillText('RAYOS X: 3 CORAZONES', 100, 258) }), 1.4, 2.4, -4.95)
    caja(g, 0.9, 0.06, 0.6, '#a8a8b4', 2.4, 1.2, -4.6); cil(g, 0.03, 0.03, 1.2, '#8a8a94', 2.4, 0, -4.6, { borde: false })
    letrero('CONSULTORIO 3', 3.2, 4.0, '#2a6ad8', '#ffffff', -1.4); planta(g, 7.4, -3.8, 1.0)
  } else if (tipo === 'cuarto_h') {
    const ca = solido(new T.Group(), 'cama'); g.add(ca); caja(ca, 1.6, 0.6, 2.4, '#c8d0d8', -1.3, 0, -3.5); caja(ca, 1.6, 0.25, 2.4, '#ff9ad0', -1.3, 0.6, -3.5); caja(ca, 1.4, 0.2, 0.5, '#ffffff', -1.3, 0.85, -4.4); caja(ca, 1.6, 1.4, 0.12, '#8a8a94', -1.3, 0, -4.75)
    caja(g, 2.4, 1.7, 0.08, '#2a2a5a', 2.6, 1.9, -4.95); S.lunaH = esfera(g, 0.32, '#fff2b0', 3.2, 3.1, -4.9); for (let i = 0; i < 6; i++) esfera(g, 0.04, '#ffffff', 1.7 + i * 0.3, 2.3 + (i % 3) * 0.3, -4.9)
    caja(g, 2.5, 0.1, 0.25, '#e8e2d4', 2.6, 1.85, -4.85); caja(g, 0.6, 0.55, 0.5, '#e8e2d4', 0.4, 0, -4.4); esfera(g, 0.16, '#ffd23a', 0.4, 0.75, -4.4)
    for (let i = 0; i < 4; i++) cartel(g, 0.55, 0.45, lienzo(110, 90, (c) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 110, 90); c.strokeStyle = ['#3a8ad8', '#d8322c', '#3ab04a', '#8a3ad8'][i]; c.lineWidth = 6; c.beginPath(); c.arc(55, 45, 24, 0, 7); c.stroke(); c.beginPath(); c.arc(45, 40, 5, 0, 7); c.arc(65, 40, 5, 0, 7); c.stroke() }), -6.4 + i * 0.7, 2.6 + (i % 2) * 0.5, -4.95)
  } else if (tipo === 'casa_mama') {
    const so = solido(new T.Group(), 'sofá'); g.add(so); caja(so, 2.8, 0.5, 1.0, '#6a8ad0', -4.6, 0, -3.9); caja(so, 2.8, 1.0, 0.3, '#5a7ac0', -4.6, 0.5, -4.35); for (const s of [-1, 1]) caja(so, 0.3, 0.75, 1.0, '#5a7ac0', -4.6 + s * 1.4, 0, -3.9)
    const me = solido(new T.Group(), 'mesa'); g.add(me); caja(me, 1.8, 0.08, 1.0, '#b27a48', 3.2, 0.82, -3.0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(me, 0.08, 0.82, 0.08, '#8a5a34', 3.2 + a * 0.8, 0, -3.0 + b * 0.42)
    cil(g, 0.25, 0.22, 0.22, '#b8b8c0', 3.0, 0.9, -3.0); planta(g, 6.8, -4.0, 1.2); planta(g, -7.4, -4.0, 1.0)
    S.fiesta = new T.Group(); g.add(S.fiesta); cil(S.fiesta, 0.45, 0.45, 0.32, '#f4d0e0', 3.2, 0.86, -3.0); cil(S.fiesta, 0.47, 0.47, 0.06, '#c8506a', 3.2, 1.18, -3.0, { borde: false })
    S.llamas = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; cil(S.fiesta, 0.02, 0.02, 0.16, ['#3a8ad8', '#f2c230', '#6ab04a'][i % 3], 3.2 + Math.cos(a) * 0.3, 1.2, -3.0 + Math.sin(a) * 0.3, { borde: false }); S.llamas.push(esfera(S.fiesta, 0.035, '#ffb030', 3.2 + Math.cos(a) * 0.3, 1.4, -3.0 + Math.sin(a) * 0.3)) }
    for (const [x, c] of [[-2.2, '#d8322c'], [-1.6, '#3a8ad8'], [5.4, '#f2c230'], [6.0, '#6ab04a']]) { esfera(S.fiesta, 0.3, c, x, 3.3 + (x % 2) * 0.2, -4.6).scale.set(1, 1.2, 1); cil(S.fiesta, 0.008, 0.008, 1.6, '#ffffff', x, 1.7, -4.6, { borde: false }) }
    caja(g, 1.3, 2.7, 0.12, '#b8743e', 0.6, 0, -4.98); esfera(g, 0.07, '#f2c230', 1.05, 1.3, -4.88)
    cartel(g, 1.2, 0.9, lienzo(256, 192, (c) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#c8506a'; c.beginPath(); c.arc(90, 100, 34, 0, 7); c.fill(); c.fillStyle = '#f7f5f0'; c.beginPath(); c.arc(166, 110, 26, 0, 7); c.fill(); c.strokeStyle = '#9a6a40'; c.lineWidth = 14; c.strokeRect(0, 0, 256, 192) }), -2.2, 2.6, -4.95)
  }
  return S
}

// el dinero: una montaña de fajos (nivel 0–1.4 = alto en metros) alrededor de un punto; con pocos días, un cerro de monedas
function montana(scene, [cx, cz]) {
  const g = new T.Group(); scene.add(g); g.userData.solido = 'montaña de billetes'
  const tx = [billeteTex('#7ac08a'), billeteTex('#e8a0b8', 'CD 654321')]
  const mats = tx.map((x, i) => [0, 1, 2, 3, 4, 5].map((k) => new T.MeshToonMaterial(k === 2 ? { map: x } : { color: i ? '#d890a8' : '#6ab07a' })))
  const fajos = []
  for (let i = 0; i < 260; i++) {
    let s = i * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 3.2, m = new T.Mesh(new T.BoxGeometry(0.62, 0.14, 0.3), mats[i % 2])
    m.userData.base = [cx + Math.cos(ang) * rad * 1.15, cz + Math.sin(ang) * rad * 0.75, rad / 3.2, r()]; m.rotation.y = r() * 3; g.add(m); fajos.push(m)
  }
  const monedas = new T.Mesh(new T.ConeGeometry(1.0, 1, 24), new T.MeshToonMaterial({ color: '#f0b92e' })); monedas.position.set(cx + 0.9, 0, cz - 0.4); g.add(monedas)
  return {
    g, pon(nivel, enMonedas, centro = [cx, cz]) {
      g.position.set(centro[0] - cx, 0, centro[1] - cz); g.visible = nivel > 0.01; monedas.visible = enMonedas && nivel > 0.01; monedas.scale.set(0.3 + nivel * 2, nivel * 1.6 + 0.01, 0.3 + nivel * 2); monedas.position.y = (nivel * 1.6) / 2
      fajos.forEach((m) => { const [, , rr, ph] = m.userData.base, h = nivel * (1 - rr * rr * 0.85) * 1.05 - ph * 0.12; m.visible = !enMonedas && h > 0.03; m.position.set(m.userData.base[0], h - 0.07, m.userData.base[1]) })
    },
  }
}
function lluviaBilletes(scene) {
  const mat = new T.MeshBasicMaterial({ map: billeteTex(), side: T.DoubleSide }), g = new T.Group(); scene.add(g); g.userData.noSolido = true   // billetes que caen: pasan por delante de la gente, no son un mueble
  const bs = Array.from({ length: 70 }, () => { const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.16), mat); g.add(m); return m })
  return { pon(on, cx, cz, t) { g.visible = on; if (!on) return; bs.forEach((m, i) => { const k = (t * 0.25 + i * 0.137) % 1; m.position.set(cx - 5 + (i * 0.713 % 10) + Math.sin(t * 2 + i) * 0.3, 6 - k * 6.2, cz - 1.5 + (i * 0.371 % 4)); m.rotation.set(t * 2 + i, t * 1.3 + i * 2, 0) }) } }
}

// ------------------------------------------------------------------ insertos 2D a pantalla completa
function fondo(ctx, W, H, a, b, t) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.05); for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, -H * 0.12); ctx.lineTo(W, H * 0.12); ctx.fill() } ctx.restore() }
const TINTA = '#241a17'
function billete(ctx, x, y, w, color = '#7ac08a', serie = 'AB 123456', marca = false) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = TINTA; ctx.lineWidth = w * 0.03; ctx.beginPath(); ctx.roundRect(-w / 2, -w * 0.23, w, w * 0.46, w * 0.03); ctx.fill(); ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(-w * 0.25, 0, w * 0.13, 0, 7); ctx.fill(); ctx.font = `${w * 0.16}px "Anton"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1e3a24'; ctx.fillText('$', -w * 0.25, w * 0.01)
  ctx.font = `${w * 0.07}px "Anton"`; ctx.fillStyle = marca ? '#d8322c' : '#1e3a24'; ctx.fillText(serie, w * 0.2, -w * 0.12); if (marca) { ctx.strokeStyle = '#d8322c'; ctx.lineWidth = w * 0.015; ctx.strokeRect(w * 0.03, -w * 0.18, w * 0.34, w * 0.1) }
  ctx.font = `${w * 0.12}px "Anton"`; ctx.fillStyle = '#1e3a24'; ctx.fillText('100.000', w * 0.2, w * 0.1); ctx.restore()
}
const casita = (ctx, x, y, s, color, techo = '#a8443a') => { ctx.fillStyle = color; ctx.strokeStyle = TINTA; ctx.lineWidth = s * 0.05; ctx.fillRect(x - s / 2, y - s, s, s); ctx.strokeRect(x - s / 2, y - s, s, s); ctx.beginPath(); ctx.moveTo(x - s * 0.62, y - s); ctx.lineTo(x, y - s * 1.55); ctx.lineTo(x + s * 0.62, y - s); ctx.closePath(); ctx.fillStyle = techo; ctx.fill(); ctx.stroke() }
const persona = (ctx, x, y, s, color = '#3a8ad8') => { ctx.fillStyle = color; ctx.strokeStyle = TINTA; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.roundRect(x - s * 0.32, y - s * 0.9, s * 0.64, s * 0.9, s * 0.2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - s * 1.15, s * 0.28, 0, 7); ctx.fillStyle = '#f0c8a8'; ctx.fill(); ctx.stroke() }
const flecha = (ctx, x1, y1, x2, y2, color, w) => { ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * w, y2 + Math.sin(a) * w); ctx.lineTo(x2 + Math.cos(a + 2.4) * w * 3, y2 + Math.sin(a + 2.4) * w * 3); ctx.lineTo(x2 + Math.cos(a - 2.4) * w * 3, y2 + Math.sin(a - 2.4) * w * 3); ctx.fill() }
const tele = (ctx, x, y, w, dib) => { ctx.fillStyle = '#1a1a22'; ctx.strokeStyle = TINTA; ctx.lineWidth = w * 0.02; ctx.beginPath(); ctx.roundRect(x - w / 2, y - w * 0.32, w, w * 0.64, w * 0.04); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.rect(x - w * 0.46, y - w * 0.28, w * 0.92, w * 0.56); ctx.clip(); dib(x, y, w); ctx.restore() }
export const INSERTOS = {
  rebobina: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#2a2a5a', '#5a2a5a', t); const n = Math.max(1, Math.round(40 - 39 * suave(cl(u / 1.6)))); texto(ctx, '◀◀', W / 2, H * 0.42, H * 0.22, '#ffffff'); texto(ctx, `DÍA ${n}`, W / 2, H * 0.66, H * 0.12, '#ffd23a') },
  ajedrez: (ctx, W, H, u, t, final = false) => {
    fondo(ctx, W, H, '#3a2a1a', '#6a4a2a', t); const s = H * 0.075, x0 = W / 2 - s * 4, y0 = H * 0.22
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = (i + j) % 2 ? '#7a4a2a' : '#f2dcb0'; ctx.fillRect(x0 + j * s, y0 + i * s, s, s) }
    ctx.strokeStyle = TINTA; ctx.lineWidth = 6; ctx.strokeRect(x0, y0, s * 8, s * 8)
    const n = final ? 64 : Math.min(8, 1 + Math.floor(u * 2.4))
    for (let k = 0; k < n; k++) { const i = 7 - Math.floor(k / 8), j = k % 8, g = Math.min(12, 2 ** Math.min(k, 3)); for (let q = 0; q < g; q++) { ctx.beginPath(); ctx.ellipse(x0 + j * s + s * (0.3 + 0.4 * ((q * 37) % 10) / 10), y0 + i * s + s * (0.3 + 0.4 * ((q * 71) % 10) / 10), s * 0.06, s * 0.1, q, 0, 7); ctx.fillStyle = '#e0a830'; ctx.fill() } }
    if (final) { const k = suave(cl(u / 1.5)); ctx.beginPath(); ctx.ellipse(x0 + s * 7.5, y0 + s * 0.6 - k * H * 0.05, s * (0.5 + k * 2.2), s * (0.4 + k * 1.6), 0, 0, 7); ctx.fillStyle = '#e8b030'; ctx.fill(); ctx.strokeStyle = TINTA; ctx.stroke(); texto(ctx, '18.446.744.073.709.551.615 GRANOS', W / 2, H * 0.9, H * 0.055, '#ffd23a') }
  },
  ajedrez2: (ctx, W, H, u, t) => INSERTOS.ajedrez(ctx, W, H, u, t, true),
  estanque: (ctx, W, H, u, t, frac = 1) => {
    fondo(ctx, W, H, '#1a5a6a', '#1a3a5a', t); const r = H * 0.3, k = frac * suave(cl(u / 1.2)), cx = W / 2, cy = H * 0.56
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r, 0, 0, 7); ctx.fillStyle = '#3a8ad8'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = TINTA; ctx.stroke()
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r, 0, 0, 7); ctx.clip(); ctx.beginPath(); ctx.rect(cx - r * 1.6, cy - r, r * 3.2 * k, r * 2); ctx.clip(); for (let i = 0; i < 120; i++) { ctx.beginPath(); ctx.arc(cx - r * 1.6 + ((i * 0.618) % 1) * r * 3.2, cy - r + ((i * 0.381) % 1) * r * 2, r * 0.16, 0, 7); ctx.fillStyle = i % 2 ? '#5ab04a' : '#3a9a3a'; ctx.fill() } ctx.restore()
  },
  estanque2: (ctx, W, H, u, t) => INSERTOS.estanque(ctx, W, H, u, t, 0.5),
  papel: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#0a1030', '#2a2a6a', t); for (let i = 0; i < 80; i++) { ctx.beginPath(); ctx.arc((i * 397) % W, (i * 211) % H, 2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill() } const k = suave(cl(u / 2)); ctx.beginPath(); ctx.arc(W * 0.7, H * 0.25, H * 0.1, 0, 7); ctx.fillStyle = '#d8d8d0'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = TINTA; ctx.stroke(); const top = H * 0.95 - k * H * 0.62; ctx.fillStyle = '#fffaf0'; ctx.fillRect(W * 0.3, top, W * 0.08, H * 0.95 - top); ctx.strokeRect(W * 0.3, top, W * 0.08, H * 0.95 - top); texto(ctx, `${Math.round(k * 42)} DOBLECES`, W * 0.34, Math.max(H * 0.3, top - H * 0.05), H * 0.05, '#ffd23a') },
  vecinos: (ctx, W, H, u, t, quiebra = false) => { fondo(ctx, W, H, '#5aa8e0', '#a8d8ff', t); for (let i = 0; i < 5; i++) { const x = W * (0.18 + i * 0.16), y = H * 0.8; casita(ctx, x, y, H * 0.2, ['#f2b230', '#e87aa0', '#6ab04a', '#8fd8ff', '#f2dcb0'][i]); if (i === 2) texto(ctx, '$$$', x, y - H * 0.42, H * 0.08, '#2f9a5a'); else if (quiebra && u > 0.4 + i * 0.15) flecha(ctx, x, y - H * 0.52, x, y - H * 0.36, '#d8322c', H * 0.012) } },
  vecinos2: (ctx, W, H, u, t) => INSERTOS.vecinos(ctx, W, H, u, t, true),
  serie: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#1a4a2a', '#2a6a3a', t); billete(ctx, W / 2, H * 0.55, W * 0.55, '#7ac08a', 'AB 123456', u > 0.6) },
  lupa: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#2a1a4a', '#4a2a6a', t); billete(ctx, W / 2, H * 0.58, W * 0.5); const x = W * (0.35 + 0.3 * (0.5 + 0.5 * Math.sin(u * 1.4))), y = H * 0.55; ctx.beginPath(); ctx.arc(x, y, H * 0.13, 0, 7); ctx.fillStyle = 'rgba(200,240,255,0.35)'; ctx.fill(); ctx.lineWidth = H * 0.02; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + H * 0.09, y + H * 0.09); ctx.lineTo(x + H * 0.2, y + H * 0.2); ctx.lineWidth = H * 0.035; ctx.stroke() },
  noticia: (ctx, W, H, u, t, s = 'ÚLTIMA HORA') => { fondo(ctx, W, H, '#1a1a2a', '#2a2a4a', t); tele(ctx, W / 2, H * 0.56, W * 0.6, (x, y, w) => { ctx.fillStyle = '#2a4a8a'; ctx.fillRect(x - w / 2, y - w * 0.3, w, w * 0.6); billete(ctx, x - w * 0.15, y - w * 0.05, w * 0.3); billete(ctx, x + w * 0.12, y - w * 0.02, w * 0.3); ctx.fillStyle = '#d8322c'; ctx.fillRect(x - w / 2, y + w * 0.17, w, w * 0.1); texto(ctx, s, x + w * 0.1 - ((t * 120) % (w * 0.6)), y + w * 0.22, w * 0.055, '#ffffff', { borde: 0 }) }) },
  comunicado: (ctx, W, H, u, t) => INSERTOS.noticia(ctx, W, H, u, t, 'COMUNICADO OFICIAL'),
  inflacion: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#5a2a1a', '#8a3a2a', t); const k = suave(cl(u / 1.5)); for (let i = 0; i < 3 + k * 14; i++) billete(ctx, W * 0.3 + (i % 4) * 12, H * 0.8 - i * H * 0.03, W * 0.22); ctx.beginPath(); ctx.ellipse(W * 0.7, H * 0.74, W * 0.09, H * 0.07, 0, 0, 7); ctx.fillStyle = '#d89a4a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = TINTA; ctx.stroke(); texto(ctx, `$${Math.round(1000 + k * 4000).toLocaleString('es-CO')}`, W * 0.7, H * 0.54, H * 0.09, '#ffd23a'); flecha(ctx, W * 0.84, H * 0.72, W * 0.84, H * 0.47, '#ff5a5a', H * 0.014) },
  hungria: (ctx, W, H, u, t, reloj = false) => { fondo(ctx, W, H, '#2a2a3a', '#4a2a3a', t); const x0 = W * 0.2, y0 = H * 0.86, w = W * 0.6, h = H * 0.58, k = suave(cl(u / 1.6)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 60 * k; i++) { const q = i / 60; ctx.lineTo(x0 + q * w, y0 - h * (2 ** (q * 10) - 1) / 1023) } ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 12; ctx.stroke(); if (reloj) { ctx.beginPath(); ctx.arc(W * 0.35, H * 0.42, H * 0.12, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.stroke(); texto(ctx, '15 H', W * 0.35, H * 0.42, H * 0.07, '#d8322c', { borde: 0 }) } },
  hungria2: (ctx, W, H, u, t) => INSERTOS.hungria(ctx, W, H, u, t, true),
  estufa: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#3a2a1a', '#5a3a1a', t); ctx.fillStyle = '#2a2a30'; ctx.strokeStyle = TINTA; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(W * 0.34, H * 0.35, W * 0.32, H * 0.5, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(W * 0.4, H * 0.52, W * 0.2, H * 0.22); for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - k; billete(ctx, W * (0.44 + (i % 3) * 0.06), H * (0.66 - k * 0.2), W * 0.1, '#c8a878'); ctx.restore() } for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(W * (0.41 + i * 0.03), H * 0.74); ctx.quadraticCurveTo(W * (0.42 + i * 0.03), H * (0.6 - 0.04 * Math.sin(t * 9 + i)), W * (0.43 + i * 0.03), H * 0.74); ctx.fillStyle = '#ffd23a'; ctx.fill() } },
  india: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#3a1a4a', '#6a2a5a', t); billete(ctx, W / 2, H * 0.57, W * 0.5, '#c8b0e0', 'SERIE 500'); if (u > 0.5) { const k = suave(cl((u - 0.5) * 4)); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = H * 0.04; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * 0.28, H * 0.32); ctx.lineTo(W * (0.28 + 0.44 * k), H * (0.32 + 0.5 * k)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.32); ctx.lineTo(W * (0.72 - 0.44 * k), H * (0.32 + 0.5 * k)); ctx.stroke() } },
  filas: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#c86a2a', '#e8a04a', t); casita(ctx, W * 0.85, H * 0.84, H * 0.32, '#eef2f6', '#1e4a8a'); for (let i = 0; i < 14; i++) persona(ctx, W * (0.72 - i * 0.05), H * 0.84 + Math.sin(t * 3 + i) * 2, H * 0.12, ['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a', '#b05ad0'][i % 5]) },
  piso: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#3a3a4a', '#5a5a6a', t); ctx.fillStyle = '#b8b0a0'; ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.fillRect(W * 0.15, H * 0.64, W * 0.7, H * 0.08); ctx.strokeRect(W * 0.15, H * 0.64, W * 0.7, H * 0.08); for (let i = 0; i < 5; i++) flecha(ctx, W * (0.22 + i * 0.14), H * 0.3, W * (0.22 + i * 0.14), H * 0.56, '#ffd23a', H * 0.012); if (u > 1) { ctx.strokeStyle = '#d8322c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W * 0.48, H * 0.64); ctx.lineTo(W * 0.5, H * 0.68); ctx.lineTo(W * 0.47, H * 0.72); ctx.stroke() } },
  central: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#1e3a6a', '#3a5a8a', t); const x = W / 2, y = H * 0.86, w = W * 0.5; ctx.fillStyle = '#eef2f6'; ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y - H * 0.45); ctx.lineTo(x, y - H * 0.62); ctx.lineTo(x + w * 0.55, y - H * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(x - w / 2, y - H * 0.45, w, H * 0.45); ctx.strokeRect(x - w / 2, y - H * 0.45, w, H * 0.45); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#c8d0d8'; ctx.fillRect(x - w * 0.43 + i * w * 0.17, y - H * 0.4, w * 0.06, H * 0.4) } },
  tiritas: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#2a4a2a', '#4a6a3a', t); billete(ctx, W / 2, H * 0.28 + ((t * 40) % (H * 0.08)), W * 0.22); ctx.fillStyle = '#4a4a52'; ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(W * 0.35, H * 0.32, W * 0.3, H * 0.22, 14); ctx.fill(); ctx.stroke(); for (let i = 0; i < 16; i++) { const k = (t * 0.6 + i / 16) % 1; ctx.fillStyle = i % 2 ? '#7ac08a' : '#5aa06a'; ctx.fillRect(W * (0.37 + i * 0.016), H * 0.54 + k * H * 0.36, W * 0.008, H * 0.08) } },
  piramide: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#4a3a1a', '#7a5a2a', t); [1, 6, 36, 216, 1296].forEach((n, i) => { if (u < i * 0.5) return; const y = H * (0.3 + i * 0.13), m = Math.min(n, 26), s = Math.min(H * 0.05, W * 0.7 / m / 2); for (let j = 0; j < m; j++) persona(ctx, W / 2 + (j - (m - 1) / 2) * s * 2, y, s * 1.4, ['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a'][i % 4]); texto(ctx, n.toLocaleString('es-CO'), W * 0.9, y - s, H * 0.045, '#fff') }) },
  siguiente: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#2a1a4a', '#1a1a3a', t); texto(ctx, '?', W / 2, H * 0.52 + Math.sin(t * 2) * 10, H * 0.45, '#ffd23a', { borde: 0.08 }) },
}

// ------------------------------------------------------------------ pantallas (celular en la mano y tele del depa)
function pantallaCel(tx, modo, u) {
  const c = tx.userData.c, w = 256, h = 512
  if (modo === 'calc') {
    c.fillStyle = '#20242c'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe8a8'; c.fillRect(16, 30, w - 32, 110)
    const n = u < 0.5 ? '2 × 2 × 2' : u < 1.2 ? '× 2 × 2 × 2…' : '= ¡MUCHO!'; ajusta(c, n, 40, w - 50); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#1a2a1a'; c.fillText(n, w - 28, 88)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = j === 2 && i === 3 ? '#ff9a3a' : '#e8e8e8'; c.beginPath(); c.roundRect(22 + j * 74, 170 + i * 80, 62, 62, 12); c.fill() }
  } else {
    const [t1, t2, t3, col] = modo; c.fillStyle = '#f6f4f0'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 96)
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; ajusta(c, t1, 34, w - 24); c.fillText(t1, w / 2, 50)
    c.fillStyle = col; ajusta(c, t2, 96, w - 24); c.fillText(t2, w / 2, 260 + 10 * (1 - suave(cl(u * 4))))
    c.fillStyle = '#2a2a40'; ajusta(c, t3, 26, w - 28); c.fillText(t3, w / 2, 450)
  }
  tx.needsUpdate = true
}
function teleTx(tx, modo, t) {
  const c = tx.userData.c, w = 256, h = 144
  if (modo === 'noticia' || modo === 'comunicado') { c.fillStyle = '#2a4a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f5f0'; c.beginPath(); c.arc(80, 60, 26, 0, 7); c.fill(); c.fillStyle = '#d8322c'; c.fillRect(0, 104, w, 40); c.font = '20px "Anton"'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(modo === 'noticia' ? '¿BILLETES GEMELOS?' : 'SIN VALOR LEGAL', 12 - ((t * 30) % 60), 124) }
  else { c.fillStyle = '#1a2030'; c.fillRect(0, 0, w, h) }
  tx.needsUpdate = true
}

const llano = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const fmt = (n) => '$' + Math.round(n).toLocaleString('es-CO')
function rnd(i, j) { let s = (i * 7919 + j * 104729 + 17) % 2147483647; s = (s * 16807) % 2147483647; s = (s * 16807) % 2147483647; return s / 2147483647 }

/** Arma la escena. DATOS: las líneas. o: { etiqueta, colores: { palabra: color }, dinero: (día) => monto } */
export function narrador(DATOS, o = {}) {
  const COLOR = o.colores ?? {}, planes = new Map(), EL = { ...ELENCO, ...(o.elenco ?? {}) }, INS = { ...INSERTOS, ...(o.insertos ?? {}) }
  // o.sets = { clave: { x, marcas, centro, crea(scene, x) → objeto, luz?(v) → [hemi, int, dir, int, niebla], cada?(set, v, t, env) } }: escenarios propios del episodio
  const SETS = o.sets ?? {}
  // camas donde un personaje puede estar acostado: cab = cabeza (borde de la cama que mira a la cámara), dir = de la cabeza a los pies, cam/mira = toma lateral
  const CAMAS = { depa: { cab: [D - 7.25, 0.95, -2.78], dir: [1, 0], cam: [D - 6.2, 1.55, 0.4], mira: [D - 6.4, 0.95, -2.8], color: '#4a7ad0' }, ...(o.camas ?? {}) }
  for (const [k, d] of Object.entries(SETS)) if (d.cama) CAMAS[k] = d.cama
; for (const [k, d] of Object.entries(SETS)) { SALAS[k] = d.x; MARCAS[k] = d.marcas; CENTRO[k] = d.centro }
  // los cortes y los planos de una línea (una vez, con las palabras de la voz)
  function plan(env) {
    if (planes.has(env.index)) return planes.get(env.index)
    const i = env.index, v = DATOS[i], ws = env.words, dur = env.dur, cortes = [0]
    let t = 0
    for (;;) { const obj = t + 1.5 + rnd(i, cortes.length) * 1.1; const w = ws.find((x) => x.start - 0.06 >= obj - 0.25 && x.start - 0.06 > t + 1.2); if (!w || w.start > dur - 0.9 || v.ins) break; t = w.start - 0.06; cortes.push(t) }
    const antes = DATOS[i - 1], nuevoLugar = !antes || antes.lugar !== v.lugar || !!antes.ins
    const ps = Object.keys(v.pers ?? {}), habla = v.quien !== 'N' && ps.includes(v.quien) ? v.quien : ps.includes('S') ? 'S' : ps[0]
    const ultimo = null, tomas = []   // nada depende de la línea anterior: cada página del render (piezas de 10 s) planea igual (antes: plano relámpago al empezar cada pieza)
    cortes.forEach((ini, n) => {
      let tm
      if (v.ins) tm = { ini, tipo: 'ins' }
      else if (v.cel && !ps.includes('S')) tm = { ini, tipo: 'cel2d' }
      else if (v.cel && (n === cortes.length - 1)) tm = { ini, tipo: 'pov' }
      else if (!ps.length) tm = { ini, tipo: 'vacio', a: (n % 2 ? 1 : -1) * (22 + rnd(i, n) * 18) }
      else if (n === 0 && nuevoLugar) tm = { ini, tipo: 'ancho', foco: habla, a: (rnd(i, 9) - 0.5) * 40 }
      else {
        const visible = v.mano || (v.accion && Object.values(v.accion).some((x) => x !== 'acostado'))   // objeto en la mano o acción: plano que muestre el cuerpo
        const pool = visible ? (ps.length > 1 ? ['med', 'dos', 'med', 'ancho'] : ['med', 'med', 'ancho']) : ps.length > 1 ? ['cu', 'med', 'ots', 'dos', 'cu', 'bajo', 'med', 'ots', 'ancho'] : ['cu', 'med', 'bajo', 'cu', 'med', 'ancho']
        const prev = n ? tomas[n - 1].tipo : ultimo; let tipo, k = 0
        const cerca = (x) => x === 'cu' || x === 'bajo' || (visible && x === 'med'), quiere = n === 0 || n === cortes.length - 1 ? (i % 2 === 1) : null   // líneas impares empiezan y terminan cerca, pares lejos: entre dos líneas nunca quedan dos tomas del mismo tamaño
        const sirve = (x) => quiere === null || !pool.some((y) => cerca(y) === quiere) || cerca(x) === quiere
        do { tipo = pool[Math.floor(rnd(i, n * 31 + k) * pool.length)]; k++ } while ((tipo === prev || (visible && ['med', 'dos'].includes(tipo) && ['med', 'dos'].includes(prev)) || (['cu', 'bajo'].includes(tipo) && ['cu', 'bajo'].includes(prev)) || !sirve(tipo)) && k < 40)   // con los dos juntos, med y dos se ven iguales
        const otro = ps.find((x) => x !== habla), hace = [...Object.keys(v.accion ?? {}), ...Object.keys(v.mano ?? {})].find((k) => k !== 'S' && ps.includes(k))   // quien ríe o lleva algo va al centro
        const foco = hace && tipo !== 'ancho' ? hace : (tipo === 'cu' || tipo === 'bajo') && v.quien === 'N' && otro && n % 2 ? otro : habla
        let ang = (rnd(i, n * 7 + 3) - 0.5) * (tipo === 'alto' ? 120 : 64); const pt = n ? tomas[n - 1] : null
        if (pt && pt.foco === foco && Number.isFinite(pt.a)) ang = -Math.sign(pt.a || 1) * Math.max(20, Math.abs(ang))
        else if (!pt) ang = (i % 2 ? 1 : -1) * Math.max(20, Math.abs(ang))   // al empezar línea, lados alternados   // mismo personaje: la toma nueva cambia de lado (sin salto de corte)
        if (n && n === cortes.length - 1) { ang = (i % 2 ? 1 : -1) * Math.max(20, Math.abs(ang)); if (pt && pt.foco === foco && Math.sign(pt.a) === Math.sign(ang)) return }   // la última toma queda del lado contrario a la primera de la línea siguiente; si quedaría igual a la anterior, sigue la anterior (sin corte)
        tm = { ini, tipo, foco, a: ang, whip: 0, of: Math.sign(ang || 1) }   // el lado de la cámara decide el tercio: cambiar de lado mueve al personaje de tercio
      }
      tomas.push(tm)
    })
    const r = { tomas }; planes.set(i, r); return r
  }
  // sin marca propia: al lado del centro, nunca encima de Sticky
  const marca = (lugar, k) => (MARCAS[lugar] ?? MARCAS.calle)[k] ?? (CENTRO[lugar] ? [CENTRO[lugar][0] + 1.5 * (k.charCodeAt(0) % 2 ? 1 : -1), CENTRO[lugar][1] + 0.1] : CENTRO[lugar])

  return {
    async create({ scene, camera }) {
      for (const u of ['/cine/fuentes/Anton-Regular.ttf', '/fonts/Anton-Regular.ttf']) try { const f = new FontFace('Anton', `url(${u})`); await f.load(); document.fonts.add(f); break } catch { }
      camera.far = 900; camera.near = Math.max(camera.near, 0.08); camera.updateProjectionMatrix()
      const antes = new Set(scene.children), S = { b: barrio(scene) }; S.calle = scene.children.filter((x) => !antes.has(x) && !x.isLight); S.luz = sol(scene)
      S.dp = depa(scene); S.dp.obj.position.x = D; S.dp.obj.userData.solido = 'mueble del depa'; S.dp.silla.userData.solido = 'silla'; S.dp.sofa.userData.solido = 'sofá'; S.dp.reloj.obj.visible = false; S.dp.escribe(...(o.pizarra ? o.pizarra({}) : ['MI DINERO', '× 2']))
      S.salas = {}; for (const [k, x] of Object.entries(SALAS)) S.salas[k] = SETS[k] ? SETS[k].crea(scene, x) : sala(scene, x, k)
      scene.background = new T.Color('#f3d8c8'); scene.fog = new T.Fog('#f2d4c4', 70, 320)
      S.pj = {}; for (const [k, [, d]] of Object.entries(EL)) { S.pj[k] = recorte(T, d); scene.add(S.pj[k].obj) }
      if (o.viejo) { S.viejo = recorte(T, { ...STICKY, nombre: 'sticky_viejo', ...(o.viejo === true ? { pelo: 'puntas', pelo_color: '#d4d4da' } : o.viejo) }); scene.add(S.viejo.obj) }   // o.viejo: true (canas) o un def parcial (p. ej. corbata)
      S.gente = [0, 1, 2, 3, 4, 5].map((i) => { const p = recorte(T, extra(i + 3)); scene.add(p.obj); return p })
      S.montana = montana(scene, [D - 1.4, 0.4]); S.evid = montana(scene, [1200 - 3.0, -3.6]); S.lluvia = lluviaBilletes(scene)
      S.patrulla = carro('#f4f6f8', 0); scene.add(S.patrulla); S.patrulla.userData.solido = 'patrulla'
      S.giro = [caja(S.patrulla, 0.35, 0.16, 0.3, '#ff2a2a', 0.3, 1.55, 0, { borde: false }), caja(S.patrulla, 0.35, 0.16, 0.3, '#2a5aff', -0.3, 1.55, 0, { borde: false })]
      const cel = new T.Group(); scene.add(cel); cel.visible = false; cel.userData.noSolido = true   // celular pegado a la cámara: no es un mueble
      cel.add(new T.Mesh(new T.BoxGeometry(0.12, 0.23, 0.012), new T.MeshBasicMaterial({ color: '#1a1a20' })))
      const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 512; const ptx = new T.CanvasTexture(c2); ptx.colorSpace = T.SRGBColorSpace; ptx.userData.c = c2.getContext('2d')
      const pant = new T.Mesh(new T.PlaneGeometry(0.105, 0.21), new T.MeshBasicMaterial({ map: ptx })); pant.position.z = 0.0065; cel.add(pant)
      const mano = new T.Mesh(new T.SphereGeometry(0.05, 20, 14), new T.MeshToonMaterial({ color: '#f7f5f0' })); mano.scale.set(1.2, 1.5, 0.8); mano.position.set(0.06, -0.115, -0.02); cel.add(mano)
      mano.add(new T.Mesh(new T.SphereGeometry(0.054, 20, 14), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })))
      const manga = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.35, 16), new T.MeshToonMaterial({ color: '#1f2b5c' })); manga.position.set(0.09, -0.26, -0.06); manga.rotation.z = 0.35; manga.rotation.x = 0.5; cel.add(manga)
      Object.assign(S, { cel, ptx, pant })
      S.cobija = new T.Mesh(new T.CapsuleGeometry(0.5, 1, 6, 16).rotateZ(Math.PI / 2), new T.MeshToonMaterial({ color: '#4a7ad0' })); S.cobija.visible = false; scene.add(S.cobija)
      S.cobija.add(new T.Mesh(new T.CapsuleGeometry(0.52, 1, 6, 16).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })))
      const cz = document.createElement('canvas'); cz.width = cz.height = 128; const gz = cz.getContext('2d'); gz.font = 'bold 110px Anton, sans-serif'; gz.textAlign = 'center'; gz.lineWidth = 12; gz.strokeStyle = '#241a17'; gz.strokeText('Z', 64, 108); gz.fillStyle = '#ffffff'; gz.fillText('Z', 64, 108)
      const tz = new T.CanvasTexture(cz); tz.colorSpace = T.SRGBColorSpace; S.zetas = [0, 1, 2].map(() => { const z = new T.Sprite(new T.SpriteMaterial({ map: tz, transparent: true, depthWrite: false })); z.visible = false; scene.add(z); return z })
      try { S.boca = await (await fetch('voice/mouth.json')).json() } catch { S.boca = null }
      return S
    },
    update(env) {
      const { camera, state: S } = env, v = DATOS[env.index], P = plan(env), t = env.globalT
      let n = 0; P.tomas.forEach((x, j) => { if (env.raw >= x.ini - 1e-4) n = j })
      const tm = P.tomas[n], fin = P.tomas[n + 1]?.ini ?? env.dur, u = env.raw - tm.ini, p = cl(u / Math.max(0.1, fin - tm.ini))
      sonidos(env, { toma: { sfx: sonidosDe(n, tm, v) }, n, ini: tm.ini }); S.q = { tm, n, u }
      if (tm.tipo === 'ins' || tm.tipo === 'cel2d') { camera.position.set(0, 500, 0); camera.lookAt(0, 600, 0); camera.updateMatrixWorld(true); S.inserto = tm.tipo; return }
      S.inserto = null
      const lugar = v.lugar, ps = Object.keys(v.pers ?? {}), pos = {}
      ps.forEach((k) => (pos[k] = marca(lugar, k)))
      const din = (lugar === 'cuarto' || lugar === 'depa') ? v.din ?? 0 : 0, enterrado = din >= 0.95 && ps.includes('S')
      const foco = pos[tm.foco] ?? CENTRO[lugar] ?? [0, A], detras = foco[1] < -3, s = enterrado || detras ? -0.25 : 0
      if ((enterrado || detras) && ['bajo', 'ots', 'dos'].includes(tm.tipo)) tm.tipo = enterrado ? 'med' : 'cu'
      let c
      if (tm.tipo === 'pov') c = pov(pos.S ?? foco)
      else if (tm.tipo === 'vacio') c = PLANOS.med(lugar === 'comisaria' ? [1200 - 2.6, -2.4] : CENTRO[lugar], tm.a, 0)
      else if (tm.tipo === 'dos') { const [a, b] = ps.slice(0, 2).map((k) => pos[k]); c = dos(a, b, tm.a * 0.6) }
      else if (tm.tipo === 'ots') c = ots(foco, pos[ps.find((k) => k !== tm.foco)], s)
      else if (tm.tipo === 'ancho' && lugar !== 'calle') c = PLANOS.ancho(CENTRO[lugar], tm.a * 0.6)
      else c = PLANOS[tm.tipo](foco, tm.a, s, tm.of ?? 0)
      const cen0 = ps.length ? ps.reduce((q, k) => q + (pos[k]?.[0] ?? 0), 0) / ps.length : 0
      const acost = ps.filter((k) => v.accion?.[k] === 'acostado' && CAMAS[lugar])
      if (acost.length && !['pov'].includes(tm.tipo)) {
        const cm = CAMAS[lugar], hd = cm.cab, cerca = tm.tipo === 'cu' || tm.tipo === 'bajo', fw0 = [cm.cam[0] - hd[0], cm.cam[2] - hd[2]], fn = Math.hypot(...fw0), hc = [hd[0] + cm.dir[0] * 0.28, hd[1] + 0.02, hd[2] + cm.dir[1] * 0.28], d0 = cerca ? cm.cam.map((x, j) => x + (cm.mira[j] - x) * 0.22) : cm.cam, vw = [cm.mira[0] - cm.cam[0], cm.mira[2] - cm.cam[2]], vn = Math.hypot(...vw), sl = (tm.of || 1) * (cerca ? 0.8 : 0.7) * (cerca && tm.of < 0 ? 1.4 : 1) * (tm.tipo === 'ancho' ? 1.6 : 1), de = [d0[0] - vw[1] / vn * sl, d0[1] + (tm.tipo === 'ancho' ? 0.5 : cerca ? 0.55 : 0), d0[2] + vw[0] / vn * sl]   /* cada corte cambia de lado: sin saltos */   /* de cerca: el mismo ángulo de la toma lateral, más cerca (otro ángulo dejaba la cara de canto) */
        const mi = cerca ? [cm.mira[0], cm.mira[1] + 0.18, cm.mira[2]] : cm.mira   /* de cerca, la cabeza entera en cuadro */
        c = { de, a: de.map((x, j) => x + (mi[j] - x) * 0.04), mira: mi, fov: cerca ? 34 : 42 }
      }
      const desm = ps.find((k) => v.accion?.[k] === 'desmayado' || (v.accion?.[k] === 'acostado' && !CAMAS[lugar]))
      if (desm && !['pov'].includes(tm.tipo)) {   // alguien tirado en el piso: la cámara baja y lo encuadra entero
        const lado = ps.length > 1 && pos[desm][0] > cen0 ? 1 : -1, cx = pos[desm][0] - lado * 0.86, cz = pos[desm][1], cerca = tm.tipo === 'cu' || tm.tipo === 'bajo'
        const sg = tm.of || 1, de = cerca ? [cx + 0.3 * sg, 1.05, cz + 1.9] : tm.tipo === 'ancho' ? [cx + 1.6 * sg, 2.6, cz + 4.6] : tm.tipo === 'dos' || tm.tipo === 'ots' ? [cx - 1.2 * sg, 1.25, cz + 2.4] : [cx + 0.6 * sg, 1.7, cz + 3.4]   /* cada tamaño de toma con su encuadre: dos cortes seguidos nunca quedan iguales */
        c = { de, a: de, mira: [cx, ps.length > 1 ? 0.5 : 0.2, cz], fov: cerca ? 40 : 48 }   /* con alguien de pie al lado, mirar más alto para no cortarle la cabeza */
      }
      if (v.fx === 'temblor') { const k = Math.max(0.15, 1 - u * 1.2); c.de = c.de.map((x, j) => x + Math.sin(t * (41 + j * 7)) * 0.05 * k); c.a = c.a.map((x, j) => x + Math.sin(t * (37 + j * 5)) * 0.05 * k) }
      camara(camera, c, p, t)
      camera.position.x += Math.sin(t * 1.7) * 0.012; camera.position.y += Math.sin(t * 2.3 + 1) * 0.01
      const cs = SETS[lugar]?.camara?.(S.salas[lugar], camera, v, tm, p, t, env)   // el set puede mover la cámara en tomas suyas (un techo, el agua, una estatua): devuelve adónde mira
      if (cs) c.mira = cs
      else if (env.H > env.W && c.mira?.length === 3) { const m = new T.Vector3(...c.mira), dv = camera.getWorldDirection(new T.Vector3()); camera.position.addScaledVector(dv, -camera.position.distanceTo(m) * 0.55) }   // Short vertical: la toma se aleja para que quepa lo mismo de ancho
      sacaCamara(env.scene, camera, c.mira, S)   // nunca dentro de un mueble, pared o escritorio: se adelanta hacia lo que mira
      if (tm.whip && u < 0.24) camera.rotateY(tm.whip * 0.75 * (1 - suave(u / 0.24)) ** 2)
      if (v.fx === 'zoom' && n === 0) { camera.fov = c.fov * (1 + 0.45 * (1 - suave(cl(u / 0.6)))); camera.updateProjectionMatrix() }
      camera.updateMatrixWorld(true)
      // luz
      const interior = lugar !== 'calle', noche = v.fx === 'noche'
      S.calle.forEach((x) => (x.visible = !interior))
      const cx = interior ? (lugar === 'depa' || lugar === 'cuarto' ? D : SALAS[lugar]) : camera.position.x
      S.luz.en(cx + 1, interior ? -1 : Math.min(camera.position.z, 0) - 4)
      const [hc, hi, dc, di, cielo] = noche ? ['#6a7ac0', 1.0, '#a8b8ff', 0.8, '#1a2350'] : v.fx === 'lluvia' ? ['#b8c0d8', 1.1, '#d0d8e8', 1.3, '#a8b0c0'] : interior ? ['#fff0d8', 1.4, '#fff0d8', 1.9, '#f3d6a4'] : ['#e8e0ff', 1.25, '#fff0d8', 2.4, '#f2d4c4']
      const lz = SETS[lugar]?.luz?.(v); if (lz) { S.luz.h.color.set(lz[0]); S.luz.h.intensity = lz[1]; S.luz.d.color.set(lz[2]); S.luz.d.intensity = lz[3]; env.scene.fog.color.set(lz[4]) } else { S.luz.h.color.set(hc); S.luz.h.intensity = hi; S.luz.d.color.set(dc); S.luz.d.intensity = di; env.scene.fog.color.set(cielo) }
      for (const [k, d] of Object.entries(SETS)) d.cada?.(S.salas[k], v, t, env, lugar === k)
      S.b.trafico(t, camera); S.b.cielo_en(camera)
      if (v.d !== S.pizD) { S.pizD = v.d; S.dp.escribe(...(o.pizarra ? o.pizarra(v) : [v.d ? `DÍA ${v.d}` : 'MI DINERO', '× 2'])) } S.dp.estado({ n_tazas: 0, hora: [noche ? 23 : 9, (t * 8) % 60], suena: 0, lampara: noche, t }); teleTx(S.dp.tv, v.tele ?? 'off', t)
      const au = S.salas.aula, pz = (o.pizarra2 ? o.pizarra2(v) : ['', '']).join('|'); if (au.pizT !== pz) { au.pizT = pz; const c = au.piz.userData.c, [a1, a2] = pz.split('|'); c.fillStyle = '#2f5a3e'; c.fillRect(0, 0, 512, 200); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(20, 150, 140, 12); texto(c, a1, 256, 62, 52, '#f4f4ee', { borde: 0 }); texto(c, a2, 256, 140, 44, '#ffe27a', { borde: 0 }); au.piz.needsUpdate = true }
      const sf = S.salas.casa_mama; sf.fiesta.visible = !!v.fiesta; sf.llamas.forEach((q, j) => { q.visible = !v.sopla; q.scale.setScalar(1 + 0.25 * Math.sin(t * 17 + j)) })
      const sb = S.salas.banco; sb.luzM.material.color.set(v.maquina === 2 && Math.sin(t * 18) > 0 ? '#ff3a3a' : '#40ff80'); sb.maletas.visible = lugar === 'banco' && ps.includes('S')
      S.montana.pon(din, (v.d ?? 99) < 15, enterrado ? [D - 1.4, 0.4] : [D - 1.0, -2.9]); S.evid.pon(lugar === 'comisaria' ? v.din ?? 0 : 0, false)
      const cc = CENTRO[lugar] ?? [0, 0]; S.lluvia.pon(!!v.billetes, cc[0], cc[1], t)
      const sirena = v.fx === 'sirena' && !interior; S.patrulla.visible = !interior && (sirena || ps.includes('P')); S.patrulla.position.set((pos.P ?? [2, 0])[0] + 2.5, 0, Z.carril1); S.patrulla.rotation.y = Math.PI / 2
      S.giro[0].material.color.set(Math.sin(t * 12) > 0 ? '#ff2a2a' : '#5a1010'); S.giro[1].material.color.set(Math.sin(t * 12) > 0 ? '#10103a' : '#2a5aff')
      // personajes
      const f = S.boca ? S.boca.frames[Math.min(S.boca.frames.length - 1, Math.floor(t * S.boca.fps))] : null, hb = f ? f[0] : 0
      const cen = ps.length ? ps.reduce((a, k) => a + pos[k][0], 0) / ps.length : 0
      if (S.viejo) S.viejo.obj.visible = false
      S.cobija.visible = false; S.zetas.forEach((z) => (z.visible = false))
      for (let [k, pj] of Object.entries(S.pj)) {
        if (!pos[k]) { pj.obj.visible = false; continue }
        if (k === 'S' && S.viejo && v.viejo) { pj.obj.visible = false; pj = S.viejo }
        const cara = v.pers[k], hk = v.quien === k
        const ac = v.accion?.[k], AG = { come: GESTOS.come, señala: GESTOS.señala, saluda: GESTOS.saluda, cabeza: GESTOS.cabeza, brazos: GESTOS.brazos, muestra: GESTOS.muestra, rie: GESTOS.rie, grita: GESTOS.grita, corre: (u) => GESTOS.camina(u * 2.2, 34) }
        const ges0 = cara === 'explica' ? GESTOS.explica(t) : cara === 'grito' ? GESTOS.grita(t) : cara === 'feliz' && hk ? GESTOS.brazos(t * 0.6) : hk ? GESTOS.explica(t * 0.8) : cara === 'enojo' || cara === 'sospecha' ? GESTOS.cruzado() : {}
        const ges = { ...(AG[ac] ? AG[ac](t) : ges0), ...(v.mano?.[k] ? { objeto: v.mano[k] } : {}) }
        if (v.accion?.[k] === 'acostado' && CAMAS[lugar]) {
          const al = (EL[k]?.[1]?.alto ?? 1), cm = CAMAS[lugar], L = 1.72 * al, fx = cm.cab[0] + cm.dir[0] * L, fz = cm.cab[2] + cm.dir[1] * L
          const fw = [cm.mira[0] - cm.cam[0], cm.mira[2] - cm.cam[2]], der = [-fw[1], fw[0]], lado = cm.dir[0] * der[0] + cm.dir[1] * der[1] > 0 ? 1 : -1
          pj.pon(fx, fz, { y: cm.cab[1], cara, acostado: lado, mira: lado, pose: {}, habla: cara === 'dormido' ? 0 : (hk ? hb : 0), sinSombra: true }); pj.nariz?.(0); pj.dibuja(t, camera)
          const cb = S.cobija; cb.visible = true; cb.material.color.set(cm.color ?? '#4a7ad0'); cb.scale.set(0.42 * al, 0.5, 0.24); cb.rotation.y = -Math.atan2(cm.dir[1], cm.dir[0])
          const tf = [der[0] * 0.07 / Math.hypot(...der), der[1] * 0.07 / Math.hypot(...der)], cc = [fx - cm.dir[0] * 0.32 * al, fz - cm.dir[1] * 0.32 * al]
          const hacia = [cm.cam[0] - cc[0], cm.cam[2] - cc[1]], hn = Math.hypot(...hacia); cb.position.set(cc[0] + hacia[0] / hn * 0.08, cm.cab[1] + 0.05, cc[1] + hacia[1] / hn * 0.08)
          if (cara === 'dormido') S.zetas.forEach((z, j) => { const f = (t * 0.45 + j / 3) % 1; z.visible = true; z.material.opacity = Math.sin(f * Math.PI); z.scale.setScalar(0.12 + f * 0.14); z.position.set(cm.cab[0] - cm.dir[0] * 0.1 + f * 0.25, cm.cab[1] + 0.35 + f * 0.6, cm.cab[2] - cm.dir[1] * 0.1 + 0.1) })
          continue
        }
        if (ac === 'desmayado' || (ac === 'acostado' && !CAMAS[lugar])) {
          const lado = ps.length > 1 && pos[k][0] > cen ? 1 : -1
          pj.pon(pos[k][0], pos[k][1], { y: 0.02, cara: cara || 'dormido', acostado: lado, mira: lado, pose: {}, habla: 0, sinSombra: true }); pj.nariz?.(0); pj.dibuja(t, camera); continue
        }
        const sent = k === 'S' && enterrado, mira = ps.length > 1 ? (pos[k][0] <= cen ? 1 : -1) : 1
        pj.pon(pos[k][0], pos[k][1], { y: sent ? din - 1.15 : 0, mira, cara: cara === 'explica' ? 'feliz' : cara, pose: { alza: Math.abs(Math.sin(t * 1.6 + k.charCodeAt(0))) * 3, ...ges }, habla: hk ? hb : 0, parpadeo: cara !== 'dormido' && ((t * 0.9 + k.charCodeAt(0) * 0.37) % 4) < 0.12 ? 1 : 0, sinSombra: sent })
        if (!sent) aPiso(env.scene, S, pj.obj)   // los pies sobre la acera, la tarima o el piso que haya debajo, nunca hundidos
        { const aj = SETS[lugar]?.ajusta; pj.obj.userData.rev = aj ? aj(S.salas[lugar], k, pj, v, t, env) ?? null : null }   // el set acomoda a quien va en el bote, en un techo o bajo el agua
        if (pj.nariz) {   // v.nariz = {clave: cm}; crece en 0,7 s cuando cambia
          const cm = v.nariz?.[k] ?? 0, L = cm > 0 ? Math.min(2.6, 0.08 + 0.035 * Math.pow(cm, 0.8)) : 0, nzS = (S.nzS ??= {}), e = (nzS[k] ??= { de: L, a: L, t0: -9 })
          if (e.a !== L) { e.de = e.de + (e.a - e.de) * Math.min(1, (t - e.t0) / 0.7); e.a = L; e.t0 = t }
          const f = Math.min(1, (t - e.t0) / 0.7); pj.nariz(e.de + (e.a - e.de) * (f < 1 ? f * f * (3 - 2 * f) : 1))
        }
        pj.dibuja(t, camera)
      }
      const ng = lugar === 'calle' ? (v.gente ?? 0) : 0, sx = (pos.S ?? cc)[0]
      S.gente.forEach((g, j) => {
        if (interior) { g.obj.visible = false; return }
        if (j < ng) { const x = sx + (j % 2 ? 1 : -1) * (3.4 + Math.floor(j / 2) * 1.2); g.pon(x, A + 0.7 + (j % 3) * 0.35, { cara: v.billetes ? 'feliz' : 'asombro', pose: v.billetes ? GESTOS.brazos(t + j) : {}, mira: x > sx ? -1 : 1 }); aPiso(env.scene, S, g.obj); g.dibuja(t, camera); return }
        const vv = j % 2 ? -1.3 : 1.2, x = ((j * 23 + vv * t + camera.position.x + 60) % 120 + 120) % 120 + camera.position.x - 60
        g.pon(x, Z.aceraB + (j % 2 ? 0.1 : -0.6), { cara: 'normal', pose: GESTOS.camina(t * 1.3 + j), mira: vv > 0 ? 1 : -1 }); aPiso(env.scene, S, g.obj); g.dibuja(t, camera)
      })
      S.cel.visible = tm.tipo === 'pov'
      if (tm.tipo === 'pov') { pantallaCel(S.ptx, v.cel, u); S.cel.position.copy(camera.localToWorld(new T.Vector3(-0.02 + Math.sin(t * 1.3) * 0.008, -0.03 + Math.sin(t * 1.7) * 0.008, -0.85))); S.cel.scale.setScalar(2.6); S.cel.quaternion.copy(camera.quaternion); S.cel.rotateX(0.12); S.cel.rotateZ(-0.06) }
      S.pos = pos; S.enterrado = enterrado
    },
    overlay(env) {
      const { ctx, W, H, state: S } = env, v = DATOS[env.index], { tm, u, n } = S.q, t = env.globalT, cajas = []
      globalThis.FK_SCENE_CAPTIONS = true
      if (S.inserto === 'ins') { (INS[v.ins[0]] ?? INS.siguiente)(ctx, W, H, u, t, ...v.ins.slice(2)); if (v.ins[1]) cajas.push({ tipo: 'título del inserto', ...texto(ctx, v.ins[1], W / 2, H * 0.11, H * 0.08, '#ffd23a') }) }
      if (S.inserto === 'cel2d') { fondo(ctx, W, H, '#16161c', '#2a2a3a', t); const [a, b, c2] = v.cel === 'calc' ? ['', '× 2', ''] : v.cel; texto(ctx, a, W / 2, H * 0.25, H * 0.08, '#ffffff'); texto(ctx, b, W / 2, H * 0.48, H * 0.15, '#ffd23a'); texto(ctx, c2, W / 2, H * 0.66, H * 0.06, '#ffffff') }
      if (v.fx === 'brillo') { const k = 0.5 + 0.5 * Math.sin(t * 6); const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H); g.addColorStop(0, `rgba(255,220,90,${0.25 + 0.15 * k})`); g.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
      if (v.fx === 'sirena') { ctx.fillStyle = Math.sin(t * 9) > 0 ? 'rgba(255,40,40,0.12)' : 'rgba(40,80,255,0.12)'; ctx.fillRect(0, 0, W, H) }
      if (v.fx === 'lluvia' && !S.inserto) { ctx.strokeStyle = 'rgba(220,235,255,0.5)'; ctx.lineWidth = 2; for (let j = 0; j < 90; j++) { const x = (j * 137.7 + t * 300) % W, y = (j * 91.3 + t * 900) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 22); ctx.stroke() } }
      if (tm.whip && u < 0.24) { const k = 1 - u / 0.24; ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#ffffff'; for (let j = 0; j < 26; j++) { const y = ((j * 97) % 100) / 100 * H, l = W * (0.3 + ((j * 37) % 50) / 100); ctx.fillRect(((j * 53) % 100) / 100 * W - l / 2, y, l, 2 + (j % 3) * 2) } ctx.restore() }
      // contador del día
      if (o.contador && v.d != null && !S.inserto) {
        const [a, b] = o.contador(v), x = W * 0.025, y = H * 0.035, w = H * 0.36, h = H * 0.11; ctx.fillStyle = '#16161c'; ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, h * 0.18); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'contador', x, y, w, h })
        texto(ctx, a, x + w / 2, y + h * 0.24, h * 0.24, '#ffffff', { borde: 0 }); texto(ctx, b, x + w / 2, y + h * 0.66, h * 0.42, '#8dff5a', { borde: 0 })
      } else if (v.d != null && !S.inserto) {
        const x = W * 0.025, y = H * 0.035, w = H * 0.36, h = H * 0.11; ctx.fillStyle = '#16161c'; ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, h * 0.18); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'contador', x, y, w, h })
        const sm = fmt(o.dinero ? o.dinero(v.d) : 0); ctx.save(); ctx.font = `${h * 0.42}px "Anton"`; const mw = ctx.measureText(sm).width; ctx.restore()
        texto(ctx, `DÍA ${v.d}`, x + w / 2, y + h * 0.24, h * 0.24, '#ffffff', { borde: 0 }); texto(ctx, sm, x + w / 2, y + h * 0.66, h * 0.42 * Math.min(1, w * 0.9 / mw), '#8dff5a', { borde: 0 })
      }
      if (env.index === 0 && o.etiqueta && env.raw > 0.3 && !S.inserto) { const s = o.etiqueta, px = H * 0.03; ctx.font = `${px}px "Anton"`; const w = ctx.measureText(s).width + px * 1.2, x = W - w - W * 0.025, y = H * 0.035; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = px * 0.18; ctx.beginPath(); ctx.roundRect(x, y, w, px * 1.6, px * 0.35); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'etiqueta', x, y, w, h: px * 1.6 }); texto(ctx, s, x + w / 2, y + px * 0.82, px, '#111', { borde: 0 }) }
      if (v.cap && env.raw < 1.6) { const k = suave(env.raw * 5) * (1 - suave((env.raw - 1.2) * 4)); ctx.save(); ctx.globalAlpha = k; const r = texto(ctx, v.cap, W / 2, H * 0.4, H * 0.14 * (0.8 + 0.2 * k), '#ffd23a', { borde: 0.14 }); ctx.restore(); if (k > 0.05) cajas.push({ tipo: 'título del capítulo', ...r }) }
      if (v.rot && !S.inserto && n === 0) { const k = suave(u * 4), x = W * 0.05, y = H * 0.62 + (1 - k) * H * 0.05; ctx.save(); ctx.globalAlpha = k; const r1 = texto(ctx, v.rot[0], x, y, H * 0.085, '#ffd23a', { al: 'left' }), r2 = texto(ctx, v.rot[1], x, y + H * 0.075, H * 0.045, '#ffffff', { al: 'left' }); ctx.restore(); cajas.push({ tipo: 'rótulo', x, y: r1.y, w: Math.max(r1.w, r2.w), h: r2.y + r2.h - r1.y }) }
      const gv = ctx.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.05); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,0.22)'); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H)
      // subtítulos: 1-2 palabras, mayúsculas; números en amarillo y palabras clave en su color
      const ws = env.words, raw = env.raw; let i = -1; ws.forEach((w, j) => { if (raw >= w.start - 0.02) i = j })
      if (i >= 0 && raw <= ws[ws.length - 1].end + 0.3) {
        const grupos = []; let g = []
        ws.forEach((w, j) => { g.push(j); if (g.length === 2 || /[.,!?…:;]$/.test(w.word) || llano(w.word).length > 8) { grupos.push(g); g = [] } }); if (g.length) grupos.push(g)
        const gr = grupos.find((x) => x.includes(i)), s = gr.map((j) => ws[j].word.replace(/[.,!?¡¿"“”…:;]/g, '')).join(' ').toUpperCase()
        const col = gr.map((j) => COLOR[llano(ws[j].word)]).find(Boolean) ?? '#ffffff', k = suave(cl((raw - ws[gr[0]].start) / 0.09))
        if (s.trim() && !globalThis.location?.search?.includes('sinsub')) cajas.push({ tipo: 'subtítulo', ...texto(ctx, s, W / 2, H * (H > W ? 0.7 : 0.875), H * 0.085 * (0.85 + 0.15 * k), col, { borde: 0.22 }) })
      }
      revisar(env, {
        personajes: Object.entries(S.pj ?? {}).filter(([k]) => S.pos?.[k] && !S.inserto).map(([k, pj]) => ({ nombre: EL[k][0], obj: (k === 'S' && S.viejo && v.viejo ? S.viejo : pj).obj, habla: v.quien === k, principal: true, sinPiso: k === 'S' && S.enterrado, ...((k === 'S' && S.viejo && v.viejo ? S.viejo : pj).obj.userData.rev ?? {}), acostado: ['acostado', 'desmayado'].includes(v.accion?.[k]), sentado: (k === 'S' && S.enterrado) || v.accion?.[k] === 'sentado', sobre: k === 'S' && S.enterrado ? 'montaña de billetes' : undefined })).concat(S.inserto ? [] : S.gente.map((g, j) => ({ nombre: `peatón ${j + 1}`, obj: g.obj }))),
        textos: cajas, pantallas: [{ nombre: 'celular', obj: S.pant }], toma: S.inserto ? null : `${env.index}:${n}`,
      })
    },
  }
}
// efectos de sonido automáticos por toma (biblioteca local, nada 🔴)
function sonidosDe(n, tm, v) {
  const s = []
  if (n === 0 && v.fx === 'brillo') s.push({ s: 'revelacion', gain: -10 })
  if (n === 0 && v.fx === 'sirena') s.push({ s: 'sirena', gain: -16 })
  if (n === 0 && v.fx === 'temblor') s.push({ s: 'boom_grave', gain: -10 })
  if (n === 0 && v.fx === 'zoom') s.push({ s: 'golpe', gain: -10 })
  if (n === 0 && v.ins) s.push({ s: 'transicion', gain: -14 })
  if (tm.tipo === 'pov') s.push({ s: 'clic', t: 0.15, gain: -6 })
  if (tm.whip) s.push({ s: 'transicion_caricatura', gain: -16 })
  if (n === 0 && v.cap) s.push({ s: 'riser', gain: -14 })
  return s
}

// ---------------------------------------------------------------- la cámara nunca dentro de un objeto (28 dic, pedido de John)
// Si la toma calculada deja la cámara dentro de cualquier malla sólida (mueble, escritorio, pared, cama…), se adelanta por la
// línea de la mirada hasta salir; si no sale, sube por encima del objeto. Si algo bajo tapa la mirada, la cámara sube.
function sacaCamara(scene, camera, mira, S) {
  const pj = new Set(); for (const q of Object.values(S.pj ?? {})) q?.obj?.traverse((x) => pj.add(x))
  const cam = camera.position, M = new T.Vector3(...mira), cajas = [], todas = []
  scene.traverse((o) => {
    if (!o.isMesh || pj.has(o) || o.material?.side === T.BackSide) return
    let q = o; while (q) { if (!q.visible || q.userData?.noSolido) return; q = q.parent }
    const b = new T.Box3().setFromObject(o)   // cada cuadro: hay cosas que se mueven (gente, autos, billetes)
    if (b.isEmpty()) return
    const sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z
    if (sy < 0.15 || Math.min(sx, sz) > 4 || sy > 30) return
    todas.push(b); if (b.distanceToPoint(cam) < 0.2) cajas.push(b)
  })
  if (cajas.length) {
  const dentro = (v) => cajas.some((b) => b.clone().expandByScalar(0.22).containsPoint(v))
  const d = M.clone().sub(cam), L = d.length(); d.normalize()
  let fuera = false
  const top = Math.max(...cajas.map((b) => b.max.y))
  if (top < 1.6 && top < M.y + 0.3) { cam.y = top + 0.25; camera.lookAt(M); fuera = true }   // mueble bajo: subir, no acercarse
  if (!fuera) for (let k = 0.1; k < L * 0.8; k += 0.1) { const v = cam.clone().addScaledVector(d, k); if (!dentro(v)) { cam.copy(v); fuera = true; break } }
  if (!fuera) { cam.y = Math.max(...cajas.map((b) => b.max.y)) + 0.25; camera.lookAt(M) }
  camera.updateMatrixWorld(true) }
  // algo bajo (escritorio, mostrador, cama) entre la cámara y lo que mira: la cámara sube por encima
  const ray = new T.Ray(cam.clone(), M.clone().sub(cam).normalize()), L2 = cam.distanceTo(M), pt = new T.Vector3()
  for (const b of todas) {
    if (b.containsPoint(M) || !ray.intersectBox(b, pt)) continue
    const dd = pt.distanceTo(cam); if (dd > L2 - 0.3) continue
    if (b.max.y < M.y + 0.05 && b.max.y < 1.6) { cam.y = Math.max(cam.y, b.max.y + 0.2); camera.lookAt(M); camera.updateMatrixWorld(true); ray.origin.copy(cam); ray.direction.copy(M.clone().sub(cam).normalize()) }
  }
}

// ---------------------------------------------------------------- pies sobre el piso (28 dic): acera de 15 cm, tarimas, alfombras gruesas
// Rayo hacia abajo desde medio metro: si debajo hay una superficie baja (acera, escalón, tarima de hasta 50 cm), el personaje sube a ella.
function aPiso(scene, S, obj) {
  if (!S.pisos) {
    const pj = new Set(); for (const q of [...Object.values(S.pj ?? {}), ...(S.gente ?? [])]) q?.obj?.traverse((x) => pj.add(x))
    S.pisos = []; scene.traverse((o) => { if (!o.isMesh || pj.has(o) || o.material?.side === T.BackSide) return; for (let q = o; q; q = q.parent) if (q.userData?.noSolido) return;   // el agua, un bote o lo que flota no es piso
    const b = new T.Box3().setFromObject(o); if (!b.isEmpty() && b.max.y > 0.02 && b.max.y <= 0.5 && b.max.y - b.min.y < 0.5) S.pisos.push(o) })
  }
  const p = obj.position, r = (aPiso.r ??= new T.Raycaster()); r.set(new T.Vector3(p.x, 0.6, p.z), new T.Vector3(0, -1, 0)); r.far = 0.7
  const h = r.intersectObjects(S.pisos, false).find((x) => x.object.visible); if (h && h.point.y > p.y + 0.01) p.y = h.point.y
}
export { fondo, texto, persona, flecha, tele, TINTA }
