// Prueba del look nuevo (pedido de John, 28 dic 2026): ropa de tela con costuras, luz de día brillante y suave,
// planos enteros a la altura del pecho como CusterBloxy y GELO, plaza llena de detalles. Personajes nuestros (Sticky).
import { setThree, Classic, loadFonts, T } from '../lib/blocky/index.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja, cl } from '../cine/nucleo.js'
import { cara } from '../cine/caras.js'
import { revisarCamara } from '../cine/camara_rev.js'
import { Curvo } from '../cine/curvo.js'

const R = Math.PI / 180, NAR = '#ffffff', STK = '#ffd23a', CH = [0, 0.02, 2.6]   // CH: el charco de pintura
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f); c.walk(t * v * 1.75 + fase, 30) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })

/** Baldosa con junta oscura, ruido suave y un poco de brillo en el borde (pintada en canvas). */
const BAL = new Map()
function baldosa(col) {
  if (BAL.has(col)) return BAL.get(col)
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d')
  g.fillStyle = col; g.fillRect(0, 0, 256, 256)
  for (let k = 0; k < 2600; k++) { const a = Math.random(); g.fillStyle = `rgba(${a < 0.5 ? '0,0,0' : '255,255,255'},${0.025 + Math.random() * 0.035})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 2 + Math.random() * 4) }
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.08)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(40,30,20,0.55)'; g.lineWidth = 7; g.strokeRect(3.5, 3.5, 249, 249)
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2; g.strokeRect(9, 9, 238, 238)
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const m = new T.MeshStandardMaterial({ map: tx, roughness: 0.62, metalness: 0 }); BAL.set(col, m); return m
}
/** Sombra de contacto: disco oscuro con borde suave bajo los pies (las referencias tienen esa sombra pegada al piso). */
function sombraPie() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  gr.addColorStop(0, 'rgba(0,0,0,0.62)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const m = new T.Mesh(new T.PlaneGeometry(2.6, 1.9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m
}
/** Árbol de copa irregular (varios bloques de hojas en dos verdes, no una esfera lisa). */
function arbol(g, x, z, s = 1) {
  caja(g, 0.8 * s, 3.6 * s, 0.8 * s, M('#7a5232', { tex: 'wood' }), x, 0, z)
  const v1 = new T.MeshStandardMaterial({ color: '#45b13f', roughness: 0.85, flatShading: true }), v2 = new T.MeshStandardMaterial({ color: '#2f9440', roughness: 0.85, flatShading: true })
  for (const [dx, dy, dz, r, m] of [[0, 6.2, 0, 2.5, v1], [-1.7, 5.2, 0.6, 1.8, v2], [1.6, 5.4, -0.4, 1.9, v1], [0.3, 7.6, -0.3, 1.7, v2], [0.6, 5.0, 1.5, 1.5, v1]]) {
    const c = new T.Mesh(new T.IcosahedronGeometry(r * s, 1), m); c.position.set(x + dx * s, dy * s, z + dz * s); c.castShadow = true; g.add(c) }
}
/** Farol de plaza. */
function farol(g, x, z) {
  const ne = M('#23262e', { rug: 0.4, metal: 0.5 }); caja(g, 0.7, 0.4, 0.7, ne, x, 0, z); caja(g, 0.24, 6.2, 0.24, ne, x, 0.4, z); caja(g, 0.9, 0.2, 0.9, ne, x, 6.6, z); caja(g, 0.5, 0.25, 0.5, ne, x, 7.75, z)
  const vi = new T.Mesh(new T.BoxGeometry(0.7, 0.95, 0.7), new T.MeshStandardMaterial({ color: '#fff4cf', emissive: '#ffe7a0', emissiveIntensity: 0.35, roughness: 0.3 })); vi.position.set(x, 7.28, z); g.add(vi)
}
/** Macetero con arbusto y bote de basura. */
function maceta(g, x, z) { caja(g, 2.2, 1.0, 2.2, M('#c97a4a', { rug: 0.7 }), x, 0, z); const a = new T.Mesh(new T.IcosahedronGeometry(1.15, 1), new T.MeshStandardMaterial({ color: '#3fa63c', roughness: 0.9, flatShading: true })); a.position.set(x, 1.7, z); a.castShadow = true; g.add(a) }
function bote(g, x, z) { const b = new T.Mesh(new T.CylinderGeometry(0.55, 0.5, 1.5, 20), M('#2f8a4a', { rug: 0.4, metal: 0.2 })); b.position.set(x, 0.75, z); b.castShadow = true; g.add(b); const t = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.12, 20), M('#25703c', { rug: 0.4 })); t.position.set(x, 1.55, z); g.add(t) }
/** Nubes de algodón en el cielo. */
function nubes(g) {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 1, flatShading: true })
  for (const [x, y, z, s] of [[-40, 46, -150, 1.4], [10, 54, -170, 1.8], [55, 44, -140, 1.2], [-75, 58, -190, 2], [35, 64, -210, 1.6]])
    for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.IcosahedronGeometry((3.2 + (k % 2) * 1.6) * s, 1), m); b.position.set(x + (k - 2) * 3.6 * s, y + (k % 2) * 1.6 * s, z + (k % 3)); b.scale.y = 0.62; g.add(b) }
}
/** Plaza: piso de baldosas con junta, seto, cerca, casas con ventanas y puertas, árboles, faroles, macetas y nubes. */
function plaza() {
  const g = new T.Group(), cols = ['#d8402f', '#3a72d8', '#ecc440', '#45ac4e']
  for (let i = -6; i <= 6; i++) for (let j = -8; j <= 4; j++) caja(g, 4, 0.1, 4, baldosa(i === 0 && (j === 1 || j === 2) ? '#efe6d2' : cols[((i + 60) * 3 + (j + 60)) % 4]), i * 4, -0.1, j * 4 - 2, 4)
  const seto = M('#3fae3a', { tex: 'leafygrass', rug: 0.9 }), cerca = M('#f2c22c', { rug: 0.5 }), blanco = M('#f6f4ee', { rug: 0.6 }), vidrio = M('#9fd2f2', { rug: 0.15, metal: 0.1 })
  for (let x = -26; x <= 26; x += 4) caja(g, 3.9, 2.2, 1.6, seto, x, 0, -30)
  for (let x = -24; x <= 24; x += 1.2) caja(g, 0.3, 2.8, 0.3, cerca, x, 0, -28); caja(g, 50, 0.3, 0.2, cerca, 0, 2.1, -28); caja(g, 50, 0.3, 0.2, cerca, 0, 1.1, -28)
  const casas = ['#e8b0c8', '#9fd0f0', '#f2e08a', '#b8e0a0', '#f0a878']
  casas.forEach((c, i) => {
    const x = -22 + i * 11, h = 7 + (i % 2) * 2
    caja(g, 8, h, 6, M(c, { rug: 0.75 }), x, 0, -40); caja(g, 8.8, 0.7, 6.8, M('#a8463a', { rug: 0.6 }), x, h, -40); caja(g, 8.2, 0.35, 6.2, blanco, x, h - 0.35, -40)
    caja(g, 1.8, 3.2, 0.25, M(['#7a4a2a', '#2f5fa8', '#3a8a4a'][i % 3], { rug: 0.5 }), x, 0, -36.9)
    for (const dx of [-2.6, 2.6]) for (const y of (h > 8 ? [1.6, 5.4] : [3.4])) { caja(g, 1.9, 2.0, 0.22, blanco, x + dx, y, -36.92); caja(g, 1.5, 1.6, 0.26, vidrio, x + dx, y + 0.2, -36.9); caja(g, 2.2, 0.2, 0.5, blanco, x + dx, y - 0.1, -36.8) }
  })
  for (const [x, z, s] of [[-14, -24, 1], [12, -22, 1.1], [20, -32, 1], [-24, -33, 1.2], [-9, -18, 0.8]]) arbol(g, x, z, s)
  for (const [x, z] of [[-7, -9], [8, -12], [9.5, 9]]) farol(g, x, z)
  for (const [x, z] of [[-6, -15], [6, -17]]) maceta(g, x, z)
  bote(g, -6.5, -10.5); nubes(g)
  return g
}
const PINT = '#1d5cff'   // pintura fresca: azul fuerte, mojado
const pintura = () => new T.MeshPhysicalMaterial({ color: PINT, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 })
/** Salpicadura al pisar: picos y gotas de pintura. */
function charco() {
  const g = new T.Group(), pm = pintura()
  const picos = [], gotas = []
  for (let i = 0; i < 16; i++) { const a = i * 2.39, r = 0.3 + (i % 4) * 0.22, p = new T.Mesh(new T.ConeGeometry(0.045 + (i % 2) * 0.025, 1, 10), pm); p.position.set(Math.cos(a) * r * 1.2, 0, Math.sin(a) * r * 0.9); p.userData.h = 0.45 + ((i * 37) % 10) / 16; p.castShadow = true; g.add(p); picos.push(p) }
  for (let i = 0; i < 14; i++) { const d = new T.Mesh(new T.SphereGeometry(0.05 + (i % 3) * 0.022, 12, 10), pm); d.userData.v = [Math.cos(i * 1.7) * (1.0 + (i % 4) * 0.4), 2.2 + (i % 3) * 0.8, Math.sin(i * 1.7) * 0.9]; g.add(d); gotas.push(d) }
  return { g, pon(salto = -1) {   // salto: segundos desde que la pisó (<0: nada)
    picos.forEach((p, i) => { const s = salto < 0 ? 0 : Math.sin(Math.PI * cl((salto - i * 0.015) / 0.6)); p.scale.set(1, Math.max(0.001, s * p.userData.h), 1); p.position.y = s * p.userData.h * 0.5; p.visible = s > 0.01 })
    gotas.forEach((d) => { const q = salto - 0.04; d.visible = q > 0 && q < 0.75; if (!d.visible) return; const [vx, vy, vz] = d.userData.v; d.position.set(vx * q, Math.max(0.04, vy * q - 4.9 * q * q), vz * q) }) } }
}
/** Rodillo de pintor: mango que va de las manos al piso y rodillo azul. */
function rodillo() {
  const g = new T.Group(), mango = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 10), M('#e8e2d0', { rug: 0.5 })), rod = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 1.3, 18), pintura())
  mango.castShadow = rod.castShadow = true; rod.rotation.z = Math.PI / 2; g.add(mango, rod)
  const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0)
  return { g, pon(mano, piso) { a.set(...mano); b.set(...piso); mango.position.copy(a).add(b).multiplyScalar(0.5); mango.scale.y = a.distanceTo(b); mango.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); rod.position.copy(b); rod.rotation.set(0, Math.PI / 2, Math.PI / 2) } }
}

// Tomas como CusterBloxy / GELO: cámara a la altura del pecho, planos enteros y generales, ángulo distinto en cada corte, corte cada ~1–2 s.
const PZ = { apertura: 0.0022, blur: 0.009 }   // desenfoque suave: el fondo se lee
const Z0 = -4.2, PASO = 1.7, TPASO = 4.62, TSALTO = 5.4, V = (PASO - Z0) / TPASO   // Sticky camina por la plaza y pisa la pintura en TPASO
const PIN = [5.2, 4.2]   // el pintor, al costado del piso recién pintado (x -1.8..1.8, z 1.2..6)
const zSticky = (t) => Math.min(PASO, Z0 + V * t)
const camina = (S, t) => { if (t < TPASO) anda(S.sticky, 0, Z0, V, t, 0, 'feliz'); else pon(S.sticky, 0, PASO, 0, 'feliz'); S.sticky.pose({ head: [-10, 0, Math.sin(t * 3) * 6] }) }   // mira al cielo, silbando: no ve la pintura
const lineas = [
  { color: NAR, tomas: [   // Sticky estrenó botas nuevas y salió a la plaza.
    { luz: 'pro', alcance: 34, cam: { de: [-1.6, 2.8, 9.4], a: [-1.2, 2.8, 10.0], mira: [0, 2.5, -3.4], miraA: [0, 2.5, -2.4], fov: 40, foco: 12.5, ...PZ },
      haz(S, u, p, env) { camina(S, env.globalT); rueda(S, env.globalT) } },
    { on: 'salio', cam: { de: [2.4, 6.6, 21.5], a: [3.0, 6.4, 20.6], mira: [3.0, 1.8, -0.2], fov: 46, foco: 19, ...PZ },
      haz(S, u, p, env) { camina(S, env.globalT); rueda(S, env.globalT) } }] },
  { color: NAR, tomas: [   // Nadie le dijo que el piso estaba recién pintado.
    { luz: 'pro', alcance: 34, cam: { de: [-5.0, 3.2, 12.4], a: [-4.6, 3.2, 12.0], mira: [4.6, 2.4, 4.0], fov: 40, foco: 12.8, ...PZ },
      haz(S, u, p, env) { camina(S, env.globalT); rueda(S, env.globalT) } },
    { on: 'piso', cam: { de: [-12.5, 3.0, 0.4], a: [-12.5, 3.0, 1.1], mira: [0, 2.4, 0.4], miraA: [0, 2.4, 1.1], fov: 40, foco: 12.5, ...PZ },
      haz(S, u, p, env) { camina(S, env.globalT); rueda(S, env.globalT) } },
    { on: 'pintado', cam: { detalle: true, de: [-4.2, 1.5, 6.2], a: [-3.8, 1.4, 5.8], mira: [0, 0.9, PASO + 0.1], fov: 40, foco: 6.0, apertura: 0.004, blur: 0.014 },
      haz(S, u, p, env) { camina(S, env.globalT); rueda(S, env.globalT); S.manchas = env.globalT > TPASO } }] },
  { color: STK, tomas: [   // ¡Ay no! ¡Mis botas nuevas!
    { luz: 'pro', alcance: 34, cam: { de: [-3.8, 3.3, 16.6], a: [-3.4, 3.3, 16.0], mira: [0, 3.0, PASO], fov: 40, foco: 15, ...PZ },
      haz(S, u, p, env) { salta(S, env.globalT - TSALTO, env, u); asusta(S, u) } },
    { on: 'botas', cam: { de: [4.6, 2.6, 15.2], a: [4.2, 2.6, 14.6], mira: [0, 2.4, PASO], fov: 40, foco: 13.8, ...PZ },
      haz(S, u, p, env) { mira(S, u, env); asusta(S, 2) } }] },
]
/** El pintor pasa el rodillo por el piso (de un lado a otro), de perfil a la cámara. */
function rueda(S, t) {
  pon(S.pintor, PIN[0], PIN[1], -90, 'calma'); const r = Math.sin(t * 2.6) * 0.9, k = Math.cos(t * 2.6)
  S.pintor.pose({ armL: [62 + k * 6, -12], armR: [62 + k * 6, 12], torso: [10, r * 6, 0], head: [12, 0, 0] })
  S.rod.g.visible = true; S.rod.pon([PIN[0] - 1.15, 2.15, PIN[1] + r * 0.25], [PIN[0] - 2.3, 0.2, PIN[1] + r])
}
/** El pintor se da vuelta al oír el grito. */
function asusta(S, u) {
  const g = -90 + 60 * suave(cl(u / 0.4)); pon(S.pintor, PIN[0], PIN[1], g, cl(u / 0.4) > 0.5 ? 'asombro' : 'calma')
  S.pintor.pose({ armL: [62, -12], armR: [150 * suave(cl((u - 0.3) / 0.3)), 25], head: [-4, 0, 6] })
  S.rod.g.visible = true; S.rod.pon([PIN[0] - 1.0, 1.9, PIN[1] - 0.3], [PIN[0] - 2.2, 0.2, PIN[1] - 0.3])
}
/** El salto: se agacha, sube con las piernas recogidas, cae otra vez en la pintura (otra salpicadura). */
function salta(S, s, env, u) {
  const y = s < 0 ? 0 : s < 0.12 ? -0.25 * (s / 0.12) : s < 0.62 ? Math.sin(Math.PI * (s - 0.12) / 0.5) * 1.1 : s < 0.75 ? -0.2 * Math.sin(Math.PI * (s - 0.62) / 0.13) : 0
  const aire = s > 0.12 && s < 0.62
  pon(S.sticky, 0, PASO, 0, s < 0.05 ? 'asombro' : 'grito', y); habla(S.sticky, 'grito', env, u)
  S.sticky.pose({ armL: [165, -30], armR: [115, 45], legL: aire ? [38] : [0], legR: aire ? [-14] : [0], torso: [-12, 0, 7], head: [-10, 0, 9] })
  S.manchas = true; S.salpica = s > 0.62 ? s - 0.62 : env.globalT - TPASO
}
/** Se mira las botas manchadas: una pierna adelante para ver la suela azul. */
function mira(S, u, env) {
  pon(S.sticky, 0, PASO, 0, 'grito'); habla(S.sticky, 'grito', env, u)
  const b = Math.sin(u * 10) * 6; S.sticky.pose({ armL: [170 + b, -12], armR: [125 - b, 40], legL: [-28], legR: [0], torso: [-8, 0, -5], head: [24, 0, -8 + b * 0.5] })
  S.manchas = true; S.salpica = -1
}

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['leafygrass', 'wood'])
    const S = { scene, L: luces(scene), P: plaza(), ch: charco(), rod: rodillo() }
    S.piso = new T.Mesh(new T.BoxGeometry(5.2, 0.03, 4.8), pintura()); S.piso.position.set(0.8, 0.015, 3.6); S.piso.receiveShadow = true
    S.sticky = Curvo({ name: 'sticky', pro: true, skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'plaid', color: '#c8242c' }, pants: { kind: 'plain', color: '#a3262a', shoes: '#f5b301', sole: '#d99a06', bota: true }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2']] })
    S.pintor = Curvo({ name: 'pintor', pro: true, skin: '#e0b088', skinKeep: true, hair: { style: 'short', color: '#3a2418' }, top: { kind: 'tee', color: '#f4f4f0' }, pants: { kind: 'plain', color: '#3a64c8', shoes: '#f2f2f2', sole: '#cfcfcf' }, wear: [['cap', '#f4f4f0']] })
    S.balde = new T.Group(); const bm = new T.Mesh(new T.CylinderGeometry(0.45, 0.38, 0.85, 24), M('#d8dce4', { rug: 0.35, metal: 0.3 })); bm.position.y = 0.425; bm.castShadow = true; const pt = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.02, 24), pintura()); pt.position.y = 0.83; const ch = new T.Mesh(new T.BoxGeometry(0.9, 0.06, 0.04), pintura()); ch.position.set(0, 0.86, 0.42); S.balde.add(bm, pt, ch); S.balde.position.set(PIN[0] + 0.6, 0, PIN[1] + 2.0)
    S.manch = []; for (const k of ['shinL', 'shinR']) { const r = S.sticky.parts[k].parent, lw = S.sticky.parts[k].geometry.parameters.width; const m = new T.Mesh(new RoundedBoxGeometry(lw * 1.0, 0.3, lw * 1.38, 5, 0.12), pintura()); m.position.set(0, -0.88, 0.14 * lw / 0.92); r.add(m); S.manch.push(m) }
    S.ch.g.position.set(0, 0.03, PASO + 0.25)
    S.somb = [sombraPie(), sombraPie()]
    scene.add(S.P, S.piso, S.ch.g, S.sticky.root, S.pintor.root, S.balde, S.rod.g, ...S.somb); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    S.sticky.root.visible = false; S.pintor.root.visible = false; S.rod.g.visible = false; S.manchas = false; S.salpica = null; S.q = q; S.foco = c.foco; S.ap = c.apertura; S.bl = c.blur; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    S.manch.forEach((x) => { x.visible = S.manchas })
    S.ch.pon(S.salpica ?? (env.globalT > TPASO ? env.globalT - TPASO : -1))
    ;[S.sticky, S.pintor].forEach((p, i) => { const o = S.somb[i], r = p.root; o.visible = r.visible; o.position.set(r.position.x, 0.05, r.position.z); const k = 1 / (1 + Math.max(0, r.position.y) * 0.8); o.scale.set(k, k, k); o.material.opacity = k })
    S.luz = ponerLuz(S.L, scene, camera, q.toma.luz ?? 'pro', [m[0], 0, m[2]], q.toma.alcance ?? 34)
    revisarCamara(env, camera, [S.sticky, S.pintor], q)
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco, apertura: S.ap, blur: S.bl }) },
  overlay(env) { subtitulo(env, lineas[env.index].color) },
}
