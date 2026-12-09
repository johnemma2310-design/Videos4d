// Capítulo 14: SI TIRAS LAS LUCES DE NAVIDAD, VUELVEN POR TI!!! (motor de cine, ver cine/nucleo.js)
// Reglas del CEO: gancho en el segundo 0 (SFX seco, cámara en movimiento, 4 palabras grandes) y corte seco al final.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja, azar } from '../cine/nucleo.js'
import { enredo, arbolE, foquitos, guirnalda, rollo, monton, amarre, lazo, cable } from '../cine/enredo.js'
import { calle, casa, farol, arbol } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { bote, luna } from '../cine/comida.js'
import { nieve } from '../cine/utileria.js'
import { rotulo } from '../cine/nombres.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', RE = '#ffb84a', LU = '#ff9ad5', EN = '#ff4a3a'
const BX = -150, DX = -150, DZ = 110, FX = 150, CH = 300, LX = 360, AZ = -100   // barrio de Lupita, basurero, ferretería, sala de Chela, cuarto de Lupita, árbol de la plaza
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.25 + 0.55 * Math.abs(Math.sin((env.raw - w.start) * 7)) : 0.05 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true; o.rotation.set(0, 0, 0) }
const suelta = (S, o) => { if (o.parent !== S.scene) S.scene.add(o); o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const E = (S, o) => S.E.pon({ t: S.t, ...o })
const noche = { luz: 'noche', alcance: 90 }, oscuro = { luz: 'oscuro', alcance: 90 }
// El Enredo caminando de techo en techo por la calle (los pies en las cumbreras de las casas de x = ±25)
function techos(S, uu) {
  const a = cl(uu / 1.3), b = cl((uu - 1.3) / 1.3), zL = mez(-44, -27, suave(a)), zR = mez(-27, -10, suave(b))
  const pies = [[-25, 20.3 + Math.sin(Math.PI * a) * 5, zL], [25, 20.3 + Math.sin(Math.PI * b) * 5, zR]]
  E(S, { pos: [0, 0, (zL + zR) / 2 - 3], pies, paso: uu * 2.4, ojos: 1 }); return zR
}
// casas del barrio: [x, z, giro, se amarra, quién vive]
const CASAS = [[-54, -10, 0, 0], [-36, -10, 0, 1], [-18, -10, 0, 1, 'amparo'], [0, -10, 0, 1, 'lupita'], [18, -10, 0, 1, 'perez'], [36, -10, 0, 0], [54, -10, 0, 1],
  [-45, 32, 180, 0], [-27, 32, 180, 0], [-9, 32, 180, 0], [9, 32, 180, 0], [27, 32, 180, 0], [45, 32, 180, 0]]

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si tiras las luces de Navidad... vuelven por ti.
    { ...noche, cam: { de: [0, 7, 62], a: [0, 4.5, 30], mira: [0, 8, -10], fov: 50, lineal: 1 }, sfx: [{ s: 'corte_seco', t: 0, gain: 0 }, { s: 'whoosh_drive', t: 0.05, gain: -6 }, { s: 'campana', t: 0.3, gain: -14 }],
      haz(S, u) { S.luna.visible = true } },
    { on: 'vuelven', ...noche, alcance: 120, cam: { de: [-4, 3, 12], a: [-3.4, 3.4, 9], mira: [34, 40, -40], fov: 56 }, sfx: [{ s: 'boom_grave', t: 0.1, gain: -2 }, { s: 'riser', gain: -12 }],
      haz(S, u) { const k = suave(u / 1.2); S.luna.visible = true; E(S, { pos: [56, mez(-38, 0, k), -40], giro: -50, agacha: 10, ojos: k, luz: 0.3 + 0.7 * k }) } }] },
  { color: NAR, tomas: [   // Todas. Las fundidas, las enredadas, las que ya no quieres.
    { ...noche, alcance: 30, cam: { de: [7.6, 4.4, 26], a: [8, 4, 24.6], mira: [9.6, 2.4, 20], fov: 40 }, sfx: { s: 'viento', gain: -10 },
      haz(S, u) { S.boteC.visible = true; S.rB.visible = true; suelta(S, S.rB); S.rB.position.set(9.6, 3.0, 20); S.rB.k = 0.7 } },
    { on: 'enredadas', ...noche, alcance: 30, cam: { de: [9.4, 4.1, 23.2], a: [9.5, 3.9, 22.8], mira: [9.6, 2.9, 20], fov: 36 },
      haz(S, u) { S.boteC.visible = true; S.rB.visible = true; suelta(S, S.rB); S.rB.position.set(9.6, 3.0, 20); S.rB.rotation.y = u * 0.4; S.rB.k = 0.4 + 0.6 * Math.abs(Math.sin(u * 7)) } },
    { on: 'ya', ...noche, alcance: 30, cam: { de: [11.6, 4.8, 28.5], a: [11.4, 4.8, 27.8], mira: [8.4, 3, 20], fov: 46 }, sfx: { s: 'golpe', t: 0.55, gain: -10 },
      haz(S, u) { S.boteC.visible = true; pon(S.v[0], 7.2, 20, 90, 'sospecha', 0.25); const k = cl(u / 0.55); S.v[0].pose({ armR: [60 + 70 * k, 0] }); suelta(S, S.rT); S.rT.position.set(mez(7.8, 9.6, k), 3.4 + 1.2 * Math.sin(k * Math.PI) - k * 0.6, 20); S.rT.rotation.z = k * 3; S.rT.k = 0.5 } }] },
  { color: NAR, tomas: [   // Se juntan en el basurero... y forman a El Enredo.
    { ...noche, alcance: 50, cam: { de: [DX + 15, 5, DZ + 22], a: [DX + 13, 5, DZ + 19], mira: [DX, 1.5, DZ], fov: 46 }, sfx: { s: 'papel', gain: -8 },
      haz(S, u) { S.reptan.forEach((r, i) => { r.visible = true; const d = 21 - (u + 0.4) * 5.5; r.position.set(DX + Math.cos(r.a) * d, 0.1, DZ + Math.sin(r.a) * d); r.children[0].rotation.x = Math.sin(u * 9 + i) * 0.15 }); S.pila.luce(S.t, 0.6, 0.4) } },
    { on: 'forman', ...noche, alcance: 120, cam: { de: [DX + 7, 3, DZ + 27], a: [DX + 6, 4, DZ + 25], mira: [DX, 38, DZ - 20], fov: 60 }, sfx: [{ s: 'boom_grave', gain: -2 }, { s: 'revelacion', t: 0.4, gain: -10 }],
      haz(S, u) { const k = suave(u / 1.1); S.pila.luce(S.t, 1, 1); E(S, { pos: [DX, mez(-52, 0, k), DZ - 22], ojos: k, luz: 0.4 + 0.6 * k, abre: 0.9 }) } }] },
  { color: NAR, tomas: [   // Es más alto que la torre del reloj. Hecho de miles de cables. Y cada foquito es un ojo.
    { ...noche, alcance: 140, cam: { de: [-4, 3, 14], a: [-3, 5, 6], mira: [12, 38, -132], fov: 50 }, sfx: { s: 'boom_grave', t: 0.3, gain: -6 },
      haz(S, u) { S.luna.visible = true; E(S, { pos: [31, 0, -136], giro: -12, ojos: 1, paso: null }) } },
    { on: 'hecho', ...noche, cam: { de: [9, 43, -34], a: [7, 45, -36], mira: [0, 46, -60], fov: 44 }, sfx: { s: 'glitch', gain: -14 },
      haz(S, u) { E(S, { pos: [0, 0, -60], ojos: 1 }) } },
    { on: 'cada', ...noche, cam: { de: [3, 50, -44], a: [2.6, 50.2, -45], mira: [0, 50, -60], fov: 30 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { E(S, { pos: [0, 0, -60], ojos: 1 }) } }] },
  { color: NAR, tomas: [   // Camina de techo en techo, y donde pisa, se va la luz.
    { ...noche, alcance: 120, cam: { de: [-5, 3, 34], a: [-4.5, 3.4, 30], mira: [0, 30, -26], fov: 62 }, sfx: [{ s: 'boom_grave', t: 0.2, gain: -6 }, { s: 'boom_grave', t: 1.4, gain: -6 }],
      haz(S, u) { techos(S, u * 1.2) } },
    { on: 'donde', ...noche, alcance: 80, cam: { de: [11, 15, 6], a: [11.4, 14.6, 4], mira: [25, 19, -10], fov: 46 }, sfx: [{ s: 'boom_grave', t: 0.95, gain: -3 }, { s: 'clic', t: 1.0, gain: -4 }],
      haz(S, u) { const z = techos(S, 1.6 + u); if (u > 1.0) { S.tirasVivo = (i, o) => (o < -2 ? -1 : 1); S.vent = 0.25; S.casaK = 0 } } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie tira nada. Las luces se heredan, como los anillos.
    { luz: 'tarde', alcance: 40, cam: { de: [5.4, 4.6, 12], a: [5.8, 4.6, 13], mira: [9.6, 3, 22], fov: 46 }, sfx: { s: 'nope', t: 1.0, gain: -12 },
      haz(S, u) { S.boteC.visible = true; const k = cl(u / 0.9); if (k < 1) anda(S.v[1], 9.8, 26, 4.6, u, 180, 'normal'); else pon(S.v[1], 9.8, 21.9, 180, 'normal', 0.25); S.v[1].pose({ armR: [50, 0], head: [0, k >= 1 ? 30 * Math.sin(u * 9) : 0, 0] }); lleva(S.v[1], 'R', S.rB, -1.6, 0.5); S.rB.k = 1 } },
    { on: 'heredan', luz: 'interior', alcance: 30, cam: { de: [CH + 1.2, 5, 11.5], a: [CH + 1.1, 5, 10.8], mira: [CH + 0.9, 3.6, 1], fov: 42 }, sfx: { s: 'ting', t: 0.4, gain: -10 },
      haz(S, u) { S.tiraCH.visible = true; pon(S.v[2], CH - 0.6, 1, 70, 'feliz'); S.v[2].pose({ armL: [70, 0], armR: [70, 0] }); lleva(S.v[2], 'R', S.joya, -1.7, 0.9); S.joya.tapa(suave(u / 0.4)); pon(S.v[3], CH + 2.4, 1.4, -70, u < 0.4 ? 'asombro' : 'feliz'); S.v[3].pose({ armL: [40, 20], armR: [40, -20] }); S.frente = [CH + 2, 7, 8, 9] } }] },
  { color: NAR, tomas: [   // La abuela Chela tiene unas de mil novecientos cincuenta... y cada foquito tiene nombre.
    { luz: 'interior', alcance: 30, cam: { de: [CH + 3.4, 5.6, 9], a: [CH + 2.8, 5.5, 8], mira: [CH - 2, 5, -5], fov: 44 },
      haz(S, u) { S.tiraCH.visible = true; S.caja50.visible = true; pon(S.abu, CH - 3.4, -5.0, 20, 'feliz'); S.abu.pose({ armR: [150 + 10 * Math.sin(u * 2), 30], armL: [60, 10], head: [-6, -20, 0] }); S.frente = [CH, 7, 6, 10] } },
    { on: 'cada', luz: 'interior', alcance: 30, cam: { de: [CH - 3.4, 6.4, 0.4], a: [CH - 3.6, 6.4, 0], mira: [CH - 4, 6.4, -7.3], fov: 40 }, sfx: { s: 'pop', t: 0.4, gain: -12 },
      haz(S, u) { S.tiraCH.visible = true; S.frente = [CH - 3, 7, -3, 8] } }] },
  { color: NAR, tomas: [   // Hasta los fundidos tienen su cajita.
    { luz: 'interior', alcance: 30, cam: { de: [CH + 5.3, 5.3, 1.6], a: [CH + 5.25, 5.1, 1.2], mira: [CH + 5, 3.1, -2], fov: 38 }, sfx: { s: 'awww', t: 0.3, gain: -14 },
      haz(S, u) { S.tiraCH.visible = true; S.cajita.visible = true; S.frente = [CH + 5, 7, 2, 8] } }] },
  { color: NAR, tomas: [   // Pero Don Remigio, el de la ferretería, vende luces nuevas cada año.
    { luz: 'dia', alcance: 50, cam: { de: [FX + 7, 6, 24], a: [FX + 5, 6.5, 20], mira: [FX, 6, -4], fov: 50 }, sfx: { s: 'campana', t: 0.3, gain: -12 },
      haz(S, u) { S.ferre.visible = true; pon(S.rem, FX + 2, -2.4, 10, 'feliz', 0.9); S.rem.pose({ armL: [60, 40], armR: [60, -40] }) } },
    { on: 'vende', luz: 'dia', alcance: 30, cam: { de: [FX + 3.6, 4.8, 6.2], a: [FX + 3.5, 4.8, 5.4], mira: [FX + 2, 4.4, -2.4], fov: 40 }, sfx: { s: 'ting', t: 0.2, gain: -12 },
      haz(S, u) { S.ferre.visible = true; pon(S.rem, FX + 2, -2.4, 10, 'feliz', 0.9); S.rem.pose({ armL: [110, 10], armR: [110, -10] }); lleva(S.rem, 'R', S.cajaN, -1.8, 0.7) } }] },
  { color: RE, tomas: [   // ¡Llévese las nuevas! ¡Las viejas, a la basura!
    { luz: 'dia', alcance: 30, cam: { de: [FX + 2.8, 4.8, 5], a: [FX + 2.7, 4.8, 4.4], mira: [FX + 2, 4.5, -2.4], fov: 38 },
      haz(S, u, p, env) { S.ferre.visible = true; pon(S.rem, FX + 2, -2.4, 10, 'feliz', 0.9); dice(S.rem, 'feliz', env); S.rem.pose({ armL: [110, 10], armR: [110 + 15 * Math.sin(u * 6), -10] }); lleva(S.rem, 'R', S.cajaN, -1.8, 0.7) } },
    { on: 'viejas', luz: 'dia', alcance: 30, cam: { de: [FX + 4.6, 4.6, 8.4], a: [FX + 4.4, 4.6, 7.8], mira: [FX + 4, 3, -1], fov: 46 }, sfx: { s: 'golpe', t: 0.6, gain: -10 },
      haz(S, u, p, env) { S.ferre.visible = true; pon(S.rem, FX + 2, -2.4, 40, 'feliz', 0.9); dice(S.rem, 'feliz', env); S.rem.pose({ armR: [80, -80], head: [0, 30, 0] }) } }] },
  { color: NAR, tomas: [   // Y mi amiga Lupita le hizo caso. Tiró las de su abuela.
    { luz: 'dia', alcance: 30, cam: { de: [FX + 2.2, 3.6, 8.4], a: [FX + 2.1, 3.6, 7.6], mira: [FX + 1.4, 2.8, 0.6], fov: 42 },
      haz(S, u) { S.ferre.visible = true; pon(S.lupita, FX + 1.6, 1.4, 10, 'feliz'); S.lupita.pose({ armL: [70, 0], armR: [70, 0] }); lleva(S.lupita, 'R', S.cajaN, -1.4, 0.6); pon(S.rem, FX + 2, -2.4, 40, 'feliz', 0.9) } },
    { on: 'tiro', ...noche, alcance: 30, cam: { de: [BX + 10, 4.4, 13], a: [BX + 9.6, 4.4, 12.2], mira: [BX + 4.6, 2.2, 3], fov: 44 }, sfx: { s: 'golpe', t: 0.75, gain: -8 },
      haz(S, u) { S.boteL.visible = true; S.boteL.tapa(suave(u / 0.3)); pon(S.lupita, BX + 2.6, 3, 90, 'decidido', 0.25); const k = cl((u - 0.3) / 0.45); S.lupita.pose({ armR: [70 + 60 * k, 0] }); if (k < 1) { lleva(S.lupita, 'R', S.rA, -1.4, 0.5); S.rA.k = 0.9 } else { suelta(S, S.rA); S.rA.position.set(BX + 4.6, 2.7, 3); S.rA.k = 0.9 } } }] },
  { color: NAR, tomas: [   // Esa noche, todas las luces del pueblo parpadearon al mismo tiempo.
    { ...noche, alcance: 120, cam: { de: [0, 28, 76], a: [0, 32, 66], mira: [0, 6, -20], fov: 50 }, sfx: { s: 'glitch', t: 0.9, gain: -8 },
      haz(S, u) { S.luna.visible = true; const f = u > 0.8 ? (Math.sin(u * 22) > 0 ? 1 : 0.1) : 1; S.tirasK = f; S.vent = f; S.casaK = f } },
    { on: 'mismo', ...noche, alcance: 70, cam: { de: [BX + 3, 5, 22], a: [BX + 2.6, 5.4, 20], mira: [BX, 9, -10], fov: 50 }, sfx: { s: 'glitch', gain: -10 },
      haz(S, u) { const f = Math.sin(u * 22) > 0 ? 1 : 0.1; S.vent = f; S.casaK = f } }] },
  { color: NAR, tomas: [   // Y se fue la luz.
    { luz: (u) => (u < 0.35 ? 'noche' : 'oscuro'), alcance: 90, cam: { de: [0, 5, 32], a: [0, 5.2, 30], mira: [0, 8, -10], fov: 50 }, sfx: [{ s: 'clic', t: 0.32, gain: -2 }, { s: 'boom_grave', t: 0.36, gain: -10 }],
      haz(S, u) { if (u >= 0.35) { S.tirasK = 0; S.casaK = 0 } } }] },
  { color: NAR, tomas: [   // Entre los techos se prendieron cientos de foquitos. Mirando.
    { ...oscuro, alcance: 120, cam: { de: [-6, 3, 14], a: [-5.4, 3.3, 11], mira: [26, 27, -15], fov: 56 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'latido', t: 1.4, gain: -6 }],
      haz(S, u) { S.tirasK = 0; S.casaK = 0; E(S, { pos: [57, 0, -18], giro: -63, agacha: 22, ojos: 0, luz: suave(u / 1.6) }) } },
    { on: 'mirando', ...oscuro, alcance: 80, cam: { de: [15, 23, -3], a: [15.6, 23.3, -4], mira: [40, 31, -16], fov: 40 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { S.tirasK = 0; S.casaK = 0; E(S, { pos: [57, 0, -18], giro: -63, agacha: 22, ojos: 0, luz: 1 }) } }] },
  { color: NAR, tomas: [   // Unos cables bajaron por la casa de Lupita... y la amarraron entera, como un regalo.
    { ...noche, alcance: 80, cam: { de: [BX + 13, 4, 23], a: [BX + 11, 4.6, 20], mira: [BX, 13, -10], fov: 56 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'viento', gain: -10 }],
      haz(S, u) { S.amar = { 3: suave(u / 2.2) }; S.casaK = 0.2; E(S, { pos: [BX, 0, -46], agacha: 20, ojos: 0.5, luz: 0.6, manoI: [BX - 5, 26, -14], manoD: [BX + 5, 26, -14], abre: 0.7 }) } },
    { on: 'amarraron', ...noche, alcance: 80, cam: { de: [BX - 14, 8, 25], a: [BX - 12, 9, 22], mira: [BX, 11, -10], fov: 52 }, sfx: [{ s: 'pop', t: 0.5, gain: -6 }, { s: 'boom_grave', t: 0.9, gain: -8 }],
      haz(S, u) { S.amar = { 3: mez(0.88, 1, cl(u / 0.6)) }; S.casaK = 0.2; E(S, { pos: [BX, 0, -46 - u * 8], agacha: mez(20, 0, cl(u / 1.5)), ojos: 0.5, luz: 0.6 }) } }] },
  { color: LU, tomas: [   // ¡No puedo abrir la puerta!
    { luz: 'interior', alcance: 30, cam: { de: [LX + 4.2, 4.6, 7.2], a: [LX + 4.4, 4.6, 6.8], mira: [LX + 8, 3.4, 0.8], fov: 46 }, sfx: [{ s: 'golpe', t: 0.15, gain: -8 }, { s: 'golpe', t: 0.65, gain: -8 }],
      haz(S, u, p, env) { S.HL.puerta(Math.abs(Math.sin(u * 12)) * 0.03); pon(S.lupita, LX + 7.2, 1.8, 40, 'grito'); dice(S.lupita, 'grito', env); S.lupita.pose({ armL: [80, 0], armR: [80 + 10 * Math.sin(u * 12), 0], torso: [0, 0, -6 * Math.sin(u * 12)] }); S.frente = [LX + 4, 6, 6, 9] } }] },
  { color: NAR, tomas: [   // Esa semana amarró cuatro casas más. Y todos juraban que no habían tirado nada.
    { luz: 'dia', alcance: 90, cam: { de: [BX - 44, 18, 34], a: [BX + 30, 18, 34], mira: [BX - 34, 6, -10], miraA: [BX + 40, 6, -10], fov: 50, lineal: 1 }, sfx: { s: 'viento', gain: -8 },
      haz(S, u) { S.casaK = 0.3 } },
    { on: 'todos', luz: 'dia', alcance: 40, cam: { de: [BX + 0.5, 4.6, 22], a: [BX + 0.4, 4.6, 21], mira: [BX, 4, 9], fov: 44 }, sfx: { s: 'confundido_reverb', t: 0.3, gain: -12 },
      haz(S, u) { [[S.papa, -3.4], [S.amparo, 0], [S.v[4], 3.4]].forEach(([c, dx], i) => { pon(c, BX + dx, 9, -dx * 6, 'enojo', 0.25); const w = Math.sin(u * 10 + i); c.pose({ armL: [100, 40 + 30 * w], armR: [100, -40 - 30 * w], head: [0, 20 * Math.sin(u * 8 + i), 0] }) }) } }] },
  { color: NAR, tomas: [   // Así que hice lo prohibido.
    { ...noche, alcance: 40, cam: { de: [0.4, 4.8, 23], a: [0.3, 4.8, 20.5], mira: [0, 4.4, 8], fov: 40 }, sfx: { s: 'pasos', gain: -8 },
      haz(S, u) { anda(S.sticky, 0, 4, 1.4, u, 0, 'decidido'); S.sticky.pose({ armR: [50, 0] }); lleva(S.sticky, 'R', S.rS, -1.6, 0.5); S.rS.k = 1; S.frente = [2, 7, 18, 9] } }] },
  { color: NAR, tomas: [   // Agarré mis luces, las buenas, y las tiré al basurero.
    { ...noche, alcance: 40, cam: { de: [DX + 2.8, 4.6, DZ + 19], a: [DX + 2.7, 4.6, DZ + 18], mira: [DX + 2, 3.6, DZ + 9], fov: 42 },
      haz(S, u) { pon(S.sticky, DX + 2, DZ + 9, 0, 'decidido'); S.sticky.pose({ armR: [110, -20], head: [-14, 0, 0] }); lleva(S.sticky, 'R', S.rS, -1.6, 0.6); S.rS.k = 1.2; S.pila.luce(S.t, 0.25, 0); S.frente = [DX + 2, 7, DZ + 14, 9] } },
    { on: 'tire', ...noche, alcance: 40, cam: { de: [DX + 15, 5, DZ + 11], a: [DX + 14, 5, DZ + 10.5], mira: [DX + 1.5, 3, DZ + 6.5], fov: 46 }, sfx: { s: 'golpe', t: 0.55, gain: -8 },
      haz(S, u) { pon(S.sticky, DX + 2, DZ + 9, 180, 'decidido'); const k = cl(u / 0.55); S.sticky.pose({ armR: [70 + 70 * k, 0] }); S.pila.luce(S.t, 0.25, 0); if (k < 1) { lleva(S.sticky, 'R', S.rS, -1.6, 0.5) } else { suelta(S, S.rS); S.rS.position.set(DX + 0.5, 3.7, DZ + 1.5) } S.rS.k = 1 } }] },
  { color: NAR, tomas: [   // Se prendieron solas. Una por una.
    { ...noche, alcance: 40, cam: { de: [DX - 4, 5, DZ + 13], a: [DX - 3.6, 4.6, DZ + 11.6], mira: [DX, 2.4, DZ], fov: 44 }, sfx: [{ s: 'clic', t: 0.4, gain: -10 }, { s: 'clic', t: 0.9, gain: -10 }, { s: 'clic', t: 1.3, gain: -10 }, { s: 'clic', t: 1.7, gain: -10 }],
      haz(S, u) { pon(S.sticky, DX + 2, DZ + 9, 200, 'asombro'); S.pila.luce(S.t, 1, cl(u / 2.2)); suelta(S, S.rS); S.rS.position.set(DX + 0.5, 3.7, DZ + 1.5); S.rS.k = 1 } }] },
  { color: NAR, tomas: [   // Y El Enredo se agachó hasta mí.
    { ...noche, alcance: 120, cam: { de: [DX + 30, 5, DZ + 16], a: [DX + 28.5, 5.4, DZ + 15.5], mira: [DX + 1, 14, DZ + 2], fov: 58 }, sfx: [{ s: 'boom_grave', gain: -4 }, { s: 'riser', gain: -10 }],
      haz(S, u) { const k = suave(u / 1.3); pon(S.sticky, DX + 2, DZ + 9, 180, 'terror'); cabeza(S.sticky, -30 * k, 0); S.pila.luce(S.t, 1, 1); E(S, { pos: [DX, 0, DZ - 28], agacha: mez(0, 80, k), baja: mez(0, 18, k), ojos: 1, manoI: [DX - 14, 2, DZ - 6], manoD: [DX + 12, 2, DZ - 8], mira: [0, -1] }) } }] },
  { color: NAR, tomas: [   // Me enrolló con un cable... y me subió hasta su cara.
    { ...noche, alcance: 40, cam: { de: [DX - 3, 4.5, DZ + 18], a: [DX - 2.6, 4.5, DZ + 17], mira: [DX + 2, 3.4, DZ + 9], fov: 42 }, sfx: [{ s: 'whoosh_drive', t: 0.2, gain: -8 }, { s: 'golpe', t: 0.5, gain: -12 }],
      haz(S, u) { pon(S.sticky, DX + 2, DZ + 9, 30, 'terror'); S.sticky.pose({ armL: [60, 40], armR: [60, -40] }); S.lazo.visible = true; S.lazo.scale.setScalar(mez(2.2, 1, suave(u / 0.5))); S.pila.luce(S.t, 1, 1); E(S, { pos: [DX, 0, DZ - 28], agacha: 80, baja: 18, ojos: 1, manoI: [DX - 14, 2, DZ + 2], manoD: [DX + 8, 1.5, DZ + 5], abre: 0.3, mira: [0, -1] }); S.frente = [DX, 7, DZ + 16, 9] } },
    { on: 'subio', ...noche, alcance: 120, cam: { de: [DX + 40, 26, DZ + 34], a: [DX + 38, 34, DZ + 32], mira: [DX + 2, 26, DZ + 4], miraA: [DX + 1.5, 44, DZ + 1], fov: 62 }, sfx: [{ s: 'riser', gain: -8 }, { s: 'whoosh_drive', t: 0.3, gain: -8 }],
      haz(S, u) { const k = suave(u / 1.2); pon(S.sticky, mez(DX + 2, DX + 1.5, k), mez(DZ + 9, DZ - 1, k), 30 * (1 - k), 'terror', mez(0, 61, k)); S.sticky.pose({ armL: [60, 40], armR: [60, -40], legL: [20 * Math.sin(u * 9)], legR: [-20 * Math.sin(u * 9)] }); S.lazo.visible = true; const sp = S.sticky.root.position; E(S, { pos: [DX, 0, DZ - 28], agacha: mez(80, 20, k), baja: mez(18, 0, k), ojos: 1, manoI: [DX - 14, 2, DZ + 2], manoD: [sp.x + 3.4, sp.y - 2.6, sp.z + 1.2], abre: 0.3 }) } }] },
  { color: NAR, tomas: [   // Pero no me apretó. Me enseñó algo.
    { ...noche, alcance: 80, cam: { de: [DX + 13, 66, DZ + 9], a: [DX + 12, 66, DZ + 8], mira: [DX + 0.8, 63.6, DZ - 5], fov: 44 }, sfx: { s: 'latido', gain: -10 },
      haz(S, u) { pon(S.sticky, DX + 1.5, DZ - 1, 0, u < 0.8 ? 'miedo' : 'asombro', 61); S.lazo.visible = true; E(S, { pos: [DX, 0, DZ - 28], agacha: 20, ojos: 1, mira: [0.2, -0.3], manoI: [DX - 14, 30, DZ - 10], manoD: [DX + 4.9, 58.4, DZ + 0.2], abre: 0.3 }); S.frente = [DX + 6, 66, DZ + 6, 10, '#ffe8c8'] } },
    { on: 'enseno', ...noche, alcance: 90, cam: { de: [DX + 10, 70, DZ + 16], a: [DX + 9, 70, DZ + 15], mira: [DX - 2, 58, DZ - 2], fov: 54 },
      haz(S, u) { pon(S.sticky, DX + 1.5, DZ - 1, 0, 'asombro', 61); cabeza(S.sticky, 20, -20); S.lazo.visible = true; E(S, { pos: [DX, 0, DZ - 28], agacha: 20, ojos: 1, mira: [-0.4, -0.5], manoI: [DX - 18, 48, DZ + 14], manoD: [DX + 4.9, 58.4, DZ + 0.2], abre: 0.95 }) } }] },
  { color: NAR, tomas: [   // Desde arriba se veía todo el pueblo. Las casas amarradas eran las únicas que estaban a oscuras.
    { ...noche, alcance: 120, cam: { de: [BX + 8, 64, 66], a: [BX + 6.5, 65.5, 62], mira: [BX - 1, 2, -6], fov: 54 }, sfx: { s: 'viento', gain: -8 },
      haz(S, u) { S.amarK = 0.12; pon(S.sticky, BX + 7, 51, 180, 'asombro', 48.4); cabeza(S.sticky, 30, 0); S.lazo.visible = true; E(S, { pos: [BX + 4, 0, 90], giro: 180, agacha: 16, ojos: 1, manoD: [BX + 3.6, 45.8, 52.2], manoI: [BX + 14, 30, 72], abre: 0.3 }) } },
    { on: 'amarradas', ...noche, alcance: 120, cam: { de: [BX + 1, 72, 16], a: [BX + 1, 70, 14], mira: [BX, 0, 2], fov: 52 }, sfx: { s: 'silencio_incomodo', gain: -14 },
      haz(S, u) { S.amarK = 0.12 } }] },
  { color: NAR, tomas: [   // Doña Amparo, que vive sola. Los Pérez, que este año no tenían para luces. Y Lupita, sin las de su abuela.
    { ...noche, alcance: 30, cam: { de: [BX - 15.4, 4.6, 4.4], a: [BX - 15.6, 4.6, 3.8], mira: [BX - 15.6, 3.6, -2.6], fov: 42 },
      haz(S, u) { S.amarK = 0.25; pon(S.amparo, BX - 15.6, -2.6, 0, 'triste', 0.9); S.amparo.pose({ armL: [30, 30], armR: [30, -30], head: [14, 0, 0] }); S.frente = [BX - 15, 6, 3, 8] } },
    { on: 'perez', ...noche, alcance: 30, cam: { de: [BX + 19.5, 5, 7], a: [BX + 19.4, 5, 6.2], mira: [BX + 19.6, 3.4, -2.6], fov: 48 },
      haz(S, u) { S.amarK = 0.25; pon(S.papa, BX + 17.4, -2.6, 10, 'triste', 0.9); pon(S.mama, BX + 21.8, -2.6, -10, 'triste', 0.9); pon(S.nino, BX + 19.6, -2.2, 0, 'triste', 0.9); S.papa.pose({ armR: [30, -40] }); S.nino.pose({ head: [16, 0, 0] }); S.frente = [BX + 19, 6, 5, 9] } },
    { on: 'lupita', ...noche, alcance: 30, cam: { de: [BX + 3.4, 4, 3.6], a: [BX + 3.4, 4, 3.1], mira: [BX + 3.2, 3, -2.6], fov: 40 }, sfx: { s: 'triste', gain: -16 },
      haz(S, u) { S.amarK = 0.25; pon(S.lupita, BX + 3.2, -2.6, 0, 'triste', 0.9); S.lupita.pose({ armL: [50, -30], armR: [50, -30], head: [24, 0, 0] }); S.frente = [BX + 3, 6, 3, 8] } }] },
  { color: NAR, tomas: [   // No las castigaba. Las abrazaba, para que nadie pasara la Navidad sin luz.
    { ...noche, alcance: 90, cam: { de: [BX + 21, 6, 30], a: [BX + 19, 7, 27], mira: [BX, 15, -14], fov: 54 }, sfx: { s: 'angel', t: 0.6, gain: -14 },
      haz(S, u) { const k = suave(u / 1.4); S.amarK = mez(0.25, 1.3, k); E(S, { pos: [BX, 0, -31], agacha: 30, baja: 4, ojos: 0.8, mira: [0, -0.6], manoI: [BX - 9.5, mez(16, 9, k), mez(-8, -3, k)], manoD: [BX + 9.5, mez(16, 9, k), mez(-8, -3, k)], abre: 0.85 }) } },
    { on: 'para', ...noche, alcance: 30, cam: { de: [BX + 3.6, 4.2, 4], a: [BX + 3.6, 4.2, 3.5], mira: [BX + 3.2, 3.4, -2.6], fov: 40 },
      haz(S, u) { S.amarK = 1.3; pon(S.lupita, BX + 3.2, -2.6, -10, 'calma', 0.9); cabeza(S.lupita, -20, -20); S.frente = [BX + 1, 6, 0, 12, '#ffd8a0'] } }] },
  { color: NAR, tomas: [   // Y en su pecho vi cientos de etiquetas: Ferretería Remigio. Él tiraba las luces viejas de todos, para vender nuevas.
    { ...noche, alcance: 60, cam: { de: [3, 50, -36], a: [2.2, 50.4, -38], mira: [0, 49, -51], fov: 42 }, sfx: { s: 'papel', gain: -10 },
      haz(S, u) { E(S, { pos: [0, 0, -60], ojos: 1 }) } },
    { on: 'ferreteria', ...noche, alcance: 60, cam: { de: [0.6, 48, -43], a: [0.4, 48, -44], mira: [0, 47.6, -51], fov: 30 }, sfx: { s: 'revelacion', gain: -10 },
      haz(S, u) { E(S, { pos: [0, 0, -60], ojos: 1 }) } },
    { on: 'el', ...noche, alcance: 40, cam: { de: [DX + 1.5, 4.4, DZ + 6], a: [DX + 1.9, 4.4, DZ + 5.8], mira: [DX + 8, 3.6, DZ + 2], fov: 46 }, sfx: { s: 'golpe', t: 0.9, gain: -8 },
      haz(S, u) { pon(S.rem, DX + 8, DZ + 2, -90, 'falsa'); const k = cl((u - 0.3) / 0.6); S.rem.pose({ armR: [40 + 80 * k, 0] }); S.pila.luce(S.t, 0.3, 0); if (k < 1) { lleva(S.rem, 'R', S.bolsa, -1.6, 0.7) } else { suelta(S, S.bolsa); S.bolsa.position.set(DX + 4.5, 3.4, DZ + 1.5) } } },
    { on: 'vender', luz: 'dia', alcance: 30, cam: { de: [FX + 3.6, 4.8, 6.2], a: [FX + 3.4, 4.8, 5.6], mira: [FX + 2, 4.2, -2.4], fov: 40 }, sfx: { s: 'ting', gain: -12 },
      haz(S, u) { S.ferre.visible = true; pon(S.rem, FX + 2, -2.4, 10, 'falsa', 0.9); S.rem.pose({ armL: [110, 10], armR: [110, -10] }); lleva(S.rem, 'R', S.cajaN, -1.8, 0.7) } }] },
  { color: NAR, tomas: [   // Al día siguiente, el pueblo llevó a El Enredo a la plaza.
    { luz: 'dia', alcance: 110, cam: { de: [10, 5, -64], a: [9, 5.6, -60], mira: [0, 22, -18], fov: 58 }, sfx: [{ s: 'campana', gain: -10 }, { s: 'boom_grave', t: 1.0, gain: -10 }],
      haz(S, u) { S.tirasK = 0.4; E(S, { pos: [0, 0, -4 - u * 4], giro: 180, paso: u * 1.6, ojos: 0.8 }); [S.lupita, S.sticky, S.rem, S.abu, S.v[0], S.v[1]].forEach((c, i) => anda(c, (i % 3 - 1) * 3.2, -24 - Math.floor(i / 3) * 4, 1.6, u, 180, 'feliz', i)) } }] },
  { color: NAR, tomas: [   // Se enroscó, y se enroscó... y se volvió el árbol más grande que hemos tenido.
    { luz: 'tarde', alcance: 120, cam: { de: [12, 8, -44], a: [10, 10, -50], mira: [0, 26, AZ], fov: 54 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'whoosh_drive', t: 0.8, gain: -10 }],
      haz(S, u) { S.arbol.pon({ t: S.t, k: suave(u / 2.4), conTira: false }) } },
    { on: 'arbol', ...noche, alcance: 120, cam: { de: [-7, 4, -52], a: [-6, 5, -58], mira: [0, 30, AZ], fov: 56 }, sfx: [{ s: 'angel', gain: -12 }, { s: 'campana', t: 0.4, gain: -14 }],
      haz(S, u) { S.arbol.pon({ t: S.t, k: 1, conTira: false }); [S.lupita, S.abu, S.v[0], S.v[1], S.v[2], S.v[3]].forEach((c, i) => { pon(c, -10 + i * 4, AZ + 22 + (i % 2) * 2, 180, 'feliz', 0.25); cabeza(c, -30, 0) }) } }] },
  { color: NAR, tomas: [   // Don Remigio ahora arregla luces viejas gratis. Y Lupita recuperó las de su abuela.
    { luz: 'dia', alcance: 30, cam: { de: [FX + 1.5, 5.2, 12.5], a: [FX + 1.3, 5.2, 11.5], mira: [FX, 3.6, 2], fov: 44 }, sfx: { s: 'clic', t: 0.8, gain: -12 },
      haz(S, u) { S.ferre.visible = true; S.mesaF.visible = true; pon(S.rem, FX, 0.6, 0, 'feliz'); S.rem.pose({ armL: [70 + 10 * Math.sin(u * 8), 20], armR: [70 - 10 * Math.sin(u * 8), -20] }); suelta(S, S.rB); S.rB.position.set(FX, 3.6, 3); S.rB.k = cl(u / 1.4) ; pon(S.v[4], FX + 4.8, 4.4, 230, 'feliz') } },
    { on: 'lupita', luz: 'dia', alcance: 30, cam: { de: [FX + 3.3, 3.5, 9.4], a: [FX + 3.3, 3.5, 8.8], mira: [FX + 3, 2.8, 4.4], fov: 40 }, sfx: { s: 'ting', t: 0.3, gain: -10 },
      haz(S, u) { S.ferre.visible = true; S.mesaF.visible = true; pon(S.lupita, FX + 3, 4.4, 0, 'feliz'); S.lupita.pose({ armL: [70, 10], armR: [70, -10], head: [10, 0, 0] }); lleva(S.lupita, 'R', S.rA, -1.4, 0.7); S.rA.k = 1.2 } }] },
  { color: NAR, tomas: [   // Yo le puse mi tira en la punta.
    { ...noche, alcance: 80, cam: { de: [15, 56, AZ + 21], a: [14, 56.5, AZ + 19], mira: [5, 52.5, AZ + 1], fov: 44 }, sfx: { s: 'pop', t: 0.6, gain: -8 },
      haz(S, u) { S.arbol.pon({ t: S.t, k: 1, conTira: u > 0.6 }); pon(S.sticky, 7, AZ + 2.5, -90, 'feliz', 49.6); S.sticky.pose({ armL: [150, 0], armR: [150, 0] }); S.lazo.visible = true } }] },
  { color: NAR, tomas: [   // Pero anoche, alguien tiró una tira en el basurero de al lado.
    { ...noche, alcance: 40, cam: { de: [0, 5, -66], a: [0.4, 5, -66.8], mira: [8.6, 2.8, -78], fov: 46 }, sfx: { s: 'pasos', gain: -12 },
      haz(S, u) { S.arbol.pon({ t: S.t, k: 1 }); S.boteP.visible = true; S.boteP.tapa(suave(u / 0.4)); pon(S.v[5], 7.4, -77.4, 100, 'normal', 0.25); const k = cl((u - 0.5) / 0.5); S.v[5].pose({ armR: [70 + 60 * k, 0] }); if (k < 1) { lleva(S.v[5], 'R', S.rT, -1.5, 0.5) } else { suelta(S, S.rT); S.rT.position.set(9.6, 3.0, -78) } S.rT.k = 0.8 } },
    { on: 'basurero', ...noche, alcance: 30, cam: { de: [9.2, 4.6, -74], a: [9.3, 4.4, -74.5], mira: [9.6, 2.8, -78], fov: 38 }, sfx: { s: 'latido', gain: -8 },
      haz(S, u) { S.arbol.pon({ t: S.t, k: 1 }); S.boteP.visible = true; S.boteP.tapa(1); suelta(S, S.rT); S.rT.position.set(9.6, 3.0, -78); S.rT.k = 0.2 + 0.8 * Math.abs(Math.sin(u * 5)) } }] },
  { color: NAR, tomas: [   // Y el foco más alto del árbol... se giró hacia aquí.
    { ...oscuro, alcance: 90, cam: { de: [0, 54, -60], a: [0, 55, -66], mira: [0, 55.5, AZ], fov: 34, frena: 1 }, sfx: { s: 'latido', gain: -8 },
      haz(S, u) { const k = suave((u - 0.6) / 1.2); S.arbol.pon({ t: S.t, k: 1, gira: mez(150, 0, k), rojo: k, luz: 0.7 }) } }] },
  { color: EN, tomas: [   // ¿Esas todavía prenden?   (silencio total antes; corte seco al terminar)
    { ...oscuro, alcance: 90, cam: { de: [0, 55.6, -66], a: [0, 55.6, -69], mira: [0, 55.6, AZ], fov: 36, frena: 1 }, sfx: { s: 'latido', gain: -8 },
      haz(S, u, p, env) { S.arbol.pon({ t: S.t, k: 1, rojo: 1, ojos: 1.2, boca: boca(env), luz: 0.6 }) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), E: enredo(), arbol: arbolE(54, 13), HC: cuarto({ pared: '#c7a37a' }), HL: cuarto({ pared: '#c88fb0' }) }
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.lupita = Classic({ name: 'lupita', skin: '#d9a07a', skinKeep: true, body: 'girl', scale: 0.8, hair: { style: 'pigtails', color: '#2a1810' }, top: { kind: 'fairisle', color: '#c4262c', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#2e5a3a' } }); S.lupita.piel = '#d9a07a'
    S.rem = Classic({ name: 'remigio', skin: '#e8b88c', skinKeep: true, body: 'chubby', hair: { style: 'none' }, top: { kind: 'vest', color: '#6b4a2e', inner: '#e8e0cc' }, pants: { kind: 'plain', color: '#3a3f4a', shoes: '#1a1412' }, wear: [['moustache', '#9a9a9a']] }); S.rem.piel = '#e8b88c'
    S.abu = Classic({ name: 'chela', skin: '#f2c9a0', skinKeep: true, body: 'old', scale: 0.92, hair: { style: 'bun', color: '#d8d8dc' }, top: { kind: 'sweater', color: '#2f7a4a', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#5a5d63' }, wear: ['nerd'] }); S.abu.piel = '#f2c9a0'
    S.amparo = Classic({ name: 'amparo', skin: '#c98d62', skinKeep: true, body: 'old', scale: 0.9, hair: { style: 'bun', color: '#e8e8ec' }, top: { kind: 'sweater', color: '#7a4a8a', inner: '#f0e6f4' }, pants: { kind: 'skirt', color: '#3a2f40' }, wear: [['scarf', '#b07ac0']] }); S.amparo.piel = '#c98d62'
    S.papa = Classic({ name: 'perez', skin: '#b07850', skinKeep: true, hair: { style: 'messy', color: '#1c1410' }, top: { kind: 'plaid', color: '#3f6fb0' }, pants: { kind: 'jeans', color: '#33405a' } }); S.papa.piel = '#b07850'
    S.mama = Classic({ name: 'senoraPerez', skin: '#b07850', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#3a2016' }, top: { kind: 'hoodie', color: '#e0a040' }, pants: { kind: 'plain', color: '#5a4a3a' } }); S.mama.piel = '#b07850'
    S.nino = Classic({ name: 'ninoPerez', skin: '#b07850', skinKeep: true, scale: 0.72, hair: { style: 'spiky', color: '#1c1410' }, top: { kind: 'tee', color: '#4caf50' }, pants: { kind: 'shorts', color: '#33405a' } }); S.nino.piel = '#b07850'
    const libres = Array.from({ length: 90 }, (_, i) => i + 331).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 6).map((q) => someone(q))
    S.todos = [S.sticky, S.lupita, S.rem, S.abu, S.amparo, S.papa, S.mama, S.nino, ...S.v]; for (const c of S.todos) scene.add(c.root)
    S.lazo = lazo(S.sticky)
    // tiras de luces cruzando la calle (orden = z, para apagarlas por tramos)
    S.tirasG = new T.Group(); S.tiras = foquitos(1400, 0.13); S.tirasG.add(S.tiras.mesh)
    for (let z = -96; z <= 84; z += 12) guirnalda(S.tirasG, S.tiras, [-11.6, 9.6, z], [11.6, 9.6, z + 3], { cuelga: 1.6, cada: 1.0, r: 0.06, seed: z + 200, orden: () => z })
    // barrio de Lupita: casas con su tira en el porche y el techo; cinco se amarran
    S.barrio = CASAS.map(([x, z, g, am, quien], i) => {
      const h = casa(i + 2); h.position.set(BX + x, 0, z); h.rotation.y = g * Math.PI / 180
      const F = foquitos(140, 0.15), gg = new T.Group(); gg.add(F.mesh); h.add(gg)
      guirnalda(gg, F, [-6.3, 6.6, 9.1], [6.3, 6.6, 9.1], { cuelga: 0.5, seed: i * 3 + 1 }); guirnalda(gg, F, [-7.2, 13.4, 5.9], [0, 20.2, 5.9], { cuelga: 0.15, seed: i * 3 + 2 }); guirnalda(gg, F, [0, 20.2, 5.9], [7.2, 13.4, 5.9], { cuelga: 0.15, seed: i * 3 + 3 })
      return { h, F, am, quien, A: am ? amarre(h, i + 1) : null }
    })
    const suelo = new T.Group(); caja(suelo, 130, 0.06, 12, M('#b3a398', { tex: 'cobble', rug: 0.9 }), BX, -0.02, 11, 7); for (const x of [-63, -27, 9, 45]) farol(suelo, BX + x, 5.5)
    const rr = azar(6); for (const x of [-64, -45, -27, -9, 9, 27, 45, 64]) arbol(suelo, BX + x, 40, 0.7, rr)
    S.boteL = bote(); S.boteL.position.set(BX + 4.6, 0, 3)
    // basurero (DX, DZ): tierra, cerca, botes y el montón de luces tiradas
    S.dump = new T.Group(); caja(S.dump, 60, 0.1, 50, M('#5a4a38', { rug: 1 }), DX, -0.04, DZ - 6); for (let x = -28; x <= 28; x += 1.3) caja(S.dump, 1.1, 4 + ((x * 7) % 3 + 3) % 3 * 0.4, 0.25, M('#8a6a48', { tex: 'planks' }), DX + x, 0, DZ - 30)
    for (const [x, z] of [[-9, 6], [10, -4], [-12, -8]]) { const b = bote(); b.position.set(DX + x, 0, DZ + z); S.dump.add(b) }
    S.pila = monton(7, 3); S.pila.position.set(DX, 0, DZ); S.dump.add(S.pila)
    S.reptan = [0.4, 1.3, 2.2, 3.4, 4.4, 5.5].map((a, i) => { const g = new T.Group(), q = new T.Group(), F = foquitos(20, 0.22); g.add(q); q.add(F.mesh); const pts = []; for (let k = 0; k <= 8; k++) pts.push(new T.Vector3(k * 0.8, 0.25, Math.sin(k * 1.3 + i) * 0.5)); cable(q, F, new T.CatmullRomCurve3(pts), { r: 0.12, cada: 0.7, seed: 300 + i }); F.luce(0, 0.5); g.rotation.y = -a + Math.PI; g.a = a; g.luce = (t) => F.luce(t, 0.7); return g })
    // ferretería de Don Remigio (FX)
    S.ferre = new T.Group(); { const h = casa(4); h.position.set(FX, 0, -10); S.ferre.add(h); const t = rotulo('FERRETERÍA REMIGIO', 11, 1.7, { fondo: '#1f3f8a', tinta: '#ffd23a', fuente: '900 100px Arial' }); t.position.set(FX, 8.6, -0.2); S.ferre.add(t)
      for (const [x, y] of [[4.4, 0.9], [6.0, 0.9], [5.2, 2.2]]) { const b = new T.Group(); caja(b, 1.5, 1.3, 1.1, M('#c4262c', { rug: 0.7 })); const l = rotulo('LUCES NUEVAS', 1.4, 0.5, { fondo: '#ffd23a', tinta: '#c4262c', fuente: '900 80px Arial' }); l.position.set(0, 0.65, 0.56); b.add(l); b.position.set(FX + x, y, -2); S.ferre.add(b) }
      const bf = bote(); bf.position.set(FX + 6.4, 0, 1); S.ferre.add(bf) }
    S.cajaN = new T.Group(); { caja(S.cajaN, 1.3, 1.0, 0.9, M('#c4262c', { rug: 0.7 }), 0, -0.5, 0); const l = rotulo('LUCES NUEVAS', 1.2, 0.45, { fondo: '#ffd23a', tinta: '#c4262c', fuente: '900 80px Arial' }); l.position.set(0, 0, 0.46); S.cajaN.add(l) }
    S.mesaF = new T.Group(); caja(S.mesaF, 6, 0.3, 2.4, M('#8a5a36', { tex: 'wood' }), FX, 2.7, 3); for (const x of [-2.7, 2.7]) caja(S.mesaF, 0.3, 2.7, 2, M('#8a5a36', { tex: 'wood' }), FX + x, 0, 3)
    { const g = rotulo('ARREGLO GRATIS', 5.6, 0.9, { fondo: '#2e9c6a', tinta: '#ffffff', fuente: '900 110px Arial' }); g.position.set(FX, 2.5, 4.22); S.mesaF.add(g); const t = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.2, 6), M('#e8c040', { metal: 0.5 })); t.position.set(FX + 1.4, 3.1, 2.8); t.rotation.z = 1.3; S.mesaF.add(t) }
    // sala de la abuela Chela (CH): la tira de 1950 con nombres, su caja y la cajita de fundidos
    S.HC.root.position.set(CH, 0, 0); S.HC.cobija(false); S.HL.root.position.set(LX, 0, 0); S.HL.cobija(false)
    S.tiraCH = new T.Group(); { const F = foquitos(30, 0.3); S.tiraCH.add(F.mesh); guirnalda(S.tiraCH, F, [CH - 8.6, 7.6, -7.15], [CH - 0.4, 7.6, -7.15], { cuelga: 1.2, cada: 1.0, r: 0.09, seed: 51 }); S.tiraCH.F = F
      const nombres = ['Rosita', 'Don Beto', 'Lucero', 'Chispa', 'Tomasa', 'Pancho', 'Estrella', 'Güero']; for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8, x = mez(CH - 8.4, CH - 0.6, u), y = 7.6 - 1.2 * Math.sin(u * Math.PI); const e = rotulo(nombres[i], 0.95, 0.38, { fuente: 'italic 700 110px "Comic Sans MS", cursive' }); e.position.set(x, y - 1.05, -7.0); e.rotation.z = (i % 2 ? 1 : -1) * 0.1; S.tiraCH.add(e) } }
    S.caja50 = new T.Group(); caja(S.caja50, 2.2, 1.2, 1.4, M('#8a5a36', { tex: 'wood' }), CH - 5.2, 0, -5.6); { const l = rotulo('1950', 1.4, 0.6, { fondo: '#f3eee2', tinta: '#7a1f24', fuente: '900 120px Georgia' }); l.position.set(CH - 5.2, 0.6, -4.88); S.caja50.add(l) }
    S.cajita = new T.Group(); { caja(S.cajita, 3.6, 3, 2.4, M('#8a5a36', { tex: 'wood' }), CH + 5, 0, -2); const c = new T.Group(); c.position.set(CH + 5, 3, -2); S.cajita.add(c); const m = M('#c9a46a', { tex: 'wood' }); caja(c, 2.4, 0.15, 1.4, m); for (const z of [-0.7, 0.7]) caja(c, 2.4, 0.5, 0.1, m, 0, 0, z); for (const x of [-1.2, -0.4, 0.4, 1.2]) caja(c, 0.1, 0.5, 1.4, m, x, 0, 0)
      const F = foquitos(6, 0.17); c.add(F.mesh); for (let i = 0; i < 6; i++) F.add(new T.Vector3(-0.8 + (i % 3) * 0.8, 0.4, i < 3 ? -0.35 : 0.35), new T.Vector3(0, 1, 0), '#d4d0c8', 0, 0); F.luce(0, 0.25, 1)
      const l = rotulo('FUNDIDOS', 1.6, 0.42, { fondo: '#f3eee2', tinta: '#1a1620', fuente: 'italic 700 110px "Comic Sans MS", cursive' }); l.position.set(0, 0.25, 0.76); c.add(l) }
    S.joya = new T.Group(); { caja(S.joya, 0.9, 0.45, 0.7, M('#7a1f24', { rug: 0.5 }), 0, -0.2, 0); const tp = new T.Group(); tp.position.set(0, 0.25, -0.35); S.joya.add(tp); caja(tp, 0.9, 0.15, 0.7, M('#7a1f24', { rug: 0.5 }), 0, 0, 0.35); const r = rollo(61, 0.28); r.position.y = 0.2; S.joya.add(r); S.joya.r = r; S.joya.tapa = (k) => { tp.rotation.x = -k * 1.8 } }
    // rollos: rB (fundidas y enredadas), rT (la que tiran), rA (la de la abuela de Lupita), rS (las buenas de Sticky), bolsa de Remigio
    S.rB = rollo(11, 0.9, 0.45); S.rT = rollo(12, 0.7, 0.2); S.rA = rollo(13, 0.75, 0); S.rS = rollo(14, 0.75, 0)
    S.bolsa = new T.Group(); { const b = new T.Mesh(new T.SphereGeometry(1, 16, 12), M('#2a2a2a', { rug: 0.4 })); b.scale.set(1, 1.2, 1); S.bolsa.add(b); for (const [x, y] of [[0.4, 0.9], [-0.5, 0.7], [0, 1.1]]) { const r = rollo(20 + x * 10, 0.5, 0.5); r.position.set(x, y, 0.3); S.bolsa.add(r); r.luce(0, 0.4) } }
    S.rollos = [S.rB, S.rT, S.rA, S.rS]
    S.boteC = bote(); S.boteC.position.set(9.6, 0.25, 20); S.boteP = bote(); S.boteP.position.set(9.6, 0.25, -78)
    S.arbol.root.position.set(0, 0, AZ); S.luna = luna(14); S.luna.position.set(-60, 160, -300); S.nv = nieve(1400, [0, 0, 0], 30)
    S.cosas = [S.E.root, S.arbol.root, S.tiraCH, S.caja50, S.cajita, S.joya, ...S.rollos, S.bolsa, S.cajaN, S.mesaF, S.ferre, S.boteC, S.boteP, S.boteL, S.luna, S.nv.root, ...S.reptan]
    scene.add(S.C.root, S.tirasG, suelo, S.dump, S.HC.root, S.HL.root, ...S.barrio.map((b) => b.h), ...S.cosas); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.boteL.visible = true; S.boteL.tapa(0); S.boteC.visible = true; S.boteC.tapa(0); S.lazo.visible = false; S.lazo.scale.setScalar(1)
    for (const r of S.rollos) { r.k = 1; r.rotation.set(0, 0, 0) }
    S.frente = null; S.sacude = 0; S.negro = 0; S.tirasK = 1; S.tirasVivo = null; S.vent = 1; S.casaK = 1; S.amarK = 0.5; S.HC.lampara(0.6); S.HL.lampara(0.6); S.HL.puerta(0)
    const i = env.index; S.amar = i < 14 ? {} : i < 16 ? { 3: 1 } : { 1: 1, 2: 1, 3: 1, 4: 1, 6: 1 }
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    if (S.sacude) { const t = env.globalT; camera.position.x += Math.sin(t * 47) * S.sacude; camera.position.y += Math.sin(t * 61 + 1) * S.sacude; camera.updateMatrixWorld(true) }
    // luces: tiras de la calle, casas del barrio (las amarradas no tienen tira propia), rollos y nieve
    S.tiras.luce(S.t, S.tirasK, 0.7, S.tirasVivo)
    S.barrio.forEach((b, j) => { const k = S.amar[j] ?? 0; b.F.mesh.visible = k <= 0; if (k <= 0) b.F.luce(S.t, S.casaK, 0.9); if (b.A) b.A.pon(S.t, k, S.amarK) })
    for (const r of S.rollos) if (r.visible) r.luce(S.t, r.k)
    if (S.joya.visible) S.joya.r.luce(S.t, 1); if (S.tiraCH.visible) S.tiraCH.F.luce(S.t, 1, 0.4); for (const r of S.reptan) if (r.visible) r.luce(S.t); if (S.lazo.visible) S.lazo.luce(S.t, 1)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    if (!/interior/.test(luz)) { S.nv.cae(S.t); S.nv.root.position.set(m[0], Math.max(0, camera.position.y - 14), m[2]) }
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche({ ...S.luz, ventana: S.luz.ventana * S.vent, farol: S.luz.farol * S.vent })
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { state: S, ctx, W, H } = env
    if (S.negro > 0) { ctx.save(); ctx.globalAlpha = S.negro; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore() }
    if (env.globalT < 1.7) {   // gancho del primer segundo (regla del CEO): la regla en grande, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.45 ? (1.7 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.125)}px "Lilita One"`
      for (const [t, y, c] of [['NO TIRES', -W * 0.07, '#ffffff'], ['TUS LUCES', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = c; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
