// Capítulo 17: EN ESTE PUEBLO, NUNCA LE DIGAS TU EDAD AL PASTELERO!!! (motor de cine, ver cine/nucleo.js)
// Brief de viralidad (2026-12-14): el primer cuadro es el monstruo grande, de día y sin texto; la regla completa antes del
// segundo 2; susto antes del 6; Tomi la rompe en el 6; velas en pantalla (n/8); giro 9/8; el Pastelero le habla a cámara;
// el último plano repite el primero (bucle) y corta en seco.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja, azar } from '../cine/nucleo.js'
import { pastelero, pastel, escaparate } from '../cine/pastelero.js'
import { calle } from '../cine/calle.js'
import { cocina, cuarto } from '../cine/interiores.js'
import { delantal } from '../cine/bailarina.js'
import { rafaga } from '../cine/utileria.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', TI = '#ffb0d0', NI = '#9fe0ff', PA = '#ff7a8a'
const KX = 600, CX = 900   // cocina y cuarto de Tomi; la calle está en x 0 (casas en x ±25)
const TZ = 7, PZ = 9.9, PY = 0.9   // casa de Tomi (lado izquierdo): puerta en x -19.4, z 9.9; porche a y 0.9; patio de x -15.9 a la reja (x -12.6)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'XYZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f, e = 1) => { pon(c, x, z, giro, f, y - 2.05 * e); c.pose({ legL: [90], legR: [90] }) }
const agacha = (c, x, y, z, giro, f, k = 1) => { pon(c, x, z, giro, f, y - 1.5 * k); c.pose({ legL: [100 * k], legR: [100 * k], torso: [40 * k, 0, 0] }) }
const bocabajo = (c, x, y, z, giro, f) => { pon(c, x, z, 0, f, y); c.root.rotation.order = 'YXZ'; c.root.rotation.set(Math.PI / 2, giro * Math.PI / 180, 0) }
const tapaBoca = (c, k = 1) => c.pose({ armL: [150 * k, -50 * k], armR: [150 * k, -50 * k] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const suelta = (S, o) => { if (o.parent !== S.scene) S.scene.add(o); o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const CALLE = (S) => { S.C.root.visible = true; S.vi.root.visible = true }
// el Pastelero; por defecto mira a la cámara
const P = (S, o = {}) => S.P.pon({ t: S.t, mira: S.cam.position.toArray(), velas: 8, ...o })
// el pastel de la puerta: total de velas, cuántas prendidas, soplo 0..1
const PAS = (S, pos, prendidas, o = {}) => { S.pa.root.position.set(...pos); S.pa.root.rotation.y = o.giro ?? 0; S.pa.pon({ total: 8, prendidas, t: S.t, ...o }) }
// la fiesta en el patio de Tomi
const FIESTA = (S, f = 'feliz', tapa = 0) => {
  CALLE(S); S.mesaF.visible = true; S.globos.visible = true
  pon(S.ninos[0], -15.2, 5.6, 90, f); pon(S.ninos[1], -13.4, 4.6, -20, f); pon(S.ninos[2], -15.2, 8.4, 90, f)
  pon(S.tia, -14.2, 13.4, 180, f); pon(S.mama, -17.2, 12.2, 120, f, PY)
  S.ninos.forEach((c) => { tapaBoca(c, tapa) }); S.gorros.forEach((g) => (g.visible = true))
}
const KOC = (S) => { S.K.root.visible = true; S.refri.visible = true }
const CUA = (S, lamp = 0.6) => { S.Q.root.visible = true; S.Q.lampara(lamp); S.Q.cortina(0) }
const contador = (S, n, d = 8) => (S.num = [n, d])

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, nunca le digas tu edad.  (+ susto)
    { luz: 'dia', alcance: 70, cam: { de: [2.6, 2.6, -10.5], a: [2.2, 3.0, -13], mira: [0, 11, -34], fov: 60 }, sfx: [{ s: 'golpe', gain: 0 }, { s: 'riser', t: 0.1, gain: -12 }],
      haz(S, u) { CALLE(S); P(S, { pos: [0, 0, -46], cabeza: [0, 15.5 - suave(u / 1.6) * 1.5, -34], inclina: 14, velas: 12 }); pon(S.sticky, 0.9, -15.4, 190, 'terror'); S.sticky.pose({ armL: [20, 20], armR: [20, -20] }); cabeza(S.sticky, -26, 0) } },
    { on: 2.02, luz: 'dia', alcance: 70, cam: { de: [0.4, 14.4, -21], a: [0.2, 14.3, -23], mira: [0, 14, -34], fov: 52 }, sfx: [{ s: 'boom_grave', gain: -1 }, { s: 'augh_grito', t: 0.05, gain: -10 }],
      haz(S, u) { CALLE(S); P(S, { pos: [0, 0, -46], cabeza: [0, 14, -34], inclina: 14, velas: 12, boca: suave(u / 0.25), ladeo: Math.sin(u * 30) * 2 * cl(1 - u) }) } }] },
  { color: TI, tomas: [   // ¿Y cuántos añitos cumples, mi amor?
    { luz: 'dia', alcance: 40, cam: { de: [-11.6, 8.0, 2.4], a: [-11.8, 7.6, 3.2], mira: [-15.0, 2.8, 10.8], fov: 50 }, sfx: [{ s: 'pop', gain: -8 }, { s: 'pop', t: 0.4, gain: -10 }],
      haz(S, u, p, env) { FIESTA(S); pon(S.tomi, -14.2, 11.0, 90, 'feliz'); dice(S.tia, 'feliz', env); S.tia.pose({ torso: [12, 0, 0], armR: [40, -10] }) } }] },
  { color: NI, tomas: [   // ¡Ocho!
    { luz: 'dia', alcance: 40, cam: { de: [-12.7, 3.8, 13.6], a: [-12.75, 3.7, 13.3], mira: [-14.2, 3.0, 11.0], fov: 50 },
      haz(S, u, p, env) { FIESTA(S); pon(S.tomi, -14.2, 11.0, 70, 'feliz'); dice(S.tomi, 'feliz', env); S.tomi.pose({ armR: [160, -10], armL: [160, 10] }) } }] },
  { color: NAR, tomas: [   // Lo gritó en su fiesta, frente a todo el pueblo... y alguien más lo escuchó.
    { luz: 'dia', alcance: 50, cam: { de: [-8.4, 6.2, -2], a: [-8.8, 6.4, 0], mira: [-14.6, 2.2, 9], fov: 50 },
      haz(S, u) { FIESTA(S, 'asombro'); pon(S.tomi, -14.2, 11.0, 90, 'feliz'); S.tomi.pose({ armR: [160 - 120 * suave((u - 1.6) / 0.5), -10] }); pon(S.v[0], -6, 14, -90, 'asombro'); pon(S.v[1], 6, 2, -90, 'asombro'); pon(S.v[2], -9.8, -2, 0, 'asombro') } },
    { on: 'alguien', luz: 'dia', alcance: 70, cam: { de: [3, 6, 42], a: [2.6, 6.6, 39], mira: [-4, 11, 9], fov: 50 }, sfx: [{ s: 'silencio_incomodo', gain: -6 }],
      haz(S, u) { FIESTA(S, 'normal'); pon(S.tomi, -14.2, 11.0, 90, 'normal'); P(S, { pos: [4, 0, 10], giro: -90, cabeza: [-1.5, 17, 9.6], mira: [-14, 3, 11], velas: 8, inclina: 10 }) } }] },
  { color: NAR, tomas: [   // Del otro lado de la reja se asomó un gorro de chef. Altísimo.
    { luz: 'dia', alcance: 50, cam: { de: [-12.9, 4.4, 1.0], a: [-12.9, 4.3, 1.4], mira: [-10, 7.5, 9.4], fov: 54 }, sfx: [{ s: 'latido', t: 0.6, gain: -6 }],
      haz(S, u) { FIESTA(S, 'miedo'); pon(S.tomi, -14.6, 11.6, 60, 'miedo'); cabeza(S.tomi, -20, 0); P(S, { pos: [3, 0, 9], giro: -90, cabeza: [-9.5, mez(2, 8.5, suave(u / 2.4)), 9.4], mira: [-14.6, 3, 11.6], velas: 8, inclina: 26 }) } },
    { on: 'altisimo', luz: 'dia', alcance: 70, cam: { de: [-13.4, 1.2, 12.6], a: [-13.2, 1.0, 12.6], mira: [-6, 9, 9.5], miraA: [-2, 17, 9], fov: 60 }, sfx: [{ s: 'riser', gain: -10 }],
      haz(S, u) { FIESTA(S, 'terror'); pon(S.tomi, -14.6, 11.6, 60, 'terror'); P(S, { pos: [3, 0, 9], giro: -90, cabeza: [-4, mez(8.5, 18, suave(u / 1.2)), 9.4], mira: [-14.6, 3, 11.6], velas: 8, inclina: 8 }) } }] },
  { color: NAR, tomas: [   // A la mañana siguiente había un pastel en su puerta. Con su nombre... y ocho velas apagadas.
    { luz: 'dia', alcance: 40, cam: { de: [-13.2, 3.4, 8.6], a: [-13.6, 3.3, 8.8], mira: [-18.4, 2.2, 10.2], fov: 48 }, sfx: [{ s: 'puerta', gain: -8 }],
      haz(S, u) { CALLE(S); PAS(S, [-18.0, PY, PZ], 0); pon(S.tomi, -19.0, PZ + 1.2, 110, 'asombro', PY); pon(S.mama, -19.2, PZ - 1.0, 80, 'miedo', PY); pon(S.sticky, -15.0, PZ + 2.8, -120, 'sospecha') } },
    { on: 'nombre', luz: 'dia', alcance: 30, cam: { de: [-14.0, 2.0, 9.9], a: [-14.6, 1.9, 9.9], mira: [-18, 1.6, 9.9], fov: 40 },
      haz(S, u) { CALLE(S); contador(S, 0); PAS(S, [-18.0, PY, PZ], 0, { giro: 90 }) } },
    { on: 'ocho', luz: 'dia', alcance: 30, cam: { de: [-16.4, 4.4, 9.9], a: [-16.8, 4.0, 9.9], mira: [-18, 2.2, 9.9], fov: 40 }, sfx: [{ s: 'tictac', gain: -8 }],
      haz(S, u) { CALLE(S); contador(S, 0); PAS(S, [-18.0, PY, PZ], 0, { giro: 90 }) } }] },
  { color: NAR, tomas: [   // Entonces, una se prendió sola.
    { luz: 'dia', alcance: 30, cam: { de: [-14.8, 3.0, 9.9], a: [-15.2, 2.9, 9.9], mira: [-18, 1.9, 9.9], fov: 38 }, sfx: [{ s: 'corcho_botella', t: 0.95, gain: -10 }, { s: 'latido', t: 1.0, gain: -4 }],
      haz(S, u) { CALLE(S); const k = cl((u - 0.95) / 0.25); contador(S, k > 0.5 ? 1 : 0); PAS(S, [-18.0, PY, PZ], k, { giro: 90 }) } }] },
  { color: NAR, tomas: [   // Lo escondimos en el refri. Por la rendija se veía la luz... se seguían prendiendo.
    { luz: 'interior', alcance: 30, cam: { de: [KX + 0.4, 5.0, 7.0], a: [KX + 1.0, 4.9, 6.4], mira: [KX + 6.0, 3.6, -2], fov: 52 }, sfx: [{ s: 'portazo', t: 1.6, gain: -10 }],
      haz(S, u) { KOC(S); const k = suave((u - 1.2) / 0.5); S.puertaR.rotation.y = mez(-1.6, -0.06, k); PAS(S, [KX + 6.4, 4.2 - 0.1, -3.4], 2); S.pa.root.visible = k < 0.9
        pon(S.sticky, KX + 5.0, 0.6, 200, 'miedo'); S.sticky.pose({ armL: [70, 10], armR: [70, -10] }); pon(S.tomi, KX + 3.4, -0.6, 150, 'miedo'); S.frente = [KX + 2, 6, 6, 4, '#fff0dc'] } },
    { on: 'rendija', luz: 'interior_azul', alcance: 30, cam: { de: [KX + 3.4, 4.8, 2.0], a: [KX + 3.7, 4.7, 1.6], mira: [KX + 5.5, 4.5, -2.0], fov: 42 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u) { KOC(S); contador(S, u < 1.2 ? 2 : 3); S.puertaR.rotation.y = -0.07; S.rendija.visible = true; S.rendija.material.emissiveIntensity = 2 + Math.sin(S.t * 14) * 0.4; S.luzR.intensity = 18 + Math.sin(S.t * 11) * 3
        pon(S.tomi, KX + 3.6, 0.2, 160, 'terror') } }] },
  { color: NAR, tomas: [   // Aquí nadie dice su edad. Ni en los cumpleaños. Las velas se cuentan con los dedos, en silencio.
    { luz: 'dia', alcance: 60, cam: { de: [5, 4.4, 34], a: [4.6, 4.4, 30], mira: [-1, 3, 14], fov: 48 },
      haz(S, u) { CALLE(S); for (let i = 0; i < 5; i++) { const c = S.v[i]; anda(c, -4 + (i % 3) * 3.6, 6 + i * 3.4, 1.4, u, i % 2 ? 0 : 180, 'miedo', i); tapaBoca(c, 1) } pon(S.sticky, 4.6, 22, 200, 'miedo') } },
    { on: 'cumpleanos', luz: 'dia', alcance: 40, cam: { de: [11.0, 5.0, -8.6], a: [11.2, 4.8, -9.4], mira: [16.0, 3.2, -15.0], fov: 46 },
      haz(S, u) { CALLE(S); S.mesa2.visible = true; S.p2.root.visible = true; PAS2(S); for (const [i, x, z, g] of [[5, 14.4, -16.8, -10], [6, 17.4, -16.6, -40], [7, 17.8, -13.0, -120]]) { pon(S.v[i], x, z, g, 'miedo'); tapaBoca(S.v[i], 1) } pon(S.cumple, 15.8, -14.2, -120, 'feliz'); S.cumple.pose({ armR: [120, -20] }) } },
    { on: 'dedos', luz: 'dia', alcance: 30, cam: { de: [13.6, 3.4, -11.0], a: [13.8, 3.4, -11.4], mira: [15.6, 3.4, -13.8], fov: 42 },
      haz(S, u) { CALLE(S); S.mesa2.visible = true; S.p2.root.visible = true; PAS2(S); pon(S.cumple, 15.8, -13.6, -41, 'calma'); S.cumple.pose({ armR: [150, -40], armL: [150, 40] }); PAS2(S, -13.6 - 1.6) } }] },
  { color: NAR, tomas: [   // En la pastelería, los pasteles de Navidad no llevan velas. Ninguno.
    { luz: 'dia', alcance: 50, cam: { de: [1.6, 5, -33], a: [2.2, 5, -35], mira: [10, 4, -40], fov: 50 },
      haz(S, u) { CALLE(S); anda(S.sticky, 5.4, -36.2, 0.9, u, -90, 'sospecha'); cabeza(S.sticky, 0, -40); pon(S.v[3], 6.6, -44, -90, 'normal'); tapaBoca(S.v[3], 1) } },
    { on: 'ninguno', luz: 'dia', alcance: 30, cam: { de: [5.6, 3.4, -40], a: [6.6, 3.0, -40], mira: [10.5, 2.4, -40], fov: 46 },
      haz(S, u) { CALLE(S) } }] },
  { color: NAR, tomas: [   // Porque cuando se prende la mitad... El Pastelero ya está afuera.
    { luz: 'interior', alcance: 30, cam: { de: [KX - 2.4, 6.0, 2.2], a: [KX - 2.7, 5.7, 1.6], mira: [KX - 5.0, 4.0, -3.4], fov: 40 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u) { KOC(S); contador(S, 4); PAS(S, [KX - 5.0, 3.65, -3.4], 4); pon(S.tomi, KX - 2.6, -1.0, -150, 'miedo'); S.frente = [KX - 3, 6, 4, 3, '#fff0dc'] } },
    { on: 'pastelero', luz: 'interior', alcance: 60, cam: { de: [KX - 4.8, 2.6, 4.4], a: [KX - 4.6, 2.2, 5.0], mira: [KX - 5, 12, -7], fov: 62 }, sfx: [{ s: 'boom_grave', gain: -4 }],
      haz(S, u) { KOC(S); contador(S, 4); PAS(S, [KX - 5.0, 3.65, -3.4], 4); pon(S.tomi, KX - 2.4, -1.2, -150, 'terror'); pon(S.sticky, KX - 7.2, -0.2, -170, 'terror'); P(S, { pos: [KX - 5, 0, -26], cabeza: [KX - 5, mez(10, 15.6, suave(u / 1.0)), -7.6], inclina: 18, velas: 8, boca: 0.15 }) } }] },
  { color: NAR, tomas: [   // Intenté soplarlas. Volvían a prenderse, más altas. Solo él puede apagarlas.
    { luz: 'interior', alcance: 30, cam: { de: [KX - 7.8, 5.0, 1.8], a: [KX - 7.6, 4.9, 1.4], mira: [KX - 4.4, 3.8, -2.4], fov: 50 }, sfx: [{ s: 'viento', t: 0.3, gain: -10 }],
      haz(S, u) { KOC(S); contador(S, 5); const k = suave((u - 0.4) / 0.4); PAS(S, [KX - 5.0, 3.65, -3.4], 5, { soplo: k }); agacha(S.sticky, KX - 3.6, 0, -1.2, -140, 'asombro', 0.4); S.frente = [KX - 2, 6, 4, 3, '#fff0dc'] } },
    { on: 'volvian', luz: 'interior', alcance: 30, cam: { de: [KX - 2.6, 5.2, 0.4], a: [KX - 2.8, 5.1, 0.0], mira: [KX - 5.0, 4.4, -3.4], fov: 42 }, sfx: [{ s: 'whoosh', gain: -10 }],
      haz(S, u) { KOC(S); const k = suave(u / 0.5); contador(S, 6); PAS(S, [KX - 5.0, 3.65, -3.4], mez(0, 6, k) + 0.6 * Math.sin(S.t * 3)) } },
    { on: 'solo', luz: 'interior', alcance: 30, cam: { de: [KX - 2.4, 4.4, 6.4], a: [KX - 2.6, 4.4, 5.8], mira: [KX - 3.6, 3.4, -1.4], fov: 48 },
      haz(S, u) { KOC(S); contador(S, 6); PAS(S, [KX - 5.0, 3.65, -3.4], 6); pon(S.sticky, KX - 4.2, -0.6, 15, 'miedo'); pon(S.tomi, KX - 2.2, 0.4, -10, 'llanto'); S.frente = [KX - 1, 6, 5, 3, '#fff0dc'] } }] },
  { color: NAR, tomas: [   // Esa noche nadie cantó las mañanitas en ninguna casa. Todo el pueblo apagó las luces.
    { luz: 'noche', alcance: 80, cam: { de: [-4, 3, 30], a: [-3, 3.4, 26], mira: [0, 5, 0], fov: 52 }, sfx: [{ s: 'viento', gain: -12 }],
      haz(S, u) { CALLE(S); S.apagon = 0.35 } },
    { on: 'todo', luz: 'noche', alcance: 120, cam: { de: [6, 30, 60], a: [6, 28, 52], mira: [0, 8, -20], fov: 46 }, sfx: [{ s: 'pasos', gain: -8 }],
      haz(S, u) { CALLE(S); S.apagon = 0.35 * (1 - suave(u / 1.6)); P(S, { pos: [0, 0, mez(-60, -48, u / 3)], paso: u * 2.2, velas: 8, mira: [0, 14, 40] }) } }] },
  { color: NAR, tomas: [   // La mamá de Tomi agarró el rodillo. Tomi se metió debajo de la cama.
    { luz: 'interior_azul', alcance: 30, cam: { de: [CX + 1.0, 4.6, 5.0], a: [CX + 1.6, 4.6, 4.6], mira: [CX + 6.6, 3.4, -0.6], fov: 48 },
      haz(S, u) { CUA(S, 0.4); pon(S.mama, CX + 6.4, -0.8, -110, 'decidido'); lleva(S.mama, 'R', S.rodillo, -1.5, 0.3); S.rodillo.rotation.x = Math.PI / 2; S.mama.pose({ armR: [90 + 20 * Math.sin(S.t * 5), -10] }); S.frente = [CX + 3, 5, 4, 3, '#cfe0ff'] } },
    { on: 'metio', luz: 'interior_azul', alcance: 30, cam: { de: [CX + 7.4, 3.0, 6.0], a: [CX + 7.0, 2.8, 5.4], mira: [CX + 4.2, 0.8, -0.6], fov: 44 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CUA(S, 0.4); S.cama.visible = true; const k = suave(u / 1.6); bocabajo(S.tomi, CX + 4.2, 0.4, mez(-1.0, -3.8, k), 0, 'terror'); S.tomi.pose({ armL: [170 + Math.sin(u * 8) * 20, 0], armR: [170 - Math.sin(u * 8) * 20, 0], head: [-70, 0, 0] }); S.frente = [CX + 4, 2, 4, 3, '#cfe0ff'] } }] },
  { color: NAR, tomas: [   // Siete.
    { luz: 'interior_azul', alcance: 30, cam: { de: [CX + 2.0, 2.2, 2.4], a: [CX + 1.8, 2.0, 2.0], mira: [CX + 0.6, 1.0, -1.4], fov: 40 }, sfx: [{ s: 'corcho_botella', gain: -10 }, { s: 'latido', gain: -3 }],
      haz(S, u) { CUA(S, 0.2); const k = cl((u - 0.15) / 0.2); contador(S, k > 0.5 ? 7 : 6); PAS(S, [CX + 0.6, 0, -1.4], 6 + k) } }] },
  { color: NAR, tomas: [   // La puerta se abrió sola... y por el pasillo entró un brazo larguísimo, con una manga de betún.
    { luz: 'interior_azul', alcance: 40, cam: { de: [CX - 3.6, 4.6, 5.4], a: [CX - 3.0, 4.6, 4.8], mira: [CX + 8.8, 3.4, 0.6], fov: 48 }, sfx: [{ s: 'puerta', gain: -4 }],
      haz(S, u) { CUA(S, 0.2); S.Q.puerta(suave(u / 1.8) * 1.1); PAS(S, [CX + 0.6, 0, -1.4], 7); contador(S, 7) } },
    { on: 'brazo', luz: 'interior_azul', alcance: 40, cam: { de: [CX - 2.6, 3.4, 4.8], a: [CX - 2.2, 3.2, 4.2], mira: [CX + 6, 3, 0.2], fov: 50 }, sfx: [{ s: 'latido', gain: -3 }],
      haz(S, u) { CUA(S, 0.2); S.Q.puerta(1.1); PAS(S, [CX + 0.6, 0, -1.4], 7); contador(S, 7); const k = suave(u / 2.4); P(S, { pos: [CX + 21, 0, 1.4], giro: -90, inclina: 36, cabeza: [CX + 14, 8, 1.2], mira: [CX, 2, 0], manoD: [mez(CX + 10, CX + 3.2, k), mez(4, 1.6, k), 0.4], manga: true, velas: 7 }) } }] },
  { color: PA, tomas: [   // Feliz... cumpleaños.
    { luz: 'interior_azul', alcance: 50, cam: { de: [CX + 1.4, 3.0, 5.0], a: [CX + 1.6, 3.4, 4.0], mira: [CX + 2.2, 5.2, -7.6], fov: 50 }, sfx: [{ s: 'riser', gain: -10 }],
      haz(S, u, p, env) { CUA(S, 0.15); contador(S, u > 0.6 ? 8 : 7); PAS(S, [CX + 0.6, 0, -1.4], 7 + cl((u - 0.5) / 0.2)); P(S, { pos: [CX + 2.5, 0, -27], cabeza: [CX + 2.5, 5.6, -11.2], inclina: 40, velas: 8, boca: hablaDe(env) * 0.25, mira: S.cam.position.toArray() }); S.frente = [CX + 2.5, 5, -4, 6, '#ffb070'] } },
    { on: 'cumpleanos', luz: 'interior_azul', alcance: 50, cam: { de: [CX + 2.4, 5.4, -1.4], a: [CX + 2.4, 5.6, -2.6], mira: [CX + 2.5, 5.8, -11], fov: 50 },
      haz(S, u, p, env) { CUA(S, 0.15); contador(S, 8); P(S, { pos: [CX + 2.5, 0, -27], cabeza: [CX + 2.5, 5.6, -11.2], inclina: 40, velas: 8, boca: hablaDe(env) * 0.3, mira: S.cam.position.toArray() }); S.frente = [CX + 2.5, 5, -4, 6, '#ffb070'] } }] },
  { color: NAR, tomas: [   // Y sopló. Le sopló los ocho años de un jalón.
    { luz: 'interior_azul', alcance: 50, cam: { de: [CX + 5.4, 3.0, 4.4], a: [CX + 5.0, 3.0, 3.8], mira: [CX + 1.4, 2.8, -4], fov: 52 }, sfx: [{ s: 'viento', gain: -2 }, { s: 'whoosh', t: 0.2, gain: -4 }],
      haz(S, u) { CUA(S, 0.15); const k = suave(u / 0.6); contador(S, k > 0.6 ? 0 : 8); PAS(S, [CX + 0.6, 0, -1.4], 8, { soplo: k }); P(S, { pos: [CX + 2.5, 0, -27], cabeza: [CX + 2.5, 5.6, -11.2], inclina: 40, velas: 8, sopla: suave(u / 0.3), mira: [CX + 0.6, 1, -1.4] }); S.spl.sopla(u * 1.1, [CX + 2.4, 4.8, -8.6], [-1.9, -5.6, 9.8], 12) } },
    { on: 'ocho', luz: 'interior_azul', alcance: 30, cam: { de: [CX + 7.0, 2.6, 5.0], a: [CX + 6.7, 2.4, 4.5], mira: [CX + 4.2, 0.6, -0.4], fov: 44 }, sfx: [{ s: 'boing', gain: -8 }],
      haz(S, u) { CUA(S, 0.15); const k = suave(u / 0.8); S.cama.visible = true; S.tomi.root.scale.setScalar(mez(0.72, 0.36, k)); bocabajo(S.tomi, CX + 4.2, 0.4 * mez(1, 0.5, k), mez(-3.8, -1.6, k), 0, 'asombro'); S.tomi.pose({ head: [-70, 0, 0] }); S.babyGorro.visible = true; S.frente = [CX + 4, 2, 4, 3, '#cfe0ff'] } }] },
  { color: NAR, tomas: [   // Tomi quedó del tamaño de un bebé. Con su gorrito de fiesta.
    { luz: 'interior', alcance: 30, cam: { de: [CX + 5.2, 3.0, 5.4], a: [CX + 5.0, 2.8, 4.8], mira: [CX + 2.0, 1.0, 0.2], fov: 46 }, sfx: [{ s: 'awww', gain: -8 }],
      haz(S, u) { CUA(S, 0.7); S.tomi.root.scale.setScalar(0.36); sienta(S.tomi, CX + 2.6, 0, 0.6, 30, 'llanto', 0.36); S.babyGorro.visible = true; agacha(S.mama, CX + 0.6, 0, -0.4, 60, 'llanto', 0.8); S.mama.pose({ armR: [70, -10], armL: [70, 10] }); S.frente = [CX + 1, 4, 4, 3, '#fff0dc'] } },
    { on: 'gorrito', luz: 'interior', alcance: 20, cam: { de: [CX + 3.8, 1.4, 3.0], a: [CX + 3.6, 1.4, 2.6], mira: [CX + 2.6, 1.1, 0.6], fov: 40 },
      haz(S, u) { CUA(S, 0.7); S.tomi.root.scale.setScalar(0.36); sienta(S.tomi, CX + 2.6, 0, 0.6, 30, 'llanto', 0.36); S.babyGorro.visible = true; S.frente = [CX, 3, 3, 2, '#fff0dc'] } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie dice su edad. Yo nunca la he dicho. Nunca.
    { luz: 'dia', alcance: 60, cam: { de: [-3.6, 4.2, -1], a: [-3.4, 4.2, 1.5], mira: [-2.2, 3.4, 12], fov: 48 },
      haz(S, u) { CALLE(S); anda(S.sticky, -2.2, 12, 0.8, u, 180, 'triste'); S.sticky.pose({ armL: [60, 10], armR: [60, -10] }); lleva(S.sticky, 'R', S.tomi.root, -1.4, 0.6); S.tomi.root.scale.setScalar(0.36 / 1); S.tomi.root.visible = true; cara(S.tomi, 'triste'); S.babyGorro.visible = true
        for (const [i, x, z] of [[0, -9, 4], [1, -7, 8], [2, 2.6, 5], [3, 4.4, 9]]) { pon(S.v[i], x, z, x < 0 ? 60 : -60, 'miedo'); tapaBoca(S.v[i], 1) } } },
    { on: 'yo', luz: 'dia', alcance: 40, cam: { de: [-2.2, 4.4, 4.2], a: [-2.2, 4.4, 4.9], mira: [-2.2, 4.2, 10], fov: 40 },
      haz(S, u) { CALLE(S); pon(S.sticky, -2.2, 10, 180, 'decidido'); cabeza(S.sticky, 0, 0) } }] },
  { color: NAR, tomas: [   // Pero el pastel tenía nueve velas. Y la novena... no era de Tomi.
    { luz: 'interior_azul', alcance: 30, cam: { de: [CX + 2.2, 3.2, 2.6], a: [CX + 1.8, 2.8, 2.0], mira: [CX + 0.6, 1.0, -1.4], fov: 42 }, sfx: [{ s: 'latido', gain: -2 }],
      haz(S, u) { CUA(S, 0); S.pa.root.position.set(CX + 0.6, 0, -1.4); S.pa.root.rotation.y = 0; S.pa.pon({ total: 9, prendidas: 0, t: S.t }); contador(S, 0, 8); S.num = ['9', '8', true] } },
    { on: 'novena', luz: 'interior_azul', alcance: 30, cam: { de: [CX + 2.4, 2.6, 1.6], a: [CX + 2.1, 2.4, 1.1], mira: [CX + 0.6, 1.5, -1.4], fov: 36 }, sfx: [{ s: 'corcho_botella', t: 0.2, gain: -8 }, { s: 'revelacion', t: 0.25, gain: -8 }],
      haz(S, u) { CUA(S, 0); S.pa.root.position.set(CX + 0.6, 0, -1.4); S.pa.root.rotation.y = 0; S.pa.pon({ total: 9, prendidas: 0, t: S.t }); S.pa.nueve(cl((u - 0.2) / 0.2), S.t); S.num = ['9', '8', true]; S.frente = [CX + 2, 3, 1, 2, '#ffd0a0'] } }] },
  { color: PA, tomas: [   // Y tú, que estás viendo esto... no escribas tu edad.  (bucle: mismo encuadre que el primer cuadro)
    { luz: 'dia', alcance: 70, cam: { de: [2.6, 2.6, -10.5], a: [1.6, 4.6, -14], mira: [0, 11, -34], miraA: [0, 12.6, -30], fov: 60 }, sfx: [{ s: 'latido', gain: -4 }],
      haz(S, u, p, env) { CALLE(S); const k = suave(u / 3.6); P(S, { pos: [0, 0, -46], cabeza: [0, 14 - k * 1.2, mez(-34, -26, k)], inclina: mez(14, 24, k), velas: 9, boca: hablaDe(env) * 0.22 }); pon(S.sticky, 0.9, -15.4, 190, 'terror'); S.sticky.pose({ armL: [20, 20], armR: [20, -20] }); cabeza(S.sticky, -26, 0) } },
    { on: 'edad', luz: 'dia', alcance: 70, cam: { de: [0.4, 13.2, -14.5], a: [0.3, 13.2, -15.5], mira: [0, 13, -26], fov: 54 }, sfx: [{ s: 'golpe', t: 0.5, gain: 0 }],
      haz(S, u, p, env) { CALLE(S); P(S, { pos: [0, 0, -46], cabeza: [0, 12.8, -26], inclina: 24, velas: 9, boca: u < 0.35 ? hablaDe(env) * 0.22 : suave((u - 0.35) / 0.15) }) } }] },
]
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const PAS2 = (S, z = -15.2) => { S.p2.root.position.set(15.8, 3.0, z); S.p2.pon({ total: 6, prendidas: 0, t: S.t, nombre: 'LUCI' }) }
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), P: pastelero(), K: cocina(), Q: cuarto({ pared: '#d6b8c8' }), vi: escaparate(), pa: pastel(10), p2: pastel(6) }
    S.K.root.position.set(KX, 0, 0); S.Q.root.position.set(CX, 0, 0); S.vi.root.position.set(10.6, 0, -40); S.vi.root.rotation.y = -Math.PI / 2
    S.P.root.scale.setScalar(1.25)
    // la novena vela: aparece sola en el pastel y se prende
    { const v = S.pa.root.children.filter((o) => o.prende); S.pa.nueve = (k, t) => { const n = v[8]; n.visible = true; n.prende(k, t, 9) } }
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.tomi = Classic({ name: 'tomi', skin: '#e2a878', skinKeep: true, scale: 0.72, hair: { style: 'spiky', color: '#6a3a1c' }, top: { kind: 'stripes', color: '#2f6fd0' }, pants: { kind: 'shorts', color: '#f2c230' } }); S.tomi.piel = '#e2a878'
    S.mama = Classic({ name: 'mama', skin: '#e2a878', skinKeep: true, body: 'girl', hair: { style: 'bun', color: '#6a3a1c' }, top: { kind: 'sweater', color: '#d84a6a', inner: '#ffffff' }, pants: { kind: 'jeans', color: '#2e3a52' } }); S.mama.piel = '#e2a878'
    S.tia = Classic({ name: 'tia', skin: '#c98d62', skinKeep: true, body: 'girl', hair: { style: 'long', color: '#1c1410' }, top: { kind: 'tee', color: '#9a4ad8' }, pants: { kind: 'skirt', color: '#2a2a40' } }); S.tia.piel = '#c98d62'
    S.cumple = Classic({ name: 'luci', skin: '#f2c9a0', skinKeep: true, body: 'girl', scale: 0.72, hair: { style: 'pigtails', color: '#c4422a' }, top: { kind: 'tee', color: '#3ac48a' }, pants: { kind: 'skirt', color: '#f29ab8' } }); S.cumple.piel = '#f2c9a0'
    S.mama.parts.torso.parent.add(delantal('#f29ab8'))
    const libres = Array.from({ length: 160 }, (_, i) => i + 720).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 8).map((q) => someone(q))
    S.ninos = libres.slice(8, 11).map((q) => { const c = someone(q); c.root.scale.setScalar(0.72); return c })
    S.todos = [S.sticky, S.tomi, S.mama, S.tia, S.cumple, ...S.v, ...S.ninos]; for (const c of S.todos) scene.add(c.root)
    // gorritos de fiesta
    const gorro = (color) => { const g = new T.Group(), o = new T.Mesh(new T.ConeGeometry(0.42, 1.15, 20), M(color, { rug: 0.6 })); o.position.y = 0.58; g.add(o); const b = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), M('#ffffff')); b.position.y = 1.18; g.add(b); g.position.set(0.05, 1.32, 0); g.rotation.z = 0.15; return g }
    S.gorros = [S.tomi, ...S.ninos].map((c, i) => { const g = gorro(['#2f6fd0', '#ff5a8a', '#3ac48a', '#ffd23a'][i]); c.parts.head.parent.add(g); return g }); S.babyGorro = S.gorros[0]
    // mesa de la fiesta, globos
    S.mesaF = new T.Group(); { const mad = M('#ffffff', { tex: 'fabric', liso: 1, rug: 1 }); caja(S.mesaF, 2.4, 0.2, 5.2, mad, -14.3, 2.4, 7.0); for (const [x, z] of [[-15.3, 4.8], [-13.3, 4.8], [-15.3, 9.2], [-13.3, 9.2]]) caja(S.mesaF, 0.2, 2.4, 0.2, M('#8a5a36', { tex: 'wood' }), x, 0, z); for (let i = 0; i < 5; i++) { const o = new T.Mesh(new T.CylinderGeometry(0.4, 0.3, 0.12, 16), M(['#ff5a8a', '#3ac48a', '#ffd23a', '#2f6fd0', '#c88aff'][i])); o.position.set(-14.3 + (i % 2 ? 0.6 : -0.6), 2.66, 5.2 + i * 0.9); S.mesaF.add(o) } }
    S.globos = new T.Group(); for (let i = 0; i < 7; i++) { const x = -12.8, z = 12 + i * 0.9, y = 4.6 + (i % 3) * 0.7, o = new T.Mesh(new T.SphereGeometry(0.55, 18, 14), M(['#ff5a8a', '#3ac48a', '#ffd23a', '#2f6fd0', '#c88aff', '#ff9a3a', '#5ab8ff'][i], { rug: 0.25 })); o.scale.y = 1.2; o.position.set(x, y, z); S.globos.add(o); const h = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, y - 3.2, 4), M('#ffffff')); h.position.set(x, (y + 3.2) / 2 - 0.4, z); S.globos.add(h) }
    S.mesa2 = new T.Group(); { caja(S.mesa2, 2.4, 0.2, 2.4, M('#f2ede2', { tex: 'fabric', liso: 1 }), 15.8, 2.8, -15.2); caja(S.mesa2, 0.3, 2.8, 0.3, M('#8a5a36', { tex: 'wood' }), 15.8, 0, -15.2) }
    // puerta del refri con rendija de luz y el rodillo de la mamá
    S.refri = new T.Group(); S.puertaR = new T.Group(); S.puertaR.position.set(KX + 9.0, 0, -1.95); S.refri.add(S.puertaR)
    caja(S.puertaR, 3.6, 8.9, 0.3, M('#f2f4f6', { rug: 0.35 }), -1.8, 0.05, 0.15); caja(S.puertaR, 0.2, 2.6, 0.25, M('#c9ccd2', { metal: 0.5, rug: 0.35 }), -3.3, 4.4, 0.45)
    S.rendija = new T.Mesh(new T.BoxGeometry(0.06, 8.6, 0.06), new T.MeshStandardMaterial({ color: '#ffd080', emissive: '#ffb040', emissiveIntensity: 2 })); S.rendija.position.set(KX + 5.42, 4.4, -1.92); S.refri.add(S.rendija)
    S.luzR = new T.PointLight('#ffb040', 0, 8, 1.6); S.luzR.position.set(KX + 5.0, 4.5, -1.2); S.refri.add(S.luzR)
    S.rodillo = new T.Group(); { const o = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.2, 16), M('#d8b07a', { tex: 'wood', rug: 0.6 })); S.rodillo.add(o); for (const s of [-1, 1]) { const m = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.6, 8), M('#8a5a36')); m.position.y = s * 1.4; S.rodillo.add(m) } }
    S.spl = rafaga(70)
    S.cama = new T.Group(); { const mad = M('#6a4a8a', { tex: 'wood', rug: 0.6 }); caja(S.cama, 4.4, 0.5, 6.8, mad, CX + 4.2, 1.5, -3.6); caja(S.cama, 4.2, 0.7, 6.6, M('#f4f1ea', { tex: 'fabric', liso: 1 }), CX + 4.2, 2.0, -3.6); caja(S.cama, 4.5, 0.12, 5.4, M('#ffd23a', { tex: 'fabric', liso: 1, rug: 1 }), CX + 4.2, 2.72, -3.0); caja(S.cama, 4.5, 1.6, 0.1, M('#ffd23a', { tex: 'fabric', liso: 1, rug: 1 }), CX + 4.2, 1.2, -0.27); caja(S.cama, 4.4, 4.2, 0.4, mad, CX + 4.2, 0, -7.0); for (const [x, z] of [[2.1, -0.4], [6.3, -0.4]]) caja(S.cama, 0.35, 1.5, 0.35, mad, CX + x, 0, z) }
    S.cosas = [S.C.root, S.P.root, S.K.root, S.Q.root, S.vi.root, S.pa.root, S.p2.root, S.mesaF, S.globos, S.mesa2, S.refri, S.rendija, S.rodillo, S.spl.root, S.cama]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.scale.setScalar(x === S.tomi || S.ninos.includes(x) || x === S.cumple ? 0.72 : 1) }
    for (const x of S.cosas) x.visible = false
    S.gorros.forEach((g) => (g.visible = false)); S.refri.visible = false; S.rendija.visible = false; S.luzR.intensity = 0
    if (S.tomi.root.parent !== scene) scene.add(S.tomi.root)
    S.frente = null; S.num = null; S.apagon = null; S.Q.lampara(0); S.Q.puerta(0)
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); if (S.C.root.visible) S.C.noche(S.apagon != null ? { ...S.luz, ventana: S.apagon, farol: S.luz.farol * (S.apagon / 0.35) } : S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H, state: S } = env
    if (S?.num) {   // el número que el espectador persigue: velas prendidas / velas del pastel
      const [a, b, rojo] = S.num, x = W / 2, y = H * 0.13, z = W * 0.13
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `${Math.round(z)}px "Lilita One"`
      const s = `${a}/${b}`, an = ctx.measureText(s).width, vx = x - an / 2 - z * 0.42
      ctx.fillStyle = rojo ? '#ff3b3b' : '#ffd23a'; ctx.strokeStyle = '#000'; ctx.lineWidth = z * 0.08
      ctx.strokeRect(vx - z * 0.09, y - z * 0.2, z * 0.18, z * 0.62); ctx.fillStyle = '#ff6a8a'; ctx.fillRect(vx - z * 0.09, y - z * 0.2, z * 0.18, z * 0.62)
      ctx.shadowColor = '#ffb020'; ctx.shadowBlur = z * 0.4; ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.ellipse(vx, y - z * 0.36, z * 0.08, z * 0.15, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0
      ctx.lineWidth = z * 0.16; ctx.strokeText(s, x + z * 0.12, y); ctx.fillStyle = rojo ? '#ff3b3b' : '#ffffff'; ctx.fillText(s, x + z * 0.12, y); ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
