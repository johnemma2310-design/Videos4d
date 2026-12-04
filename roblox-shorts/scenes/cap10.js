// Capítulo 10: NUNCA LE DIGAS LA HORA!!! (motor de cine, ver cine/nucleo.js)
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, mez3, fundir } from '../cine/nucleo.js'
import { relojero } from '../cine/relojero.js'
import { calle, casa } from '../cine/calle.js'
import { cuarto, cocina, vitrina } from '../cine/interiores.js'
import { muneca, nieve } from '../cine/utileria.js'
import qm from '../custom/question-marks.js'
import cc from '../custom/comment-counter.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', RJ = '#ff7a2e', LUN = '#ff9ad0', STK = '#7fc8ff'
const X = 150, VX = -150, KZ = -90   // dónde están el cuarto (X, 0), la cocina (X, KZ) y la vitrina (VX, 0)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = giro * Math.PI / 180; cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.18 + 0.4 * Math.abs(Math.sin((env.raw - w.start) * 11)) : 0.02 }
const vecinos = (S, t, f = 'falsa') => { anda(S.v[0], 9.2, -4, 3.2, t, 0, f); anda(S.v[1], -9.4, 16, 2.8, t, 180, f, 2); anda(S.v[2], 8.9, -24, 3, t, 0, f, 1); anda(S.v[3], 9.8, 26, 2.6, t, 180, f, 3); anda(S.v[4], -9.2, -16, 3.1, t, 0, f, 4) }
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
/** Acostado o sentándose en la cama: k 0 = acostado boca arriba, 1 = sentado. */
const enCama = (c, x, y, z, k, f, e = 1) => { const a = -Math.PI / 2 * (1 - k), h = 2 * e; pon(c, x, z, 0, f); c.root.rotation.x = a; c.root.position.set(x, y - h * Math.cos(a), z - h * Math.sin(a)); c.pose({ armL: [k * 30, 5], armR: [k * 30, 5], legL: [k * 90], legR: [k * 90], head: [0, 0, 0] }) }
const reloj = (S, texto, tapa, pos = [0, 5, 14], o = {}) => S.W.pon({ pos, texto, tapa, ...o })
const FILAS = [[-2.7, 5, 20, -10], [2.5, 4, -24, 5], [0.2, 1, 4, 0], [-3.6, -2, 30, 12], [3.5, -3, -30, -8], [-1.4, -5, 10, 6], [1.7, -6.5, -12, -5], [-3.4, -9, 20, 0], [3.6, -10, -20, 4]]
const presos = (S) => S.p.forEach((c, i) => { const [x, z, g, l] = FILAS[i]; pon(c, VX + x, z, g, i % 3 ? 'asombro' : 'miedo'); c.pose({ armL: [i % 2 ? 34 : 10, 6], armR: [i % 3 ? 5 : 28, 8], legL: [i % 2 ? 14 : 0], legR: [i % 2 ? -14 : 0], head: [l, -g * 0.4, l] }) })
const sentado = (S, t, navidad = false) => S.R.pon({ pos: [0, 0, -4], cabeza: [0, 12.6, 0.5], mira: [0, 5, 20], t: 0, sienta: 1, pecho: 0.05, manoI: [-2.6, 5.6, 0.8], manoD: [2.6, 5.6, 0.8], navidad })

const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }   // piel natural (ni verde ni azul)

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, nunca le digas la hora.
    { luz: 'dia', alcance: 75, cam: { de: [-8, 40, 86], a: [-3, 15, 48], mira: [0, 16, -40], miraA: [0, 12, -12], fov: 46, lineal: 1 }, sfx: 'whoosh_drive',
      haz(S, u) { vecinos(S, u); S.R.pon({ pos: [1, 0, -14 + u * 2.2], cabeza: [1.6, 19.5, -9 + u * 2.2], mira: [-4, 2, 18], t: u, paso: u * 2.6 }) } },
    { on: 'nunca', luz: 'dia', cam: { de: [-1.2, 1.3, 21], a: [-1, 1.5, 19], mira: [0.2, 9.6, -2], fov: 58 }, sfx: { s: 'boom_grave', gain: -4 },
      haz(S, u) { vecinos(S, u + 1.2); pon(S.sticky, -2.7, 10, 165, 'miedo'); cabeza(S.sticky, -24, 8); S.R.pon({ pos: [1.2, 0, -7 + u * 1.6], cabeza: [0.9, 17.2, u * 1.6], mira: [-2, 4, 14], t: u + 3, paso: u * 2.6 }) } }] },
  { color: NAR, tomas: [   // Todas las mañanas se agacha, y te pregunta lo mismo.
    { luz: 'dia', cam: { de: [8.5, 5.6, 25], a: [8, 5.2, 23], mira: [-0.5, 9.5, 4], miraA: [-0.3, 6.6, 7], fov: 50 }, sfx: { s: 'puerta', gain: -6 },
      haz(S, u, p) { vecinos(S, u + 2); pon(S.sticky, 0, 11, 150, 'terror'); cabeza(S.sticky, mez(-20, 0, suave(p)), 0); S.R.pon({ pos: [0, 0, -3], cabeza: mez3([0, 17.5, 3], [0, 6, 6.2], suave(p * 1.15)), mira: [0, 4.4, 10], t: u, inclina: 14 * suave(p), manoI: [-4.5, 1.5, 5], manoD: [4.5, 1.5, 5] }) } },
    { on: 'pregunta', luz: 'dia', cam: { de: [0.2, 4.6, 21.5], a: [0.2, 4.6, 20.4], mira: [0, 4.75, 8], fov: 38, foco: 11 },
      haz(S, u) { vecinos(S, u + 4); pon(S.sticky, 0.8, 10, -4, 'terror'); cabeza(S.sticky, 0, 0, 4 * suave(u / 0.7)); S.R.pon({ pos: [-2, 0, -5], cabeza: mez3([-0.8, 14, 6.5], [-0.7, 7.3, 7.4], suave(u / 0.75)), mira: [0.8, 4.2, 15], t: u, inclina: 14, ladeo: mez(0, 14, suave(u / 0.9)) }) } }] },
  { color: RJ, tomas: [   // ¿Qué hora es?
    { luz: 'dia', cam: { de: [1.9, 6.2, 18.2], a: [1.8, 6.2, 17.2], mira: [-0.1, 5.9, 8], fov: 37, foco: 10.5 }, sfx: 'latido',
      haz(S, u, p, env) { vecinos(S, u + 6); pon(S.sticky, 1.5, 13.4, 196, 'terror'); S.R.pon({ pos: [-1, 0, -5], cabeza: [-0.2, 6.3, 7.6], mira: [1.7, 5.2, 16], t: u + 1, inclina: 14, ladeo: 14, boca: boca(env) }) } }] },
  { color: NAR, tomas: [   // Y tú solo puedes hacer una cosa: sonreír... y seguir caminando.
    { luz: 'dia', cam: { de: [4.6, 4.7, 20], a: [4.2, 4.7, 19], mira: [0.1, 5.2, 8.6], fov: 40 },
      haz(S, u) { vecinos(S, u + 7); pon(S.sticky, 1.45, 10, 14, 'terror'); cabeza(S.sticky, 0, 8); S.R.pon({ pos: [-3, 0, -5], cabeza: [-1.2, 7.2, 7.4], mira: [1.5, 4.7, 10.4], t: u + 2, inclina: 14, ladeo: 8 }) } },
    { on: 'sonreír', luz: 'dia', cam: { de: [1.4, 4.6, 17], a: [1.4, 4.6, 16], mira: [1.2, 4.35, 9], fov: 30, foco: 6.6 },
      haz(S, u) { vecinos(S, u + 8); pon(S.sticky, 1.45, 10, 0, 'falsa'); S.R.pon({ pos: [-3, 0, -5], cabeza: [0.2, 7.0, 6.2], mira: [1.5, 4.0, 13], t: u + 3, inclina: 14, ladeo: 12 }) } },
    { on: 'seguir', luz: 'dia', cam: { de: [1, 3.4, 22], a: [1, 3.6, 25], mira: [0.6, 5.6, 8], miraA: [0.6, 5.4, 12], fov: 46, lineal: 1 }, sfx: { s: 'pasos', gain: -6 },
      haz(S, u) { vecinos(S, u + 9); anda(S.sticky, 1.8, 11, 3, u, 0, 'falsa', 0, 0); S.R.pon({ pos: [-2.4, 0, -4], cabeza: [-1.2, 6.6, 7.5 + u * 2.6], mira: [1.8, 4.6, 12 + u * 3], t: u + 4, inclina: 16, ladeo: -8 }) } }] },
  { color: NAR, tomas: [   // Porque la hora que le digas... es la hora en que viene por ti.
    { luz: 'dia', cam: { de: [0.5, 1.2, 13], a: [0.3, 1.4, 11.4], mira: [0, 11, -2], fov: 60 },
      haz(S, u, p) { S.R.pon({ pos: [0, 0, -3], cabeza: [0.6, 16.6, 3.5], mira: [0, 1.5, 14], t: u, pecho: 0.08 + p * 0.22, ladeo: 8 * p }) } },
    { on: 'es', luz: 'noche', cam: { de: [0, 4.2, 33], a: [0, 4.4, 29], mira: [0, 8, -10], fov: 44, lineal: 1 }, sfx: [{ s: 'campana', gain: -4 }, { s: 'boom_grave', gain: -2 }],
      haz(S, u) { S.R.pon({ pos: [0, 0, -24 + u * 3], cabeza: [0.5, 17.6, -19 + u * 3], mira: [0, 4, 30], t: u, paso: u * 2.8, pecho: 0.9 }) } },
    { on: 'ti', luz: 'noche', cam: { de: [0.3, 5, 20], a: [0.3, 5, 17.5], mira: [0.2, 5.2, 4], fov: 40, frena: 1 }, sfx: 'corte_seco',
      haz(S, u) { S.R.pon({ pos: [0, 0, -6], cabeza: [0.2, 5.6, 8], mira: [0.3, 5, 20], t: u, inclina: 16, boca: suave(u / 0.5) * 0.95, pecho: 0.7 }); S.frente = [3, 9, 17, 9] } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie usa reloj. El de la torre no tiene manecillas. Y el microondas está tapado con cinta.
    { luz: 'dia', cam: { de: [0.4, 4.8, 26], a: [0, 4.8, 23.5], mira: [0, 3.9, 8], fov: 37 },
      haz(S, u) { [[-1.9, 9.6], [0, 7.4], [1.9, 9.6]].forEach(([x, z], i) => { pon(S.v[i], x, z, 0, i === 1 ? 'falsa' : 'miedo'); S.v[i].pose({ armL: [88 * suave((u - i * 0.12) / 0.35), -8], head: [4, Math.sin(u * 5 + i) * 8, 0] }) }) } },
    { on: 'El', luz: 'dia', alcance: 80, cam: { de: [-7, 14, -62], a: [-3, 34, -72], mira: [0, 42, -125], miraA: [0, 47, -125], fov: 38 }, sfx: { s: 'viento', gain: -8 }, haz() { } },
    { on: 4.95, luz: 'dia', alcance: 20, cam: { de: [X + 2.4, 6.2, KZ + 15], a: [X + 1.8, 5.9, KZ + 12.5], mira: [X - 0.5, 4.4, KZ - 3], fov: 40 }, sfx: { s: 'papel', gain: -4 },
      haz(S, u) { pon(S.sticky, X - 2.1, KZ - 0.6, 100, 'sospecha'); S.sticky.pose({ armL: [108 + Math.sin(u * 8) * 6, 0], armR: [10, 0], head: [0, -78 * suave(u / 0.4), 0] }) } }] },
  { color: NAR, tomas: [   // El único reloj del pueblo es el mío. Y lo llevo escondido en la manga.
    { luz: 'dia', cam: { de: [2.6, 4.9, 18.5], a: [2.2, 4.9, 17.6], mira: [0.4, 4.1, 9], fov: 37 },
      haz(S, u) { vecinos(S, u + 3); pon(S.sticky, 0.4, 9, 10, 'sospecha'); S.sticky.pose({ armL: [70 * suave(u / 0.4), -25], head: [6, 22 * Math.sin(u * 4.5), 0] }) } },
    { on: 'es', luz: 'dia', cam: { de: [-0.2, 5.9, 27], a: [0, 5.6, 25], mira: [0, 4.7, 14], fov: 32, foco: 11 }, sfx: [{ s: 'reloj_tictac', gain: -8 }, { s: 'papel', t: 1.9, gain: -3 }],
      haz(S, u) { vecinos(S, u + 5); reloj(S, '08:14', suave((u - 1.85) / 0.35)) } },
    { on: 'manga', luz: 'dia', cam: { de: [-1.6, 4.4, 19], a: [-1.2, 4.4, 18], mira: [0, 4.1, 9], fov: 36 }, haz(S, u) { vecinos(S, u + 6); pon(S.sticky, 0, 9, -6, 'falsa'); S.sticky.pose({ armL: [20, -6], armR: [58, -38], head: [0, 6, 0] }) } }] },
  { color: NAR, tomas: [   // Luna, mi amiga de la escuela, era nueva en el pueblo. Y a ella... nadie le explicó la regla.
    { luz: 'dia', cam: { de: [0, 4.1, 21.5], a: [0, 4.1, 26.5], mira: [0, 3.2, 8], miraA: [0, 3.2, 13], fov: 40, lineal: 1 }, sfx: { s: 'pasos', gain: -8 },
      haz(S, u) { vecinos(S, u + 7); anda(S.luna, -1.7, 9, 2.5, u, 0, 'feliz', 1); anda(S.sticky, 1.5, 8.2, 2.5, u, 0, 'calma'); cabeza(S.luna, 0, 16 * Math.sin(u * 2)) } },
    { on: 'era', luz: 'dia', cam: { de: [4, 4.2, 20], a: [3.5, 4.2, 19], mira: [-0.5, 3.4, 8], fov: 40 },
      haz(S, u) { pon(S.luna, 1.0, 10.6, 20, 'feliz'); S.luna.pose({ armL: [150, 12 + Math.sin(u * 11) * 14], head: [0, 4, 0] }); pon(S.v[1], -2.9, 5.4, 35, 'falsa'); pon(S.v[3], -5.6, 2.8, 55, 'miedo'); S.v[1].pose({ head: [0, 18 * Math.sin(u * 5), 0] }) } },
    { on: 3.85, luz: 'dia', cam: { de: [0.6, 2.4, 18], a: [0.4, 2.2, 16.6], mira: [0.1, 6.2, 6], fov: 52 }, sfx: { s: 'boom_grave', gain: -6 },
      haz(S, u) { pon(S.luna, 0.3, 11, 0, 'feliz'); cabeza(S.luna, 0, Math.sin(u * 2) * 10, 5); S.R.pon({ pos: [-1, 0, -12 + u * 3.2], cabeza: [-0.6, 16 - u * 1.2, -6 + u * 3.2], mira: [0.3, 3, 11], t: u, paso: u * 2.8 }) } }] },
  { color: NAR, tomas: [   // Así que cuando él se agachó...
    { luz: 'dia', cam: { de: [8.4, 5, 24.5], a: [8, 4.6, 23], mira: [0.4, 7.2, 8], miraA: [0.4, 5, 9.4], fov: 42 }, sfx: { s: 'puerta', gain: -6 },
      haz(S, u, p) { vecinos(S, u + 2); pon(S.luna, 0.6, 12.4, 120, 'feliz'); cabeza(S.luna, mez(18, 4, p), 12); S.R.pon({ pos: [-0.6, 0, -4], cabeza: mez3([0, 15, 3], [0, 5.2, 6.6], suave(p * 1.1)), mira: [0.4, 3.5, 12], t: u, inclina: 16 * suave(p), manoI: [-4.6, 1, 5], manoD: [4.2, 1, 4] }) } }] },
  { color: RJ, tomas: [   // ¿Qué hora es?
    { luz: 'dia', cam: { de: [0.3, 4.2, 19.4], a: [0.3, 4.2, 18.4], mira: [0.2, 4.5, 8], fov: 38, foco: 10.5 }, sfx: 'latido',
      haz(S, u, p, env) { vecinos(S, u + 4); pon(S.luna, 1.0, 11, -8, 'feliz'); cabeza(S.luna, 12, -22); S.R.pon({ pos: [-2, 0, -5], cabeza: [-0.6, 6.5, 7.4], mira: [1.0, 3.4, 13], t: u + 2, inclina: 16, ladeo: 12, boca: boca(env) }) } }] },
  { color: NAR, tomas: [   // Luna miró mi manga.
    { luz: 'dia', cam: { de: [-0.2, 4.4, 23.5], a: [-0.2, 4.3, 22], mira: [-0.2, 3.5, 9], fov: 38 },
      haz(S, u) { pon(S.luna, -1.7, 10.4, 20, 'asombro'); cabeza(S.luna, -10, 38 * suave(u / 0.3)); pon(S.sticky, 1.5, 9.4, -6, 'terror'); S.sticky.pose({ armR: [16, 4], head: [0, -16, 0] }) } },
    { on: 'manga', luz: 'dia', cam: { de: [0, 5.6, 26], a: [0, 5.4, 23.6], mira: [0, 4.6, 14], fov: 32, foco: 10 }, sfx: { s: 'ding', gain: -6 }, haz(S, u) { reloj(S, '08:15', 0.14 * (1 - suave(u / 0.3))) } }] },
  { color: LUN, tomas: [   // ¡Son las ocho y cuarto!
    { luz: 'dia', cam: { de: [0.5, 3.6, 18.4], a: [0.5, 3.6, 17.2], mira: [0.2, 4.2, 9], fov: 38, foco: 8 },
      haz(S, u, p, env) { pon(S.luna, 0.9, 10.6, 0); dice(S.luna, 'feliz', env); S.luna.pose({ armL: [130 * suave(u / 0.25), 8], head: [4, -8, 5] }); S.R.pon({ pos: [-2.5, 0, -6], cabeza: [-0.9, 6.8, 5.8], mira: [0.9, 3.8, 12], t: u + 4, inclina: 16, ladeo: 16 * suave((u - 0.5) / 0.8) }) } }] },
  { color: NAR, tomas: [   // Toda la calle se quedó callada. Y él... sonrió.
    { luz: 'dia', cam: { de: [0, 9, 32], a: [0, 8, 27.5], mira: [0, 3.4, 6], fov: 46 }, sfx: { s: 'corte_seco', gain: -3 },
      haz(S, u) { const t = 3 + Math.min(u, 0.3); vecinos(S, t, 'terror'); S.v[2].root.position.set(-3.6, 0, 5); S.v[4].root.position.set(4.2, 0, 1); S.v.forEach((c, i) => { c.root.rotation.y = Math.atan2(0.9 - c.root.position.x, 10 - c.root.position.z); cabeza(c, 0, 0) }); pon(S.luna, 0, 10.6, 0, 'feliz'); pon(S.sticky, 2.6, 10, -20, 'terror'); S.R.pon({ pos: [-2, 0, -6], cabeza: [-1.6, 7.6, 4.6], mira: [0.3, 3.4, 11], t: 1, inclina: 16, ladeo: 14 }) } },
    { on: 'Y', luz: 'dia', cam: { de: [0.2, 6.4, 15], a: [0.2, 6.3, 12.6], mira: [0, 6.4, 5], fov: 42 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'boom_grave', t: 0.75 }],
      haz(S, u) { S.R.pon({ pos: [0, 0, -7], cabeza: [0, 6.6, 5.4], mira: [0.1, 5.8, 14], t: u, inclina: 16, ladeo: 6 + u * 3, boca: suave((u - 0.6) / 1.1) * 0.75 }) } }] },
  { color: NAR, tomas: [   // Esa noche escondí a Luna en mi casa. Cerramos todo: la puerta, la ventana, las cortinas.
    { luz: 'interior', alcance: 20, cam: { de: [X - 3.5, 6.4, 18], a: [X - 2.6, 6, 15.5], mira: [X - 0.3, 3.6, -2], fov: 46 },
      haz(S, u) { S.H.lampara(1); pon(S.sticky, X + 1.6, -0.6, -22, 'miedo'); S.sticky.pose({ armR: [26, 0], armL: [8, 6], head: [4, 24 * Math.sin(u * 2.4), 0] }); pon(S.lunaP, X - 1.5, 0.6, 10, 'miedo'); cabeza(S.lunaP, 8, 20) } },
    { on: 'puerta', luz: 'interior', alcance: 20, cam: { de: [X - 1.2, 5.4, 11], a: [X - 0.4, 5.2, 9], mira: [X + 7.4, 3.9, 0], fov: 46 }, sfx: { s: 'portazo', t: 0.28, gain: -3 },
      haz(S, u) { S.H.lampara(1); S.H.puerta(1 - suave(u / 0.35)); pon(S.sticky, X + 6.3, 1.0, 80, 'miedo'); S.sticky.pose({ armL: [85, 0], armR: [85, 0], legL: [18], legR: [-14], torso: [10, 0, 0], head: [0, -62 * suave(u / 0.3), 0] }) } },
    { on: 'ventana', luz: 'interior', alcance: 20, cam: { de: [X + 1.6, 5.6, 11.5], a: [X + 2.2, 5.6, 8.6], mira: [X + 2.4, 5.2, -7], fov: 44 }, sfx: { s: 'whoosh_drive', t: 0.7, gain: -6 },
      haz(S, u) { S.H.lampara(1); S.H.cortina(suave((u - 0.6) / 0.6)); pon(S.sticky, X + 2.5, -4.6, 180, 'miedo'); const k = suave((u - 0.6) / 0.6); S.sticky.pose({ armL: [125, mez(50, -10, k)], armR: [125, mez(50, -10, k)] }) } }] },
  { color: NAR, tomas: [   // A las ocho y catorce, se apagaron las luces.
    { luz: 'interior', alcance: 20, cam: { de: [X + 2.2, 5, 11], a: [X + 2.2, 4.8, 9], mira: [X + 2.2, 4.1, -1], fov: 32, foco: 10 }, sfx: { s: 'reloj_tictac', gain: -5 }, haz(S, u) { S.H.lampara(1); S.H.cortina(1); reloj(S, '08:14', 0, [X + 2.2, 4.5, -1]) } },
    { on: 'se', luz: (u) => u < 0.75 ? 'noche' : 'oscuro', alcance: 60, cam: { de: [0, 15, 66], a: [0, 14, 60], mira: [0, 6, -20], fov: 50, lineal: 1 }, sfx: [0.2, 0.48, 0.75].map((t) => ({ s: 'clic', t, gain: 0 })).concat({ s: 'boom_grave', t: 0.75, gain: -4 }),
      haz(S, u) { S.f = u < 0.2 ? 1 : u < 0.48 ? 0.5 : u < 0.75 ? 0.2 : 0 } },
    { on: 2.35, luz: 'interior_azul', alcance: 20, cam: { de: [X + 0.2, 4.8, 12.2], a: [X + 0.1, 4.6, 10.6], mira: [X, 3.7, -1], fov: 40 },
      haz(S, u) { S.H.cortina(0.6); pon(S.sticky, X + 1.4, -0.6, -8, 'terror'); pon(S.lunaP, X - 1.6, 0.4, 10, 'miedo'); S.frente = [X + 2, 7, 7, 16] } }] },
  { color: NAR, tomas: [   // A las ocho y quince... tocó la ventana. Con un solo dedo.
    { luz: 'interior_azul', alcance: 20, cam: { de: [X - 2, 6.2, 13.5], a: [X - 1.6, 5.8, 11], mira: [X - 0.8, 4.2, -5], fov: 48 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { S.H.cortina(0.72); S.H.cobija(true); enCama(S.lunaP, X - 6, 2.2, -3.7, 0, 'dormido', 0.8); pon(S.sticky, X - 0.8, -1.2, 30, 'terror'); cabeza(S.sticky, 0, 10 + 45 * suave((u - 0.6) / 0.5)); S.frente = [X - 3, 7, 6, 16]; S.R.pon({ pos: [X + 2.5, 0, -23 + u * 2], cabeza: [X + 2.5, 8.5, -15 + u * 2], mira: [X + 2, 5, 0], t: u }) } },
    { on: 'tocó', luz: 'interior_azul', alcance: 20, cam: { de: [X + 2.5, 5.2, 6.5], a: [X + 2.5, 5.4, 4.4], mira: [X + 2.5, 5.7, -7], fov: 42 }, sfx: [{ s: 'golpe', t: 0.12, gain: -6 }, { s: 'golpe', t: 0.5, gain: -4 }, { s: 'golpe', t: 0.88, gain: -2 }],
      haz(S, u) { S.H.cortina(0.52); const k = Math.max(0, Math.sin((u - 0.02) * 16.5)) * (u < 1.1 ? 1 : 0); S.R.pon({ pos: [X + 1, 0, -19], cabeza: [X + 2.2, 7.2, -12.6], mira: [X + 2.5, 5.4, 4], t: u, manoD: [X + 3.3, 4.0, -9.1 + k * 0.12], apunta: [X + 2.95, 6.4, -8.2 + k * 0.9] }); S.frente = [X + 4.5, 6, -5, 10] } },
    { on: 'Con', luz: 'interior_azul', alcance: 20, cam: { de: [X + 2.5, 5.6, 1], a: [X + 2.5, 5.7, -1.4], mira: [X + 2.5, 5.9, -9], fov: 44 }, sfx: { s: 'riser', gain: -10 },
      haz(S, u) { S.H.cortina(0.45); S.R.pon({ pos: [X + 1, 0, -18], cabeza: [X + 2.4, 6.4, -10.8], mira: [X + 2.5, 5.7, 2], t: u + 1, manoD: [X + 3.4, 3.9, -9.0], apunta: [X + 3.0, 6.3, -8.1], ladeo: u * 8 }); S.frente = [X + 4.5, 6, -5.2, 10] } }] },
  { color: NAR, tomas: [   // Luna se levantó dormida. Y caminó hacia él.
    { luz: 'interior_azul', alcance: 20, cam: { de: [X + 0.6, 5, 4.6], a: [X - 0.4, 4.8, 3.4], mira: [X - 5.6, 3.6, -4], fov: 42 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { S.H.cortina(0.4); S.H.cobija(true); enCama(S.lunaP, X - 6, 2.3, -3.7, suave((u - 0.15) / 1.1), 'dormido', 0.8); S.frente = [X - 2, 7, 1, 15] } },
    { on: 'Y', luz: 'noche', cam: { de: [0.6, 3, 31], a: [0.5, 3, 28], mira: [0, 7.4, 0], fov: 48, lineal: 1 }, sfx: { s: 'pasos', gain: -6 },
      haz(S, u) { S.f = 0; anda(S.lunaP, 0.3, 21, 2, u, 180, 'dormido'); S.lunaP.pose({ armL: [85, 0], armR: [85, 0] }); S.R.pon({ pos: [0, 0, -4], cabeza: [-0.4, 13.8, 2], mira: [0.3, 3, 18], t: u, pecho: 0.5 }); S.frente = [2, 14, 10, 9] } }] },
  { color: NAR, tomas: [   // Entonces se abrió su pecho. Y adentro estaban todos los que algún día le contestaron.
    { luz: 'noche', cam: { de: [4.6, 3.6, 16], a: [3.4, 4, 13.6], mira: [-0.2, 6.8, 0], fov: 50 }, sfx: [{ s: 'puerta', gain: 0 }, { s: 'campana', t: 0.9, gain: -5 }],
      haz(S, u) { S.f = 0; pon(S.lunaP, 0.5, 7, 180, 'dormido'); S.lunaP.pose({ armL: [85, 0], armR: [85, 0] }); S.R.pon({ pos: [0, 0, -1], cabeza: [-0.6, 13.6, 4], mira: [0.4, 3, 8], t: u, pecho: 0.3 + 0.7 * suave(u / 1.2), puerta: suave(u / 1.4) }) } },
    { on: 'adentro', luz: 'ambar', cam: { de: [VX, 7.5, 24], a: [VX, 5.6, 17.5], mira: [VX, 6.4, -8], fov: 50 }, sfx: { s: 'revelacion', gain: -5 }, haz(S, u) { presos(S); S.D.pendulo(Math.sin(u * 2.4) * 9) } },
    { on: 'algún', luz: 'ambar', cam: { de: [VX - 3.6, 4.8, 12], a: [VX + 1.5, 4.8, 12], mira: [VX - 1.6, 4.3, 2], miraA: [VX + 1.2, 4.3, 2], fov: 42, lineal: 1 }, haz(S, u) { presos(S); S.D.pendulo(Math.sin(u * 2.4 + 3) * 9) } }] },
  { color: NAR, tomas: [   // Quietos. Como un reloj parado.
    { luz: 'ambar', cam: { de: [VX + 0.4, 4.7, 8.2], a: [VX + 0.4, 4.7, 7.4], mira: [VX + 0.2, 4.5, 1], fov: 40, foco: 6.4 }, sfx: { s: 'reloj_tictac', gain: -6 }, haz(S) { presos(S); S.D.pendulo(-5) } },
    { on: 'Como', luz: 'ambar', cam: { de: [VX, 6.6, 13], a: [VX, 6.8, 10], mira: [VX, 7.6, -12], fov: 46 }, sfx: { s: 'corte_seco', t: 0.8 }, haz(S, u) { presos(S); S.D.pendulo(9 * Math.cos(Math.min(u, 0.8) * 2) * (1 - suave(u / 0.8))) } }] },
  { color: NAR, tomas: [   // Corrí, y le grité:
    { luz: 'noche', cam: { de: [0.6, 3.4, 18], a: [0.6, 3.4, 25], mira: [0, 4, 6], miraA: [0, 4, 13], fov: 42, lineal: 1 }, sfx: { s: 'pasos', gain: -2 },
      haz(S, u) { pon(S.sticky, 0, 6 + u * 6, 0, 'grito'); S.sticky.walk(u * 15, 46, 1); S.frente = [2, 7, 15 + u * 6, 12] } }] },
  { color: STK, tomas: [   // ¡Te equivocaste de hora!
    { luz: 'noche', cam: { de: [1.4, 2.6, 22], a: [1.2, 2.7, 20.6], mira: [-0.1, 5.8, 9], fov: 46 }, sfx: { s: 'whoosh_drive', gain: -6 },
      haz(S, u, p, env) { pon(S.sticky, 0.9, 12, 8); dice(S.sticky, 'grito', env); S.sticky.pose({ armR: [20, 24], armL: [20, 24], legL: [14], legR: [-14], head: [6, 0, 0] }); S.R.pon({ pos: [-3, 0, -8], cabeza: [-1.5, 10.6, 3], mira: [0.5, 4, 14], t: u, pecho: 0.6, ladeo: mez(-12, 10, suave(u / 0.9)) }); S.frente = [3, 7, 17, 10] } }] },
  { color: NAR, tomas: [   // Y él me lo preguntó en la cara.
    { luz: 'noche', cam: { de: [9, 5.6, 24.6], a: [8.6, 5.2, 23], mira: [0.4, 8, 8], miraA: [0.4, 5.2, 9.6], fov: 42 }, sfx: { s: 'transicion', gain: -6 },
      haz(S, u, p) { pon(S.sticky, 0.6, 12.8, 120, 'terror'); cabeza(S.sticky, mez(16, 0, p), -10); S.sticky.pose({ torso: [-8 * suave(p), 0, 0] }); S.R.pon({ pos: [-1, 0, -6], cabeza: mez3([0, 15, 2], [0, 5.2, 7], suave(p * 1.4)), mira: [0.2, 4.6, 12], t: u, inclina: 16 * suave(p), pecho: 0.7, manoI: [-4.2, 1, 5], manoD: [4.4, 1, 5] }); S.frente = [4, 7, 13, 9] } }] },
  { color: RJ, tomas: [   // ¿Qué hora es?
    { luz: 'noche', cam: { de: [0.2, 5.4, 15], a: [0.2, 5.3, 12.8], mira: [0.1, 5.6, 5], fov: 42, frena: 1 }, sfx: [{ s: 'boom_grave', gain: -2 }, { s: 'latido', t: 0.8 }],
      haz(S, u, p, env) { S.R.pon({ pos: [-1, 0, -6], cabeza: [0, 5.8, 7], mira: [0.2, 5.2, 15], t: u, inclina: 16, ladeo: 8, boca: boca(env) * 1.5, pecho: 0.6 }); S.frente = [2.5, 8, 13, 8] } }] },
  { color: NAR, tomas: [   // Y yo le dije...
    { luz: 'noche', cam: { de: [0.3, 4.6, 15.4], a: [0.2, 4.6, 14.6], mira: [0, 4.35, 8], fov: 34, foco: 6 }, sfx: { s: 'latido', gain: -2 }, haz(S, u) { pon(S.sticky, 0, 9, 0, u < 0.75 ? 'miedo' : 'decidido'); cabeza(S.sticky, 2, 0); S.frente = [3, 6, 14, 10] } }] },
  { color: STK, tomas: [   // Las veinticinco.
    { luz: 'noche', cam: { de: [0.5, 2.8, 18.6], a: [0.4, 2.9, 17.4], mira: [0, 5, 9], fov: 44 },
      haz(S, u, p, env) { pon(S.sticky, 0.8, 11.4, 4); dice(S.sticky, 'decidido', env); S.sticky.pose({ armL: [62, -34], armR: [58, -38], head: [6, -6, 0] }); S.R.pon({ pos: [-2, 0, -7], cabeza: [-0.8, 8.2, 4.6], mira: [0.8, 4, 13], t: u, inclina: 14, pecho: 0.6, ladeo: 10 }); S.frente = [3, 6, 17, 10] } }] },
  { color: NAR, tomas: [   // Se quedó quieto. Buscó las veinticinco en su cara. Dio una vuelta. Dos vueltas. Y no estaban.
    { luz: 'noche', cam: { de: [2.6, 4.8, 21.6], a: [2.4, 4.8, 21], mira: [0.2, 5.2, 8], fov: 42 }, sfx: { s: 'corte_seco', gain: -3 },
      haz(S, u) { pon(S.sticky, 1.3, 11, 30, 'asombro'); cabeza(S.sticky, 6, -34); S.R.pon({ pos: [-2, 0, -6], cabeza: [-0.9, 6.6, 6.4], mira: [1.4, 4.4, 13], t: 2, inclina: 16, ladeo: 10, pecho: 0.5 }); S.frente = [4, 7, 15, 9] } },
    { on: 'Buscó', luz: 'noche', cam: { de: [0, 6.6, 16.4], a: [0, 6.6, 14.4], mira: [0, 6.5, 6], fov: 40 }, sfx: [{ s: 'reloj_tictac', gain: -4 }],
      haz(S, u) { S.R.pon({ pos: [0, 0, -6], cabeza: [0, 6.5, 6.4], mira: [0, 6, 16], t: u, inclina: 16, vuelta: Math.sin(u * 2.6) * 0.5, ladeo: Math.sin(u * 2) * 8 }); S.frente = [2.5, 9, 13, 8] } },
    { on: 'Dio', luz: 'noche', cam: { de: [0, 6.5, 13.8], a: [0, 6.5, 13], mira: [0, 6.5, 6], fov: 42, rol: -6 }, sfx: { s: 'puerta', gain: -2 },
      haz(S, u) { S.R.pon({ pos: [0, 0, -6], cabeza: [0, 6.5, 6.4], mira: [0, 6.3, 16], t: u, inclina: 16, vuelta: suave(u / 1.45) * Math.PI * 2 }); S.frente = [2.5, 9, 13, 8] } },
    { on: 'Dos', luz: 'noche', cam: { de: [0.2, 4.6, 23.4], a: [0.2, 4.6, 22.2], mira: [0.2, 5, 8], fov: 42 }, sfx: { s: 'rebobinar_vhs', gain: -10 },
      haz(S, u) { pon(S.sticky, 1.2, 12, 0, 'asombro'); cabeza(S.sticky, 0, -20); S.R.pon({ pos: [-2, 0, -6], cabeza: [-0.7, 7.5, 6], mira: [0.6, 6, 16], t: u, inclina: 14, vuelta: suave(u / 1.5) * Math.PI * 4 }); S.frente = [3, 7, 17, 10] } },
    { on: 'no', luz: 'noche', cam: { de: [0.3, 7, 15], a: [0.3, 7, 14.4], mira: [0, 6.6, 6], fov: 42 }, sfx: { s: 'silencio_incomodo', gain: -10 },
      haz(S, u) { S.R.pon({ pos: [0, 0, -6], cabeza: [0, 6.6, 6.2], mira: [0, 5, 16], t: u, inclina: 16, ladeo: 26 * suave(u / 0.6) }); S.frente = [2.5, 9, 13, 8] } }] },
  { color: NAR, tomas: [   // Así que soltó a Luna... y se sentó a esperar.
    { luz: 'noche', cam: { de: [0.4, 4.4, 22.6], a: [0.4, 4.2, 21.2], mira: [0.3, 3.4, 10], fov: 38 },
      haz(S, u) { pon(S.lunaP, -0.75, 11.4, 70, u < 0.5 ? 'dormido' : 'llanto'); S.lunaP.pose({ armL: [75, 0], armR: [75, 0], head: [0, -46, 0] }); pon(S.sticky, 0.95, 11, -75, 'triste'); S.sticky.pose({ armL: [46, -8], armR: [46, -8], head: [-4, 40, 0] }); S.frente = [2, 7, 18, 10] } },
    { on: 'se', luz: 'noche', cam: { de: [-1.5, 4, 35], a: [-1, 5, 32], mira: [0, 7.4, 0], fov: 44 }, sfx: { s: 'boom_grave', t: 0.85 },
      haz(S, u) { const k = suave(u / 1); S.f = suave((u - 0.6) / 0.5); pon(S.sticky, 2.4, 16, 190, 'asombro'); pon(S.lunaP, 0.9, 16.4, 185, 'asombro'); S.R.pon({ pos: [0, 0, -4], cabeza: [0, mez(17.5, 12.6, k), 0.5], mira: [0, 5, 20], t: u, sienta: k, pecho: 0.5 * (1 - k) + 0.05, manoI: mez3([-3.1, 2.5, -2], [-2.6, 5.6, 0.8], k), manoD: mez3([3.1, 2.5, -2], [2.6, 5.6, 0.8], k) }) } }] },
  { color: NAR, tomas: [   // Lleva tres años ahí sentado, esperando una hora que no existe. En Navidad, hasta le ponemos luces.
    { luz: 'dia', cam: { de: [-4, 9, 38], a: [-2, 7, 33], mira: [0, 6.4, 0], fov: 42 }, haz(S, u) { vecinos(S, u, 'calma'); S.v[2].root.position.z += 14; sentado(S, u) } },
    { on: 'esperando', luz: 'tarde', cam: { de: [3.4, 4.6, 27], a: [2.6, 4.6, 25], mira: [0, 7, 2], fov: 48 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { sentado(S, u); pon(S.luna, -1.6, 11.6, 150, 'calma'); S.luna.pose({ armR: [150, 10 + Math.sin(u * 10) * 14] }) ; pon(S.sticky, 2.2, 11, 10, 'calma'); cabeza(S.sticky, 0, -16) } },
    { on: 'En', luz: 'noche', cam: { de: [1.5, 11, 33], a: [0.6, 10.4, 30], mira: [0, 7.2, 0], fov: 44 }, sfx: [{ s: 'campana', gain: -10 }],
      haz(S, u) { S.N.cae(u); sentado(S, u, true); [[-4.6, 8], [-2.6, 9.6], [4.4, 8.4]].forEach(([x, z], i) => { pon(S.v[i], x, z, -x * 5, 'feliz'); S.v[i].pose({ armL: [150 + Math.sin(u * 8 + i) * 12, 8], armR: [150 - Math.sin(u * 8 + i) * 12, 8] }) }); pon(S.luna, 1, 11, 0, 'feliz'); pon(S.sticky, 2.8, 10.4, -8, 'feliz'); S.luna.pose({ armL: [140, 10], armR: [140, 10] }); S.frente = [0, 9, 18, 9] } }] },
  { color: NAR, tomas: [   // Pero anoche, mi reloj se trabó. Y marcó...
    { luz: 'noche', cam: { de: [1.4, 4.8, 20.5], a: [1.1, 4.7, 18.8], mira: [0.3, 4.9, 8], fov: 40 }, sfx: { s: 'glitch', t: 1.3, gain: -8 },
      haz(S, u) { sentado(S, 0); pon(S.sticky, 0.9, 12, 8, u < 1.4 ? 'normal' : 'miedo'); const k = suave((u - 0.7) / 0.4); S.sticky.pose({ armL: [72 * k, -26 * k], head: [-12 * k, 10 * k, 0] }); S.frente = [3, 7, 17, 10] } },
    { on: 'Y', luz: 'noche', cam: { de: [0, 5.6, 26], a: [0, 5.3, 22], mira: [0, 4.7, 14], fov: 32, foco: 9 }, sfx: [{ s: 'glitch', gain: -6 }, { s: 'boom_grave', t: 0.55 }],
      haz(S, u) { sentado(S, 0); reloj(S, u < 0.12 ? '08:14' : u < 0.2 ? '88:88' : u < 0.3 ? '24:59' : u < 0.42 ? '8?:1:' : u < 0.55 ? '24:59' : '25:00', 0, [0, 5, 14], { color: u < 0.55 ? '#39ff6a' : '#ff3b30' }); S.frente = [1, 8, 18, 6] } }] },
  { color: RJ, tomas: [   // Ya es hora.
    { luz: 'noche', cam: { de: [0.2, 4.7, 21], a: [0.2, 4.7, 19.8], mira: [0.2, 4.9, 9], fov: 38, foco: 10 }, sfx: [{ s: 'latido', gain: -2 }, { s: 'riser', gain: -12 }],
      haz(S, u, p, env) { pon(S.sticky, 1.2, 11.4, -4, 'terror'); cabeza(S.sticky, 0, 0, 3); const k = suave(u / 0.7); S.R.pon({ pos: [-2.4, 0, -5], cabeza: mez3([-2.2, 9.5, 3], [-0.6, 7.1, 8.2], k), mira: mez3([0, 5, 14], [1.4, 5.2, 14.6], k), t: u, inclina: 16, ladeo: 18 * k, boca: boca(env), pecho: 0.8 }); S.frente = [3, 7, 16, 9] } }] },
  { color: NAR, tomas: [   // Y tú... ¿a qué hora estás viendo esto? No. No la escribas.
    { luz: 'noche', cam: { de: [0, 4.7, 17], a: [0, 4.7, 15.6], mira: [0, 4.3, 8], fov: 36 },
      haz(S, u) { pon(S.sticky, 0, 9, 0, 'sospecha'); S.sticky.pose({ armR: [80 * suave((u - 0.1) / 0.3), 0], head: [0, 0, 5] }); S.frente = [3, 7, 14, 9] } },
    { on: 'No', luz: 'noche', cam: { de: [0, 4.6, 15], a: [0, 4.6, 14.2], mira: [0, 4.35, 8], fov: 34 }, sfx: { s: 'corte_seco', gain: -2 },
      haz(S, u) { pon(S.sticky, 0, 9, 0, 'terror'); cabeza(S.sticky, 0, Math.sin(Math.min(u, 0.9) * 10) * 14); S.frente = [3, 7, 13, 9] } },
    { on: 3.8, luz: 'noche', cam: { de: [0.2, 4.6, 19], a: [0.2, 4.6, 17.6], mira: [0.1, 5.3, 8], fov: 40 }, sfx: [{ s: 'boom_grave', gain: -2 }, { s: 'risa_eco', t: 0.5, gain: -10 }],
      haz(S, u) { pon(S.sticky, 0.5, 11, 0, 'falsa'); S.R.pon({ pos: [0, 0, -5], cabeza: [-0.4, 8.2, 5.4 + u], mira: [0.2, 4.8, 18], t: u, inclina: 14, ladeo: -10, boca: suave(u / 1) * 0.6, pecho: 0.5 }); S.frente = [3, 8, 17, 9] } }] },
  { color: NAR, tomas: [   // Cierre fijo
    { luz: 'dia', cierre: 1, cam: { de: [0.2, 4.6, 24], a: [0.1, 4.5, 21.6], mira: [0, 3.7, 9], fov: 38, frena: 1 }, sfx: { s: 'pop_drive', gain: -4 },
      haz(S, u) { vecinos(S, u + 2, 'calma'); pon(S.v[0], 0, 9.4, 0, u < 2.4 ? 'asombro' : 'feliz'); const k = suave((u - 2.4) / 0.4); S.v[0].pose({ armL: [mez(10, 150, k), 8], armR: [mez(14, 150, k), 8], head: [4, Math.sin(u * 2) * 8, 6] }) } }] },
]

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { L: luces(scene), C: calle(), R: relojero() }; scene.add(S.C.root, S.R.root)
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.v = [11, 24, 37, 52, 68].map((s) => { while (!humano(s)) s++; return someone(s) }); S.p = Array.from({ length: 80 }, (_, i) => i + 83).filter((q) => !someone(q).look.worn.length && humano(q)).slice(0, 9).map((q) => someone(q))   // sin gorros ni disfraces
    const L = { skin: '#f5d0a9', skinKeep: true, body: 'girl', scale: 0.8, lashes: true }
    S.luna = Classic({ ...L, name: 'luna', hair: { style: 'none' }, top: { kind: 'sweater', color: '#7fb7ff' }, pants: { kind: 'skirt', color: '#2b2f3c' }, wear: [['beanie', '#ffd21f']] }); S.lunaP = Classic({ ...L, name: 'lunaP', hair: { style: 'long', color: '#3a2418' }, top: { kind: 'stripes', color: '#ffd1e6', ink: '#ffffff' }, pants: { kind: 'plain', color: '#ffd1e6' } }); S.luna.piel = S.lunaP.piel = '#f5d0a9'
    S.H = cuarto(); S.H.root.position.set(X, 0, 0); S.K = cocina(); S.K.root.position.set(X, 0, KZ); S.D = vitrina(); S.D.root.position.set(VX, 0, 0); S.W = muneca(); S.N = nieve(900, [0, 0, 8])
    const atras = new T.Group(); [[-13, 0], [2, 5], [17, 9]].forEach(([x, k]) => { const h = casa(k); h.position.set(X + x, 0, -46); atras.add(h) }); fundir(atras); scene.add(S.H.root, S.K.root, S.D.root, S.W.root, S.N.root, atras)
    S.todos = [S.sticky, S.luna, S.lunaP, ...S.v, ...S.p]; for (const c of S.todos) scene.add(c.root)
    return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    S.R.root.visible = S.W.root.visible = S.N.root.visible = false; S.frente = null; S.f = 1; S.H.lampara(0); S.H.cortina(0.1); S.H.puerta(0); S.H.cobija(false); S.q = q; S.cam = camera; for (const x of S.todos) x.root.rotation.set(0, 0, 0); S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    S.luz = ponerLuz(S.L, scene, camera, typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia', [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche({ ...S.luz, farol: S.luz.farol * S.f, ventana: S.luz.ventana * S.f })
    S.L.cara.intensity = S.frente?.[3] ?? 0; if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { state: S, ctx, W, H } = env
    if (S.q?.toma.cierre) { const v = new T.Vector3(0, 5.6, 9.4).project(S.cam); qm.draw(ctx, { W, H, te: S.q.u, at: [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H], up: 190 }); cc.draw(ctx, { W, H, te: S.q.u - 0.4 < 0 ? 0 : S.q.u - 0.4, to: 1500, label: 'comentarios' }) }
    subtitulo(env, lineas[env.index].color)
  },
}
