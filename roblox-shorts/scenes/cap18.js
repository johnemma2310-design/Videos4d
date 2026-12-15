// Capítulo 18: EN ESTE PUEBLO, NUNCA LE DIGAS AL ASCENSORISTA EN QUÉ PISO VIVES!!! (motor de cine, ver cine/nucleo.js)
// Brief de viralidad (2026-12-14): el primer cuadro es el monstruo grande, de día y sin texto; la regla completa antes del
// segundo 2; susto antes del 6; Lupe la rompe en el 4; pantalla del elevador en el overlay (13 → 7); giro: piso 14 en un
// edificio de 13; el Ascensorista le habla a cámara; el último plano repite el primero (bucle) y corta en seco.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja } from '../cine/nucleo.js'
import { ascensorista } from '../cine/ascensorista.js'
import { vestibulo, pasillo, torre, botonera, carta } from '../cine/edificio.js'
import { calle } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', LU = '#ffe07a', AS = '#ff7a6a'
const VX = 1000, PX = 400, LX = 700, TZ = -128   // vestíbulo, pasillo, depa de Lupe; la torre está al fondo de la calle (z -128, frente en z -120)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'XYZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const tapaBoca = (c, k = 1) => c.pose({ armL: [150 * k, -50 * k], armR: [150 * k, -50 * k] })
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const carga = (S, c, o, alto = 2.9) => { const p = c.root.position, g = c.root.rotation.y; o.visible = true; o.position.set(p.x + Math.sin(g) * 0.95, alto, p.z + Math.cos(g) * 0.95); o.rotation.set(0, g, 0); c.pose({ armL: [80, 12], armR: [80, -12] }) }
// el Ascensorista; por defecto mira a la cámara. En el vestíbulo vive doblado dentro de la cabina.
const A = (S, o = {}) => S.A.pon({ t: S.t, mira: S.cam.position.toArray(), piso: 13, ...o })
const ELEV = (S, o = {}) => A(S, { pos: [VX, 0, -18.6], cabeza: [VX, 10.4, -11.6], inclina: 18, manoD: [VX + 4.4, 7.2, -13.2], ...o })
const VES = (S, abre = 1, cab = 1) => { S.V.root.visible = true; S.V.abre(abre); S.V.cabina(cab) }
const PAS = (S, piso, n, rojo = false, luz = 1) => { S.Pa.root.visible = true; S.Pa.piso(piso); S.Pa.pantalla(n, rojo, luz); S.Pa.apliques(0.3); S.Pa.abre(0); S.Pa.cabina(0); S.Pa.reja(true) }
const CALLE = (S) => { S.C.root.visible = true; S.To.root.visible = true; S.plaza.visible = true }
const TORRE = (S, piso, k = 1, color = '#ff3020') => { CALLE(S); S.To.cabina(piso, k, color) }
const DEPA = (S) => { S.Q.root.visible = true; S.Q.lampara(0); S.Q.cortina(1); S.cajas.visible = true; S.rendija.visible = true; S.luzRend.intensity = 26 }
const num = (S, n, rojo = false) => (S.num = [n, rojo])

const lineas = [
  { color: NAR, tomas: [   // En este pueblo nunca le digas en qué piso vives.  (+ susto)
    { luz: 'dia', alcance: 40, cam: { de: [VX + 2.4, 3.0, 2.6], a: [VX + 2.1, 3.4, 0.8], mira: [VX, 8.8, -11.6], fov: 58 }, sfx: [{ s: 'golpe', gain: 0 }, { s: 'ding', t: 0.05, gain: -6 }, { s: 'riser', t: 0.1, gain: -12 }],
      haz(S, u) { VES(S); ELEV(S, { cabeza: [VX, 9.8 - suave(u / 1.8) * 0.6, -11.6] }); pon(S.sticky, VX - 1.7, -3.4, 165, 'terror'); S.sticky.pose({ armL: [20, 20], armR: [20, -20] }); cabeza(S.sticky, -26, 0); S.frente = [VX + 1, 9, -6, 1.4, '#fff2dc'] } },
    { on: 2.1, luz: 'dia', alcance: 40, cam: { de: [VX + 0.3, 9.6, -3.6], a: [VX + 0.2, 9.6, -4.4], mira: [VX, 9.4, -11.6], fov: 50 }, sfx: [{ s: 'boom_grave', gain: -1 }, { s: 'augh_grito', t: 0.05, gain: -10 }],
      haz(S, u) { VES(S); ELEV(S, { cabeza: [VX, 9.4, -11.6], boca: suave(u / 0.25), piso: 7 + 6 * Math.sin(u * 24) * cl(1.3 - u), ladeo: Math.sin(u * 30) * 2 * cl(1 - u), baja: 1 }); S.frente = [VX, 10, -6, 1.2, '#fff2dc'] } }] },
  { color: LU, tomas: [   // ¡Al siete, por favor!
    { luz: 'dia', alcance: 40, cam: { de: [VX + 7.6, 4.6, -10.2], a: [VX + 7.2, 4.6, -9.8], mira: [VX - 1.6, 4.2, -7.6], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u, p, env) { VES(S); ELEV(S, { mira: [VX - 1.6, 4.5, -8.4] }); pon(S.lupe, VX - 1.6, -8.2, 170, 'feliz'); dice(S.lupe, 'feliz', env); carga(S, S.lupe, S.caja1); S.frente = [VX + 4, 5, -9, 1.6, '#fff2dc'] } }] },
  { color: NAR, tomas: [   // Lupe era nueva. Se acababa de mudar al edificio de la plaza... y nadie le avisó.
    { luz: 'dia', alcance: 90, cam: { de: [-1.0, 3.6, -94], a: [-1.4, 3.9, -96], mira: [-2, 13, -122], fov: 66 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { TORRE(S, 1, 0.4, '#ffd08a'); S.To.ventanas(() => 0); anda(S.lupe, -3.4, -105, 1.2, u, 180, 'feliz'); carga(S, S.lupe, S.caja1); S.cajas2.visible = true } },
    { on: 'nadie', luz: 'dia', alcance: 40, cam: { de: [VX + 5.6, 4.6, 6], a: [VX + 6.0, 4.6, 5.2], mira: [VX + 13.5, 4.0, -3], fov: 48 }, sfx: [{ s: 'silencio_incomodo', gain: -6 }],
      haz(S, u) { VES(S); ELEV(S, { mira: [VX - 1.6, 4.5, -8.4] }); for (const [i, x, z, g] of [[0, 13.6, -4.6, -120], [1, 15.2, -1.6, -110], [2, 12.6, 0.6, -140]]) { pon(S.v[i], VX + x, z, g, 'miedo'); tapaBoca(S.v[i], i === 1 ? 0 : 1) } cara(S.v[1], 'miedo'); S.v[1].pose({ armR: [150, -60] }) } }] },
  { color: NAR, tomas: [   // El botones sonrió. La flecha de su cara giró sola... y se clavó en el siete.
    { luz: 'dia', alcance: 40, cam: { de: [VX - 3.6, 5.2, -2.6], a: [VX - 3.2, 5.6, -3.4], mira: [VX, 9.6, -11.6], fov: 50 },
      haz(S, u) { VES(S); ELEV(S, { mira: [VX - 1.6, 4.5, -8.4], cabeza: [VX - 0.3, 9.6, -11.8] }); pon(S.lupe, VX - 1.6, -8.4, 175, 'feliz'); carga(S, S.lupe, S.caja1) } },
    { on: 'flecha', luz: 'dia', alcance: 40, cam: { de: [VX + 0.2, 10.4, -5.4], a: [VX + 0.15, 10.4, -6.0], mira: [VX, 10.4, -11.6], fov: 44 }, sfx: [{ s: 'reloj_tictac', gain: -6 }, { s: 'ding', t: 1.95, gain: -4 }],
      haz(S, u) { VES(S); ELEV(S, { cabeza: [VX, 10.0, -11.6], piso: 7 + 6 * Math.cos(u * 4.2) * Math.exp(-u * 1.4) }); S.frente = [VX, 10, -6, 1.2, '#fff2dc'] } }] },
  { color: NAR, tomas: [   // Las puertas se cerraron. Y en todo el vestíbulo, nadie volvió a hablar.
    { luz: 'dia', alcance: 40, cam: { de: [VX + 0.4, 5.2, -2.4], a: [VX + 0.4, 5.2, -3.4], mira: [VX, 6.2, -14], fov: 50 }, sfx: [{ s: 'whoosh', gain: -8 }, { s: 'portazo', t: 1.3, gain: -6 }],
      haz(S, u) { VES(S, 1 - suave(u / 1.4)); A(S, { pos: [VX + 0.6, 0, -19.4], cabeza: [VX + 0.6, 10.0, -16.4], inclina: 14, mira: [VX - 1, 4.5, -15.4], manoD: [VX + 2.2, 5.5, -15.4] }); pon(S.lupe, VX - 1.2, -15.0, 0, 'miedo'); S.lupe.pose({ armL: [30, 30], armR: [30, -30] }) } },
    { on: 'vestíbulo', luz: 'dia', alcance: 50, cam: { de: [VX - 9, 8, 11], a: [VX - 8.4, 8.2, 10], mira: [VX + 1, 8, -10], fov: 58 }, sfx: [{ s: 'tick', t: 0.3, gain: -10 }, { s: 'tick', t: 0.9, gain: -10 }, { s: 'tick', t: 1.5, gain: -10 }],
      haz(S, u) { VES(S, 0, 0); S.V.dial.pon({ piso: mez(1, 7, suave(u / 1.8)) }); for (const [i, x, z, g] of [[0, 9.0, -2, -150], [1, 11.6, 3, -130], [2, 6.0, 4.4, 160], [3, -6, 1, 150]]) { pon(S.v[i], VX + x, z, g, 'miedo'); tapaBoca(S.v[i], i % 2) } } }] },
  { color: NAR, tomas: [   // A medianoche, el elevador empezó a bajar solo. Trece.
    { luz: 'noche', alcance: 120, cam: { de: [6, 5, -78], a: [5.4, 5.6, -82], mira: [0, 32, -122], fov: 60 }, sfx: [{ s: 'campana', gain: -6 }, { s: 'viento', gain: -10 }],
      haz(S, u) { TORRE(S, 13); S.To.ventanas((f, x) => (f === 4 && x < 0) || (f === 10 && x > 6) ? 0.5 : 0) } },
    { on: 'trece', luz: 'interior_azul', alcance: 40, cam: { de: [PX + 0.5, 9.4, -26.4], a: [PX + 0.4, 9.6, -27.4], mira: [PX, 11.4, -33.4], fov: 42 }, sfx: [{ s: 'ding', gain: -6 }],
      haz(S, u) { PAS(S, 7, 13); num(S, 13) } }] },
  { color: NAR, tomas: [   // Doce. Once. Va bajando piso por piso... hasta el tuyo.
    { luz: 'noche', alcance: 120, cam: { de: [3, 36, -98], a: [3, 35, -99], mira: [0, 47, -120], fov: 50 }, sfx: [{ s: 'tick', gain: -6 }, { s: 'tick', t: 1.1, gain: -6 }, { s: 'tictac', t: 0.2, gain: -10 }],
      haz(S, u) { TORRE(S, mez(12, 11, suave((u - 0.6) / 0.6))); S.To.ventanas(() => 0); num(S, u < 1.1 ? 12 : 11) } },
    { on: 'va', luz: 'interior_azul', alcance: 40, cam: { de: [PX + 2.5, 5.5, 4], a: [PX + 1.2, 5.2, -4], mira: [PX - 5.9, 4.4, -10], fov: 50 },
      haz(S, u) { PAS(S, 7, 11); num(S, 11) } }] },
  { color: NAR, tomas: [   // Lupe pegó la oreja a su puerta. Por la rendija entraba una luz roja.
    { luz: 'interior_azul', alcance: 30, cam: { de: [LX + 5.0, 4.6, 6.4], a: [LX + 5.3, 4.6, 5.8], mira: [LX + 8.3, 4.0, 0.6], fov: 46 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u) { DEPA(S); pon(S.lupe, LX + 8.3, 0.6, 0, 'miedo'); cabeza(S.lupe, 0, 0, -22); S.lupe.pose({ armL: [100, 20] }); num(S, 10); S.frente = [LX + 7, 2, 4, 2, '#ff4030'] } },
    { on: 'rendija', luz: 'interior_azul', alcance: 30, cam: { de: [LX + 6.2, 0.8, 5.0], a: [LX + 6.4, 0.8, 4.4], mira: [LX + 9.0, 0.3, 0.5], fov: 42 },
      haz(S, u) { DEPA(S); pon(S.lupe, LX + 8.3, 0.6, 0, 'miedo'); num(S, 10) } }] },
  { color: NAR, tomas: [   // Aquí nadie dice su piso. Los buzones no tienen números, y en las cartas escribimos: el de la esquina.
    { luz: 'dia', alcance: 40, cam: { de: [VX + 10.4, 5.0, 2.6], a: [VX + 10.8, 5.0, 2.0], mira: [VX + 17.9, 5.8, -2.6], fov: 50 },
      haz(S, u) { VES(S, 0, 0); pon(S.v[0], VX + 16.4, -6.6, 90, 'miedo'); S.v[0].pose({ armR: [80, -10] }); pon(S.v[1], VX + 14.6, -9.4, 60, 'normal'); tapaBoca(S.v[1], 1); num(S, 10) } },
    { on: 'cartas', luz: 'dia', alcance: 40, cam: { de: [VX + 14.6, 4.5, 3.4], a: [VX + 14.6, 4.5, 3.1], mira: [VX + 14.6, 4.4, -1.6], fov: 40 }, sfx: [{ s: 'papel', gain: -4 }],
      haz(S, u) { VES(S, 0, 0); pon(S.v[0], VX + 15.6, -1.0, 80, 'miedo'); S.carta.root.visible = true; S.carta.root.position.set(VX + 14.6, 4.4 + Math.sin(u * 2) * 0.03, -1.6); S.carta.root.rotation.set(-0.1, 0, 0.04); num(S, 10) } }] },
  { color: NAR, tomas: [   // Ni el repartidor de pizza pregunta. Deja la caja en la banqueta y se va corriendo.
    { luz: 'dia', alcance: 90, cam: { de: [-1.6, 3.8, -113], a: [-1.4, 3.8, -112], mira: [3.4, 3.4, -104], fov: 54 }, sfx: [{ s: 'pasos', gain: -8 }],
      haz(S, u) { TORRE(S, 1, 0.3, '#ffd08a'); S.To.ventanas(() => 0); anda(S.pizza, 3.4, -101, 1.6, u, 180, 'normal'); carga(S, S.pizza, S.pizzaC, 3.0); num(S, 10) } },
    { on: 'deja', luz: 'dia', alcance: 90, cam: { de: [-5.4, 3.0, -117.6], a: [-5.0, 3.0, -117.0], mira: [3, 1.6, -113.6], fov: 54 }, sfx: [{ s: 'drop', gain: -6 }, { s: 'yeet', t: 0.6, gain: -10 }],
      haz(S, u) { TORRE(S, 1, 0.3, '#ffd08a'); S.To.ventanas(() => 0); S.pizzaC.visible = true; S.pizzaC.position.set(3.4, 0.15, -115.4); S.pizzaC.rotation.set(0, 0, 0)
        if (u < 0.6) { pon(S.pizza, 3.4, -113.6, 180, 'miedo'); S.pizza.pose({ torso: [40, 0, 0], armL: [70, 10], armR: [70, -10] }) } else anda(S.pizza, 3.4, -113.6, 7, u - 0.6, 20, 'terror'); num(S, 10) } }] },
  { color: NAR, tomas: [   // Lupe corrió a la escalera de emergencia. Tenía una reja de acordeón. Nueve.
    { luz: 'interior_azul', alcance: 40, cam: { de: [PX - 1.5, 6, 2], a: [PX - 1.0, 6, 0], mira: [PX + 2, 4, -22], fov: 52 }, sfx: [{ s: 'pasos', gain: -4 }],
      haz(S, u) { PAS(S, 7, 10); S.Pa.puerta('B', 1); anda(S.lupe, PX - 4, -10, 4.2, u, 150, 'terror'); num(S, 10) } },
    { on: 'reja', luz: 'interior_azul', alcance: 40, cam: { de: [PX + 0.8, 5.0, -30.4], a: [PX + 1.0, 5.0, -30.0], mira: [PX + 5.0, 4.6, -25.4], fov: 50 }, sfx: [{ s: 'golpe', gain: -6 }, { s: 'golpe', t: 0.5, gain: -8 }],
      haz(S, u) { PAS(S, 7, 10); pon(S.lupe, PX + 4.3, -24.8, 120, 'terror'); const k = Math.sin(u * 14) * 10; S.lupe.pose({ armL: [120 + k, 10], armR: [120 - k, -10] }); num(S, 10) } },
    { on: 'nueve', luz: 'interior_azul', alcance: 40, cam: { de: [PX + 3.4, 5.6, -21.2], a: [PX + 3.2, 5.8, -21.8], mira: [PX, 10.6, -33.4], fov: 46 }, sfx: [{ s: 'tick', gain: -4 }],
      haz(S, u) { PAS(S, 7, 9); pon(S.lupe, PX + 4.4, -25.4, 160, 'terror'); num(S, 9) } }] },
  { color: NAR, tomas: [   // Las escaleras no sirven. Son de él.
    { luz: 'interior_azul', alcance: 40, cam: { de: [PX + 1.2, 5.6, -21.6], a: [PX + 1.4, 5.6, -22.0], mira: [PX + 5.6, 6.4, -26], fov: 46 },
      haz(S, u) { PAS(S, 7, 9); num(S, 9) } },
    { on: 'son', luz: 'interior_rojo', alcance: 40, cam: { de: [PX, 7.6, -23.4], a: [PX, 7.8, -24.4], mira: [PX, 8.8, -35], fov: 36 }, sfx: [{ s: 'latido', gain: -2 }],
      haz(S, u) { PAS(S, 7, 9, true); S.Pa.abre(0.26); S.Pa.cabina(0.3, '#ff3020'); A(S, { pos: [PX, 0, -38.8], cabeza: [PX, 9.2, -35.6], inclina: 18, baja: 1, piso: 9, manoD: [PX + 0.3, 7.4 + Math.sin(u * 4) * 0.4, -34.0] }); num(S, 9) } }] },
  { color: NAR, tomas: [   // Yo vivo en el último piso. Bajé a buscarla.
    { luz: 'interior_azul', alcance: 40, cam: { de: [PX + 1.4, 5.0, -2], a: [PX + 1.2, 5.0, -3], mira: [PX, 4.2, -16], fov: 48 }, sfx: [{ s: 'pasos', gain: -6 }],
      haz(S, u) { PAS(S, 13, 9); anda(S.sticky, PX - 0.5, -17, 1.4, u, 0, 'decidido'); num(S, 9); S.frente = [PX, 6, -8, 2.2, '#ffd8a8'] } },
    { on: 'bajé', luz: 'interior_azul', alcance: 40, cam: { de: [PX - 1.8, 5.2, 9], a: [PX - 1.6, 5.2, 7.6], mira: [PX, 3.4, -14], fov: 50 }, sfx: [{ s: 'pasos', gain: -6 }],
      haz(S, u) { PAS(S, 8, 9); anda(S.sticky, PX + 0.4, -3, 1.6, u, 180, 'miedo'); num(S, 9); S.frente = [PX, 7, 3, 2.2, '#ffd8a8'] } }] },
  { color: NAR, tomas: [   // Ocho. Las puertas se abrieron un poquito... y un guante blanco, larguísimo, tanteó la pared.
    { luz: 'interior_azul', alcance: 40, cam: { de: [PX + 3.0, 5.2, -3], a: [PX + 2.8, 5.2, -4], mira: [PX - 1.2, 5.4, -28], fov: 56 }, sfx: [{ s: 'ding', gain: -6 }, { s: 'whoosh', t: 1.1, gain: -12 }],
      haz(S, u) { PAS(S, 8, 8, false); S.Pa.abre(suave((u - 1.1) / 1.0) * 0.16); S.Pa.cabina(0.3, '#ff3020'); A(S, { pos: [PX, 0, -38.8], cabeza: [PX, 9.2, -35.6], inclina: 18, baja: 1, piso: 8 }); pon(S.sticky, PX - 3.2, -9, 150, 'terror'); S.sticky.pose({ armL: [20, 30], armR: [20, -30] }); num(S, 8) } },
    { on: 'guante', luz: 'interior_azul', alcance: 40, cam: { de: [PX - 2.0, 6.2, -25.6], a: [PX - 1.8, 6.2, -26.2], mira: [PX + 1.6, 6.2, -33.6], fov: 44 }, sfx: [{ s: 'latido', gain: -2 }],
      haz(S, u) { PAS(S, 8, 8); S.Pa.abre(0.16); S.Pa.cabina(0.3, '#ff3020'); const k = suave(u / 1.2); A(S, { pos: [PX, 0, -38.8], cabeza: [PX, 9.2, -35.6], inclina: 18, baja: 1, piso: 8, manoD: [mez(PX + 0.6, PX + 4.0, k), 6.4 + Math.sin(u * 3) * 0.6, mez(-35.5, -33.0, k)] }); num(S, 8) } }] },
  { color: NAR, tomas: [   // Siete.
    { luz: 'interior_rojo', alcance: 40, cam: { de: [PX + 0.1, 10.8, -29.4], a: [PX + 0.1, 10.9, -30.0], mira: [PX, 11.4, -33.4], fov: 38 }, sfx: [{ s: 'ding', gain: -2 }, { s: 'boom_grave', t: 0.1, gain: -6 }],
      haz(S, u) { PAS(S, 7, 7, true); num(S, 7, true) } }] },
  { color: AS, tomas: [   // Su piso... señorita.
    { luz: 'interior_rojo', alcance: 40, cam: { de: [PX - 4.4, 4.6, -3.6], a: [PX - 4.2, 4.8, -4.2], mira: [PX - 1.0, 6.8, -12.4], fov: 60 }, sfx: [{ s: 'puerta', gain: -6 }],
      haz(S, u, p, env) { PAS(S, 7, 7, true); S.Pa.puerta('B', 0.5); A(S, { pos: [PX + 2.4, 0, -16], giro: -30, cabeza: [PX - 1.4, 8.4, -12.4], inclina: 26, piso: 7, baja: 1, boca: hablaDe(env) * 0.25, manoI: [PX - 3.6, 6.6, -12] }); pon(S.lupe, PX - 4.8, -9.6, 120, 'terror'); num(S, 7, true); S.frente = [PX - 2, 6, -8, 2.5, '#ff6a50'] } }] },
  { color: NAR, tomas: [   // La abrazó con sus brazos de reja... y las puertas se cerraron.
    { luz: 'interior_rojo', alcance: 40, cam: { de: [PX + 4.4, 5.4, -1.6], a: [PX + 4.0, 5.4, -2.6], mira: [PX - 3.2, 5.6, -10], fov: 56 }, sfx: [{ s: 'bambu_golpe', gain: -8 }],
      haz(S, u) { PAS(S, 7, 7, true); S.Pa.puerta('B', 0.5); const k = suave(u / 0.8); A(S, { pos: [PX + 1.6, 0, -14], giro: -40, cabeza: [PX - 2.4, 7.8, -10.8], inclina: 28, piso: 7, baja: 1, boca: 0.4, manoI: [mez(PX - 2, PX - 4.4, k), 4.2, -8.2], manoD: [mez(PX - 2, PX - 4.4, k), 4.6, -10.8] }); pon(S.lupe, PX - 4.6, -9.6, 120, 'terror'); S.lupe.pose({ armL: [40, 40], armR: [40, -40] }); num(S, 7, true) } },
    { on: 'puertas', luz: 'interior_rojo', alcance: 40, cam: { de: [PX, 5.6, -17], a: [PX, 5.6, -18], mira: [PX, 6.4, -34], fov: 50 }, sfx: [{ s: 'whoosh', gain: -8 }, { s: 'portazo', t: 0.9, gain: -4 }],
      haz(S, u) { PAS(S, 7, 7, true); S.Pa.abre(1 - suave(u / 1.0)); S.Pa.cabina(0.25, '#ff3020'); A(S, { pos: [PX + 0.6, 0, -39.2], cabeza: [PX + 0.6, 9.4, -36.4], inclina: 16, piso: 7, baja: 1, mira: [PX - 1.2, 4.2, -36], manoI: [PX - 0.4, 4.6, -35.6], manoD: [PX - 2.2, 4.6, -35.8] }); pon(S.lupe, PX - 1.3, -35.8, 0, 'terror'); num(S, 7, true) } }] },
  { color: NAR, tomas: [   // Al día siguiente, el botón del siete ya no estaba. Y en su cara había un siete nuevo... con la cara de Lupe.
    { luz: 'dia', alcance: 40, cam: { de: [VX + 2.0, 5.1, -15.4], a: [VX + 2.2, 5.1, -15.5], mira: [VX + 4.8, 5.0, -15.6], fov: 40 }, sfx: [{ s: 'revelacion', t: 1.4, gain: -8 }],
      haz(S, u) { VES(S); S.bot.root.visible = true; S.bot.sin7(true) } },
    { on: 'cara', luz: 'dia', alcance: 40, cam: { de: [VX + 0.2, 11.6, -6.2], a: [VX + 0.1, 11.8, -7.4], mira: [VX, 11.6, -11.6], miraA: [VX, 11.9, -11.6], fov: 40 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u) { VES(S); ELEV(S, { cabeza: [VX, 10.0, -11.6], piso: 10.5, lupe: true }); S.frente = [VX, 11, -6, 1.2, '#fff2dc'] } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie dice su piso. Yo vivo en el último, y nunca lo he dicho. Nunca.
    { luz: 'dia', alcance: 50, cam: { de: [VX - 6, 6, 10], a: [VX - 5.4, 6, 9], mira: [VX + 2, 5, -6], fov: 56 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { VES(S, 0, 0); for (const [i, x, z, g, v] of [[0, -8, 4, 90, 1.4], [1, 6, -2, -90, 1.2], [2, -2, 8, 120, 1.0], [3, 9, 5, -120, 1.3]]) { anda(S.v[i], VX + x, z, v, u, g, 'miedo', i); tapaBoca(S.v[i], i % 2) } pon(S.sticky, VX, -2, 0, 'triste') } },
    { on: 'yo', luz: 'dia', alcance: 40, cam: { de: [VX + 0.2, 4.4, 3.6], a: [VX + 0.2, 4.4, 4.2], mira: [VX, 4.2, -2], fov: 42 },
      haz(S, u) { VES(S, 0, 0); pon(S.sticky, VX, -2, 0, 'decidido'); S.frente = [VX, 5, 2, 2.5, '#fff2dc'] } }] },
  { color: NAR, tomas: [   // Pero anoche, la pantalla marcó catorce. Y el edificio tiene trece.
    { luz: 'interior_azul', alcance: 40, cam: { de: [PX + 2.6, 5.6, -15.4], a: [PX + 2.2, 6.0, -16.4], mira: [PX, 10.6, -33.4], fov: 46 }, sfx: [{ s: 'tick', t: 0.2, gain: -6 }, { s: 'tick', t: 0.8, gain: -6 }, { s: 'glitch', t: 1.45, gain: -6 }],
      haz(S, u) { const n = u < 0.7 ? 12 : u < 1.4 ? 13 : 14; PAS(S, 13, n, n === 14); pon(S.sticky, PX + 1.2, -23.6, 180, n === 14 ? 'terror' : 'miedo'); num(S, n, n === 14) } },
    { on: 'edificio', luz: 'noche', alcance: 120, cam: { de: [5, 8, -80], a: [4.6, 8.6, -83], mira: [0, 36, -122], fov: 62 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u) { TORRE(S, 14); S.To.ventanas(() => 0); num(S, 14, true) } }] },
  { color: AS, tomas: [   // Y tú, que estás viendo esto... no escribas en qué piso vives.  (bucle: mismo encuadre que el primer cuadro)
    { luz: 'dia', alcance: 40, cam: { de: [VX + 2.4, 3.0, 2.6], a: [VX + 1.8, 4.2, -0.4], mira: [VX, 8.8, -11.6], miraA: [VX, 9.4, -10.0], fov: 58 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u, p, env) { VES(S); const k = suave(u / 4.0); ELEV(S, { cabeza: [VX, 9.8 - k * 0.6, mez(-11.6, -9.6, k)], inclina: mez(18, 26, k), piso: 14, catorce: true, baja: 1, boca: hablaDe(env) * 0.22 }); pon(S.sticky, VX - 1.7, -3.4, 165, 'terror'); S.sticky.pose({ armL: [20, 20], armR: [20, -20] }); cabeza(S.sticky, -26, 0); S.frente = [VX + 1, 9, -6, 1.4, '#fff2dc'] } },
    { on: 'vives', luz: 'dia', alcance: 40, cam: { de: [VX + 0.3, 9.4, -2.4], a: [VX + 0.2, 9.4, -3.0], mira: [VX, 9.2, -9.6], fov: 52 }, sfx: [{ s: 'golpe', t: 0.5, gain: 0 }],
      haz(S, u, p, env) { VES(S); ELEV(S, { cabeza: [VX, 9.2, -9.6], inclina: 26, piso: 14, catorce: true, baja: 1, boca: u < 0.35 ? hablaDe(env) * 0.22 : suave((u - 0.35) / 0.15) }); S.frente = [VX, 10, -4, 1.2, '#fff2dc'] } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), A: ascensorista(), V: vestibulo(), Pa: pasillo(), To: torre(), Q: cuarto({ pared: '#c8b89a' }), bot: botonera(), carta: carta(['Para: Lupe', 'el de la esquina']) }
    S.V.root.position.set(VX, 0, 0); S.Pa.root.position.set(PX, 0, 0); S.Q.root.position.set(LX, 0, 0); S.To.root.position.set(0, 0, TZ)
    S.A.root.scale.setScalar(0.85); S.V.corona(true)
    S.bot.root.position.set(VX + 4.82, 5.0, -15.6); S.bot.root.rotation.y = -Math.PI / 2
    S.plaza = new T.Group(); caja(S.plaza, 90, 0.5, 70, M('#9a948a', { tex: 'cobble', rug: 0.9 }), 0, -0.52, TZ + 4, 8)
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.lupe = Classic({ name: 'lupe', skin: '#d8a070', skinKeep: true, body: 'girl', hair: { style: 'long', color: '#2a1a12' }, top: { kind: 'sweater', color: '#f2c230', inner: '#ffffff' }, pants: { kind: 'jeans', color: '#2e3a52' } }); S.lupe.piel = '#d8a070'
    S.pizza = Classic({ name: 'pizza', skin: '#c98d62', skinKeep: true, hair: { style: 'spiky', color: '#1c1410' }, top: { kind: 'tee', color: '#d8242c' }, pants: { kind: 'plain', color: '#2a2a40' } }); S.pizza.piel = '#c98d62'
    const libres = Array.from({ length: 160 }, (_, i) => i + 940).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 5).map((q) => someone(q))
    S.todos = [S.sticky, S.lupe, S.pizza, ...S.v]; for (const c of S.todos) scene.add(c.root)
    // cajas de mudanza, caja de pizza, rendija roja bajo la puerta del depa de Lupe
    const carton = M('#c89a5a', { tex: 'fabric', rug: 0.95 }), cinta = M('#e8d8b0', { rug: 0.6 })
    const cajita = (w = 1.8, h = 1.4, d = 1.4) => { const g = new T.Group(); caja(g, w, h, d, carton, 0, -h / 2, 0); caja(g, w + 0.02, 0.06, 0.3, cinta, 0, h / 2 - 0.02 - h / 2 + h / 2, 0); return g }
    S.caja1 = cajita(1.4, 1.0, 1.1)
    S.cajas = new T.Group(); for (const [x, z, y, r] of [[3, -4, 0, 0.2], [4.6, -3.4, 0, -0.3], [3.8, -3.8, 1.4, 0.1], [-1, 3, 0, 0.5]]) { const c = cajita(2.2, 1.6, 1.8); c.position.set(LX + x, y + 0.8, z); c.rotation.y = r; S.cajas.add(c) }
    S.cajas2 = new T.Group(); for (const [x, z, y, r] of [[-3.0, -116, 0, 0.2], [-1.6, -117.4, 0, -0.3], [-2.4, -116.6, 1.4, 0.1]]) { const c = cajita(2.2, 1.6, 1.8); c.position.set(x, y + 0.8, z); c.rotation.y = r; S.cajas2.add(c) }
    S.pizzaC = new T.Group(); caja(S.pizzaC, 2.0, 0.35, 2.0, M('#e8e0d0', { rug: 0.9 }), 0, 0, 0); caja(S.pizzaC, 1.0, 0.02, 1.0, M('#d8242c'), 0, 0.35, 0)
    S.rendija = new T.Mesh(new T.BoxGeometry(0.12, 0.1, 3.3), new T.MeshStandardMaterial({ color: '#ff5040', emissive: '#ff2a1a', emissiveIntensity: 3 })); S.rendija.position.set(LX + 9.05, 0.05, 0.5)
    S.luzRend = new T.PointLight('#ff2a1a', 0, 14, 1.6); S.luzRend.position.set(LX + 8.2, 0.6, 0.5)
    S.cosas = [S.C.root, S.A.root, S.V.root, S.Pa.root, S.To.root, S.Q.root, S.bot.root, S.carta.root, S.plaza, S.caja1, S.cajas, S.cajas2, S.pizzaC, S.rendija]
    scene.add(...S.cosas.filter((o) => !o.parent), S.luzRend); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.luzRend.intensity = 0; S.Q.puerta(0); S.Pa.puerta('B', 0); S.bot.sin7(false); S.V.dial.pon({ piso: 1 }); S.V.abre(1); S.V.cabina(1)
    S.frente = null; S.num = null
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); if (S.C.root.visible) S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H, state: S } = env
    if (S?.num) {   // el número que el espectador persigue: la pantalla del elevador
      const [n, rojo] = S.num, x = W / 2, y = H * 0.13, z = W * 0.12, w = z * 2.5, h = z * 1.25, col = rojo ? '#ff3a2a' : '#ffb030'
      ctx.save(); ctx.fillStyle = 'rgba(8,2,2,0.92)'; ctx.strokeStyle = '#c99a34'; ctx.lineWidth = z * 0.09
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, z * 0.18); ctx.fill(); ctx.stroke()
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = col; ctx.shadowBlur = z * 0.45; ctx.fillStyle = col
      ctx.font = `${Math.round(z * 0.95)}px "Lilita One"`; ctx.fillText(String(n), x + z * 0.32, y + z * 0.04)
      ctx.beginPath(); const ax = x - z * 0.72, ay = y; ctx.moveTo(ax - z * 0.28, ay - z * 0.2); ctx.lineTo(ax + z * 0.28, ay - z * 0.2); ctx.lineTo(ax, ay + z * 0.26); ctx.closePath(); ctx.fill()
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
