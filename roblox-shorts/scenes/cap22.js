// Capítulo 22: EN ESTE PUEBLO, SI TE RÍES FLOTAS… MENOS YO!!! (motor de cine, ver cine/nucleo.js)
// Fórmula "todos… menos yo" + regla visible (reír = flotar) + giro: Sticky sí se ríe, a escondidas, caminando por el
// techo de su cuarto (las huellas lo delatan), desde que de niño se fue volando y el pueblo se burló. Mía lo hace reír
// en la plaza y todos flotan con ellos. Corte seco: el alcalde, solo en el piso.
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

// el que se ríe: cara feliz, brazos arriba, se sacude; h = altura a la que flota
const rie = (c, u, f = 'feliz') => { cara(c, f, { habla: 0.6 + 0.4 * Math.abs(Math.sin(u * 16)) }); c.pose({ torso: [Math.sin(u * 18) * 5, 0, Math.sin(u * 9) * 3] }) }
const flota = (c, h, u, f = 'feliz') => { c.root.position.y += h + Math.sin(u * 2.2 + c.root.position.x) * 0.3 * Math.min(1, h / 2); rie(c, u, f); c.pose({ armL: [150, -25], armR: [150, -25], legL: [-14], legR: [20] }) }
const sube = (u, a, d = 0.8) => suave((u - a) / d)
// vecinos de la plaza: posición (x, z, giro)
const VEC = [[-4, 2, 30], [-1, 4.4, -20], [2.4, 1.4, 10], [5, 5, -40], [-2.4, 7, 60], [1, -1, 0]]
const vecinos = (S, alto, u, f = 'feliz') => VEC.forEach(([x, z, g], i) => { pon(S.v[i], x, z, g, f); if (alto) flota(S.v[i], alto[i], u + i, f) })
const ALTO = [5, 8, 3.5, 6.5, 10, 4]

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si te ríes, empiezas a flotar.
    { luz: 'dia', alcance: 40, cam: { de: [5.2, 3.0, 13], a: [4.4, 3.4, 11], mira: [0, 5.4, 2], fov: 50 }, sfx: [{ s: 'risa_eco', gain: -8 }, { s: 'boing', t: 0.4, gain: -10 }],
      haz(S, u) { CALLE(S); for (let i = 0; i < 3; i++) { pon(S.v[i], [-2.6, 0.4, 3.2][i], [1, 3, 0.4][i], [20, -10, -30][i], 'feliz'); flota(S.v[i], 4 * sube(u, 0.15 + i * 0.12), u + i) } } },
    { on: 'flotar', luz: 'dia', alcance: 50, cam: { de: [8, 8, 18], a: [7, 9.5, 16], mira: [0, 7, 0], fov: 52 }, sfx: [{ s: 'whoosh_drive', gain: -12 }],
      haz(S, u) { CALLE(S); vecinos(S, ALTO, u) } }] },
  { color: NAR, tomas: [   // El panadero trabaja amarrado al mostrador.
    { luz: 'dia', alcance: 40, cam: { de: [4.6, 5.2, -2.4], a: [4.2, 5.2, -3.4], mira: [3, 4.6, -11], fov: 46 }, sfx: [{ s: 'risa_eco', t: 0.3, gain: -14 }],
      haz(S, u) { CALLE(S); S.panaderia.visible = true; S.cuerda.visible = true; pon(S.panadero, 3, -11.6, 0, 'feliz'); flota(S.panadero, 2.2, u); S.panadero.pose({ armL: [80, -10], armR: [80, -10] }) } },
    { on: 'mostrador', luz: 'dia', alcance: 40, cam: { de: [9.6, 6.4, -3.4], a: [9.0, 6.4, -4.2], mira: [3, 5.2, -11.4], fov: 46 }, sfx: [{ s: 'pop_drive', gain: -12 }],
      haz(S, u) { CALLE(S); S.panaderia.visible = true; S.cuerda.visible = true; pon(S.panadero, 3, -11.6, 0, 'feliz'); flota(S.panadero, 2.2, u); S.panadero.pose({ armL: [70 + Math.sin(u * 8) * 10, -10], armR: [70, -10] }) } }] },
  { color: NAR, tomas: [   // En los cumpleaños, los niños se van volando como globos.
    { luz: 'dia', alcance: 40, cam: { de: [-4.4, 4.0, 12], a: [-3.8, 4.4, 10.6], mira: [0, 5, 0], fov: 48 }, sfx: [{ s: 'risa_eco', gain: -12 }],
      haz(S, u) { CALLE(S); S.globos.visible = true; S.globos.position.set(0, 0, 0); for (let i = 0; i < 4; i++) { pon(S.k[i], [-3, -1, 1, 3][i], [2, 3.4, 2.6, 1.6][i], [20, 0, -10, -30][i], 'feliz'); flota(S.k[i], 3 * sube(u, 0.2 + i * 0.15), u + i) } } },
    { on: 'globos', luz: 'dia', alcance: 50, cam: { de: [0, 2.6, 9], a: [0, 3.0, 8], mira: [0, 11, 0], fov: 56 }, sfx: [{ s: 'pop_drive', gain: -10 }, { s: 'pop_drive', t: 0.4, gain: -12 }],
      haz(S, u) { CALLE(S); S.globos.visible = true; S.globos.position.set(0, 4 + u * 2, 0); for (let i = 0; i < 4; i++) { pon(S.k[i], [-3, -1, 1, 3][i], [2, 3.4, 2.6, 1.6][i], [20, 0, -10, -30][i], 'feliz'); flota(S.k[i], 6 + i * 1.4 + u * 2, u + i) } } }] },
  { color: NAR, tomas: [   // Y el alcalde prohibió los chistes después de las ocho, porque la gente amanecía en los techos.
    { luz: 'dia', alcance: 40, cam: { de: [3.0, 5.6, -14], a: [2.4, 5.4, -15.4], mira: [0, 4.8, -28], fov: 46 }, sfx: [{ s: 'campana', gain: -16 }],
      haz(S, u) { CALLE(S); S.tarima.visible = true; pon(S.alcalde, 0, -28, 0, 'enojo', 1.2); S.alcalde.pose({ armR: [110 + Math.sin(u * 5) * 15, 20] }); for (let i = 3; i < 6; i++) sienta(S.v[i], [1.8, 4.0, -3.6][i - 3], 1.4, -22, 180, 'triste') } },
    { on: 'ocho', luz: 'dia', alcance: 40, cam: { de: [0.4, 6.0, -21.4], a: [0.3, 6.0, -22.0], mira: [0, 5.4, -28], fov: 38 }, sfx: [{ s: 'golpe', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); S.tarima.visible = true; pon(S.alcalde, 0, -28, 0, 'enojo', 1.2); S.alcalde.pose({ armR: [150, -10], armL: [40, -20] }) } },
    { on: 'techos', luz: 'tarde', alcance: 50, cam: { de: [6, 9, 14], a: [5.4, 10, 12.4], mira: [0, 11, 0], fov: 50 }, sfx: [{ s: 'ronquido', gain: -10 }],
      haz(S, u) { CALLE(S); VEC.forEach(([x, z], i) => { pon(S.v[i], x, z, 0, 'dormido'); S.v[i].root.position.y = 9 + (i % 3) * 1.6 + Math.sin(u * 2 + i) * 0.2; S.v[i].root.rotation.x = -Math.PI / 2 }) } }] },
  { color: NAR, tomas: [   // Todo el pueblo ha flotado alguna vez. Menos yo.
    { luz: 'dia', alcance: 50, cam: { de: [-8, 6, 17], a: [-6.8, 7.4, 15], mira: [0, 6.5, 1], fov: 52 },
      haz(S, u) { CALLE(S); vecinos(S, ALTO, u, 'calma'); for (let i = 0; i < 4; i++) { pon(S.k[i], [-6, 6.5, -5, 4][i], [-2, -3, 5, 8][i], 0, 'feliz'); flota(S.k[i], 3 + i * 2, u + i) } } },
    { on: 'menos', luz: 'dia', alcance: 40, cam: { de: [3.2, 4.6, 9.4], a: [2.9, 4.6, 8.6], mira: [1.6, 4.4, 3.6], fov: 40 }, sfx: [{ s: 'ding', t: 0.2, gain: -10 }],
      haz(S, u) { CALLE(S); vecinos(S, ALTO, u, 'calma'); pon(S.sticky, 1.6, 3.6, 10, 'normal') } }] },
  { color: NAR, tomas: [   // Nunca me han visto reír. Ni una vez.
    { luz: 'dia', alcance: 40, cam: { de: [0.9, 5.6, 8.4], a: [0.8, 5.6, 7.8], mira: [0, 5.2, 2], fov: 38 },
      haz(S, u) { CALLE(S); pon(S.sticky, 0, 2, 0, 'normal'); for (let i = 0; i < 2; i++) { pon(S.v[i], [-3, 3][i], [-4, -6][i], 0, 'feliz'); flota(S.v[i], 5 + i * 2, u + i) } } },
    { on: 'vez', luz: 'dia', alcance: 40, cam: { de: [0.3, 5.8, 6.4], a: [0.3, 5.8, 6.0], mira: [0, 5.6, 2], fov: 32 }, sfx: [{ s: 'tictac', gain: -14 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0, 2, 0, 'sospecha') } }] },
  { color: NAR, tomas: [   // Hasta que llegó Mía, la chica nueva, y se propuso hacerme reír.
    { luz: 'dia', alcance: 40, cam: { de: [4.8, 4.4, 9.8], a: [4.2, 4.4, 9.0], mira: [0.4, 3.8, 2.4], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 60, 'normal'); anda(S.mia, 3.6, 4.6, 0.9, Math.min(u, 1.2), -100, 'feliz') } },
    { on: 'propuso', luz: 'dia', alcance: 40, cam: { de: [-1.6, 4.8, 6.8], a: [-1.4, 4.8, 6.4], mira: [1.6, 4.2, 2.9], fov: 38 }, sfx: [{ s: 'ding', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.6, 2.9, -110, 'decidido'); S.mia.pose({ armR: [150, -20] }); pon(S.sticky, -0.6, 2, 60, 'normal') } }] },
  { color: MIA, tomas: [   // ¿Qué hace una vaca en un terremoto? ¡Leche batida!
    { luz: 'dia', alcance: 40, cam: { de: [-2.6, 4.6, 6.8], a: [-2.4, 4.6, 6.4], mira: [1.6, 4.0, 2.9], fov: 38 },
      haz(S, u, p, env) { CALLE(S); pon(S.mia, 1.6, 2.9, -110, 'feliz'); S.mia.pose({ armR: [90 + Math.sin(u * 6) * 10, 20] }); cara(S.mia, 'feliz', { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) }); pon(S.sticky, -0.6, 2, 60, 'normal') } },
    { on: 'batida', luz: 'dia', alcance: 40, cam: { de: [-2.8, 4.4, 5.8], a: [-2.6, 4.8, 5.4], mira: [1.4, 4.8, 2.9], fov: 44 }, sfx: [{ s: 'boing', t: 0.3, gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.6, 2.9, -110, 'feliz'); flota(S.mia, 1.8 * sube(u, 0.2, 0.6), u); pon(S.sticky, -0.6, 2, 60, 'normal') } }] },
  { color: NAR, tomas: [   // Media plaza salió volando. Yo, ni una sonrisa.
    { luz: 'dia', alcance: 50, cam: { de: [6, 3.6, 15], a: [5, 5, 13], mira: [0, 6, 1], fov: 54 }, sfx: [{ s: 'risa_eco', gain: -6 }, { s: 'whoosh_drive', t: 0.3, gain: -10 }],
      haz(S, u) { CALLE(S); vecinos(S, ALTO.map((h) => h * sube(u, 0.05, 0.9)), u); pon(S.mia, 1.6, 2.9, -110, 'feliz'); flota(S.mia, 1.8, u); pon(S.sticky, -0.6, 2, 60, 'normal') } },
    { on: 'yo', luz: 'dia', alcance: 40, cam: { de: [-0.4, 5.6, 6.2], a: [-0.45, 5.6, 5.9], mira: [-0.6, 5.2, 2], fov: 32 }, sfx: [{ s: 'tictac', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.6, 2, 20, 'normal') } }] },
  { color: NAR, tomas: [   // Probó con cosquillas. Con caras raras. Con un pastel en la cara.
    { luz: 'dia', alcance: 40, cam: { de: [3.4, 4.4, 7.6], a: [3.0, 4.4, 7.0], mira: [0.4, 3.6, 2.4], fov: 42 }, sfx: [{ s: 'risa_eco', gain: -16 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.4, 2.6, -100, 'feliz'); S.mia.pose({ armL: [95 + Math.sin(u * 20) * 14, -10], armR: [95 + Math.cos(u * 20) * 14, -10] }); pon(S.sticky, -0.4, 2, 80, 'normal') } },
    { on: 'caras', luz: 'dia', alcance: 40, cam: { de: [-0.8, 5.0, 6.6], a: [-0.6, 5.0, 6.2], mira: [1.4, 4.6, 2.6], fov: 34 }, sfx: [{ s: 'boing', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.4, 2.6, -35, u < 0.5 ? 'falsa' : 'grito'); cabeza(S.mia, 0, 0, Math.sin(u * 10) * 18); S.mia.pose({ armL: [150, -40], armR: [150, -40] }) } },
    { on: 'pastel', luz: 'dia', alcance: 40, cam: { de: [2.6, 5.0, 8.4], a: [2.4, 5.0, 8.0], mira: [0, 4.6, 2.2], fov: 40 }, sfx: [{ s: 'golpe', t: 0.45, gain: -4 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.6, 2.6, -110, 'feliz'); S.mia.pose({ armR: [90, -10] }); pon(S.sticky, -0.4, 2, 80, 'normal'); const k = sube(u, 0.05, 0.4); S.tarta.visible = true; S.tarta.position.set(1.0 - 1.0 * k, 4.2 + 1.2 * k, 2.6 - 0.2 * k); S.tarta.rotation.set(0, 0, Math.PI / 2 * k) } }] },
  { color: NAR, tomas: [   // Nada.
    { luz: 'dia', alcance: 40, cam: { de: [-0.2, 5.6, 8.0], a: [-0.2, 5.6, 7.6], mira: [-0.4, 5.2, 2], fov: 36 }, sfx: [{ s: 'goteo', t: 0.3, gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.4, 2, 10, 'normal'); S.crema.visible = true; S.crema.position.set(-0.4 + 0.17 * 0.8, 4.9, 2 + 0.98 * 0.8); S.crema.rotation.y = 10 * R; S.crema.scale.setScalar(0.6) } }] },
  { color: NAR, tomas: [   // Esa noche, Mía se coló por mi ventana.
    { luz: 'noche', alcance: 30, cam: { de: [RX - 1.6, 5.8, 2.0], a: [RX - 1.2, 5.8, 1.4], mira: [RX + 2.5, 5.0, -6.3], fov: 44 }, sfx: [{ s: 'viento', gain: -14 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); pon(S.mia, RX + 2.5, -7.2 + 1.2 * sube(u, 0.1, 0.8), 0, 'sospecha', 2.6 - 2.6 * sube(u, 0.3, 0.7)) } },
    { on: 'ventana', luz: 'noche', alcance: 30, cam: { de: [RX + 0.6, 5.2, 3.2], a: [RX + 0.6, 5.2, 2.6], mira: [RX + 2.5, 4.8, -5.4], fov: 40 }, sfx: [{ s: 'pasos', gain: -14 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); pon(S.mia, RX + 2.5, -5.4, 0, 'sospecha'); cabeza(S.mia, 0, Math.sin(u * 2) * 30) } }] },
  { color: NAR, tomas: [   // Y vio el techo de mi cuarto.
    { luz: 'noche', alcance: 30, cam: { de: [RX + 3.4, 4.2, -1.6], a: [RX + 3.2, 4.2, -2.0], mira: [RX + 2.4, 6.4, -5.0], fov: 42 },
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); S.huellas.visible = true; pon(S.mia, RX + 2.4, -5.0, 160, 'asombro'); cabeza(S.mia, -40 * sube(u, 0.2, 0.6), 0) } },
    { on: 'techo', luz: 'noche', alcance: 30, cam: { de: [RX + 1, 3.6, 3], a: [RX - 0.5, 3.6, 1.6], mira: [RX, 11, -2], fov: 62 }, sfx: [{ s: 'revelacion', gain: -8 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); S.huellas.visible = true } }] },
  { color: NAR, tomas: [   // Estaba lleno de huellas. Mis huellas.
    { luz: 'noche', alcance: 30, cam: { de: [RX - 3, 3.2, 3.6], a: [RX + 3, 3.2, 2.0], mira: [RX, 11, -3], fov: 64 }, sfx: [{ s: 'latido', gain: -8 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); S.huellas.visible = true } },
    { on: 'mis', luz: 'noche', alcance: 30, cam: { de: [RX + 2.4, 5.4, -3.2], a: [RX + 2.6, 5.4, -3.0], mira: [RX + 7.6, 4.8, 0.4], fov: 40 }, sfx: [{ s: 'puerta', gain: -8 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); S.Q.puerta(1); S.huellas.visible = true; pon(S.sticky, RX + 7.4, 0.6, -110, 'miedo') } }] },
  { color: MIA, tomas: [   // ¿Tú caminas en el techo?
    { luz: 'noche', alcance: 30, cam: { de: [RX + 5.2, 5.4, -0.6], a: [RX + 5.0, 5.4, -1.0], mira: [RX + 2.4, 5.0, -5.0], fov: 36 },
      haz(S, u, p, env) { CUARTO(S, 0); S.Q.lampara(0.15); S.huellas.visible = true; pon(S.mia, RX + 2.4, -5.0, 40, 'asombro'); cara(S.mia, 'asombro', { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) }); S.mia.pose({ armR: [150, -20] }) } },
    { on: 'techo', luz: 'noche', alcance: 30, cam: { de: [RX + 4.4, 5.6, -1.6], a: [RX + 4.6, 5.6, -1.4], mira: [RX + 7.4, 5.2, 0.6], fov: 32 },
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.15); S.Q.puerta(1); pon(S.sticky, RX + 7.4, 0.6, -120, 'triste') } }] },
  { color: NAR, tomas: [   // Sí me río. Todas las noches. Solo, donde nadie me ve.
    { luz: 'interior', alcance: 30, cam: { de: [RX + 6, 4.2, 6], a: [RX + 5.2, 4.4, 5.2], mira: [RX - 1.5, 7.6, -1.5], fov: 58 }, sfx: [{ s: 'risa_eco', gain: -10 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.6); S.huellas.visible = true; pon(S.sticky, RX - 3 + Math.min(u, 2) * 0.9, -1.5, 90, 'feliz'); S.sticky.root.position.y = 10.8; S.sticky.root.rotation.z = Math.PI; S.sticky.walk(u * 4, 26); rie(S.sticky, u) } },
    { on: 'nadie', luz: 'interior', alcance: 30, cam: { de: [RX + 3.4, 3.0, 4.4], a: [RX + 3.0, 3.0, 4.0], mira: [RX, 7.8, -2], fov: 54 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CUARTO(S, 0); S.Q.lampara(0.6); S.huellas.visible = true; pon(S.sticky, RX - 1.5 + Math.min(u, 2) * 0.8, -2, 90, 'feliz'); S.sticky.root.position.y = 10.8; S.sticky.root.rotation.z = Math.PI; S.sticky.walk(u * 4, 26); rie(S.sticky, u) } }] },
  { color: NAR, tomas: [   // Cuando tenía cinco años, me reí tanto en la plaza que me fui volando.
    { luz: 'tarde', alcance: 40, cam: { de: [2.6, 3.0, 9], a: [2.4, 3.4, 8.2], mira: [0, 3.6, 2], fov: 44 }, sfx: [{ s: 'flashback', gain: -8 }, { s: 'risa_eco', t: 0.4, gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.chico, 0, 2, 20, 'feliz'); flota(S.chico, 2.5 * sube(u, 0.3, 0.8), u); pon(S.esposa, 2.4, 2.4, -60, 'asombro'); S.esposa.pose({ armR: [130, -20] }) } },
    { on: 'volando', luz: 'tarde', alcance: 50, cam: { de: [0.6, 2.4, 10], a: [0.6, 2.6, 9.4], mira: [0, 12, 2], fov: 56 }, sfx: [{ s: 'viento', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.chico, 0, 2, 20, 'llanto'); flota(S.chico, 9 + u * 2, u, 'llanto'); pon(S.esposa, 2.4, 2.4, -60, 'grito'); S.esposa.pose({ armR: [160, -20], armL: [160, -20] }) } }] },
  { color: NAR, tomas: [   // Tuvieron que bajarme los bomberos. Y todo el pueblo se rió de mí.
    { luz: 'tarde', alcance: 50, cam: { de: [7, 4.4, 12], a: [6.4, 5, 10.8], mira: [0, 7, 2], fov: 50 }, sfx: [{ s: 'sirena', gain: -14 }],
      haz(S, u) { CALLE(S); S.escalera.visible = true; pon(S.chico, 0, 2, 20, 'llanto'); flota(S.chico, 9, u, 'llanto'); pon(S.cartero, 1.6, 4.6, 180, 'decidido'); S.cartero.root.position.y = 3 + u * 2.4; S.cartero.root.position.z = 4.6 - u * 1.2; S.cartero.pose({ armL: [150, -10], armR: [130, -10] }) } },
    { on: 'rio', luz: 'tarde', alcance: 50, cam: { de: [-6, 4, 13], a: [-5.4, 4.6, 12], mira: [0, 4.6, 2], fov: 52 }, sfx: [{ s: 'risa_eco', gain: -4 }],
      haz(S, u) { CALLE(S); vecinos(S, ALTO.map((h) => h * 0.25), u); VEC.forEach((_, i) => S.v[i].pose({ armR: [90, -10] })); pon(S.cartero, 0.6, 3.2, 160, 'normal'); pon(S.chico, 1.6, 3.4, 200, 'llanto', 2.4) } }] },
  { color: NAR, tomas: [   // Desde ese día, solo me río a escondidas.
    { luz: 'interior', alcance: 30, cam: { de: [RX + 2.6, 4.6, 4.4], a: [RX + 2.2, 4.6, 3.8], mira: [RX - 5.6, 3.4, -3.6], fov: 42 }, sfx: [{ s: 'triste', gain: -14 }],
      haz(S, u) { CUARTO(S); S.Q.lampara(0.8); S.huellas.visible = true; sienta(S.sticky, RX - 5.2, 1.8, -2.4, 90, 'triste'); cabeza(S.sticky, 18, 0) } }] },
  { color: NAR, tomas: [   // Al día siguiente, Mía me llevó a la plaza y me dio la mano.
    { luz: 'dia', alcance: 40, cam: { de: [6, 4.4, 12], a: [5.2, 4.4, 10.6], mira: [0, 3.6, 2], fov: 48 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); anda(S.mia, -1.2, -2, 0.9, u, 0, 'feliz'); anda(S.sticky, 1.2, -2, 0.9, u, 0, 'normal', 1.5); for (let i = 0; i < 4; i++) pon(S.v[i], [-5, 5, -4, 4.4][i], [4, 3, -3, -4][i], [60, -60, 30, -30][i], 'normal') } },
    { on: 'mano', luz: 'dia', alcance: 40, cam: { de: [0, 4.0, 6.4], a: [0, 4.0, 6.0], mira: [0, 3.6, 2], fov: 40 }, sfx: [{ s: 'ding', gain: -14 }],
      haz(S, u) { CALLE(S); pon(S.mia, -0.9, 2, 30, 'calma'); pon(S.sticky, 0.9, 2, -30, 'normal'); S.mia.pose({ armR: [40, 10] }); S.sticky.pose({ armL: [40, 10] }) } }] },
  { color: MIA, tomas: [   // Si te vas volando, me voy contigo.
    { luz: 'dia', alcance: 40, cam: { de: [1.8, 5.2, 6.0], a: [1.6, 5.2, 5.6], mira: [-0.9, 4.8, 2], fov: 34 },
      haz(S, u, p, env) { CALLE(S); pon(S.mia, -0.9, 2, 30, 'calma'); cara(S.mia, 'calma', { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) }); pon(S.sticky, 0.9, 2, -30, 'normal') } }] },
  { color: NAR, tomas: [   // Y me contó el peor chiste del mundo.
    { luz: 'dia', alcance: 40, cam: { de: [-2.4, 5.0, 6.4], a: [-2.2, 5.0, 6.0], mira: [0.3, 4.8, 2], fov: 38 }, sfx: [{ s: 'pop_drive', gain: -14 }],
      haz(S, u) { CALLE(S); pon(S.mia, -0.3, 2, 70, 'feliz'); cabeza(S.mia, 10, 0, 16); S.mia.pose({ armR: [110, 30] }); pon(S.sticky, 0.9, 2, -30, 'sospecha') } },
    { on: 'peor', luz: 'dia', alcance: 40, cam: { de: [1.4, 5.6, 5.4], a: [1.3, 5.6, 5.2], mira: [0.9, 5.4, 2], fov: 30 }, sfx: [{ s: 'latido', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0.9, 2, -10, 'falsa'); S.sticky.pose({ torso: [Math.sin(u * 30) * 2, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Me reí. Y esta vez no estaba solo.
    { luz: 'dia', alcance: 40, cam: { de: [0.4, 3.4, 8.4], a: [0.4, 4.4, 7.6], mira: [0, 6.4, 2], fov: 48 }, sfx: [{ s: 'risa_eco', gain: -6 }, { s: 'boing', t: 0.2, gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0.9, 2, -10, 'feliz'); flota(S.sticky, 3 * sube(u, 0.1), u); pon(S.mia, -0.9, 2, 10, 'feliz'); flota(S.mia, 3 * sube(u, 0.25), u + 1) } },
    { on: 'solo', luz: 'dia', alcance: 50, cam: { de: [0.4, 2.4, 9.6], a: [0.4, 2.8, 9], mira: [0, 10, 2], fov: 54 }, sfx: [{ s: 'whoosh_drive', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0.8, 2, -10, 'feliz'); flota(S.sticky, 6 + u * 1.5, u); pon(S.mia, -0.8, 2, 10, 'feliz'); flota(S.mia, 6 + u * 1.5, u + 1); S.mia.pose({ armR: [90, -60] }); S.sticky.pose({ armL: [90, -60] }) } }] },
  { color: NAR, tomas: [   // Esa tarde, todo el pueblo flotó con nosotros.
    { luz: 'tarde', alcance: 60, cam: { de: [7, 4, 20], a: [5.6, 12, 17], mira: [0, 9, 0], fov: 54 }, sfx: [{ s: 'risa_eco', gain: -8 }],
      haz(S, u) { CALLE(S); vecinos(S, ALTO.map((h) => h + 2), u); for (let i = 0; i < 4; i++) { pon(S.k[i], [-6, 6.5, -5, 4][i], [-2, -3, 5, 8][i], 0, 'feliz'); flota(S.k[i], 4 + i * 2, u + i) }
        for (const [c, x, z, h] of [[S.panadero, -7, -6, 7], [S.cartero, 7, -5, 9], [S.esposa, -3, -8, 11], [S.ofelia, 4, -9, 6]]) { pon(c, x, z, 0, 'feliz'); flota(c, h, u + x) }
        pon(S.sticky, 0.8, 2, -10, 'feliz'); flota(S.sticky, 8, u); pon(S.mia, -0.8, 2, 10, 'feliz'); flota(S.mia, 8, u + 1) } }] },
  { color: NAR, tomas: [   // Menos el alcalde. Él nunca entiende los chistes.   (corte seco)
    { luz: 'tarde', alcance: 40, cam: { de: [2.2, 4.4, 9], a: [2.0, 4.6, 8.4], mira: [0, 5, 2], fov: 40 }, sfx: [{ s: 'silencio_incomodo', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.alcalde, 0, 2, 0, 'sospecha'); cabeza(S.alcalde, -24, 0, Math.sin(u * 2) * 6); S.alcalde.pose({ armR: [150, -40] }) } }] },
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
    // utilería del Cap. 22: cuerda del panadero, globos, escalera de bomberos, pastel y crema, huellas en el techo
    S.cuerda = new T.Group(); caja(S.cuerda, 0.12, 2.4, 0.12, M('#c8a070', { tex: 'fabric' }), 3, 0, -11.0); caja(S.cuerda, 0.5, 0.4, 0.5, M('#5a3a24', { tex: 'wood' }), 3, 0, -11.0)
    S.globos = new T.Group(); for (let i = 0; i < 7; i++) { const c = ['#e83a3a', '#2a7af2', '#ffd23a', '#3ac46a', '#e85a8a', '#ff8a2a', '#8a5ae8'][i], b = new T.Mesh(new T.SphereGeometry(0.62, 18, 14), M(c, { rug: 0.25 })); b.scale.y = 1.18; b.position.set(-3.6 + i * 1.2, 8 + (i % 3) * 0.9, 2 + (i % 2)); S.globos.add(b); caja(S.globos, 0.03, 2.2, 0.03, M('#eeeeee'), b.position.x, b.position.y - 2.9, b.position.z) }
    S.escalera = new T.Group(); { const e = new T.Group(), rj = M('#c8261c', { metal: 0.3, rug: 0.5 }); for (const x of [-0.6, 0.6]) caja(e, 0.18, 13, 0.18, rj, x, 0, 0); for (let y = 0.6; y < 13; y += 1.1) caja(e, 1.3, 0.12, 0.14, M('#d8d8d8', { metal: 0.6 }), 0, y, 0); e.position.set(1.6, 0, 7); e.rotation.x = -0.36; S.escalera.add(e) }
    S.tarta = new T.Group(); { const t1 = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.55, 24), M('#f8c8d8', { rug: 0.7 })), t2 = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.14, 24), M('#ffffff', { rug: 0.4 })); t2.position.y = 0.3; S.tarta.add(t1, t2) }
    S.crema = new T.Group(); { const m = M('#fff6f0', { rug: 0.5 }); for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(0.28 + (i % 3) * 0.08, 12, 10), m); b.position.set(Math.cos(i * 1.7) * 0.55, Math.sin(i * 2.3) * 0.45, (i % 2) * 0.1); S.crema.add(b) } }
    S.huellas = new T.Group(); { const m = M('#2a2a30', { rug: 1 }); for (let i = 0; i < 26; i++) { const x = -7 + i * 0.62, z = Math.sin(i * 0.5) * 3 - 2 + (i % 2 ? 0.55 : -0.55); caja(S.huellas, 0.55, 0.04, 0.95, m, x, 10.74, z) } for (let i = 0; i < 14; i++) caja(S.huellas, 0.55, 0.04, 0.95, m, -3 + (i % 2) * 0.6, 10.74, -6 + i * 0.75); S.huellas.position.set(RX, 0, 0) }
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
    O.chico = { ...O.sticky, name: 'chico', wear: [['scarf', '#2a7af2']] }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    S.chico.root.scale.setScalar(0.62)
    S.audif = S.sticky.wear('headphones', '#22242c', '#2a7af2')
    S.tromp = trompeta(); S.tromp.scale.setScalar(0.9); S.tromp.position.set(0, -0.9, 0.5); S.tromp.rotation.x = Math.PI / 2; S.sticky.parts.armR.add(S.tromp)
    S.cel = celular(); S.cel.scale.setScalar(1.6); S.cel.position.set(0, -1.0, 0.5); S.cel.rotation.x = Math.PI / 2; S.mia.parts.armR.add(S.cel)
    S.estuche = new T.Group(); caja(S.estuche, 2.6, 0.9, 1.2, M('#2a1a14', { tex: 'fabric', liso: 1 }), 0, 0, 0); S.estuche.position.set(RX + 4.2, 0, -2.4)
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 6).map((q) => someone(q)); S.k = libres.slice(6, 12).map((q) => { const c = someone(q); c.root.scale.setScalar(0.78); return c })
    S.bebe = Classic({ name: 'bebe', skin: '#f0c8a0', skinKeep: true, hair: { style: 'none' }, top: { kind: 'onesie', color: '#9fd0ff' }, pants: { kind: 'plain', color: '#9fd0ff', shoes: '#9fd0ff' } }); S.bebe.root.scale.setScalar(0.34); S.bebe.root.rotation.order = 'YXZ'
    S.todos = [S.sticky, S.chico, S.ofelia, S.mia, S.cartero, S.panadero, S.alcalde, S.esposa, ...S.v, ...S.k]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    S.cuna.add(S.bebe.root); S.bebe.root.position.set(0, 1.75, 0.6); S.bebe.root.rotation.set(-Math.PI / 2, 0, 0); cara(S.bebe, 'dormido')
    S.cosas = [S.C.root, S.Q.root, S.salon, S.biblio, S.extrasCalle, S.panaderia, S.tarima, S.fachada, S.bici, S.estuche, S.cuerda, S.globos, S.escalera, S.tarta, S.huellas, S.crema]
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
      for (const [t, y, col] of [['SI TE RÍES', -W * 0.07, '#ffffff'], ['FLOTAS', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
