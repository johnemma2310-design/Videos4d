// Capítulo 25: EN ESTE PUEBLO, TODO LO ROTO SE ARREGLA SOLO… MENOS UNA COSA (motor de cine, ver cine/nucleo.js)
// Regla visible: la ventana rota y la maceta en pedazos se arreglan solas de noche. Sticky rompe de todo y en un partido le grita
// a Toño. Todo se arregla menos Toño. La abuela Rosa: lo de adentro se arregla con las manos. Sticky pega su maceta él mismo.
// Corte seco: la única cosa rota del pueblo, la que más quiere.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { banca } from '../cine/tejido.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', STK = '#ffd23a', ABU = '#ffb46a'
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const corre = (c, x, z0, v, t, giro, f, fase = 0) => { anda(c, x, z0, v, t, giro, f, fase); c.walk(t * v * 2.4 + fase, 48) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })
const rie = (c, u, f = 'feliz') => { cara(c, f, { habla: 0.6 + 0.4 * Math.abs(Math.sin(u * 16)) }); c.pose({ torso: [Math.sin(u * 18) * 5, 0, Math.sin(u * 9) * 3] }) }
const grita = (c, u, f = 'grito') => { cara(c, f, { habla: 0.7 + 0.3 * Math.abs(Math.sin(u * 14)) }); c.pose({ armL: [150 + Math.sin(u * 12) * 14, -30], armR: [150 + Math.cos(u * 12) * 14, 30] }) }
const sube = (u, a, d = 0.8) => suave((u - a) / d)
const P = (x, z, g, d) => [x + Math.sin(g * R) * d, z + Math.cos(g * R) * d]
// cámara de frente: mira a un personaje desde donde mira él (lado = grados alrededor)
const camF = (x, y, z, g, d, h, hm, fov = 40, lado = 0) => { const [a, b] = P(x, z, g + lado, d), [a2, b2] = P(x, z, g + lado + 5, d * 0.9); return { de: [a, y + h, b], a: [a2, y + h, b2], mira: [x, y + hm, z], fov } }
const luzF = (S, x, z, g, k = 3, col = '#ffe2b0') => { const [a, b] = P(x, z, g, 3); S.frente = [a, 4.8, b, k, col] }

// la casa de Sticky (fachada en x -12.3, mirando a la calle +x): puerta en z -8, ventana en z -3.5, maceta en la acera
const VX = -12.04, VZ = -3.5, VY = 3.6, MAC = [-10.5, -1.0]
const STP = [-10.2, -6.2]                 // Sticky en su puerta
const TOP = [10.4, -6]                    // Toño en su puerta (fachada x +12.3)
const GOL = [0, 17]                       // portería en la calle
const BAN = [-9.6, 9]                     // banca de la abuela Rosa, mirando a la calle
const CALLE = (S) => { S.C.root.visible = true; S.extras.visible = true }
const ventana = (S, rota) => { S.vid.material = rota ? S.vRota : S.vSana }
const pelota = (S, x, z, y = 0.55) => { S.pelota.visible = true; S.pelota.position.set(x, y, z); S.pelota.rotation.set(x * 0.8, 0, -z * 0.8) }
const maceta = (S, k, x = MAC[0], z = MAC[1], pegada = false) => { S.mac.root.visible = true; S.mac.root.position.set(x, 0, z); S.mac.arma(k, pegada) }

// maceta de barro en 4 pedazos: arma(0) = rota en el piso, arma(1) = entera; pegada = con grietas negras y torcida
function hacerMaceta() {
  const root = new T.Group(), barro = M('#c2643a', { rug: 0.8 }), tierra = M('#4a3020', { rug: 1 }), hoja = M('#3f9a3a', { rug: 0.7 }), negro = M('#111114', { rug: 0.5 })
  const piezas = [], barroP = new T.MeshStandardMaterial({ map: barroRoto(), roughness: 0.8, side: T.DoubleSide })
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(), o = new T.Mesh(new T.CylinderGeometry(0.78, 0.56, 1.2, 14, 1, true, i * Math.PI / 2, Math.PI / 2), barro.clone()); o.material.side = T.DoubleSide; o.position.y = 0.6; o.castShadow = true; g.add(o)
    const b = new T.Mesh(new T.CylinderGeometry(0.84, 0.84, 0.16, 14, 1, true, i * Math.PI / 2, Math.PI / 2), barro); b.position.y = 1.16; g.add(b)
    g.userData.m = o.material; root.add(g); piezas.push(g)
  }
  const fondo = new T.Mesh(new T.CylinderGeometry(0.56, 0.56, 0.08, 14), barro); fondo.position.y = 0.04; root.add(fondo)
  const planta = new T.Group(); root.add(planta)
  const sue = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 0.1, 14), tierra); sue.position.y = 1.0; planta.add(sue)
  const tallo = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.2, 8), hoja); tallo.position.y = 1.6; planta.add(tallo)
  for (const [x, y, z, r] of [[0, 2.3, 0, 0.5], [0.35, 2.0, 0.1, 0.36], [-0.32, 2.05, -0.1, 0.38]]) { const s = new T.Mesh(new T.IcosahedronGeometry(r, 1), hoja); s.position.set(x, y, z); s.castShadow = true; planta.add(s) }
  const flor = new T.Mesh(new T.IcosahedronGeometry(0.2, 1), M('#ff5a7a', { rug: 0.6 })); flor.position.set(0.1, 2.75, 0.2); planta.add(flor)
  const grietas = new T.Group(); root.add(grietas)
  for (const [a, y, l, r] of [[30, 0.7, 0.9, 0.5], [100, 0.55, 0.7, -0.4], [190, 0.75, 0.8, 0.3], [280, 0.6, 0.75, -0.6], [150, 0.95, 0.5, 1.2], [330, 0.4, 0.5, 1.4]]) {
    const o = new T.Mesh(new T.BoxGeometry(0.08, l, 0.04), negro); const rr = 0.56 + y / 1.2 * 0.22 + 0.03; o.position.set(Math.sin(a * R) * rr, y, Math.cos(a * R) * rr); o.rotation.set(0, a * R, r); grietas.add(o)
  }
  const roto = piezas.map((_, i) => { const a = (i * 90 + 45) * R; return { p: [Math.sin(a) * 1.1, 0.05, Math.cos(a) * 1.1], r: [1.35 * Math.cos(a), i * 0.7, -1.35 * Math.sin(a)] } })
  const arma = (k, pegada) => {
    piezas.forEach((g, i) => { const q = suave((k - i * 0.08) / 0.7), d = roto[i], w = pegada ? [0.03 * (i % 2 ? 1 : -1), 0, 0.02 * i] : [0, 0, 0]
      g.position.set(d.p[0] * (1 - q), d.p[1] * (1 - q) + w[1], d.p[2] * (1 - q)); g.rotation.set(d.r[0] * (1 - q) + w[0], d.r[1] * (1 - q), d.r[2] * (1 - q) + w[2]) })
    const q = suave((k - 0.2) / 0.8); planta.position.set(0.9 * (1 - q), -0.95 * (1 - q), 0.6 * (1 - q)); planta.rotation.set(0, 0, 1.45 * (1 - q))
    piezas.forEach((g) => { g.children[0].material = pegada ? barroP : g.userData.m }); grietas.visible = false; root.rotation.z = pegada ? 0.06 : 0
  }
  return { root, arma }
}
function barroRoto() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#c2643a'; q.fillRect(0, 0, 512, 128)
  q.strokeStyle = '#141018'; q.lineWidth = 5; q.lineJoin = 'round'
  for (const [x0, y0] of [[40, 0], [150, 128], [250, 0], [380, 128], [470, 0]]) { q.beginPath(); q.moveTo(x0, y0); let x = x0, y = y0; for (let s = 0; s < 6; s++) { x += (s % 2 ? 14 : -12); y += y0 ? -20 : 20; q.lineTo(x, y) } q.stroke() }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx
}
function textura(texto, w, h, fondo = '#fff6e0', tinta = '#2a2a30', px = 0.6) {
  const c = document.createElement('canvas'); c.width = w * 120; c.height = h * 120; const q = c.getContext('2d'); q.fillStyle = fondo; q.fillRect(0, 0, c.width, c.height)
  q.fillStyle = tinta; q.font = `${h * 120 * px}px "Lilita One"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, c.width / 2, c.height * 0.54, c.width * 0.9)
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx
}
function vidrioRoto() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#a8c8e8'; q.fillRect(0, 0, 256, 256)
  q.strokeStyle = '#101820'; q.lineWidth = 4; const cx = 150, cy = 110
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + (i % 3) * 0.2; q.beginPath(); q.moveTo(cx, cy); let x = cx, y = cy; for (let s = 0; s < 4; s++) { x += Math.cos(a + (s % 2 ? 0.25 : -0.2)) * 40; y += Math.sin(a + (s % 2 ? 0.25 : -0.2)) * 40; q.lineTo(x, y) } q.stroke() }
  for (const r of [26, 58]) { q.beginPath(); for (let i = 0; i <= 11; i++) { const a = i / 11 * Math.PI * 2; q[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r * (1 + (i % 2) * 0.2), cy + Math.sin(a) * r) } q.stroke() }
  q.fillStyle = '#1a2a38'; q.beginPath(); q.arc(cx, cy, 14, 0, 7); q.fill()
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx
}

const lineas = [
  { color: NAR, tomas: [   // Aquí nada se rompe para siempre. Excepto una cosa.
    { luz: 'dia', alcance: 30, cam: { de: [-4.2, 3.4, -0.6], a: [-4.6, 3.3, -1.2], mira: [-10.5, 1.2, -1.0], fov: 38 }, sfx: [{ s: 'golpe', t: 0.05, gain: -4 }],
      haz(S, u) { CALLE(S); ventana(S, false); maceta(S, u < 0.5 ? 1 - u * 4 : sube(u, 0.5, 0.45)) } },
    { on: 'Excepto', luz: 'tarde', alcance: 30, cam: camF(TOP[0], 0, TOP[1], -90, 7, 4.2, 3.8, 36), sfx: [{ s: 'corte_seco', gain: -6 }],
      haz(S, u) { CALLE(S); pon(S.tono, TOP[0], TOP[1], -90, 'triste'); S.tono.pose({ head: [12, 0, 0] }) } }] },
  { color: NAR, tomas: [   // En este pueblo, todo lo roto se arregla solo.
    { luz: 'dia', alcance: 120, cam: { de: [4, 16, 34], a: [2, 14, 28], mira: [0, 2, -20], fov: 52 }, sfx: [{ s: 'campana', gain: -14 }],
      haz(S, u) { CALLE(S); ventana(S, false); maceta(S, 1); anda(S.v[0], -4, -2, 1.1, u * 3, 180, 'normal'); anda(S.v[1], 4, -20, 1.1, u * 3, 0, 'normal') } }] },
  { color: NAR, tomas: [   // Rompes una ventana, y a la mañana siguiente está nueva.
    { luz: 'dia', alcance: 30, cam: { de: [-6.4, 3.8, -3.5], a: [-6.8, 3.8, -3.5], mira: [VX, VY, VZ], fov: 42 }, sfx: [{ s: 'golpe', t: 0.22, gain: -2 }],
      haz(S, u) { CALLE(S); ventana(S, u > 0.24); if (u < 0.24) pelota(S, -6 - u / 0.24 * 6, VZ, 1.2 + u / 0.24 * 2.4); else pelota(S, -11.2 + (u - 0.24) * 2, VZ + 0.8, 0.55) } },
    { on: 'mañana', luz: 'dia', alcance: 30, cam: { de: [-6.4, 3.8, -3.5], a: [-6.6, 3.8, -3.6], mira: [VX, VY, VZ], fov: 40 }, sfx: [{ s: 'ding', t: 0.1, gain: -10 }],
      haz(S, u) { CALLE(S); ventana(S, false) } }] },
  { color: NAR, tomas: [   // Se cae una maceta, y los pedazos vuelven solitos a su lugar.
    { luz: 'dia', alcance: 25, cam: { de: [-7.2, 2.4, 1.6], a: [-7.6, 2.2, 1.0], mira: [MAC[0], 0.9, MAC[1]], fov: 36 }, sfx: [{ s: 'golpe', t: 0.08, gain: -4 }, { s: 'revelacion', t: 0.45, gain: -10 }],
      haz(S, u) { CALLE(S); maceta(S, u < 0.35 ? 0 : sube(u, 0.38, 0.55)) } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie tiene cuidado. Y yo, menos.
    { luz: 'dia', alcance: 40, cam: { de: [3.0, 5.4, 10.4], a: [2.4, 5.2, 9.6], mira: [-6.0, 2.2, -2.6], fov: 46 }, sfx: [{ s: 'golpe', t: 0.3, gain: -8 }],
      haz(S, u) { CALLE(S); ventana(S, u > 0.32); pon(S.v[2], -6.4, -1.6, -110, 'feliz'); S.v[2].pose({ legR: [u < 0.3 ? -30 + u * 250 : 45] }); if (u < 0.32) pelota(S, -7 - u * 14, -1.8 - u * 5, 0.55 + u * 8); pon(S.v[3], -3.6, -4.6, -60, 'feliz'); rie(S.v[3], u) } },
    { on: 'menos', luz: 'dia', alcance: 30, cam: camF(-4, 0, 2, 90, 6.2, 4.2, 3.8, 38), sfx: [{ s: 'boing', gain: -10 }],
      haz(S, u, p, env) { CALLE(S); pon(S.sticky, -4, 2, 90, 'falsa'); S.sticky.pose({ armR: [150, -10] }); habla(S.sticky, 'falsa', env, u) } }] },
  { color: NAR, tomas: [   // Pateaba el balón contra las ventanas. Total, mañana estaban nuevas.
    { luz: 'dia', alcance: 30, cam: { de: [-2, 3.6, 4.6], a: [-2.6, 3.6, 4.0], mira: [-10, 3, -3], fov: 46 }, sfx: [{ s: 'golpe', t: 0.42, gain: -2 }],
      haz(S, u) { CALLE(S); ventana(S, u > 0.42); pon(S.sticky, -4.4, -0.4, -100, 'decidido'); S.sticky.pose({ legR: [u < 0.3 ? -40 + u * 300 : 50] }); if (u < 0.42) pelota(S, -5.4 - (u - 0.1) / 0.32 * 6.6 * (u > 0.1), -0.6 - Math.max(0, u - 0.1) / 0.32 * 2.9, 0.55 + Math.max(0, u - 0.1) / 0.32 * 3) } },
    { on: 'mañana', luz: 'dia', alcance: 30, cam: camF(-4.4, 0, -0.4, 90, 6, 4.2, 3.8, 38, 10),
      haz(S, u) { CALLE(S); ventana(S, true); pon(S.sticky, -4.4, -0.4, 90, 'feliz'); S.sticky.pose({ armL: [20, 40], armR: [20, -40] }); rie(S.sticky, u) } }] },
  { color: NAR, tomas: [   // Mi mejor amigo, Toño, siempre me decía: un día vas a romper algo de verdad.
    { luz: 'dia', alcance: 30, cam: camF(1.2, 0, 3, -60, 7, 3.8, 3.2, 40, -15),
      haz(S, u, p, env) { CALLE(S); pon(S.tono, 1.2, 3, -60, 'normal'); pon(S.sticky, -1.6, 4.4, 120, 'feliz'); pelota(S, -0.2, 4.4); if (u > 0.35) { habla(S.tono, 'sospecha', env, u); S.tono.pose({ armR: [100, -20] }) } } }] },
  { color: NAR, tomas: [   // Yo me reía.
    { luz: 'dia', alcance: 30, cam: camF(-1.6, 0, 4.4, 120, 5.8, 4.2, 3.8, 36), sfx: [{ s: 'risa_eco', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -1.6, 4.4, 120, 'feliz'); rie(S.sticky, u) } }] },
  { color: NAR, tomas: [   // Una tarde, en el partido, Toño metió un gol en nuestra propia portería.
    { luz: 'tarde', alcance: 40, cam: { de: [3, 13, -7], a: [2.6, 12.4, -5.6], mira: [0, 1.2, 12], fov: 48 }, sfx: [{ s: 'silbato_juguete', t: 0.05, gain: -10 }],
      haz(S, u) { CALLE(S); S.gol.visible = true; S.k.forEach((c, i) => corre(c, -3 + i * 2, 6 + (i % 2) * 3, 1.2, u * 3 + i, i % 2 ? 0 : 180, 'decidido', i)); corre(S.sticky, 2.4, 9, 1, u * 2, 0, 'decidido'); corre(S.tono, -1, 10, 1.3, u * 3, 0, 'decidido'); pelota(S, -0.4 + u * 0.4, 11 + u * 4.6) } },
    { on: 'gol', luz: 'tarde', alcance: 30, cam: { de: [0, 3.2, 11.6], a: [0, 3.2, 12.0], mira: [0, 1.6, 17], fov: 46 }, sfx: [{ s: 'decepcion', t: 0.2, gain: -6 }],
      haz(S, u) { CALLE(S); S.gol.visible = true; pelota(S, Math.min(0.4, u), 15.6 + Math.min(1, u * 2) * 1.2); pon(S.portero, 1.8, 15.6, 180, 'asombro'); S.portero.pose({ armL: [120, 30], armR: [120, -30] }) } }] },
  { color: NAR, tomas: [   // Perdimos. Y le grité delante de todos.
    { luz: 'tarde', alcance: 30, cam: camF(-0.4, 0, 11, 180, 6.4, 3.4, 3.0, 40, 20),
      haz(S, u) { CALLE(S); S.gol.visible = true; pon(S.tono, -0.4, 11, 180, 'triste'); S.tono.pose({ head: [18, 0, 0] }); S.k.forEach((c, i) => pon(c, -4 + i * 2.4, 7.4 - (i % 2), 0, 'enojo')) } },
    { on: 'grité', luz: 'tarde', alcance: 30, cam: camF(1.6, 0, 7.6, -20, 6, 4.4, 3.9, 38), sfx: [{ s: 'latido', gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 1.6, 7.6, -20, 'enojo') } }] },
  { color: STK, tomas: [   // ¡Eres el peor! ¡No quiero volver a jugar contigo nunca!
    { luz: 'tarde', alcance: 30, cam: camF(1.6, 0, 7.6, -20, 5.2, 4.4, 3.9, 36), sfx: [{ s: 'golpe', t: 0.05, gain: -10 }],
      haz(S, u, p, env) { CALLE(S); pon(S.sticky, 1.6, 7.6, -20, 'enojo'); grita(S.sticky, u, 'enojo'); habla(S.sticky, 'grito', env, u) } },
    { on: 'contigo', luz: 'tarde', alcance: 30, cam: camF(-0.4, 0, 11, 160, 5, 3.4, 3.0, 36), sfx: [{ s: 'silencio_incomodo', gain: -14 }],
      haz(S, u) { CALLE(S); S.gol.visible = true; pon(S.tono, -0.4, 11, 160, 'llanto'); S.tono.pose({ head: [14, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Total, mañana se arreglaba. Como todo.
    { luz: 'tarde', alcance: 40, cam: { de: [4, 3.8, 0], a: [3.4, 3.8, -0.6], mira: [-1, 2.6, -8], fov: 46 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); anda(S.sticky, 0, -2, 1.0, u * 2.2, 180, 'sospecha'); pelota(S, 0.6, -2 - u * 2.2) } }] },
  { color: NAR, tomas: [   // Esa noche, el pueblo se arregló solo. La ventana. La maceta. El balón.
    { luz: 'noche', alcance: 120, cam: { de: [3, 18, 32], a: [2, 16, 26], mira: [0, 2, -20], fov: 50 }, sfx: [{ s: 'viento', gain: -14 }],
      haz(S, u) { CALLE(S) } },
    { on: 'ventana', luz: 'noche', alcance: 30, cam: { de: [-6.2, 3.8, -3.5], a: [-6.5, 3.8, -3.5], mira: [VX, VY, VZ], fov: 40 }, sfx: [{ s: 'revelacion', t: 0.1, gain: -8 }],
      haz(S, u) { CALLE(S); ventana(S, u < 0.4); S.frente = [-8, 5, -3.5, 3, '#a8d0ff'] } },
    { on: 'maceta', luz: 'noche', alcance: 25, cam: { de: [-7.2, 2.4, 1.6], a: [-7.4, 2.3, 1.3], mira: [MAC[0], 0.9, MAC[1]], fov: 36 }, sfx: [{ s: 'ding', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); maceta(S, sube(u, 0.05, 0.6)); S.frente = [-8.4, 3.6, 0.6, 3, '#a8d0ff'] } },
    { on: 'balón', luz: 'noche', alcance: 25, cam: { de: [3.6, 2.2, -1.2], a: [3.4, 2.0, -1.4], mira: [0.6, 0.6, -4.2], fov: 38 }, sfx: [{ s: 'pop_drive', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); pelota(S, 0.6, -4.2, 0.2 + 0.35 * sube(u, 0.1, 0.4)); S.pelota.scale.setScalar(0.5 + 0.5 * sube(u, 0.1, 0.4)); S.frente = [3, 4, -2, 3, '#a8d0ff'] } }] },
  { color: NAR, tomas: [   // En la mañana fui a buscar a Toño.
    { luz: 'dia', alcance: 40, cam: { de: [-0.6, 4.4, 6], a: [-0.2, 4.4, 5.4], mira: [9, 3, -6], fov: 44 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); ventana(S, false); anda(S.sticky, 4.6, -2.4, 1.2, u * 3.0, 120, 'feliz') } }] },
  { color: NAR, tomas: [   // Y Toño no me abrió.
    { luz: 'dia', alcance: 30, cam: { de: [3.6, 4.2, -1.0], a: [3.8, 4.2, -1.4], mira: [9.4, 3.6, -6.2], fov: 40 }, sfx: [{ s: 'puerta', t: 0.05, gain: -8 }, { s: 'puerta', t: 0.45, gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 8.2, -6, 90, u < 0.5 ? 'feliz' : 'triste'); S.sticky.pose({ armR: [u < 0.55 ? 95 + Math.sin(u * 40) * 10 : 0, -10] }) } }] },
  { color: NAR, tomas: [   // Ni ese día. Ni el siguiente.
    { luz: 'tarde', alcance: 30, cam: { de: [4, 4.6, 0.6], a: [4.2, 4.6, 0.2], mira: [10.4, 4.0, -6], fov: 40 },
      haz(S, u) { CALLE(S); pon(S.sticky, 8.2, -5.4, 90, 'triste'); S.sticky.pose({ head: [14, 0, 0] }) } },
    { on: 'siguiente', luz: 'noche', alcance: 30, cam: camF(8.2, 0, -6, -90, 5.4, 4.2, 3.8, 36, 20), sfx: [{ s: 'viento', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 8.2, -6, -90, 'llanto'); luzF(S, 8.2, -6, -90, 2.4) } }] },
  { color: NAR, tomas: [   // Fui donde la abuela Rosa, la más vieja del pueblo.
    { luz: 'tarde', alcance: 40, cam: { de: [-3.0, 4.2, 3.6], a: [-3.2, 4.2, 4.2], mira: [-8.4, 2.4, 10], fov: 46 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); S.banca.visible = true; sienta(S.abuela, BAN[0], 1.55, BAN[1], 90, 'calma'); anda(S.sticky, -5, 13, 0.8, u * 2, -150, 'triste') } }] },
  { color: ABU, tomas: [   // Aquí se arregla solo lo que se rompe por fuera, mijo.
    { luz: 'tarde', alcance: 30, cam: camF(BAN[0], 0, BAN[1], 90, 7.2, 3.6, 2.8, 38, 25),
      haz(S, u, p, env) { CALLE(S); S.banca.visible = true; sienta(S.abuela, BAN[0], 1.55, BAN[1], 90, 'calma'); habla(S.abuela, 'calma', env, u); luzF(S, BAN[0], BAN[1], 100, 2) } }] },
  { color: ABU, tomas: [   // Lo que se rompe por dentro… se arregla con las manos.
    { luz: 'tarde', alcance: 30, cam: camF(BAN[0], 0, BAN[1], 90, 6.0, 3.4, 2.8, 36, 10),
      haz(S, u, p, env) { CALLE(S); S.banca.visible = true; sienta(S.abuela, BAN[0], 1.55, BAN[1], 90, 'triste'); habla(S.abuela, 'calma', env, u); S.abuela.pose({ armR: [70, -20], armL: [70, 20] }); luzF(S, BAN[0], BAN[1], 100, 2) } },
    { on: 'manos', luz: 'tarde', alcance: 30, cam: camF(-6.2, 0, 10.4, -110, 5.2, 4.2, 3.8, 36), sfx: [{ s: 'latido', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -6.2, 10.4, -110, 'asombro'); luzF(S, -6.2, 10.4, -80, 2) } }] },
  { color: NAR, tomas: [   // Esa noche rompí mi maceta a propósito. Y no dejé que se arreglara sola.
    { luz: 'noche', alcance: 25, cam: { de: [-3.0, 5.2, 4.6], a: [-3.4, 5.0, 4.2], mira: [-9.8, 2.0, -2.0], fov: 50 }, sfx: [{ s: 'golpe', t: 0.32, gain: -2 }],
      haz(S, u) { CALLE(S); maceta(S, u < 0.3 ? 1 : 0); pon(S.sticky, -9.2, -3.0, -36, 'decidido'); if (u < 0.3) S.sticky.pose({ armR: [150, -10] }); luzF(S, -9.2, -3.0, 20, 3.4) } },
    { on: 'dejé', luz: 'noche', alcance: 25, cam: camF(-9.2, 0, -3.0, -36, 6, 3.2, 2.0, 42, 62),
      haz(S, u) { CALLE(S); maceta(S, 0.12 * Math.abs(Math.sin(u * 9))); pon(S.sticky, -9.2, -3.0, -36, 'decidido'); S.sticky.pose({ armL: [60, 20], armR: [60, -20], torso: [30, 0, 0] }); luzF(S, -9.2, -3.0, 20, 3.4) } }] },
  { color: NAR, tomas: [   // Recogí cada pedazo y la pegué yo. Quedó toda torcida.
    { luz: 'noche', alcance: 20, cam: { de: [-8.0, 2.6, 1.6], a: [-8.2, 2.5, 1.2], mira: [MAC[0], 0.9, MAC[1]], fov: 36 }, sfx: [{ s: 'papel', gain: -10 }],
      haz(S, u) { CALLE(S); maceta(S, sube(u, 0, 1.0) * 0.98); luzF(S, -9.2, 0.6, 200, 4.4) } },
    { on: 'torcida', luz: 'noche', alcance: 20, cam: { de: [-7.6, 2.4, 1.2], a: [-7.7, 2.4, 1.1], mira: [MAC[0], 1.2, MAC[1]], fov: 32 }, sfx: [{ s: 'ding', gain: -12 }],
      haz(S, u) { CALLE(S); maceta(S, 1, MAC[0], MAC[1], true); luzF(S, -9.2, 0.6, 200, 3) } }] },
  { color: NAR, tomas: [   // Se la llevé a Toño, con una nota que decía: perdóname.
    { luz: 'dia', alcance: 30, cam: { de: [4.6, 3.6, -9.4], a: [4.8, 3.6, -9.0], mira: [9.0, 1.8, -3.6], fov: 42 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); maceta(S, 1, 10.2, -4.4, true); S.nota.visible = true; S.nota.position.set(10.0, 0.6, -3.4); S.nota.rotation.set(-0.5, -Math.PI / 2, 0); pon(S.sticky, 7.4 - u * 0.6, -1.2, 146, 'triste') } },
    { on: 'perdóname', luz: 'dia', alcance: 20, cam: { de: [8.6, 1.8, -3.4], a: [8.7, 1.8, -3.4], mira: [10.0, 0.7, -3.4], fov: 34 }, sfx: [{ s: 'latido', gain: -8 }],
      haz(S, u) { CALLE(S); maceta(S, 1, 10.2, -4.4, true); S.nota.visible = true; S.nota.position.set(10.0, 0.6, -3.4); S.nota.rotation.set(-0.5, -Math.PI / 2, 0) } }] },
  { color: NAR, tomas: [   // Y Toño abrió la puerta.
    { luz: 'dia', alcance: 30, cam: camF(TOP[0], 0, TOP[1], -90, 8.4, 3.8, 3.0, 40, 30), sfx: [{ s: 'puerta', gain: -6 }],
      haz(S, u) { CALLE(S); S.puertaT.rotation.y = 1.3 * sube(u, 0, 0.4); maceta(S, 1, 10.2, -4.4, true); pon(S.tono, TOP[0] + 0.6 * (1 - sube(u, 0.2, 0.5)), TOP[1], -90, u < 0.5 ? 'asombro' : 'feliz'); luzF(S, TOP[0], TOP[1], -60, 2.6) } },
    { on: 'puerta', luz: 'dia', alcance: 30, cam: { de: [5.4, 4.2, -9.6], a: [5.6, 4.2, -9.2], mira: [9.2, 3.2, -5.4], fov: 40 }, sfx: [{ s: 'risa_eco', t: 0.4, gain: -14 }],
      haz(S, u) { CALLE(S); S.puertaT.rotation.y = 1.3; pon(S.tono, 9.6, -6, -90, 'feliz'); pon(S.sticky, 7.6, -4.8, 60, 'feliz'); const k = sube(u, 0.2, 0.5); S.tono.pose({ armL: [60 * k, 50 * k], armR: [60 * k, -50 * k] }); S.sticky.pose({ armL: [60 * k, 50 * k], armR: [60 * k, -50 * k] }) } }] },
  { color: NAR, tomas: [   // Ahora es la única cosa rota de todo el pueblo.
    { luz: 'tarde', alcance: 30, cam: { de: [3, 3.2, -1.6], a: [4.4, 3.0, -2.4], mira: [10.4, 1.2, -4.4], fov: 38 },
      haz(S, u) { CALLE(S); S.puertaT.rotation.y = 1.3; maceta(S, 1, 10.4, -4.4, true); luzF(S, 9, -4.4, -90, 2.4) } }] },
  { color: NAR, tomas: [   // Y es la que más quiero.
    { luz: 'tarde', alcance: 20, cam: { de: [3.8, 2.6, -3.2], a: [4.3, 2.5, -3.3], mira: [10.4, 1.4, -4.4], fov: 28 },
      haz(S, u) { CALLE(S); S.puertaT.rotation.y = 1.3; maceta(S, 1, 10.4, -4.4, true); luzF(S, 9, -4.4, -90, 2.4) } }] },
]

const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle() }
    S.extras = new T.Group(); const E = S.extras, pared = M('#e8dcc4', { tex: 'brick', rug: 0.9, rel: 0.4 }), madera = M('#7a3a2a', { tex: 'wood' }), marco = M('#f2ede2')
    // fachada de Sticky (mira a +x)
    caja(E, 0.4, 8, 12, pared, -12.4, 0, -6); caja(E, 0.3, 5.6, 2.8, madera, -12.15, 0, -8); caja(E, 0.2, 0.2, 0.2, M('#d8b04a', { metal: 0.5 }), -11.95, 2.8, -7)
    for (const [w, h, y, z] of [[0.3, 0.3, VY + 1.45, VZ], [0.3, 0.3, VY - 1.6, VZ]]) caja(E, w, h, 3.2, marco, -12.1, y, z)
    for (const z of [VZ - 1.5, VZ + 1.5]) caja(E, 0.3, 3.2, 0.3, marco, -12.1, VY - 1.6, z)
    S.vSana = M('#a8c8e8', { vidrio: 0.4, rug: 0.1 }); S.vRota = new T.MeshStandardMaterial({ map: vidrioRoto(), roughness: 0.2 })
    S.vid = new T.Mesh(new T.PlaneGeometry(2.8, 2.8), S.vSana); S.vid.position.set(VX, VY, VZ); S.vid.rotation.y = Math.PI / 2; E.add(S.vid)
    // fachada de Toño (mira a -x), con puerta que abre
    caja(E, 0.4, 8, 12, M('#c8e0d0', { tex: 'brick', rug: 0.9, rel: 0.4 }), 12.4, 0, -6)
    S.puertaT = new T.Group(); S.puertaT.position.set(12.1, 0, TOP[1] - 1.4); E.add(S.puertaT); caja(S.puertaT, 0.3, 5.6, 2.8, M('#2a6a8a', { tex: 'wood' }), 0, 0, 1.4)
    // portería
    S.gol = new T.Group(); const bl = M('#f4f4f4', { rug: 0.5 }); for (const x of [-3.2, 3.2]) caja(S.gol, 0.3, 3.4, 0.3, bl, x, 0, 0); caja(S.gol, 6.7, 0.3, 0.3, bl, 0, 3.3, 0); S.gol.position.set(GOL[0], 0, GOL[1])
    S.banca = banca(5); S.banca.position.set(BAN[0], 0, BAN[1]); S.banca.rotation.y = Math.PI / 2
    S.pelota = new T.Mesh(new T.SphereGeometry(0.55, 20, 14), M('#e83a3a', { rug: 0.35 })); S.pelota.castShadow = true
    S.mac = hacerMaceta()
    S.nota = new T.Mesh(new T.PlaneGeometry(1.4, 0.8), new T.MeshStandardMaterial({ map: textura('PERDÓNAME', 1.4, 0.8), roughness: 0.9, side: T.DoubleSide }))
    const wear = [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    const O = {
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear },
      tono: { name: 'tono', skin: '#c98d62', skinKeep: true, scale: 0.92, hair: { style: 'messy', color: '#2a1a14' }, top: { kind: 'hoodie', color: '#3aa85a' }, pants: { kind: 'jeans', color: '#2e3a52', shoes: 'sneakers' } },
      abuela: { name: 'abuela', skin: '#e0b088', skinKeep: true, body: 'old', scale: 0.92, top: { kind: 'sweater', color: '#b06bff', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#5a5d63' }, hair: { style: 'bun', color: '#d8d8dc' }, wear: ['nerd'] },
      portero: { name: 'portero', skin: '#e8b888', skinKeep: true, scale: 0.85, hair: { style: 'short', color: '#3a2418' }, top: { kind: 'tee', color: '#e8a030' }, pants: { kind: 'shorts', color: '#1f2a44' } },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 4).map((q) => someone(q)); S.k = libres.slice(8, 12).map((q) => { const c = someone(q); c.root.scale.setScalar(0.8); return c })
    S.todos = [S.sticky, S.tono, S.abuela, S.portero, ...S.v, ...S.k]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    S.cosas = [S.C.root, S.extras, S.gol, S.banca, S.pelota, S.mac.root, S.nota]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.pelota.scale.setScalar(1); S.puertaT.rotation.y = 0; ventana(S, false)
    S.frente = null; S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); if (S.C.root.visible) S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H } = env
    if (env.globalT < 1.9) {   // gancho: dos líneas grandes, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.6 ? (1.9 - env.globalT) / 0.3 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.095)}px "Lilita One"`
      for (const [t, y, col] of [['TODO SE ARREGLA', -W * 0.065, '#ffffff'], ['…MENOS UNA COSA', W * 0.065, '#ffd23a']]) { ctx.lineWidth = W * 0.02; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
