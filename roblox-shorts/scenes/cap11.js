// Capítulo 11: NUNCA LE DIGAS SALUD!!! (motor de cine, ver cine/nucleo.js)
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, mez3, fundir, M, caja } from '../cine/nucleo.js'
import { resfriado } from '../cine/resfriado.js'
import { gris } from '../cine/gris.js'
import { calle, casa } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { colina, centro, boda } from '../cine/lugares.js'
import { rafaga, neblina, pan, moneda, copa, sombrero, techo, bufanda, puesta, ovillo } from '../cine/utileria.js'
import qm from '../custom/question-marks.js'
import cc from '../custom/comment-counter.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', RJ = '#ff5a3c', AB = '#ffb3d9', STK = '#7fc8ff', INV = '#ffe27a', ROJA = '#b8323a', NOCHE = '#31406a'
const X = 150, CX = -420, KZ = 110   // dónde están el cuarto (X, 0), la colina (CX, 0) y la fachada del Centro (X, KZ)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.18 + 0.4 * Math.abs(Math.sin((env.raw - w.start) * 9)) : 0.02 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const tapaBoca = (c, k = 1, extra = {}) => c.pose({ armL: [143 * k, 33 * k], armR: [143 * k, 33 * k], ...extra })   // las dos manos en la boca
const vecinos = (S, t, f = 'calma') => { anda(S.v[0], 9.2, -4, 3.2, t, 0, f); anda(S.v[1], -9.4, 16, 2.8, t, 180, f, 2); anda(S.v[2], 8.9, -24, 3, t, 0, f, 1); anda(S.v[3], 9.8, 26, 2.6, t, 180, f, 3); anda(S.v[4], -9.2, -16, 3.1, t, 0, f, 4) }
/** El Resfriado toma aire (hasta t0) y estornuda hacia "mira". */
const achis = (S, u, t0, o) => {
  const k = suave(u / t0), q = cl((u - t0) / 0.12), v = suave((u - t0 - 0.35) / 0.8), D = new T.Vector3(...o.mira).sub(new T.Vector3(...o.cabeza)).normalize(), m = -1.9 * k * (1 - q) + 1.5 * q * (1 - v), H = [o.cabeza[0] + D.x * m, o.cabeza[1] + D.y * m + 1.3 * k * (1 - q), o.cabeza[2] + D.z * m]
  S.R.pon({ ...o, cabeza: H, mira: [o.mira[0], o.mira[1] + 7 * k * (1 - q), o.mira[2]], t: u, ojos: u < t0 ? 0.8 - 0.75 * k : mez(0, 0.8, v), boca: u < t0 ? 0.55 * k : mez(1, 0.05, v), nariz: u < t0 ? 0.35 + 0.65 * k : mez(1, 0.6, v) })
  S.B.sopla(u - t0, [H[0] + D.x * 2.6, H[1] + D.y * 2.6 - 0.5, H[2] + D.z * 2.6], [D.x, D.y, D.z], o.fuerza ?? 26)
}
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true }
const copas = (S, c, i, a) => { const o = S.copas[i]; lleva(c, 'R', o, -1.5, 0.1); o.rotation.x = a * Math.PI / 180 }
const enBoca = (S, k, n = 0) => { S.pan.visible = k > 0; S.pan.position.set(0, 0.3, 0.72 + (1 - k) * 0.8); S.pan.scale.setScalar(0.62 + n * 0.22) }
const G = [[-3.4, 6, 14, 'calma', 10, 60, 10], [3.2, 5.4, -16, 'asombro', 40, 0, -8], [-1.6, 2.4, 6, 'feliz', 0, 30, 4], [1.5, 1.6, -8, 'miedo', 80, 0, 0], [0.1, 7.4, 0, 'asombro', 24, 0, 6]]
const grises = (S) => S.p.forEach((c, i) => { const [x, z, g, f, a, b, n] = G[i]; pon(c, x, z, g, f); c.pose({ armL: [a, 6], armR: [b, 6], head: [0, n, 4] }); S.pg[i](1) })
const ventanaRoja = (S, n, u, o = {}) => S.R.pon({ pos: [X + 1.5, 0, -22], cabeza: [X + 2.6, 8, -15.5], mira: [X + 1.5, 4.6, 4], t: u, nariz: n, ...o })
const duerme = (S, u, ojos = 0) => S.R.pon({ pos: [CX + 1, -13.2, -32], cabeza: [CX + 1, 5.2 + Math.sin(u * 1.2) * 0.2, -15], mira: [CX + 0.6, 4.2, 10], t: 0, ojos, feliz: 0.8, boca: 0, azul: true, ladeo: 16 })

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si él estornuda... nunca le digas salud.
    { luz: 'bruma', alcance: 75, cam: { de: [-7, 26, 60], a: [-2.5, 12, 38], mira: [0, 13, -30], miraA: [0, 12, -10], fov: 46, lineal: 1 }, sfx: 'whoosh_drive',
      haz(S, u) { vecinos(S, u, 'miedo'); S.N.flota(u); S.R.pon({ pos: [1, 0, -13 + u * 2], cabeza: [1.2, 18.5, -7.5 + u * 2], mira: [-2, 6, 24], t: u, paso: u * 2.6, nariz: 0.9, ojos: 0.6 }) } },
    { on: 'estornuda', luz: 'bruma', cam: { de: [0.6, 3.4, 21], a: [0.5, 3.5, 19.6], mira: [0, 7.2, 4], fov: 48 }, sfx: { s: 'boom_grave', gain: -5 },
      haz(S, u) { S.N.flota(u + 4); pon(S.sticky, 0.6, 11.6, 0, 'terror'); tapaBoca(S.sticky, suave(u / 0.35)); S.R.pon({ pos: [-1, 0, -6], cabeza: [-0.4, 9.8, 4], mira: [0.6, 8 + u * 3, 14], t: u, nariz: 0.6 + u * 0.5, ojos: 0.8 - u * 0.5, boca: 0.2 + u * 0.4, inclina: 12 }) } },
    { on: 'nunca', luz: 'bruma', cam: { de: [0.2, 4.7, 16.6], a: [0.1, 4.7, 15], mira: [0, 4.5, 8], fov: 34, foco: 6.6 }, sfx: { s: 'latido', gain: -2 },
      haz(S, u) { S.N.flota(u + 6); pon(S.sticky, 0, 9, 0, 'terror'); tapaBoca(S.sticky, 1, { head: [0, Math.sin(u * 7) * 9, 0] }); S.R.pon({ pos: [-3, 0, -12], cabeza: [-1.3, 9.2, -3], mira: [0, 5, 14], t: u, nariz: 1, ojos: 0.4, boca: 0.3 }) } }] },
  { color: NAR, tomas: [   // Sabes que viene porque su nariz se enciende en la niebla.
    { luz: 'bruma', alcance: 75, cam: { de: [2.6, 4.6, 21], a: [1.8, 4.6, 20], mira: [0.2, 4.8, 4], fov: 42 }, sfx: { s: 'viento', gain: -8 },
      haz(S, u) { S.N.flota(u, '#dfe6ee', 0.5, [0, 0, -18]); pon(S.sticky, 1.3, 11, 20, 'sospecha'); cabeza(S.sticky, 0, -60 * suave((u - 0.4) / 0.4)); pon(S.v[0], -1.9, 9, 40, 'miedo'); cabeza(S.v[0], 0, 60) } },
    { on: 'nariz', luz: 'bruma', alcance: 75, cam: { de: [0, 4.2, 34], a: [0, 4.6, 29], mira: [0, 11, -30], miraA: [0, 10, -30], fov: 44, lineal: 1 }, sfx: [{ s: 'clic', t: 0.36, gain: 0 }, { s: 'riser', gain: -10 }],
      haz(S, u) { S.N.flota(u, '#dfe6ee', 0.45); S.R.pon({ pos: [0, 0, -40 + u * 4], cabeza: [0, 16.5, -33 + u * 4], mira: [0, 5, 30], t: u, paso: u * 2.6, nariz: u < 0.38 ? 0 : 1, ojos: 0.5 }) } }] },
  { color: NAR, tomas: [   // Estornuda.
    { luz: 'bruma', alcance: 55, cam: { de: [0.5, 3.6, 27], a: [0.5, 3.8, 25.8], mira: [0, 8, 2], fov: 50 }, sfx: [{ s: 'estornudo_gigante', t: 0.8, gain: 0 }, { s: 'whoosh_drive', t: 0.95, gain: -4 }],
      haz(S, u) { achis(S, u, 0.85, { pos: [0, 0, -9], cabeza: [0, 12, 0], mira: [0, 3, 22], inclina: 10 }); for (const [i, x, z] of [[0, 4.4, 12], [1, -4.2, 11]]) { pon(S.v[i], x, z, -x * 5, 'terror'); tapaBoca(S.v[i], 1, { torso: [-16 * suave((u - 0.9) / 0.3), 0, 0] }) } pon(S.sticky, 0.8, 15.4, 0, 'terror'); tapaBoca(S.sticky, 1, { torso: [12 * suave((u - 0.95) / 0.25), 0, 0] }) } }] },
  { color: NAR, tomas: [   // Vuelan los sombreros, vuelan los techos... y todos se tapan la boca.
    { luz: 'bruma', alcance: 75, cam: { de: [1, 3.4, 22], a: [0.5, 3.6, 20.8], mira: [0, 6.2, 6], fov: 46 }, sfx: 'whoosh_drive',
      haz(S, u) { [[-2.8, 9], [0, 7.6], [2.8, 9]].forEach(([x, z], i) => { pon(S.v[i], x, z, 0, 'asombro'); S.v[i].pose({ armL: [165 * suave((u - 0.1) / 0.3), 6], armR: [165 * suave((u - 0.2) / 0.3), 6], head: [-22, 0, 0] }); const k = Math.max(0, u - 0.06 * i), o = S.som[i]; o.visible = true; o.position.set(x + k * (i - 1) * 1.6, 5.3 + k * 4.6 - k * k * 0.9, z - k * 1.2); o.rotation.set(k * 4, k * 3, k * 2.4 * (i - 1)) }); S.B.sopla(u + 0.12, [0, 5, -14], [0, 0.1, 1], 17) } },
    { on: 1.2, luz: 'bruma', alcance: 60, cam: { de: [-2, 11, 33], a: [-1, 12, 31], mira: [0, 15, -6], fov: 52 }, sfx: [{ s: 'golpe', gain: -2 }, { s: 'viento', gain: -4 }],
      haz(S, u) { S.te.forEach((o, i) => { const k = Math.max(0, u - i * 0.18); o.visible = true; o.position.set([-11, 11, 3][i] + k * [4, -3, 1][i], 15 + k * 8 - k * k * 2, [-8, -2, -26][i] + k * 7); o.rotation.set(k * 1.2, [1.57, 1.57, 0.4][i] + k * 0.7, k * [0.8, -0.9, 0.5][i]) }); S.R.pon({ pos: [0, 0, -40], cabeza: [0, 16, -33], mira: [0, 5, 10], t: u, nariz: 0.9, ojos: 0.2, boca: 0.8 * (1 - suave(u / 1)) }) } },
    { on: 'todos', luz: 'bruma', cam: { de: [-2.4, 4.7, 18.6], a: [2.2, 4.7, 18.6], mira: [-2, 4.3, 8], miraA: [1.8, 4.3, 8], fov: 38, lineal: 1 }, sfx: { s: 'corte_seco', gain: -3 },
      haz(S, u) { [S.v[0], S.v[1], S.sticky, S.v[2], S.v[3]].forEach((c, i) => { pon(c, (i - 2) * 2.9, 8.6 - Math.abs(i - 2) * 0.3, -(i - 2) * 5, 'terror'); tapaBoca(c, suave((u + 0.25 - i * 0.07) / 0.2)) }) } }] },
  { color: NAR, tomas: [   // Porque si le dices salud... se lleva la tuya.
    { luz: 'bruma', cam: { de: [8.6, 4.8, 23], a: [8.2, 4.6, 21.6], mira: [0.2, 6.2, 8], fov: 43 },
      haz(S, u) { pon(S.p[0], 0.4, 12.6, 130, 'feliz'); S.cuelga[0].visible = true; S.p[0].pose({ armL: [60 * suave((u - 0.6) / 0.3), 20], head: [12, -10, 0] }); if (u > 0.8 && u < 1.4) cara(S.p[0], 'feliz', { habla: 0.4 + 0.5 * Math.abs(Math.sin(u * 13)) }); S.R.pon({ pos: [0, 0, -6], cabeza: [0, 10 - u * 1.4, 4.6], mira: [0.4, 4, 13], t: u, nariz: 0.6, inclina: 12 }) } },
    { on: 'se', luz: 'bruma', cam: { de: [0.4, 4.8, 19.4], a: [0.3, 4.8, 17.8], mira: [0, 5.4, 8], fov: 40 }, sfx: [{ s: 'boom_grave', gain: -2 }, { s: 'riser', gain: -10 }],
      haz(S, u) { pon(S.p[0], 1.0, 10.8, 0, u < 0.35 ? 'feliz' : 'miedo'); S.cuelga[0].visible = true; S.pg[0](suave((u - 0.3) / 1.5) * 0.5); S.R.pon({ pos: [-2.4, 0, -6], cabeza: [-0.8, 7.6, 6.2], mira: [1.2, 5, 15], t: u, nariz: 0.8, feliz: 0.1, boca: 0.28 * suave(u / 0.6), inclina: 15, ladeo: 12 * suave(u / 0.8) }) } }] },
  { color: NAR, tomas: [   // Te quedas gris y quieto, como una foto vieja. Y él se pone tu bufanda.
    { luz: 'bruma', cam: { de: [1.2, 3.6, 18.6], a: [0.8, 3.8, 17.4], mira: [0, 3.2, 8], fov: 38 }, sfx: { s: 'revelacion', gain: -8 },
      haz(S, u) { pon(S.p[0], 0, 8.6, 6, u < 0.9 ? 'asombro' : 'miedo'); S.cuelga[0].visible = true; S.p[0].pose({ armL: [40, 12], armR: [16, 6], head: [0, 6, 3] }); S.pg[0](0.35 + 0.65 * suave(u / 1.1)) } },
    { on: 'como', luz: 'recuerdo', cam: { de: [-2.6, 5.2, 20], a: [2, 5, 18.4], mira: [-0.4, 3.6, 5], miraA: [0.4, 3.6, 5], fov: 42, lineal: 1 }, sfx: { s: 'camara_foto', gain: -4 }, haz(S) { grises(S) } },
    { on: 3.2, luz: 'bruma', cam: { de: [0.4, 9.2, 21.5], a: [0.3, 9.2, 19.6], mira: [0, 9.6, 4], fov: 44 }, sfx: { s: 'papel', gain: -3 },
      haz(S, u) { const k = suave(u / 1.0); S.R.pon({ pos: [0, 0, -5], cabeza: [0, 11.6, 4.4], mira: [0, 8, 18], t: u, nariz: 0.5, feliz: 0.25, boca: 0.05, inclina: 10, manoI: mez3([-3.4, 5.6, 8.2], [-2.4, 8.6, 6.4], k), manoD: mez3([3.4, 5.6, 8.2], [2.4, 8.6, 6.4], k) }); S.buf.visible = true; S.buf.position.set(0, mez(5.2, 8.5, k), mez(9.2, 7.6, k)); S.buf.scale.set(1.5, 1.4, 1) } }] },
  { color: NAR, tomas: [   // Por eso aquí, en las bodas, se brinda diciendo:
    { luz: 'dia', cam: { de: [-3, 5.4, 25], a: [-0.6, 5, 22], mira: [0, 4, 6], fov: 42 }, sfx: { s: 'campana', gain: -8 },
      haz(S, u) { S.M.root.visible = true; pon(S.novia, -2.5, 7.4, 14, 'feliz'); pon(S.novio, 2.5, 7.4, -14, 'feliz'); const a = 95 * suave((u - 1.5) / 0.45) + 30; S.novia.pose({ armR: [a, -6], head: [0, 12, 0] }); S.novio.pose({ armR: [a, 6], head: [0, -12, 0] }); copas(S, S.novia, 0, a); copas(S, S.novio, 1, a); pon(S.v[0], -5.2, 10, 40, 'feliz'); pon(S.v[1], 5.2, 10, -40, 'feliz') } }] },
  { color: INV, tomas: [   // ¡Provecho!
    { luz: 'dia', cam: { de: [0, 4.8, 20.4], a: [0, 4.8, 19.4], mira: [0, 4.6, 6], fov: 42 }, sfx: { s: 'corcho_botella', gain: -2 },
      haz(S, u, p, env) { S.M.root.visible = true; pon(S.novia, -2.5, 8.4, 10); pon(S.novio, 2.5, 8.4, -10); pon(S.sticky, 0, 10.2, 0); for (const [c, i, s] of [[S.novia, 0, -8], [S.novio, 1, 8], [S.sticky, 2, 4]]) { dice(c, 'feliz', env); const a = 128 + 14 * Math.sin(cl(u / 0.4) * 3.1); c.pose({ armR: [a, s], head: [-5, 0, 0] }); copas(S, c, i, a) } } }] },
  { color: NAR, tomas: [   // Y el Centro de Salud se llama, nada más... Centro.
    { luz: 'dia', alcance: 30, cam: { de: [X + 3, 4.4, KZ + 25], a: [X + 1.6, 5, KZ + 21], mira: [X + 0.4, 7.6, KZ], fov: 44 }, sfx: [{ s: 'golpe', t: 2.12, gain: -1 }],
      haz(S, u) { S.K.tabla(cl((u - 1.8) / 0.34)); pon(S.v[2], X - 2.6, KZ + 9, 160, 'calma'); cabeza(S.v[2], -20, 10); anda(S.v[3], X + 5, KZ + 7, 1, u, 200, 'calma', 0, 0) } },
    { on: 3.1, luz: 'dia', alcance: 30, cam: { de: [X + 0.4, 9.4, KZ + 13], a: [X + 0.4, 9.5, KZ + 12], mira: [X + 0.4, 9.5, KZ], fov: 44 }, sfx: { s: 'silencio_incomodo', gain: -10 }, haz(S) { S.K.tabla(1) } }] },
  { color: NAR, tomas: [   // Todo iba bien. Hasta que vino a visitarme mi abuela.
    { luz: 'dia', cam: { de: [3, 4.7, 21], a: [2.4, 4.7, 19.6], mira: [0.2, 4, 8], fov: 38 }, haz(S, u) { vecinos(S, u); anda(S.sticky, 0.2, 8, 1.4, u, 8, 'calma', 0, 0) } },
    { on: 1.55, luz: 'dia', cam: { de: [0.6, 3.4, 22], a: [0.5, 3.6, 23.4], mira: [0, 3.2, 8], miraA: [0, 3.2, 12], fov: 38, lineal: 1 }, sfx: [{ s: 'angel', gain: -10 }, { s: 'pasos', gain: -8 }],
      haz(S, u) { vecinos(S, u + 2); anda(S.abuela, 0, 9.6, 1.7, u, 0, 'feliz', 1, 0); S.abuela.pose({ armL: [148, 10 + Math.sin(u * 10) * 12], head: [0, 0, 5] }); lleva(S.abuela, 'R', S.bolso, -1.7, 0) } }] },
  { color: NAR, tomas: [   // Mi abuela lleva ochenta años diciendo salud. Le sale solo.
    { luz: 'dia', cam: { de: [-1.6, 4.4, 20.4], a: [-1.2, 4.4, 19.2], mira: [0, 3.7, 8], fov: 38 },
      haz(S, u) { vecinos(S, u + 4); pon(S.sticky, 1.9, 9.6, -34, 'feliz'); S.sticky.pose({ armL: [64, -20], head: [0, -14, 0] }); pon(S.abuela, -1.7, 9.8, 34, 'feliz'); S.abuela.pose({ armL: [60, 10], armR: [50 + Math.sin(u * 5) * 16, 0], head: [0, 12, 4] }) } },
    { on: 'diciendo', luz: 'dia', cam: { de: [0.4, 4.2, 17.8], a: [0.3, 4.2, 16.8], mira: [-0.1, 3.9, 8], fov: 38 }, sfx: { s: 'silencio_incomodo2', t: 1.0, gain: -10 },
      haz(S, u) { vecinos(S, u + 6, u > 0.8 ? 'terror' : 'calma'); pon(S.abuela, -0.8, 9.6, 10, 'feliz'); if (u > 0.35 && u < 0.85) cara(S.abuela, 'feliz', { habla: 0.7 }); pon(S.sticky, 1.9, 8.7, -26, u < 0.5 ? 'calma' : 'terror'); S.sticky.pose({ armR: [95 * suave((u - 0.5) / 0.25), 14], head: [0, u > 1.1 ? Math.sin(u * 4) * 40 : -24, 0] }) } }] },
  { color: NAR, tomas: [   // Esa noche, la niebla se puso roja.
    { luz: (u) => u < 0.9 ? 'noche' : 'bruma_roja', alcance: 60, cam: { de: [0, 9, 44], a: [0, 8, 39], mira: [0, 9, -20], fov: 46, lineal: 1 }, sfx: [{ s: 'viento', gain: -8 }, { s: 'boom_grave', t: 0.9, gain: -2 }],
      haz(S, u) { S.N.flota(u, u < 0.9 ? NOCHE : ROJA, 0.7); S.R.pon({ pos: [0, 0, -36 + u * 3], cabeza: [0, 17, -29 + u * 3], mira: [0, 5, 30], t: u, paso: u * 2.6, nariz: u < 0.9 ? 0 : 1, ojos: 0.5 }) } }] },
  { color: NAR, tomas: [   // Él estornudó.
    { luz: 'interior_rojo', alcance: 20, cam: { de: [X + 0.6, 5, 12.4], a: [X + 0.5, 5, 11.2], mira: [X + 0.3, 4.5, -4], fov: 46 }, sfx: [{ s: 'estornudo_gigante', t: 0.85, gain: 0 }],
      haz(S, u) { const q = u > 0.9; S.H.lampara(0.35); S.H.cortina(0.28); achis(S, u, 0.9, { pos: [X + 1.5, 0, -22], cabeza: [X + 2.6, 7.4, -15.5], mira: [X + 2.2, 5.6, 2], fuerza: 14 }); pon(S.sticky, X + 1.9, 0.6, -16, 'terror'); tapaBoca(S.sticky, 1); pon(S.abuela, X - 1.6, 0.8, 14, q ? 'asombro' : 'calma'); if (u > 1.35) { cara(S.abuela, 'feliz', { habla: 0.6 * suave((u - 1.35) / 0.3) }); S.abuela.pose({ head: [-8, 0, 0] }) } S.frente = [X + 1, 7, 8, 12] } }] },
  { color: NAR, tomas: [   // Y le metí a mi abuela un pan en la boca.
    { luz: 'interior_rojo', alcance: 20, cam: { de: [X + 0.6, 4.5, 11], a: [X + 0.4, 4.4, 9.6], mira: [X, 3.7, -1], fov: 38 }, sfx: [{ s: 'whoosh_drive', t: 0.7, gain: -4 }, { s: 'bonk_anime', t: 1.05, gain: -4 }],
      haz(S, u) { const k = suave((u - 0.75) / 0.3); S.H.lampara(0.35); S.H.cortina(0.28); ventanaRoja(S, 0.7, u); pon(S.abuela, X - 1.0, 0.6, 40, 'asombro'); if (u < 1.0) cara(S.abuela, 'feliz', { habla: 0.7 }); enBoca(S, k); pon(S.sticky, X + 1.7, 1.4, -70, u < 1.1 ? 'grito' : 'miedo'); S.sticky.pose({ armL: [20, 6], armR: [98 * k, 2], torso: [8 * k, 0, 0] }); S.frente = [X + 1, 7, 7, 12] } }] },
  { color: NAR, tomas: [   // Estornudó otra vez.
    { luz: 'bruma_roja', alcance: 50, cam: { de: [3.6, 3.6, 25], a: [3.2, 3.8, 23.4], mira: [0, 9.4, 2], fov: 50 }, sfx: [{ s: 'estornudo_gigante', t: 1.0, gain: 0 }],
      haz(S, u) { S.N.flota(u, ROJA, 0.3); achis(S, u, 1.05, { pos: [-1, 0, -9], cabeza: [-0.6, 11.4, 0], mira: [2, 4, 22], inclina: 12 }); const o = S.som[3], k = Math.max(0, u - 1.15); o.visible = true; o.position.set(3 + k * 2, 0.1 + k * 5, 14 + k * 5); o.rotation.set(k * 5, k * 3, 0) } }] },
  { color: NAR, tomas: [   // Otro pan.
    { luz: 'interior_rojo', alcance: 20, cam: { de: [X - 0.4, 4.2, 8.2], a: [X - 0.5, 4.2, 7.2], mira: [X - 0.6, 3.8, 0], fov: 38 }, sfx: { s: 'pop_drive', t: 0.25, gain: 0 },
      haz(S, u) { S.H.lampara(0.35); S.H.cortina(0.28); ventanaRoja(S, 0.6, u); pon(S.abuela, X - 1.0, 0.6, 8, 'asombro'); enBoca(S, 1, suave((u - 0.2) / 0.15) * 1.3); pon(S.sticky, X + 1.6, 0.2, -30, 'miedo'); S.sticky.pose({ armR: [96, 24], head: [0, -10, 0] }); S.frente = [X + 1, 6, 6, 10] } }] },
  { color: NAR, tomas: [   // La luz roja se apagó. Se fue. Lo habíamos logrado.
    { luz: (u) => u < 1.0 ? 'interior_rojo' : 'interior_azul', alcance: 20, cam: { de: [X + 1.6, 5.2, 11], a: [X + 1.8, 5.2, 9.6], mira: [X + 1.6, 4.8, -6], fov: 44 }, sfx: { s: 'clic', t: 1.0, gain: 2 },
      haz(S, u) { S.H.lampara(0.3); S.H.cortina(0.2); ventanaRoja(S, u < 1 ? 0.7 : 0, u); pon(S.sticky, X + 3.2, 0.4, 165, 'miedo'); pon(S.abuela, X - 0.4, 0.4, 195, 'calma'); S.frente = [X + 1, 8, 7, 8] } },
    { on: 2.0, luz: 'noche', alcance: 60, cam: { de: [0, 7, 30], a: [0, 7, 32], mira: [0, 8, -8], fov: 46, lineal: 1 }, sfx: { s: 'pasos', gain: -2 },
      haz(S, u) { S.N.flota(u, NOCHE, 0.5); S.R.pon({ pos: [0, 0, 2 - u * 5], giro: 180, cabeza: [0, 17, -4 - u * 5], mira: [0, 14, -60], t: u, paso: u * 3 }) } },
    { on: 3.35, luz: 'interior', alcance: 20, cam: { de: [X + 0.3, 4.6, 11.4], a: [X + 0.2, 4.5, 10.2], mira: [X + 0.1, 3.8, -1], fov: 38 }, sfx: { s: 'ding', gain: -4 },
      haz(S, u) { S.H.lampara(1); S.H.cortina(0.9); const k = suave(u / 0.25), b = Math.abs(Math.sin(u * 5)) * 0.35; pon(S.sticky, X + 1.7, 0.4, -16, 'feliz', b); S.sticky.pose({ armL: [155 * k, 12], armR: [155 * k, 12] }); pon(S.abuela, X - 1.5, 0.6, 14, 'feliz', b * 0.6); S.abuela.pose({ armL: [150 * k, 14], armR: [150 * k, 14] }); enBoca(S, 1, 0.6) } }] },
  { color: NAR, tomas: [   // Y entonces... estornudé yo.
    { luz: 'interior', alcance: 20, cam: { de: [X + 0.9, 4.8, 9.4], a: [X + 0.8, 4.7, 7.6], mira: [X + 0.6, 4.5, -1], fov: 38 }, sfx: [{ s: 'corte_seco', gain: -2 }, { s: 'estornudo', t: 1.98, gain: 0 }],
      haz(S, u) { S.H.lampara(1); S.H.cortina(0.9); const k = suave((u - 0.7) / 1.2), q = cl((u - 2.02) / 0.1), v = suave((u - 2.4) / 0.3); pon(S.sticky, X + 0.6, 0.4, 0, u < 0.6 ? 'feliz' : u < 2.02 ? 'miedo' : u < 2.45 ? 'dormido' : 'terror'); S.sticky.pose({ head: [-30 * k * (1 - q) + 30 * q * (1 - v), 0, 0], torso: [-10 * k * (1 - q) + 26 * q * (1 - v), 0, 0], armL: [40 * k, 10], armR: [40 * k, 10] }); S.B.sopla((u - 2.02) * 1.6, [X + 1.4, 3.8, 1.4], [1, -0.4, 0.35], 3) } }] },
  { color: AB, tomas: [   // ¡Salud, mi niño!
    { luz: 'interior', alcance: 20, cam: { de: [X + 0.4, 4.3, 9.6], a: [X + 0.3, 4.2, 8.4], mira: [X, 3.8, -1], fov: 38 }, sfx: { s: 'silencio_incomodo', t: 1.3, gain: -10 },
      haz(S, u, p, env) { S.H.lampara(1); S.H.cortina(0.9); pon(S.abuela, X - 1.1, 0.8, 24); dice(S.abuela, 'feliz', env); S.abuela.pose({ armL: [70, -8], armR: [40, 8], head: [0, 16, 6] }); pon(S.sticky, X + 1.8, 0.4, -18, u < 0.5 ? 'asombro' : 'grito'); S.sticky.pose({ armL: [60 * suave((u - 0.5) / 0.2), 20], armR: [80 * suave((u - 0.5) / 0.2), 16] }) } }] },
  { color: NAR, tomas: [   // Afuera, los pasos se detuvieron.
    { luz: 'noche', alcance: 60, cam: { de: [0.4, 3.2, 26], a: [0.3, 3.4, 24], mira: [0, 10, -10], fov: 48, lineal: 1 }, sfx: [{ s: 'pasos', gain: 0 }, { s: 'corte_seco', t: 1.3, gain: 0 }],
      haz(S, u) { const t = Math.min(u, 1.3), k = suave((u - 1.75) / 0.6); S.N.flota(u, NOCHE, 0.5); S.R.pon({ pos: [0, 0, -2 - t * 3.6], giro: 180, cabeza: [0, 17.2, -8 - t * 3.6 + k * 6], mira: k < 0.02 ? [0, 14, -60] : [mez(40, 0.5, k), 10, mez(-30, 24, k)], t, paso: t * 3, nariz: k, ojos: 0.9 }) } }] },
  { color: RJ, tomas: [   // Gracias.
    { luz: 'interior_rojo', alcance: 20, cam: { de: [X + 2.5, 5.4, 3.6], a: [X + 2.5, 5.6, 1.2], mira: [X + 2.5, 5.9, -9], fov: 44, frena: 1 }, sfx: [{ s: 'boom_grave', gain: 0 }, { s: 'latido', t: 0.9, gain: 0 }],
      haz(S, u, p, env) { S.H.cortina(0.1); S.R.pon({ pos: [X + 1, 0, -20], cabeza: [X + 2.5, 6.2, -11.4], mira: [X + 2.5, 5.6, 4], t: u, nariz: 0.7, ojos: 1, feliz: 0.35, boca: boca(env), ladeo: u * 5 }); S.frente = [X + 3.4, 7, -4.6, 7] } }] },
  { color: NAR, tomas: [   // Mi abuela se puso gris. Primero las pantuflas. Luego el delantal. Al final, la sonrisa.
    { luz: 'interior_rojo', alcance: 20, cam: { de: [X + 1.4, 4.6, 12.4], a: [X + 1, 4.4, 11], mira: [X, 3.3, -1], fov: 38 }, sfx: { s: 'revelacion', gain: -6 },
      haz(S, u) { S.H.lampara(0.4); S.H.cortina(0.2); pon(S.abuela, X - 1.2, 0.8, 14, 'feliz'); S.ga(0.02 + 0.03 * u); pon(S.sticky, X + 1.8, 0.2, -50, 'terror'); S.sticky.pose({ armL: [70, 0], armR: [70, 0] }); S.frente = [X + 1, 7, 8, 12] } },
    { on: 'Primero', luz: 'interior_rojo', alcance: 20, cam: { de: [X + 0.4, 1.1, 6.4], a: [X - 0.3, 1.0, 5.6], mira: [X - 1.2, 0.4, 0.8], fov: 36 }, sfx: { s: 'burbujeo', gain: -8 }, haz(S, u) { S.H.lampara(0.4); pon(S.abuela, X - 1.2, 0.8, 14, 'feliz'); S.ga(0.02 + 0.22 * suave(u / 1.7)); S.frente = [X, 4, 6, 9] } },
    { on: 'Luego', luz: 'interior_rojo', alcance: 20, cam: { de: [X + 0.4, 3.4, 7.6], a: [X - 0.2, 3.2, 6.8], mira: [X - 1.2, 2.4, 0.8], fov: 36 }, haz(S, u) { S.H.lampara(0.4); pon(S.abuela, X - 1.2, 0.8, 14, 'feliz'); S.ga(0.24 + 0.38 * suave(u / 1.6)); S.frente = [X, 5, 6, 9] } },
    { on: 'final', luz: 'interior_rojo', alcance: 20, cam: { de: [X - 0.6, 4.1, 7.2], a: [X - 0.8, 4.1, 6], mira: [X - 1.2, 3.9, 0.8], fov: 36 }, sfx: { s: 'corte_seco', t: 1.25, gain: 0 }, haz(S, u) { S.H.lampara(0.4); pon(S.abuela, X - 1.2, 0.8, 14, u < 1.2 ? 'feliz' : 'calma'); S.ga(u < 1.25 ? 0.62 + 0.38 * suave(u / 1.25) : 1); S.frente = [X, 6, 6, 9] } }] },
  { color: NAR, tomas: [   // Salí corriendo detrás de él. Y en la colina, su nariz se volvió a encender.
    { luz: 'noche', cam: { de: [0.8, 3.6, 18], a: [0.8, 3.6, 31], mira: [0, 4, 6], miraA: [0, 4, 19], fov: 42, lineal: 1 }, sfx: { s: 'pasos', gain: 0 }, haz(S, u) { S.N.flota(u, NOCHE, 0.4); pon(S.sticky, 0, 6 + u * 5.6, 0, 'decidido'); S.sticky.walk(u * 11.5, 44, 1); S.frente = [2, 7, 15 + u * 5.6, 12] } },
    { on: 2.3, luz: 'noche', alcance: 60, cam: { de: [CX - 1, 4, 35], a: [CX - 0.6, 4.4, 31], mira: [CX, 8.6, -6], fov: 46, lineal: 1 }, sfx: [{ s: 'clic', t: 1.55, gain: 2 }, { s: 'riser', t: 0.9, gain: -10 }],
      haz(S, u) { const k = suave((u - 1.4) / 0.7), a = Math.PI * (1 - k); S.N.flota(u, NOCHE, 0.4, [CX, 0, 0]); pon(S.sticky, CX + 1, 22 - Math.min(u, 1.2) * 3, 180, 'miedo'); if (u < 1.2) S.sticky.walk(u * 9, 36, 1); S.R.pon({ pos: [CX, 0, -10], giro: 180 * (1 - k), cabeza: [CX + Math.sin(a) * 5, 16, -10 + Math.cos(a) * 5], mira: [CX + Math.sin(a) * 30, 9, -10 + Math.cos(a) * 30], t: u, nariz: u < 1.55 ? 0 : 1 }) } }] },
  { color: NAR, tomas: [   // Estornudó en mi cara.
    { luz: 'noche', cam: { de: [CX + 9.5, 5.4, 22], a: [CX + 9, 5.2, 20.8], mira: [CX + 0.6, 6, 8], fov: 46 }, sfx: [{ s: 'estornudo_gigante', t: 1.1, gain: 0 }, { s: 'whoosh_drive', t: 1.2, gain: -4 }],
      haz(S, u) { achis(S, u, 1.12, { pos: [CX - 2, 0, -8], cabeza: [CX - 0.6, 7.6, 3], mira: [CX + 0.8, 4.4, 14], inclina: 14, fuerza: 20 }); const k = suave((u - 1.15) / 0.2); pon(S.sticky, CX + 0.8, 12 + k * 1.2, 150, 'terror'); S.sticky.pose({ torso: [-22 * k, 0, 0], armL: [60 * k, 22], armR: [60 * k, 22], head: [-10 * k, -14, 0] }); S.frente = [CX + 5, 8, 15, 10] } }] },
  { color: NAR, tomas: [   // Y me acordé de lo que dice mi abuela: al primero, salud. Al segundo...
    { luz: 'noche', cam: { de: [CX + 0.4, 4.6, 19.6], a: [CX + 0.3, 4.6, 18.6], mira: [CX, 4.5, 11], fov: 36, foco: 7 }, haz(S, u) { pon(S.sticky, CX, 12, 4, 'sospecha'); cabeza(S.sticky, -12 * suave(u / 0.5), 12); S.frente = [CX + 3, 7, 17, 10] } },
    { on: 'dice', luz: 'recuerdo', alcance: 20, cam: { de: [X + 0.4, 4, 9.4], a: [X + 0.2, 4, 8.2], mira: [X, 3.7, 0], fov: 38 }, sfx: { s: 'flashback', gain: -8 },
      haz(S, u) { S.H.lampara(1); pon(S.abuela, X, 1, 0, 'feliz'); if (u > 1.1 && u < 2.8) cara(S.abuela, 'feliz', { habla: 0.2 + 0.6 * Math.abs(Math.sin(u * 8)) }); S.abuela.pose({ armR: [130 * suave((u - 0.9) / 0.3), 6], armL: [20, 4], head: [0, Math.sin(u * 3) * 8, 4] }) } },
    { on: 3.95, luz: 'noche', cam: { de: [CX + 0.2, 4.6, 18.4], a: [CX + 0.2, 4.6, 17.4], mira: [CX, 4.5, 11], fov: 38 }, sfx: { s: 'riser', gain: -10 }, haz(S, u) { pon(S.sticky, CX, 12, 0, u < 0.4 ? 'asombro' : 'decidido'); S.frente = [CX + 3, 7, 17, 10] } }] },
  { color: STK, tomas: [   // ¡Dinero!
    { luz: 'noche', cam: { de: [CX + 1.2, 3, 23], a: [CX + 1, 3, 21.8], mira: [CX + 0.1, 6, 8], fov: 46 }, sfx: { s: 'boom_grave', gain: -4 },
      haz(S, u, p, env) { pon(S.sticky, CX + 1.1, 13, 4); dice(S.sticky, 'grito', env); S.sticky.pose({ armL: [30, 26], armR: [150 * suave(u / 0.2), 10], head: [-6, 0, 0], legL: [12], legR: [-12] }); S.R.pon({ pos: [CX - 2, 0, -8], cabeza: [CX - 0.9, 10, 4], mira: [CX + 0.8, 5, 15], t: u, nariz: 0.6, ojos: 1, inclina: 12 }); S.frente = [CX + 3, 7, 18, 10] } }] },
  { color: NAR, tomas: [   // Se quedó confundido. Se revisó los bolsillos. Tenía una moneda.
    { luz: 'noche', cam: { de: [CX + 0.3, 7.4, 17], a: [CX + 0.2, 7.4, 15.6], mira: [CX, 7.4, 5], fov: 42 }, sfx: { s: 'confundido_reverb', gain: -6 },
      haz(S, u) { S.R.pon({ pos: [CX, 0, -8], cabeza: [CX, 7.4, 5], mira: [CX, 6.6, 18], t: u, nariz: 0.45, ojos: 1, inclina: 14, ladeo: 24 * suave((u - 0.3) / 0.4) }); S.frente = [CX + 3, 9, 13, 8] } },
    { on: 1.9, luz: 'noche', cam: { de: [CX + 2, 6, 27], a: [CX + 1.6, 6, 25.4], mira: [CX, 7.6, 0], fov: 46 }, sfx: [{ s: 'papel', gain: 0 }, { s: 'papel', t: 0.8, gain: 0 }],
      haz(S, u) { const a = Math.sin(u * 7) * 0.8; pon(S.sticky, CX + 3.4, 12, -20, 'asombro'); cabeza(S.sticky, -10, -22); S.R.pon({ pos: [CX, 0, -5], cabeza: [CX, 14, 1.6], mira: [CX + (u < 1 ? -2 : 2), 6, 8], t: u, nariz: 0.4, ojos: 0.9, manoI: [CX - 2.4, 6.4 + a, -1.2], manoD: [CX + 2.4, 6.4 - a, -1.2], inclina: 4 }); S.frente = [CX + 3, 10, 15, 10] } },
    { on: 'Tenía', luz: 'noche', cam: { de: [CX + 0.4, 6.4, 18.4], a: [CX + 0.2, 6.2, 16.8], mira: [CX, 6.2, 6], fov: 40 }, sfx: { s: 'ding', t: 0.3, gain: 0 },
      haz(S, u) { S.R.pon({ pos: [CX, 0, -8], cabeza: [CX - 0.6, 8.8, 4.4], mira: [CX + 0.4, 4.6, 11], t: u, nariz: 0.4, ojos: 1, inclina: 14, manoD: [CX + 1.4, 4.2, 8.6], abre: 1 }); S.mon.visible = true; S.mon.position.set(CX + 1.1, 5.3, 10); S.mon.rotation.set(1.35, u * 2.4, 0); S.frente = [CX + 3, 9, 15, 9] } }] },
  { color: NAR, tomas: [   // Y estornudó otra vez.
    { luz: 'noche', cam: { de: [CX - 1, 3.2, 23], a: [CX - 0.8, 3.4, 21.8], mira: [CX, 7.4, 4], fov: 48 }, sfx: [{ s: 'estornudo_gigante', t: 1.2, gain: 0 }],
      haz(S, u) { achis(S, u, 1.25, { pos: [CX, 0, -8], cabeza: [CX + 0.4, 10, 2], mira: [CX - 0.8, 4, 18], inclina: 12 }); const k = suave((u - 1.3) / 0.2); pon(S.sticky, CX - 0.8, 12.6, 0, 'decidido'); S.sticky.pose({ torso: [14 * k, 0, 0], armL: [-20 * k, 14], armR: [-20 * k, 14] }); S.frente = [CX + 2, 7, 18, 10] } }] },
  { color: NAR, tomas: [   // Nadie, nunca, había llegado al tercero.
    { luz: 'noche', cam: { de: [CX + 10, 5.6, 21], a: [CX + 8.6, 5.4, 18.6], mira: [CX + 0.4, 5.4, 8], fov: 42, lineal: 1 }, sfx: [{ s: 'latido', gain: 0 }, { s: 'latido', t: 1.3, gain: 0 }],
      haz(S, u) { pon(S.sticky, CX + 1, 12, 150, 'decidido'); cabeza(S.sticky, -10, -16); S.R.pon({ pos: [CX - 1, 0, -8], cabeza: [CX, 7.4, 4], mira: [CX + 1, 4.8, 12], t: u, nariz: 0.8, ojos: 1, inclina: 14 }); S.frente = [CX + 5, 8, 14, 9] } }] },
  { color: STK, tomas: [   // Amor.
    { luz: 'noche', cam: { de: [CX + 0.2, 4.6, 18], a: [CX + 0.1, 4.6, 16.8], mira: [CX, 4.7, 10], fov: 36, foco: 6 }, sfx: { s: 'corte_seco', gain: -6 },
      haz(S, u, p, env) { pon(S.sticky, CX, 11.6, 0); dice(S.sticky, 'calma', env); S.sticky.pose({ armL: [42, 26], armR: [42, 26], head: [0, 0, 3] }); S.frente = [CX + 3, 7, 16, 10] } }] },
  { color: NAR, tomas: [   // Su nariz se apagó. No estaba enfermo. Tenía frío, y nadie lo había abrazado.
    { luz: 'noche', cam: { de: [CX, 7.2, 16], a: [CX, 7.2, 14.6], mira: [CX, 7.2, 5], fov: 42 }, sfx: { s: 'clic', t: 0.7, gain: -2 },
      haz(S, u) { const k = suave((u - 0.6) / 0.4); S.R.pon({ pos: [CX, 0, -8], cabeza: [CX, 7.2, 5], mira: [CX, 6.4, 18], t: u, nariz: 0.8 * (1 - k), ojos: 1, feliz: 0.55 * suave((u - 0.9) / 0.7), inclina: 14 }); S.frente = [CX + 3, 9, 13, 10] } },
    { on: 'No', luz: 'noche', cam: { de: [CX + 2.6, 4.6, 22.6], a: [CX + 2.2, 4.6, 21], mira: [CX, 6, 6], fov: 42 },
      haz(S, u) { S.R.pon({ pos: [CX - 1, 0, -8], cabeza: [CX - 0.5 + Math.sin(u * 14) * 0.06, 8.2, 4.6], mira: [CX + 1, 4, 14], t: u, ojos: 0.9, feliz: 0.4, inclina: 14, manoI: [CX - 2.4, 5.2, 4], manoD: [CX + 1.6, 5.4, 3.6] }); pon(S.sticky, CX + 1.5, 12, 10, 'triste'); cabeza(S.sticky, 0, -26); S.frente = [CX + 4, 8, 16, 11] } },
    { on: 'nadie', luz: 'noche', cam: { de: [CX + 12, 5.6, 10.5], a: [CX + 11, 5.4, 9.6], mira: [CX + 0.4, 4.6, 9], fov: 42 },
      haz(S, u) { const k = suave(u / 0.4); pon(S.sticky, CX + 0.5, 12.6 - k * 1.5, 180, 'calma'); S.sticky.pose({ armL: [95 * k, 24], armR: [95 * k, 24], head: [0, 50, 0], torso: [8 * k, 0, 0] }); S.R.pon({ pos: [CX, 0, -8], cabeza: [CX + 0.4, 4.7, 7], mira: [CX + 0.5, 4.2, 14], t: u, ojos: 0.25, feliz: 1, inclina: 16 }); S.frente = [CX + 6, 8, 13, 12] } }] },
  { color: NAR, tomas: [   // Devolvió todas las bufandas. Y el pueblo recuperó su color.
    { luz: 'dia', cam: { de: [-2, 5.4, 27], a: [-1, 5, 24.6], mira: [0, 6.4, 4], fov: 44 }, sfx: { s: 'whoosh_drive', gain: -6 },
      haz(S, u) { grises(S); S.R.pon({ pos: [0, 0, -9], cabeza: [0, 12.6, -2], mira: [0, 4, 10], t: u, feliz: 0.9, ojos: 0.9, bufandas: 1 - suave((u - 0.2) / 1.6), inclina: 10, manoI: [-4, 6.4, 2.5], manoD: [4, 6.4, 2.5] }); S.bufs.forEach((o, i) => { const k = suave((u - i * 0.16) / 1.1), c = S.p[i].root.position; o.visible = k < 0.99; S.cuelga[i].visible = k >= 0.99; o.position.set(mez(i % 2 ? 4 : -4, c.x, k), mez(7.5, 3.95, k) + Math.sin(k * 3.1) * 2, mez(3, c.z + 0.75, k)); o.rotation.set(0, 0, (1 - k) * 2); o.scale.setScalar(mez(1, 0.42, k)) }) } },
    { on: 'pueblo', luz: 'dia', cam: { de: [1.6, 4.6, 19.6], a: [0.6, 4.6, 18.2], mira: [0, 3.8, 5], fov: 42 }, sfx: { s: 'revelacion', gain: -4 },
      haz(S, u) { grises(S); S.p.forEach((c, i) => { const k = suave((u - i * 0.1) / 0.6); S.cuelga[i].visible = true; S.pg[i](1 - k); if (k > 0.8) { cara(c, 'feliz'); c.pose({ armL: [150, 10], armR: [150, 10] }) } }) } }] },
  { color: NAR, tomas: [   // Mi abuela le tejió una azul, como la mía. Usó toda la lana del país.
    { luz: 'dia', cam: { de: [-1.4, 4.4, 20.6], a: [-1, 4.3, 19.2], mira: [0.1, 3.2, 8], fov: 40 }, sfx: { s: 'papel', gain: -4 },
      haz(S, u) { vecinos(S, u); S.tej.visible = true; pon(S.abuela, -1.3, 9.2, 16, 'feliz'); S.abuela.pose({ armL: [62 + Math.sin(u * 9) * 9, -12], armR: [62 - Math.sin(u * 9) * 9, -12], head: [10, 0, 0] }); pon(S.sticky, 2.3, 8.8, -14, 'feliz'); S.sticky.pose({ armL: [20, 0], armR: [84, -30], head: [6, -14, 0] }) } },
    { on: 'Usó', luz: 'dia', alcance: 55, cam: { de: [0.6, 4.4, 29], a: [0.5, 5, 26], mira: [0, 8, 0], fov: 46 }, sfx: { s: 'angel', gain: -8 },
      haz(S, u) { S.ovi.visible = true; S.ovi.rotation.x = u * 0.3; S.R.pon({ pos: [0, 0, -6], cabeza: [0, 14.4, 0.6], mira: [0, 6, 18], t: u, azul: true, feliz: 1, ojos: 0.8, inclina: 4 }); pon(S.abuela, -2.2, 12, 8, 'feliz'); S.abuela.pose({ armL: [150, 8], armR: [150, 8] }); pon(S.sticky, 1.0, 12, -6, 'feliz'); S.sticky.pose({ armR: [20, 0], armL: [150, 8 + Math.sin(u * 9) * 10] }) } }] },
  { color: NAR, tomas: [   // Ahora duerme detrás de la colina, calientito, y ya no estornuda.
    { luz: 'tarde', alcance: 60, cam: { de: [CX - 5, 8, 30], a: [CX - 2, 6.4, 22], mira: [CX + 0.6, 5, -16], fov: 44 }, sfx: { s: 'ronquido', t: 0.8, gain: -8 }, haz(S, u) { duerme(S, u); pon(S.sticky, CX - 3.2, 6, 170, 'calma'); pon(S.abuela, CX - 5.8, 6.4, 165, 'calma') } },
    { on: 'calientito', luz: 'tarde', cam: { de: [CX + 1.4, 5, -1], a: [CX + 1.2, 5, -3], mira: [CX + 0.8, 5, -15], fov: 40 }, haz(S, u) { duerme(S, u + 2); S.frente = [CX + 4, 9, -6, 9] } }] },
  { color: NAR, tomas: [   // Pero anoche, alguien estornudó.
    { luz: 'noche', alcance: 60, cam: { de: [CX + 0.6, 5.2, 12], a: [CX + 0.6, 5.2, 0], mira: [CX + 0.8, 5.6, -15], fov: 42, lineal: 1 }, sfx: [{ s: 'viento', gain: -8 }, { s: 'estornudo_gigante', t: 2.0, gain: 0 }], haz(S, u) { duerme(S, u, u < 2.2 ? 0 : 1); S.frente = [CX + 4, 9, -5, 9] } }] },
  { color: NAR, tomas: [   // Y no fue él.
    { luz: 'noche', alcance: 60, cam: { de: [CX + 2, 4.6, 33], a: [CX + 1.6, 5, 30], mira: [CX, 15, -30], fov: 50, lineal: 1 }, sfx: [{ s: 'boom_grave', t: 0.1, gain: 0 }, { s: 'riser', gain: -8 }],
      haz(S, u) { duerme(S, u, 1); S.N.flota(u, NOCHE, 0.4, [CX, 0, 0]); pon(S.sticky, CX + 1.4, 19, 180, 'terror'); const k = cl((u - 0.1) / 0.12) * (0.85 + 0.15 * Math.sin(u * 9)); S.G.visible = true; S.G.position.set(CX - 2, 36, -92); S.G.children[1].material.opacity = k; S.G.children[0].material.color.setRGB(0.02 + 1.3 * k, 0.02 + 0.2 * k, 0.05 + 0.1 * k) } }] },
  { color: NAR, tomas: [   // Y tú... cuando lo escuchaste, ¿qué dijiste?
    { luz: 'noche', cam: { de: [CX + 0.4, 4.7, 20.4], a: [CX + 0.3, 4.7, 18.8], mira: [CX, 4.8, 11], fov: 40 }, sfx: { s: 'latido', gain: -2 },
      haz(S, u) { pon(S.sticky, CX, 12, 0, 'sospecha'); S.sticky.pose({ armR: [84 * suave((u - 0.1) / 0.3), 0], head: [0, 0, 5] }); S.frente = [CX + 3, 7, 17, 9] } },
    { on: 'qué', luz: 'noche', cam: { de: [CX, 4.65, 18.6], a: [CX, 4.65, 17.4], mira: [CX, 4.55, 11], fov: 36, frena: 1 }, sfx: { s: 'corte_seco', t: 0.75, gain: 0 },
      haz(S, u) { pon(S.sticky, CX, 12, 0, u < 0.8 ? 'miedo' : 'terror'); S.frente = u < 0.8 ? [CX + 3, 7, 16, 9] : [CX - 1, 5, 18, 12, '#ff3018'] } }] },
  { color: RJ, tomas: [   // Gracias.
    { luz: 'bruma_roja', cam: { de: [CX, 8, 18], a: [CX, 8, 14], mira: [CX, 8, 4], fov: 44, frena: 1 }, sfx: [{ s: 'boom_grave', gain: 0 }, { s: 'risa_eco', t: 0.9, gain: -8 }],
      haz(S, u, p, env) { S.N.flota(u, ROJA, 0.4, [CX, 0, 0]); S.R.pon({ pos: [CX, 0, -9], cabeza: [CX, 8, 4], mira: [CX, 7.8, 20], t: u, nariz: 1, ojos: 1, feliz: 0.3, boca: boca(env) * 1.4, bufandas: 0, inclina: 14, ladeo: -8 }) } }] },
  { color: NAR, tomas: [   // Cierre fijo
    { luz: 'dia', cierre: 1, cam: { de: [0.2, 4.6, 24], a: [0.1, 4.5, 21.6], mira: [0, 3.7, 9], fov: 38, frena: 1 }, sfx: { s: 'pop_drive', gain: -4 },
      haz(S, u) { vecinos(S, u + 2); pon(S.v[0], 0, 9.4, 0, u < 2.4 ? 'asombro' : 'feliz'); const k = suave((u - 2.4) / 0.4); S.v[0].pose({ armL: [mez(10, 150, k), 8], armR: [mez(14, 150, k), 8], head: [4, Math.sin(u * 2) * 8, 6] }) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric', 'ground'])
    const S = { L: luces(scene), C: calle(), R: resfriado(), B: rafaga(), N: neblina(), H: cuarto(), K: centro(), M: boda(), O: colina() }, LANA = ['#b8473f', '#d9a441', '#3f7f9c', '#6f9a5a', '#a0627e'], az = M('#2a7af2', { tex: 'fabric', liso: 1, rug: 1 }), a2 = M('#1f62cc', { tex: 'fabric', liso: 1, rug: 1 })
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.abuela = Classic({ name: 'abuela', skin: '#f4f4f4', skinKeep: true, body: 'girl', scale: 0.9, hair: { style: 'bun', color: '#b9bcc6' }, top: { kind: 'sweater', color: '#a86fb0' }, pants: { kind: 'skirt', color: '#5c4a7a', shoes: '#ff8ab8' } }); S.abuela.piel = '#f4f4f4'
    const cu = S.abuela.parts.torso.parent, de = M('#fff3d6', { rug: 1 }); caja(cu, 1.3, 1.25, 0.08, de, 0, 0.3, 0.56); caja(cu, 1.6, 1.3, 0.08, de, 0, -0.95, 0.6); caja(cu, 0.8, 0.5, 0.06, M('#ff9ab8', { rug: 1 }), 0, -0.55, 0.66)   // delantal
    S.pan = pan(); S.abuela.parts.head.parent.add(S.pan)
    const libres = Array.from({ length: 90 }, (_, i) => i + 11).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 5).map((q) => someone(q)); S.p = libres.slice(5, 10).map((q) => someone(q))
    S.novia = Classic({ name: 'novia', skin: '#f5d0a9', body: 'girl', hair: { style: 'long', color: '#5a3420' }, top: { kind: 'blouse', color: '#ffffff' }, pants: { kind: 'skirt', color: '#ffffff', shoes: '#ffffff' }, wear: [['flower', '#ffffff']] }); S.novio = Classic({ name: 'novio', skin: '#eabf96', skinKeep: true, hair: { style: 'slick', color: '#2a1c16' }, top: { kind: 'suit', color: '#34507c', tie: '#ffffff' }, pants: { kind: 'plain', color: '#2a4068' } })
    const ve = new T.Mesh(new T.ConeGeometry(1.15, 2.7, 28, 1, true, 1.7, 2.9), M('#ffffff', { vidrio: 0.55, lado: 1, rug: 1 })); ve.position.set(0, -0.1, -0.15); S.novia.parts.head.parent.add(ve)
    S.todos = [S.sticky, S.abuela, S.novia, S.novio, ...S.v, ...S.p]; for (const c of S.todos) scene.add(c.root)
    S.pg = S.p.map((c) => gris(c)); S.ga = gris(S.abuela, 5); S.cuelga = S.p.map((c, i) => { const g = puesta(LANA[i]); c.parts.torso.parent.add(g); return g })
    S.copas = [copa(), copa(), copa()]; S.som = ['#2b2f3c', '#8a5a36', '#7a2f3a', '#3f5a4a'].map((c, i) => sombrero(c, 0.7 + (i % 3) * 0.2)); S.te = ['#6f4840', '#5d6473', '#4f5d56'].map(techo); S.mon = moneda(0.95); S.buf = bufanda('#b8473f', 4.6); S.bufs = LANA.map((c) => bufanda(c))
    S.bolso = new T.Group(); caja(S.bolso, 0.5, 0.9, 1.3, M('#b5482f', { tex: 'fabric', liso: 1 }), 0, -0.9, 0); caja(S.bolso, 0.1, 0.35, 0.8, M('#5a2a1c'), 0, 0, 0)
    S.tej = new T.Group(); for (let i = 0; i < 16; i++) caja(S.tej, 1.5, 0.26, 1.0, i % 2 ? az : a2, -0.9, Math.max(0.05, 2.5 - i * 0.2), 10.7 + i * 0.16).rotation.x = 0.5
    for (const [x, z, R] of [[4.2, 6, 1.5], [-4.4, 6.6, 1.7], [-5.6, 9.4, 1.1], [0.9, 11.2, 0.5]]) { const o = ovillo(R); o.position.set(x, R, z); S.tej.add(o) }
    S.ovi = ovillo(2.6); S.ovi.position.set(5.6, 2.6, 7)
    S.G = new T.Group(); { const h = new T.Sprite(S.R.halo.clone()); h.scale.setScalar(78); S.G.add(new T.Mesh(new T.SphereGeometry(8, 40, 30), new T.MeshBasicMaterial({ fog: false })), h) }
    S.H.root.position.set(X, 0, 0); S.K.root.position.set(X, 0, KZ); S.O.root.position.set(CX, 0, 0); S.M.root.position.set(0, 0, 5.4)
    const atras = new T.Group(); [[-13, 0], [2, 5], [17, 9]].forEach(([x, k]) => { const h = casa(k); h.position.set(X + x, 0, -46); atras.add(h) }); fundir(atras)
    S.cosas = [S.R.root, S.B.root, S.N.root, S.M.root, S.mon, S.buf, S.tej, S.ovi, S.G, ...S.som, ...S.te, ...S.bufs]
    scene.add(S.C.root, S.H.root, S.K.root, S.O.root, atras, ...S.cosas); S.cosas.push(S.pan, S.bolso, ...S.copas, ...S.cuelga); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.frente = null; S.H.lampara(0); S.H.cortina(0.1); S.H.puerta(0); S.H.cobija(false); S.K.tabla(0); S.ga(0); for (const g of S.pg) g(0)
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    S.luz = ponerLuz(S.L, scene, camera, typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia', [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { state: S, ctx, W, H } = env
    if (S.q?.toma.cierre) { const v = new T.Vector3(0, 5.6, 9.4).project(S.cam); qm.draw(ctx, { W, H, te: S.q.u, at: [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H], up: 190 }); cc.draw(ctx, { W, H, te: S.q.u - 0.4 < 0 ? 0 : S.q.u - 0.4, to: 1500, label: 'comentarios' }) }
    subtitulo(env, lineas[env.index].color)
  },
}
