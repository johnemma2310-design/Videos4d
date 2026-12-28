// Prueba del look nuevo (pedido de John, 28 dic 2026): ropa de tela con costuras, luz de día muy saturada,
// cámara a ras del piso con el fondo muy desenfocado y pintura brillante que salpica. Personajes nuestros (Sticky).
import { setThree, Classic, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja, cl } from '../cine/nucleo.js'
import { cara } from '../cine/caras.js'
import { revisarCamara } from '../cine/camara_rev.js'

const R = Math.PI / 180, NAR = '#ffffff', STK = '#ffd23a', CH = [0, 0.02, 2.6]   // CH: el charco de pintura
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f); c.walk(t * v * 1.75 + fase, 30) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })

/** Plaza de juegos: piso de colores, seto, cerca amarilla, casas y árboles (todo detrás se desenfoca). */
function plaza() {
  const g = new T.Group(), cols = ['#e8362c', '#2f6ee8', '#f4c430', '#3bb54a']
  for (let i = -6; i <= 6; i++) for (let j = -8; j <= 4; j++) caja(g, 4, 0.1, 4, M(i === 0 && j === 1 ? '#2f6ee8' : i === 0 && j === 0 ? '#e8362c' : cols[((i + 60) * 3 + (j + 60)) % 4], { rug: 0.55 }), i * 4, -0.1, j * 4 - 2, 4)
  const seto = M('#3fae3a', { tex: 'leafygrass', rug: 0.9 }), cerca = M('#f2c22c', { rug: 0.5 }), blanco = M('#f6f4ee', { rug: 0.6 })
  for (let x = -26; x <= 26; x += 4) caja(g, 3.9, 2.2, 1.6, seto, x, 0, -30)
  for (let x = -24; x <= 24; x += 1.2) caja(g, 0.3, 2.8, 0.3, cerca, x, 0, -28); caja(g, 50, 0.3, 0.2, cerca, 0, 2.1, -28); caja(g, 50, 0.3, 0.2, cerca, 0, 1.1, -28)
  const casas = ['#e8b0c8', '#9fd0f0', '#f2e08a', '#b8e0a0', '#f0a878']
  casas.forEach((c, i) => { const x = -22 + i * 11; caja(g, 8, 7, 6, M(c, { rug: 0.7 }), x, 0, -40); caja(g, 8.6, 0.6, 6.6, M('#a8463a', { rug: 0.6 }), x, 7, -40); for (const dx of [-2.2, 2.2]) caja(g, 1.6, 1.8, 0.2, blanco, x + dx, 3.6, -36.9) })
  for (const [x, z] of [[-14, -24], [12, -22], [20, -32], [-24, -33]]) { caja(g, 0.8, 3.4, 0.8, M('#7a5232', { tex: 'wood' }), x, 0, z); const copa = new T.Mesh(new T.SphereGeometry(3.2, 18, 14), M('#4cbc44', { rug: 0.85 })); copa.position.set(x, 5.6, z); copa.castShadow = true; g.add(copa) }
  return g
}
/** Charco de pintura brillante: se extiende, y al pisarlo saltan picos y gotas. */
function charco() {
  const g = new T.Group(), pm = new T.MeshPhysicalMaterial({ color: '#b4c6ff', roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3 })
  const base = new T.Mesh(new T.CylinderGeometry(1.5, 1.53, 0.035, 64), pm); base.receiveShadow = true; base.scale.set(1.15, 1, 0.82); g.add(base)
  const borde = new T.Mesh(new T.TorusGeometry(1.5, 0.028, 10, 64), pm); borde.rotation.x = Math.PI / 2; borde.position.y = 0.012; borde.scale.set(1.15, 0.82, 1); g.add(borde)
  const picos = [], gotas = []
  for (let i = 0; i < 9; i++) { const a = i * 2.39, r = 0.35 + (i % 3) * 0.32, p = new T.Mesh(new T.ConeGeometry(0.07 + (i % 2) * 0.03, 1, 12), pm); p.position.set(Math.cos(a) * r * 1.1, 0, Math.sin(a) * r * 0.8); p.userData.h = 0.55 + ((i * 37) % 10) / 14; p.castShadow = true; g.add(p); picos.push(p) }
  for (let i = 0; i < 10; i++) { const d = new T.Mesh(new T.SphereGeometry(0.07 + (i % 3) * 0.025, 12, 10), pm); d.userData.v = [Math.cos(i * 1.7) * (1.1 + (i % 4) * 0.4), 2.4 + (i % 3) * 0.9, Math.sin(i * 1.7) * 0.9]; g.add(d); gotas.push(d) }
  return { g, base, borde, pon(k = 1, salto = 0) {   // k: tamaño del charco; salto: segundos desde que lo pisó (<0: nada)
    base.scale.set(1.15 * k, 1, 0.82 * k); borde.scale.set(1.15 * k, 0.82 * k, 1)
    picos.forEach((p, i) => { const s = salto < 0 ? 0 : Math.sin(Math.PI * cl((salto - i * 0.02) / 0.75)); p.scale.set(1, Math.max(0.001, s * p.userData.h), 1); p.position.y = s * p.userData.h * 0.5; p.visible = s > 0.01 })
    gotas.forEach((d) => { const q = salto - 0.05; d.visible = q > 0 && q < 0.8; if (!d.visible) return; const [vx, vy, vz] = d.userData.v; d.position.set(vx * q, Math.max(0.05, vy * q - 4.9 * q * q), vz * q) }) } }
}

// Tomas como CusterBloxy / GELO: cámara a la altura del pecho, planos enteros y medios, corte cada ~2 s, fondo legible.
const PZ = { apertura: 0.0022, blur: 0.009 }   // desenfoque suave: el fondo se lee
const cuerpo = (x, z, lado = 0, d = 12.5, fov = 40) => ({ de: [x + Math.sin(lado * R) * d, 2.9, z + Math.cos(lado * R) * d], mira: [x, 2.55, z], fov, foco: d, ...PZ })
const medio = (x, z, lado = 0, d = 8.4, fov = 38) => ({ de: [x + Math.sin(lado * R) * d, 3.9, z + Math.cos(lado * R) * d], mira: [x, 3.5, z], fov, foco: d, ...PZ })
const PIN = [6.5, -3.5]   // el pintor
const lineas = [
  { color: NAR, tomas: [   // Sticky estrenó botas nuevas y salió a la plaza.
    { luz: 'pro', alcance: 30, cam: { ...cuerpo(0, -1.5, -20, 12), a: [-3.6, 2.9, 9.6] },
      haz(S, u) { S.ch.g.visible = true; S.ch.pon(1, -1); anda(S.sticky, 0, -4.2, 1.1, u, 0, 'feliz'); pinta(S, u) } },
    { on: 'salio', cam: { ...medio(0, -1.2, -25, 9.4), a: [-3.6, 3.9, 6.8] },
      haz(S, u) { S.ch.g.visible = true; S.ch.pon(1, -1); anda(S.sticky, 0, -2.0, 1.1, u, 0, 'feliz'); S.sticky.pose({ head: [-8, 0, 0] }); pinta(S, u + 2) } }] },
  { color: NAR, tomas: [   // Nadie le dijo que el piso estaba recién pintado.
    { luz: 'pro', alcance: 30, cam: { ...medio(PIN[0], PIN[1], 150, 9), a: [PIN[0] + Math.sin(140 * R) * 8.4, 3.9, PIN[1] + Math.cos(140 * R) * 8.4] },
      haz(S, u) { S.ch.g.visible = true; S.ch.pon(1, -1); anda(S.sticky, 0, -0.6, 1.1, u * 0.4, 0, 'feliz'); pinta(S, u + 4) } },
    { on: 'piso', cam: { ...cuerpo(0, 1.2, 35, 12.5), mira: [0, 2.0, 1.6] },
      haz(S, u) { S.ch.g.visible = true; S.ch.pon(1, -1); anda(S.sticky, 0, -0.2, 1.1, Math.min(u, 1.3), 0, 'feliz'); pinta(S, u + 6) } }] },
  { color: STK, tomas: [   // ¡Ay no! ¡Mis botas nuevas!
    { luz: 'pro', alcance: 30, cam: { ...cuerpo(0, CH[2] - 0.9, 30, 13.5), mira: [0, 2.9, CH[2] - 0.9] },
      haz(S, u, p, env) { S.ch.g.visible = true; S.ch.pon(1, u); pon(S.sticky, 0, CH[2] - 0.9, 0, 'asombro'); S.sticky.pose({ armL: [150, -25], armR: [150, 25], legL: [0], legR: [0] }); S.sticky.root.position.y = Math.max(0, Math.sin(Math.PI * Math.min(1, u / 0.45)) * 0.7); habla(S.sticky, 'grito', env, u); pon(S.pintor, PIN[0], PIN[1], -70, 'asombro'); S.pintor.pose({ armR: [70, 0] }) } },
    { on: 'botas', cam: medio(0, CH[2] - 0.9, 15, 9),
      haz(S, u, p, env) { S.ch.g.visible = true; S.ch.pon(1, 2); pon(S.sticky, 0, CH[2] - 0.9, 0, 'asombro'); habla(S.sticky, 'grito', env, u); S.sticky.pose({ armL: [140 + Math.sin(u * 14) * 10, -25], armR: [140 + Math.cos(u * 14) * 10, 25], head: [-6, 0, Math.sin(u * 9) * 6] }) } }] },
]
/** El pintor: de espaldas a Sticky, pintando una banca con su brocha. */
function pinta(S, u) { pon(S.pintor, PIN[0], PIN[1], 120, 'calma'); const b = Math.sin(u * 7); S.pintor.pose({ armR: [70 + b * 18, -8], head: [8, 0, 0] }); S.balde.visible = true }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['leafygrass', 'wood'])
    const S = { scene, L: luces(scene), P: plaza(), ch: charco() }
    S.ch.g.position.set(...CH)
    S.sticky = Classic({ name: 'sticky', pro: true, skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'plaid', color: '#c8242c' }, pants: { kind: 'plain', color: '#a3262a', shoes: '#6a3a22', sole: '#3a2014', bota: true }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2']] })
    S.pintor = Classic({ name: 'pintor', pro: true, skin: '#e0b088', skinKeep: true, hair: { style: 'short', color: '#3a2418' }, top: { kind: 'tee', color: '#f4f4f0' }, pants: { kind: 'plain', color: '#3a64c8', shoes: '#f2f2f2', sole: '#cfcfcf' } })
    S.balde = new T.Group(); const bm = new T.Mesh(new T.CylinderGeometry(0.42, 0.36, 0.8, 24), M('#d8dce4', { rug: 0.35, metal: 0.3 })); bm.position.y = 0.4; bm.castShadow = true; const pt = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.02, 24), M('#b4c6ff', { rug: 0.1 })); pt.position.y = 0.78; S.balde.add(bm, pt); S.balde.position.set(PIN[0] + 1.3, 0, PIN[1] + 0.9)
    const mad = M('#c8783a', { tex: 'wood', rug: 0.5 }), fierro = M('#2a2a30', { rug: 0.4, metal: 0.5 }); S.banca = new T.Group(); for (const [y, z] of [[1.3, 0], [1.3, 0.45], [1.3, -0.45], [2.0, -0.62], [2.5, -0.62]]) caja(S.banca, 3.6, 0.14, 0.36, mad, 0, y, z, 3); for (const x of [-1.5, 1.5]) caja(S.banca, 0.16, 1.3, 1.2, fierro, x, 0, 0); S.banca.position.set(PIN[0] + Math.sin(120 * R) * 2.2, 0, PIN[1] + Math.cos(120 * R) * 2.2); S.banca.rotation.y = 120 * R + Math.PI
    scene.add(S.P, S.ch.g, S.sticky.root, S.pintor.root, S.balde, S.banca); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    S.sticky.root.visible = false; S.pintor.root.visible = false; S.balde.visible = false; S.q = q; S.foco = c.foco; S.ap = c.apertura; S.bl = c.blur; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    S.luz = ponerLuz(S.L, scene, camera, q.toma.luz ?? 'pro', [m[0], 0, m[2]], q.toma.alcance ?? 30)
    revisarCamara(env, camera, [S.sticky, S.pintor], q)
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco, apertura: S.ap, blur: S.bl }) },
  overlay(env) { subtitulo(env, lineas[env.index].color) },
}
