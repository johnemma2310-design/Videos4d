// Capítulo 15: SI TU CAJITA DE MÚSICA SE QUEDA SIN CUERDA, LA BAILARINA SALE A BUSCARTE!!! (motor de cine, ver cine/nucleo.js)
// Reglas del CEO: gancho en el segundo 0 (SFX seco, cámara en movimiento, 4 palabras grandes) y corte seco al final.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja, azar } from '../cine/nucleo.js'
import { bailarina, figura, porcelana, delantal, despertador, laptop, taller } from '../cine/bailarina.js'
import { calle, casa, farol, arbol } from '../cine/calle.js'
import { cuarto, cocina } from '../cine/interiores.js'
import { boda } from '../cine/lugares.js'
import { plato, mesa, sofa, luna } from '../cine/comida.js'
import { cajita, neblina } from '../cine/utileria.js'
import { foquitos, guirnalda } from '../cine/enredo.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', IN = '#ffcf7a', TO = '#8ff0a0', PA = '#9ac8ff', BA = '#f4e8ff'
const TR = 300, SR = 360, YS = 20, CR = 420, AR = 480, KX = -300, IX = -380, WX = -460   // cuarto de Toño, cuarto de Sticky (en alto), cuarto de Don Chuy, sala de Don Aurelio, cocina, taller, boda
const STX = -15.6, STZ = 9.9   // escalones del porche de Sticky (casa de la izquierda en z 7); Toño vive enfrente (x 19.5, z 7)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f, e = 1) => { pon(c, x, z, giro, f, y - 2.05 * e); c.pose({ legL: [90], legR: [90] }) }
const enCama = (c, x, y, z, k, f, e = 1) => { const a = -Math.PI / 2 * (1 - k), h = 2 * e; pon(c, x, z, 0, f); c.root.rotation.x = a; c.root.position.set(x, y - h * Math.cos(a), z - h * Math.sin(a)); c.pose({ armL: [k * 30, 5], armR: [k * 30, 5], legL: [k * 90], legR: [k * 90], head: [0, 0, 0] }) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true; o.rotation.set(0, 0, 0) }
const suelta = (S, o) => { if (o.parent !== S.scene) S.scene.add(o); o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const B = (S, o) => S.B.pon({ t: S.t, ...o })
// cajita sobre algo: [x, y, z, giro], tapa, vueltas por segundo de la bailarina (frena con la cuerda)
const caj = (S, c, [x, y, z, g = 0], o = {}) => { suelta(S, c.root); c.root.position.set(x, y, z); c.root.rotation.y = g * Math.PI / 180; c.pon({ tapa: 1, gira: S.t * 160, llave: S.t * 90, ...o }) }
// la bailarina frena: ángulo acumulado de una velocidad que cae de v0 a 0 entre u0 y u1
const frena = (u, u0, u1, v0 = 160) => { const d = u1 - u0, k = cl((u - u0) / d); return v0 * (Math.min(u, u0) + d * (k - k * k / 2)) }
const noche = { luz: 'noche', alcance: 90, niebla: 0.42 }, oscuro = { luz: 'oscuro', alcance: 90, niebla: 0.3 }, cuartoN = { luz: 'interior_azul', alcance: 30 }
// figuritas en los pedestales de la tapa: [personaje, pedestal, porcelana]
const figus = (S, lista, { baila = 0, k = 1, f = 'calma', vel = 40 } = {}) => lista.forEach(([c, i, p], j) => {
  const [x, y, z] = S.B.sitio(i); pon(c, x, z, S.t * vel + j * 70, typeof f === 'function' ? f(j) : f, y); p(typeof k === 'function' ? k(j) : k)
  if (baila) { const w = Math.sin(S.t * 3 + j); c.pose({ armL: [mez(10, 160, baila), 25 + 15 * w], armR: [mez(10, 160, baila), -25 - 15 * w], torso: [0, 0, 6 * w * baila] }) }
})
const quieta = (S, o = {}) => B(S, { pos: [0, 0, -6], gira: S.t * 50, ...o })   // la Bailarina parada en la calle, frente a la casa de Sticky

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si tu cajita de música se queda sin cuerda... la Bailarina sale a buscarte.
    { ...cuartoN, cam: { de: [TR + 2.6, 4.5, -2.6], a: [TR + 2.55, 4.1, -3.9], mira: [TR + 2.5, 3.9, -6.6], fov: 48, lineal: 1 }, sfx: [{ s: 'corte_seco', t: 0, gain: 0 }, { s: 'cajita_frena', t: 0.03, gain: -2 }, { s: 'boom_grave', t: 1.0, gain: -6 }, { s: 'boom_grave', t: 1.8, gain: -8 }],
      haz(S, u) { S.HT.lampara(0.15); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: frena(u, 0, 3.4, 220) }); B(S, { pos: [TR + 2.5 + mez(-16, 14, u / 2.6), 0, -30], giro: 90, paso: u * 2.3, gira: S.t * 50, luz: 0.8 }); S.frente = [TR + 2.5, 5, -3, 1.3, '#bcd0ff'] } },
    { on: 'bailarina', ...noche, alcance: 120, cam: { de: [-5, 3, 34], a: [-4, 4, 26], mira: [0, 26, -46], fov: 56 }, sfx: [{ s: 'boom_grave', t: 0.15, gain: -3 }, { s: 'cajita_enorme', t: 0.05, gain: -4 }],
      haz(S, u) { S.luna.visible = true; B(S, { pos: [0, 0, mez(-62, -50, u / 1.8)], paso: u * 2.2, gira: S.t * 50 }) } }] },
  { color: NAR, tomas: [   // Es una caja de música más alta que las casas. Camina sobre patas de metal.
    { ...noche, alcance: 110, cam: { de: [14, 4, 40], a: [12, 5, 34], mira: [0, 20, -24], fov: 54 }, sfx: { s: 'latido', t: 0.2, gain: -8 },
      haz(S, u) { S.luna.visible = true; B(S, { pos: [0, 0, -24], gira: S.t * 50 }) } },
    { on: 'camina', ...noche, alcance: 60, cam: { de: [8, 1.6, 4], a: [8.6, 1.8, 2], mira: [18, 8, -26], fov: 62 }, sfx: [{ s: 'boom_grave', t: 0.35, gain: -3 }, { s: 'boom_grave', t: 1.15, gain: -4 }, { s: 'pasos', t: 0.3, gain: -10 }],
      haz(S, u) { B(S, { pos: [0, 0, mez(-32, -25, u / 1.6)], paso: u * 2.6 + 0.6, gira: S.t * 50 }) } }] },
  { color: NAR, tomas: [   // Y arriba gira una bailarina sin cara.
    { ...noche, alcance: 80, cam: { de: [8, 24, 4], a: [6, 34, 2], mira: [0, 36, -25], fov: 48 }, sfx: { s: 'riser', gain: -12 },
      haz(S, u) { S.luna.visible = true; B(S, { pos: [0, 0, -20], gira: S.t * 50, brazos: 0 }) } },
    { on: 'cara', ...noche, alcance: 60, cam: { de: [1.8, 41.5, -17.5], a: [1.4, 41.4, -18.6], mira: [0, 41.2, -24.8], fov: 34 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { B(S, { pos: [0, 0, -20], gira: 10 + u * 12, ladea: u * 10 }) } }] },
  { color: NAR, tomas: [   // Si su canción se acaba frente a ti, te vuelves figurita de porcelana... girando en su tapa.
    { ...noche, alcance: 80, cam: { de: [0, 5, 16], a: [0, 6, 12], mira: [0, 25, -18], fov: 56 }, sfx: [{ s: 'puerta', t: 0.2, gain: -4 }, { s: 'boom_grave', t: 1.1, gain: -10 }],
      haz(S, u) { B(S, { pos: [0, 0, -18], baja: 3, tapa: suave(u / 1.1), gira: S.t * 80, brazos: suave(u / 1.4) }) } },
    { on: 'figurita', ...noche, alcance: 60, cam: { de: [10, 33, -8], a: [9, 33.5, -9], mira: [-1, 31.5, -15], fov: 42 }, sfx: { s: 'ting', t: 0.2, gain: -10 },
      haz(S, u) { B(S, { pos: [0, 0, -18], gira: S.t * 50 }); figus(S, [[S.v[3], 0, S.pV[3]], [S.v[4], 1, S.pV[4]], [S.v[5], 5, S.pV[5]]]) } },
    { on: 'girando', ...noche, alcance: 60, cam: { de: [-12, 36, -2], a: [-11, 36, -4], mira: [0, 32, -16], fov: 46 },
      haz(S, u) { B(S, { pos: [0, 0, -18], gira: S.t * 50 }); figus(S, [[S.v[3], 0, S.pV[3]], [S.v[4], 1, S.pV[4]], [S.v[5], 5, S.pV[5]]]) } }] },
  { color: NAR, tomas: [   // Por eso aquí todos le dan cuerda a su cajita. A cada rato.
    { luz: 'dia', alcance: 30, cam: { de: [-9.5, 4.6, -4.2], a: [-10, 4.5, -4.6], mira: [-13.6, 3.6, -7.2], fov: 42 }, sfx: [{ s: 'tictac', t: 0.2, gain: -6 }],
      haz(S, u) { pon(S.v[0], -13.8, -7.4, 100, 'feliz'); S.v[0].pose({ armL: [60, 20], armR: [60, -20], head: [12, 0, 0] }); lleva(S.v[0], 'R', S.cajV[0].root, -1.6, 0.6); S.cajV[0].pon({ tapa: 0, llave: u * 400 }); S.cajV[0].root.rotation.set(-1.0, -1.2, 0) } },
    { on: 'cada', luz: 'dia', alcance: 40, cam: { de: [1, 4.4, 22], a: [0.5, 4.4, 20], mira: [-9.6, 3.2, 12], fov: 46 }, sfx: [{ s: 'reloj_tictac', gain: -6 }],
      haz(S, u) { [S.v[1], S.v[2], S.chuy].forEach((c, i) => { pon(c, -9.8, 9 + i * 3.4, 90, i === 2 ? 'sospecha' : 'normal'); const w = Math.sin(S.t * 8 + i * 0.3); c.pose({ armL: [65, 15], armR: [65 + 10 * w, -15], head: [10, 0, 0] }); const cj = S.cajV[i + 1]; lleva(c, 'L', cj.root, -1.7, 0.55); cj.pon({ tapa: 0, llave: S.t * 500 }); cj.root.rotation.set(-1.0, 0, 0) }) } }] },
  { color: NAR, tomas: [   // Don Chuy pone alarma cada tres horas. Los novios le dan cuerda en la boda, antes del beso.
    { luz: 'interior_azul', alcance: 30, cam: { de: [CR + 1.5, 5.2, 4.5], a: [CR + 1, 5.2, 3.6], mira: [CR - 4.5, 2.8, -4.6], fov: 46 }, sfx: [{ s: 'campana', t: 0.05, gain: -6 }, { s: 'tictac', t: 1.1, gain: -6 }],
      haz(S, u) { S.HC.lampara(u > 0.5 ? 0.7 : 0.1); const k = suave((u - 0.3) / 0.5); enCama(S.chuy, CR - 6, 2.2, -3.7, 1 - k * 0.75, u < 0.35 ? 'dormido' : 'sospecha'); S.desp.root.visible = true; S.desp.root.position.set(CR - 2.3, 2.1, -5.8); S.desp.suena(u < 1.0 ? S.t : 0)
        if (u > 0.9) { S.chuy.pose({ armL: [70, 10], armR: [70, -10] }); lleva(S.chuy, 'R', S.cajC.root, -1.6, 0.5); S.cajC.pon({ tapa: 0, llave: S.t * 400 }); S.cajC.root.rotation.set(-1.2, 0, 0) } S.frente = [CR - 2, 6, 1, 7, '#c8d8ff'] } },
    { on: 'novios', luz: 'dia', alcance: 30, cam: { de: [WX + 1, 4.6, 8.4], a: [WX + 0.6, 4.6, 7.6], mira: [WX, 3.6, 0], fov: 44 }, sfx: [{ s: 'cajita_frase', t: 0.1, gain: -8 }, { s: 'awww', t: 1.6, gain: -12 }],
      haz(S, u) { S.bo.visible = true; const k = suave((u - 1.3) / 0.5); pon(S.novia, WX - 1.4, 2.0, 60 * k + 20 * (1 - k), 'feliz'); pon(S.novio, WX + 1.4, 2.0, -60 * k - 20 * (1 - k), 'feliz'); for (const [c, s] of [[S.novia, 1], [S.novio, -1]]) c.pose({ armR: [mez(70, 40, k), 0], armL: [mez(70, 40, k), 0], torso: [8 * k, 0, 0] })
        caj(S, S.cajN, [WX + 0.5, 2.4, 0.9, 0], { llave: u < 1.3 ? S.t * 300 : 0 }) } }] },
  { color: NAR, tomas: [   // Todas las hizo Doña Inés, la juguetera, hace sesenta años.
    { luz: 'interior', alcance: 30, cam: { de: [IX + 6, 6.6, 14], a: [IX + 4.5, 6.2, 11], mira: [IX, 5.2, -4], fov: 52 }, sfx: { s: 'cajita_frase', t: 0.2, gain: -12 },
      haz(S, u) { S.TA.root.visible = true; pon(S.ines, IX - 0.5, -0.6, 0, 'calma'); S.ines.pose({ armL: [60, 10], armR: [60 + 6 * Math.sin(S.t * 7), -10], head: [16, 0, 0] }); caj(S, S.cajI, [IX - 0.5, 3.2, 1.3, 0], { tapa: 0.9, gira: S.t * 60 }); S.frente = [IX, 7, 6, 8] } },
    { on: 'juguetera', luz: 'interior', alcance: 30, cam: { de: [IX + 0.2, 4.6, 4.2], a: [IX + 0.1, 4.5, 3.6], mira: [IX - 0.5, 3.6, 1.3], fov: 40 }, sfx: { s: 'tictac', t: 0.3, gain: -10 },
      haz(S, u) { S.TA.root.visible = true; pon(S.ines, IX - 0.5, -0.6, 0, 'calma'); S.ines.pose({ armL: [70, 10], armR: [70 + 8 * Math.sin(S.t * 9), -10], head: [24, 0, 0] }); caj(S, S.cajI, [IX - 0.5, 3.2, 1.3, 0], { tapa: 0.9, gira: S.t * 60 }); S.frente = [IX, 6, 5, 8] } }] },
  { color: IN, tomas: [   // Denle cuerda... y escúchenla. Las dos cosas.
    { luz: 'interior', alcance: 30, cam: { de: [IX - 0.3, 4.4, 5.8], a: [IX - 0.35, 4.4, 5.2], mira: [IX - 0.5, 4.2, -0.6], fov: 42 },
      haz(S, u, p, env) { S.TA.root.visible = true; pon(S.ines, IX - 0.5, -0.6, 0, 'calma'); dice(S.ines, 'calma', env); S.ines.pose({ armR: [80, -10], head: [-16, 0, 0] }); lleva(S.ines, 'R', S.cajI.root, -1.7, 0.6); S.cajI.pon({ tapa: 0, llave: S.t * 300 }); S.cajI.root.rotation.set(-1.4, 0, 0); S.frente = [IX, 6, 4, 9] } },
    { on: 'escuchenla', luz: 'interior', alcance: 30, cam: { de: [IX + 2.2, 4.3, 5.0], a: [IX + 2.0, 4.3, 4.5], mira: [IX - 0.5, 4.3, -0.6], fov: 42 }, sfx: { s: 'cajita_frase', gain: -10 },
      haz(S, u, p, env) { S.TA.root.visible = true; pon(S.ines, IX - 0.5, -0.6, 0, 'dormido'); dice(S.ines, 'dormido', env); S.ines.pose({ armR: [140, -40], head: [-14, 0, 12] }); lleva(S.ines, 'R', S.cajI.root, -1.7, 0.4); S.cajI.pon({ tapa: 1, gira: S.t * 160 }); S.cajI.root.rotation.set(-2.6, 0, 0); S.frente = [IX + 1, 6, 4, 9] } },
    { on: 'dos', luz: 'interior', alcance: 30, cam: { de: [IX - 0.5, 4.4, 4.6], a: [IX - 0.5, 4.4, 4.1], mira: [IX - 0.5, 4.3, -0.6], fov: 40 }, sfx: { s: 'tictac', gain: -14 },
      haz(S, u, p, env) { S.TA.root.visible = true; pon(S.ines, IX - 0.5, -0.6, 0, 'decidido'); dice(S.ines, 'decidido', env); S.ines.pose({ armR: [100, -20], head: [-18, 0, 0] }); S.frente = [IX - 0.5, 6, 3, 10] } }] },
  { color: NAR, tomas: [   // Pero mi vecino Toño decía que eso era cuento de abuelas.
    { luz: 'dia', alcance: 40, cam: { de: [3, 4.6, 26], a: [3.4, 4.6, 22], mira: [9.6, 3.6, 10], fov: 46 }, sfx: { s: 'pasos', gain: -12 },
      haz(S, u) { anda(S.tono, 9.6, 2, 2.6, u, 0, 'feliz'); cabeza(S.tono, 0, 0, 8 * Math.sin(S.t * 6)); S.tono.pose({ armR: [20 + 50 * suave((u - 1.2) / 0.4), -30] }); pon(S.sticky, -17, 12, 90, 'sospecha', 0.9) } }] },
  { color: TO, tomas: [   // ¡Es una cajita! ¿Qué me va a hacer?
    { luz: 'interior', alcance: 30, cam: { de: [TR + 3.2, 4.8, 6.4], a: [TR + 3.0, 4.8, 5.8], mira: [TR + 1.5, 4.2, -1], fov: 42 },
      haz(S, u, p, env) { S.HT.lampara(0.7); pon(S.tono, TR + 1.5, -1, 20, 'feliz'); dice(S.tono, 'feliz', env); S.tono.pose({ armR: [110, -10], head: [0, 0, 6] }); lleva(S.tono, 'R', S.cajT.root, -1.7, 0.5); S.cajT.pon({ tapa: 0 }); S.cajT.root.rotation.set(-1.4, 0, 0); S.frente = [TR + 3, 6, 4, 9] } },
    { on: 'que', luz: 'interior', alcance: 30, cam: { de: [TR + 2.6, 4.6, 4.6], a: [TR + 2.5, 4.6, 4.0], mira: [TR + 1.5, 4.3, -1], fov: 40 }, sfx: { s: 'boing', t: 0.35, gain: -12 },
      haz(S, u, p, env) { S.HT.lampara(0.7); pon(S.tono, TR + 1.5, -1, 20, 'sospecha'); dice(S.tono, 'sospecha', env); const k = suave(u / 0.3); S.tono.pose({ armL: [40 * k, 60 * k], armR: [40 * k, -60 * k], head: [0, 0, -10 * k] }); suelta(S, S.cajT.root); S.cajT.root.position.set(TR - 4.6, mez(3.4, 1.7, cl(u / 0.35)), -3); S.cajT.pon({ tapa: 0 }); S.frente = [TR + 3, 6, 4, 9] } }] },
  { color: NAR, tomas: [   // Esa noche, la cajita de Toño se fue alentando. Nota por nota.
    { ...cuartoN, cam: { de: [TR + 4, 6.5, 6], a: [TR + 3.4, 6.2, 4.8], mira: [TR - 1, 2.8, -4], fov: 50 }, sfx: { s: 'cajita_frena', t: 0.2, gain: -4 },
      haz(S, u) { S.HT.lampara(0); S.HT.cobija(true); enCama(S.tono, TR - 6, 2.2, -3.7, 1, 'dormido'); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: frena(u, 0, 5, 200) }); S.frente = [TR + 2.5, 5, -4, 2, '#bcd0ff'] } },
    { on: 'nota', ...cuartoN, cam: { de: [TR + 3.6, 4.4, -3.2], a: [TR + 3.4, 4.3, -3.6], mira: [TR + 2.5, 3.4, -6.3], fov: 38 },
      haz(S, u, p) { S.HT.lampara(0); S.HT.cobija(true); const u0 = u + (S.q.ini - 0); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: 300 + frena(u, 0, 2.2, 90) }); S.frente = [TR + 2.5, 5, -3, 0.5, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // Y se calló.
    { ...cuartoN, cam: { de: [TR + 3.2, 4.0, -4.0], a: [TR + 3.1, 4.0, -4.2], mira: [TR + 2.5, 3.4, -6.3], fov: 36 }, sfx: { s: 'corte_seco', t: 0.45, gain: -6 },
      haz(S, u) { S.HT.lampara(0); S.HT.cobija(true); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: 400 + frena(u, 0, 0.45, 40) }); S.frente = [TR + 2.5, 5, -3, u > 0.45 ? 0.2 : 0.5, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // A lo lejos sonó la misma canción, enorme. Y pasos de metal.
    { ...noche, alcance: 140, cam: { de: [15, 3.4, 12], a: [14.6, 3.6, 10], mira: [0, 14, -96], fov: 46 }, sfx: [{ s: 'cajita_enorme', t: 0, gain: -2 }],
      haz(S, u) { S.luna.visible = true; B(S, { pos: [0, 0, mez(-104, -98, u / 3)], paso: u * 2, gira: S.t * 50 }) } },
    { on: 'pasos', ...noche, alcance: 60, cam: { de: [-8, 1.4, -22], a: [-8.6, 1.6, -23], mira: [-19, 6, -42], fov: 56 }, sfx: [{ s: 'boom_grave', t: 0.2, gain: -2 }, { s: 'boom_grave', t: 0.95, gain: -3 }],
      haz(S, u) { B(S, { pos: [0, 0, mez(-46, -42, u / 1.4)], paso: u * 2.6 + 1.0, gira: S.t * 50 }) } }] },
  { color: NAR, tomas: [   // La Bailarina cruzó la calle, abrió la tapa... y giró frente a su ventana.
    { ...noche, alcance: 110, cam: { de: [-14, 6, 46], a: [-12, 6.5, 42], mira: [2, 18, 7], fov: 54 }, sfx: [{ s: 'boom_grave', t: 0.2, gain: -4 }, { s: 'boom_grave', t: 0.8, gain: -5 }],
      haz(S, u) { const k = suave(u / 1.3); B(S, { pos: [mez(-4, 5, k), 0, 7], giro: mez(20, 90, k), paso: u * 2.6, gira: S.t * 50 }) } },
    { on: 'abrio', ...noche, alcance: 90, cam: { de: [-10, 9, 34], a: [-9, 10, 31], mira: [10, 24, 7], fov: 50 }, sfx: { s: 'puerta', t: 0.1, gain: -4 },
      haz(S, u) { B(S, { pos: [5, 0, 7], giro: 90, baja: 2, tapa: suave(u / 0.9), gira: S.t * 80, brazos: suave(u / 0.9) }) } },
    { on: 'giro', luz: 'interior_azul', alcance: 30, cam: { de: [TR - 1.5, 3.6, 3], a: [TR - 1, 3.8, 2], mira: [TR + 3.7, 7.2, -10], fov: 52 }, sfx: { s: 'cajita_enorme', gain: -8 },
      haz(S, u) { S.HT.lampara(0); S.HT.cobija(true); enCama(S.tono, TR - 6, 2.2, -3.7, 1, 'dormido'); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: 0 }); S.balF.root.visible = true; S.balF.root.position.set(TR + 3.7, -4.5, -13); S.balF.pon({ gira: S.t * 160, brazos: 0.15 }); S.frente = [TR - 3, 5, -2, 8, '#e8eeff'] } }] },
  { color: NAR, tomas: [   // En la mañana, Toño ya no estaba. En la tapa giraba una figurita nueva... con audífonos.
    { luz: 'bruma', alcance: 30, cam: { de: [TR + 3, 5.4, 5], a: [TR + 2.2, 5.2, 3.6], mira: [TR - 5, 2.4, -3.6], fov: 48 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { S.HT.lampara(0); S.HT.cobija(true); caj(S, S.cajT, [TR + 2.5, 2.6, -6.3, 0], { gira: 0 }); S.HT.cortina(0.2) } },
    { on: 'tapa', luz: 'bruma', alcance: 90, cam: { de: [14, 36, -30], a: [12, 36, -32], mira: [0, 31, -44], fov: 44 }, sfx: { s: 'cajita_enorme', gain: -12 },
      haz(S, u) { B(S, { pos: [0, 0, -46], gira: S.t * 30, luz: 0.3 }); figus(S, [[S.tono, 2, S.pT], [S.v[3], 0, S.pV[3]], [S.v[4], 1, S.pV[4]]], { vel: 30 }) } },
    { on: 'audifonos', luz: 'bruma', alcance: 40, cam: { de: [-1.4, 35.0, -33.2], a: [-1.6, 34.9, -34.0], mira: [-2.6, 34.4, -40.8], fov: 36 }, sfx: { s: 'ting', t: 0.1, gain: -10 },
      haz(S, u) { B(S, { pos: [0, 0, -46], gira: S.t * 30, luz: 0.3 }); figus(S, [[S.tono, 2, S.pT]], { vel: 30 }) } }] },
  { color: PA, tomas: [   // Seguro salió temprano.
    { luz: 'dia', alcance: 30, cam: { de: [KX + 1.4, 5.4, 9.6], a: [KX + 1.1, 5.3, 8.8], mira: [KX - 0.4, 4.2, 1.2], fov: 44 },
      haz(S, u, p, env) { S.KI.root.visible = true; S.mesaK.visible = true; pon(S.papa, KX - 1.6, -0.9, 10, 'normal'); dice(S.papa, 'normal', env); S.papa.pose({ armR: [70, -10], head: [24, 0, 0] }); pon(S.mama, KX + 2.4, -0.9, -20, 'normal'); S.mama.pose({ armL: [60, 10], armR: [60, -10], head: [20, 0, 0] }); S.lap.visible = true; S.lap.position.set(KX + 2.4, 2.98, 1.1); S.lap.rotation.y = Math.PI; S.frente = [KX, 6, 6, 8] } }] },
  { color: NAR, tomas: [   // Esa semana desaparecieron tres más, y en sus casas nadie lo notó hasta la noche.
    { ...noche, alcance: 60, cam: { de: [11, 36, -8], a: [10, 36.5, -9.5], mira: [0, 31.5, -17], fov: 46 }, sfx: [{ s: 'ting', t: 0.3, gain: -12 }, { s: 'ting', t: 0.7, gain: -12 }, { s: 'ting', t: 1.1, gain: -12 }],
      haz(S, u) { B(S, { pos: [0, 0, -20], gira: S.t * 50 }); figus(S, [[S.tono, 2, S.pT], [S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]]], { k: (j) => (j === 0 ? 1 : cl((u - 0.3 * j) / 0.1)) }) } },
    { on: 'casas', ...noche, alcance: 40, cam: { de: [12, 4.4, -24], a: [11.4, 4.4, -24.6], mira: [17.4, 4, -28], fov: 46 }, sfx: { s: 'puerta', t: 0.2, gain: -8 },
      haz(S, u) { pon(S.v[2], 17.6, -27.8, -90, u < 0.8 ? 'normal' : 'miedo', 0.9); const w = Math.sin(u * 3); cabeza(S.v[2], 0, 40 * w); S.v[2].pose({ armL: [30, 30], armR: [80, -10] }); S.frente = [14, 6, -26, 7, '#ffd8a0'] } }] },
  { color: NAR, tomas: [   // Así que hice lo prohibido.
    { ...cuartoN, cam: { de: [SR + 2, YS + 5, 4.6], a: [SR + 1.8, YS + 5, 3.6], mira: [SR + 1, YS + 4.4, -2], fov: 40 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { S.HS.lampara(0.3); pon(S.sticky, SR + 1, -2, 0, 'decidido', YS); S.sticky.pose({ armL: [70, 10], armR: [70, -10], head: [14, 0, 0] }); lleva(S.sticky, 'R', S.cajS.root, -1.7, 0.6); S.cajS.pon({ tapa: 0 }); S.cajS.root.rotation.set(-1.4, 0, 0); S.frente = [SR + 2, YS + 6, 3, 9] } }] },
  { color: NAR, tomas: [   // Dejé que mi cajita se quedara sin cuerda.
    { ...noche, alcance: 40, cam: { de: [STX + 2.8, 2.0, STZ + 0.8], a: [STX + 2.5, 2.0, STZ + 0.6], mira: [STX - 1.3, 2.2, STZ], fov: 50 }, sfx: { s: 'cajita_frena', t: 0.05, gain: -4 },
      haz(S, u) { sienta(S.sticky, STX - 1.3, 0.9, STZ, 90, 'decidido'); cabeza(S.sticky, 24, 0); caj(S, S.cajS, [STX + 0.3, 0.45, STZ + 0.6, -70], { gira: frena(u, 0, 3.4, 200) }); S.frente = [STX + 3, 5, STZ + 3, 7] } },
    { on: 'sin', ...noche, alcance: 30, cam: { de: [STX + 2.2, 1.6, STZ + 3.4], a: [STX + 2, 1.5, STZ + 3.1], mira: [STX + 0.3, 1.0, STZ + 0.6], fov: 34 },
      haz(S, u) { sienta(S.sticky, STX - 1.3, 0.9, STZ, 90, 'decidido'); cabeza(S.sticky, 24, 0); caj(S, S.cajS, [STX + 0.3, 0.45, STZ + 0.6, -70], { gira: 260 + frena(u, 0, 1.0, 60) }); S.frente = [STX + 3, 4, STZ + 3, 7] } }] },
  { color: NAR, tomas: [   // Las patas de metal se pararon frente a mi casa.
    { ...noche, alcance: 70, cam: { de: [-11, 1.8, 22], a: [-10.6, 1.9, 21], mira: [-1, 6, 4], fov: 56 }, sfx: [{ s: 'boom_grave', t: 0.25, gain: -2 }, { s: 'boom_grave', t: 0.85, gain: -3 }, { s: 'boom_grave', t: 1.45, gain: -2 }],
      haz(S, u) { const k = cl(u / 1.5); B(S, { pos: [mez(10, -1, suave(k)), 0, STZ], giro: -90, paso: k < 1 ? u * 2.4 : null, gira: S.t * 50 }); sienta(S.sticky, STX - 1.3, 0.9, STZ, 90, 'miedo') } },
    { on: 'casa', ...noche, alcance: 80, cam: { de: [STX - 1.5, 1.8, STZ + 4.5], a: [STX - 1.3, 1.9, STZ + 4.1], mira: [2, 14, STZ - 1], fov: 62 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { B(S, { pos: [-1, 0, STZ], giro: -90, gira: S.t * 50 }); sienta(S.sticky, STX - 1.3, 0.9, STZ, 90, 'terror'); cabeza(S.sticky, -30, 0); S.frente = [STX + 2, 4, STZ + 3, 8] } }] },
  { color: NAR, tomas: [   // La tapa se abrió, la bailarina giró... y me volví de porcelana.
    { ...noche, alcance: 80, cam: { de: [STX + 1, 3.2, STZ + 2], a: [STX + 1.2, 3.4, STZ + 1.6], mira: [-6, 28, STZ - 2], fov: 60 }, sfx: { s: 'puerta', t: 0.1, gain: -3 },
      haz(S, u) { B(S, { pos: [-1, 0, STZ], giro: -90, tapa: suave(u / 0.9), gira: S.t * 50 }) } },
    { on: 'bailarina', ...noche, alcance: 60, cam: { de: [22, 34, STZ + 14], a: [21, 34.5, STZ + 13], mira: [8.4, 38.5, STZ], fov: 48 }, sfx: { s: 'cajita_enorme', gain: -4 },
      haz(S, u) { B(S, { pos: [-1, 0, STZ], giro: -90, tapa: 1, gira: S.t * 260, brazos: 0.5 + 0.5 * Math.sin(u * 3) }) } },
    { on: 'volvi', ...noche, alcance: 40, cam: { de: [STX + 5.4, 4.6, STZ + 3], a: [STX + 5, 4.4, STZ + 2.6], mira: [STX + 1, 3.2, STZ], fov: 46 }, sfx: [{ s: 'riser', gain: -8 }, { s: 'ting', t: 1.0, gain: -8 }],
      haz(S, u) { pon(S.sticky, STX + 1, STZ, 90, 'asombro'); S.sticky.pose({ armL: [30, 20], armR: [30, -20], head: [-20, 0, 0] }); S.pS(suave(u / 1.2)); S.frente = [STX + 4, 6, STZ + 3, 9, '#e0e8ff'] } }] },
  { color: NAR, tomas: [   // Pero no me dolió. Desde la tapa se veía todo el pueblo.
    { ...noche, alcance: 40, cam: { de: [2.6, 35.2, 0.8], a: [2.3, 35.1, 0.2], mira: [0, 34.4, -5.4], fov: 40 }, sfx: { s: 'ting', gain: -14 },
      haz(S, u) { quieta(S); figus(S, [[S.sticky, 6, S.pS]], { vel: 0, f: 'asombro' }); S.sticky.root.rotation.y = Math.PI * 0.12; S.sticky.pose({ armL: [60, 10], armR: [60, -10], head: [30, 0, 0] }); S.frente = [2, 36, -1, 9, '#e0e8ff'] } },
    { on: 'desde', ...noche, alcance: 120, cam: { de: [1.6, 37.2, -7.4], a: [1.4, 37.6, -7.8], mira: [-6, 12, 40], fov: 60 }, sfx: { s: 'viento', gain: -8 },
      haz(S, u) { quieta(S); figus(S, [[S.sticky, 6, S.pS]], { vel: 0, f: 'asombro' }); S.luna.visible = true } }] },
  { color: NAR, tomas: [   // Y las otras figuritas no estaban asustadas. Estaban bailando.
    { ...noche, alcance: 50, cam: { de: [9, 35, 9], a: [8, 35, 8], mira: [0, 32.6, -2], fov: 50 },
      haz(S, u) { quieta(S); figus(S, [[S.tono, 2, S.pT], [S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]]], { vel: 30, f: 'calma' }); figus(S, [[S.sticky, 6, S.pS]], { vel: 0, f: 'asombro' }); S.sticky.root.rotation.y = Math.PI * 0.8 } },
    { on: 'bailando', ...noche, alcance: 50, cam: { de: [-10, 37, 10], a: [-8, 37, 8.6], mira: [0, 33, -3], fov: 50 }, sfx: { s: 'pop', t: 0.1, gain: -12 },
      haz(S, u) { quieta(S, { brazos: 0.5 + 0.5 * Math.sin(S.t * 2) }); figus(S, [[S.tono, 2, S.pT], [S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]]], { vel: 90, f: 'feliz', baila: suave(u / 0.4) }); figus(S, [[S.sticky, 6, S.pS]], { vel: 0, f: 'feliz' }); S.sticky.root.rotation.y = Math.PI * 0.8 } }] },
  { color: NAR, tomas: [   // Las cajitas no se callan por falta de cuerda. Se callan cuando en tu casa nadie te escucha.
    { ...noche, alcance: 40, cam: { de: [1.6, 35.4, -1.0], a: [1.3, 35.3, -1.6], mira: [0, 35, -5.4], fov: 36 }, sfx: { s: 'revelacion', t: 1.6, gain: -8 },
      haz(S, u) { quieta(S, { gira: 0, inclina: 8 }); figus(S, [[S.sticky, 6, S.pS]], { vel: 0, f: u < 1.6 ? 'calma' : 'asombro' }); S.sticky.root.rotation.y = mez(0.05, 0.3, suave(u / 1.4)) * Math.PI; S.frente = [2, 36, -1, 9, '#e0e8ff'] } },
    { on: 'cuando', luz: 'recuerdo', alcance: 30, cam: { de: [KX + 4.4, 5.4, 9.4], a: [KX + 3.8, 5.3, 8.6], mira: [KX, 3.4, 2.6], fov: 44 }, sfx: { s: 'cajita_frena', gain: -10 },
      haz(S, u) { S.KI.root.visible = true; S.mesaK.visible = true; caj(S, S.cajX, [KX + 0.2, 2.98, 3.4, 0], { gira: frena(u, 0, 2.4, 160) }); pon(S.papa, KX - 2.4, -0.9, 20, 'normal'); S.papa.pose({ armR: [70, -10], head: [24, 0, 0] }); pon(S.mama, KX + 2.6, -0.9, -20, 'normal'); S.mama.pose({ armL: [60, 10], armR: [60, -10], head: [20, 0, 0] }); S.lap.visible = true; S.lap.position.set(KX + 2.4, 2.98, 1.1); S.lap.rotation.y = Math.PI; pon(S.tono, KX + 0.2, 6.2, 180, 'triste'); S.tono.pose({ armR: [60, 0], head: [10, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Toño, con sus papás pegados al teléfono. Ximena, que comía sola. Don Aurelio, al que nadie visitaba.
    { luz: 'recuerdo', alcance: 30, cam: { de: [KX - 6.5, 4.4, 8.6], a: [KX - 6.0, 4.4, 8.1], mira: [KX + 0.5, 3.4, 3.4], fov: 52 },
      haz(S, u) { S.KI.root.visible = true; S.mesaK.visible = true; pon(S.papa, KX - 2.4, -0.9, 20, 'normal'); S.papa.pose({ armR: [70, -10], head: [24, 0, 0] }); pon(S.mama, KX + 2.6, -0.9, -20, 'normal'); S.mama.pose({ armL: [60, 10], armR: [60, -10], head: [20, 0, 0] }); S.lap.visible = true; S.lap.position.set(KX + 2.4, 2.98, 1.1); S.lap.rotation.y = Math.PI; sienta(S.tono, KX, 2.2, 5.6, 180, 'triste', 0.9); cabeza(S.tono, 6, -20) } },
    { on: 'ximena', luz: 'recuerdo', alcance: 30, cam: { de: [KX + 7.6, 4.2, 9.4], a: [KX + 7.4, 4.1, 8.6], mira: [KX + 5.8, 2.8, 3], fov: 42 }, sfx: { s: 'triste', gain: -18 },
      haz(S, u) { S.KI.root.visible = true; S.mesaK.visible = true; sienta(S.ximena, KX + 5.8, 2.2, -0.2, 0, 'triste', 0.75); S.ximena.pose({ armR: [60 + 8 * Math.sin(S.t * 4), -5], head: [14, 0, 0] }); S.plX.visible = true; S.plX.position.set(KX + 5.8, 3.02, 1.3) } },
    { on: 'aurelio', luz: 'recuerdo', alcance: 30, cam: { de: [AR + 2.6, 4.6, 5.4], a: [AR + 2.3, 4.6, 4.8], mira: [AR - 1, 3, -3.4], fov: 44 }, sfx: { s: 'reloj_tictac', gain: -14 },
      haz(S, u) { S.sofaA.visible = true; sienta(S.aurelio, AR - 1, 2.0, -4.2, 0, 'triste', 0.92); S.aurelio.pose({ armR: [40, -10], head: [10, 20, 0] }); caj(S, S.cajA, [AR + 2.6, 2.1, -4.4, -30], { gira: 30 }) } }] },
  { color: NAR, tomas: [   // La Bailarina no se los llevaba. Bailaba con ellos, porque nadie más lo hacía.
    { ...noche, alcance: 60, cam: { de: [14, 38, 16], a: [12, 38.5, 14], mira: [0, 34, -4], fov: 52 }, sfx: { s: 'angel', t: 0.5, gain: -12 },
      haz(S, u) { quieta(S, { inclina: 18 * suave(u / 1.2), brazos: suave(u / 1.2), gira: S.t * 30 }); figus(S, [[S.tono, 2, S.pT], [S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]], [S.sticky, 6, S.pS]], { vel: 40, f: 'feliz', baila: 0.6 }) } },
    { on: 'bailaba', ...noche, alcance: 60, cam: { de: [-6, 33, 12], a: [-3, 34, 11], mira: [0, 34, -4], fov: 54 },
      haz(S, u) { quieta(S, { inclina: 18, brazos: 0.6 + 0.4 * Math.sin(S.t * 2), gira: S.t * 60 }); figus(S, [[S.tono, 2, S.pT], [S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]], [S.sticky, 6, S.pS]], { vel: 70, f: 'feliz', baila: 1 }) } }] },
  { color: NAR, tomas: [   // La regla tenía dos partes... y el pueblo solo se aprendió la primera.
    { luz: 'interior', alcance: 30, cam: { de: [IX + 0.6, 10.4, 2.6], a: [IX + 0.4, 10.8, 1.6], mira: [IX, 12.6, -7.4], fov: 44 }, sfx: [{ s: 'papel', t: 0.7, gain: -8 }, { s: 'revelacion', t: 1.1, gain: -10 }],
      haz(S, u) { S.TA.root.visible = true; S.TA.letrero(cl((u - 0.7) / 0.6)) } },
    { on: 'pueblo', luz: 'dia', alcance: 40, cam: { de: [1, 4.4, 22], a: [0.5, 4.4, 20], mira: [-9.6, 3.2, 12], fov: 46 }, sfx: { s: 'reloj_tictac', gain: -8 },
      haz(S, u) { [S.v[1], S.v[2], S.chuy].forEach((c, i) => { pon(c, -9.8, 9 + i * 3.4, 90, 'normal'); const w = Math.sin(S.t * 8 + i * 0.3); c.pose({ armL: [65, 15], armR: [65 + 10 * w, -15], head: [0, (i - 1) * 50, 0] }); const cj = S.cajV[i + 1]; lleva(c, 'L', cj.root, -1.7, 0.55); cj.pon({ tapa: 0, llave: S.t * 500 }); cj.root.rotation.set(-1.0, 0, 0) }) } }] },
  { color: NAR, tomas: [   // Esa noche, los papás de Toño salieron a la calle y bailaron frente a la Bailarina.
    { ...noche, alcance: 40, cam: { de: [11, 4.6, 14], a: [11.4, 4.6, 12.6], mira: [17, 3.6, 4.6], fov: 46 }, sfx: { s: 'puerta', t: 0.1, gain: -10 },
      haz(S, u) { const k = cl(u / 1.8); anda(S.papa, 18.4, 4.2, 0, 0, -90, 'decidido'); S.papa.root.position.x = mez(18.6, 13.4, k); S.papa.walk(u * 4, 26); anda(S.mama, 18.4, 2.0, 0, 0, -90, 'decidido'); S.mama.root.position.x = mez(19.6, 14.4, k); S.mama.walk(u * 4 + 1, 26); S.papa.pose({ armR: [0, 5] }); S.frente = [12, 6, 8, 8, '#ffd8a0'] } },
    { on: 'bailaron', ...noche, alcance: 90, cam: { de: [-1, 2.6, 21], a: [0, 3.0, 18.5], mira: [3, 10, 0], fov: 60 }, sfx: { s: 'cajita_frase', gain: -10 },
      haz(S, u) { B(S, { pos: [2, 0, -10], gira: S.t * 50 }); figus(S, [[S.tono, 2, S.pT]], { vel: 30 }); const a = S.t * 1.6; for (const [c, s] of [[S.papa, 1], [S.mama, -1]]) { pon(c, 3 + Math.cos(a) * 0.9 * s, 8 + Math.sin(a) * 0.9 * s, -a * 180 / Math.PI + (s > 0 ? -90 : 90), 'feliz'); c.pose({ armL: [80, 30], armR: [80, -30], legL: [12 * Math.sin(S.t * 5)], legR: [-12 * Math.sin(S.t * 5)] }) } } }] },
  { color: NAR, tomas: [   // La canción terminó... y Toño volvió. Y luego todos los demás.
    { ...noche, alcance: 40, cam: { de: [0, 35.2, 1.6], a: [-0.1, 35.1, 0.9], mira: [-0.6, 34.4, -4.8], fov: 36 }, sfx: { s: 'angel', t: 0.6, gain: -10 },
      haz(S, u) { B(S, { pos: [2, 0, -10], gira: S.t * 20 }); figus(S, [[S.tono, 2, S.pT]], { vel: 0, k: 1 - suave((u - 0.6) / 1.2), f: u < 1.2 ? 'calma' : 'asombro' }) } },
    { on: 'volvio', ...noche, alcance: 40, cam: { de: [9, 4.2, 13], a: [8.4, 4.2, 12.2], mira: [2.6, 3.6, 8.6], fov: 46 },
      haz(S, u) { pon(S.tono, 3, 8.6, 60, 'feliz'); pon(S.papa, 1.9, 7.6, 60, 'llanto'); pon(S.mama, 2.0, 9.7, 80, 'feliz'); for (const c of [S.papa, S.mama]) c.pose({ armL: [80, 40], armR: [80, -40] }); S.tono.pose({ armL: [80, 30], armR: [80, -30] }); S.frente = [8, 6, 12, 6, '#ffd8a0'] } },
    { on: 'luego', ...noche, alcance: 60, cam: { de: [10, 37, 8], a: [9, 37, 7], mira: [0, 32.6, -4], fov: 50 }, sfx: [{ s: 'pop', t: 0.2, gain: -10 }, { s: 'pop', t: 0.55, gain: -10 }, { s: 'pop', t: 0.9, gain: -10 }],
      haz(S, u) { B(S, { pos: [2, 0, -10], gira: S.t * 20 }); figus(S, [[S.ximena, 3, S.pX], [S.aurelio, 4, S.pA], [S.v[3], 1, S.pV[3]], [S.sticky, 6, S.pS]], { vel: 20, k: (j) => 1 - suave((u - 0.2 - j * 0.35) / 0.3), f: 'feliz' }) } }] },
  { color: NAR, tomas: [   // Ahora hay baile en la plaza cada viernes. Don Chuy ya no pone alarmas: pone música.
    { luz: 'tarde', alcance: 80, cam: { de: [14, 14, -48], a: [10, 12, -54], mira: [0, 10, -96], fov: 56 }, sfx: { s: 'campana', t: 0.2, gain: -14 },
      haz(S, u) { S.plazaL.visible = true; B(S, { pos: [0, 0, -112], gira: S.t * 40, brazos: 0.5 + 0.5 * Math.sin(S.t * 1.5) }); S.parejas(S, 1) } },
    { on: 'chuy', luz: 'tarde', alcance: 40, cam: { de: [6, 4.6, -70], a: [5.4, 4.6, -71.4], mira: [2, 4, -78], fov: 44 }, sfx: { s: 'cajita_frase', gain: -10 },
      haz(S, u) { S.plazaL.visible = true; S.parejas(S, 0); const k = suave(u / 1.6); pon(S.chuy, 2, -78, 30 + 40 * Math.sin(S.t * 2), 'feliz'); S.chuy.pose({ armL: [150, 20 + 20 * Math.sin(S.t * 4)], armR: [mez(80, 150, k), -20] }); if (u < 1.6) { lleva(S.chuy, 'R', S.cajC.root, -1.7, 0.5); S.cajC.pon({ tapa: k, gira: S.t * 160, llave: S.t * 300 }); S.cajC.root.rotation.set(-1.4, 0, 0) } else caj(S, S.cajC, [4.2, 0, -76.6, -20]) } }] },
  { color: NAR, tomas: [   // Pero anoche, estaba solo en casa... y mi cajita empezó a alentarse sola.
    { ...cuartoN, cam: { de: [SR + 5, YS + 6.4, 6], a: [SR + 4.4, YS + 6.2, 5], mira: [SR - 2, YS + 3.2, -4], fov: 50 }, sfx: { s: 'viento', gain: -12 },
      haz(S, u) { S.HS.lampara(0.25); sienta(S.sticky, SR - 3.6, YS + 2.2, -2.4, 30, 'calma'); cabeza(S.sticky, 18, 0); caj(S, S.cajS, [SR + 2.5, YS + 2.6, -6.3, 0], { gira: S.t * 160 }); S.frente = [SR, YS + 6, 2, 6, '#bcd0ff'] } },
    { on: 'cajita', ...cuartoN, cam: { de: [SR + 3.6, YS + 4.4, -3.2], a: [SR + 3.4, YS + 4.3, -3.6], mira: [SR + 2.5, YS + 3.4, -6.3], fov: 38 }, sfx: { s: 'cajita_frena', gain: -6 },
      haz(S, u) { S.HS.lampara(0.25); caj(S, S.cajS, [SR + 2.5, YS + 2.6, -6.3, 0], { gira: frena(u, 0, 2.6, 160) }); S.frente = [SR + 2.5, YS + 5, -3, 0.5, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // Por la ventana, la bailarina sin cara se inclinó hacia mí.
    { ...cuartoN, cam: { de: [SR - 1.4, YS + 5.4, 3.6], a: [SR - 1, YS + 5.4, 2.8], mira: [SR + 2.5, YS + 6.2, -8], fov: 50 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { S.HS.lampara(0.1); sienta(S.sticky, SR - 3.6, YS + 2.2, -2.4, 50, u < 0.8 ? 'calma' : 'terror'); cabeza(S.sticky, -6, mez(0, 40, suave((u - 0.6) / 0.5))); caj(S, S.cajS, [SR + 2.5, YS + 2.6, -6.3, 0], { gira: 300 }); S.balF.root.visible = true; S.balF.root.position.set(SR + 3.7, YS + mez(-8, -5, suave(u / 1.4)), -14); S.balF.pon({ gira: 0, inclina: mez(0, 14, suave(u / 1.6)), brazos: 0.2 }); S.frente = [SR + 3.4, YS + 7.5, -6.5, 2.2, '#dce6ff'] } },
    { on: 'inclino', ...cuartoN, cam: { de: [SR + 2.2, YS + 5.0, -1.4], a: [SR + 2.6, YS + 5.3, -2.6], mira: [SR + 3.7, YS + 6.0, -9], fov: 46 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { S.HS.lampara(0.1); caj(S, S.cajS, [SR + 2.5, YS + 2.6, -6.3, 0], { gira: 300 }); S.balF.root.visible = true; S.balF.root.position.set(SR + 3.7, YS - 1.2, -14); S.balF.pon({ gira: 0, inclina: mez(26, 34, suave(u / 1.2)), ladea: mez(0, 18, suave(u / 1.2)), brazos: 0.2 }); S.frente = [SR + 3.4, YS + 7.5, -6.5, 2.2, '#dce6ff'] } }] },
  { color: BA, tomas: [   // ¿Bailamos?   (silencio total antes; corte seco al terminar)
    { ...cuartoN, cam: { de: [SR + 3.2, YS + 5.6, -3.0], a: [SR + 3.4, YS + 5.8, -3.8], mira: [SR + 3.7, YS + 6.0, -9], fov: 40, frena: 1 },
      haz(S, u) { S.HS.lampara(0.1); caj(S, S.cajS, [SR + 2.5, YS + 2.6, -6.3, 0], { gira: 300 }); S.balF.root.visible = true; S.balF.root.position.set(SR + 3.7, YS - 1.2, -14); S.balF.pon({ gira: 0, inclina: 34, ladea: 18 + 6 * suave(u / 1.2), brazos: mez(0.2, 1, suave(u / 1.2)) }); S.frente = [SR + 3.4, YS + 7.5, -6.5, 2.2, '#dce6ff'] } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), B: bailarina(), balF: figura(12), HT: cuarto({ pared: '#7fa36a' }), HS: cuarto({ pared: '#7d9bb5' }), HC: cuarto({ pared: '#c7a37a' }), HA: cuarto({ pared: '#b58f7d' }), KI: cocina(), TA: taller(cajita), bo: boda().root }
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.tono = Classic({ name: 'tono', skin: '#c98d62', skinKeep: true, scale: 0.9, hair: { style: 'messy', color: '#1c1410' }, top: { kind: 'hoodie', color: '#3f8a4a' }, pants: { kind: 'jeans', color: '#2e3a52' } }); S.tono.piel = '#c98d62'
    S.tono.wear('cap', '#d8322c').rotation.y = Math.PI; S.tono.wear('headphones', '#22242c', '#f2c230')
    S.papa = Classic({ name: 'papaTono', skin: '#c98d62', skinKeep: true, hair: { style: 'swept', color: '#1c1410' }, top: { kind: 'tee', color: '#dce6f2' }, pants: { kind: 'plain', color: '#3a3f4a', shoes: '#1a1412' }, wear: ['phone'] }); S.papa.piel = '#c98d62'
    S.mama = Classic({ name: 'mamaTono', skin: '#e0b088', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#4a2a18' }, top: { kind: 'blouse', color: '#c86a8a' }, pants: { kind: 'plain', color: '#2e3a52' }, wear: ['glasses'] }); S.mama.piel = '#e0b088'
    S.ines = Classic({ name: 'ines', skin: '#f2c9a0', skinKeep: true, body: 'old', scale: 0.9, hair: { style: 'bun', color: '#ececf0' }, top: { kind: 'sweater', color: '#8a4a5a', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#4a3a40' }, wear: ['nerd'] }); S.ines.piel = '#f2c9a0'
    S.ines.parts.torso.parent.add(delantal())
    S.chuy = Classic({ name: 'chuy', skin: '#b07850', skinKeep: true, body: 'chubby', hair: { style: 'none' }, top: { kind: 'plaid', color: '#5a7ac8' }, pants: { kind: 'plain', color: '#5a7ac8', shoes: '#6a4a3a' }, wear: [['moustache', '#2a1a12']] }); S.chuy.piel = '#b07850'
    S.ximena = Classic({ name: 'ximena', skin: '#d9a07a', skinKeep: true, body: 'girl', scale: 0.75, hair: { style: 'ponytail', color: '#3a2016' }, top: { kind: 'tee', color: '#f2c230' }, pants: { kind: 'skirt', color: '#3f6fb0' }, wear: ['clips'] }); S.ximena.piel = '#d9a07a'
    S.aurelio = Classic({ name: 'aurelio', skin: '#e8b88c', skinKeep: true, body: 'old', scale: 0.92, hair: { style: 'none' }, top: { kind: 'vest', color: '#6b5a3e', inner: '#e8e0cc' }, pants: { kind: 'plain', color: '#4a4a52', shoes: '#1a1412' }, wear: [['beard', '#e8e8ec'], 'cane'] }); S.aurelio.piel = '#e8b88c'
    S.novia = Classic({ name: 'novia', skin: '#c98d62', skinKeep: true, body: 'girl', hair: { style: 'bun', color: '#2a1810' }, top: { kind: 'blouse', color: '#ffffff' }, pants: { kind: 'skirt', color: '#ffffff' }, wear: ['flower'] }); S.novia.piel = '#c98d62'
    S.novio = Classic({ name: 'novio', skin: '#e8b88c', skinKeep: true, hair: { style: 'swept', color: '#5a3a20' }, top: { kind: 'suit', color: '#5a5f6a', tie: '#c4262c' }, pants: { kind: 'plain', color: '#5a5f6a', shoes: '#1a1412' }, wear: [['bowtie', '#c4262c']] }); S.novio.piel = '#e8b88c'
    const libres = Array.from({ length: 120 }, (_, i) => i + 520).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 12).map((q) => someone(q))
    S.todos = [S.sticky, S.tono, S.papa, S.mama, S.ines, S.chuy, S.ximena, S.aurelio, S.novia, S.novio, ...S.v]; for (const c of S.todos) scene.add(c.root)
    // figuritas de porcelana
    S.pS = porcelana(S.sticky); S.pT = porcelana(S.tono, 5.2); S.pX = porcelana(S.ximena, 4.4); S.pA = porcelana(S.aurelio, 5.2); S.pV = S.v.map((c) => porcelana(c))
    S.figP = [S.pS, S.pT, S.pX, S.pA, ...S.pV]
    // cajitas: de Toño, de Sticky, de Chuy, de los novios, de Inés, de la cocina, de Aurelio y las del pueblo
    S.cajT = cajita('#2a4a8a'); S.cajS = cajita('#7a1f24'); S.cajC = cajita('#2e6a4a'); S.cajN = cajita('#f2ede2'); S.cajI = cajita('#5a2a6a'); S.cajX = cajita('#c48a2a'); S.cajA = cajita('#6b4026')
    S.cajV = ['#8a161c', '#2a4a8a', '#2e6a4a', '#c48a2a'].map((c) => cajita(c)); S.cajas = [S.cajT, S.cajS, S.cajC, S.cajN, S.cajI, S.cajX, S.cajA, ...S.cajV]
    S.desp = despertador(); S.lap = laptop(); S.plX = plato(1, 7)
    // cuartos: Toño (TR), Sticky (SR, en alto: la Bailarina se asoma a su ventana), Don Chuy (CR) y la sala de Don Aurelio (AR)
    S.HT.root.position.set(TR, 0, 0); S.HS.root.position.set(SR, YS, 0); S.HC.root.position.set(CR, 0, 0); S.HA.root.position.set(AR, 0, 0); S.HA.cobija(false)
    const muebles = new T.Group(); for (const [x, y] of [[TR, 0], [SR, YS]]) caja(muebles, 3, 2.6, 1.6, M('#8a5a36', { tex: 'wood', rug: 0.6 }), x + 2.5, y, -6.3)
    caja(muebles, 1.4, 2.1, 1.2, M('#8a5a36', { tex: 'wood', rug: 0.6 }), AR + 2.6, 0, -4.4)
    S.sofaA = sofa('#6a5a8a'); S.sofaA.scale.setScalar(1.6); S.sofaA.position.set(AR - 1, 0, -4.4)
    // fuera de las ventanas: pasto, casas y faroles
    const fuera = new T.Group(); caja(fuera, 300, 1, 120, M('#4f7a3e', { tex: 'grass', rug: 1 }), 400, -1.06, -40, 12); { const rr = azar(8); for (let i = 0; i < 8; i++) { const h = casa(i + 20); h.position.set(270 + i * 30, 0, -60); fuera.add(h); arbol(fuera, 285 + i * 30, -40, 0.9, rr) } for (let i = 0; i < 6; i++) farol(fuera, 280 + i * 40, -30) }
    // cocina de los papás de Toño (KX): mesa larga a lo ancho y un plato para Ximena
    S.KI.root.position.set(KX, 0, 0); S.mesaK = mesa(12); S.mesaK.rotation.y = Math.PI / 2; S.mesaK.position.set(KX + 1.6, 0, 2.6); S.mesaK.platos(0.3)
    for (const [x, z, g] of [[KX, 5.6, 0], [KX + 5.8, -0.2, 0]]) { caja(S.KI.root, 1.6, 0.25, 1.6, M('#8a5a36', { tex: 'wood' }), x - KX, 1.95, z); for (const sx of [-0.65, 0.65]) for (const sz of [-0.65, 0.65]) caja(S.KI.root, 0.2, 1.95, 0.2, M('#8a5a36', { tex: 'wood' }), x - KX + sx, 0, z + sz) }
    S.TA.root.position.set(IX, 0, 0)
    // boda (WX): pasto, el arco y la mesa del pastel
    S.bo.position.set(WX, 0, 0); { const g = new T.Group(); caja(g, 60, 1, 60, M('#5f9a46', { tex: 'grass', rug: 1 }), 0, -1, 0); const rr = azar(3); for (const [x, z] of [[-12, -14], [10, -16], [-18, -4], [16, -6]]) arbol(g, x, z, 1, rr); S.bo.add(g) }
    // plaza del viernes: guirnaldas de foquitos sobre la calle, cerca de la torre
    S.plazaL = new T.Group(); S.plazaF = foquitos(900, 0.16); S.plazaL.add(S.plazaF.mesh); for (let z = -100; z <= -60; z += 8) guirnalda(S.plazaL, S.plazaF, [-11.6, 9.4, z], [11.6, 9.4, z + 2], { cuelga: 1.8, cada: 1.1, r: 0.06, seed: z + 400 })
    const PAR = [[S.tono, S.ximena], [S.papa, S.mama], [S.v[0], S.v[1]], [S.v[2], S.v[3]], [S.v[4], S.v[5]], [S.ines, S.aurelio], [S.v[6], S.v[7]], [S.novia, S.novio]]
    S.parejas = (S, todas) => PAR.forEach(([a, b], i) => { if (!todas && i > 3) return; const cx = (i % 4 - 1.5) * 5.6, cz = -84 - Math.floor(i / 4) * 7, w = S.t * 1.5 + i; for (const [c, s] of [[a, 1], [b, -1]]) { pon(c, cx + Math.cos(w) * 0.85 * s, cz + Math.sin(w) * 0.85 * s, -w * 180 / Math.PI + (s > 0 ? -90 : 90), 'feliz'); c.pose({ armL: [80, 30], armR: [80, -30], legL: [12 * Math.sin(S.t * 5 + i)], legR: [-12 * Math.sin(S.t * 5 + i)] }) } })
    S.luna = luna(14); S.luna.position.set(-60, 160, -300); S.nb = neblina(30, 46)
    S.cosas = [S.B.root, S.balF.root, ...S.cajas.map((c) => c.root), S.desp.root, S.lap, S.plX, S.sofaA, S.KI.root, S.mesaK, S.TA.root, S.bo, S.plazaL, S.luna, S.nb.root]
    scene.add(S.C.root, S.HT.root, S.HS.root, S.HC.root, S.HA.root, muebles, fuera, ...S.cosas); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    for (const p of S.figP) p(0)
    for (const cj of S.cajas) { cj.root.scale.setScalar(1); cj.root.rotation.set(0, 0, 0) }
    S.frente = null; S.HT.lampara(0.6); S.HS.lampara(0.6); S.HC.lampara(0.6); S.HA.lampara(0.6); S.HT.cobija(false); S.HS.cobija(false); S.HC.cobija(true); S.HT.cortina(0); S.HS.cortina(0); S.TA.letrero(0); S.HT.puerta(0)
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    if (S.plazaL.visible) S.plazaF.luce(S.t, 1, 0.8)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche(S.luz)
    if (q.toma.niebla) S.nb.flota(S.t, new T.Color(S.luz.niebla[0]).lerp(new T.Color('#c8d4ec'), 0.45), q.toma.niebla, [m[0], 0, m[2]])
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H } = env
    if (env.globalT < 1.7) {   // gancho del primer segundo (regla del CEO): la regla en grande, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.45 ? (1.7 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.125)}px "Lilita One"`
      for (const [t, y, c] of [['DALE', -W * 0.07, '#ffffff'], ['CUERDA', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = c; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
