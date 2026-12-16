// Capítulo 20: EN ESTE PUEBLO, TU SOMBRA HACE LO QUE PIENSAS… Y LA MÍA ME DELATÓ!!! (motor de cine, ver cine/nucleo.js)
// Fórmula del viral "tu sombra muestra quién eres de verdad": regla, galería de contrastes (profe, abusón, tendera, perro del
// alcalde), "menos la vecina nueva" (Doña Clara y su paraguas), el viento destapa su sombra chiquita, y el giro: la sombra que
// se burla es la de Sticky. Perdón, su sombra se pone de pie, y corte seco con el guiño de la sombra de Sticky.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, mez, M, caja } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { fuente } from '../cine/lugares.js'
import { perro } from '../cine/comida.js'
import { escuela } from '../cine/tejido.js'
import { sombra, leon, osito, paraguas, muro, pizarron, puesto, paloma, banderines, mostrador } from '../cine/sombra.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff'
const QX = 300, EX = 600, TX = 900, FX = 1200, HX = 1500   // salón, patio de la escuela, tienda, feria, casas de noche
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
// poses de sombra (vistas de frente, aplanadas: cuentan los ángulos hacia los lados)
const baila = (s, u) => { const w = Math.sin(u * 7.5); s.pose({ armL: [150 + w * 15, 30 + w * 15], armR: [150 - w * 15, 30 - w * 15], legL: [0, 8 + w * 10], legR: [0, 8 - w * 10], torso: [0, 0, w * 12], head: [0, 0, -w * 10] }) }
const brinca = (s, u) => { const w = Math.abs(Math.sin(u * 6)); s.pose({ armL: [170, 20], armR: [170, 20], legL: [0, 12 * w], legR: [0, 12 * w] }) }
const burla = (s, u) => { const w = Math.sin(u * 9); s.pose({ armL: [155, 95 + w * 12], armR: [155, 95 - w * 12], head: [0, 0, 12], torso: [0, 0, w * 4] }); s.lengua.visible = true }
const abraza = (s, u) => s.pose({ armL: [30, -38], armR: [30, -38], head: [0, 0, 10 + Math.sin(u * 3) * 4], torso: [0, 0, Math.sin(u * 3) * 3] })
const senala = (s, u, lado = 1) => { const w = Math.sin(u * 11); s.pose({ armR: [0, lado > 0 ? 92 : 25], armL: [0, lado > 0 ? 25 : 92], torso: [0, 0, 10 * lado + w * 5], head: [0, 0, 14 * lado + w * 8], legL: [0, 8], legR: [0, 8] }) }
const rie = (s, u) => { const w = Math.sin(u * 11); s.pose({ armR: [0, 92], armL: [20, -50], torso: [0, 0, -16 + w * 6], head: [0, 0, -22 + w * 8], legL: [0, 10], legR: [0, 4] }) }
/** sombra de perfil hecha bolita, abrazada a sus rodillas; k = 0 bolita, 1 de pie. */
const bolita = (s, u, k = 0) => { const t = Math.sin(u * 12.5) * 1.6 * (1 - k); s.c.root.rotation.y = mez(Math.PI / 2, 0, k); s.c.root.position.y = mez(-1.55, 0, k); s.pose({ legL: [mez(108, 0, k)], legR: [mez(108, 0, k)], torso: [mez(48, 0, k), 0, t], armL: [mez(118, 0, k), mez(0, 8, k)], armR: [mez(118, 0, k), mez(0, 8, k)], head: [mez(34, 0, k), 0, 0] }) }
const deFrente = (s) => { s.c.root.rotation.y = 0; s.c.root.position.y = 0; s.lengua.visible = false; s.ojos(false); s.guino(0) }
const llevaParaguas = (S, c, u, abierto = 1) => { const g = c.root.rotation.y, e = c.root.scale.y, p = c.root.position, P = S.par; P.visible = true; P.position.set(p.x + Math.cos(g) * -1.15 * e + Math.sin(g) * 0.6 * e, p.y + 2.2 * e, p.z - Math.sin(g) * -1.15 * e + Math.cos(g) * 0.6 * e); P.rotation.set(0, 0, 0); P.scale.set(abierto ? 0.95 : 0.18, abierto ? 0.95 : 0.8, abierto ? 0.95 : 0.18); c.pose({ armR: [72, 8] }) }
const PLAZA = (S) => { S.C.root.visible = true; S.muro.visible = true }
const SALON = (S) => { S.Q.root.visible = true; S.Q.lampara(1); S.Q.cortina(0); S.salon.visible = true }
const PATIO = (S) => { S.E.root.visible = true; S.pasto.visible = true }
const TIENDA = (S) => { S.Q2.root.visible = true; S.Q2.lampara(1); S.Q2.cortina(0); S.most.visible = true }
const FERIA = (S) => { S.feria.visible = true }
const CASAS = (S) => { S.casas.visible = true }
const todosVen = (S, xs, z, giro, f = 'sospecha') => xs.forEach((x, i) => { pon(S.v[i], x, z + (i % 2) * 1.4, giro + (i - 1) * 8, f, 0.25) })

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, tu sombra hace lo que de verdad piensas.
    { luz: 'interior', alcance: 30, cam: { de: [QX + 3.4, 4.6, 4.6], a: [QX + 2.8, 4.5, 3.6], mira: [QX - 1.4, 4.2, -6], fov: 52 }, sfx: [{ s: 'pop', gain: 0 }, { s: 'whoosh', t: 0.05, gain: -8 }],
      haz(S, u) { SALON(S); pon(S.ramiro, QX + 0.6, -4.6, -20, 'grito'); S.ramiro.pose({ armR: [100 + Math.sin(u * 6) * 12, 20], armL: [10, 10] }); S.sR.pared(QX - 3.4, 1.4, -7.18, 0, 1.05); baila(S.sR, u); for (let i = 0; i < 2; i++) sienta(S.k[i], QX + [-4, 1.6][i], 1.7, [1.4, 1.6][i], 180, 'miedo') } }] },
  { color: NAR, tomas: [   // Nadie puede esconder lo que en verdad es.
    { luz: 'dia', alcance: 50, cam: { de: [7.6, 4.0, -6.4], a: [7.0, 4.0, -6.8], mira: [-10.8, 4.0, -6.8], fov: 50 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { PLAZA(S); for (let i = 0; i < 3; i++) { anda(S.v[i], -7.0, [-11.6, -7.2, -2.8][i], 0.5, u, 0, 'normal', i, 0.25); const p = S.v[i].root.position; S.sV[i].pared(-10.78, 0.25, p.z - 0.9, 90, 1.2); [baila, brinca, burla][i](S.sV[i], u + i) } } }] },
  { color: NAR, tomas: [   // El profe Ramiro grita en clase... y su sombra baila cumbia en el pizarrón.
    { luz: 'interior', alcance: 30, cam: { de: [QX + 1.8, 5.0, 0.6], a: [QX + 1.6, 5.0, 0.0], mira: [QX + 0.6, 4.6, -4.6], fov: 44 }, sfx: [{ s: 'golpe', t: 0.5, gain: -8 }],
      haz(S, u) { SALON(S); pon(S.ramiro, QX + 0.6, -4.6, -20, 'grito'); S.ramiro.pose({ armR: [100 + Math.sin(u * 6) * 12, 20], armL: [60, -10] }); S.sR.pared(QX - 3.4, 1.4, -7.18, 0, 1.05); baila(S.sR, u) } },
    { on: 'sombra', luz: 'interior', alcance: 30, cam: { de: [QX - 1.0, 4.8, 0.2], a: [QX - 1.4, 4.8, -0.4], mira: [QX - 3.4, 4.4, -7.2], fov: 50 }, sfx: [{ s: 'boing', t: 0.2, gain: -10 }],
      haz(S, u) { SALON(S); pon(S.ramiro, QX + 0.6, -4.6, -20, 'enojo'); S.ramiro.pose({ armR: [90, 20] }); S.sR.pared(QX - 3.4, 1.4, -7.18, 0, 1.05); baila(S.sR, u + 1); for (let i = 0; i < 2; i++) sienta(S.k[i], QX + [-4, 1.6][i], 1.7, [1.4, 1.6][i], 180, 'asombro') } }] },
  { color: NAR, tomas: [   // Toño, el abusón, empuja a todos... y su sombra abraza un osito.
    { luz: 'dia', alcance: 50, cam: { de: [EX + 7, 4.4, 1], a: [EX + 6.4, 4.4, 0.2], mira: [EX + 0.6, 3, -8.6], fov: 48 }, sfx: [{ s: 'golpe', t: 0.6, gain: -6 }],
      haz(S, u) { PATIO(S); const k = suave((u - 0.4) / 0.5); pon(S.tono, EX + 2.2, -8.6, -90, 'enojo'); S.tono.pose({ armL: [60 + 30 * k, 5], armR: [60 + 30 * k, 5], torso: [10 * k, 0, 0] }); pon(S.k[2], EX - 0.2 - k * 1.2, -8.6, 90, k > 0.4 ? 'miedo' : 'normal'); S.k[2].root.rotation.z = k * 0.25; S.k[2].pose({ armL: [60 * k, 40], armR: [60 * k, 40] }) } },
    { on: 'osito', luz: 'dia', alcance: 50, cam: { de: [EX + 0.6, 4.2, -3.6], a: [EX + 0.8, 4.2, -4.2], mira: [EX + 3.6, 3.6, -13.6], fov: 50 }, sfx: [{ s: 'awww', t: 0.3, gain: -10 }],
      haz(S, u) { PATIO(S); pon(S.tono, EX + 6.4, -9.6, -60, 'enojo'); S.tono.pose({ armL: [30, -30], armR: [30, -30] }); S.sT.pared(EX + 3.6, 0.07, -13.55, 0, 1.1); abraza(S.sT, u); S.oso.visible = true; S.oso.position.set(EX + 3.6, 3.2, -13.52); S.oso.rotation.set(0, 0, 0.15 + Math.sin(u * 3) * 0.05) } }] },
  { color: NAR, tomas: [   // Doña Pepa te sonríe en la tienda... y su sombra te saca la lengua.
    { luz: 'interior', alcance: 30, cam: { de: [TX + 0.4, 4.8, 5.4], a: [TX + 0.2, 4.8, 4.6], mira: [TX - 3, 4.2, -5.0], fov: 50 }, sfx: [{ s: 'campana', gain: -14 }],
      haz(S, u) { TIENDA(S); pon(S.pepa, TX - 2, -5.4, 25, 'feliz'); S.pepa.pose({ armR: [150 + Math.sin(u * 5) * 12, 30] }); pon(S.sticky, TX + 3.4, -1.2, 235, 'calma'); S.sP.pared(TX - 8.75, 0.07, -4.2, 90, 1.05); burla(S.sP, u) } },
    { on: 'lengua', luz: 'interior', alcance: 30, cam: { de: [TX + 1.6, 4.6, 4.4], a: [TX + 1.2, 4.6, 3.8], mira: [TX - 6.4, 4.0, -4.4], fov: 54 }, sfx: [{ s: 'nope', t: 0.3, gain: -10 }],
      haz(S, u) { TIENDA(S); pon(S.pepa, TX - 2, -5.4, 25, 'feliz'); S.pepa.pose({ armR: [150 + Math.sin(u * 5) * 12, 30] }); S.sP.pared(TX - 8.75, 0.07, -4.2, 90, 1.05); burla(S.sP, u + 1) } }] },
  { color: NAR, tomas: [   // El perro del alcalde es chiquito y temblón, pero su sombra es un león.
    { luz: 'dia', alcance: 40, cam: { de: [-1.4, 4.2, 9.4], a: [-2.0, 4.0, 8.8], mira: [-8.6, 2.0, 1.6], fov: 50 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { PLAZA(S); pon(S.alcalde, -6.4, -1.6, -40, 'feliz', 0.25); S.alcalde.pose({ armL: [40, 10] }); S.perrito.visible = true; S.perrito.position.set(-8.4 + Math.sin(u * 12) * 0.03, 0.25, 2.6); S.perrito.rotation.y = 0.4 } },
    { on: 'leon', luz: 'dia', alcance: 40, cam: { de: [-2.6, 2.6, 9], a: [-3.2, 2.8, 8.4], mira: [-10.4, 3.2, 2.0], fov: 50 }, sfx: [{ s: 'sorpresa', t: 0.15, gain: -6 }],
      haz(S, u) { PLAZA(S); S.perrito.visible = true; S.perrito.position.set(-8.4 + Math.sin(u * 12) * 0.03, 0.25, 2.6); S.perrito.rotation.y = 0.4; S.leon.visible = true; S.leon.position.set(-10.78, 0.3, 4.0); S.leon.rotation.y = Math.PI / 2; S.leon.scale.setScalar(1.35); S.leon.cola.rotation.z = Math.sin(u * 4) * 0.25; pon(S.alcalde, -6.4, -1.6, -40, 'feliz', 0.25) } }] },
  { color: NAR, tomas: [   // Todos tienen una sombra que los delata. Menos la vecina nueva.
    { luz: 'dia', alcance: 50, cam: { de: [7.6, 4.0, -6.8], a: [7.0, 4.0, -7.2], mira: [-10.8, 4.0, -7.2], fov: 50 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { PLAZA(S); for (let i = 0; i < 3; i++) { anda(S.v[i], -7.0, [-12, -7.6, -3.2][i], 0.5, u, 0, 'normal', i, 0.25); const p = S.v[i].root.position; S.sV[i].pared(-10.78, 0.25, p.z - 0.9, 90, 1.2); [burla, baila, brinca][i](S.sV[i], u + i) } } },
    { on: 'vecina', luz: 'dia', alcance: 50, cam: { de: [1.6, 4.6, 18], a: [1.4, 4.4, 17.2], mira: [0, 3, 9], fov: 46 }, sfx: [{ s: 'silencio_incomodo', t: 0.2, gain: -10 }],
      haz(S, u) { PLAZA(S); anda(S.clara, 0, 6, 0.9, u, 0, 'normal'); llevaParaguas(S, S.clara, u) } }] },
  { color: NAR, tomas: [   // Doña Clara camina siempre con paraguas, hasta de noche.
    { luz: 'noche', alcance: 50, cam: { de: [2.6, 4.0, 22], a: [2.2, 3.8, 21], mira: [0, 3.4, 12], fov: 46 }, sfx: [{ s: 'viento', gain: -16 }],
      haz(S, u) { PLAZA(S); anda(S.clara, -0.6, 10, 0.9, u, 0, 'normal'); llevaParaguas(S, S.clara, u) } }] },
  { color: NAR, tomas: [   // Y en su casa nunca se prende una luz.
    { luz: 'noche', alcance: 50, cam: { de: [HX + 1, 6.4, 34], a: [HX + 0.8, 6.2, 32], mira: [HX, 5.6, 0], fov: 52 }, sfx: [{ s: 'tick', t: 0.6, gain: -12 }],
      haz(S, u) { CASAS(S); S.puerta.rotation.y = 0 } }] },
  { color: NAR, tomas: [   // Los niños decían que era bruja. Yo dije algo peor: que su sombra era un monstruo.
    { luz: 'dia', alcance: 50, cam: { de: [9.6, 6.2, 11], a: [9.2, 6.0, 10.2], mira: [0, 2.6, -1], fov: 50 }, sfx: [{ s: 'risa_eco', t: 0.3, gain: -14 }],
      haz(S, u) { PLAZA(S); for (let i = 0; i < 3; i++) { pon(S.k[i], [4.2, 5.6, 4.8][i], [3, 4, 5.4][i], [-120, -125, -130][i], 'sospecha', 0); S.k[i].pose(i === 1 ? { armR: [90, 10] } : { armL: [20, 10] }) } anda(S.clara, -1.6, -2, 0.8, u, 180, 'triste'); llevaParaguas(S, S.clara, u) } },
    { on: 'peor', luz: 'dia', alcance: 40, cam: { de: [-2.2, 4.6, 5.8], a: [-2.6, 4.6, 5.2], mira: [-8.8, 4.0, -2.6], fov: 52 }, sfx: [{ s: 'riser', t: 0.3, gain: -14 }],
      haz(S, u) { PLAZA(S); const w = Math.sin(u * 5); pon(S.sticky, -8.4, -2.6, 40, 'enojo', 0.25); S.sticky.pose({ armL: [150 + w * 10, 60], armR: [150 - w * 10, 60] }); S.sS.pared(-10.78, 0.25, -3.4, 90, 1); S.sS.pose({ armL: [150 + w * 10, 60], armR: [150 - w * 10, 60] }); todosVen(S, [-5.0, -3.6, -4.4], -5.4, -60, 'miedo') } }] },
  { color: NAR, tomas: [   // Y todo el pueblo me creyó.
    { luz: 'dia', alcance: 40, cam: { de: [0.6, 4.6, 1.8], a: [0.2, 4.6, 1.2], mira: [-4.6, 3.8, -4.6], fov: 48 }, sfx: [{ s: 'silencio_incomodo2', gain: -12 }],
      haz(S, u) { PLAZA(S); todosVen(S, [-5.0, -3.6, -4.4], -5.4, 60, 'sospecha'); S.v.slice(0, 3).forEach((c, i) => cabeza(c, Math.sin(u * 6 + i) * 10, 0)); pon(S.sticky, -8.6, -2.6, 100, 'decidido', 0.25); S.sticky.pose({ armL: [40, 10] }) } }] },
  { color: NAR, tomas: [   // En la feria del domingo, el viento le arrancó el paraguas.
    { luz: 'dia', alcance: 50, cam: { de: [FX + 3.4, 4.6, 16], a: [FX + 3, 4.4, 15], mira: [FX, 3.2, 3], fov: 48 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { FERIA(S); anda(S.clara, FX, -2, 0.9, u, 0, 'normal'); llevaParaguas(S, S.clara, u); for (let i = 0; i < 3; i++) pon(S.v[i], FX + [-4, 4.4, 3][i], [3, 5, -1][i], [60, -90, 200][i], 'feliz') } },
    { on: 'arranco', luz: 'dia', alcance: 50, cam: { de: [FX + 2.6, 4.2, 9.6], a: [FX + 2.4, 4.6, 9.0], mira: [FX, 4, 0.4], miraA: [FX - 2, 8.6, -1], fov: 50 }, sfx: [{ s: 'viento', gain: -2 }, { s: 'whoosh', t: 0.15, gain: -4 }],
      haz(S, u) { FERIA(S); pon(S.clara, FX, 0.2, 0, 'asombro'); const k = suave(u / 0.9); llevaParaguas(S, S.clara, u); S.clara.pose({ armR: [72 + 80 * k, 8], armL: [40 * k, 20] }); S.par.position.x -= k * 3.2; S.par.position.y += k * 6; S.par.rotation.set(k * 1.2, k * 2, k * 1.6) } }] },
  { color: NAR, tomas: [   // Todos voltearon a ver su sombra.
    { luz: 'dia', alcance: 50, cam: { de: [FX - 2.4, 4.4, -2.6], a: [FX - 2.2, 4.4, -3], mira: [FX + 0.6, 3.4, 8], fov: 52 }, sfx: [{ s: 'whoosh', gain: -10 }],
      haz(S, u) { FERIA(S); const k = suave(u / 0.6); for (let i = 0; i < 6; i++) { pon(S.v[i], FX + [-5, -2.4, 0.6, 3.6, 6, -7][i], [8, 9.4, 8.6, 9.6, 7.6, 6.4][i], mez([90, 0, -90, 120, 60, 200][i], [200, 190, 170, 160, 210, 140][i] - 180 + 180, k), k > 0.5 ? 'asombro' : 'feliz') } pon(S.clara, FX, 0.2, 180, 'miedo'); S.clara.pose({ armL: [60, -50], armR: [60, -50] }) } }] },
  { color: NAR, tomas: [   // Era una sombra pequeñita, abrazada a sus rodillas, temblando.
    { luz: 'dia', alcance: 40, cam: { de: [FX + 1.8, 4.4, 9.6], a: [FX + 1.7, 4.2, 9.0], mira: [FX + 1.4, 2.8, -2.4], fov: 48 }, sfx: [{ s: 'latido', gain: -6 }],
      haz(S, u) { FERIA(S); pon(S.clara, FX, 0.2, 0, 'miedo'); S.clara.pose({ armL: [60, -50], armR: [60, -50] }); S.muroF.visible = true; S.sC.pared(FX + 2.4, 0.07, -4.5, 0, 0.94); bolita(S.sC, u) } },
    { on: 'temblando', luz: 'dia', alcance: 40, cam: { de: [FX + 2.8, 2.6, 2.4], a: [FX + 2.8, 2.5, 2.1], mira: [FX + 2.6, 1.6, -4.6], fov: 44 }, sfx: [{ s: 'triste', gain: -12 }],
      haz(S, u) { FERIA(S); pon(S.clara, FX, 0.2, 0, 'llanto'); S.muroF.visible = true; S.sC.pared(FX + 2.4, 0.07, -4.5, 0, 0.94); bolita(S.sC, u + 1) } }] },
  { color: NAR, tomas: [   // Doña Clara no era bruja. Le daba miedo lo que pensaran de ella.
    { luz: 'dia', alcance: 40, cam: { de: [FX + 0.8, 4.8, 6.0], a: [FX + 0.8, 4.8, 5.6], mira: [FX, 4.2, 0.2], fov: 40 }, sfx: [{ s: 'triste', gain: -14 }],
      haz(S, u) { FERIA(S); pon(S.clara, FX, 0.2, 0, 'triste'); S.clara.pose({ armL: [60, -50], armR: [60, -50] }); cabeza(S.clara, 14, 0) } },
    { on: 'miedo', luz: 'dia', alcance: 40, cam: { de: [FX + 0.4, 4.8, 4.4], a: [FX + 0.4, 4.8, 4.2], mira: [FX, 4.6, 0.2], fov: 38 },
      haz(S, u) { FERIA(S); pon(S.clara, FX, 0.2, 0, 'llanto'); S.clara.pose({ armL: [60, -50], armR: [60, -50] }); cabeza(S.clara, 10, 0) } }] },
  { color: NAR, tomas: [   // Pero nadie estaba viendo su sombra. Estaban viendo la mía.
    { luz: 'dia', alcance: 50, cam: { de: [FX - 3, 4.4, -1], a: [FX - 2.8, 4.4, -1.4], mira: [FX + 1, 3.6, 8], fov: 50 },
      haz(S, u) { FERIA(S); for (let i = 0; i < 6; i++) pon(S.v[i], FX + [-5, -2.4, 0.6, 3.6, 6, -7][i], [8, 9.4, 8.6, 9.6, 7.6, 6.4][i], [110, 120, 130, 150, 160, 100][i], 'asombro'); pon(S.clara, FX, 0.2, 0, 'triste') } },
    { on: 'mia', luz: 'dia', alcance: 40, cam: { de: [FX + 6.2, 4.8, 12.4], a: [FX + 6.3, 4.8, 11.8], mira: [FX + 6.6, 4.0, -1.5], fov: 50 }, sfx: [{ s: 'revelacion', gain: -8 }],
      haz(S, u) { FERIA(S); pon(S.sticky, FX + 5.0, 2.6, -20, 'normal'); S.sS.pared(FX + 8.0, 1.0, -3.95, 0, 0.95); senala(S.sS, u, 1) } }] },
  { color: NAR, tomas: [   // Mi sombra la señalaba con el dedo... y se reía de ella.
    { luz: 'dia', alcance: 40, cam: { de: [FX + 6.6, 4.6, 11.6], a: [FX + 6.6, 4.6, 11.0], mira: [FX + 6.6, 4.0, -1.5], fov: 52 }, sfx: [{ s: 'risa_eco', t: 0.9, gain: -6 }],
      haz(S, u) { FERIA(S); pon(S.sticky, FX + 5.0, 2.6, -20, 'terror'); S.sticky.pose({ armL: [40, 30], armR: [40, 30] }); S.sS.pared(FX + 8.0, 1.0, -3.95, 0, 0.95); if (u < 1.1) senala(S.sS, u, 1); else rie(S.sS, u) } }] },
  { color: NAR, tomas: [   // Era lo que yo pensaba de verdad. Y no me había dado cuenta.
    { luz: 'dia', alcance: 40, cam: { de: [FX + 7.6, 4.6, 8.6], a: [FX + 7.5, 4.6, 8.2], mira: [FX + 6.2, 4.0, 0], fov: 46 }, sfx: [{ s: 'latido', gain: -10 }],
      haz(S, u) { FERIA(S); pon(S.sticky, FX + 5.0, 2.6, -20, 'triste'); S.sticky.pose({ armL: [70, -20], armR: [70, -20] }); cabeza(S.sticky, 22, 0); S.sS.pared(FX + 8.0, 1.0, -3.95, 0, 0.95); rie(S.sS, u) } },
    { on: 'cuenta', luz: 'dia', alcance: 40, cam: { de: [FX + 4.0, 4.9, 7.2], a: [FX + 4.05, 4.9, 7.0], mira: [FX + 5.0, 4.6, 2.6], fov: 38 },
      haz(S, u) { FERIA(S); pon(S.sticky, FX + 5.0, 2.6, -20, 'llanto'); cabeza(S.sticky, 10, 0) } }] },
  { color: NAR, tomas: [   // Esa noche toqué su puerta, con su paraguas en la mano.
    { luz: 'noche', alcance: 40, cam: { de: [HX - 6.6, 5.0, 8.4], a: [HX - 6.2, 5.0, 8.0], mira: [HX + 0.4, 3.6, 1.0], fov: 46 }, sfx: [{ s: 'golpe', t: 0.55, gain: -4 }, { s: 'golpe', t: 0.95, gain: -4 }],
      haz(S, u) { CASAS(S); S.puerta.rotation.y = 0; pon(S.sticky, HX + 1.5, 1.2, -95, 'triste'); S.sticky.pose({ armL: [100 + Math.max(0, Math.sin(u * 12)) * 15, -10] }); S.par.visible = true; S.par.position.set(HX + 2.8, 0.4, 2.4); S.par.rotation.set(0, 0, 0.2); S.par.scale.set(0.18, 0.8, 0.18) } }] },
  { color: NAR, tomas: [   // Le pedí perdón.
    { luz: 'noche', alcance: 40, cam: { de: [HX - 6.2, 5.0, 8.0], a: [HX - 5.9, 5.0, 7.7], mira: [HX + 0.4, 3.8, 1.0], fov: 46 }, sfx: [{ s: 'puerta', gain: -8 }],
      haz(S, u) { CASAS(S); S.puerta.rotation.y = 1.6; S.luzPuerta.visible = true; pon(S.sticky, HX + 1.6, 1.3, -95, 'triste'); S.sticky.pose({ torso: [22, 0, 0], armR: [70, 0] }); pon(S.clara, HX - 0.2, 0.4, 0, 'asombro'); S.par.visible = true; S.par.position.set(HX + 0.6, 1.9, 1.5); S.par.rotation.set(1.4, 0, 0); S.par.scale.set(0.18, 0.8, 0.18); S.frente = [HX, 5, 4, 1.4, '#ffd8a8'] } }] },
  { color: NAR, tomas: [   // Ella sonrió... y su sombra, por primera vez, se puso de pie.
    { luz: 'noche', alcance: 40, cam: { de: [HX - 2.8, 4.8, 6.6], a: [HX - 2.7, 4.8, 6.3], mira: [HX + 0.4, 4.2, 0.8], fov: 44 }, sfx: [{ s: 'angel', t: 0.4, gain: -14 }],
      haz(S, u) { CASAS(S); S.puerta.rotation.y = 1.6; S.luzPuerta.visible = true; pon(S.clara, HX - 0.2, 0.4, 20, 'feliz'); S.clara.pose({ armL: [40, 10] }); pon(S.sticky, HX + 1.7, 1.6, -110, 'calma'); S.frente = [HX, 5, 4, 1.4, '#ffd8a8'] } },
    { on: 'pie', luz: 'noche', alcance: 40, cam: { de: [HX + 0.4, 4.0, 11], a: [HX + 0.2, 4.0, 10.4], mira: [HX - 2.4, 3.0, 0.4], fov: 52 }, sfx: [{ s: 'ding', t: 0.6, gain: -10 }],
      haz(S, u) { CASAS(S); S.puerta.rotation.y = 1.6; S.luzPuerta.visible = true; pon(S.clara, HX - 0.2, 0.4, 20, 'feliz'); pon(S.sticky, HX + 1.7, 1.6, -110, 'calma'); S.sC.pared(HX - 3.6, 0.07, 0.24, 0, 1); bolita(S.sC, u, suave((u - 0.2) / 1.0)); S.frente = [HX, 5, 4, 1.4, '#ffd8a8'] } }] },
  { color: NAR, tomas: [   // Ahora camina sin paraguas, y su sombra le da de comer a las palomas.
    { luz: 'dia', alcance: 50, cam: { de: [2.4, 4.2, 16], a: [2.2, 4.2, 15], mira: [0, 3, 6], fov: 46 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { PLAZA(S); anda(S.clara, 0, 2, 1.0, u, 0, 'feliz'); const p = S.clara.root.position; S.sC.piso(p.x, p.z, 0, 1.25) ; S.sC.pose({ armL: [0, 5], armR: [0, 5] }); S.sC.c.walk(u * 1.75, 26) } },
    { on: 'palomas', luz: 'dia', alcance: 40, cam: { de: [2.6, 11, 9.6], a: [2.6, 10.6, 9.2], mira: [0, 0.4, 0.6], fov: 46 }, sfx: [{ s: 'pop', t: 0.3, gain: -10 }],
      haz(S, u) { PLAZA(S); pon(S.clara, 0, 3.4, 0, 'feliz'); S.sC.piso(0, 3.4, 0, 1.3); const w = Math.sin(u * 7); S.sC.pose({ armR: [0, 40 + w * 30], armL: [0, 10] }); S.palomas.forEach((pl, i) => { pl.visible = true; pl.position.set([-1.6, 1.4, 0.2, -0.8, 1.8][i], 0.25 * 0, [-1.2, -0.6, -2.6, -3.4, -2.8][i]); pl.rotation.y = [0.4, -0.6, 3.0, 0.2, -2.4][i]; pl.pica(Math.max(0, Math.sin(u * 6 + i * 1.7))) }); S.migas.visible = true } }] },
  { color: NAR, tomas: [   // Desde ese día, antes de pensar algo de alguien, miro mi sombra.
    { luz: 'dia', alcance: 40, cam: { de: [-4.6, 5.2, -14.4], a: [-4.8, 5.1, -14.8], mira: [-9.4, 3.4, -22], fov: 48 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { PLAZA(S); const k = suave(u / 1.5), z = -26 + 4.2 * k; if (k < 1) anda(S.sticky, -8.4, -26, 2.8, Math.min(u, 1.5), 0, 'calma', 0, 0.25); pon(S.sticky, -8.4, z, mez(0, -60, suave((u - 1.6) / 0.6)), 'calma', 0.25); if (k < 1) S.sticky.walk(u * 4.9, 26); cabeza(S.sticky, 14 * suave((u - 1.7) / 0.5), -30 * suave((u - 1.7) / 0.5)); S.sS.pared(-10.78, 0.25, z, 90, 1); if (k < 1) S.sS.c.walk(u * 4.9, 26) } }] },
  { color: NAR, tomas: [   // Hoy me guiñó un ojo.   (corte seco)
    { luz: 'dia', alcance: 40, cam: { de: [-6.2, 5.2, -16.8], a: [-6.4, 5.2, -17.0], mira: [-10.7, 4.8, -20.6], fov: 36 }, sfx: [{ s: 'ding', t: 0.55, gain: -6 }],
      haz(S, u) { PLAZA(S); pon(S.sticky, -8.4, -21.8, -60, 'asombro', 0.25); cabeza(S.sticky, 10, -20); S.sS.pared(-10.78, 0.25, -20.2, 90, 1); S.sS.ojos(true); S.sS.pose({ armR: [0, 60 + Math.sin(u * 4) * 8] }); S.sS.guino(suave((u - 0.45) / 0.15) * (1 - suave((u - 0.95) / 0.2))) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), E: escuela(), Q: cuarto({ pared: '#e8dcc0' }), Q2: cuarto({ pared: '#e6d2a8' }) }
    S.E.root.position.set(EX, 0, 0); S.Q.root.position.set(QX, 0, 0); S.Q2.root.position.set(TX, 0, 0)
    // salón: pizarrón y pupitres
    S.salon = new T.Group(); const pz = pizarron(7, 3.6); pz.position.set(QX - 3, 7.2, -7.42); S.salon.add(pz)
    for (const [x, z] of [[-4, 1.4], [1.6, 1.6]]) { caja(S.salon, 2.2, 0.2, 1.4, M('#c8a070', { tex: 'wood' }), QX + x, 2.6, z - 1.3); caja(S.salon, 0.2, 2.6, 0.2, M('#555'), QX + x, 0, z - 1.3); caja(S.salon, 1.4, 0.2, 1.4, M('#9a6a3e', { tex: 'wood' }), QX + x, 1.5, z); caja(S.salon, 0.15, 1.5, 0.15, M('#555'), QX + x, 0, z) }
    S.pasto = new T.Group(); caja(S.pasto, 160, 0.13, 160, M('#78b060', { tex: 'grass', rug: 1 }), EX, -0.06, 0, 20)
    S.most = mostrador(); S.most.position.set(TX - 1, 0, -3.4)
    // plaza: pared blanca larga junto a la banqueta izquierda (aquí caen la sombra del perro y la de Sticky)
    S.muro = new T.Group(); const mu = muro(44, 8, '#f2ead8'); mu.rotation.y = Math.PI / 2; mu.position.set(-11, 0.25, -12); S.muro.add(mu); const fu = fuente(); fu.root.position.set(0, 0, -40); S.muro.add(fu.root)
    // feria
    S.feria = new T.Group(); caja(S.feria, 120, 0.13, 120, M('#b8b0a4', { tex: 'cobble', rug: 0.9 }), FX, -0.06, 0, 12)
    for (const [x, z, c] of [[-7, -2, '#d8322c'], [7, -2, '#2a7af2'], [-7, 14, '#58b45a'], [7, 14, '#f08a2a'], [0, -10, '#9a5ad8']]) { const p = puesto(c); p.position.set(FX + x, 0, z); if (z > 10) p.rotation.y = Math.PI; S.feria.add(p) }
    for (const z of [2, 9]) { const b = banderines(18, 7.6); b.position.set(FX, 0, z); S.feria.add(b) }
    // casas de noche: la de en medio es la de Doña Clara (ventanas apagadas)
    S.casas = new T.Group(); caja(S.casas, 80, 0.13, 40, M('#8a8478', { tex: 'cobble', rug: 0.9 }), HX, -0.06, 10, 12)
    const VL = M('#ffd98a', { luz: '#ffb84a', k: 1.4 }), VO = M('#1a1c24', { rug: 0.3 })
    for (const [x, col, luz] of [[-11, '#c98a6a', 1], [0, '#7a8aa8', 0], [11, '#b8a070', 1]]) { const m = muro(10.6, 10, col, 'brick'); m.position.set(HX + x, 0, 0); S.casas.add(m); caja(S.casas, 11, 0.6, 1, M('#5a4a3a'), HX + x, 10, 0); for (const wx of [-3, 3]) for (const wy of [6.2]) { caja(S.casas, 2.2, 2.4, 0.3, M('#f2ede2'), HX + x + wx, wy - 0.2, 0.1); caja(S.casas, 1.8, 2.0, 0.3, luz ? VL : VO, HX + x + wx, wy, 0.2) } if (luz) caja(S.casas, 2.2, 4.2, 0.3, M('#5a3a2a', { tex: 'wood' }), HX + x, 0, 0.1) }
    S.puerta = new T.Group(); S.puerta.position.set(HX - 1.1, 0, 0.25); caja(S.puerta, 2.2, 4.2, 0.2, M('#4a3a5a', { tex: 'wood' }), 1.1, 0, 0); S.casas.add(S.puerta)
    S.luzPuerta = new T.Mesh(new T.PlaneGeometry(2.2, 4.2), new T.MeshBasicMaterial({ color: '#ffc878' })); S.luzPuerta.position.set(HX, 2.1, 0.08); S.casas.add(S.luzPuerta)
    // reparto (las opciones se guardan para hacer sus sombras iguales)
    const wear = [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    const O = {
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear },
      ramiro: { name: 'ramiro', skin: '#d8a878', skinKeep: true, hair: { style: 'slick', color: '#8a8a92' }, top: { kind: 'suit', color: '#6a4a32', tie: '#a83a2a' }, pants: { kind: 'plain', color: '#3a2a20' }, wear: [['nerd', '#3a2418']] },
      tono: { name: 'tono', skin: '#e8b888', skinKeep: true, scale: 0.92, hair: { style: 'spiky', color: '#a83a1a' }, top: { kind: 'tee', color: '#c4262c' }, pants: { kind: 'jeans', color: '#2e3a52' } },
      pepa: { name: 'pepa', skin: '#f0c8a8', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#3a2418' }, top: { kind: 'sweater', color: '#e8a0b0' }, pants: { kind: 'skirt', color: '#6a3a5a', shoes: '#3a2a20' } },
      alcalde: { name: 'alcalde', skin: '#c98d62', skinKeep: true, hair: { style: 'swept', color: '#e4e4ea' }, top: { kind: 'suit', color: '#1f3a5a', tie: '#d8b04a' }, pants: { kind: 'plain', color: '#16202e' } },
      clara: { name: 'clara', skin: '#e8c4a0', skinKeep: true, body: 'girl', scale: 0.94, hair: { style: 'bun', color: '#9a9aa4' }, top: { kind: 'sweater', color: '#5a4a7a' }, pants: { kind: 'skirt', color: '#2e2a3e', shoes: '#4a3a2a' } },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    S.sticky.root.traverse((o) => o.isMesh && (o.castShadow = false))
    const libres = Array.from({ length: 200 }, (_, i) => i + 2000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 6).map((q) => someone(q)); S.k = libres.slice(6, 9).map((q) => { const c = someone(q); c.root.scale.setScalar(0.78); return c })
    S.todos = [S.sticky, S.ramiro, S.tono, S.pepa, S.alcalde, S.clara, ...S.v, ...S.k]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    // sombras
    S.sS = sombra(O.sticky, { ojos: true }); S.sR = sombra(O.ramiro); S.sT = sombra(O.tono); S.sP = sombra(O.pepa); S.sC = sombra(O.clara); S.sV = S.v.slice(0, 3).map((c) => sombra(c.look))
    S.sombras = [S.sS, S.sR, S.sT, S.sP, S.sC, ...S.sV]
    S.oso = osito(); S.leon = leon(); S.par = paraguas('#c4262c'); S.perrito = perro(0.55, '#e8d8b8')
    S.palomas = [0, 1, 2, 3, 4].map(() => paloma()); S.migas = new T.Group(); for (let i = 0; i < 14; i++) caja(S.migas, 0.12, 0.06, 0.12, M('#e8c890'), Math.sin(i * 2.3) * 1.8, 0.07, -1.6 + Math.cos(i * 1.7) * 1.4)
    S.muroF = muro(9, 7, '#efe2c8'); S.muroF.position.set(FX + 1.5, 0, -4.6)
    S.cosas = [S.muroF, S.C.root, S.E.root, S.Q.root, S.Q2.root, S.salon, S.pasto, S.most, S.muro, S.feria, S.casas, S.luzPuerta, ...S.sombras.map((s) => s.root), S.oso, S.leon, S.par, S.perrito, ...S.palomas, S.migas]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    for (const s of S.sombras) deFrente(s)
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
      for (const [t, y, col] of [['TU SOMBRA', -W * 0.07, '#ffffff'], ['TE DELATA', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
