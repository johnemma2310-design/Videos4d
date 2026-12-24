// Largo "Sticky Sobrevivió 11 Días SIN DORMIR" (9 min) en estilo documental animado 3D: barrio 3D (cine/barrio.js),
// departamento 3D (cine/toon.js) y personajes 2D recortados (cine/recorte.js). Plantilla y reglas: scenes/ilus02.js.
// Cada línea del guion (voice/timing.json) tiene 1-3 tomas que cortan por palabra; los datos salen en el celular de
// Sticky (plano subjetivo) o en insertos 2D. Revisión visual: node cine/revisar.mjs.
import * as T from 'three'
import { tomaDe, camara, sonidos, cl, suave, mez } from '../cine/nucleo.js'
import { barrio, sol, Z } from '../cine/barrio.js'
import { depa, esfera, cil, caja, lienzo, Mt } from '../cine/toon.js'
import { recorte, STICKY, LUPE, GESTOS, extra, cabeza } from '../cine/recorte.js'
import { revisar } from '../cine/revisor.js'

const R = Math.PI / 180, A = Z.aceraA, D = -400                       // D: el departamento vive lejos del barrio
const QUIEN = 'NNNSSSNLSSNNLNSNLSLNNSNNSNLNLSNLSNLSLSNNSNNSNLNSNSLSNLNSNNSLNNSLNSLSNLNSLNNLSNNNLNSNSNLSNNSLSNNLSNNLSLSNNNSLNNSLSLNNNSSNNSLLNSNSLSLNNNSN'
const K = (de, a, mira, miraA, fov = 50, fovA, o = {}) => ({ de, a: a ?? de, mira, miraA: miraA ?? mira, fov, fovA: fovA ?? fov, ...o })
const d = (x, z) => [x + D, z]
// cámara en polar alrededor de un punto p=[x,z]: a = ángulo desde +z (grados), d = distancia, h = alto, lh = alto que mira
function cam(p, { a = 0, a2, d: dd = 2.4, d2, h = 1.2, h2, lh = 1.35, lh2, fov = 48, fov2, ...o } = {}) {
  const pos = (aa, r, hh) => [p[0] + Math.sin(aa * R) * r, hh, p[1] + Math.cos(aa * R) * r]
  return K(pos(a, dd, h), pos(a2 ?? a, d2 ?? dd, h2 ?? h), [p[0], lh, p[1]], [p[0], lh2 ?? lh, p[1]], fov, fov2 ?? fov, o)
}
const s_ = (s) => (s ? 0.2 : 0)
const cu = (p, { a = 0, s, ...o } = {}) => cam(p, { a, a2: a + 4, d: 1.3, d2: 1.15, h: 1.6 - s_(s), lh: 1.55 - s_(s), fov: 50, ...o })
const med = (p, { a = 0, s, ...o } = {}) => cam(p, { a, a2: a - 5, d: 2.4, d2: 2.15, h: 1.2 - s_(s) * 0.8, lh: 1.3 - s_(s), fov: 48, ...o })
const bajo = (p, { a = 0, s, ...o } = {}) => cam(p, { a, a2: a + 6, d: 1.7, d2: 1.55, h: 0.5, lh: 1.45 - s_(s), fov: 54, ...o })
const ancho = (p, { a = 0, ...o } = {}) => cam(p, { a, a2: a + 8, d: 6.8, d2: 6.0, h: 2.9, h2: 2.6, lh: 1.0, fov: 52, ...o })
const alto = (p, { a = 0, ...o } = {}) => cam(p, { a, a2: a + 20, d: 1.4, h: 6.2, h2: 5.6, lh: 0.5, fov: 48, ...o })
const dos = (p1, p2, { a = 0, d: dd = 3.1, ...o } = {}) => cam([(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], { a, a2: a + 3, d: dd, d2: dd * 0.92, h: 1.15, lh: 1.3, fov: 50, ...o })
const ots = (p, q, { s, ...o } = {}) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, x = q[0] + ux * 0.75 - uz * 0.45, z = q[1] + uz * 0.75 + ux * 0.45; return K([x, 1.62 - s_(s), z], [x - ux * 0.15, 1.62 - s_(s), z - uz * 0.15], [p[0], 1.4 - s_(s), p[1]], null, 46, 42, o) }
const pov2 = (p) => K([p[0] - 0.5, 1.5, p[1] + 0.3], [p[0] - 0.48, 1.46, p[1] + 0.38], [p[0] + 0.6, 0, p[1] + 1.9], null, 50)
const pov = (p) => K([p[0] + 0.1, 1.55, p[1] + 0.1], [p[0] + 0.12, 1.5, p[1] + 0.2], [p[0] + 0.25, 0, p[1] + 1.7], null, 52)

// lugares
const PUERTA = [0, -10.1], PUERTA_L = [10.4, -10.1]
const SILLA = d(-0.4, -1.45), LUMESA = d(2.4, -0.7), PECERA = d(0.7, -1.9), RELOJ = d(2.5, -2.0), SOFA = d(6.6, 0.35), TV = d(6.6, -4.4)
const COCINA = d(9.0, -3.25), REFRI = d(10.25, -2.6), PUERTA_D = d(-2.6, -4.2), LAMPARA = d(-4.1, -3.3), ESPEJO = d(5.0, -4.1), FRENTE_ESP = d(5.0, -2.9), CENTRO = d(1.0, -1.6)
const TAZA = { brazoD: [30, 110], taza: true }, conTaza = (p) => ({ ...p, ...TAZA })
const st = (p, cara, pose = TAZA, o = {}) => ({ x: p[0], z: p[1], cara, pose, ...o })
const sent = (p, cara, pose = {}) => ({ x: p[0], z: p[1], y: 0.33, cara, pose: { sentado: true, ...pose }, sobre: 'silla' })
const enSofa = (cara, pose = {}, o = {}) => ({ x: SOFA[0], z: SOFA[1], y: 0.3, cara, pose: { sentado: true, ...pose }, sobre: 'sofá', ...o })
const lu = (p, cara, pose = {}, mira = -1) => ({ x: p[0], z: p[1], cara, pose, mira })
const DEPA = (S, o = {}) => { S.lugar = 'depa'; Object.assign(S.e, o) }
const CALLE = (S) => { S.lugar = 'calle' }
const mesa = (S, cara, pose, luCara, luPose, o) => { DEPA(S, o); S.st = sent(SILLA, cara, pose); if (luCara) S.lu = lu(LUMESA, luCara, luPose) }
const habla = (u) => GESTOS.explica(u)

// ------------------------------------------------------------------ las 135 líneas
const LINEAS = [
  // 0-8 · gancho y la idea (calle): la prueba aprobada
  { etiqueta: true, tomas: [
    { cam: K([2.4, 1.05, -6.9], [1.9, 1.15, -7.5], [0.1, 1.4, -10.1], null, 48, 44), hz: (S) => { CALLE(S); S.st = st(PUERTA, 'cansado') } },
    { on: 'once', cam: K([0.62, 1.5, -9.3], [0.5, 1.52, -9.42], [0.0, 1.5, -10.1], null, 58, 54, { rol: -5 }), hz: (S) => { CALLE(S); S.st = st(PUERTA, 'cansado') } },
    { on: 'cuatro', whip: 1, cam: K([-4.2, 2.6, -6.6], [-2.6, 2.4, -6.2], [7, 0.8, -2.4], [9, 0.9, -2.4], 56), hz: (S, u) => { CALLE(S); S.st = st([2 + 1.25 * u, A], 'cansado', conTaza(GESTOS.camina(u * 1.2)), { espalda: true }) } },
    { on: 'saludó', whip: -1, cam: K([11.6, 0.7, 0.4], [11.9, 0.75, 0.1], [14.4, 1.9, -2.5], null, 50, 44, { frena: true }), hz: (S, u) => { CALLE(S); S.st = st([13.2, A], 'feliz', GESTOS.saluda(u)) }, sfx: [{ s: 'boing', t: 0.15, gain: -12 }] },
  ] },
  { tomas: [
    { cam: K([17.4, 2.75, -0.9], [17.2, 2.7, -1.2], [13.2, 1.45, -3.2], null, 46, 40), hz: (S, u) => { CALLE(S); S.st = st([13.2, A], 'feliz', GESTOS.saluda(u)) } },
    { on: 'cerebro', inserto: ['cerebro', '¿DÍA 11?'], sfx: [{ s: 'whoosh_drive', gain: -8 }] },
  ] },
  { reloj: 'LUNES', tomas: [
    { whip: 1, cam: K([-7, 9.5, 3], [-2.4, 3.2, -2.6], [0, 0.6, -10], [0, 1.2, -10], 56, 50), hz: (S, u) => { CALLE(S); S.st = st([PUERTA[0], PUERTA[1] + Math.min(1.4, u * 0.8)], 'cansado', conTaza(u < 1.6 ? GESTOS.camina(u) : {})) }, sfx: [{ s: 'whoosh_drive', gain: -10 }] },
    { on: 'calculadora', cel: 'calc', cam: pov([0, -4.2]), hz: (S) => CALLE(S), sfx: [{ s: 'clic', t: 0.2, gain: -4 }, { s: 'clic', t: 0.5, gain: -4 }, { s: 'clic', t: 0.8, gain: -4 }] },
  ] },
  { reloj: 'LUNES', tomas: [
    { cam: K([1.6, 0.85, -0.7], [-0.7, 0.9, -0.8], [0, 1.4, A], null, 46), hz: (S, u) => { CALLE(S); S.st = st([0, A], 'normal', { ...TAZA, brazoI: [60 + 20 * Math.sin(u * 5), -30] }) } },
    { on: 'tercio', cel: 'tercio', cam: pov([0, -4.2]), hz: (S) => CALLE(S), sfx: [{ s: 'pop_drive', gain: -6 }] },
  ] },
  { reloj: 'LUNES', tomas: [
    { zoom: 1, temblor: 1, cam: K([0.55, 1.45, -1.9], [0.5, 1.47, -2.0], [0, 1.55, A], null, 46), hz: (S, u) => { CALLE(S); S.st = st([0, A], 'grito', GESTOS.grita(u)); S.peaton = [{ x: -3 + 2.4 * u, z: -4.4, cara: 'asombro', i: 2 }] }, sfx: [{ s: 'boing', gain: -10 }] },
    { on: 'ojos', relojRapido: true, cam: K([1.4, 7.8, -0.6], [1.0, 6.6, -1.4], [0, 0.6, A], null, 48, 44), hz: (S, u) => { CALLE(S); S.st = st([0, A], 'dormido', { ...TAZA, torso: Math.sin(u * 2) * 4, cabeza: 8 }) }, sfx: [{ s: 'ronquido', t: 0.2, gain: -8 }] },
  ] },
  { reloj: 'LUNES', tomas: [
    { whip: -1, sigue: 2, cam: K([5.6, 0.85, -2.3], [5.6, 0.85, -2.3], [2.0, 1.35, A], null, 50), hz: (S, u) => { CALLE(S); S.st = st([2 + 1.3 * u, A], 'decidido', conTaza(GESTOS.camina(u * 1.2))) } },
    { on: 'gratis', cam: K([8.6, 1.28, -2.35], [8.55, 1.3, -2.45], [7.95, 1.52, A], null, 54, 50, { rol: 6 }), hz: (S) => { CALLE(S); S.st = st([7.95, A], 'presumido') }, sfx: [{ s: 'campana', gain: -10 }] },
  ] },
  { tomas: [
    { whip: 1, cam: K([13.2, 1.0, -7.0], [12.8, 1.05, -7.3], [10.4, 1.25, -9.2], [10.4, 1.3, -8.6], 48, 44), hz: (S, u) => { CALLE(S); S.lu = lu([PUERTA_L[0], PUERTA_L[1] + Math.min(1.6, u * 0.9)], 'calma', u < 1.8 ? GESTOS.camina(u) : {}) }, rotulo: ['LUPE', 'ESTUDIA EL SUEÑO'] },
    { on: 'diez', cam: K([10.95, 1.5, -7.55], [10.85, 1.52, -7.7], [10.4, 1.5, -8.5], null, 54, 50), hz: (S, u) => { CALLE(S); S.lu = lu([PUERTA_L[0], -8.5], 'feliz', habla(u)) }, rotulo: ['10 AÑOS', 'EN UN LABORATORIO'] },
  ] },
  { tomas: [{ cam: K([7.4, 0.7, -0.3], [7.4, 0.75, -0.7], [7.4, 1.35, A], null, 52, 48), hz: (S) => { CALLE(S); S.st = st([8.3, A], 'cansado'); S.lu = lu([6.5, A - 0.1], 'sospecha', GESTOS.cruzado(), 1) } }] },
  { tomas: [{ cam: cu([8.3, A], { a: -20 }), hz: (S) => { CALLE(S); S.st = st([8.3, A], 'presumido'); S.lu = lu([6.5, A - 0.1], 'sospecha', GESTOS.cruzado(), 1) }, sfx: [{ s: 'pop_drive', gain: -10 }] }] },
  // 9 · el saludo de Sticky (después del segundo 30)
  { tomas: [
    { cam: bajo([8.3, A], { a: -20 }), hz: (S, u) => { CALLE(S); S.st = st([8.3, A], 'presumido', GESTOS.saluda(u)); S.lu = lu([6.5, A - 0.1], 'sospecha', GESTOS.cruzado(), 1) }, rotulo: ['STICKY', 'EL QUE NO DUERME'] },
    { on: 'rompo', zoom: 1, cam: cu([8.3, A], { a: -25 }), hz: (S) => { CALLE(S); S.st = st([8.3, A], 'loco', TAZA) }, sfx: [{ s: 'boing', gain: -12 }] },
  ] },
  // 9-11 · el récord
  { tomas: [
    { cam: dos([6.5, A], [8.3, A], { a: 25 }), hz: (S) => { CALLE(S); S.st = st([8.3, A], 'asombro'); S.lu = lu([6.5, A - 0.1], 'calma', habla(0), 1) } },
    { on: 'récord', cel: ['EL RÉCORD', '11 DÍAS', '264 HORAS DESPIERTO', '#d8322c'], cam: pov([8.3, -2.6]), hz: CALLE, sfx: [{ s: 'ding', gain: -8 }] },
  ] },
  { tomas: [
    { cam: ancho([7.4, A], { a: -30 }), hz: (S) => { CALLE(S); S.st = st([8.3, A], 'asombro'); S.lu = lu([6.5, A - 0.1], 'calma', {}, 1) } },
    { on: 'diecisiete', cel: ['1964', '17 AÑOS', 'Y CIENTÍFICOS MIRANDO', '#2a6ad0'], cam: pov([8.3, -2.6]), hz: CALLE },
  ] },
  { tomas: [
    { cam: cu([6.5, A - 0.1], { a: 25 }), hz: (S, u) => { CALLE(S); S.lu = lu([6.5, A - 0.1], 'decidido', habla(u), 1); S.st = st([8.3, A], 'normal') } },
    { on: 'algo', cam: bajo([7.4, A], { a: -10 }), hz: (S, u) => { CALLE(S); S.lu = lu([6.5, A - 0.1], 'sospecha', GESTOS.señala(), 1); S.st = st([8.3, A], 'feliz', GESTOS.saluda(u)) } },
  ] },
  // 12-18 · el despertador, Tito y las reglas (depa)
  { tomas: [
    { whip: 1, cam: ancho(CENTRO, { a: 10 }), hz: (S, u) => { DEPA(S); S.st = st(d(1.4, -0.5), 'decidido', GESTOS.brazos(u), { mira: 1 }) }, sfx: [{ s: 'whoosh_drive', gain: -10 }] },
    { on: 'sonara', cam: K([RELOJ[0] + 0.25, 1.75, RELOJ[1] + 1.25], [RELOJ[0] + 0.15, 1.7, RELOJ[1] + 1.0], [RELOJ[0], 1.6, RELOJ[1]], null, 46, 40), hz: (S) => DEPA(S), reloj3d: [11, 0], sfx: [{ s: 'reloj_tictac', gain: -6 }] },
  ] },
  { tomas: [{ zoom: 1, cam: cu(d(1.4, -0.5), { a: 15 }), hz: (S) => { DEPA(S); S.st = st(d(1.4, -0.5), 'presumido', GESTOS.brazos(0.3)) }, sfx: [{ s: 'campana', gain: -10 }] }] },
  { tomas: [{ cam: K([PECERA[0] + 0.2, 1.5, PECERA[1] + 0.95], [PECERA[0] + 0.1, 1.48, PECERA[1] + 0.8], [PECERA[0], 1.45, PECERA[1]], null, 44, 38), hz: (S) => DEPA(S), sfx: [{ s: 'burbujeo', gain: -8 }] }] },
  { tomas: [
    { cam: med(d(2.0, -0.5), { a: -25 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(2.0, -0.5), 'decidido', habla(u)); S.st = st(d(0.6, -0.4), 'normal', TAZA, { mira: 1 }) } },
    { on: 'sofá', cam: K([SOFA[0] - 1.6, 1.2, SOFA[1] + 2.6], [SOFA[0] - 1.2, 1.1, SOFA[1] + 2.3], [SOFA[0], 0.7, SOFA[1]], null, 50), hz: (S) => DEPA(S) },
    { on: 'tres', cam: cu(d(2.0, -0.5), { a: -20 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(2.0, -0.5), 'sospecha', GESTOS.señala()); S.st = st(d(0.6, -0.4), 'normal', TAZA, { mira: 1 }) } },
  ] },
  { tomas: [{ cam: cu(d(0.6, -0.4), { a: 20 }), hz: (S) => { DEPA(S); S.st = st(d(0.6, -0.4), 'asombro', TAZA, { mira: 1 }); S.lu = lu(d(2.0, -0.5), 'sospecha') } }] },
  { tomas: [{ cam: dos(d(0.6, -0.4), d(2.0, -0.5), { a: 5 }), hz: (S, u) => { DEPA(S); S.st = st(d(0.6, -0.4), 'miedo', TAZA, { mira: 1 }); S.lu = lu(d(2.0, -0.5), 'presumido', { brazoD: [120, 40] }) }, sfx: [{ s: 'pop_drive', gain: -8 }] }] },
  { tomas: [{ cam: K([d(-6.2, 0)[0], 1.9, -1.2], [d(-6.6, 0)[0], 1.5, -1.9], [d(-7.2, 0)[0], 0.9, -3.6], null, 44, 38, { lineal: true }), hz: (S) => DEPA(S, { noche: true }), sfx: [{ s: 'triste', gain: -14 }] }] },
  // 19-25 · día 1 y la primera noche
  { dia: 1, tomas: [
    { cam: K([CENTRO[0] + 1.2, 1.8, 0.6], [CENTRO[0] + 1.0, 1.4, 0.2], [d(1.8, 0)[0], 1.0, -1.6], null, 46, 40), hz: (S) => mesa(S, 'feliz', TAZA, null, null, { tazas: 4 }), sfx: [{ s: 'sorbo', t: 0.5, gain: -6 }] },
  ] },
  { tomas: [{ cam: bajo(SILLA, { a: 15, s: true }), hz: (S, u) => mesa(S, 'feliz', { ...TAZA, brazoI: [140, 0] }, null, null, { tazas: 4 }) }] },
  { tomas: [
    { cam: ancho(CENTRO, { a: -15 }), hz: (S) => { mesa(S, 'cansado', TAZA, null, null, { tazas: 6, noche: true }) }, sfx: [{ s: 'reloj_tictac', gain: -8 }] },
    { on: 'suena', cam: K([d(5, 0)[0], 0.4, 1.5], [d(4.5, 0)[0], 0.45, 1.2], [d(1, 0)[0], 1.0, -2.5], null, 56), hz: (S) => mesa(S, 'miedo', TAZA, null, null, { tazas: 6, noche: true }) },
  ] },
  { tomas: [
    { cam: K([REFRI[0] - 2.2, 1.3, REFRI[1] + 0.4], [REFRI[0] - 1.8, 1.3, REFRI[1] + 0.3], [REFRI[0], 1.2, REFRI[1]], null, 46, 40), hz: (S) => DEPA(S, { noche: true }), sfx: [{ s: 'viento', gain: -14 }] },
    { on: 'reloj', cam: K([RELOJ[0] + 0.2, 1.7, RELOJ[1] + 1.1], [RELOJ[0] + 0.1, 1.65, RELOJ[1] + 0.9], [RELOJ[0], 1.6, RELOJ[1]], null, 44), hz: (S) => DEPA(S, { noche: true }), reloj3d: [3, 0], sfx: [{ s: 'tictac', gain: -6 }] },
    { on: 'juraría', cam: ots(REFRI, d(8.6, -2.2), {}), hz: (S) => { DEPA(S, { noche: true, refriCara: true }); S.st = st(d(8.6, -2.2), 'miedo', TAZA, { espalda: true }) } },
  ] },
  { tomas: [
    { cam: cu(d(8.6, -2.2), { a: -60 }), hz: (S, u) => { DEPA(S, { noche: true, refriCara: true }); S.st = st(d(8.6, -2.2), 'enojo', GESTOS.señala(), { mira: 1 }) } },
    { on: 'jamás', zoom: 1, temblor: 0.6, cam: bajo(d(8.6, -2.2), { a: -50 }), hz: (S, u) => { DEPA(S, { noche: true, refriCara: true }); S.st = st(d(8.6, -2.2), 'grito', GESTOS.grita(u), { mira: 1 }) }, sfx: [{ s: 'boing', gain: -10 }] },
  ] },
  { tomas: [{ cel: ['ADENOSINA', 'vaso', 'SUEÑO ACUMULADO', '#6a4ad0'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { noche: true, tazas: 6 }) }] },
  { tomas: [
    { cam: cu(d(2.0, -0.5), { a: -15 }), hz: (S, u) => { DEPA(S, { noche: true }); S.lu = lu(d(2.0, -0.5), 'calma', habla(u)) } },
    { on: 'cada', cel: ['CADA HORA DESPIERTO', 'vaso2', '+ SUEÑO', '#6a4ad0'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { noche: true }) },
  ] },
  // 26-36 · hora 17, alcohol, microsueño al volante, primer microsueño
  { hora: 17, tomas: [
    { whip: 1, cam: K([-2, 1.0, -0.6], [-1, 1.0, -0.8], [3, 1.0, A], [4, 1.0, A], 52), hz: (S, u) => { CALLE(S); S.st = st([2 + 0.9 * u, A + 0.3 + Math.abs(Math.sin(u * 3)) * 0.3], 'cansado', conTaza(GESTOS.camina(u)), { mira: 1 }); S.lu = lu([7.5, A], 'sospecha', GESTOS.cruzado()) } },
    { on: 'pasa', cam: alto([4.6, A], {}), hz: (S, u) => { CALLE(S); S.st = st([4.0 + 0.5 * u, A + 0.3 + Math.abs(Math.sin(u * 3)) * 0.35], 'cansado', conTaza(GESTOS.camina(u)), { rot: Math.sin(u * 3) * 8 }); S.lu = lu([7.5, A], 'sospecha', GESTOS.cruzado()) } },
  ] },
  { hora: 17, tomas: [
    { cam: cu([7.5, A], { a: -15 }), hz: (S, u) => { CALLE(S); S.lu = lu([7.5, A], 'normal', habla(u)); S.st = st([5.2, A], 'cansado') } },
    { on: 'alcohol', cel: ['17 HORAS DESPIERTO', '= ALCOHOL', 'TUS REFLEJOS FALLAN', '#e8783a'], cam: pov([5.2, -2.6]), hz: CALLE },
    { on: 'veinticuatro', cel: ['24 HORAS', '= BORRACHO', 'SIN TOMAR NADA', '#d8322c'], cam: pov2([5.2, -2.6]), hz: CALLE, sfx: [{ s: 'pop_drive', gain: -6 }] },
  ] },
  { hora: 17, tomas: [{ cam: cu([5.2, A], { a: 25 }), hz: (S) => { CALLE(S); S.st = st([5.2, A], 'presumido'); S.lu = lu([7.5, A], 'sospecha', GESTOS.cruzado()) } }] },
  { hora: 18, tomas: [
    { cam: K([20, 0.35, 0.3], [20, 0.35, 0.3], [0, 0.6, 3.5], [0, 0.6, 3.5], 58), hz: CALLE, sfx: [{ s: 'whoosh_drive', t: 0.4, gain: -6 }] },
    { on: 'manejando', cam: K([12, 1.2, 6.2], [12, 1.2, 6.2], [0, 1.0, 2.2], null, 50, 44), hz: CALLE, parpado: [0.6, 1.4] },
  ] },
  { hora: 18, tomas: [{ cel: ['3 SEGUNDOS A 100 KM/H', '83 M', 'CON LOS OJOS CERRADOS', '#d8322c'], cam: pov([5.2, -2.6]), hz: CALLE, sfx: [{ s: 'sirena', gain: -16 }] }] },
  { hora: 18, tomas: [{ whip: -1, sigue: 4, cam: K([7.2, 0.85, -2.3], null, [3.6, 1.35, A], null, 50), hz: (S, u) => { CALLE(S); S.st = st([4 + 1.2 * u, A], 'decidido', conTaza(GESTOS.camina(u))) } }] },
  { hora: 20, tomas: [
    { cam: med(SILLA, { a: 10, s: true }), hz: (S) => mesa(S, 'cansado', TAZA, 'normal', {}, { tazas: 8 }) },
    { on: 'parpadeó', cam: cu(SILLA, { a: 0, s: true }), hz: (S, u) => mesa(S, u > 0.2 && u < 1.6 ? 'dormido' : 'cansado', TAZA, 'normal', {}, { tazas: 8 }), parpado: [0.15, 1.6], sfx: [{ s: 'silencio_incomodo', gain: -12 }] },
  ] },
  { hora: 20, tomas: [{ cam: cu(LUMESA, { a: -25 }), hz: (S, u) => mesa(S, 'cansado', TAZA, 'sospecha', habla(u), { tazas: 8 }) }] },
  { hora: 20, tomas: [{ cam: bajo(SILLA, { a: 10, s: true }), hz: (S, u) => mesa(S, 'decidido', { ...TAZA, brazoI: [70, -20] }, 'sospecha', GESTOS.cruzado(), { tazas: 8 }) }] },
  { hora: 20, tomas: [{ cam: ots(LUMESA, SILLA, { s: true }), hz: (S, u) => mesa(S, 'normal', TAZA, 'presumido', habla(u), { tazas: 8 }) }] },
  { hora: 20, tomas: [{ zoom: 1, cam: cu(SILLA, { a: 8, s: true }), hz: (S) => mesa(S, 'asombro', TAZA, 'presumido', {}, { tazas: 8 }), sfx: [{ s: 'boing', gain: -10 }] }] },
  // 37-46 · día 2: ojos, huevo, hambre
  { dia: 2, tomas: [{ whip: 1, cam: K([d(2.2, 0)[0], 1.45, -0.9], [d(2.0, 0)[0], 1.4, -1.0], [d(1.6, 0)[0], 1.0, -1.6], null, 50, 44), hz: (S) => mesa(S, 'cansado', TAZA, null, null, { tazas: 19 }), sfx: [{ s: 'whoosh_drive', gain: -10 }] }] },
  { dia: 2, tomas: [
    { cam: cam(SOFA, { a: 180, d: 2.4, d2: 2.1, h: 1.0, lh: 0.95, fov: 48 }), hz: (S) => { DEPA(S, { tele: 'mancha', tazas: 19 }); S.st = enSofa('cansado', TAZA) } },
    { on: 'tele', cam: ots(TV, SOFA, { s: true }), hz: (S) => { DEPA(S, { tele: 'mancha', tazas: 19 }); S.st = enSofa('cansado', TAZA, { espalda: true }) }, borroso: true },
  ] },
  { dia: 2, tomas: [{ cam: cu(SOFA, { a: 180, s: true }), hz: (S) => { DEPA(S, { tele: 'mancha', tazas: 19 }); S.st = enSofa('sospecha', TAZA) } }] },
  { dia: 2, tomas: [
    { cam: med(COCINA, { a: -70 }), hz: (S) => { DEPA(S, { huevo: 'crudo', tazas: 19 }); S.st = st(COCINA, 'cansado', TAZA, { mira: 1 }) } },
    { on: 'cocinando', cam: K([COCINA[0] - 0.4, 1.9, -3.3], [COCINA[0] - 0.3, 1.8, -3.4], [d(9.1, 0)[0], 1.0, -4.3], null, 44), hz: (S) => DEPA(S, { huevo: 'crudo', tazas: 19 }), sfx: [{ s: 'burbujeo', gain: -10 }] },
  ] },
  { dia: 2, tomas: [
    { cam: cu(COCINA, { a: -60 }), hz: (S, u) => { DEPA(S, { huevo: 'crudo' }); S.st = st(COCINA, u > 1.6 ? 'dormido' : 'cansado', TAZA, { mira: 1 }) }, parpado: [1.5, 1.3] },
    { on: 'carbón', zoom: 1, cam: K([COCINA[0] - 0.4, 1.9, -3.3], [COCINA[0] - 0.3, 1.8, -3.4], [d(9.1, 0)[0], 1.0, -4.3], null, 44), hz: (S) => DEPA(S, { huevo: 'carbon' }), sfx: [{ s: 'boom_grave', gain: -10 }] },
  ] },
  { dia: 2, tomas: [{ cam: cu(COCINA, { a: -40 }), hz: (S) => { DEPA(S, { huevo: 'carbon' }); S.st = st(COCINA, 'sospecha', TAZA, { mira: 1 }) } }] },
  { dia: 2, tomas: [{ cam: med(SILLA, { a: -15, s: true }), hz: (S) => mesa(S, 'normal', { brazoD: [60, 40] }, null, null, { platos: 1, tazas: 19 }), sfx: [{ s: 'comer_caricatura', gain: -8 }] }] },
  { dia: 2, tomas: [
    { cam: cu(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'normal', {}, 'calma', habla(u), { platos: 1, tazas: 19 }) },
    { on: 'hambre', cel: ['HAMBRE', '↑  ↓', 'LLENO', '#e8783a'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S) },
  ] },
  { dia: 2, tomas: [
    { cam: alto(d(1.4, -1.8), { a: 0 }), hz: (S) => mesa(S, 'feliz', { brazoD: [60, 40] }, null, null, { platos: 3, tazas: 19 }), sfx: [{ s: 'comer_caricatura', gain: -8 }] },
    { on: 'once', cam: cu(SILLA, { a: 15, s: true }), hz: (S) => mesa(S, 'asombro', {}, null, null, { platos: 3, tazas: 19 }) },
  ] },
  { dia: 2, tomas: [{ cam: bajo(SILLA, { a: -10, s: true }), hz: (S, u) => mesa(S, 'decidido', { brazoI: [70, -20] }, 'sospecha', GESTOS.cruzado(), { platos: 3 }) }] },
  // 47-54 · día 3: mal humor, Tito, emociones
  { dia: 3, tomas: [
    { cam: med(PUERTA_D, { a: 40 }), hz: (S, u) => { DEPA(S, { tazas: 20 }); const k = cl(u / 1.2); S.st = st([PUERTA_D[0] + 1.6 - 1.6 * k, PUERTA_D[1] + 0.9 - 0.4 * k], 'enojo', conTaza(GESTOS.camina(u)), { mira: -1 }) } },
    { on: 'puertas', temblor: 1, cam: cu([PUERTA_D[0], PUERTA_D[1] + 0.5], { a: 30 }), hz: (S) => { DEPA(S); S.st = st([PUERTA_D[0], PUERTA_D[1] + 0.5], 'grito', TAZA, { mira: -1, rot: -8 }) }, sfx: [{ s: 'golpe', gain: -6 }] },
    { on: 'pez', cam: K([PECERA[0] + 0.3, 1.45, PECERA[1] + 0.9], null, [PECERA[0], 1.4, PECERA[1]], null, 42), hz: (S) => DEPA(S) },
  ] },
  { dia: 3, tomas: [
    { cam: cu(d(0.2, -0.85), { a: 200 }), hz: (S, u) => { DEPA(S); S.st = st(d(0.2, -0.85), 'enojo', GESTOS.señala(), { mira: -1 }) } },
    { on: 'tampoco', zoom: 1, cam: cu(d(0.2, -0.85), { a: 30 }), hz: (S, u) => { DEPA(S); S.st = st(d(0.2, -0.85), 'grito', GESTOS.grita(u), { mira: -1 }) } },
  ] },
  { dia: 3, tomas: [
    { cam: med(d(1.9, -0.3), { a: -20 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(1.9, -0.3), 'calma', habla(u)); S.st = st(d(0.2, -0.85), 'enojo', {}, { mira: 1 }) } },
    { on: 'párpados', cam: K([PECERA[0] + 0.15, 1.42, PECERA[1] + 0.6], [PECERA[0] + 0.1, 1.42, PECERA[1] + 0.52], [PECERA[0], 1.42, PECERA[1]], null, 40), hz: (S) => DEPA(S) },
  ] },
  { dia: 3, tomas: [{ zoom: 1, cam: cu(d(0.2, -0.85), { a: 10, d: 1.0, d2: 0.9 }), hz: (S) => { DEPA(S); S.st = st(d(0.2, -0.85), 'sospecha', {}, { mira: 1 }) }, sfx: [{ s: 'triste', gain: -12 }] }] },
  { dia: 3, hora: 72, tomas: [{ cam: cam(SOFA, { a: 180, a2: 170, d: 3.2, d2: 2.6, h: 1.3, lh: 0.9, fov: 50 }), hz: (S) => { DEPA(S, { tele: 'yogur' }); S.st = enSofa('triste') } }] },
  { dia: 3, hora: 72, tomas: [{ inserto: ['cerebro', '+60 % MIEDO Y ENOJO'], sfx: [{ s: 'latido', gain: -6 }] }] },
  { dia: 3, hora: 72, tomas: [
    { cam: cu(SOFA, { a: 185, s: true }), hz: (S) => { DEPA(S, { tele: 'yogur' }); S.st = enSofa('llanto') }, sfx: [{ s: 'triste', gain: -12 }] },
    { on: 'rió', cam: med(SOFA, { a: 200, s: true }), hz: (S, u) => { DEPA(S, { tele: 'yogur' }); S.st = enSofa('feliz', { brazoD: [100 + 30 * Math.sin(u * 12), 20], torso: Math.sin(u * 16) * 6 }) }, sfx: [{ s: 'risa_eco', gain: -14 }] },
  ] },
  { dia: 3, hora: 72, tomas: [{ zoom: 1, cam: cu(SOFA, { a: 175, s: true }), hz: (S) => { DEPA(S, { tele: 'yogur' }); S.st = enSofa('miedo', { brazoD: [90, 0] }) } }] },
  // 55-71 · día 4: la señal, alucinaciones, el cerebro que se lava
  { dia: 4, tomas: [{ whip: 1, cam: K([-4, 7, 6], [2, 4.5, 3], [10, 0.5, -3], [12, 1.0, -2.6], 54, 48), hz: (S, u) => { CALLE(S); S.st = st([9 + 0.6 * u, A], 'loco', conTaza(GESTOS.camina(u))); S.lu = lu([8.2 + 0.6 * u, A - 0.3], 'normal', GESTOS.camina(u), 1) }, sfx: [{ s: 'whoosh_drive', gain: -10 }] }] },
  { dia: 4, tomas: [{ sigue: 10.6, cam: K([13.4, 0.9, -2.0], null, [10.6, 1.35, A], null, 50), hz: (S, u) => { CALLE(S); S.st = st([10.6 + 1.0 * u, A], 'loco', conTaza(GESTOS.camina(u))); S.lu = lu([9.8 + 1.0 * u, A - 0.35], 'normal', GESTOS.camina(u), 1) } }] },
  { dia: 4, tomas: [
    { cam: K([11.6, 0.7, 0.4], [11.9, 0.75, 0.1], [14.4, 1.9, -2.5], null, 50, 44), hz: (S, u) => { CALLE(S); S.st = st([13.2, A], 'feliz', GESTOS.saluda(u)); S.lu = lu([11.6, A - 0.2], 'asombro', {}, 1) } },
    { on: 'sombrero', cam: K([14.1, 2.6, -1.3], [14.3, 2.7, -1.5], [16, 2.95, -1.9], null, 44, 38), hz: (S) => CALLE(S), sfx: [{ s: 'pop_drive', gain: -10 }] },
  ] },
  { dia: 4, tomas: [{ cam: cu([11.6, A - 0.2], { a: 20 }), hz: (S, u) => { CALLE(S); S.lu = lu([11.6, A - 0.2], 'sospecha', GESTOS.señala(), 1); S.st = st([13.2, A], 'feliz') } }] },
  { dia: 4, tomas: [
    { cam: K([17.4, 2.75, -0.9], [17.2, 2.7, -1.2], [13.2, 1.45, -3.2], null, 46, 40), hz: (S, u) => { CALLE(S); S.st = st([13.2, A], 'loco', GESTOS.saluda(u)); S.lu = lu([11.6, A - 0.2], 'sospecha', GESTOS.cruzado(), 1) } },
    { on: 'confundió', cel: ['1964', 'SEÑAL = PERSONA', 'ALUCINACIONES', '#2a6ad0'], cam: pov([13.2, -2.6]), hz: CALLE },
  ] },
  { dia: 4, tomas: [{ cam: bajo([13.2, A], { a: -15 }), hz: (S, u) => { CALLE(S); S.st = st([13.2, A], 'presumido', GESTOS.brazos(u)) }, sfx: [{ s: 'silbato_juguete', gain: -10 }] }] },
  { dia: 4, tomas: [{ cam: cu([13.2, A], { a: -25 }), hz: (S) => { CALLE(S); S.st = st([13.2, A], 'loco', GESTOS.señala()); S.lu = lu([11.6, A - 0.2], 'sospecha', GESTOS.cruzado(), 1) } }] },
  { dia: 4, tomas: [{ cam: cu([11.6, A - 0.2], { a: 25 }), hz: (S, u) => { CALLE(S); S.lu = lu([11.6, A - 0.2], 'cansado', GESTOS.cruzado(), 1) } }] },
  { dia: 4, tomas: [{ cam: dos([11.6, A - 0.2], [13.2, A], { a: -15 }), hz: (S, u) => { CALLE(S); S.lu = lu([11.6, A - 0.2], 'normal', habla(u), 1); S.st = st([13.2, A], 'loco') } }] },
  { dia: 4, tomas: [{ cam: cu([13.2, A], { a: -10 }), hz: (S) => { CALLE(S); S.st = st([13.2, A], 'sospecha'); S.lu = lu([11.6, A - 0.2], 'sospecha', {}, 1) }, sfx: [{ s: 'reloj_tictac', gain: -10 }] }] },
  { dia: 4, tomas: [{ cam: cu([11.6, A - 0.2], { a: 20 }), hz: (S) => { CALLE(S); S.lu = lu([11.6, A - 0.2], 'sospecha', GESTOS.cruzado(), 1) } }] },
  { dia: 4, tomas: [{ zoom: 1, cam: cu([13.2, A], { a: -20, d: 1.0, d2: 0.92 }), hz: (S) => { CALLE(S); S.st = st([13.2, A], 'presumido') }, sfx: [{ s: 'ding', gain: -10 }] }] },
  { dia: 4, tomas: [{ inserto: ['cerebro', '¿POR QUÉ INVENTA COSAS?'], sfx: [{ s: 'whoosh_drive', gain: -8 }] }] },
  { dia: 4, tomas: [{ inserto: ['lavado', 'DE NOCHE: LIMPIEZA'], sfx: [{ s: 'burbujeo', gain: -6 }] }] },
  { dia: 4, tomas: [{ inserto: ['sucio', 'SIN DORMIR: BASURA'], sfx: [{ s: 'glitch', gain: -10 }] }] },
  { dia: 4, tomas: [{ cam: cu([13.2, A], { a: 15 }), hz: (S) => { CALLE(S); S.st = st([13.2, A], 'asombro', GESTOS.cabeza()) } }] },
  { dia: 4, tomas: [{ cam: cu([11.6, A - 0.2], { a: 20 }), hz: (S) => { CALLE(S); S.lu = lu([11.6, A - 0.2], 'presumido', GESTOS.cruzado(), 1) }, sfx: [{ s: 'pop_drive', gain: -10 }] }] },
  // 72-77 · día 5: la película y el reloj del cuerpo
  { dia: 5, tomas: [
    { whip: 1, cam: cam(SOFA, { a: 160, d: 3.6, d2: 3.0, h: 1.6, lh: 0.9, fov: 50 }), hz: (S) => { DEPA(S, { tele: 'pelicula', tazas: 20 }); S.st = enSofa('cansado', TAZA) }, sfx: [{ s: 'whoosh_drive', gain: -10 }] },
    { on: 'película', cam: ots(TV, SOFA, { s: true }), hz: (S) => { DEPA(S, { tele: 'pelicula' }); S.st = enSofa('cansado', TAZA, { espalda: true }) } },
  ] },
  { dia: 5, tomas: [
    { cam: cu(SOFA, { a: 180, s: true }), hz: (S, u) => { DEPA(S, { tele: 'pelicula' }); S.st = enSofa(u > 0.6 ? 'dormido' : 'cansado', TAZA) }, parpado: [0.6, 2.6] },
    { on: 'comieron', cam: K([TV[0], 1.4, TV[1] + 1.6], null, [TV[0], 1.4, TV[1]], null, 44), hz: (S) => DEPA(S, { tele: 'creditos' }) },
  ] },
  { dia: 5, tomas: [{ cam: cu(d(5.0, -0.4), { a: -40 }), hz: (S) => { DEPA(S, { tele: 'creditos' }); S.lu = lu(d(5.0, -0.4), 'sospecha', GESTOS.cruzado(), 1); S.st = enSofa('cansado') } }] },
  { dia: 5, tomas: [{ cam: cu(SOFA, { a: 180, s: true }), hz: (S, u) => { DEPA(S, { tele: 'creditos' }); S.st = enSofa('feliz', habla(u)) } }] },
  { dia: 5, tomas: [
    { cam: K([d(-6.5, 0)[0] + 0.8, 1.3, -0.5], [d(-6.5, 0)[0] + 0.5, 1.4, -0.8], [d(-6.5, 0)[0], 2.2, -4.9], null, 50), hz: (S) => { DEPA(S, { manana: true }); S.st = st(d(-6.0, -1.9), 'feliz', GESTOS.brazos(0.4), { espalda: true }) }, sfx: [{ s: 'campana', gain: -14 }] },
    { on: 'reloj', inserto: ['reloj', 'TU RELOJ INTERNO'], sfx: [{ s: 'tictac', gain: -8 }] },
  ] },
  { dia: 5, tomas: [
    { inserto: ['reloj', '4:00 A. M.'], sfx: [{ s: 'reloj_tictac', gain: -8 }] },
    { on: 'esa', cam: med(LAMPARA, { a: 30 }), hz: (S) => { DEPA(S, { noche: true }); S.st = st(LAMPARA, 'triste', { brazoD: [60, 40], brazoI: [60, 40], torso: 10 }, { mira: -1 }) } },
  ] },
  // 78-86 · día 6: el café y la memoria
  { dia: 6, tomas: [
    { cam: alto(d(1.6, -1.8), {}), hz: (S) => mesa(S, 'loco', TAZA, null, null, { tazas: 20 }), sfx: [{ s: 'sorbo', gain: -6 }] },
    { on: 'truco', zoom: 1, cam: cu(SILLA, { a: 10, s: true }), hz: (S) => mesa(S, 'loco', { ...TAZA, brazoI: [150, 0] }, null, null, { tazas: 20 }) },
  ] },
  { dia: 6, tomas: [
    { cam: cu(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'loco', TAZA, 'calma', habla(u), { tazas: 20 }) },
    { on: 'cobija', inserto: ['monstruo', 'CAFÉ = COBIJA'] },
  ] },
  { dia: 6, tomas: [{ inserto: ['monstruo2', 'MÁS SUEÑO GUARDADO'], sfx: [{ s: 'boom_grave', t: 1.5, gain: -10 }] }] },
  { dia: 6, tomas: [{ cam: bajo(SILLA, { a: 0, s: true }), hz: (S) => mesa(S, 'loco', { ...TAZA, brazoI: [140, 0] }, null, null, { tazas: 20 }), sfx: [{ s: 'sorbo', gain: -6 }] }] },
  { dia: 6, tomas: [
    { cam: cu(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'cansado', {}, 'decidido', habla(u), { tazas: 10, pecera: true }) },
    { on: 'treinta', cam: ancho(CENTRO, { a: 20 }), hz: (S) => mesa(S, 'cansado', {}, 'normal', {}, { tazas: 10 }), sfx: [{ s: 'reloj_tictac', gain: -8 }] },
  ] },
  { dia: 6, tomas: [
    { cam: cu(SILLA, { a: 5, s: true }), hz: (S, u) => mesa(S, 'cansado', habla(u), 'normal', {}, { tazas: 0 }) },
    { on: 'cosa', cam: bajo(SILLA, { a: 25, s: true }), hz: (S, u) => mesa(S, 'sospecha', GESTOS.cabeza(), 'normal', {}, { tazas: 0 }), sfx: [{ s: 'boing', gain: -12 }] },
  ] },
  { dia: 6, tomas: [{ cel: ['MEMORIA', '3 / 10', 'Y DOS ERAN TAZAS', '#d8322c'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { tazas: 0 }), sfx: [{ s: 'triste', gain: -10 }] }] },
  { dia: 6, tomas: [
    { cam: cu(LUMESA, { a: -15 }), hz: (S, u) => mesa(S, 'cansado', {}, 'calma', habla(u)) },
    { on: 'escapa', inserto: ['memoria', '-40 % DE MEMORIA'] },
  ] },
  { dia: 6, tomas: [{ cam: cu(SILLA, { a: 15, s: true }), hz: (S) => mesa(S, 'presumido', {}, 'sospecha', GESTOS.cruzado()) }] },
  // 87-96 · día 7: para qué era, las ratas, el agua fría
  { dia: 7, tomas: [{ cam: cam(d(-0.4, -1.45), { a: 30, a2: 20, d: 4.2, d2: 3.4, h: 2.2, h2: 1.8, lh: 0.9, fov: 46 }), hz: (S) => mesa(S, 'cansado', { torso: 14, cabeza: 14 }, null, null, { tazas: 20, gris: true }), sfx: [{ s: 'triste', gain: -14 }] }] },
  { dia: 7, tomas: [{ cam: cu(SILLA, { a: -10, s: true }), hz: (S) => mesa(S, 'triste', { cabeza: 10 }, 'normal', {}, { tazas: 20, gris: true }) }] },
  { dia: 7, tomas: [{ cam: ots(SILLA, LUMESA, { s: true }), hz: (S) => mesa(S, 'triste', {}, 'normal', {}, { gris: true }) }] },
  { dia: 7, tomas: [{ cam: cu(LUMESA, { a: -20 }), hz: (S) => mesa(S, 'triste', {}, 'calma', {}, { gris: true }) }] },
  { dia: 7, tomas: [{ cam: cu(SILLA, { a: 15, s: true }), hz: (S) => mesa(S, 'asombro', {}, 'triste', {}, { gris: true }) }] },
  { dia: 7, tomas: [{ cam: cu(LUMESA, { a: -10, d: 1.3, d2: 0.9 }), hz: (S) => mesa(S, 'cansado', {}, 'triste', {}, { gris: true }), sfx: [{ s: 'latido', gain: -8 }] }] },
  { dia: 7, tomas: [{ cel: ['RATAS SIN DORMIR', 'POCAS SEMANAS', 'NADIE DEBERÍA INTENTARLO', '#d8322c'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { gris: true }), sfx: [{ s: 'latido', gain: -6 }] }] },
  { dia: 7, tomas: [{ cam: bajo(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'cansado', {}, 'enojo', GESTOS.señala(), { gris: true }) }] },
  { dia: 7, tomas: [{ cam: cu(SILLA, { a: 10, s: true }), hz: (S, u) => mesa(S, u > 1.4 ? 'dormido' : 'calma', {}, 'enojo', {}, { gris: true }), parpado: [1.4, 1.5] }] },
  { dia: 7, tomas: [{ temblor: 1, cam: med(SILLA, { a: 20, s: true }), agua: true, hz: (S) => mesa(S, 'grito', GESTOS.grita(0.3), 'decidido', { brazoD: [120, 40] }, { gris: true }), sfx: [{ s: 'chapuzon', gain: -4 }] }] },
  // 97-102 · día 8: defensas y el espejo
  { dia: 8, tomas: [
    { cam: med(d(1.0, -0.6), { a: 15 }), hz: (S, u) => { DEPA(S); S.st = st(d(1.0, -0.6), 'cansado', TAZA, { mira: 1 }) } },
    { on: 'estornuda', temblor: 0.8, cam: cu(d(1.0, -0.6), { a: 15 }), hz: (S) => { DEPA(S); S.st = st(d(1.0, -0.6), 'grito', { torso: -10 }, { mira: 1 }) }, sfx: [{ s: 'estornudo', gain: -6 }] },
    { on: 'otra', temblor: 1, cam: bajo(d(1.0, -0.6), { a: -20 }), hz: (S) => { DEPA(S); S.st = st(d(1.0, -0.6), 'grito', { torso: 12 }, { mira: 1 }) }, sfx: [{ s: 'estornudo_gigante', gain: -6 }] },
  ] },
  { dia: 8, tomas: [
    { cam: cu(d(2.4, -0.5), { a: -20 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(2.4, -0.5), 'calma', habla(u)) } },
    { on: 'células', cel: ['1 NOCHE MALA', 'DEFENSAS ↓', 'MENOS CÉLULAS QUE ATACAN VIRUS', '#2f8a66'], cam: pov(d(1.0, -0.2)), hz: (S) => DEPA(S) },
  ] },
  { dia: 8, tomas: [{ cam: cu(d(1.0, -0.6), { a: 15 }), hz: (S) => { DEPA(S); S.st = st(d(1.0, -0.6), 'cansado', {}, { mira: 1 }); S.lu = lu(d(2.4, -0.5), 'sospecha') } }] },
  { dia: 8, tomas: [{ cam: cu(d(2.4, -0.5), { a: -15 }), hz: (S) => { DEPA(S); S.lu = lu(d(2.4, -0.5), 'sospecha', GESTOS.cruzado()) } }] },
  { dia: 8, tomas: [{ zoom: 1, cam: cu(d(1.0, -0.6), { a: 10 }), hz: (S) => { DEPA(S); S.st = st(d(1.0, -0.6), 'asombro', {}, { mira: 1 }) } }] },
  { dia: 8, tomas: [
    { cam: K([ESPEJO[0] - 1.2, 1.6, -1.5], [ESPEJO[0] - 1.05, 1.58, -1.75], [ESPEJO[0] + 0.1, 1.25, ESPEJO[1]], null, 48, 44), hz: (S) => { DEPA(S, { espejo: 'cansado' }); S.st = st(FRENTE_ESP, 'cansado', {}, { espalda: true }) } },
    { on: 'hola', cam: K([ESPEJO[0] + 0.35, 1.5, ESPEJO[1] + 0.9], [ESPEJO[0] + 0.3, 1.5, ESPEJO[1] + 0.8], [ESPEJO[0], 1.45, ESPEJO[1] - 0.5], null, 44), hz: (S, u) => { DEPA(S, { espejo: 'feliz', espejoSaluda: u }); S.st = st(FRENTE_ESP, 'feliz', GESTOS.saluda(u), { espalda: true }) }, sfx: [{ s: 'pop_drive', gain: -10 }] },
  ] },
  // 103-107 · día 9: Tito habla
  { dia: 9, tomas: [
    { cam: ancho(CENTRO, { a: -10 }), hz: (S) => { DEPA(S, { noche: true, tazas: 20 }); S.st = st(d(0.2, -0.85), 'loco', TAZA, { mira: 1 }) }, sfx: [{ s: 'viento', gain: -12 }] },
    { on: 'tito', cam: K([PECERA[0] + 0.2, 1.42, PECERA[1] + 1.2], [PECERA[0] + 0.1, 1.42, PECERA[1] + 0.75], [PECERA[0], 1.42, PECERA[1]], null, 42, 36), hz: (S) => DEPA(S, { noche: true }) },
  ] },
  { dia: 9, tomas: [{ cam: K([PECERA[0] - 0.6, 1.55, PECERA[1] + 0.7], [PECERA[0] - 0.5, 1.52, PECERA[1] + 0.6], [PECERA[0], 1.42, PECERA[1]], null, 40, 34), hz: (S) => DEPA(S, { noche: true, titoHabla: true }), burbuja: 'Sticky… duérmete.', sfx: [{ s: 'confundido_reverb', gain: -8 }] }] },
  { dia: 9, tomas: [{ zoom: 1, temblor: 0.8, cam: cu(d(0.2, -0.85), { a: 25 }), hz: (S, u) => { DEPA(S, { noche: true }); S.st = st(d(0.2, -0.85), 'grito', GESTOS.grita(u), { mira: 1 }) }, sfx: [{ s: 'sorpresa', gain: -8 }] }] },
  { dia: 9, tomas: [
    { cam: med(d(1.9, -0.3), { a: -25 }), hz: (S, u) => { DEPA(S, { noche: true }); S.lu = lu(d(1.9, -0.3), 'calma', habla(u)); S.st = st(d(0.2, -0.85), 'miedo', {}, { mira: 1 }) } },
    { on: 'nueve', inserto: ['sucio', '9 DÍAS SIN LIMPIAR'], sfx: [{ s: 'glitch', gain: -10 }] },
  ] },
  { dia: 9, tomas: [{ cel: ['1964', 'HABLA LENTA', 'PALABRAS TRABADAS', '#2a6ad0'], cam: pov(d(0.2, -0.6)), hz: (S) => DEPA(S, { noche: true }) }] },
  // 108-113 · día 10: paranoia
  { dia: 10, tomas: [{ whip: 1, cam: alto(d(1.0, -0.8), { a: 10 }), hz: (S) => { DEPA(S, { tazas: 20 }); S.st = st(d(0.4, -0.6), 'sospecha', TAZA, { mira: 1 }); S.lu = lu(d(2.2, -0.6), 'normal') }, sfx: [{ s: 'whoosh_drive', gain: -10 }] }] },
  { dia: 10, tomas: [
    { cam: cu(d(0.4, -0.6), { a: 20 }), hz: (S, u) => { DEPA(S); S.st = st(d(0.4, -0.6), 'sospecha', GESTOS.señala(), { mira: 1 }); S.lu = lu(d(2.2, -0.6), 'asombro') } },
    { on: 'robot', zoom: 1, cam: cu(d(2.2, -0.6), { a: -20 }), hz: (S) => { DEPA(S); S.lu = lu(d(2.2, -0.6), 'asombro') }, sfx: [{ s: 'glitch', gain: -10 }] },
  ] },
  { dia: 10, tomas: [{ cam: med(d(2.2, -0.6), { a: -30 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(2.2, -0.6), 'sospecha', GESTOS.cruzado()); S.st = st(d(0.4, -0.6), 'sospecha', {}, { mira: 1 }) } }] },
  { dia: 10, tomas: [{ cam: bajo(d(0.4, -0.6), { a: 20 }), hz: (S, u) => { DEPA(S); S.st = st(d(0.4, -0.6), 'loco', GESTOS.señala(), { mira: 1 }) } }] },
  { dia: 10, tomas: [{ cam: cu(d(2.2, -0.6), { a: -15 }), hz: (S, u) => { DEPA(S); S.lu = lu(d(2.2, -0.6), 'calma', habla(u)) } }] },
  { dia: 10, tomas: [{ cam: K([SOFA[0] - 3.2, 1.2, SOFA[1] - 0.6], [SOFA[0] - 2.8, 1.1, SOFA[1] - 0.65], [SOFA[0] - 0.9, 0.7, SOFA[1] - 0.8], null, 48), hz: (S, u) => { DEPA(S); S.st = st([SOFA[0] - 0.9, SOFA[1] - 0.9], 'sospecha', { brazoD: [80, 60], torso: 25 }, { mira: 1 }) }, sfx: [{ s: 'chist', gain: -10 }] }] },
  // 114-129 · día 11: restar de 7 en 7, el despertador
  { dia: 11, hora: 260, tomas: [
    { cam: K([RELOJ[0] + 0.2, 1.7, RELOJ[1] + 1.1], [RELOJ[0] + 0.1, 1.65, RELOJ[1] + 0.8], [RELOJ[0], 1.6, RELOJ[1]], null, 44), hz: (S) => mesa(S, 'loco', TAZA, null, null, { tazas: 20 }), reloj3d: [8, 0], sfx: [{ s: 'reloj_tictac', gain: -6 }] },
    { on: 'faltan', cam: cu(SILLA, { a: 5, s: true }), hz: (S) => mesa(S, 'loco', TAZA, null, null, { tazas: 20 }) },
  ] },
  { dia: 11, hora: 260, tomas: [{ cam: cu(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'loco', TAZA, 'calma', habla(u), { tazas: 20 }) }] },
  { dia: 11, hora: 261, conteo: true, tomas: [
    { cam: cu(SILLA, { a: 5, s: true, d: 1.3, d2: 0.95 }), hz: (S, u) => mesa(S, 'loco', habla(u), 'normal', {}, { tazas: 20 }) },
  ] },
  { dia: 11, hora: 261, tomas: [{ zoom: 1, cam: cu(SILLA, { a: -15, s: true }), hz: (S) => mesa(S, 'asombro', GESTOS.cabeza(), 'triste', {}, { tazas: 20 }), sfx: [{ s: 'boing', gain: -8 }] }] },
  { dia: 11, hora: 261, tomas: [
    { cel: ['1964', 'SE DETUVO EN', '65', '#2a6ad0'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { tazas: 20 }) },
    { on: 'olvidó', cam: ancho(CENTRO, { a: 15 }), hz: (S) => mesa(S, 'loco', {}, 'triste', {}, { tazas: 20 }) },
  ] },
  { dia: 11, hora: 262, tomas: [{ cam: cu(LUMESA, { a: -25 }), hz: (S) => mesa(S, 'loco', {}, 'triste', {}, { tazas: 20 }) }] },
  { dia: 11, hora: 262, tomas: [{ cam: cu(SILLA, { a: 10, s: true }), hz: (S) => mesa(S, 'decidido', {}, 'triste', {}, { tazas: 20 }) }] },
  { dia: 11, hora: 262, tomas: [{ cam: med(LUMESA, { a: -20 }), hz: (S, u) => mesa(S, 'cansado', {}, 'enojo', habla(u), { tazas: 20 }) }] },
  { dia: 11, hora: 262, tomas: [
    { cel: ['DORMIR POCO POR AÑOS', '♥ EN RIESGO', 'DORMIR TE CUIDA LA VIDA', '#d8322c'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { tazas: 20 }), sfx: [{ s: 'latido', gain: -6 }] },
    { on: 'dormir', cam: cu(LUMESA, { a: -15 }), hz: (S, u) => mesa(S, 'cansado', {}, 'calma', habla(u), { tazas: 20 }) },
  ] },
  { dia: 11, hora: 263, tomas: [
    { cam: K([RELOJ[0] + 0.45, 1.65, RELOJ[1] + 0.95], [RELOJ[0] + 0.3, 1.63, RELOJ[1] + 0.7], [RELOJ[0], 1.6, RELOJ[1]], null, 42, 34), hz: (S) => mesa(S, 'loco', {}, null, null, { tazas: 20 }), reloj3d: [10, 59], sfx: [{ s: 'reloj_tictac', gain: -4 }] },
    { on: 'ojos', cam: cu(SILLA, { a: 0, s: true, d: 1.05, d2: 0.95 }), hz: (S) => mesa(S, 'loco', {}, null, null, { tazas: 20 }) },
  ] },
  { dia: 11, hora: 263, tomas: [{ cam: bajo(SILLA, { a: -25, s: true, rol: 4 }), hz: (S) => mesa(S, 'loco', {}, null, null, { tazas: 20 }), sfx: [{ s: 'latido', gain: -4 }] }] },
  { dia: 11, hora: 264, tomas: [{ temblor: 1, cam: K([RELOJ[0] + 0.25, 1.7, RELOJ[1] + 1.0], null, [RELOJ[0], 1.6, RELOJ[1]], null, 46), hz: (S) => DEPA(S, { suena: 1, tazas: 20 }), reloj3d: [12, 0], sfx: [{ s: 'sirena_larga', gain: -10 }] }] },
  { dia: 11, hora: 264, tomas: [
    { temblor: 0.5, cam: bajo(d(0.4, -0.7), { a: 10 }), hz: (S, u) => { DEPA(S, { suena: 1, tazas: 20 }); S.st = st(d(0.4, -0.7), 'feliz', GESTOS.brazos(u), { mira: 1 }) }, sfx: [{ s: 'revelacion', gain: -8 }] },
    { on: 'firmo', cam: cu(d(0.4, -0.7), { a: 20 }), hz: (S, u) => { DEPA(S, { tazas: 20 }); S.st = st(d(0.4, -0.7), 'loco', GESTOS.brazos(u), { mira: 1 }) } },
  ] },
  { dia: 11, hora: 264, tomas: [
    { cam: med(d(2.2, -0.6), { a: -20 }), hz: (S, u) => { DEPA(S, { tazas: 20 }); S.lu = lu(d(2.2, -0.6), 'triste', habla(u)); S.st = st(d(0.4, -0.7), 'feliz', {}, { mira: 1 }) } },
    { on: 'peligroso', cam: cu(d(2.2, -0.6), { a: -15 }), hz: (S, u) => { DEPA(S, { tazas: 20 }); S.lu = lu(d(2.2, -0.6), 'calma', habla(u)) } },
  ] },
  { dia: 11, hora: 264, tomas: [{ zoom: 1, cam: cu(d(0.4, -0.7), { a: 15 }), hz: (S) => { DEPA(S, { tazas: 20 }); S.st = st(d(0.4, -0.7), 'triste', {}, { mira: 1 }) }, sfx: [{ s: 'trompeta_desafinada', gain: -10 }] }] },
  { dia: 11, hora: 264, tomas: [{ cam: dos(d(0.4, -0.7), d(2.2, -0.6), { a: 0 }), hz: (S, u) => { DEPA(S, { tazas: 20 }); S.lu = lu(d(2.2, -0.6), 'feliz', habla(u)); S.st = st(d(0.4, -0.7), 'cansado', {}, { mira: 1 }) } }] },
  // 130-134 · dormir, y el final abierto
  { tomas: [{ cel: ['DESPUÉS DEL RÉCORD', '15 HORAS', 'DURMIENDO SEGUIDAS', '#6a4ad0'], cam: pov(d(-0.4, -1.1)), hz: (S) => DEPA(S, { noche: true }) }] },
  { tomas: [
    { cam: K([d(-6.0, 0)[0], 2.2, -1.6], [d(-6.4, 0)[0], 1.8, -2.4], [d(-7.15, 0)[0], 1.0, -3.6], null, 44, 38), hz: (S) => DEPA(S, { noche: true, cama: true, tazas: 20 }), zzz: true, sfx: [{ s: 'ronquido', gain: -6 }] },
    { on: 'soñó', inserto: ['sueno', ''], sfx: [{ s: 'campana', gain: -12 }] },
  ] },
  { tomas: [
    { cam: K([PECERA[0] + 0.15, 1.42, PECERA[1] + 0.7], null, [PECERA[0], 1.42, PECERA[1]], null, 40), hz: (S) => DEPA(S, { noche: true, cama: true }) },
    { on: 'dormir', cam: ancho(d(-3.5, -2.0), { a: 20 }), hz: (S) => DEPA(S, { noche: true, cama: true, tazas: 20 }), zzz: true },
  ] },
  { tomas: [{ cam: K([d(-6.6, 0)[0], 1.5, -2.6], [d(-6.8, 0)[0], 1.4, -2.9], [d(-7.15, 0)[0], 1.1, -3.55], null, 44), hz: (S) => DEPA(S, { manana: true, cama: true, camaCara: 'presumido' }) }] },
  { tomas: [{ cam: K([2, 3.0, 9], [-6, 16, 30], [0, 2, -10], [0, 6, -20], 50, 56), hz: (S) => { CALLE(S); S.atardecer = true }, sfx: [{ s: 'riser', gain: -10 }] }] },
]

// dónde está cada línea en el reto (día) y su hora para el reloj de arriba
const DIAS = [[20, 1], [38, 2], [48, 3], [56, 4], [73, 5], [79, 6], [88, 7], [98, 8], [104, 9], [109, 10], [115, 11], [131, 0]]
const diaDe = (i) => { let dd = null; for (const [k, v] of DIAS) if (i >= k) dd = v; return dd }
const horaDe = (i) => { for (let j = i; j >= 0; j--) if (LINEAS[j].hora) { if (diaDe(j) !== diaDe(i)) break; return LINEAS[j].hora } const dd = diaDe(i); if (!dd) return null; const ini = DIAS.find((x) => x[1] === dd)[0], fin = (DIAS.find((x) => x[1] === dd + 1) ?? [131])[0]; return (dd - 1) * 24 + 8 + Math.round((i - ini) / Math.max(1, fin - ini) * 14) }

const llano = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const COLOR = { once: '#8dff5a', cuatro: '#8dff5a', senal: '#ff6a5a', cerebro: '#ff9ad0', lunes: '#8fd8ff', calculadora: '#ffd23a', tercio: '#ffd23a', dormido: '#ff5a5a', cerrados: '#ff5a5a', gratis: '#8dff5a', lupe: '#8fd8ff', sueno: '#8fd8ff', diez: '#ffd23a', funciona: '#ff6a5a',
  record: '#ffd23a', diecisiete: '#ffd23a', despertador: '#ff6a5a', tito: '#ff9a3a', almohada: '#8fd8ff', adenosina: '#b89aff', alcohol: '#ff9a3a', borracho: '#ff5a5a', microsueno: '#ff6a5a', ochenta: '#ffd23a', carbon: '#ff5a5a', hambre: '#ff9a3a', sesenta: '#ffd23a', alto: '#ff6a5a', astronauta: '#8fd8ff', basura: '#8dff5a', basurero: '#8dff5a', pelicula: '#ffd23a', reloj: '#8fd8ff', cafe: '#ff9a3a', monstruo: '#b89aff', mitad: '#ff5a5a', ratas: '#ff5a5a', agua: '#8fd8ff', defensas: '#8dff5a', espejo: '#8fd8ff', robot: '#8fd8ff', paranoia: '#ff5a5a', corazon: '#ff5a5a', leyenda: '#ffd23a', peligroso: '#ff5a5a', quince: '#ffd23a', dieciseis: '#ffd23a', setenta: '#ffd23a' }

function texto(ctx, s, x, y, px, color = '#fff', o = {}) {
  ctx.save(); ctx.font = `${px}px "Anton"`; ctx.textAlign = o.al ?? 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
  if (o.borde !== 0) { ctx.lineWidth = px * (o.borde ?? 0.2); ctx.strokeStyle = '#111'; ctx.strokeText(s, x, y) }
  ctx.fillStyle = color; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore()
  const al = o.al ?? 'center'; return { x: al === 'center' ? x - w / 2 : al === 'left' ? x : x - w, y: y - px * 0.6, w, h: px * 1.2 }
}
// ------------------------------------------------------------------ pantalla del celular
function pantallaCel(tx, modo, u) {
  const c = tx.userData.c, w = 256, h = 512
  const ajusta = (s, px, max) => { c.font = `${px}px "Anton"`; const m = c.measureText(s).width; if (m > max) c.font = `${px * max / m}px "Anton"` }
  if (modo === 'calc') {
    c.fillStyle = '#20242c'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe8a8'; c.fillRect(16, 30, w - 32, 110)
    const n = u < 0.35 ? '8' : u < 0.7 ? '8 × 365' : '= 2920 H'; c.font = '44px "Anton"'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#1a2a1a'; c.fillText(n, w - 28, 88)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = j === 2 && i === 3 ? '#ff9a3a' : '#e8e8e8'; c.beginPath(); c.roundRect(22 + j * 74, 170 + i * 80, 62, 62, 12); c.fill() }
  } else if (modo === 'tercio') {
    c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, w, h); c.font = '30px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a2a40'; c.fillText('MI VIDA', w / 2, 52)
    const k = cl(u * 2.5); c.beginPath(); c.arc(w / 2, 230, 92, 0, 7); c.fillStyle = '#8fd8ff'; c.fill(); c.beginPath(); c.moveTo(w / 2, 230); c.arc(w / 2, 230, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 / 3 * k); c.closePath(); c.fillStyle = '#5a4ad0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a1a2a'; c.beginPath(); c.arc(w / 2, 230, 92, 0, 7); c.stroke()
    c.font = '64px "Anton"'; c.fillStyle = '#d8322c'; c.fillText('1/3', w / 2, 390); c.font = '28px "Anton"'; c.fillStyle = '#2a2a40'; c.fillText('DURMIENDO', w / 2, 446)
  } else {   // [arriba, GRANDE (o 'vaso'), abajo, color]
    const [t1, t2, t3, col] = modo; c.fillStyle = '#f6f4f0'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 96)
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; ajusta(t1, 34, w - 24); c.fillText(t1, w / 2, 50)
    if (t2 === 'vaso' || t2 === 'vaso2') {
      const k = t2 === 'vaso' ? cl(u * 0.35) * 0.55 : 0.55 + cl(u * 0.25) * 0.4; c.fillStyle = '#b89aff'; c.fillRect(64, 160 + 230 * (1 - k), 128, 230 * k)
      c.strokeStyle = '#1a1a2a'; c.lineWidth = 7; c.beginPath(); c.moveTo(58, 140); c.lineTo(66, 396); c.lineTo(190, 396); c.lineTo(198, 140); c.stroke()
    } else { c.fillStyle = col; const s = t2; ajusta(s, 96, w - 24); c.fillText(s, w / 2, 260 + 10 * (1 - suave(cl(u * 4)))) }
    c.fillStyle = '#2a2a40'; ajusta(t3, 26, w - 28); c.fillText(t3, w / 2, 450)
  }
  tx.needsUpdate = true
}
// ------------------------------------------------------------------ insertos 2D a pantalla completa
function cerebroDib(ctx, W, H, u, t, { lavado = 0, sucio = 0 } = {}) {
  ctx.save(); ctx.translate(W / 2, H / 2 + Math.sin(t * 2) * 8); const k = (H / 1080) * 1.25 * (0.85 + 0.15 * suave(u * 3)); ctx.scale(k, k)
  ctx.fillStyle = sucio ? '#c88a9a' : '#ff9ab8'; ctx.strokeStyle = '#241a17'; ctx.lineWidth = 12
  ctx.beginPath(); for (let a = 0; a <= 64; a++) { const g = a / 64 * Math.PI * 2, r = 1 + 0.06 * Math.sin(a * 1.9); ctx.lineTo(Math.cos(g) * 300 * r, Math.sin(g) * 210 * r) } ctx.closePath(); ctx.fill(); ctx.stroke()
  ctx.lineWidth = 9; ctx.strokeStyle = '#c86a88'; for (const [a, b, c2] of [[-220, -60, -60], [-160, 60, 40], [80, -140, 220], [60, 80, 230]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, b - 50, c2, b + 30); ctx.stroke() }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 70, 0, 34, 22, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#241a17'; ctx.stroke(); ctx.beginPath(); ctx.arc(s * 70, 4, 12, 0, 7); ctx.fillStyle = '#241a17'; ctx.fill() }
  ctx.beginPath(); ctx.moveTo(-40, 80); ctx.quadraticCurveTo(0, sucio ? 60 : 100, 40, 80); ctx.lineWidth = 8; ctx.stroke()
  for (let i = 0; i < 26 * lavado; i++) { const x = ((i * 137) % 600) - 300, y = 260 - ((t * 120 + i * 53) % 520); ctx.beginPath(); ctx.arc(x, y, 14 + i % 3 * 6, 0, 7); ctx.fillStyle = 'rgba(160,220,255,0.6)'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke() }
  for (let i = 0; i < 18 * sucio; i++) { const x = ((i * 173) % 520) - 260, y = ((i * 97) % 300) - 150; ctx.fillStyle = ['#6a5a3a', '#4a6a3a', '#5a4a4a'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, 20, 14, i, 0, 7); ctx.fill() }
  ctx.restore()
}
function fondo(ctx, W, H, a, b, t) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 397) % W, (((i * 211) - t * 30 * (1 + i % 3)) % H + H) % H, 3 + i % 4, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill() } }
const INSERTOS = {
  cerebro: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#1a2a6a', '#3a1a6a', t); cerebroDib(ctx, W, H, u, t) },
  lavado: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#1a3a7a', '#1a5a8a', t); cerebroDib(ctx, W, H, u, t, { lavado: 1 }) },
  sucio: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#3a2a2a', '#2a1a3a', t); cerebroDib(ctx, W, H, u, t, { sucio: 1 }) },
  reloj: (ctx, W, H, u, t) => {
    fondo(ctx, W, H, '#ffcf7a', '#ff9a5a', t); ctx.save(); ctx.translate(W / 2, H / 2); const r = H * 0.3; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = r * 0.06; ctx.strokeStyle = '#241a17'; ctx.stroke()
    const a = t * 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7); ctx.lineWidth = r * 0.05; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a / 12) * r * 0.45, -Math.cos(a / 12) * r * 0.45); ctx.lineWidth = r * 0.08; ctx.stroke(); ctx.restore()
  },
  monstruo: (ctx, W, H, u, t, gr = 1) => {
    fondo(ctx, W, H, '#2a2050', '#4a2a6a', t); ctx.save(); ctx.translate(W / 2, H * 0.62); const k = (H / 1080) * gr * (1 + 0.04 * Math.sin(t * 3)); ctx.scale(k, k)
    ctx.beginPath(); ctx.moveTo(-420, 120); ctx.bezierCurveTo(-400, -260, 400, -260, 420, 120); ctx.closePath(); ctx.fillStyle = '#d86a4a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#241a17'; ctx.stroke()
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 110, 120); ctx.quadraticCurveTo(i * 110 + 30, -40, i * 110 + 10, -150); ctx.strokeStyle = '#b8503a'; ctx.lineWidth = 8; ctx.stroke() }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 90, -60, 36, 46, 0, 0, 7); ctx.fillStyle = '#ffe85a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#241a17'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(s * 90, -56, 10, 30, 0, 0, 7); ctx.fillStyle = '#241a17'; ctx.fill() }
    ctx.restore()
  },
  monstruo2: (ctx, W, H, u, t) => INSERTOS.monstruo(ctx, W, H, u, t, 1 + 0.5 * suave(cl(u / 2.5))),
  memoria: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#1a4a6a', '#1a2a5a', t); cerebroDib(ctx, W, H, u, t); for (let i = 0; i < 6; i++) { const k = cl(u * 0.9 - i * 0.12); ctx.save(); ctx.globalAlpha = 1 - k; ctx.font = `${H * 0.05}px "Anton"`; ctx.fillStyle = '#ffd23a'; ctx.fillText(['TAZA', 'PEZ', 'LLAVE', 'LIBRO', 'GAFAS', 'MANZANA'][i], W * (0.25 + (i % 3) * 0.22) + k * W * 0.3, H * (0.35 + Math.floor(i / 3) * 0.25) - k * H * 0.2); ctx.restore() } },
  sueno: (ctx, W, H, u, t) => { fondo(ctx, W, H, '#2a2a6a', '#5a3a8a', t); for (let i = 0; i < 7; i++) { const x = ((i * 0.15 + t * 0.05) % 1.1 - 0.05) * W, y = H * (0.3 + 0.35 * ((i * 37) % 10) / 10), s = H * (0.07 + (i % 3) * 0.03); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 8 + Math.sin(t + i) * 0.2); ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s) } ctx.closePath(); ctx.fillStyle = '#e8322a'; ctx.fill(); ctx.lineWidth = s * 0.1; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.rotate(-Math.PI / 8); ctx.font = `${s * 0.55}px "Anton"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('ALTO', 0, 0); ctx.restore() } },
}
function tele(tx, modo, t) {
  const c = tx.userData.c, w = 256, h = 144
  if (modo === 'mancha') { c.fillStyle = '#3a3a5a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(40 + i * 24 + Math.sin(t + i) * 10, 70 + Math.cos(t * 1.3 + i) * 30, 34, 0, 7); c.fillStyle = `hsla(${i * 40 + t * 30},90%,60%,0.55)`; c.fill() } }
  else if (modo === 'yogur') { c.fillStyle = '#ffd8e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(96, 34, 64, 84, 10); c.fill(); c.fillStyle = '#ff7aa8'; c.fillRect(96, 60, 64, 24); c.font = '26px "Anton"'; c.textAlign = 'center'; c.fillStyle = '#d8326a'; c.fillText('YOGUR', 128, 30) }
  else if (modo === 'pelicula') { c.fillStyle = '#1a2a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(60 + (t * 20) % 140, 60, 18, 0, 7); c.fill(); c.fillStyle = '#2a5a3a'; c.fillRect(0, 100, w, 44) }
  else if (modo === 'creditos') { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '14px "Anton"'; c.textAlign = 'center'; for (let i = 0; i < 8; i++) c.fillText(['DIRECTOR', 'TITO', 'PRODUCCIÓN', 'LUPE', 'MÚSICA', 'EL REFRI', 'FIN', ''][i], 128, ((i * 26 - t * 30) % 220 + 220) % 220 - 20) }
  else { c.fillStyle = '#1a2030'; c.fillRect(0, 0, w, h) }
  tx.needsUpdate = true
}

export default {
  async create({ scene, camera }) {
    for (const u of ['/cine/fuentes/Anton-Regular.ttf', '/fonts/Anton-Regular.ttf']) try { const f = new FontFace('Anton', `url(${u})`); await f.load(); document.fonts.add(f); break } catch { }
    camera.far = 900; camera.near = Math.max(camera.near, 0.08); camera.updateProjectionMatrix()
    const antes = new Set(scene.children), S = { b: barrio(scene) }; S.calle = scene.children.filter((o) => !antes.has(o) && !o.isLight); S.luz = sol(scene); S.e = {}
    S.dp = depa(scene); S.dp.obj.position.x = D
    const fr = new T.Group(); fr.position.x = D; scene.add(fr); caja(fr, 22, 5, 0.3, '#f0cf98', 0, 0, 6.4, { borde: false }); caja(fr, 22, 0.25, 0.1, '#c9925a', 0, 0, 6.2, { borde: false })
    caja(fr, 1.3, 2.7, 0.12, '#b8743e', 3.2, 0, 6.2); for (const [x, c] of [[-2.5, '#5a9a6a'], [8.0, '#3a8ad8'], [0.6, '#f2b230']]) caja(fr, 1.2, 0.9, 0.08, c, x, 2.0, 6.22)
    fr.traverse((o) => { o.castShadow = false }); S.dp.obj.add(fr); fr.position.x = 0
    S.dp.obj.userData.solido = 'mueble del depa'; S.dp.silla.userData.solido = 'silla'; S.dp.sofa.userData.solido = 'sofá'
    scene.background = new T.Color('#f3d8c8'); scene.fog = new T.Fog('#f2d4c4', 70, 320)
    S.sticky = recorte(T, STICKY); S.lupe = recorte(T, LUPE); S.reflejo = recorte(T, STICKY); scene.add(S.sticky.obj, S.lupe.obj, S.reflejo.obj)
    S.peatones = [0, 1, 2, 3].map((i) => { const p = recorte(T, extra(i)); scene.add(p.obj); return p })
    // refri con cara, huevo, platos, espejo y cabeza en la almohada
    const g = new T.Group(); g.userData.solido = 'refri'; scene.add(g); caja(g, 0.9, 2.1, 0.9, '#f4f6f8', REFRI[0], 0, REFRI[1]); caja(g, 0.06, 0.5, 0.06, '#8a8a92', REFRI[0] - 0.47, 1.2, REFRI[1] + 0.3)
    S.refriCara = new T.Mesh(new T.PlaneGeometry(0.7, 0.5), new T.MeshBasicMaterial({ map: lienzo(256, 180, (c) => { c.clearRect(0, 0, 256, 180); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 50, 60, 26, 32, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#241a17'; c.stroke(); c.beginPath(); c.arc(128 + s * 50 - 8, 64, 11, 0, 7); c.fillStyle = '#241a17'; c.fill() } c.beginPath(); c.ellipse(128, 140, 40, 18, 0, 0, 7); c.fillStyle = '#3a2418'; c.fill() }), transparent: true }))
    S.refriCara.position.set(REFRI[0] - 0.47, 1.5, REFRI[1]); S.refriCara.rotation.y = -Math.PI / 2; scene.add(S.refriCara)
    S.huevo = new T.Group(); S.huevo.position.set(d(9.1, 0)[0], 1.13, -4.3); scene.add(S.huevo)
    S.clara = new T.Mesh(new T.CircleGeometry(0.2, 24), new T.MeshToonMaterial({ color: '#ffffff' })); S.clara.rotation.x = -Math.PI / 2; S.huevo.add(S.clara)
    S.yema = new T.Mesh(new T.SphereGeometry(0.07, 20, 12), new T.MeshToonMaterial({ color: '#ffc21a' })); S.yema.position.y = 0.02; S.yema.scale.y = 0.5; S.huevo.add(S.yema)
    S.humo = [0, 1, 2, 3].map((i) => { const m = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), new T.MeshBasicMaterial({ color: '#555', transparent: true, opacity: 0.5 })); S.huevo.add(m); return m })
    S.platos = [0, 1, 2].map((i) => { const p = cil(scene, 0.2, 0.17, 0.04, '#ffffff', d(0.6 + i * 0.5, 0)[0], 1.07, -1.55, { lados: 24 }); return p })
    S.espejo = new T.Group(); S.espejo.userData.solido = 'espejo'; scene.add(S.espejo); caja(S.espejo, 1.1, 2.1, 0.1, '#9a6a40', ESPEJO[0], 0, ESPEJO[1] - 0.3)
    const vidrio = new T.Mesh(new T.PlaneGeometry(0.9, 1.8), new T.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35, depthWrite: false })); vidrio.position.set(ESPEJO[0], 1.1, ESPEJO[1] - 0.24); S.espejo.add(vidrio)
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360; S.cabC = cv.getContext('2d'); S.cabT = new T.CanvasTexture(cv); S.cabT.colorSpace = T.SRGBColorSpace
    S.cab = new T.Mesh(new T.PlaneGeometry(0.75, 0.75), new T.MeshBasicMaterial({ map: S.cabT, transparent: true, alphaTest: 0.3 })); S.cab.position.set(d(-7.15, 0)[0], 1.12, -3.55); scene.add(S.cab)
    // celular en la mano (plano subjetivo)
    const cel = new T.Group(); scene.add(cel); cel.visible = false
    cel.add(new T.Mesh(new T.BoxGeometry(0.12, 0.23, 0.012), new T.MeshBasicMaterial({ color: '#1a1a20' })))
    const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 512; const ptx = new T.CanvasTexture(c2); ptx.colorSpace = T.SRGBColorSpace; ptx.userData.c = c2.getContext('2d')
    const pant = new T.Mesh(new T.PlaneGeometry(0.105, 0.21), new T.MeshBasicMaterial({ map: ptx })); pant.position.z = 0.0065; cel.add(pant)
    const mano = new T.Mesh(new T.SphereGeometry(0.05, 20, 14), new T.MeshToonMaterial({ color: '#f7f5f0' })); mano.scale.set(1.2, 1.5, 0.8); mano.position.set(0.06, -0.115, -0.02); cel.add(mano)
    mano.add(new T.Mesh(new T.SphereGeometry(0.054, 20, 14), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })))
    const manga = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.35, 16), new T.MeshToonMaterial({ color: '#1f2b5c' })); manga.position.set(0.09, -0.26, -0.06); manga.rotation.z = 0.35; manga.rotation.x = 0.5; cel.add(manga)
    const taza = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.13, 20), new T.MeshToonMaterial({ color: '#fbf3e4' })); scene.add(taza); taza.visible = false
    taza.add(new T.Mesh(new T.CylinderGeometry(0.066, 0.056, 0.14, 20), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })))
    const cafe = new T.Mesh(new T.CircleGeometry(0.055, 20), new T.MeshBasicMaterial({ color: '#5a3018' })); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.06; taza.add(cafe)
    Object.assign(S, { cel, ptx, taza, pant })
    try { S.boca = await (await fetch('voice/mouth.json')).json() } catch { S.boca = null }
    return S
  },
  update(env) {
    const { camera, state: S } = env, q = tomaDe(LINEAS, env), tm = q.toma, L = LINEAS[env.index], t = env.globalT, u = q.u
    sonidos(env, q); S.q = q; S.inserto = tm.inserto ?? null
    if (S.inserto) { camera.position.set(0, 500, 0); camera.lookAt(0, 600, 0); camera.updateMatrixWorld(true); return }
    S.st = null; S.lu = null; S.peaton = null; S.lugar = 'calle'; S.e = {}; S.atardecer = false
    tm.hz?.(S, u, q.p)
    const E = S.e
    // cámara
    const c = { ...tm.cam }
    if (tm.sigue != null && S.st) { const dx = S.st.x - tm.sigue; c.de = [c.de[0] + dx, c.de[1], c.de[2]]; c.a = c.de; c.mira = [c.mira[0] + dx, c.mira[1], c.mira[2]]; c.miraA = c.mira }
    if (tm.temblor) { const k = tm.temblor * Math.max(0.15, 1 - u * 1.2); c.de = c.de.map((v, i) => v + Math.sin(t * (41 + i * 7)) * 0.04 * k); c.a = c.a.map((v, i) => v + Math.sin(t * (37 + i * 5)) * 0.04 * k) }
    camara(camera, c, q.p, t)
    camera.position.x += Math.sin(t * 1.7) * 0.012; camera.position.y += Math.sin(t * 2.3 + 1) * 0.01
    if (tm.whip && u < 0.24) camera.rotateY(tm.whip * 0.75 * (1 - suave(u / 0.24)) ** 2)
    if (tm.zoom) { camera.fov = c.fov * (1 + 0.9 * (1 - suave(cl(u / 0.22)))); camera.updateProjectionMatrix() }
    camera.updateMatrixWorld(true)
    // luz: calle de día o atardecer; depa de día, mañana, noche o gris (día 7)
    const enDepa = S.lugar === 'depa'
    S.calle.forEach((o) => (o.visible = !enDepa))
    S.luz.en(enDepa ? D + 1 : camera.position.x, enDepa ? -1 : Math.min(camera.position.z, 0) - 4)
    const [hc, hi, dc, di, cielo] = E.noche ? ['#6a7ac0', 1.0, '#a8b8ff', 0.8, '#1a2350'] : E.gris ? ['#c8c8d8', 1.0, '#e0e0e8', 1.4, '#b8b8c8'] : E.manana ? ['#fff0d8', 1.35, '#ffe0b0', 2.6, '#ffd8b0'] : S.atardecer ? ['#ffb8a0', 1.0, '#ffb070', 2.0, '#f2b4a4'] : enDepa ? ['#fff0d8', 1.4, '#fff0d8', 1.9, '#f3d6a4'] : ['#e8e0ff', 1.25, '#fff0d8', 2.4, '#f2d4c4']
    S.luz.h.color.set(hc); S.luz.h.intensity = hi; S.luz.d.color.set(dc); S.luz.d.intensity = di; env.scene.fog.color.set(cielo)
    S.b.trafico(t); S.b.cielo_en(camera)
    // departamento
    const rel = tm.reloj3d ?? [9, (t * 8) % 60]
    S.dp.estado({ n_tazas: E.tazas ?? 0, hora: [rel[0], tm.reloj3d ? rel[1] + Math.min(0.99, u * 0.3) : rel[1]], suena: E.suena ?? 0, lampara: !!E.noche || !!E.cama, t })
    tele(S.dp.tv, E.tele ?? 'off', t)
    S.refriCara.visible = !!E.refriCara
    S.huevo.visible = !!E.huevo; const carbon = E.huevo === 'carbon'; S.clara.material.color.set(carbon ? '#1a1414' : '#ffffff'); S.yema.material.color.set(carbon ? '#2a1a14' : '#ffc21a')
    S.humo.forEach((m, i) => { m.visible = carbon; const k = (t * 0.6 + i / 4) % 1; m.position.set(Math.sin(i * 2) * 0.1, 0.1 + k * 1.2, 0); m.scale.setScalar(0.6 + k * 2); m.material.opacity = 0.5 * (1 - k) })
    S.platos.forEach((p, i) => (p.visible = i < (E.platos ?? 0)))
    S.dp.pez.obj.visible = true
    // personajes
    const f = S.boca ? S.boca.frames[Math.min(S.boca.frames.length - 1, Math.floor(t * S.boca.fps))] : null, hb = f ? f[0] : 0, quien = QUIEN[env.index]
    for (const [p, dd, n] of [[S.sticky, S.st, 'S'], [S.lupe, S.lu, 'L']]) {
      if (!dd) { p.obj.visible = false; continue }
      const pose = { alza: Math.abs(Math.sin(t * 1.6 + (n === 'L' ? 1 : 0))) * 3, ...(dd.pose ?? {}) }
      p.pon(dd.x, dd.z, { y: dd.y, mira: dd.mira ?? 1, cara: dd.cara, pose, habla: quien === n ? hb : 0, espalda: dd.espalda, rot: dd.rot, parpadeo: dd.cara !== 'dormido' && ((t * 0.9 + (n === 'L' ? 1.3 : 0)) % 4) < 0.12 ? 1 : 0 })
      p.dibuja(t, camera)
    }
    // reflejo en el espejo
    if (E.espejo) { S.reflejo.pon(ESPEJO[0] + 0.05, ESPEJO[1] - 0.27, { esc: 0.78, cara: E.espejo, pose: E.espejoSaluda != null ? GESTOS.saluda(E.espejoSaluda) : {}, mira: -1, sinSombra: true }); S.reflejo.dibuja(t, camera) } else S.reflejo.obj.visible = false
    // peatones de fondo en la acera de enfrente
    S.peatones.forEach((p, i) => {
      const pe = S.peaton?.find((o) => o.i === i)
      if (pe) { p.pon(pe.x, pe.z, { cara: pe.cara, pose: GESTOS.camina(t * 1.5), mira: 1 }); p.dibuja(t, camera); return }
      if (enDepa) { p.obj.visible = false; return }
      const v = i % 2 ? -1.3 : 1.2, x = ((i * 23 + v * t + camera.position.x + 60) % 120 + 120) % 120 + camera.position.x - 60
      p.pon(x, Z.aceraB + (i % 2 ? 0.1 : -0.6), { cara: 'normal', pose: GESTOS.camina(t * 1.3 + i), mira: v > 0 ? 1 : -1 }); p.dibuja(t, camera)
    })
    // Sticky dormido: solo la cabeza en la almohada
    S.cab.visible = !!E.cama
    if (E.cama) { const c3 = S.cabC; c3.setTransform(1, 0, 0, 1, 0, 0); c3.clearRect(0, 0, 360, 360); c3.translate(180, 330); c3.scale(0.95, 0.95); cabeza(c3, STICKY, { cara: E.camaCara ?? 'dormido', giro: 0, habla: 0, parpadeo: 0, pupila: [0, 0], mira: 1, P: {}, rot: 0 }, t); S.cabT.needsUpdate = true; S.cab.lookAt(camera.position) }
    // celular en mano
    S.cel.visible = !!tm.cel; S.taza.visible = !!tm.cel
    if (tm.cel) {
      pantallaCel(S.ptx, tm.cel, u)
      S.cel.position.copy(camera.localToWorld(new T.Vector3(-0.05 + Math.sin(t * 1.3) * 0.008, -0.03 + Math.sin(t * 1.7) * 0.008, -0.85))); S.cel.scale.setScalar(2.6); S.cel.quaternion.copy(camera.quaternion); S.cel.rotateX(0.12); S.cel.rotateZ(-0.06)
      S.taza.position.copy(camera.localToWorld(new T.Vector3(0.52, -0.4, -1.0))); S.taza.scale.setScalar(2.8); S.taza.quaternion.copy(camera.quaternion); S.taza.rotateX(0.35)
    }
  },
  overlay(env) {
    const { ctx, W, H, state: S } = env, q = S.q, L = LINEAS[env.index], t = env.globalT, tm = q.toma, i0 = env.index
    globalThis.FK_SCENE_CAPTIONS = true; const cajas = []
    if (S.inserto) { INSERTOS[S.inserto[0]](ctx, W, H, q.u, t); if (S.inserto[1]) cajas.push({ tipo: 'título del inserto', ...texto(ctx, S.inserto[1], W / 2, H * 0.12, H * 0.085, '#ffd23a') }) }
    // efectos
    if (tm.parpado) { const [a, dd] = tm.parpado, k = q.u < a ? 0 : q.u > a + dd ? 0 : Math.min(0.88, (q.u - a) / 0.25, (a + dd - q.u) / 0.25); if (k > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.5 * k); ctx.fillRect(0, H * (1 - 0.5 * k), W, H * 0.5 * k) } }
    if (tm.agua && q.u < 1.2) { const k = 1 - q.u / 1.2; ctx.fillStyle = `rgba(120,190,255,${0.35 * k})`; ctx.fillRect(0, 0, W, H); for (let j = 0; j < 30; j++) { ctx.beginPath(); ctx.arc(((j * 137) % 100) / 100 * W, ((j * 59) % 100) / 100 * H + q.u * H * 0.4, 6 + (j % 4) * 5, 0, 7); ctx.fillStyle = `rgba(200,235,255,${0.8 * k})`; ctx.fill() } }
    if (tm.borroso) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore() }
    if (tm.zzz) for (let j = 0; j < 3; j++) { const k = (t * 0.5 + j / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); texto(ctx, 'Z', W * (0.42 + k * 0.12 + j * 0.02), H * (0.42 - k * 0.25), H * (0.05 + k * 0.05), '#ffffff'); ctx.restore() }
    if (tm.burbuja) { const x = W * 0.5, y = H * 0.2; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x - W * 0.17, y - H * 0.06, W * 0.34, H * 0.12, H * 0.04); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'globo de Tito', x: x - W * 0.17, y: y - H * 0.06, w: W * 0.34, h: H * 0.12 }); texto(ctx, tm.burbuja, x, y, H * 0.05, '#1a3a8a', { borde: 0 }) }
    if (tm.whip && q.u < 0.24) { const k = 1 - q.u / 0.24; ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#ffffff'; for (let j = 0; j < 26; j++) { const y = ((j * 97) % 100) / 100 * H, l = W * (0.3 + ((j * 37) % 50) / 100); ctx.fillRect(((j * 53) % 100) / 100 * W - l / 2, y, l, 2 + (j % 3) * 2) } ctx.restore() }
    // etiqueta del episodio
    if (L.etiqueta && env.raw > 0.3) { const s = '11 DÍAS SIN DORMIR', px = H * 0.03; ctx.font = `${px}px "Anton"`; const w = ctx.measureText(s).width + px * 1.2, x = W * 0.025, y = H * 0.035; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = px * 0.18; ctx.beginPath(); ctx.roundRect(x, y, w, px * 1.6, px * 0.35); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'etiqueta', x, y, w, h: px * 1.6 }); texto(ctx, s, x + w / 2, y + px * 0.82, px, '#111', { borde: 0 }) }
    // reloj de arriba: LUNES 7:0x antes del reto, luego DÍA n · nnn H
    const dia = diaDe(i0), hora = horaDe(i0)
    if ((L.reloj || dia) && !S.inserto) {
      const x = W * 0.025, y = H * 0.035, w = H * 0.17, h = H * 0.11; ctx.fillStyle = '#16161c'; ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, h * 0.18); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'reloj', x, y, w, h })
      let arriba = 'LUNES', grande = `7:0${Math.min(9, i0 - 2)}`
      if (dia) { arriba = `DÍA ${dia}`; grande = `${hora} H` }
      if (tm.relojRapido) { const k = q.u * 3.2; grande = `${(7 + Math.floor(k)) % 24}:${String(Math.floor((k % 1) * 60)).padStart(2, '0')}` }
      texto(ctx, arriba, x + w / 2, y + h * 0.2, h * 0.22, '#ffffff', { borde: 0 }); texto(ctx, grande, x + w / 2, y + h * 0.62, h * 0.48, '#ffd23a', { borde: 0 })
    }
    // título grande al empezar cada día
    const ini = DIAS.find((x) => x[0] === i0)
    if (ini && ini[1] && env.raw < 1.4) { const k = suave(env.raw * 5) * (1 - suave((env.raw - 1.1) * 4)); ctx.save(); ctx.globalAlpha = k; const r = texto(ctx, `DÍA ${ini[1]}`, W / 2, H * 0.42, H * 0.2 * (0.8 + 0.2 * k), '#ffd23a', { borde: 0.14 }); ctx.restore(); cajas.push({ tipo: 'título del día', ...r }) }
    // rótulo de presentación
    if (tm.rotulo) { const k = suave(q.u * 4), x = W * 0.05, y = H * 0.62 + (1 - k) * H * 0.05; ctx.save(); ctx.globalAlpha = k; const r1 = texto(ctx, tm.rotulo[0], x, y, H * 0.085, '#ffd23a', { al: 'left' }), r2 = texto(ctx, tm.rotulo[1], x, y + H * 0.075, H * 0.045, '#ffffff', { al: 'left' }); ctx.restore(); cajas.push({ tipo: 'rótulo', x, y: r1.y, w: Math.max(r1.w, r2.w), h: r2.y + r2.h - r1.y }) }
    // viñeta suave
    const gv = ctx.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.05); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,0.22)'); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H)
    // subtítulos: 1-2 palabras, mayúsculas, colores en las palabras clave
    const ws = env.words, raw = env.raw; let i = -1; ws.forEach((w, j) => { if (raw >= w.start - 0.02) i = j })
    if (i >= 0 && raw <= ws[ws.length - 1].end + 0.3) {
      const grupos = []; let g = []
      ws.forEach((w, j) => { g.push(j); if (g.length === 2 || /[.,!?…:;]$/.test(w.word) || llano(w.word).length > 8) { grupos.push(g); g = [] } }); if (g.length) grupos.push(g)
      const gr = grupos.find((x) => x.includes(i)), s = gr.map((j) => ws[j].word.replace(/[.,!?¡¿"“”…:;]/g, '')).join(' ').toUpperCase()
      const col = gr.map((j) => COLOR[llano(ws[j].word)]).find(Boolean) ?? '#ffffff', k = suave(cl((raw - ws[gr[0]].start) / 0.09))
      if (s.trim()) cajas.push({ tipo: 'subtítulo', ...texto(ctx, s, W / 2, H * 0.875, H * 0.085 * (0.85 + 0.15 * k), col, { borde: 0.22 }) })
    }
    const quien = QUIEN[i0]
    revisar(env, {
      personajes: [{ nombre: 'Sticky', obj: S.sticky.obj, habla: quien === 'S', principal: true, sentado: !!S.st?.pose?.sentado, sobre: S.st?.sobre }, { nombre: 'Lupe', obj: S.lupe.obj, habla: quien === 'L', principal: true }, ...S.peatones.map((p, j) => ({ nombre: `peatón ${j + 1}`, obj: p.obj }))],
      textos: cajas, pantallas: [{ nombre: 'celular', obj: S.pant }], toma: S.inserto ? null : `${env.index}:${q.n}`,
    })
  },
}
