// Capítulo 19: EN ESTE PUEBLO, TU BUFANDA SE TEJE CON TUS RECUERDOS!!! (motor de cine, ver cine/nucleo.js)
// Formato emotivo sin monstruo: regla y ejemplos rápidos (Chela, el cartero, el alcalde, el bebé), Nico sin bufanda, Sticky
// sospecha, la nevada, Sticky le da media bufanda, la abuela que olvidaba (recuerdo) y la primera vuelta con la cara de Sticky.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { centro } from '../cine/lugares.js'
import { carta } from '../cine/edificio.js'
import { pastel } from '../cine/pastelero.js'
import { perro } from '../cine/comida.js'
import { nieve, puesta, ovillo } from '../cine/utileria.js'
import { tira, nudo, muestra, agujas, taza, banca, escuela, espiral, LANA, AZULES } from '../cine/tejido.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', AB = '#ffc0d8'
const EX = 300, CX = 600, RX = 900, BX = 1100   // escuela, Centro de Salud, cuarto de Nico y su abuela, cuarto de los Ruiz
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const tiembla = (c, u) => c.pose({ armL: [60, -55], armR: [60, 55], torso: [6, 0, Math.sin(u * 11) * 2.5] })   // abrazándose de frío
/** acostado boca arriba con la cabeza hacia `a` grados; centro = el pecho. */
const acuesta = (c, [x, y, z], a, f = 'dormido') => { pon(c, 0, 0, 0, f); const s = c.root.scale.y, hx = -Math.sin(a * R), hz = -Math.cos(a * R); c.root.rotation.set(-Math.PI / 2, a * R, 0); c.root.position.set(x - hx * 2.2 * s, y, z - hz * 2.2 * s) }
const fr = (c) => { const g = c.root.rotation.y; return [Math.sin(g), Math.cos(g)] }
/** Cola de bufanda: del cuello hacia abajo al frente hasta el piso y luego `extra` puntos. */
const cola = (c, largo, extra = []) => { const n = nudo(c), [fx, fz] = fr(c), y = Math.max(0.12, n[1] - largo); return [n, [n[0] + fx * 0.25, mez(n[1], y, 0.5), n[2] + fz * 0.25], [n[0] + fx * 0.3, y, n[2] + fz * 0.3], ...extra] }
const muestraEn = (S, c, filas, n, abajo = 0.05, e = 1) => { const p = nudo(c), [fx, fz] = fr(c); S.mu.pon({ filas, n }); S.mu.root.scale.setScalar(e); S.mu.root.position.set(p[0] + fx * 0.06, p[1] - abajo, p[2] + fz * 0.06); S.mu.root.rotation.set(0, c.root.rotation.y, 0) }
/** Primer plano del pedazo de bufanda que cuelga del cuello de c (lo dibuja muestraEn). */
const cerca = (S, c, d = 2.2, fov = 30, baja = 0.42) => { const n = nudo(c), [fx, fz] = fr(c), t = [n[0] + fx * 0.07, n[1] - baja, n[2] + fz * 0.07], de = [t[0] + fx * d + fz * 0.3, t[1] + 0.22, t[2] + fz * d - fx * 0.3]; S.camX = { de, a: [mez(de[0], t[0], 0.08), mez(de[1], t[1], 0.08), mez(de[2], t[2], 0.08)], mira: t, fov } }
const lana = (i) => LANA[(i * 7 + (i >> 2)) % LANA.length], azul = (i) => AZULES[i % AZULES.length]
const filasDe = (fn, n) => Array.from({ length: n }, (_, i) => ({ c: fn(i) }))
const CALLE = (S) => { S.C.root.visible = true; S.suelo.visible = true }
const ESC = (S) => { S.E.root.visible = true; S.sueloE.visible = true }
const CEN = (S) => { S.K.root.visible = true; S.sueloK.visible = true; S.bancaK.visible = true }
const CUARTO = (S, lampara = 1) => { S.Q.root.visible = true; S.Q.lampara(lampara); S.Q.cortina(0); S.silla.visible = true; S.sillon.visible = true }
const nev = (S, n = 1) => (S.nevada = n)

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, tu bufanda se teje sola con tus recuerdos.
    { luz: 'dia', alcance: 60, cam: { de: [1.8, 2.6, 34], a: [1.4, 2.8, 31.5], mira: [-1.4, 3.0, 25], fov: 50 }, sfx: [{ s: 'pop', gain: 0 }, { s: 'whoosh', t: 0.05, gain: -8 }],
      haz(S, u) { CALLE(S); nev(S); anda(S.chela, -1.6, 24, 1.3, u, 0, 'feliz'); S.tC.pon(cola(S.chela, 6, [[-1.4, 0.1, 21], [1, 0.1, 10], [-2, 0.1, -6], [2, 0.1, -24], [-1, 0.1, -40]]), { color: lana, ancho: 0.9 }); pon(S.ana, 4.4, 30, -150, 'feliz') } },
    { on: 'sola', luz: 'dia', alcance: 40, cam: { de: [-1.2, 4.0, 29.2], a: [-1.3, 4.0, 28.9], mira: [-1.6, 3.6, 26], fov: 34 }, sfx: [{ s: 'pop', t: 0.25, gain: -6 }, { s: 'pop', t: 0.8, gain: -6 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.chela, -1.6, 26, 0, 'feliz'); S.chela.pose({ armL: [20, 10], armR: [20, -10] }); muestraEn(S, S.chela, filasDe(lana, 12), 9 + u * 1.6, 0.05); cerca(S, S.chela, 4.4, 34, 0.05) } }] },
  { color: NAR, tomas: [   // Cada día feliz le agrega una vuelta.
    { luz: 'dia', alcance: 40, cam: { de: [5.6, 3.4, 13.4], a: [5.2, 3.3, 12.8], mira: [1.4, 2.2, 6.6], fov: 48 }, sfx: [{ s: 'risa_eco', gain: -14 }, { s: 'pop', t: 1.0, gain: -4 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.ana, 2, 6, -20, 'feliz'); S.ana.pose({ armL: [40 + Math.sin(u * 6) * 10, 20], armR: [40 - Math.sin(u * 6) * 10, -20], torso: [10, 0, 0] }); S.perro.visible = true; S.perro.position.set(0.6, Math.abs(Math.sin(u * 5)) * 0.6, 8.6); S.perro.rotation.y = 2.6; S.tA.pon(cola(S.ana, 1.6 + suave((u - 0.9) / 0.6) * 0.5), { color: (i) => i > 4 && u > 0.9 ? '#ffd23a' : ['#e85a8a', '#ffffff'][i % 2], ancho: 0.55, parado: true, lado: [1, 0, 0] }) } }] },
  { color: NAR, tomas: [   // La abuela Chela arrastra la suya tres cuadras, y el cartero la usa de tendedero.
    { luz: 'dia', alcance: 90, cam: { de: [16, 34, 60], a: [14, 32, 52], mira: [0, 0, -2], fov: 50 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); nev(S); anda(S.chela, -1.6, 28, 1.3, u, 0, 'feliz'); const z = S.chela.root.position.z; S.tC.pon(cola(S.chela, 6, [[-1.2, 0.1, z - 4], [1.6, 0.1, z - 14], [-2, 0.1, z - 30], [2.2, 0.1, z - 46], [-1.4, 0.1, z - 62], [1, 0.1, z - 76]]), { color: lana, ancho: 0.9 }); for (let i = 0; i < 3; i++) pon(S.v[i], [-4, 4.5, 3][i], [6, -12, -34][i], [60, -120, 200][i], 'asombro') } },
    { on: 'cartero', luz: 'dia', alcance: 50, cam: { de: [-0.6, 4.4, 13], a: [-1.0, 4.6, 12], mira: [-7.6, 5.8, 4], fov: 52 }, sfx: [{ s: 'papel', gain: -4 }, { s: 'pop', t: 0.9, gain: -8 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.chela, -5.4, 19.4, 150, 'feliz'); const n = nudo(S.chela); S.tC.pon([n, [-7.4, 3.6, 17], [-8.1, 8.8, 15.2], [-8.1, 6.4, 7], [-8.1, 6.2, 2.5], [-8.1, 6.5, -2], [-8.1, 8.8, -9.8], [-8.0, 4, -11.6], [-7.4, 0.3, -13], [-5, 0.1, -30]], { color: lana, ancho: 0.9, parado: true, lado: [0, 0, 1] })
        pon(S.cartero, -6.4, 4.6, -40, 'feliz'); S.cartero.pose({ armR: [165, -10], armL: [30, 10] }); S.cartas.forEach((o, i) => { o.root.visible = true; o.root.position.set(-8.0, 5.4 - [0, 0.2, 0.1][i], [7, 2.6 - (1 - suave(u / 0.8)) * 0.6, -1.6][i]); o.root.rotation.set(0, Math.PI / 2, [0.08, -0.05, 0.1][i]) }) } }] },
  { color: NAR, tomas: [   // El alcalde olvida todo. La suya es un cuadrito; la usa de portavasos.
    { luz: 'dia', alcance: 40, cam: { de: [8.4, 4.6, -12], a: [8.0, 4.6, -13], mira: [3.6, 4.4, -20], fov: 46 }, sfx: [{ s: 'confundido_reverb', t: 0.3, gain: -10 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.alcalde, 3.4, -19.2, 40, 'asombro'); S.alcalde.pose({ armR: [150, -40] }); cabeza(S.alcalde, 0, 0, Math.sin(u * 2) * 8); S.mesa.visible = true; S.mesa.position.set(5.4, 0, -21.6); S.taza.visible = true; S.taza.position.set(5.6, 3.25, -21.4); S.posa.pon({ filas: filasDe(() => '#8a8a92', 3) }); S.posa.root.visible = true; S.posa.root.position.set(5.6, 3.24, -21.4 - 0.4); S.posa.root.rotation.set(-Math.PI / 2, 0, 0) } },
    { on: 'cuadrito', luz: 'dia', alcance: 40, cam: { de: [7.4, 5.2, -18.6], a: [7.2, 5.0, -18.9], mira: [5.6, 3.3, -21.4], fov: 34 }, sfx: [{ s: 'tick', t: 1.3, gain: -4 }],
      haz(S, u) { CALLE(S); nev(S); S.mesa.visible = true; S.mesa.position.set(5.4, 0, -21.6); const k = suave((u - 0.2) / 0.6); S.taza.visible = true; S.taza.position.set(5.6, 3.3 + (1 - k) * 0.9, -21.4); S.posa.pon({ filas: filasDe(() => '#8a8a92', 3) }); S.posa.root.visible = true; S.posa.root.position.set(5.6, 3.24, -21.4 - 0.4); S.posa.root.rotation.set(-Math.PI / 2, 0, 0); pon(S.alcalde, 3.4, -21.4, 90, 'normal'); S.alcalde.pose({ armR: [70 + (1 - k) * 20, -10] }) } }] },
  { color: NAR, tomas: [   // El bebé de los Ruiz cumplió un año, y le salió una vuelta rosa con forma de pastel.
    { luz: 'interior', alcance: 30, cam: { de: [BX + 1.4, 5.6, 10.6], a: [BX + 1.2, 5.4, 9.6], mira: [BX + 1.4, 3.6, -1], fov: 54 }, sfx: [{ s: 'awww', t: 0.4, gain: -10 }],
      haz(S, u) { S.Q2.root.visible = true; S.Q2.lampara(1); S.Q2.cortina(0); S.mesa.visible = true; S.mesa.position.set(BX + 1.4, 0, -1); S.pas.pon({ total: 1, prendidas: 1, t: u, nombre: 'BEBÉ' }); S.pas.root.position.set(BX + 2.6, 3.2, -1.2); pon(S.bebe, BX + 0.6, -0.8, 10, 'feliz', 3.2); S.bebe.pose({ armL: [120 + Math.sin(u * 5) * 20, 30], armR: [120 - Math.sin(u * 5) * 20, -30] })
        pon(S.papa, BX - 2.6, -2.4, 50, 'feliz'); pon(S.mama, BX + 5.2, -2.6, -50, 'feliz'); for (const c of [S.papa, S.mama]) c.pose({ armL: [80 + Math.sin(u * 7) * 12, -30], armR: [80 - Math.sin(u * 7) * 12, 30] }); S.frente = [BX + 1, 5, 4, 1.4, '#fff0d8'] } },
    { on: 'rosa', luz: 'interior', alcance: 30, cam: { de: [BX + 0.9, 5.05, 1.6], a: [BX + 0.85, 5.0, 1.3], mira: [BX + 0.66, 4.55, -0.55], fov: 30 }, sfx: [{ s: 'pop', t: 0.2, gain: -4 }, { s: 'ding', t: 1.4, gain: -8 }],
      haz(S, u) { S.Q2.root.visible = true; S.Q2.lampara(1); S.mesa.visible = true; S.mesa.position.set(BX + 1.4, 0, -1); pon(S.bebe, BX + 0.6, -0.8, 10, 'feliz', 3.2); S.bebe.pose({ armL: [30, 20], armR: [30, -20] }); muestraEn(S, S.bebe, [...filasDe(() => '#f6e8c8', 4), { c: '#f6e8c8', d: 'pastel' }], 4 + suave(u / 1.6) * 9, 0.02, 0.5); cerca(S, S.bebe, 2.4, 30, 0.12); S.frente = [BX + 1, 5, 3, 1.2, '#fff0d8'] } }] },
  { color: NAR, tomas: [   // La mía es azul. Cada vuelta es un buen día.
    { luz: 'dia', alcance: 40, cam: { de: [2.6, 4.6, 8.6], a: [2.4, 4.6, 7.8], mira: [0, 3.6, 0], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.sticky, 0, 0, 20, 'calma'); S.sticky.pose({ armR: [50, -10] }); S.tS.pon(cola(S.sticky, 6, [[0.8, 0.1, 1.6], [1.6, 0.1, 2.2]]), { color: azul, ancho: 0.75, parado: true }) } },
    { on: 'cada', luz: 'dia', alcance: 40, cam: { de: [0.55, 3.95, 2.2], a: [0.52, 3.9, 1.95], mira: [0.42, 3.55, 0.6], fov: 32 }, sfx: [{ s: 'ding', t: 0.5, gain: -10 }],
      haz(S, u) { CALLE(S); nev(S); pon(S.sticky, 0, 0, 20, 'calma'); muestraEn(S, S.sticky, filasDe(azul, 14), 14, 0.04); cerca(S, S.sticky, 2.2) } }] },
  { color: NAR, tomas: [   // Y en invierno llegó Nico.
    { luz: 'bruma', alcance: 60, cam: { de: [2, 3.4, 40], a: [1.8, 3.2, 37], mira: [0, 2.6, 18], fov: 46 }, sfx: [{ s: 'viento', gain: -4 }],
      haz(S, u) { CALLE(S); nev(S, 2.2); anda(S.nico, 0, 12, 1.1, u, 0, 'triste'); tiembla(S.nico, u) } }] },
  { color: NAR, tomas: [   // No traía bufanda. Ni un hilo.
    { luz: 'bruma', alcance: 40, cam: { de: [0.6, 3.5, 18.4], a: [0.5, 3.4, 17.6], mira: [0, 3.0, 13.4], fov: 38 },
      haz(S, u) { CALLE(S); nev(S, 2); pon(S.nico, 0, 13.4, 0, 'triste'); tiembla(S.nico, u); cabeza(S.nico, -8, 0) } },
    { on: 'hilo', luz: 'bruma', alcance: 40, cam: { de: [-2.6, 3.6, 16.4], a: [-2.8, 3.6, 15.6], mira: [3, 2.8, 4], fov: 46 }, sfx: [{ s: 'silencio_incomodo', gain: -10 }],
      haz(S, u) { CALLE(S); nev(S, 2); for (let i = 0; i < 3; i++) { pon(S.k[i], [1.6, 3.6, 5.4][i], [3.4, 5.2, 3.0][i], [-30, -40, -20][i], 'sospecha'); S.k[i].pose({ armL: [20, 10], armR: [20, -10] }) } pon(S.nico, -1, 11, 150, 'triste'); tiembla(S.nico, u) } }] },
  { color: NAR, tomas: [   // En el recreo temblaba de frío, y nadie se le acercaba.
    { luz: 'dia', alcance: 60, cam: { de: [EX - 9.6, 4.2, 14], a: [EX - 10.4, 4.0, 12.6], mira: [EX - 15, 3.0, 4.2], fov: 44 }, sfx: [{ s: 'campana', gain: -10 }, { s: 'viento', t: 0.4, gain: -12 }],
      haz(S, u) { ESC(S); nev(S); sienta(S.nico, EX - 15, 1.7, 4.4, 30, 'triste'); tiembla(S.nico, u); S.nico.pose({ legL: [90], legR: [90] }) } },
    { on: 'nadie', luz: 'dia', alcance: 60, cam: { de: [EX - 18, 4, 9], a: [EX - 18.4, 4, 8.6], mira: [EX + 6, 2.6, 0], fov: 50 },
      haz(S, u) { ESC(S); nev(S); sienta(S.nico, EX - 15, 1.7, 4.4, 70, 'triste'); tiembla(S.nico, u); S.nico.pose({ legL: [90], legR: [90] }); for (let i = 0; i < 4; i++) anda(S.k[i], EX + [2, 6, 9, 4][i], [2, -1, 4, 6][i], [1.2, 1.4, 1.0, 1.6][i], u, [80, 100, 60, 120][i], 'feliz', i) } }] },
  { color: NAR, tomas: [   // Le decíamos el vacío. Un niño sin un solo recuerdo.
    { luz: 'dia', alcance: 60, cam: { de: [EX + 3, 3.8, 12], a: [EX + 2.6, 3.8, 11.6], mira: [EX - 12, 2.8, 4.4], fov: 48 }, sfx: [{ s: 'risa_eco', t: 0.3, gain: -14 }],
      haz(S, u) { ESC(S); nev(S); sienta(S.nico, EX - 15, 1.7, 4.4, 60, 'triste'); tiembla(S.nico, u); S.nico.pose({ legL: [90], legR: [90] }); for (let i = 0; i < 3; i++) { pon(S.k[i], EX + [-4, -2.6, -5.4][i], [6, 7.6, 8.2][i], [-110, -100, -95][i], i ? 'sospecha' : 'enojo'); S.k[i].pose(i === 0 ? { armR: [90, -10] } : { armL: [140, -40] }) } } },
    { on: 'niño', luz: 'dia', alcance: 40, cam: { de: [EX - 13.6, 2.7, 7.6], a: [EX - 13.8, 2.7, 7.3], mira: [EX - 15, 2.7, 4.4], fov: 38 },
      haz(S, u) { ESC(S); nev(S); sienta(S.nico, EX - 15, 1.7, 4.4, 30, 'triste'); tiembla(S.nico, u); S.nico.pose({ legL: [90], legR: [90] }); cabeza(S.nico, 10, 0) } }] },
  { color: NAR, tomas: [   // Una noche lo vi por su ventana, con dos agujas, tejiendo hilos de colores.
    { luz: 'noche', alcance: 60, cam: { de: [4, 3.4, -38], a: [3.6, 3.4, -39], mira: [-14, 6, -45], fov: 50 }, sfx: [{ s: 'viento', gain: -12 }, { s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); nev(S, 0.6); pon(S.sticky, -1.6, -43, -90, 'sospecha'); cabeza(S.sticky, -4, 10) } },
    { on: 'agujas', luz: 'interior', alcance: 30, cam: { de: [RX + 3.6, 5.2, -10.6], a: [RX + 3.5, 5.1, -10.2], mira: [RX + 1.4, 3.0, -2.6], fov: 46 }, sfx: [{ s: 'tick', gain: -10 }, { s: 'tick', t: 0.5, gain: -10 }, { s: 'tick', t: 1.0, gain: -10 }],
      haz(S, u) { CUARTO(S); S.silla.position.x = -1.1; S.frente = [RX + 2, 5, -5.6, 2.4, '#ffd8a8']; sienta(S.nico, RX + 1.4, 1.7, -2.6, 180, 'triste'); S.nico.pose({ armL: [60, 25 + Math.sin(u * 4) * 6], armR: [60, -25 - Math.sin(u * 4) * 6], legL: [90], legR: [90] }); cabeza(S.nico, 18, 0)
        const n = nudo(S.nico); S.ag.visible = true; S.ag.position.set(RX + 1.4, n[1] - 1.0, -3.6); S.ag.rotation.set(0, Math.PI / 2, 0); S.tB.pon([[RX + 1.4, n[1] - 1.05, -3.7], [RX + 1.5, 1.0, -4.1], [RX + 0.9, 0.08, -4.6], ...espiral([RX - 0.6, 0, -4.6], 3, 1.6)], { color: lana, ancho: 0.8 }); S.ovis.visible = true } }] },
  { color: NAR, tomas: [   // Esos hilos no son suyos, dije. Y todos escondimos nuestras bufandas.
    { luz: 'dia', alcance: 60, cam: { de: [EX - 8, 4.2, 15], a: [EX - 7.4, 4.2, 14.4], mira: [EX - 0.4, 3.4, 8], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { ESC(S); nev(S); pon(S.sticky, EX - 1, 9, -100, 'enojo'); S.sticky.pose({ armL: [90, 10] }); for (let i = 0; i < 3; i++) pon(S.k[i], EX + [0.6, 2.2, -2.8][i], [6.4, 7.6, 5.6][i], [-80, -90, -60][i], 'miedo'); sienta(S.nico, EX - 15, 1.7, 4.4, 60, 'triste'); S.nico.pose({ legL: [90], legR: [90] }) } },
    { on: 'escondimos', luz: 'dia', alcance: 60, cam: { de: [EX - 6, 3.8, 16], a: [EX - 6.4, 3.8, 15.2], mira: [EX + 1, 3, 8], fov: 48 }, sfx: [{ s: 'whoosh', gain: -8 }, { s: 'silencio_incomodo2', t: 0.5, gain: -10 }],
      haz(S, u) { ESC(S); nev(S); const k = suave(u / 0.6); pon(S.sticky, EX + 0.6, 6.8, -30, 'sospecha'); S.sticky.pose({ armL: [100 * k, 40 * k], armR: [100 * k, -40 * k] }); for (let i = 0; i < 3; i++) { pon(S.k[i], EX + [1.6, 3.6, -0.6][i], [9.6, 8.4, 10.4][i], [-40, -30, -20][i], 'miedo'); S.k[i].pose({ armL: [100 * k, 40 * k], armR: [100 * k, -40 * k] }) } sienta(S.nico, EX - 15, 1.7, 4.4, 60, 'triste'); S.nico.pose({ legL: [90], legR: [90] }) } }] },
  { color: NAR, tomas: [   // El jueves cayó una nevada. Nico se desmayó en el patio.
    { luz: 'bruma', alcance: 60, cam: { de: [EX + 6, 9, 30], a: [EX + 5, 8, 26], mira: [EX, 2, 4], fov: 52 }, sfx: [{ s: 'viento', gain: -2 }],
      haz(S, u) { ESC(S); nev(S, 3); pon(S.nico, EX, 4, 10, 'triste'); tiembla(S.nico, u); for (let i = 0; i < 3; i++) anda(S.k[i], EX + [-6, 5, 8][i], [8, 9, 6][i], 3, u, [190, 200, 170][i], 'miedo', i) } },
    { on: 'desmayó', luz: 'bruma', alcance: 40, cam: { de: [EX + 4.4, 2.6, 9.6], a: [EX + 4.2, 2.4, 9.2], mira: [EX, 1.6, 4], fov: 48 }, sfx: [{ s: 'latido', gain: -4 }, { s: 'drop', t: 0.7, gain: -4 }],
      haz(S, u) { ESC(S); nev(S, 3); const k = suave((u - 0.2) / 0.55) ** 1.6; pon(S.nico, EX, 4, 10, k > 0.5 ? 'dormido' : 'triste', k * 0.5); S.nico.root.rotation.x = -k * Math.PI / 2; S.nico.pose({ armL: [k * 160, 20], armR: [k * 160, -20] }) } }] },
  { color: NAR, tomas: [   // Yo siempre había guardado mis recuerdos para mí.
    { luz: 'bruma', alcance: 40, cam: { de: [EX + 2.4, 4.6, 15.4], a: [EX + 2.3, 4.5, 14.8], mira: [EX + 2.0, 3.8, 9], fov: 40 }, sfx: [{ s: 'latido', gain: -6 }],
      haz(S, u) { ESC(S); nev(S, 2.4); pon(S.sticky, EX + 2, 9, 0, 'triste'); S.sticky.pose({ armR: [40, -40], armL: [40, 40] }); cabeza(S.sticky, 18, 0); S.tS.pon(cola(S.sticky, 6, [[EX + 2.2, 0.1, 7.8], [EX + 2.8, 0.1, 7]]), { color: azul, ancho: 0.75, parado: true }) } }] },
  { color: NAR, tomas: [   // Ese día me quité la mitad de mi bufanda y se la enrollé.
    { luz: 'bruma', alcance: 40, cam: { de: [EX - 3, 4.4, 15], a: [EX - 2.6, 4.4, 14.4], mira: [EX + 2.2, 3.4, 8.2], fov: 46 }, sfx: [{ s: 'whoosh', t: 0.3, gain: -10 }],
      haz(S, u) { ESC(S); nev(S, 2.4); pon(S.sticky, EX + 1.6, 7.4, 20, 'decidido'); const k = suave(u / 1.2); S.sticky.pose({ armR: [70 + 40 * k, -40] }); const n = nudo(S.sticky); S.tS.pon([n, [n[0] - 0.4, n[1] + 0.2, n[2] - 0.5], [EX + 2.4 + 0.6 * k, mez(3.8, 6.2, k), 8.6], [EX + 3.4 + 1.2 * k, mez(2, 4.6, k), 9.2]], { color: azul, ancho: 0.75, parado: true }); acuesta(S.nico, [EX, 0.5, 4], 60) } },
    { on: 'enrollé', luz: 'bruma', alcance: 40, cam: { de: [EX - 4.6, 4.6, 0.6], a: [EX - 4.3, 4.4, 1.0], mira: [EX + 0.3, 1.6, 5.0], fov: 46 }, sfx: [{ s: 'pop', t: 0.4, gain: -6 }],
      haz(S, u) { ESC(S); nev(S, 2); acuesta(S.nico, [EX - 0.4, 0.5, 4.2], 60); S.nicoBuf.visible = true; pon(S.sticky, EX + 1.2, 5.8, 230, 'triste', -1.2); S.sticky.pose({ legL: [90], legR: [-20], armL: [70, 10], armR: [70, -10], torso: [25, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Lo cargué hasta el Centro de Salud.
    { luz: 'bruma', alcance: 60, cam: { de: [CX + 7, 5.0, 4], a: [CX + 6.6, 5.0, 4.6], mira: [CX + 0.4, 3.4, 15.0], fov: 44 }, sfx: [{ s: 'pasos', gain: -4 }],
      haz(S, u) { CEN(S); nev(S, 2); anda(S.sticky, CX + 0.4, 18, 2.4, u, 180, 'decidido'); S.sticky.pose({ armL: [80, 12], armR: [80, -12] }); const p = S.sticky.root.position; acuesta(S.nico, [p.x, 3.2, p.z - 1.5], 90); S.nicoBuf.visible = true } }] },
  { color: NAR, tomas: [   // Afuera esperaba su abuela, con la bufanda más larga que he visto.
    { luz: 'dia', alcance: 60, cam: { de: [CX - 1.6, 4.0, 14], a: [CX - 2.2, 4.2, 12.6], mira: [CX - 8.4, 3.4, 3.4], fov: 48 },
      haz(S, u) { CEN(S); nev(S, 0.8); sienta(S.abuela, CX - 8.4, 1.7, 3.0, 20, 'triste'); S.abuela.pose({ armL: [40, 20], armR: [40, -20], legL: [90], legR: [90] }); S.tB.pon([nudo(S.abuela), [CX - 8.2, 2.6, 3.9], [CX - 9.6, 0.4, 4.6], ...espiral([CX - 11.8, 0, 5.4], 5, 1.9)], { color: lana, ancho: 0.9 }) } },
    { on: 'bufanda', luz: 'dia', alcance: 40, cam: { de: [CX - 6.6, 1.8, 11.2], a: [CX - 7.2, 2.4, 10.8], mira: [CX - 11.8, 0.6, 5.4], miraA: [CX - 8.8, 2.8, 3.4], fov: 46 }, sfx: [{ s: 'triste', gain: -12 }],
      haz(S, u) { CEN(S); nev(S, 0.8); sienta(S.abuela, CX - 8.4, 1.7, 3.0, 20, 'triste'); S.abuela.pose({ armL: [40, 20], armR: [40, -20], legL: [90], legR: [90] }); S.tB.pon([nudo(S.abuela), [CX - 8.2, 2.6, 3.9], [CX - 9.6, 0.4, 4.6], ...espiral([CX - 11.8, 0, 5.4], 5, 1.9)], { color: lana, ancho: 0.9 }) } }] },
  { color: NAR, tomas: [   // Le pregunté dónde estaba la de Nico.
    { luz: 'dia', alcance: 40, cam: { de: [CX - 3.6, 4.8, 15.4], a: [CX - 3.8, 4.8, 14.8], mira: [CX - 6.0, 3.0, 4.0], fov: 46 },
      haz(S, u) { CEN(S); nev(S, 0.6); sienta(S.abuela, CX - 8.4, 1.7, 3.0, 50, 'triste'); S.abuela.pose({ legL: [90], legR: [90] }); sienta(S.nico, CX - 5.8, 1.7, 2.8, 20, 'dormido'); S.nicoBuf.visible = true; pon(S.sticky, CX - 2.8, 5.4, -110, 'triste'); S.sticky.pose({ armR: [50, -20] }); S.tB.pon([nudo(S.abuela), [CX - 8.2, 2.6, 3.9], [CX - 9.6, 0.4, 4.6], ...espiral([CX - 11.8, 0, 5.4], 5, 1.9)], { color: lana, ancho: 0.9 }) } }] },
  { color: AB, tomas: [   // La traigo puesta.
    { luz: 'dia', alcance: 40, cam: { de: [CX - 6.4, 3.9, 7.4], a: [CX - 6.5, 3.9, 7.0], mira: [CX - 8.2, 3.5, 3.2], fov: 38 }, sfx: [{ s: 'revelacion', t: 0.9, gain: -12 }],
      haz(S, u, p, env) { CEN(S); nev(S, 0.6); sienta(S.abuela, CX - 8.4, 1.7, 3.0, 30, 'triste'); dice(S.abuela, 'triste', env); S.abuela.pose({ armR: [70, -50], legL: [90], legR: [90] }); S.tB.pon([nudo(S.abuela), [CX - 8.2, 2.6, 3.9], [CX - 9.6, 0.4, 4.6], ...espiral([CX - 11.8, 0, 5.4], 5, 1.9)], { color: lana, ancho: 0.9 }) } }] },
  { color: NAR, tomas: [   // Hace un año, ella empezó a olvidarlo todo. Su bufanda se deshacía, vuelta por vuelta.
    { luz: 'recuerdo', alcance: 30, cam: { de: [RX + 4.4, 4.6, 6.4], a: [RX + 4.0, 4.4, 5.6], mira: [RX - 1.4, 3.0, -2], fov: 46 }, sfx: [{ s: 'flashback', gain: -6 }],
      haz(S, u) { CUARTO(S, 0.4); sienta(S.abuela, RX - 1.4, 1.9, -2.4, 30, 'normal'); cabeza(S.abuela, 0, -20 + Math.sin(u) * 20, 8); S.abuela.pose({ legL: [90], legR: [90] }); S.tB.pon([nudo(S.abuela), [RX - 1, 1.6, -1.4], [RX - 0.4, 0.1, -0.6], [RX + 1.4, 0.1, 0.6]], { color: lana, ancho: 0.9 }); S.hilo.pon([[RX + 1.4, 0.1, 0.6], [RX + 2.2, 0.1, 1.6 + Math.sin(u * 2) * 0.3], [RX + 3.4, 0.1, 1.4], [RX + 4.4, 0.1, 2.4]], { color: () => '#d8463c', ancho: 0.08 }) } },
    { on: 'deshacía', luz: 'recuerdo', alcance: 30, cam: { de: [RX - 0.6, 3.6, 0.8], a: [RX - 0.7, 3.5, 0.5], mira: [RX - 1.15, 2.9, -1.45], fov: 34 }, sfx: [{ s: 'rebobinar_vhs', gain: -14 }],
      haz(S, u) { CUARTO(S, 0.4); sienta(S.abuela, RX - 1.4, 1.9, -2.4, 30, 'normal'); S.abuela.pose({ legL: [90], legR: [90] }); muestraEn(S, S.abuela, filasDe(lana, 22), 22 - u * 4, 0.04); const p = S.mu.root.position, h = (22 - u * 4) * 0.063; S.hilo.pon([[p.x, p.y - h, p.z + 0.02], [p.x + 0.3, p.y - h - 0.8, p.z + 0.4], [p.x + 0.9, 0.1, p.z + 1.2], [p.x + 2.4, 0.1, p.z + 1.6]], { color: () => lana(Math.floor(22 - u * 4)), ancho: 0.06 }) } }] },
  { color: NAR, tomas: [   // Una noche ya no supo quién era su nieto.
    { luz: 'recuerdo', alcance: 30, cam: { de: [RX + 0.2, 4.0, 5.6], a: [RX + 0.2, 4.0, 5.0], mira: [RX - 0.6, 3.0, -1.4], fov: 46 }, sfx: [{ s: 'triste', gain: -14 }],
      haz(S, u) { CUARTO(S, 0.6); sienta(S.abuela, RX - 1.4, 1.9, -2.4, 30, 'normal'); cabeza(S.abuela, 0, 0, 14); S.abuela.pose({ legL: [90], legR: [90], armL: [30, 40] }); pon(S.nico, RX + 1.4, -0.8, -130, 'triste'); S.nico.pose({ armR: [60, -10] }); S.nicoPropia.visible = true; S.tN.pon(cola(S.nico, 3.6, [[RX + 1.2, 0.1, -0.9]]), { color: (i) => LANA[(i + 3) % LANA.length], ancho: 0.6, parado: true }); S.tB.pon([nudo(S.abuela), [RX - 1, 1.6, -1.4], [RX - 0.6, 0.1, -0.8]], { color: lana, ancho: 0.9 }) } }] },
  { color: NAR, tomas: [   // Nico deshizo su bufanda entera... y la tejió en la de ella.
    { luz: 'recuerdo', alcance: 30, cam: { de: [RX + 4.0, 3.6, 4.6], a: [RX + 3.8, 3.6, 4.0], mira: [RX + 2.2, 2.6, 0], fov: 46 }, sfx: [{ s: 'whoosh', gain: -12 }],
      haz(S, u) { CUARTO(S, 0.6); const k = suave(u / 1.3); pon(S.nico, RX + 2.2, 0, 20, 'triste'); S.nico.pose({ armL: [60 + Math.sin(u * 6) * 15, 25], armR: [60 - Math.sin(u * 6) * 15, -25] }); S.nicoPropia.visible = k < 0.9; const n = nudo(S.nico); S.tN.pon([n, [n[0] + 0.1, n[1] - 1.2 + k * 0.8, n[2] + 0.4], [n[0] + 0.2, n[1] - 1.4, n[2] + 0.6], [n[0] + 0.3, mez(0.1, n[1] - 1.6, k), n[2] + mez(1.6, 0.7, k)]], { color: (i) => LANA[(i + 3) % LANA.length], ancho: 0.6, parado: true }); S.ovi.visible = true; S.ovi.scale.setScalar(0.2 + k * 0.5); S.ovi.position.set(n[0] + 0.3, n[1] - 1.5, n[2] + 0.8) } },
    { on: 'tejió', luz: 'interior', alcance: 30, cam: { de: [RX - 3.6, 4.2, 3.0], a: [RX - 3.5, 4.1, 2.7], mira: [RX - 0.4, 3.0, -1.2], fov: 46 }, sfx: [{ s: 'tick', gain: -10 }, { s: 'tick', t: 0.45, gain: -10 }, { s: 'tick', t: 0.9, gain: -10 }],
      haz(S, u) { CUARTO(S, 0.8); sienta(S.abuela, RX - 1.4, 1.9, -2.4, 30, 'dormido'); cabeza(S.abuela, 18, 0, 10); S.abuela.pose({ legL: [90], legR: [90] }); pon(S.nico, RX + 0.6, -0.6, -110, 'triste'); S.nico.pose({ armL: [60, 25 + Math.sin(u * 4) * 6], armR: [60, -25 - Math.sin(u * 4) * 6] }); const n = nudo(S.nico); S.ag.visible = true; S.ag.position.set(n[0] - 0.9, n[1] - 1.0, n[2] - 0.2); S.ag.rotation.set(0, 0.2, 0); S.tB.pon([nudo(S.abuela), [RX - 1, 1.6, -1.4], [n[0] - 1.0, n[1] - 1.1, n[2] - 0.2]], { color: lana, ancho: 0.9 }); S.ovi.visible = true; S.ovi.scale.setScalar(0.7 - u * 0.15); S.ovi.position.set(RX + 0.9, 0.35, 0.6) } }] },
  { color: NAR, tomas: [   // En la mañana, su abuela dijo su nombre.
    { luz: 'recuerdo', alcance: 30, cam: { de: [RX - 0.2, 3.8, 3.8], a: [RX - 0.2, 3.8, 3.4], mira: [RX - 0.8, 3.0, -2.0], fov: 46 }, sfx: [{ s: 'angel', t: 0.6, gain: -14 }],
      haz(S, u) { CUARTO(S, 0); S.Q.cortina(0); sienta(S.abuela, RX - 1.4, 1.9, -2.4, 40, 'feliz'); S.abuela.pose({ legL: [90], legR: [90], armL: [80, 40], armR: [80, -10] }); pon(S.nico, RX + 0.2, -1.0, -130, 'asombro'); S.nico.pose({ armL: [70, 20], armR: [70, -20] }); S.tB.pon([nudo(S.abuela), [RX - 1, 1.6, -1.4], [RX - 0.4, 0.1, -0.6], [RX + 1.4, 0.1, 0.6]], { color: lana, ancho: 0.9 }); S.frente = [RX + 1, 5, 2, 1.4, '#fff2dc'] } }] },
  { color: NAR, tomas: [   // Y a Nico no le quedó ni un recuerdo.
    { luz: 'recuerdo', alcance: 30, cam: { de: [RX + 2.5, 4.4, 6.2], a: [RX + 2.5, 4.3, 5.6], mira: [RX + 2.5, 3.8, -4], fov: 44 }, sfx: [{ s: 'viento', gain: -16 }],
      haz(S, u) { CUARTO(S, 0); S.silla.visible = false; pon(S.nico, RX + 2.5, -5.6, 180, 'normal'); cabeza(S.nico, -6, 0) } }] },
  { color: NAR, tomas: [   // El vacío no era él. Era el hueco que dejó su bufanda.
    { luz: 'dia', alcance: 40, cam: { de: [CX - 3.0, 4.2, 10.4], a: [CX - 3.4, 4.2, 9.8], mira: [CX - 6.2, 3.2, 3.0], fov: 44 },
      haz(S, u) { CEN(S); nev(S, 0.6); sienta(S.nico, CX - 5.8, 1.7, 2.8, 20, 'normal'); S.nicoBuf.visible = true; sienta(S.abuela, CX - 8.4, 1.7, 3.0, 50, 'calma'); S.abuela.pose({ legL: [90], legR: [90], armR: [60, -40] }); pon(S.sticky, CX - 2.6, 4.4, -110, 'calma'); S.tB.pon([nudo(S.abuela), [CX - 8.2, 2.6, 3.9], [CX - 9.6, 0.4, 4.6], ...espiral([CX - 11.8, 0, 5.4], 5, 1.9)], { color: lana, ancho: 0.9 }) } },
    { on: 'hueco', luz: 'dia', alcance: 40, cam: { de: [CX - 5.2, 3.5, 5.6], a: [CX - 5.3, 3.5, 5.3], mira: [CX - 5.8, 3.3, 2.8], fov: 36 },
      haz(S, u) { CEN(S); nev(S, 0.6); sienta(S.nico, CX - 5.8, 1.7, 2.8, 20, 'triste'); S.nicoBuf.visible = true; cabeza(S.nico, 8, 0) } }] },
  { color: NAR, tomas: [   // Y esta mañana, la mitad que le di tejió su primera vuelta.
    { luz: 'dia', alcance: 50, cam: { de: [1.4, 3.6, 30], a: [1.2, 3.4, 27], mira: [0, 2.6, 16], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); nev(S, 0.5); anda(S.nico, -0.8, 12, 1.2, u, 10, 'calma'); S.nicoBuf.visible = true; anda(S.sticky, 2.4, 11, 1.2, u, 0, 'calma', 1) } },
    { on: 'primera', luz: 'dia', alcance: 40, cam: { de: [0.28, 3.35, 15.8], a: [0.26, 3.3, 15.6], mira: [0.2, 3.0, 14.25], fov: 30 }, sfx: [{ s: 'pop', t: 0.3, gain: -6 }],
      haz(S, u) { CALLE(S); nev(S, 0.5); pon(S.nico, 0, 13.6, 0, 'calma'); S.nicoBuf.visible = true; muestraEn(S, S.nico, filasDe(azul, 6), 6 + suave((u - 0.2) / 1.0), 0.03); cerca(S, S.nico, 3.6, 32, 0.25) } }] },
  { color: NAR, tomas: [   // Era azul... y salía yo.   (corte seco)
    { luz: 'dia', alcance: 40, cam: { de: [0.28, 3.3, 15.5], a: [0.27, 3.25, 15.3], mira: [0.2, 2.75, 14.25], fov: 30 }, sfx: [{ s: 'ding', t: 0.9, gain: -6 }],
      haz(S, u) { CALLE(S); nev(S, 0.5); pon(S.nico, 0, 13.6, 0, 'calma'); S.nicoBuf.visible = true; muestraEn(S, S.nico, [...filasDe(azul, 7), { c: '#2a7af2', d: 'sticky' }], 7 + suave(u / 1.1) * 9, 0.03); cerca(S, S.nico, 3.2, 30, 0.62) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), E: escuela(), K: centro(), Q: cuarto({ pared: '#c8b89a' }), Q2: cuarto({ pared: '#e8c4c8' }) }
    S.E.root.position.set(EX, 0, 0); S.K.root.position.set(CX, 0, 0); S.Q.root.position.set(RX, 0, 0); S.Q2.root.position.set(BX, 0, 0)
    const blanco = M('#f2f6fb', { rug: 1 }); S.suelo = new T.Group(); caja(S.suelo, 400, 0.13, 400, blanco, 0, -0.06, -20, 20)
    S.sueloE = new T.Group(); caja(S.sueloE, 160, 0.13, 160, blanco, EX, -0.06, 0, 20); S.sueloK = new T.Group(); caja(S.sueloK, 120, 0.13, 120, blanco, CX, -0.06, 10, 20)
    S.nv = nieve(1500, [0, 0, 0], 30)
    const wear = [['nerd', '#111111'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear }); S.sticky.piel = '#f4f4f4'
    S.nico = Classic({ name: 'nico', skin: '#e8b888', skinKeep: true, scale: 0.76, hair: { style: 'messy', color: '#5a3a22' }, top: { kind: 'sweater', color: '#9fb3c4', inner: '#dfe6ee' }, pants: { kind: 'jeans', color: '#3a4a62' } }); S.nico.piel = '#e8b888'
    S.abuela = Classic({ name: 'abuela', skin: '#e8b888', skinKeep: true, body: 'girl', scale: 0.88, hair: { style: 'bun', color: '#e4e4ea' }, top: { kind: 'sweater', color: '#5f8a7a' }, pants: { kind: 'skirt', color: '#4a3a5a', shoes: '#6a4a3a' } }); S.abuela.piel = '#e8b888'
    S.chela = Classic({ name: 'chela', skin: '#f2d2b6', skinKeep: true, body: 'girl', scale: 0.9, hair: { style: 'bun', color: '#b9bcc6' }, top: { kind: 'sweater', color: '#a86fb0' }, pants: { kind: 'skirt', color: '#5c4a7a', shoes: '#ff8ab8' } }); S.chela.piel = '#f2d2b6'
    S.cartero = Classic({ name: 'cartero', skin: '#c98d62', skinKeep: true, hair: { style: 'slick', color: '#1c1410' }, top: { kind: 'uniform', color: '#2a4a8a' }, pants: { kind: 'plain', color: '#22304a' }, wear: [['bag', '#8a5a36']] }); S.cartero.piel = '#c98d62'
    S.alcalde = Classic({ name: 'alcalde', skin: '#f0c8a8', skinKeep: true, hair: { style: 'swept', color: '#9a9aa4' }, top: { kind: 'suit', color: '#5a1f2a', tie: '#d8b04a' }, pants: { kind: 'plain', color: '#2a1a1e' } }); S.alcalde.piel = '#f0c8a8'
    S.ana = Classic({ name: 'ana', skin: '#d8a070', skinKeep: true, body: 'girl', scale: 0.8, hair: { style: 'pigtails', color: '#2a1a12' }, top: { kind: 'jacket', color: '#e85a8a' }, pants: { kind: 'jeans', color: '#2e3a52' } }); S.ana.piel = '#d8a070'
    S.bebe = Classic({ name: 'bebe', skin: '#f2d2b6', skinKeep: true, scale: 0.42, hair: { style: 'none' }, top: { kind: 'onesie', color: '#ffd0e0' }, pants: { kind: 'plain', color: '#ffd0e0' } }); S.bebe.piel = '#f2d2b6'
    const libres = Array.from({ length: 200 }, (_, i) => i + 1200).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.papa = someone(libres[0]); S.mama = someone(libres[1]); S.v = libres.slice(2, 5).map((q) => someone(q)); S.k = libres.slice(5, 9).map((q) => { const c = someone(q); c.root.scale.setScalar(0.78); return c })
    S.todos = [S.sticky, S.nico, S.abuela, S.chela, S.cartero, S.ana, S.alcalde, S.bebe, S.papa, S.mama, ...S.v, ...S.k]; for (const c of S.todos) scene.add(c.root)
    // bufandas puestas: Sticky azul; Nico la mitad azul (nicoBuf) o la suya de antes (nicoPropia); los demás de colores
    const ponle = (c, col) => { const g = puesta(col); c.parts.torso.parent.add(g); return g }
    ponle(S.sticky, '#2a7af2'); S.nicoBuf = ponle(S.nico, '#2a7af2'); S.nicoPropia = ponle(S.nico, LANA[3]); ponle(S.abuela, LANA[0]); ponle(S.chela, LANA[1]); ponle(S.ana, '#e85a8a'); ponle(S.bebe, '#f6e8c8')
    ponle(S.cartero, LANA[2]); ponle(S.papa, LANA[4]); ponle(S.mama, LANA[5]); S.v.forEach((c, i) => ponle(c, LANA[(i + 6) % LANA.length])); S.k.forEach((c, i) => ponle(c, LANA[(i + 2) % LANA.length]))
    S.tC = tira(); S.tS = tira(); S.tA = tira(); S.tB = tira(); S.tN = tira(); S.hilo = tira({ fila: 0.5 }); S.tiras = [S.tC, S.tS, S.tA, S.tB, S.tN, S.hilo]
    S.mu = muestra(0.82, 13); S.posa = muestra(0.9, 9)
    S.perro = perro(1.1, '#d8a868'); S.cartas = [0, 1, 2].map((i) => carta([['Para: Chela', 'Para: Tere', 'Para: Rosa'][i], 'el de la esquina']))
    S.mesa = new T.Group(); caja(S.mesa, 2.6, 0.2, 2.6, M('#8a5a36', { tex: 'wood' }), 0, 3.0, 0); caja(S.mesa, 0.3, 3.0, 0.3, M('#3a2a1a'), 0, 0, 0); caja(S.mesa, 1.4, 0.15, 1.4, M('#3a2a1a'), 0, 0, 0)
    S.taza = taza(); S.pas = pastel(1); S.ag = agujas(); S.ovi = ovillo(1, LANA[3], LANA[1]); S.ovis = new T.Group(); for (const [x, z, r, c] of [[RX + 4.6, -3.4, 0.5, 0], [RX + 4.0, -4.6, 0.4, 2], [RX + 5.2, -5.0, 0.45, 4]]) { const o = ovillo(r, LANA[c], LANA[c + 1]); o.position.set(x, r, z); S.ovis.add(o) }
    S.silla = new T.Group(); { const m = M('#8a5a36', { tex: 'wood' }); caja(S.silla, 2, 0.2, 2, m, RX + 2.5, 1.5, -2.6); caja(S.silla, 2, 2.6, 0.2, m, RX + 2.5, 1.5, -1.6); for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) caja(S.silla, 0.18, 1.5, 0.18, m, RX + 2.5 + x, 0, -2.6 + z) }
    S.sillon = new T.Group(); { const m = M('#7a4a6a', { tex: 'fabric', liso: 1 }); caja(S.sillon, 2.8, 1.7, 2.6, m, RX - 1.4, 0, -2.6); caja(S.sillon, 2.8, 3.2, 0.6, m, RX - 1.4 - 0.9 * 0.5, 1.7, -3.7); for (const s of [-1, 1]) caja(S.sillon, 0.5, 1.2, 2.6, m, RX - 1.4 + s * 1.4, 1.7, -2.6); S.sillon.children.forEach((o) => { o.position.x -= RX - 1.4; o.position.z += 2.6 }); S.sillon.position.set(RX - 1.4, 0, -2.6); S.sillon.rotation.y = 30 * R }
    S.bancaK = banca(6.4); S.bancaK.position.set(CX - 7, 0, 3)
    S.cosas = [S.C.root, S.E.root, S.K.root, S.Q.root, S.Q2.root, S.suelo, S.sueloE, S.sueloK, S.nv.root, ...S.tiras.map((t) => t.root), S.mu.root, S.posa.root, S.perro, ...S.cartas.map((c) => c.root), S.mesa, S.taza, S.pas.root, S.ag, S.ovi, S.ovis, S.silla, S.sillon, S.bancaK]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.nicoBuf.visible = false; S.nicoPropia.visible = false; S.ovi.scale.setScalar(1)
    S.frente = null; S.nevada = 0
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    S.camX = null; S.silla.position.x = 0; camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env); if (S.camX) camara(camera, S.camX, q.p, env.globalT)
    if (S.nevada > 0) { S.nv.cae(S.t * (0.6 + S.nevada * 0.4)); S.nv.root.position.set(m[0], Math.max(0, camera.position.y - 14), m[2]); S.nv.root.material.size = 0.3 + S.nevada * 0.08 }
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); if (S.C.root.visible) S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H } = env
    if (env.globalT < 1.7) {   // gancho del primer segundo: tres palabras grandes, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.45 ? (1.7 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.12)}px "Lilita One"`
      for (const [t, y, col] of [['TU BUFANDA', -W * 0.07, '#ffffff'], ['= RECUERDOS', W * 0.07, '#6ab4ff']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
