// Capítulo 21: EN ESTE PUEBLO, SI TE CHISTAN TE DUERMES… MENOS YO!!! (motor de cine, ver cine/nucleo.js)
// Fórmula "todos… menos yo" (tendencia HUSS / canal Hush) + regla de GELO + giro de culpa (El Relojero, Cap. 20):
// Doña Ofelia, la bibliotecaria, duerme al pueblo con un chist; Sticky nunca se duerme porque vive con audífonos.
// Mía descubre que el ruido que no deja dormir a su hermanito es la trompeta de Sticky. Corte seco: Sticky se duerme.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, mez, M, caja, fundir, azar } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { pan } from '../cine/utileria.js'
import { bici } from '../cine/comida.js'
import { banca } from '../cine/tejido.js'
import { pizarron, puesto } from '../cine/sombra.js'
import { letrero } from '../cine/lugares.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', MIA = '#ff9ad0'
const QX = 300, BX = 600, RX = 900   // salón, biblioteca, cuarto de Sticky (la calle está en 0)
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
/** se queda dormido de pie: k = 0 despierto, 1 cabeceando. */
const duerme = (c, k, u = 0) => { if (k > 0.45) cara(c, 'dormido'); const w = Math.sin(u * 2.2) * 3 * k; c.pose({ head: [30 * k + w, 0, 8 * k], torso: [10 * k, 0, 0], armL: [0, 5 - 3 * k], armR: [0, 5 - 3 * k] }) }
/** dormido sentado, de bruces sobre el pupitre o el mostrador. */
const bruces = (c, k, u = 0) => { if (k > 0.45) cara(c, 'dormido'); c.pose({ head: [40 * k, 0, 12 * k], torso: [32 * k + Math.sin(u * 2) * 2 * k, 0, 0], armL: [60 * k, -20 * k], armR: [60 * k, -20 * k] }) }
/** el dedo índice en los labios (chist). */
const chista = (c, k = 1, giro = 0) => { c.pose({ armR: [136 * k, -30 * k], armL: [0, 5] }); if (giro) { c.root.rotation.y += giro * R * k; c.pose({ head: [0, -giro * k, 0] }) } }
const sopla = (c) => c.pose({ armR: [92, -26], armL: [80, 22], head: [-6, 0, 0] })

// salón sencillo de 20 x 16 (biblioteca y escuela): piso, tres paredes y zoclo
function sala(pared, piso = '#a87448') {
  const g = new T.Group(), P = M(pared, { rug: 0.95 }), Z = M('#3a2a20')
  caja(g, 20, 0.5, 17, M(piso, { tex: 'planks', rug: 0.6 }), 0, -0.5, 0, 6); caja(g, 20.6, 0.4, 17.4, M('#e6e2d8'), 0, 11, 0)
  caja(g, 20, 11, 0.5, P, 0, 0, -8.2); caja(g, 0.5, 11, 17, P, -10, 0, 0); caja(g, 0.5, 11, 17, P, 10, 0, 0)
  for (const [w, d, x, z] of [[20, 0.2, 0, -7.9], [0.2, 17, -9.7, 0], [0.2, 17, 9.7, 0]]) caja(g, w, 0.6, d, Z, x, 0, z)
  return g
}
function estante(g, x, z, giro = 0, seed = 1) {
  const e = new T.Group(), r = azar(seed), mad = M('#5a3a24', { tex: 'wood', rug: 0.7 }), cols = ['#b8322c', '#2a5aa8', '#e8b030', '#3a8a4a', '#7a3a8a', '#e8e0cc', '#c86a2a', '#2a8a8a']
  caja(e, 6, 9, 0.3, mad, 0, 0, -0.65); for (const s of [-1, 1]) caja(e, 0.3, 9, 1.4, mad, s * 2.85, 0, 0); for (const y of [0.2, 2.4, 4.6, 6.8, 8.8]) caja(e, 6, 0.22, 1.4, mad, 0, y, 0)
  for (const y of [0.42, 2.62, 4.82, 7.02]) { let px = -2.6; while (px < 2.5) { const w = 0.22 + r() * 0.2, h = 1.3 + r() * 0.6; caja(e, w, h, 1.0, M(cols[Math.floor(r() * cols.length)]), px + w / 2, y, 0.05); px += w + 0.03 } }
  e.position.set(x, 0, z); e.rotation.y = giro * R; g.add(e); return e
}
function trompeta() {
  const g = new T.Group(), m = M('#ffc62e', { metal: 0.6, rug: 0.25 })
  const tubo = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.7, 12), m); tubo.rotation.x = Math.PI / 2; tubo.position.z = 0.4; g.add(tubo)
  const camp = new T.Mesh(new T.CylinderGeometry(0.62, 0.1, 0.75, 20, 1, true), M('#ffc62e', { metal: 0.6, rug: 0.25, lado: 1 })); camp.rotation.x = Math.PI / 2; camp.position.z = 1.6; g.add(camp)
  const lazo = new T.Mesh(new T.TorusGeometry(0.28, 0.07, 8, 20), m); lazo.rotation.y = Math.PI / 2; lazo.position.set(0, -0.2, 0.4); g.add(lazo)
  for (const z of [0.2, 0.42, 0.64]) { const k = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.42, 8), m); k.position.set(0, 0.24, z); g.add(k) }
  return g
}
function celular() {
  const g = new T.Group(); caja(g, 0.62, 1.15, 0.1, M('#15161c'), 0, -0.58, 0)
  const p = new T.Mesh(new T.PlaneGeometry(0.54, 1.0), new T.MeshBasicMaterial({ color: '#7ab8ff' })); p.position.set(0, 0, 0.06); g.add(p); return g
}
function cuna() {
  const g = new T.Group(), mad = M('#e8dcc8', { tex: 'wood', rug: 0.7 })
  caja(g, 4, 0.3, 2.4, mad, 0, 1.2, 0); caja(g, 3.7, 0.4, 2.1, M('#bfe0ff', { tex: 'fabric', liso: 1, rug: 1 }), 0, 1.5, 0)
  for (const s of [-1, 1]) { caja(g, 0.25, 3.4, 0.25, mad, s * 1.9, 0, 1.1); caja(g, 0.25, 3.4, 0.25, mad, s * 1.9, 0, -1.1); caja(g, 0.2, 1.6, 2.4, mad, s * 1.9, 1.5, 0) }
  for (const z of [-1.1, 1.1]) { caja(g, 4, 0.2, 0.2, mad, 0, 3.0, z); for (let x = -1.6; x <= 1.65; x += 0.4) caja(g, 0.1, 1.5, 0.1, mad, x, 1.5, z) }
  return g
}

const CALLE = (S) => { S.C.root.visible = true; S.extrasCalle.visible = true }
const SALON = (S) => { S.salon.visible = true }
const BIBLIO = (S, luz = 1) => { S.biblio.visible = true; S.lamparaB.intensity = 26 * luz }
const acuesta = (S) => { pon(S.sticky, RX - 6, -1.2, 0, 'dormido', 2.3); S.sticky.root.rotation.set(-Math.PI / 2, 0, 0); S.Q.cobija(true) }
const CUARTO = (S, cor = 1) => { S.Q.root.visible = true; S.Q.lampara(0); S.Q.cortina(cor); S.Q.cobija(false) }
const audif = (S, v) => { S.audif.visible = v }
// los 6 alumnos sentados (x, z) en el salón, mirando al pizarrón
const PUP = [[-5, -0.6], [0, -0.6], [5, -0.6], [-5, 4.2], [5, 4.2]]
const alumnos = (S, k = 0, u = 0, f = 'normal') => PUP.forEach(([x, z], i) => { sienta(S.k[i], QX + x, 1.7, z + 1.3, 180, f); if (k > 0) bruces(S.k[i], suave(k - i * 0.08), u + i) })

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si alguien te chista, te quedas dormido al instante.
    { luz: 'dia', alcance: 40, cam: { de: [5.6, 4.6, 12.4], a: [4.4, 4.4, 10.6], mira: [0, 3.6, 2], fov: 50 }, sfx: [{ s: 'chist', gain: 0 }, { s: 'whoosh_drive', t: 0.05, gain: -8 }],
      haz(S, u) { CALLE(S); const k = suave((u - 0.15) / 0.5); for (let i = 0; i < 3; i++) { pon(S.v[i], [-2.6, 0.4, 3.2][i], [1, 3, 0.4][i], [20, -10, -30][i], 'normal'); duerme(S.v[i], k, u + i) } pon(S.ofelia, -5.4, -4, 30, 'sospecha'); chista(S.ofelia) } },
    { on: 'dormido', luz: 'dia', alcance: 40, cam: { de: [4.4, 6.2, 13.4], a: [3.9, 6.0, 12.6], mira: [0.2, 3.4, 1.6], fov: 44 }, sfx: [{ s: 'ronquido', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); for (let i = 0; i < 3; i++) { pon(S.v[i], [-2.6, 0.4, 3.2][i], [1, 3, 0.4][i], [20, -10, -30][i], 'dormido'); duerme(S.v[i], 1, u + i) } } }] },
  { color: NAR, tomas: [   // El cartero se durmió encima de su bicicleta.
    { luz: 'dia', alcance: 40, cam: { de: [-7.6, 4.4, 14], a: [-7.0, 4.2, 12.6], mira: [-3, 2.6, 4], fov: 46 }, sfx: [{ s: 'chist', t: 0.3, gain: -6 }, { s: 'golpe', t: 1.0, gain: -10 }],
      haz(S, u) { CALLE(S); S.bici.visible = true; S.bici.position.set(-3, 0, 4); S.bici.rotation.set(0, Math.PI / 2, 0); pon(S.cartero, -3.6, 4.7, 90, 'normal'); bruces(S.cartero, suave((u - 0.5) / 0.5), u); S.cartero.pose({ legL: [40], legR: [40] }) } },
    { on: 'bicicleta', luz: 'dia', alcance: 40, cam: { de: [2.6, 5.4, 11.2], a: [2.2, 5.2, 10.6], mira: [-3.2, 2.8, 4.4], fov: 44 }, sfx: [{ s: 'ronquido', gain: -12 }],
      haz(S, u) { CALLE(S); S.bici.visible = true; S.bici.position.set(-3, 0, 4); S.bici.rotation.set(0, Math.PI / 2, 0); pon(S.cartero, -3.6, 4.7, 90, 'dormido'); bruces(S.cartero, 1, u); S.cartero.pose({ legL: [40], legR: [40] }) } }] },
  { color: NAR, tomas: [   // El panadero, con la cara en la masa.
    { luz: 'dia', alcance: 40, cam: { de: [4.6, 4.8, -2.4], a: [4.2, 4.6, -3.4], mira: [3, 3.4, -11], fov: 46 }, sfx: [{ s: 'chist', t: 0.1, gain: -8 }, { s: 'bonk_anime', t: 0.85, gain: -8 }],
      haz(S, u) { CALLE(S); S.panaderia.visible = true; pon(S.panadero, 3, -11.6, 0, 'feliz'); bruces(S.panadero, suave((u - 0.5) / 0.35), u) } },
    { on: 'masa', luz: 'dia', alcance: 40, cam: { de: [9.4, 6.0, -4.6], a: [9.0, 5.8, -5.2], mira: [3, 3.0, -11.2], fov: 44 }, sfx: [{ s: 'ronquido', gain: -12 }],
      haz(S, u) { CALLE(S); S.panaderia.visible = true; pon(S.panadero, 3, -11.6, 0, 'dormido'); bruces(S.panadero, 1, u) } }] },
  { color: NAR, tomas: [   // Y el alcalde se duerme en cada discurso, porque su esposa lo chista desde la primera fila.
    { luz: 'dia', alcance: 40, cam: { de: [3.0, 5.6, -14], a: [2.4, 5.4, -15.4], mira: [0, 4.8, -28], fov: 46 }, sfx: [{ s: 'campana', gain: -16 }],
      haz(S, u) { CALLE(S); S.tarima.visible = true; pon(S.alcalde, 0, -28, 0, 'feliz', 1.2); S.alcalde.pose({ armR: [110 + Math.sin(u * 5) * 15, 20] }); sienta(S.esposa, -1.6, 1.4, -22, 180, 'sospecha'); for (let i = 3; i < 6; i++) sienta(S.v[i], [1.8, 4.0, -3.6][i - 3], 1.4, -22, 180, 'normal') } },
    { on: 'esposa', luz: 'dia', alcance: 40, cam: { de: [-2.2, 4.0, -26.4], a: [-2.0, 4.0, -26.0], mira: [-1.6, 3.4, -22], fov: 42 }, sfx: [{ s: 'chist', t: 0.4, gain: -2 }],
      haz(S, u) { CALLE(S); S.tarima.visible = true; sienta(S.esposa, -1.6, 1.4, -22, 180, 'sospecha'); chista(S.esposa, suave(u / 0.4)); pon(S.alcalde, 0, -28, 0, 'feliz', 1.2) } },
    { on: 'fila', luz: 'dia', alcance: 40, cam: { de: [0.4, 6.0, -21.4], a: [0.3, 6.0, -22.0], mira: [0, 5.4, -28], fov: 38 }, sfx: [{ s: 'ronquido', t: 0.3, gain: -6 }],
      haz(S, u) { CALLE(S); S.tarima.visible = true; pon(S.alcalde, 0, -28, 0, 'dormido', 1.2); duerme(S.alcalde, 1, u); S.alcalde.pose({ armR: [20, 10] }) } }] },
  { color: NAR, tomas: [   // Pero a quien todos le temen es a Doña Ofelia, la bibliotecaria.
    { luz: 'tarde', alcance: 40, cam: { de: [0.6, 3.2, 14], a: [0.4, 3.4, 12], mira: [0, 4.6, 0], fov: 50 }, sfx: [{ s: 'pasos', gain: -6 }, { s: 'riser', t: 0.6, gain: -14 }],
      haz(S, u) { CALLE(S); anda(S.ofelia, 0, -2, 0.9, u, 0, 'sospecha'); for (let i = 0; i < 3; i++) { pon(S.v[i], [-5.6, 5.4, 6.4][i], [4, 3, 7][i], [120, -110, -140][i], 'miedo'); S.v[i].pose({ armL: [40, -20], armR: [40, -20] }) } } },
    { on: 'bibliotecaria', luz: 'tarde', alcance: 40, cam: { de: [0.6, 6.4, 6.6], a: [0.5, 6.5, 6.2], mira: [0, 6.2, 0.6], fov: 34 }, sfx: [{ s: 'revelacion', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 0.6, 0, 'sospecha'); cabeza(S.ofelia, -5, 0) } }] },
  { color: NAR, tomas: [   // Nunca habla. Solo se pone un dedo en los labios, y chista.
    { luz: 'tarde', alcance: 40, cam: { de: [1.4, 6.3, 7.0], a: [1.2, 6.3, 6.6], mira: [0, 6.0, 0.6], fov: 36 },
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 0.6, 10, 'normal') } },
    { on: 'dedo', luz: 'tarde', alcance: 40, cam: { de: [0.4, 5.9, 7.8], a: [0.4, 5.9, 7.4], mira: [0, 5.6, 0.6], fov: 34 }, sfx: [{ s: 'whoosh_drive', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 0.6, 0, 'sospecha'); chista(S.ofelia, suave(u / 0.35), 28) } },
    { on: 'chista', luz: 'tarde', alcance: 40, cam: { de: [0.2, 6.0, 6.6], a: [0.2, 6.0, 6.4], mira: [0, 5.8, 0.6], fov: 32 }, sfx: [{ s: 'chist', gain: 0 }],
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 0.6, 0, 'enojo'); chista(S.ofelia, 1, 28) } }] },
  { color: NAR, tomas: [   // Ha dormido a todo el pueblo. Menos a mí.
    { luz: 'tarde', alcance: 50, cam: { de: [8, 9, 16], a: [7, 9.4, 14], mira: [0, 2, 0], fov: 52 }, sfx: [{ s: 'ronquido', gain: -10 }],
      haz(S, u) { CALLE(S); for (let i = 0; i < 6; i++) { pon(S.v[i], [-4, -1, 2.4, 5, -2.4, 1][i], [2, 4.4, 1.4, 5, 7, -1][i], [30, -20, 10, -40, 60, 0][i], 'dormido'); duerme(S.v[i], 1, u + i) } pon(S.ofelia, -6, -5, 40, 'sospecha'); chista(S.ofelia) } },
    { on: 'menos', luz: 'tarde', alcance: 40, cam: { de: [3.2, 4.6, 9.4], a: [2.9, 4.6, 8.6], mira: [1.6, 4.2, 3.6], fov: 40 }, sfx: [{ s: 'ding', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); for (let i = 0; i < 3; i++) { pon(S.v[i], [-1, 2.4, -2.4][i], [4.4, 1.4, 7][i], [-20, 10, 60][i], 'dormido'); duerme(S.v[i], 1, u + i) } pon(S.sticky, 1.6, 3.6, 10, 'calma'); audif(S, true); S.sticky.pose({ head: [0, Math.sin(u * 7) * 8, Math.sin(u * 7) * 6] }) } }] },
  { color: NAR, tomas: [   // Un día me chistó en plena clase. Todos cayeron dormidos, y yo seguí despierto.
    { luz: 'interior', alcance: 30, cam: { de: [QX + 0.4, 6.0, 7.6], a: [QX + 0.4, 6.0, 7.0], mira: [QX, 5.0, -5], fov: 50 }, sfx: [{ s: 'chist', t: 0.75, gain: 0 }],
      haz(S, u) { SALON(S); pon(S.ofelia, QX, -5.2, 0, 'enojo'); chista(S.ofelia, suave((u - 0.4) / 0.3)); alumnos(S); sienta(S.sticky, QX, 1.7, 5.5, 180, 'calma'); audif(S, true) } },
    { on: 'todos', luz: 'interior', alcance: 30, cam: { de: [QX + 7.4, 5.4, -5.4], a: [QX + 7.0, 5.4, -5.0], mira: [QX - 1, 2.6, 2.4], fov: 52 }, sfx: [{ s: 'golpe', t: 0.2, gain: -12 }, { s: 'golpe', t: 0.35, gain: -12 }, { s: 'golpe', t: 0.5, gain: -12 }],
      haz(S, u) { SALON(S); alumnos(S, u / 0.6, u); sienta(S.sticky, QX, 1.7, 5.5, 180, 'asombro'); audif(S, true) } },
    { on: 'yo', luz: 'interior', alcance: 30, cam: { de: [QX - 0.6, 5.2, 0.6], a: [QX - 0.6, 5.2, 1.0], mira: [QX, 4.2, 5.5], fov: 40 }, sfx: [{ s: 'tictac', t: 0.1, gain: -12 }],
      haz(S, u) { SALON(S); alumnos(S, 1, u); sienta(S.sticky, QX, 1.7, 5.5, 180, 'asombro'); audif(S, true); cabeza(S.sticky, 0, Math.sin(u * 3) * 20) } }] },
  { color: NAR, tomas: [   // Nadie sabía por qué. Ni yo.
    { luz: 'interior', alcance: 30, cam: { de: [QX - 0.4, 4.6, 0.2], a: [QX - 0.3, 4.6, 1.2], mira: [QX, 4.2, 5.5], fov: 38 },
      haz(S, u) { SALON(S); alumnos(S, 1, u); sienta(S.sticky, QX, 1.7, 5.5, 180, 'normal'); audif(S, true); S.sticky.pose({ armR: [120, -30] }); cabeza(S.sticky, -8, 10, -10) } },
    { on: 'yo', luz: 'interior', alcance: 30, cam: { de: [QX, 5.2, -5], a: [QX, 5.2, -4.6], mira: [QX, 4.6, 5.5], fov: 34 }, sfx: [{ s: 'latido', gain: -10 }],
      haz(S, u) { SALON(S); pon(S.ofelia, QX + 1.6, -5.4, 0, 'sospecha'); alumnos(S, 1, u); sienta(S.sticky, QX, 1.7, 5.5, 180, 'miedo'); audif(S, true) } }] },
  { color: NAR, tomas: [   // Hasta que Mía, la chica nueva, me quitó un audífono.
    { luz: 'dia', alcance: 40, cam: { de: [4.8, 4.4, 9.8], a: [4.2, 4.4, 9.0], mira: [0.4, 3.8, 2.4], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 60, 'calma'); audif(S, true); S.sticky.pose({ head: [0, Math.sin(u * 7) * 8, 0] }); anda(S.mia, 3.6, 4.6, 0.9, Math.min(u, 1.2), -100, 'decidido') } },
    { on: 'quito', luz: 'dia', alcance: 40, cam: { de: [0.9, 5.0, 6.8], a: [0.8, 5.0, 6.4], mira: [0.2, 4.4, 2.4], fov: 38 }, sfx: [{ s: 'pop_drive', t: 0.2, gain: -4 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 60, 'asombro'); audif(S, true); pon(S.mia, 1.6, 2.9, -110, 'decidido'); S.mia.pose({ armL: [100 + 40 * suave(u / 0.3), -20] }) } }] },
  { color: MIA, tomas: [   // ¿Cómo la vas a oír, si traes audífonos todo el día?
    { luz: 'dia', alcance: 40, cam: { de: [-2.6, 4.6, 6.8], a: [-2.4, 4.6, 6.4], mira: [1.6, 4.0, 2.9], fov: 38 },
      haz(S, u, p, env) { CALLE(S); pon(S.mia, 1.6, 2.9, -110, 'enojo'); S.mia.pose({ armR: [90 + Math.sin(u * 6) * 10, 20] }); cara(S.mia, 'enojo', { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) }); pon(S.sticky, -0.6, 2, 60, 'asombro') } },
    { on: 'audifonos', luz: 'dia', alcance: 40, cam: { de: [-0.4, 5.6, 4.2], a: [-0.45, 5.6, 4.0], mira: [-0.6, 5.2, 2], fov: 32 }, sfx: [{ s: 'ding', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 30, 'asombro'); audif(S, true) } }] },
  { color: NAR, tomas: [   // Tenía razón. Nunca me los quitaba. Ni para dormir.
    { luz: 'dia', alcance: 40, cam: { de: [0.6, 5.0, 7.4], a: [0.5, 5.0, 7.0], mira: [-0.4, 4.4, 2], fov: 40 },
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 20, 'triste'); audif(S, true); cabeza(S.sticky, 14, 0) } },
    { on: 'dormir', luz: 'noche', alcance: 30, cam: { de: [RX - 1.8, 7.4, -2.6], a: [RX - 2.0, 7.2, -3.0], mira: [RX - 6, 2.4, -5.4], fov: 46 }, sfx: [{ s: 'ronquido', t: 0.3, gain: -10 }],
      haz(S, u) { CUARTO(S); S.Q.lampara(0.3); acuesta(S); audif(S, true) } }] },
  { color: NAR, tomas: [   // Esa noche, Mía me llevó a la biblioteca.
    { luz: 'noche', alcance: 40, cam: { de: [3.4, 4.4, 14], a: [2.8, 4.2, 12], mira: [0, 4.6, -6], fov: 48 }, sfx: [{ s: 'pasos', gain: -8 }, { s: 'viento', gain: -16 }],
      haz(S, u) { CALLE(S); S.fachada.visible = true; anda(S.mia, 0.6, 4, 1.0, u, 180, 'decidido'); anda(S.sticky, -1.2, 5.4, 1.0, u, 180, 'miedo', 1); audif(S, true) } },
    { on: 'biblioteca', luz: 'noche', alcance: 40, cam: { de: [0, 3.0, 2], a: [0, 3.6, 1], mira: [0, 9, -12], fov: 54 }, sfx: [{ s: 'puerta', t: 0.3, gain: -8 }],
      haz(S, u) { CALLE(S); S.fachada.visible = true } }] },
  { color: NAR, tomas: [   // Doña Ofelia estaba adentro, meciendo una cuna.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 5.6, 5.4, 7.2], a: [BX + 5.0, 5.4, 6.6], mira: [BX - 0.4, 3.2, -2.4], fov: 46 }, sfx: [{ s: 'reloj_tictac', gain: -14 }],
      haz(S, u) { BIBLIO(S); const m = Math.sin(u * 2.4) * 0.08; S.cuna.rotation.z = m; S.bebe.root.rotation.z = m; pon(S.ofelia, BX - 2.8, -2.6, 90, 'calma'); S.ofelia.pose({ armR: [60 + m * 100, 0], armL: [60 - m * 100, 0], head: [16, 0, 0] }) } },
    { on: 'cuna', luz: 'ambar', alcance: 30, cam: { de: [BX + 0.2, 6.6, 2.6], a: [BX + 0.1, 6.6, 2.2], mira: [BX - 0.2, 2.6, -2.4], fov: 40 },
      haz(S, u) { BIBLIO(S); const m = Math.sin(u * 2.4) * 0.08; S.cuna.rotation.z = m; S.bebe.root.rotation.z = m } }] },
  { color: NAR, tomas: [   // Era la abuela de Mía. Y en la cuna estaba su hermanito.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 0.4, 5.0, 8.4], a: [BX + 0.2, 5.0, 7.8], mira: [BX - 1.2, 3.8, -1.2], fov: 48 },
      haz(S, u) { BIBLIO(S); S.cuna.rotation.z = 0; pon(S.ofelia, BX - 2.8, -2.6, 60, 'calma'); pon(S.mia, BX - 0.6, 1.4, 160, 'feliz'); S.mia.pose({ armL: [40, -30] }); pon(S.sticky, BX + 2.6, 1.6, 230, 'asombro'); audif(S, true) } },
    { on: 'hermanito', luz: 'ambar', alcance: 30, cam: { de: [BX - 0.1, 5.4, -0.2], a: [BX - 0.1, 5.3, -0.4], mira: [BX - 0.2, 2.2, -2.4], fov: 40 },
      haz(S, u) { BIBLIO(S); cara(S.bebe, Math.sin(u * 1.4) > 0.7 ? 'triste' : 'normal') } }] },
  { color: NAR, tomas: [   // Llevaba semanas sin dormir, porque cada noche lo despertaba un ruido horrible.
    { luz: 'ambar', alcance: 30, cam: { de: [BX - 0.1, 5.4, -0.4], a: [BX - 0.1, 5.2, -0.8], mira: [BX - 0.2, 2.2, -2.4], fov: 38 },
      haz(S, u) { BIBLIO(S); cara(S.bebe, 'triste') } },
    { on: 'despertaba', luz: 'ambar', alcance: 30, cam: { de: [BX + 4.2, 5.0, 4.0], a: [BX + 3.8, 5.0, 3.6], mira: [BX - 2.4, 4.4, -2.4], fov: 42 }, sfx: [{ s: 'sirena', t: 0.4, gain: -18 }],
      haz(S, u) { BIBLIO(S); cara(S.bebe, 'llanto'); pon(S.ofelia, BX - 2.8, -2.6, 70, 'triste'); S.ofelia.pose({ armL: [40, -30], armR: [40, -30] }); cabeza(S.ofelia, 16, 0) } }] },
  { color: NAR, tomas: [   // Mía me enseñó un video en su celular.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 3.2, 5.2, 4.8], a: [BX + 3.0, 5.2, 4.4], mira: [BX + 1.2, 4.2, 1.2], fov: 40 }, sfx: [{ s: 'clic', t: 0.5, gain: -10 }],
      haz(S, u) { BIBLIO(S); pon(S.mia, BX - 0.2, 1.0, 70, 'sospecha'); S.mia.pose({ armR: [80, -10] }); S.cel.visible = true; pon(S.sticky, BX + 2.6, 1.6, 250, 'normal'); audif(S, true) } },
    { on: 'celular', luz: 'ambar', alcance: 30, cam: { de: [BX + 3.0, 4.4, 4.6], a: [BX + 2.8, 4.3, 4.2], mira: [BX + 0.8, 3.8, 1.0], fov: 44 }, sfx: [{ s: 'glitch', gain: -14 }],
      haz(S, u) { BIBLIO(S); pon(S.mia, BX - 0.2, 1.0, 70, 'sospecha'); S.mia.pose({ armR: [95, -35], head: [20, 0, 0] }); S.cel.visible = true } }] },
  { color: NAR, tomas: [   // Una trompeta desafinada, a medianoche, en mi ventana.
    { luz: 'noche', alcance: 30, cam: { de: [RX + 2.5, 6.4, -13], a: [RX + 2.5, 6.2, -11.6], mira: [RX + 2.5, 5.4, -4], fov: 40 }, sfx: [{ s: 'trompeta_desafinada', t: 0.1, gain: -4 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(1); pon(S.sticky, RX + 2.5, -6.3, 180, 'feliz'); audif(S, true); sopla(S.sticky); S.tromp.visible = true; S.sticky.pose({ torso: [0, 0, Math.sin(u * 5) * 5] }) } },
    { on: 'ventana', luz: 'noche', alcance: 30, cam: { de: [RX + 3.6, 5.0, -12.4], a: [RX + 3.3, 5.0, -11.8], mira: [RX + 2.5, 4.6, -6.3], fov: 36 }, sfx: [{ s: 'sirena', t: 0.3, gain: -16 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(1); pon(S.sticky, RX + 2.5, -6.3, 180, 'feliz'); audif(S, true); sopla(S.sticky); S.tromp.visible = true; cabeza(S.sticky, -6, Math.sin(u * 6) * 10) } }] },
  { color: NAR, tomas: [   // Era yo. Tocando con los audífonos puestos, sin escucharme.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 3.4, 5.4, 3.6], a: [BX + 3.3, 5.4, 3.2], mira: [BX + 2.6, 4.6, 1.6], fov: 32 }, sfx: [{ s: 'revelacion', gain: -8 }],
      haz(S, u) { BIBLIO(S); pon(S.sticky, BX + 2.6, 1.6, 250, 'terror'); audif(S, true) } },
    { on: 'audifonos', luz: 'noche', alcance: 30, cam: { de: [RX - 1.6, 5.8, -4.0], a: [RX - 1.2, 5.8, -4.4], mira: [RX + 2.5, 5.0, -6.3], fov: 40 }, sfx: [{ s: 'trompeta_desafinada', gain: -8 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(1); pon(S.sticky, RX + 2.5, -6.3, 180, 'feliz'); audif(S, true); sopla(S.sticky); S.tromp.visible = true } }] },
  { color: NAR, tomas: [   // Doña Ofelia no le chistaba al pueblo. Me chistaba a mí.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 1.4, 6.0, 1.8], a: [BX + 1.2, 6.0, 1.4], mira: [BX - 2.8, 5.8, -2.6], fov: 38 },
      haz(S, u) { BIBLIO(S); pon(S.ofelia, BX - 2.8, -2.6, 50, 'triste') } },
    { on: 'mi', luz: 'ambar', alcance: 30, cam: { de: [BX + 3.2, 5.0, 3.0], a: [BX + 3.1, 5.0, 2.8], mira: [BX + 2.6, 4.6, 1.6], fov: 32 }, sfx: [{ s: 'chist', gain: -4 }],
      haz(S, u) { BIBLIO(S); pon(S.sticky, BX + 2.6, 1.6, 250, 'llanto'); audif(S, true) } }] },
  { color: NAR, tomas: [   // Y yo era el único que no la escuchaba.
    { luz: 'ambar', alcance: 30, cam: { de: [BX + 6.6, 5.4, 6.4], a: [BX + 6.2, 5.4, 6.0], mira: [BX + 1, 4.0, -0.6], fov: 46 }, sfx: [{ s: 'triste', gain: -14 }],
      haz(S, u) { BIBLIO(S); pon(S.ofelia, BX - 2.8, -2.6, 60, 'triste'); pon(S.mia, BX - 0.2, 1.0, 70, 'triste'); pon(S.sticky, BX + 2.6, 1.6, 250, 'triste'); audif(S, true); cabeza(S.sticky, 18, 0) } }] },
  { color: NAR, tomas: [   // Esa noche guardé la trompeta, y me quité los audífonos.
    { luz: 'interior', alcance: 30, cam: { de: [RX + 7.4, 6.2, 5.4], a: [RX + 7.0, 6.0, 5.0], mira: [RX + 3, 3.0, -2], fov: 48 }, sfx: [{ s: 'puerta', t: 0.3, gain: -12 }],
      haz(S, u) { CUARTO(S); S.Q.lampara(1); pon(S.sticky, RX + 2, -1, 200, 'calma'); S.sticky.pose({ armR: [50, 0] }); audif(S, true); S.estuche.visible = true; S.estuche.rotation.x = -1.2 * (1 - suave(u / 0.8)) } },
    { on: 'quite', luz: 'interior', alcance: 30, cam: { de: [RX + 2.6, 5.4, 5.6], a: [RX + 2.5, 5.4, 5.0], mira: [RX + 2, 4.4, -1], fov: 40 }, sfx: [{ s: 'pop_drive', t: 0.3, gain: -8 }],
      haz(S, u) { CUARTO(S); S.Q.lampara(1); pon(S.sticky, RX + 2, -1, 0, 'calma'); const k = suave(u / 0.5); audif(S, k < 0.6); S.sticky.pose({ armL: [150 * (1 - k) + 20 * k, 40], armR: [150 * (1 - k) + 20 * k, 40] }) } }] },
  { color: NAR, tomas: [   // Doña Ofelia me miró, y se puso un dedo en los labios.
    { luz: 'noche', alcance: 40, cam: { de: [-3.6, 5.6, 10], a: [-3.2, 5.6, 9.4], mira: [0, 5.6, 2], fov: 40 }, sfx: [{ s: 'viento', gain: -18 }],
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 2, -20, 'calma') } },
    { on: 'dedo', luz: 'noche', alcance: 40, cam: { de: [-0.6, 5.8, 9.4], a: [-0.5, 5.8, 8.9], mira: [0, 5.6, 2], fov: 34 },
      haz(S, u) { CALLE(S); pon(S.ofelia, 0, 2, -10, 'calma'); chista(S.ofelia, suave(u / 0.5), 28) } }] },
  { color: NAR, tomas: [   // Dormí como nunca.   (corte seco)
    { luz: 'noche', alcance: 30, cam: { de: [RX - 3.2, 6.6, -4.4], a: [RX - 3.6, 6.2, -4.8], mira: [RX - 6, 2.6, -5.8], fov: 40 }, sfx: [{ s: 'chist', gain: -6 }],
      haz(S, u) { CUARTO(S); S.Q.lampara(0.25); S.estuche.visible = true; S.estuche.rotation.x = 0; acuesta(S); audif(S, false) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), Q: cuarto() }
    S.Q.root.position.set(RX, 0, 0)
    // escuela
    S.salon = sala('#e8dcc0'); caja(S.salon, 20, 11, 0.5, M('#e8dcc0', { rug: 0.95 }), 0, 0, 8.4); S.salon.position.set(QX, 0, 0); const pz = pizarron(9, 3.6); pz.position.set(0, 7.2, -7.8); S.salon.add(pz)
    for (const [x, z] of [...PUP, [0, 4.2]]) { caja(S.salon, 2.2, 0.2, 1.4, M('#c8a070', { tex: 'wood' }), x, 2.6, z); caja(S.salon, 0.2, 2.6, 0.2, M('#555'), x, 0, z); caja(S.salon, 1.4, 0.2, 1.4, M('#9a6a3e', { tex: 'wood' }), x, 1.5, z + 1.3); caja(S.salon, 0.15, 1.5, 0.15, M('#555'), x, 0, z + 1.3) }
    // biblioteca
    S.biblio = sala('#3d5a4c'); S.biblio.position.set(BX, 0, 0)
    for (const [x, z, g] of [[-6.5, -7.2, 0], [0, -7.2, 0], [6.5, -7.2, 0], [-9.0, -2, 90], [-9.0, 4.4, 90], [9.0, -2, -90]]) estante(S.biblio, x, z, g, x * 7 + z)
    caja(S.biblio, 7, 0.06, 5, M('#7a2f3a', { tex: 'fabric', liso: 1, rug: 1 }), 0, 0, 0.6)
    S.cuna = cuna(); S.cuna.position.set(-0.2, 0, -2.4); S.biblio.add(S.cuna)
    S.lamparaB = new T.PointLight('#ffcf8a', 26, 30, 1.3); S.lamparaB.position.set(-2, 8, 0); S.biblio.add(S.lamparaB)
    // calle: panadería, tarima del alcalde y fachada de la biblioteca
    S.extrasCalle = new T.Group()
    S.panaderia = new T.Group(); const pu = puesto('#e8a040'); pu.position.set(3, 0, -12.4); S.panaderia.add(pu); for (let i = 0; i < 5; i++) { const p = pan(0.7); p.position.set(1.4 + i * 0.8, 3.1, -10.6); S.panaderia.add(p) }
    caja(S.panaderia, 1.6, 0.35, 1.0, M('#f2e6cc', { rug: 1 }), 3, 2.95, -10.8)
    S.tarima = new T.Group(); caja(S.tarima, 8, 1.2, 4, M('#8a2a2a', { tex: 'fabric', liso: 1 }), 0, 0, -28.4); caja(S.tarima, 1.2, 3.2, 1, M('#5a3a24', { tex: 'wood' }), 1.6, 1.2, -27.2)
    for (const z of [-22]) { const b = banca(12); b.position.set(0, 0, z); S.tarima.add(b) }
    S.fachada = new T.Group(); caja(S.fachada, 16, 12, 1, M('#c9b48a', { tex: 'brick' }), 0, 0, -12); caja(S.fachada, 3.4, 5.4, 0.4, M('#3a2a20', { tex: 'wood' }), 0, 0, -11.4)
    const lt = letrero('BIBLIOTECA', 7, 1.6); lt.position.set(0, 7.4, -11.3); S.fachada.add(lt)
    for (const x of [-5, 5]) caja(S.fachada, 2.6, 2.6, 0.3, M('#ffd98a', { luz: '#ffb84a', k: 1.2 }), x, 4.4, -11.4)
    S.extrasCalle.add(S.panaderia, S.tarima, S.fachada)
    S.bici = bici()
    // reparto
    const wear = [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    const O = {
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear },
      ofelia: { name: 'ofelia', skin: '#e8c4a0', skinKeep: true, body: 'girl', scale: 1.18, hair: { style: 'bun', color: '#b8b8c2' }, top: { kind: 'sweater', color: '#2f4a3a' }, pants: { kind: 'skirt', color: '#3a2a2a', shoes: '#2a1a14' }, wear: [['nerd', '#3a2418'], ['necklace', '#d8b04a']] },
      mia: { name: 'mia', skin: '#d9a679', skinKeep: true, body: 'girl', scale: 0.88, hair: { style: 'long', color: '#2a1a14' }, top: { kind: 'hoodie', color: '#e85a8a' }, pants: { kind: 'jeans', color: '#2e3a52', shoes: 'sneakers' }, lashes: true },
      cartero: { name: 'cartero', skin: '#c98d62', skinKeep: true, hair: { style: 'none' }, top: { kind: 'jacket', color: '#2a4a8a' }, pants: { kind: 'plain', color: '#1f2a44' }, wear: [['cap', '#2a4a8a'], ['bag', '#8a5a2a']] },
      panadero: { name: 'panadero', skin: '#e8b888', skinKeep: true, body: 'chubby', hair: { style: 'swept', color: '#3a2418' }, top: { kind: 'chef', color: '#f4f4f4' }, pants: { kind: 'plain', color: '#3a3a44' } },
      alcalde: { name: 'alcalde', skin: '#d8a878', skinKeep: true, hair: { style: 'swept', color: '#e4e4ea' }, top: { kind: 'suit', color: '#1f3a5a', tie: '#d8b04a' }, pants: { kind: 'plain', color: '#16202e' } },
      esposa: { name: 'esposa', skin: '#f0c8a8', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#6a3a1a' }, top: { kind: 'blouse', color: '#a83a5a' }, pants: { kind: 'skirt', color: '#3a2a3a', shoes: '#3a2a20' } },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    S.audif = S.sticky.wear('headphones', '#22242c', '#2a7af2')
    S.tromp = trompeta(); S.tromp.scale.setScalar(0.9); S.tromp.position.set(0, -0.9, 0.5); S.tromp.rotation.x = Math.PI / 2; S.sticky.parts.armR.add(S.tromp)
    S.cel = celular(); S.cel.scale.setScalar(1.6); S.cel.position.set(0, -1.0, 0.5); S.cel.rotation.x = Math.PI / 2; S.mia.parts.armR.add(S.cel)
    S.estuche = new T.Group(); caja(S.estuche, 2.6, 0.9, 1.2, M('#2a1a14', { tex: 'fabric', liso: 1 }), 0, 0, 0); S.estuche.position.set(RX + 4.2, 0, -2.4)
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 6).map((q) => someone(q)); S.k = libres.slice(6, 12).map((q) => { const c = someone(q); c.root.scale.setScalar(0.78); return c })
    S.bebe = Classic({ name: 'bebe', skin: '#f0c8a0', skinKeep: true, hair: { style: 'none' }, top: { kind: 'onesie', color: '#9fd0ff' }, pants: { kind: 'plain', color: '#9fd0ff', shoes: '#9fd0ff' } }); S.bebe.root.scale.setScalar(0.34); S.bebe.root.rotation.order = 'YXZ'
    S.todos = [S.sticky, S.ofelia, S.mia, S.cartero, S.panadero, S.alcalde, S.esposa, ...S.v, ...S.k]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    S.cuna.add(S.bebe.root); S.bebe.root.position.set(0, 1.75, 0.6); S.bebe.root.rotation.set(-Math.PI / 2, 0, 0); cara(S.bebe, 'dormido')
    S.cosas = [S.C.root, S.Q.root, S.salon, S.biblio, S.extrasCalle, S.panaderia, S.tarima, S.fachada, S.bici, S.estuche]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.tromp.visible = false; S.cel.visible = false; S.audif.visible = false; S.cuna.rotation.z = 0; cara(S.bebe, 'dormido')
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
    if (env.globalT < 1.8) {   // gancho del primer segundo: cuatro palabras grandes, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.55 ? (1.8 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.12)}px "Lilita One"`
      for (const [t, y, col] of [['SI TE CHISTAN', -W * 0.07, '#ffffff'], ['TE DUERMES', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
