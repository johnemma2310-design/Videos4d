// Capítulo 12: NUNCA DIGAS TU NOMBRE DESPUÉS DE LAS 9!!! (motor de cine, ver cine/nucleo.js)
// Reglas del CEO: gancho en el segundo 0 (SFX seco, cámara en movimiento, 4 palabras grandes) y corte seco al final.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, mez3, fundir, M, caja } from '../cine/nucleo.js'
import { llamador } from '../cine/llamador.js'
import { calle, casa } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { neblina, pan } from '../cine/utileria.js'
import { gafete, rotulo, cuaderno, mochila, vidrio, farolillo, silbato, bigote } from '../cine/nombres.js'
import { cara } from '../cine/caras.js'

// [CAMEO GANADOR DE EL RELOJERO]: apodo del comentario ganador (sale en un cartelito sobre el sereno). Vacío = sin cartel.
const CAMEO = ''
const NAR = '#ffffff', LU = '#ffb3d9', SE = '#ffe27a', MO = '#ff5a3c', MA = '#d9b3ff', NOCHE = '#31406a'
const X = 150   // el cuarto de Sticky está en (X, 0); la calle en el origen; la torre del reloj en z -132
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.2 + 0.5 * Math.abs(Math.sin((env.raw - w.start) * 9)) : 0.02 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const tapaBoca = (c, k = 1, extra = {}) => c.pose({ armL: [150 * k, -50 * k], armR: [150 * k, -50 * k], ...extra })
const enCama = (c, x, y, z, k, f, e = 1) => { const a = -Math.PI / 2 * (1 - k), h = 2 * e; pon(c, x, z, 0, f); c.root.rotation.x = a; c.root.position.set(x, y - h * Math.cos(a), z - h * Math.sin(a)); c.pose({ armL: [k * 30, 5], armR: [k * 30, 5], legL: [k * 90], legR: [k * 90], head: [0, 0, 0] }) }
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true }
const apodos = (S) => S.gaf.forEach((g) => (g.visible = true))
/** El Que Te Llama camina por la calle hacia +z (o hacia donde diga giro). */
const camina = (S, x, z0, v, u, o = {}) => S.Q.pon({ pos: [x, 0, z0 + v * u], t: u, paso: u * 2.2, ojos: 0.7, ...o })
/** En la ventana del cuarto, del lado de afuera. */
const ventana = (S, u, o = {}) => S.Q.pon({ pos: [X + 1.6, 0, -19], cabeza: [X + 1.6, 7.0, -11.6], mira: [X - 2, 4.2, 3], t: u, ojos: 0.9, inclina: 8, ...o })
const cuartoNoche = (S) => { S.H.lampara(0.55); S.H.cortina(0.25); S.H.cobija(true); S.mo.visible = true }
const lunaDuerme = (S, k = 0, f = 'dormido') => enCama(S.lunaP, X - 6, 2.2, -3.7, k, f, 0.8)
const vecinos = (S, t, f = 'calma') => { anda(S.v[0], 9.2, -4, 2.6, t, 0, f); anda(S.v[1], -9.4, 16, 2.4, t, 180, f, 2); anda(S.v[2], 8.9, -24, 2.5, t, 0, f, 1); anda(S.v[3], 9.8, 26, 2.2, t, 180, f, 3); anda(S.v[4], -9.2, -16, 2.6, t, 0, f, 4) }
const TORRE = [0, 48, -124.8]
const torre = { luz: 'noche', alcance: 60, cam: { de: [3, 30, -88], a: [1.5, 36, -96], mira: [0, 47, -126], fov: 30 } }

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, después de las nueve... nunca digas tu nombre.
    { luz: 'noche', alcance: 70, cam: { de: [1.5, 5, 46], a: [0.6, 6.5, 26], mira: [0, 11, -20], miraA: [0, 12, -12], fov: 46, lineal: 1 }, sfx: [{ s: 'corte_seco', t: 0, gain: 0 }, { s: 'campana', t: 0.02, gain: -6 }, { s: 'whoosh_drive', t: 0.05, gain: -6 }],
      haz(S, u) { S.N.flota(u, NOCHE, 0.35, [0, 0, -10]); camina(S, 0.5, -24, 1.6, u, { ojos: 1 }); anda(S.v[1], -9.2, 2, 3.4, u, 180, 'terror') } },
    { on: 'nunca', luz: 'noche', alcance: 60, cam: { de: [0.4, 4.7, 17.4], a: [0.2, 4.6, 15.6], mira: [0, 4.6, 8], fov: 36, foco: 7.4 }, sfx: { s: 'latido', gain: -3 },
      haz(S, u) { pon(S.sticky, 0, 9, 0, 'terror'); tapaBoca(S.sticky, suave(u / 0.25), { head: [0, Math.sin(u * 7) * 6, 0] }); S.frente = [2, 7, 16, 10]; S.Q.pon({ pos: [-2, 0, -8], cabeza: [-1.2, 15.6, -4], mira: [0, 5, 10], t: u, ojos: 1, inclina: 6 }) } }] },
  { color: NAR, tomas: [   // Porque algo en la calle colecciona nombres.
    { luz: 'noche', alcance: 70, cam: { de: [-4, 2.4, 30], a: [-3.4, 2.6, 27], mira: [0, 9, -6], fov: 50 }, sfx: { s: 'pasos', gain: -8 },
      haz(S, u) { S.N.flota(u + 3, NOCHE, 0.35, [0, 0, -14]); S.Q.pon({ pos: [1.2, 0, -12 + u * 1.3], giro: 180, t: u, paso: u * 2.2, ojos: 0.5 }) } },
    { on: 'colecciona', luz: 'noche', cam: { de: [3.4, 8.6, 6.2], a: [2.4, 9.2, 5.6], mira: [0, 8.6, -0.4], fov: 40, foco: 6 }, sfx: { s: 'papel', gain: -6 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -2], giro: 0, t: u + 3, ojos: 0.5, manoD: [3.2, 8.4, 0.4], abre: 0.6 }); S.frente = [4, 10, 6, 8] } }] },
  { color: NAR, tomas: [   // Le dicen El Que Te Llama.
    { luz: 'noche', alcance: 50, cam: { de: [0.2, 12.6, 15], a: [0.1, 14.6, 10.5], mira: [0, 17.6, 0], fov: 40, frena: 1 }, sfx: [{ s: 'boom_grave', t: 0.55, gain: -4 }, { s: 'riser', gain: -12 }],
      haz(S, u) { S.N.flota(u + 6, NOCHE, 0.3, [0, 0, -18]); S.Q.pon({ pos: [0, 0, -3], cabeza: [0, 17.8, 0.4], mira: [0, 15, 14], t: u, ojos: u < 0.5 ? 0.05 : 1.1, boca: 0.05, ladeo: 8 * suave(u / 1) }); S.frente = [0, 14, 9, 10, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // Su abrigo está lleno de etiquetas, y cada una es el nombre de alguien.
    { luz: 'noche', alcance: 50, cam: { de: [-7, 4, 9], a: [-2, 11.5, 9.5], mira: [-1, 4.5, 0], miraA: [0, 11, 0], fov: 46, lineal: 1 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -2], t: u, ojos: 0.6 }); S.frente = [-3, 9, 8, 12] } },
    { on: 'cada', luz: 'noche', cam: { de: [2.6, 7.4, 14], a: [2.2, 7.3, 12.8], mira: [0.4, 6.8, 0], fov: 30, foco: 12 }, sfx: { s: 'tiza', gain: -10 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -2], t: u + 3, ojos: 0.6 }); S.frente = [2, 8, 6, 10] } }] },
  { color: NAR, tomas: [   // Si dices el tuyo, lo escucha... y lo cose a su abrigo.
    { luz: 'noche', alcance: 60, cam: { de: [10, 7, 28], a: [9, 7.2, 26.5], mira: [0, 8, 2], fov: 44 },
      haz(S, u, p, env) { pon(S.v[0], 1.4, 9, -170, 'normal'); if (u < 1.0) dice(S.v[0], 'normal', env); S.v[0].pose({ armR: [30 + 50 * suave(u / 0.4), -10] }); S.Q.pon({ pos: [-1, 0, -6], cabeza: [-0.2, 16 - 4 * suave((u - 0.9) / 0.7), -1 + 3 * suave((u - 0.9) / 0.7)], mira: [1.4, 4, 9], t: u, ojos: u > 0.9 ? 1 : 0.4, bocas: u > 0.9 ? 0.6 : 0, inclina: 10 * suave((u - 0.9) / 0.7) }) } },
    { on: 'cose', luz: 'noche', cam: { de: [3.6, 9.2, 7.6], a: [3.2, 9.3, 6.6], mira: [0.4, 9.0, 1.2], fov: 38, foco: 6.4 }, sfx: [{ s: 'tiza', t: 0.1, gain: -8 }, { s: 'tiza', t: 0.55, gain: -8 }],
      haz(S, u) { const k = Math.sin(u * 9) * 0.35; S.Q.pon({ pos: [0, 0, -2], t: u, ojos: 0.8, etiquetas: mez(0.9, 1, cl(u / 1.4)), manoD: [1.5 + k, 9.6 - k, -0.2], manoI: [-1.2, 8.8, 0.6], abre: 0.3 }); S.frente = [3, 11, 6, 10] } }] },
  { color: NAR, tomas: [   // Y desde ese momento, nadie recuerda cómo te llamas. Ni tú.
    { luz: 'noche', alcance: 50, cam: { de: [-2, 4.6, 22], a: [-1, 4.6, 20], mira: [0, 4, 8], fov: 44 },
      haz(S, u) { pon(S.v[0], 0.2, 9, 20, 'asombro'); S.v[0].pose({ armL: [40, 10], armR: [40, -10], head: [0, -30 + 60 * suave((u - 0.8) / 0.8), 0] }); anda(S.v[1], -3.2, 4, 2.2, u, 180, 'normal', 1); cabeza(S.v[1], 0, 20); anda(S.v[2], 3.4, 4, 1.9, u, 180, 'normal'); S.frente = [2, 7, 16, 8] } },
    { on: 'Ni', luz: 'noche', cam: { de: [0.2, 4.7, 16.6], a: [0.15, 4.7, 15.4], mira: [0, 4.5, 8], fov: 36, foco: 7 }, sfx: { s: 'confundido_reverb', gain: -10 },
      haz(S, u) { pon(S.v[0], 0, 9, 0, 'miedo'); S.v[0].pose({ armR: [150, 30], head: [0, 0, 10 * Math.sin(u * 3)] }); S.frente = [2, 7, 16, 9] } }] },
  { color: NAR, tomas: [   // Por eso, de noche, aquí todos usan apodos. El panadero es Bigote. La maestra es Tiza.
    { luz: 'noche', alcance: 60, cam: { de: [0.6, 5.2, 29], a: [0.4, 5, 27.4], mira: [0, 4.2, 12], fov: 40 }, sfx: { s: 'pop', t: 1.4, gain: -8 },
      haz(S, u) { apodos(S); [[-2.8, 0], [0, 1.2], [2.8, 0.4]].forEach(([x, f], i) => anda(S.v[i], x, 10 + i * 0.6, 1.1, u, 0, 'feliz', f)); S.frente = [0, 7, 22, 10] } },
    { on: 'panadero', luz: 'noche', cam: { de: [-6.6, 4.8, -27], a: [-6.6, 4.8, -28.4], mira: [-9.6, 4.6, -36], fov: 40 }, sfx: { s: 'boing', t: 0.9, gain: -10 },
      haz(S, u) { apodos(S); pon(S.panad, -9.6, -36, 30, 'feliz'); S.panad.pose({ armR: [120 + 20 * Math.sin(u * 8), -20], armL: [50, 0] }); lleva(S.panad, 'L', S.pan, -1.5, 0.4); S.frente = [-6, 7, -30, 10] } },
    { on: 'maestra', luz: 'noche', cam: { de: [6.4, 4.8, -40], a: [6.4, 4.8, -41.4], mira: [9.4, 4.6, -49], fov: 40 }, sfx: { s: 'tiza', t: 0.4, gain: -8 },
      haz(S, u) { apodos(S); pon(S.maes, 9.4, -49, -30, 'calma'); S.maes.pose({ armR: [100 + 10 * Math.sin(u * 6), 10] }); lleva(S.maes, 'R', S.tiza, -1.5, 0.2); S.frente = [6, 7, -43, 10] } }] },
  { color: NAR, tomas: [   // Y el bebé de la casa azul se llama Bolita.
    { luz: 'noche', alcance: 50, cam: { de: [-5, 4.4, -90], a: [-8.4, 3.2, -92.4], mira: [-15, 2.4, -95.6], fov: 42 }, sfx: { s: 'pato_juguete', t: 1.2, gain: -10 },
      haz(S, u) { apodos(S); pon(S.bebe, -14.6, -95.6, 90, 'feliz', 0); S.bebe.pose({ armR: [150 + 20 * Math.sin(u * 9), -10], armL: [20, 6] }); S.frente = [-11, 5, -94, 10] } }] },
  { color: NAR, tomas: [   // A las nueve, el sereno pasa gritando:
    { ...torre, sfx: { s: 'campana', gain: -6 }, haz(S) { S.man.visible = true } },
    { on: 'sereno', luz: 'noche', alcance: 50, cam: { de: [-2, 5, 24], a: [-1.5, 5, 21.5], mira: [0, 4.5, 9], fov: 40 }, sfx: { s: 'pasos', gain: -6 },
      haz(S, u) { anda(S.ser, 0, 6, 2.2, u, 0, 'decidido'); S.ser.pose({ armR: [70, -8] }); lleva(S.ser, 'R', S.far, -1.6, 0.2); S.far.luz(1) } }] },
  { color: SE, tomas: [   // ¡Apodos, apodos! ¡Ya son las nueve!   [CAMEO GANADOR DE EL RELOJERO]
    { luz: 'noche', alcance: 40, cam: { de: [0.6, 5.2, 21], a: [0.4, 5.0, 18.6], mira: [0, 4.8, 9], fov: 38 }, sfx: { s: 'silbato_juguete', gain: -9 },
      haz(S, u, p, env) { pon(S.ser, 0, 10, 0, 'grito'); dice(S.ser, 'grito', env); S.ser.pose({ armR: [150, -14], armL: [100 + 25 * Math.sin(u * 5), 30], head: [-8, 0, 0] }); lleva(S.ser, 'R', S.far, -1.6, 0.2); S.far.luz(1); S.cam12 = 'sereno'; anda(S.v[2], -9, 2, 2.4, u, 180, 'miedo') } }] },
  { color: NAR, tomas: [   // Esa noche, mi amiga Luna se quedó a dormir en mi casa.
    { luz: 'interior', alcance: 30, cam: { de: [X + 2, 6, 17], a: [X + 1, 5.6, 14.5], mira: [X - 2, 3.6, -3], fov: 46 }, sfx: { s: 'puerta', gain: -10 },
      haz(S, u) { cuartoNoche(S); S.H.cobija(false); pon(S.lunaP, X - 3.4, -1.2, 20, 'feliz'); S.lunaP.pose({ armR: [130 + 25 * Math.sin(u * 8), -10] }); pon(S.sticky, X + 2.6, 1.6, -40, 'feliz'); S.frente = [X, 7, 8, 10] } }] },
  { color: NAR, tomas: [   // Le dije: buenas noches, Luna.
    { luz: 'interior', alcance: 30, cam: { de: [X - 3.2, 7.6, 10.4], a: [X - 3.3, 7.4, 9.6], mira: [X - 4.2, 2.8, -2.6], fov: 46 },
      haz(S, u, p, env) { cuartoNoche(S); lunaDuerme(S, 0.15, 'calma'); pon(S.sticky, X - 2.2, -0.6, -100, 'calma'); if (u > 0.4) dice(S.sticky, 'calma', env); S.sticky.pose({ armR: [70 + 15 * Math.sin(u * 7), -6], head: [10, 0, 0] }); S.frente = [X - 1, 7, 4, 10] } }] },
  { color: NAR, tomas: [   // Y el reloj de la plaza... ya había dado las nueve.
    { ...torre, cam: { de: [2, 34, -92], a: [1, 40, -102], mira: [0, 47, -126], fov: 26 }, sfx: [{ s: 'reloj_tictac', gain: -8 }, { s: 'campana', t: 1.3, gain: -4 }], haz(S) { S.man.visible = true } },
    { on: 'nueve', luz: 'interior', alcance: 30, cam: { de: [X - 1.6, 4.8, 9.6], a: [X - 1.5, 4.8, 8.6], mira: [X - 2.2, 4.4, 0.2], fov: 38, frena: 1 }, sfx: { s: 'latido', gain: -4 },
      haz(S) { cuartoNoche(S); lunaDuerme(S); pon(S.sticky, X - 2.2, 0.2, 0, 'terror'); tapaBoca(S.sticky, 1); S.frente = [X - 1, 7, 6, 12] } }] },
  { color: NAR, tomas: [   // Alguien tocó la ventana.
    { luz: 'interior', alcance: 30, cam: { de: [X + 2.2, 6, 4.5], a: [X + 2.3, 6, 3.2], mira: [X + 2.5, 5.8, -8], fov: 44 }, sfx: [{ s: 'golpe', t: 0.1, gain: -8 }, { s: 'golpe', t: 0.42, gain: -8 }, { s: 'golpe', t: 0.74, gain: -8 }],
      haz(S, u) { cuartoNoche(S); const g = [0.1, 0.42, 0.74].some((q) => u > q && u < q + 0.12) ? 0 : 0.35; ventana(S, u, { manoD: [X + 3.4, 5.2, -10.75 - g], abre: 1, ojos: 0.3 }) } }] },
  { color: MA, tomas: [   // Hija... ¿cómo te llamas?   (la voz de la mamá sale de las bocas del cuello)
    { luz: 'interior', alcance: 30, cam: { de: [X - 1, 5.6, 6], a: [X - 0.4, 5.6, 4.6], mira: [X + 1.8, 6.2, -9], fov: 42 }, sfx: { s: 'riser', gain: -12 },
      haz(S, u, p, env) { cuartoNoche(S); lunaDuerme(S, suave(u / 0.8), u < 0.7 ? 'dormido' : 'asombro'); ventana(S, u, { bocas: boca(env) * 1.4, ojos: 1, ladeo: 12 }); S.frente = [X - 2, 6, 3, 10] } },
    { on: 'cómo', luz: 'interior', alcance: 30, cam: { de: [X + 1.7, 7.1, -4.2], a: [X + 1.65, 7.05, -4.9], mira: [X + 1.6, 6.8, -11.6], fov: 42 },
      haz(S, u, p, env) { cuartoNoche(S); S.H.cortina(0.1); ventana(S, u + 1, { bocas: boca(env) * 1.5, ojos: 1, ladeo: 18 }); S.frente = [X + 1.6, 8, -6, 10, '#ffd2a0'] } }] },
  { color: NAR, tomas: [   // Le tapé la boca a Luna y grité:
    { luz: 'interior', alcance: 30, cam: { de: [X - 7.8, 5.2, 5.2], a: [X - 7.6, 5.0, 4.4], mira: [X - 5.2, 3.6, -2.4], fov: 44 }, sfx: { s: 'whoosh_drive', gain: -8 },
      haz(S, u, p, env) { cuartoNoche(S); enCama(S.lunaP, X - 6, 2.3, -3.7, 1, u < 0.3 ? 'asombro' : 'terror', 0.8); if (u < 0.3) dice(S.lunaP, 'asombro', env); const k = suave(u / 0.35); pon(S.sticky, mez(X - 1.6, X - 4.4, k), mez(0.2, -1.4, k), -125, 'terror'); S.sticky.pose({ armR: [mez(20, 95, k), 0], armL: [mez(20, 95, k), -10] }); S.frente = [X - 2, 7, 4, 12] } }] },
  { color: '#7fc8ff', tomas: [   // ¡Se llama Pecas!
    { luz: 'interior', alcance: 30, cam: { de: [X + 2, 5.6, -5.2], a: [X + 1.7, 5.5, -4.9], mira: [X - 4.4, 4.2, -1.4], fov: 44 }, sfx: { s: 'corte_seco', gain: -6 },
      haz(S, u, p, env) { cuartoNoche(S); enCama(S.lunaP, X - 6, 2.3, -3.7, 1, 'terror', 0.8); pon(S.sticky, X - 4.4, -1.4, 125, 'grito'); dice(S.sticky, 'grito', env); S.sticky.pose({ armL: [95, -10], armR: [60, -30], head: [-10, 30, 0] }); S.frente = [X - 1, 7, 4, 12] } }] },
  { color: NAR, tomas: [   // La voz se calló. Pero en el vidrio, una aguja empezó a escribir.
    { luz: 'interior', alcance: 30, cam: { de: [X + 1.7, 7.0, -4.4], a: [X + 1.7, 7.0, -4.9], mira: [X + 1.6, 6.8, -11.6], fov: 42 }, sfx: { s: 'silencio_incomodo', gain: -14 },
      haz(S, u) { cuartoNoche(S); S.H.cortina(0.1); ventana(S, u, { bocas: 0, ojos: 1, ladeo: 18 - 10 * suave(u / 1) }) } },
    { on: 'vidrio', luz: 'interior', alcance: 30, cam: { de: [X + 2.4, 5.9, -3.2], a: [X + 2.5, 5.9, -4.0], mira: [X + 2.5, 5.9, -8], fov: 46 }, sfx: { s: 'tiza', t: 0.9, gain: -6 },
      haz(S, u) { cuartoNoche(S); S.H.cortina(0.1); S.vid.visible = true; const k = cl((u - 0.8) / 1.4) * 0.6; S.vid.escribe('LUN', k); const P = S.vid.localToWorld(S.vid.punto('LUN', k)); ventana(S, u + 2, { ojos: 0.8, manoD: [P.x + 0.4, P.y - 0.5, P.z - 3.05 + (u < 0.8 ? -0.5 : 0)], abre: 1 }) } }] },
  { color: NAR, tomas: [   // Una ele. Una u. Una ene...
    { luz: 'interior', alcance: 30, cam: { de: [X + 2.5, 5.9, -3.4], a: [X + 2.5, 5.9, -4.6], mira: [X + 2.5, 5.9, -8], fov: 46 }, sfx: [{ s: 'tiza', t: 0.05, gain: -6 }, { s: 'tiza', t: 1.05, gain: -6 }, { s: 'tiza', t: 2.05, gain: -6 }],
      haz(S, u) { cuartoNoche(S); S.H.cortina(0.1); S.vid.visible = true; const k = Math.min(3, 0.6 + u * 0.95); S.vid.escribe('LUN', k); const P = S.vid.localToWorld(S.vid.punto('LUN', Math.min(2.999, k))); ventana(S, u + 3, { ojos: 0.8, manoD: [P.x + 0.4, P.y - 0.5, P.z - 3.05], abre: 1 }) } }] },
  { color: NAR, tomas: [   // Ya la tenía. Por lo que yo dije.
    { luz: 'interior', alcance: 30, cam: { de: [X + 2.5, 5.9, -2.4], a: [X + 2.5, 5.9, -3.2], mira: [X + 2.5, 5.9, -8], fov: 48 }, sfx: { s: 'boom_grave', gain: -6 },
      haz(S, u) { cuartoNoche(S); S.H.cortina(0.1); S.vid.visible = true; S.vid.escribe('LUN', 3); const k = suave(u / 1.2); ventana(S, u + 6, { ojos: 1 - k, cabeza: [X + 1.6, 7.0 + k * 3, -11.6 - k * 4], etiquetas: 1 }) } },
    { on: 'Por', luz: 'interior', alcance: 30, cam: { de: [X - 1.6, 4.75, 8.6], a: [X - 1.6, 4.75, 7.8], mira: [X - 1.8, 4.5, 0.2], fov: 36, foco: 7.4 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { cuartoNoche(S); lunaDuerme(S, 0.4, 'triste'); pon(S.sticky, X - 1.8, 0.4, 0, u < 0.5 ? 'miedo' : 'llanto'); S.sticky.pose({ armL: [40, 10], armR: [40, -10], head: [12, 0, 0] }); S.frente = [X, 7, 7, 12] } }] },
  { color: NAR, tomas: [   // En la mañana, su nombre ya no estaba en su cuaderno. Ni en su mochila.
    { luz: 'dia', alcance: 30, cam: { de: [X - 5.6, 5.4, 2], a: [X - 5.8, 4.9, 1], mira: [X - 5.9, 1.8, -2.2], fov: 40 }, sfx: { s: 'borrador', t: 0.6, gain: -6 },
      haz(S, u) { S.H.cortina(0); S.cua.visible = true; S.cua.borra(suave((u - 1.0) / 1.8)) } },
    { on: 'Ni', luz: 'dia', alcance: 30, cam: { de: [X + 3.4, 2.4, -0.2], a: [X + 3.4, 2.4, -0.9], mira: [X + 3.2, 1.6, -5], fov: 40 }, sfx: { s: 'borrador', t: 0.3, gain: -6 },
      haz(S, u) { S.H.cortina(0); S.moc.visible = true; S.moc.borra(suave((u - 0.2) / 0.9)) } }] },
  { color: LU, tomas: [   // Sticky... ¿cómo me llamo?
    { luz: 'dia', alcance: 30, cam: { de: [X - 5.4, 5.0, 6.2], a: [X - 5.6, 5.0, 5.4], mira: [X - 6, 4.2, -1.6], fov: 38 }, sfx: { s: 'triste', gain: -12 },
      haz(S, u, p, env) { S.H.cortina(0); S.H.cobija(true); enCama(S.lunaP, X - 6, 2.3, -3.7, 1, 'llanto', 0.8); dice(S.lunaP, 'llanto', env); S.lunaP.pose({ armL: [60, 10], armR: [60, -10], head: [-6, 0, 6] }); S.frente = [X - 4, 7, 3, 9] } }] },
  { color: NAR, tomas: [   // Esa noche salí a la calle. Y a las nueve en punto, dije mi nombre. El de verdad.
    { luz: 'noche', alcance: 60, cam: { de: [3, 4, 32], a: [2, 4.2, 28], mira: [0, 4, 8], fov: 44 }, sfx: { s: 'pasos', gain: -6 },
      haz(S, u) { S.N.flota(u, NOCHE, 0.3, [0, 0, -16]); anda(S.sticky, 0, 20, 2.2, u, 180, 'decidido') } },
    { on: 'nueve', ...torre, cam: { de: [-2, 33, -94], a: [-1, 38, -101], mira: [0, 47, -126], fov: 28 }, sfx: { s: 'campana', gain: -4 }, haz(S) { S.man.visible = true } },
    { on: 'dije', luz: 'noche', alcance: 40, cam: { de: [0.3, 5, 21], a: [0.2, 4.9, 19.4], mira: [0, 4.8, 9], fov: 38 }, sfx: { s: 'riser', gain: -12 },
      haz(S, u, p, env) { S.N.flota(u + 4, NOCHE, 0.3, [0, 0, -16]); pon(S.sticky, 0, 10, 0, 'decidido'); dice(S.sticky, 'decidido', env); S.sticky.pose({ armL: [150, -50], armR: [150, -50], head: [-12, 0, 0] }); S.frente = [2, 7, 17, 10] } }] },
  { color: NAR, tomas: [   // Llegó sin hacer ruido. Sus agujas me tocaron la bufanda.
    { luz: 'noche', alcance: 50, cam: { de: [0.6, 5.6, 26], a: [0.5, 5.8, 23], mira: [0, 9, 0], fov: 44 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { const k = suave(u / 1.6); S.N.flota(u + 6, NOCHE, 0.45, [0, 0, -16]); pon(S.sticky, 0, 10, 0, 'calma'); S.Q.pon({ pos: [0, 0, mez(-14, -0.5, k)], t: u, paso: u * 2, ojos: 0.9, cabeza: [0, mez(18, 15.4, k), mez(-11, 4, k)], mira: [0, 4, 14] }); S.frente = [2, 7, 17, 9] } },
    { on: 'agujas', luz: 'noche', alcance: 40, cam: { de: [7.6, 4.8, 12.4], a: [7.0, 4.7, 12.0], mira: [-0.2, 4.0, 9.4], fov: 38, foco: 7.4 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { const k = suave(u / 0.8); pon(S.sticky, 0, 10, 55, 'terror'); cabeza(S.sticky, -6, -20); S.Q.pon({ pos: [0, 0, -0.5], cabeza: [0.2, 14.2, 5.6], mira: [0, 3, 12], t: u, ojos: 1, inclina: 8, manoD: [1.0, 4.5 + 0.6 * (1 - k), 7.6 - 0.8 * (1 - k)], manoI: [-3.4, 4, 4], abre: 1 }); S.frente = [6, 7, 13, 10] } }] },
  { color: NAR, tomas: [   // Y vi su abrigo de cerca: cientos de nombres... y una etiqueta en blanco, en el pecho.
    { luz: 'noche', alcance: 40, cam: { de: [-4.6, 3, 11], a: [-2, 9.6, 9.2], mira: [-0.4, 5, 0], miraA: [0.2, 9.6, 0], fov: 46, lineal: 1 }, sfx: { s: 'papel', gain: -8 },
      haz(S, u) { pon(S.sticky, -1.6, 7.6, 160, 'asombro'); cabeza(S.sticky, -40, 0); S.Q.pon({ pos: [0, 0, -1], t: u, ojos: 0.8, cabeza: [0, 16.6, 3], mira: [-1.6, 4, 8] }); S.frente = [-3, 9, 9, 12] } },
    { on: 'etiqueta', luz: 'noche', alcance: 40, cam: { de: [0.4, 9.5, 6.6], a: [0.3, 9.4, 5.2], mira: [0.15, 9.3, 0], fov: 38, foco: 4.6 }, sfx: { s: 'revelacion', gain: -8 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, ojos: 0.8, cabeza: [0, 16.6, 3], blanca: 0.2 + 0.4 * suave(u / 1) }); S.frente = [1, 10, 6, 7] } }] },
  { color: NAR, tomas: [   // Era la suya. Había olvidado su propio nombre, y lo buscaba entre los de todos.
    { luz: 'noche', alcance: 40, cam: { de: [0.8, 11.6, 13], a: [0.6, 12.4, 11.6], mira: [0, 12.8, 0], fov: 44 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, ojos: 0.5, cabeza: [0, 14.6, 4.2], mira: [0, 9, 0], ladeo: 14, blanca: 0.3, manoD: [1.6 + Math.sin(u * 2) * 0.8, 7.6 + Math.sin(u * 1.3) * 1.2, 2.4], manoI: [-1.8, 9 + Math.sin(u * 1.7) * 1.4, 2.4], abre: 0.4 }); S.frente = [2, 13, 8, 10, '#ffe0b8'] } },
    { on: 'buscaba', luz: 'noche', alcance: 40, cam: { de: [3.4, 6.2, 8.4], a: [2.8, 6.8, 7.6], mira: [0, 7.2, 0.6], fov: 40, foco: 7 }, sfx: { s: 'papel', gain: -10 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u + 3, ojos: 0.5, cabeza: [0.6, 13, 5], mira: [0, 7, 0], ladeo: 10, blanca: 0.3, manoD: [1.4 + Math.sin(u * 2.4), 6.6 + Math.sin(u * 1.6), 2.6], abre: 0.5 }); pon(S.sticky, 3.6, 7.4, -40, 'triste'); cabeza(S.sticky, -30, 0); S.frente = [3, 9, 8, 10, '#ffe0b8'] } }] },
  { color: '#7fc8ff', tomas: [   // No necesitas un nombre. Necesitas que alguien te llame.
    { luz: 'noche', alcance: 40, cam: { de: [-11, 4.6, 3.4], a: [-10.4, 4.8, 3.6], mira: [0, 6, 7.4], fov: 50 },
      haz(S, u, p, env) { pon(S.sticky, 0, 9, 180, 'calma'); dice(S.sticky, 'calma', env); S.sticky.pose({ armR: [60 + 10 * Math.sin(u * 2), -10], head: [-26, 0, 0] }); S.Q.pon({ pos: [0, 0, 0], t: u, ojos: 0.6, cabeza: [0.2, 10.4, 6.4], mira: [0, 4.8, 9], inclina: 14, ladeo: 8 }); S.frente = [-2, 9, 13, 11, '#ffe0b8'] } }] },
  { color: '#7fc8ff', tomas: [   // Desde hoy te digo... Abrigo.
    { luz: 'noche', alcance: 40, cam: { de: [11, 4.6, 3.4], a: [10.4, 4.8, 3.6], mira: [0, 6, 7.4], fov: 50 },
      haz(S, u, p, env) { pon(S.sticky, 0, 9, 180, 'feliz'); dice(S.sticky, 'feliz', env); S.sticky.pose({ armR: [150 * suave((u - 0.6) / 0.5), 0], head: [-30, 0, 0] }); S.Q.pon({ pos: [0, 0, 0], t: u, ojos: 0.6, cabeza: [0.2, 10.4, 6.4], mira: [0, 4.8, 9], inclina: 14, ladeo: 8, blanca: 0.3 }); S.frente = [2, 9, 13, 11, '#ffe0b8'] } },
    { on: 'Abrigo', luz: 'noche', alcance: 40, cam: { de: [0.5, 9.8, 7.4], a: [0.4, 9.7, 6.2], mira: [0.15, 9.3, 0], fov: 40 }, sfx: [{ s: 'angel', gain: -10 }, { s: 'revelacion', t: 0.1, gain: -8 }],
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, ojos: 0.6, cabeza: [0, 16.6, 3], blanca: 1 }); S.abr.visible = true; S.abr.borra(1 - suave(u / 0.6)); S.frente = [1, 10, 6, 8, '#ffe0b8'] } }] },
  { color: NAR, tomas: [   // Las etiquetas se soltaron y volaron a sus casas, como pájaros de papel.
    { luz: 'noche', alcance: 60, cam: { de: [6, 4, 20], a: [7, 6, 22], mira: [0, 10, 0], miraA: [-2, 16, -4], fov: 50 }, sfx: [{ s: 'papel', gain: -6 }, { s: 'whoosh_drive', t: 0.3, gain: -10 }],
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, ojos: 0.7, cabeza: [0, 17, 3], mira: [0, 22, 14], vuelan: cl(u / 2.2), blanca: 0.6 }); S.abr.visible = true; S.abr.borra(0); pon(S.sticky, 2.6, 9, 200, 'asombro'); cabeza(S.sticky, -40, 0); S.frente = [3, 9, 12, 8, '#ffe0b8'] } },
    { on: 'pájaros', luz: 'noche', alcance: 70, cam: { de: [-2, 2.6, 22], a: [-2, 2.6, 21], mira: [-10, 26, -14], fov: 56 }, sfx: { s: 'awww', gain: -14 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u + 2.2, ojos: 0.7, cabeza: [0, 17, 3], vuelan: 0.55 + u * 0.18 }) } }] },
  { color: LU, tomas: [   // ¡Me llamo Luna!
    { luz: 'noche', alcance: 40, cam: { de: [X - 1.2, 4.2, 6.2], a: [X - 1.3, 4.2, 5.4], mira: [X - 2.2, 3.6, -1.6], fov: 40 }, sfx: { s: 'pop', gain: -8 },
      haz(S, u, p, env) { cuartoNoche(S); S.H.cobija(false); pon(S.lunaP, X - 2.2, -1.4, 10, 'feliz', 0.4 * Math.abs(Math.sin(u * 7))); dice(S.lunaP, 'feliz', env); S.lunaP.pose({ armL: [150, 30], armR: [80, -6] }); lleva(S.lunaP, 'R', S.tag, -1.6, 0.4); S.frente = [X - 1, 6, 5, 12] } }] },
  { color: NAR, tomas: [   // Ahora, a las nueve, todo el pueblo le dice: buenas noches, Abrigo.
    { luz: 'noche', alcance: 60, cam: { de: [-6, 6, 34], a: [-4.6, 6.6, 29], mira: [0, 7, 2], fov: 46 }, sfx: { s: 'pasos', gain: -10 },
      haz(S, u) { S.Q.pon({ pos: [0.6, 0, -14 + u * 1.6], t: u, paso: u * 2.2, etiquetas: 0, ojos: 0.5, blanca: 0.6, ladeo: 10 }); S.abr.visible = true; S.abr.borra(0); [[-5.6, 4, 60], [5.4, 8, -70], [-6, 12, 80], [5.8, -2, -60], [-5.2, -6, 70]].forEach(([x, z, g], i) => { pon(S.v[i], x, z, g, 'feliz'); S.v[i].pose({ armR: [140 + 25 * Math.sin(u * 8 + i), -12] }) }) } },
    { on: 'buenas', luz: 'noche', alcance: 40, cam: { de: [1.0, 5.6, -5], a: [0.9, 5.6, -4], mira: [0.4, 4.2, 10], fov: 40 },
      haz(S, u, p, env) { [[-1.8, 9.4, 20], [1.6, 9.8, -10], [3.8, 8.2, -30]].forEach(([x, z, g], i) => { pon(S.v[i], x, z, 180 + g, 'feliz'); dice(S.v[i], 'feliz', env); S.v[i].pose({ armR: [150 + 15 * Math.sin(u * 7 + i), -14] }) }); pon(S.sticky, -0.2, 11.6, 180, 'feliz'); dice(S.sticky, 'feliz', env); S.sticky.pose({ armR: [150 + 15 * Math.sin(u * 7), -14] }); S.frente = [1, 7, 16, 10] } }] },
  { color: NAR, tomas: [   // Pero anoche vi una etiqueta nueva en su abrigo.
    { luz: 'noche', alcance: 40, cam: { de: [0.6, 7.6, 12], a: [0.5, 8.0, 9.4], mira: [0.2, 8.2, 0], fov: 40, foco: 8.8 }, sfx: { s: 'riser', gain: -12 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, etiquetas: 0, ojos: 0.5, cabeza: [0, 16.6, 3], blanca: 0.5 }); S.abr.visible = true; S.abr.borra(0); S.nue.visible = true; S.nue.material.emissiveIntensity = 0.3 + 0.3 * Math.sin(u * 4) } }] },
  { color: NAR, tomas: [   // Seguía en blanco. Y me miró a mí... y luego, hacia aquí.
    { luz: 'noche', alcance: 40, cam: { de: [0.4, 7.3, 5.4], a: [0.4, 7.25, 4.8], mira: [0.4, 7.1, 0], fov: 40 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, etiquetas: 0, ojos: 0.5, cabeza: [0, 16.6, 3], blanca: 0.5 }); S.abr.visible = true; S.abr.borra(0); S.nue.visible = true; S.nue.material.emissiveIntensity = 0.5 } },
    { on: 'miró', luz: 'noche', alcance: 40, cam: { de: [10, 5, 15], a: [9.6, 5.2, 14.2], mira: [1, 9, 2], fov: 46 },
      haz(S, u) { S.Q.pon({ pos: [0, 0, -1], t: u, etiquetas: 0, ojos: 0.9, cabeza: [0.6, 14, 4.6], mira: [3.6, 4.6, 10], blanca: 0.5, inclina: 6 }); S.abr.visible = true; S.abr.borra(0); S.nue.visible = true; pon(S.sticky, 3.6, 10, -150, 'miedo'); cabeza(S.sticky, -30, 0); S.frente = [6, 7, 14, 9] } },
    { on: 'hacia', luz: 'oscuro', alcance: 40, cam: { de: [0, 14.2, 15], a: [0, 14.2, 13.6], mira: [0, 14.1, 3], fov: 40, frena: 1 }, sfx: { s: 'corte_seco', t: 0.25, gain: -6 },
      haz(S, u) { const k = suave(u / 0.5); S.Q.pon({ pos: [0, 0, -1], t: u, etiquetas: 0, ojos: 0.9 + 0.3 * k, cabeza: [0, 14, 4.6], mira: [mez(6, 0, k), 13, 20], inclina: 6, blanca: 0.5 }); S.frente = [0, 14, 12, 9, '#bcd0ff'] } }] },
  { color: MO, tomas: [   // ¿Y tú... cómo te llamas?   (silencio total antes; corte seco al terminar)
    { luz: 'oscuro', alcance: 40, cam: { de: [0, 14.1, 11.6], a: [0, 14.1, 10.4], mira: [0, 14, 3], fov: 40, frena: 1 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u, p, env) { S.Q.pon({ pos: [0, 0, -1], t: u, etiquetas: 0, ojos: 1.3, cabeza: [0, 14, 4.6], mira: [0, 13.6, 20], inclina: 6, boca: boca(env) * 1.3, bocas: boca(env), ladeo: -6 }); S.frente = [0, 13, 10, 8, '#bcd0ff'] } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { L: luces(scene), C: calle(), Q: llamador(), N: neblina(), H: cuarto() }
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    const L = { skin: '#f5d0a9', skinKeep: true, body: 'girl', scale: 0.8, lashes: true }
    S.lunaP = Classic({ ...L, name: 'lunaP', hair: { style: 'long', color: '#3a2418' }, top: { kind: 'stripes', color: '#ffd1e6', ink: '#ffffff' }, pants: { kind: 'plain', color: '#ffd1e6' } }); S.lunaP.piel = '#f5d0a9'
    S.ser = Classic({ name: 'sereno', skin: '#c98d62', skinKeep: true, hair: { style: 'none' }, top: { kind: 'uniform', color: '#2a3550' }, pants: { kind: 'plain', color: '#1f2738' }, wear: [['pilotcap', '#2a3550', '#e2b53a']] }); S.ser.piel = '#c98d62'
    S.panad = Classic({ name: 'panadero', skin: '#e8b88c', skinKeep: true, hair: { style: 'buzz', color: '#3a2418' }, top: { kind: 'chef', color: '#ffffff' }, pants: { kind: 'plain', color: '#4a4a52' } }); S.panad.piel = '#e8b88c'
    S.maes = Classic({ name: 'maestra', skin: '#f2c9a0', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#8a4a2a' }, top: { kind: 'blouse', color: '#2e9c6a' }, pants: { kind: 'skirt', color: '#3a3340' }, wear: [['glasses', '#3a2418']] }); S.maes.piel = '#f2c9a0'
    S.bebe = Classic({ name: 'bebe', skin: '#f5d0a9', skinKeep: true, scale: 0.48, hair: { style: 'none' }, top: { kind: 'tee', color: '#ffd21f' }, pants: { kind: 'plain', color: '#7fb7ff' } }); S.bebe.piel = '#f5d0a9'
    const libres = Array.from({ length: 90 }, (_, i) => i + 131).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 5).map((q) => someone(q))
    S.todos = [S.sticky, S.lunaP, S.ser, S.panad, S.maes, S.bebe, ...S.v]; for (const c of S.todos) scene.add(c.root)
    // apodos en el pecho
    S.gaf = [['CHISPA', S.v[0]], ['PELUCHE', S.v[1]], ['TROMPO', S.v[2]], ['GALLETA', S.v[3]], ['PULGA', S.v[4]], ['BIGOTE', S.panad], ['TIZA', S.maes], ['BOLITA', S.bebe]].map(([t, c]) => { const g = gafete(t); c.parts.torso.parent.add(g); if (c === S.bebe) g.scale.setScalar(1.25); return g })
    { const b = bigote('#3a2418'); b.position.set(0, -0.12, 0.66); S.panad.parts.head.parent.add(b) }
    S.pan = pan(1.5); S.tiza = new T.Group(); caja(S.tiza, 0.16, 0.5, 0.16, M('#ffffff', { rug: 1 })); S.far = farolillo(); S.sil = silbato(); S.ser.parts.torso.parent.add(S.sil); S.sil.position.set(-0.3, 0.6, 0.58)
    S.cua = cuaderno('LUNA'); S.cua.position.set(X - 5.9, 1.72, -1.9); S.cua.rotation.y = 0.15
    S.moc = mochila('LUNA'); S.moc.position.set(X + 3.2, 0, -5.4); S.moc.rotation.y = -0.2
    S.mo = mochila('LUNA'); S.mo.position.set(X + 3.2, 0, -5.4); S.mo.rotation.y = -0.2   // la mochila de noche (con el nombre)
    S.vid = vidrio(4.6, 5.2); S.vid.position.set(X + 2.5, 5.9, -7.6)
    S.tag = rotulo('LUNA', 1.3, 1.1, { banda: '#c4262c', fuente: 'italic 700 150px "Comic Sans MS", cursive', lado: 1 })
    S.abr = rotulo('ABRIGO', 1.9, 1.9, { banda: '#c4262c', fuente: 'italic 700 120px "Comic Sans MS", cursive' }); S.Q.blanca.add(S.abr); S.abr.position.set(0, 0, 0.02)
    S.nue = rotulo('', 1.3, 1.3, { banda: '#c4262c' }); S.nue.material.emissive = new T.Color('#fff3d0'); S.nue.material.emissiveMap = S.nue.material.map; S.Q.blanca.add(S.nue); S.nue.position.set(0.5, -2.2, 0.06); S.nue.rotation.z = 0.08
    S.man = new T.Group(); { const m = M('#1a1410', { rug: 0.6 }); caja(S.man, 3.4, 0.55, 0.2, m, -1.7, -0.27, 0); caja(S.man, 0.4, 4.4, 0.2, m, 0, -0.2, 0.1); const c = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.3, 20), m); c.rotation.x = Math.PI / 2; c.position.z = 0.2; S.man.add(c) } S.man.position.set(...TORRE)
    S.H.root.position.set(X, 0, 0)
    const atras = new T.Group(); [[-13, 0], [2, 5], [17, 9]].forEach(([x, k]) => { const h = casa(k); h.position.set(X + x, 0, -46); atras.add(h) }); fundir(atras)
    S.cosas = [S.Q.root, S.N.root, S.cua, S.moc, S.mo, S.vid, S.man]
    scene.add(S.C.root, S.H.root, atras, ...S.cosas); S.cosas.push(S.pan, S.tiza, S.far, S.tag, S.abr, S.nue, ...S.gaf); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.frente = null; S.cam12 = null; S.H.lampara(0); S.H.cortina(0.1); S.H.puerta(0); S.H.cobija(false); S.far.luz(0); S.sil.visible = true
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    S.luz = ponerLuz(S.L, scene, camera, typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia', [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { state: S, ctx, W, H } = env
    if (env.globalT < 1.7) {   // gancho del primer segundo (regla del CEO): la regla en grande, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.45 ? (1.7 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.125)}px "Lilita One"`
      for (const [t, y, c] of [['NO DIGAS', -W * 0.07, '#ffffff'], ['TU NOMBRE', W * 0.07, '#ff4a3a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = c; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    if (CAMEO && S.cam12 === 'sereno') {   // cartelito del cameo sobre la cabeza del sereno
      const p = S.ser.root.localToWorld(new T.Vector3(0, 7.4, 0)).project(S.cam), x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H
      ctx.save(); ctx.font = `700 ${Math.round(W * 0.045)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(CAMEO).width + W * 0.05
      ctx.fillStyle = 'rgba(10,10,20,0.72)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - W * 0.04, w, W * 0.08, W * 0.02); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.fillText(CAMEO, x, y); ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
