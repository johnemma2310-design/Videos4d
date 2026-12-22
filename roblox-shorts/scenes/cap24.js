// Capítulo 24: DIJIMOS QUE EL ABUELO DEL FARO ESTABA LOCO… HASTA QUE APAGÓ LA LUZ (motor de cine, ver cine/nucleo.js)
// Gancho: los niños se burlan del faro del lago. Sticky acepta cruzar el lago en bote, cae la niebla y esa noche el faro
// no se prende. La luz vuelve: el abuelo Tomás, con fiebre, subió a prenderla. Su hijo se perdió en la niebla hace 30 años.
// Corte seco: ahora Sticky la prende y los niños le dicen loco a él.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja } from '../cine/nucleo.js'
import { lago, letrero } from '../cine/lugares.js'
import { neblina } from '../cine/utileria.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', STK = '#ffd23a', TON = '#8ad0ff', ABU = '#ffb46a'
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })
const rie = (c, u, f = 'feliz') => { cara(c, f, { habla: 0.6 + 0.4 * Math.abs(Math.sin(u * 16)) }); c.pose({ torso: [Math.sin(u * 18) * 5, 0, Math.sin(u * 9) * 3] }) }
const sube = (u, a, d = 0.8) => suave((u - a) / d)

// el faro, en tierra, a la orilla del lago
const F = [18, 30], GAL = 15            // piso de la galería
const DIR = Math.atan2(-18, -70) / R    // del faro hacia el centro del lago (giro)
const gal = (k = 2.1, lado = 0) => { const a = (DIR + lado) * R; return [F[0] + Math.sin(a) * k, F[1] + Math.cos(a) * k] }
// los niños en la orilla, mirando al faro
const NIN = [[4, 40], [6.4, 41.6], [8.6, 39.6], [2.2, 42.4]]
const AF = (x, z) => Math.atan2(F[0] - x, F[1] - z) / R
const LAGO = (S) => { S.LA.root.visible = true; S.faro.visible = true; S.LA.onda(S.t) }
const bote = (S, x, z, giro = 0, f = 'normal', rema = 0, u = 0) => {
  S.bote.visible = true; S.bote.position.set(x, Math.sin(S.t * 1.6) * 0.06, z); S.bote.rotation.set(Math.sin(S.t * 1.1) * 0.03, giro * R, Math.sin(S.t * 1.3) * 0.04)
  sienta(S.sticky, x, 1.0 + S.bote.position.y, z, giro, f); S.sticky.root.rotation.x = S.bote.rotation.x
  if (rema) S.sticky.pose({ armL: [70 + Math.sin(u * 7) * 25, -20], armR: [70 + Math.sin(u * 7) * 25, 20], torso: [8 + Math.sin(u * 7) * 6, 0, 0] })
}

// cámaras de frente: camF mira a un personaje desde donde mira él (lado = grados alrededor); camG lo mismo en la galería del faro
const P = (x, z, g, d) => [x + Math.sin(g * R) * d, z + Math.cos(g * R) * d]
const camF = (x, y, z, g, d, h, hm, fov = 40, lado = 0) => { const [a, b] = P(x, z, g + lado, d), [a2, b2] = P(x, z, g + lado + 5, d * 0.9); return { de: [a, y + h, b], a: [a2, y + h, b2], mira: [x, y + hm, z], fov } }
const camG = (lado = 0, r = 6.5, h = 4.6, hm = 3.9, fov = 38, ml = lado) => { const [a, b] = gal(r, lado), [a2, b2] = gal(r * 0.9, lado + 4), [m, n] = gal(2.1, ml); return { de: [a, GAL + h, b], a: [a2, GAL + h, b2], mira: [m, GAL + hm, n], fov } }
const luzF = (S, x, y, z, g, k = 3) => { const [a, b] = P(x, z, g, 3); S.frente = [a, y + 4.8, b, k, '#ffe2b0'] }
const luzG = (S, lado = 0, k = 3) => { const [a, b] = gal(4.6, lado); S.frente = [a, GAL + 4.6, b, k, '#ffe2b0'] }
const enG = (c, lado, f, giro = 0) => { const [x, z] = gal(2.1, lado); pon(c, x, z, DIR + lado + giro, f, GAL) }
const STN = [5.2, 43.4], GN = [5.3, 41.4], GNG = 132       // Sticky con los niños; centro del grupo y hacia dónde miran
const NINOS = (S, u, f = 'feliz', senala = true) => { NIN.forEach(([x, z], i) => { pon(S.k[i], x, z, AF(x, z), f); rie(S.k[i], u + i); if (senala && i % 2 === 0) S.k[i].pose({ armR: [150, -10] }) }) }
const CON_STK = (S, u) => { pon(S.sticky, STN[0], STN[1], AF(...STN), 'feliz'); rie(S.sticky, u) }
const TO = [-0.6, 10], STD = [0.8, 13.6]   // Toño y Sticky en el muelle

const lineas = [
  { color: NAR, tomas: [   // Dijimos que el abuelo del faro estaba loco… hasta que apagó la luz.
    { luz: 'tarde', alcance: 40, cam: camF(GN[0], 0, GN[1], GNG, 14, 3.4, 3.0, 46), sfx: [{ s: 'risa_eco', gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(1, u); NINOS(S, u); CON_STK(S, u) } },
    { on: 'estaba', luz: 'tarde', alcance: 60, cam: { de: [7, 3.2, 47], a: [7.6, 3.6, 46], mira: [18, 13, 30], fov: 46 },
      haz(S, u) { LAGO(S); S.lampara(1, u); NINOS(S, u); CON_STK(S, u) } },
    { on: 'apagó', luz: 'noche', alcance: 60, cam: { de: [8, 6, 46], a: [8.6, 7, 45], mira: [18, 17, 30], fov: 40 }, sfx: [{ s: 'corte_seco', gain: -6 }],
      haz(S, u) { LAGO(S); S.lampara(u < 0.35 ? 1 : 0, u) } }] },
  { color: NAR, tomas: [   // En este pueblo hay un lago. Y en el lago, un faro.
    { luz: 'dia', alcance: 120, cam: { de: [-30, 18, 60], a: [-26, 17, 56], mira: [0, 4, -10], fov: 52 }, sfx: [{ s: 'viento', gain: -16 }],
      haz(S, u) { LAGO(S); S.lampara(0) } },
    { on: 'faro', luz: 'dia', alcance: 60, cam: { de: [6, 3, 48], a: [7, 4, 46], mira: [18, 12, 30], fov: 46 },
      haz(S, u) { LAGO(S); S.lampara(0) } }] },
  { color: NAR, tomas: [   // Hace treinta años que no pasa ni un barco.
    { luz: 'dia', alcance: 120, cam: { de: [0, 7, 10], a: [0, 7, 7], mira: [0, 1, -50], fov: 50 }, sfx: [{ s: 'viento', gain: -14 }],
      haz(S, u) { LAGO(S) } }] },
  { color: NAR, tomas: [   // Pero el abuelo Tomás lo prende todas las noches. A las siete en punto.
    { luz: 'tarde', alcance: 50, cam: camF(14, 0, 37.4, 138.7, 8.5, 4.0, 3.6, 40, -60), sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { LAGO(S); S.lampara(0); anda(S.abuelo, 12.6, 38.9, 0.6, u * 4, 138.7, 'calma') } },
    { on: 'siete', luz: 'noche', alcance: 60, cam: { de: [10, 4, 46], a: [10.4, 4.6, 45], mira: [18, 15, 30], fov: 42 }, sfx: [{ s: 'clic', t: 0.2, gain: -6 }, { s: 'campana', t: 0.3, gain: -14 }],
      haz(S, u) { LAGO(S); S.lampara(sube(u, 0.15, 0.25), u) } }] },
  { color: TON, tomas: [   // ¡Loco del faro! ¡Aquí no hay barcos!
    { luz: 'tarde', alcance: 40, cam: camF(4, 0, 40, AF(4, 40), 6, 3.2, 3.0, 40, -12),
      haz(S, u, p, env) { LAGO(S); S.lampara(0); NINOS(S, u, 'feliz', false); pon(S.k[0], 4, 40, AF(4, 40), 'grito'); habla(S.k[0], 'grito', env, u); S.k[0].pose({ armL: [140, 30], armR: [140, -30] }) } }] },
  { color: NAR, tomas: [   // Y yo me reía con ellos. Todos nos reíamos.
    { luz: 'tarde', alcance: 40, cam: camF(STN[0], 0, STN[1], AF(...STN), 7, 4.6, 4.0, 36, -45),
      haz(S, u) { LAGO(S); NINOS(S, u); CON_STK(S, u) } },
    { on: 'Todos', luz: 'tarde', alcance: 50, cam: camF(GN[0], 0, GN[1], GNG, 13, 3.4, 3.0, 46, 15), sfx: [{ s: 'risa_eco', gain: -8 }],
      haz(S, u) { LAGO(S); NINOS(S, u); CON_STK(S, u) } }] },
  { color: NAR, tomas: [   // Él nunca contestaba. Solo subía las escaleras, despacio, y prendía la luz.
    { luz: 'tarde', alcance: 40, cam: camF(17.4, 0, 34.6, -62, 7, 4.4, 3.8, 38),
      haz(S, u) { LAGO(S); S.lampara(0); pon(S.abuelo, 17.4, 34.6, -62, 'triste') } },
    { on: 'subía', luz: 'tarde', alcance: 50, cam: { de: [7, 1.2, 46], a: [7.6, 2.0, 45], mira: [18, 10, 30], fov: 50 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(0) } },
    { on: 'prendía', luz: 'noche', alcance: 60, cam: camG(0, 9, 4.6, 3.8, 40), sfx: [{ s: 'clic', gain: -6 }],
      haz(S, u) { LAGO(S); S.lampara(sube(u, 0.2, 0.2), u); enG(S.abuelo, 0, 'calma'); luzG(S, 0) } }] },
  { color: NAR, tomas: [   // Una tarde, Toño me apostó que no me atrevía a cruzar el lago en bote.
    { luz: 'tarde', alcance: 40, cam: camF(TO[0], 1.1, TO[1], 21, 6.5, 3.6, 3.0, 40, 50),
      haz(S, u, p, env) { LAGO(S); S.lampara(0); S.bote.visible = true; S.bote.position.set(2.8, 0, 7); S.bote.rotation.set(0, 0, 0); pon(S.k[0], TO[0], TO[1], 21, 'falsa', 1.1); S.k[0].pose({ armR: [100, -20] }); pon(S.sticky, STD[0], STD[1], -159, 'sospecha', 1.1) } }] },
  { color: NAR, tomas: [   // Obvio que dije que sí. Para eso son los amigos.
    { luz: 'tarde', alcance: 30, cam: camF(STD[0], 1.1, STD[1], -159, 7, 4.6, 4.0, 38, -40), sfx: [{ s: 'ding', gain: -12 }],
      haz(S, u) { LAGO(S); pon(S.k[0], TO[0], TO[1], 21, 'feliz', 1.1); pon(S.sticky, STD[0], STD[1], -159, 'decidido', 1.1); S.sticky.pose({ armR: [160, -10] }) } },
    { on: 'amigos', luz: 'tarde', alcance: 60, cam: { de: [6.5, 4, -6], a: [6, 4, -5], mira: [1.6, 2.2, 6], fov: 46 }, sfx: [{ s: 'chapuzon', gain: -16 }],
      haz(S, u) { LAGO(S); S.lampara(0); bote(S, 2.8, 6 - u * 4, 180, 'decidido', 1, u); pon(S.k[0], 0, 8, 160, 'feliz', 1.1); S.k[0].pose({ armR: [150 + Math.sin(u * 10) * 15, -20] }) } }] },
  { color: NAR, tomas: [   // A mitad del lago, cayó la niebla.
    { luz: 'bruma', alcance: 40, niebla: (u) => 0.2 + 0.6 * u, cam: camF(0, 0.4, -20, 180, 9, 3.6, 2.4, 46, 30), sfx: [{ s: 'viento', gain: -8 }],
      haz(S, u) { LAGO(S); S.lampara(0); bote(S, 0, -20, 180, 'normal', 1, u) } }] },
  { color: NAR, tomas: [   // Tan espesa que no me veía ni las manos.
    { luz: 'bruma', alcance: 20, niebla: 0.85, cam: { de: [0, 4.4, -24.2], a: [0, 4.4, -24.0], mira: [0, 3.6, -20], fov: 38 },
      haz(S, u) { LAGO(S); bote(S, 0, -20, 180, 'miedo'); S.sticky.pose({ armL: [100, -20], armR: [100, 20] }) } }] },
  { color: NAR, tomas: [   // No sabía para dónde quedaba la orilla.
    { luz: 'bruma', alcance: 20, niebla: 0.9, cam: { de: [-1.4, 4.5, -23.6], a: [-1.1, 4.5, -23.8], mira: [0, 4, -20], fov: 40 }, sfx: [{ s: 'latido', gain: -8 }],
      haz(S, u) { LAGO(S); bote(S, 0, -20, 180, 'terror'); S.sticky.pose({ head: [0, Math.sin(u * 5) * 35, 0] }) } }] },
  { color: NAR, tomas: [   // Y esa noche, por primera vez en treinta años, el faro no se prendió.
    { luz: 'noche', alcance: 60, niebla: 0.55, cam: { de: [4, 4, -6], a: [4.4, 4.2, -4], mira: [18, 14, 30], fov: 40 }, sfx: [{ s: 'reloj_tictac', gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(0) } },
    { on: 'prendió', luz: 'noche', alcance: 40, cam: camG(0, 7, 3.4, 2.4, 40), sfx: [{ s: 'viento', gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(0) } }] },
  { color: STK, tomas: [   // ¡Auxilio!
    { luz: 'noche', alcance: 20, niebla: 0.85, cam: { de: [0.6, 4.2, -23.6], a: [0.6, 4.2, -23.4], mira: [0, 4.0, -20], fov: 38 }, sfx: [{ s: 'viento', gain: -10 }],
      haz(S, u, p, env) { LAGO(S); bote(S, 0, -20, 180, 'grito'); habla(S.sticky, 'grito', env, u); S.sticky.pose({ armL: [140, 30], armR: [140, -30] }) } }] },
  { color: NAR, tomas: [   // Nadie me oía. Remé en círculos. Tenía frío. Tenía miedo.
    { luz: 'noche', alcance: 30, niebla: 0.8, cam: { de: [0, 12, -10], a: [0, 12, -11], mira: [0, 1, -20], fov: 46 },
      haz(S, u) { LAGO(S); bote(S, 0, -20, 180 + u * 300, 'miedo', 1, u) } },
    { on: 'frío', luz: 'noche', alcance: 20, niebla: 0.85, cam: { de: [0.4, 4.2, -23.4], a: [0.4, 4.2, -23.2], mira: [0, 3.8, -20], fov: 36 }, sfx: [{ s: 'latido', gain: -6 }],
      haz(S, u) { LAGO(S); bote(S, 0, -20, 180, 'llanto'); S.sticky.pose({ armL: [60, 40], armR: [60, -40], torso: [Math.sin(u * 40) * 2, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Y de pronto, entre la niebla… una luz.
    { luz: 'noche', alcance: 60, niebla: 0.6, cam: { de: [-1, 4, -28], a: [-1, 4.2, -27], mira: [18, 15, 30], fov: 40 }, sfx: [{ s: 'revelacion', t: 0.3, gain: -6 }],
      haz(S, u) { LAGO(S); S.lampara(sube(u, 0.35, 0.4), u); bote(S, 0, -20, 20, 'asombro') } },
    { on: 'luz', luz: 'noche', alcance: 20, niebla: 0.6, cam: { de: [-0.6, 4.4, -16.4], a: [-0.6, 4.4, -16.6], mira: [0, 4.0, -20], fov: 36 },
      haz(S, u) { LAGO(S); S.lampara(1, u); bote(S, 0, -20, 20, 'asombro'); S.frente = [1, 5, -16, 3, '#ffe0a0'] } }] },
  { color: NAR, tomas: [   // Remé hacia ella hasta que el bote chocó con el muelle.
    { luz: 'noche', alcance: 50, cam: { de: [12, 4.5, 0.5], a: [11.4, 4.4, 1.5], mira: [2.8, 1.8, 4.5], fov: 54 }, sfx: [{ s: 'golpe', t: 0.75, gain: -4 }],
      haz(S, u) { LAGO(S); S.lampara(1, u); bote(S, 2.8, -6 + 12 * Math.min(1, u / 0.78), 0, u > 0.78 ? 'asombro' : 'decidido', u < 0.78 ? 1 : 0, u); S.frente = [6.5, 5, 2, 4, '#ffe0a0'] } }] },
  { color: NAR, tomas: [   // Arriba, en el faro, estaba el abuelo Tomás. Temblando de fiebre.
    { luz: 'noche', alcance: 60, cam: camG(0, 10, 3.0, 3.4, 44), 
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.abuelo, 0, 'triste'); luzG(S, 0) } },
    { on: 'Temblando', luz: 'noche', alcance: 30, cam: camG(0, 9, 4.6, 3.9, 38), sfx: [{ s: 'viento', gain: -12 }],
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.abuelo, 0, 'triste'); S.abuelo.pose({ armL: [60, 40], armR: [60, -40], torso: [Math.sin(u * 50) * 2.5, 0, 0] }); luzG(S, 0) } }] },
  { color: ABU, tomas: [   // Me quedé dormido, muchacho. Perdóname.
    { luz: 'noche', alcance: 30, cam: camG(-8, 9, 4.6, 3.8, 40, -6),
      haz(S, u, p, env) { LAGO(S); S.lampara(1, u); enG(S.abuelo, -16, 'triste', 35); habla(S.abuelo, 'triste', env, u); enG(S.sticky, 16, 'triste', -35); luzG(S, -10) } }] },
  { color: NAR, tomas: [   // Esa noche supe por qué prendía la luz.
    { luz: 'noche', alcance: 60, cam: camG(0, 10.5, 4.8, 3.6, 42),
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.abuelo, -16, 'triste'); enG(S.sticky, 16, 'triste'); luzG(S, 0) } }] },
  { color: NAR, tomas: [   // Hace treinta años, su hijo salió a pescar con niebla. Y no encontró el camino de vuelta.
    { luz: 'recuerdo', alcance: 50, niebla: 0.4, cam: { de: [1.6, 4.2, 8], a: [1.9, 4.0, 1], mira: [2.8, 1.4, -10], fov: 44 },
      haz(S, u) { LAGO(S); S.bote.visible = true; S.bote.position.set(2.8, 0, 4 - u * 16); S.bote.rotation.set(0, Math.PI, 0); sienta(S.hijo, 2.8, 1.0, 4 - u * 16, 180, 'calma'); S.hijo.pose({ armL: [70 + Math.sin(u * 20) * 25, -20], armR: [70 + Math.sin(u * 20) * 25, 20] }) } },
    { on: 'vuelta', luz: 'recuerdo', alcance: 30, niebla: 0.9, cam: { de: [2.8, 4, 6], a: [2.8, 4, 6], mira: [2.8, 2, -20], fov: 44 }, sfx: [{ s: 'viento', gain: -10 }],
      haz(S, u) { LAGO(S); S.bote.visible = true; S.bote.position.set(2.8, 0, -18 - u * 10); S.bote.rotation.set(0, Math.PI, 0); sienta(S.hijo, 2.8, 1.0, -18 - u * 10, 180, 'calma') } }] },
  { color: NAR, tomas: [   // Desde entonces la prende cada noche. Por si alguien más se pierde.
    { luz: 'noche', alcance: 30, cam: camG(0, 10, 4.8, 3.8, 40), sfx: [{ s: 'clic', gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.abuelo, 0, 'calma'); S.abuelo.pose({ armR: [100, -10] }); luzG(S, 0) } },
    { on: 'pierde', luz: 'noche', alcance: 120, cam: { de: [-10, 30, -40], a: [-8, 29, -38], mira: [18, 10, 30], fov: 46 },
      haz(S, u) { LAGO(S); S.lampara(1, u) } }] },
  { color: NAR, tomas: [   // Al día siguiente subí con él. Y prendimos la luz juntos.
    { luz: 'tarde', alcance: 30, cam: camG(0, 10, 4.8, 3.6, 42),
      haz(S, u) { LAGO(S); S.lampara(0); enG(S.abuelo, -16, 'feliz', 30); enG(S.sticky, 16, 'feliz', -30) } },
    { on: 'prendimos', luz: 'noche', alcance: 60, cam: { de: [10, 6, 46], a: [10.4, 6.6, 45], mira: [18, 16, 30], fov: 42 }, sfx: [{ s: 'clic', gain: -6 }, { s: 'revelacion', t: 0.2, gain: -10 }],
      haz(S, u) { LAGO(S); S.lampara(sube(u, 0.1, 0.25), u); enG(S.abuelo, -16, 'feliz'); enG(S.sticky, 16, 'feliz') } }] },
  { color: NAR, tomas: [   // Ahora, cuando el abuelo está cansado, la prendo yo.
    { luz: 'noche', alcance: 30, cam: camG(0, 7.5, 4.6, 3.9, 38),
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.sticky, 0, 'decidido'); luzG(S, 0) } }] },
  { color: NAR, tomas: [   // Y los niños del pueblo… ahora me dicen loco a mí.   (corte seco)
    { luz: 'noche', alcance: 40, cam: camF(GN[0], 0, GN[1], GNG, 14, 3.4, 3.0, 46), sfx: [{ s: 'risa_eco', gain: -12 }],
      haz(S, u) { LAGO(S); S.lampara(1, u); NINOS(S, u); const [fx, fz] = P(GN[0], GN[1], GNG, 4); S.frente = [fx, 5, fz, 3, '#ffe2b0'] } },
    { on: 'loco', luz: 'noche', alcance: 30, cam: camG(0, 8, 4.6, 3.9, 38),
      haz(S, u) { LAGO(S); S.lampara(1, u); enG(S.sticky, 0, 'feliz'); S.sticky.pose({ armR: [150 + Math.sin(u * 8) * 12, -20] }); luzG(S, 0) } }] },
]

function faro() {
  const g = new T.Group(), B = M('#f2efe8', { rug: 0.8 }), Rj = M('#c8261c', { rug: 0.6 }), N = M('#2a2a30', { metal: 0.5, rug: 0.4 })
  const tramo = (r0, r1, h, y, m) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r0, h, 28), m); o.position.y = y + h / 2; g.add(o) }
  caja(g, 7, 1, 7, M('#7a7a80', { tex: 'stone', rug: 0.9 }), 0, 0, 0)
  for (let i = 0; i < 5; i++) tramo(2.6 - i * 0.16, 2.6 - (i + 1) * 0.16, 2.8, 1 + i * 2.8, i % 2 ? Rj : B)
  const pi = new T.Mesh(new T.CylinderGeometry(2.8, 2.8, 0.3, 32), N); pi.position.y = GAL - 0.15; g.add(pi)
  const ba = new T.Mesh(new T.TorusGeometry(2.7, 0.06, 6, 40), N); ba.rotation.x = Math.PI / 2; ba.position.y = GAL + 1.3; g.add(ba)
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; caja(g, 0.08, 1.3, 0.08, N, Math.sin(a) * 2.7, GAL, Math.cos(a) * 2.7) }
  const vid = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 2.6, 20, 1, true), M('#cfe8ff', { rug: 0.05, metal: 0.2 })); vid.material.transparent = true; vid.material.opacity = 0.35; vid.position.y = GAL + 1.3; g.add(vid)
  const te = new T.Mesh(new T.ConeGeometry(1.8, 1.6, 20), Rj); te.position.y = GAL + 3.4; g.add(te)
  caja(g, 1.4, 2.6, 0.2, M('#5a3a24', { tex: 'wood' }), 0, 1, 2.55)
  const foco = new T.Mesh(new T.SphereGeometry(0.6, 18, 12), new T.MeshBasicMaterial({ color: '#3a3a30' })); foco.position.y = GAL + 1.3; g.add(foco)
  const luz = new T.PointLight('#ffd890', 0, 90, 1.2); luz.position.y = GAL + 1.3; g.add(luz)
  const haz = new T.Group(); haz.position.y = GAL + 1.3; g.add(haz)
  for (const s of [1, -1]) { const c = new T.Mesh(new T.ConeGeometry(4.2, 46, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); c.rotation.z = s * Math.PI / 2; c.position.x = s * 23; haz.add(c) }
  return { g, ver(k, t) { foco.material.color.set(k > 0.05 ? '#fff6c8' : '#3a3a30'); luz.intensity = 60 * k; haz.visible = k > 0.05; haz.children.forEach((c) => (c.material.opacity = 0.16 * k)); haz.rotation.y = t * 0.9 } }
}
function lancha() {
  const g = new T.Group(), m = M('#7a4a2a', { tex: 'wood', rug: 0.7 })
  caja(g, 2.4, 0.9, 5, m, 0, 0, 0); caja(g, 2.0, 0.3, 4.6, M('#4a2e1a', { tex: 'wood' }), 0, 0.5, 0); caja(g, 2.4, 0.15, 0.6, m, 0, 0.75, -0.6)
  const p = new T.Mesh(new T.ConeGeometry(1.2, 1.4, 4), m); p.rotation.set(Math.PI / 2, Math.PI / 4, 0); p.scale.set(1, 1, 0.6); p.position.set(0, 0.45, 3.1); g.add(p)
  for (const s of [-1, 1]) { const r = new T.Group(); caja(r, 0.12, 0.12, 4, M('#c8a070', { tex: 'wood' }), 0, 0, 0); caja(r, 0.12, 0.6, 0.8, M('#c8a070', { tex: 'wood' }), 0, -0.3, -2); r.position.set(s * 1.5, 0.9, 0); r.rotation.set(0.5, s * 0.25, s * 0.5); g.add(r) }
  return g
}

const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric', 'sand', 'mud'])
    const S = { scene, L: luces(scene), LA: lago() }
    const fa = faro(); S.faro = fa.g; S.faro.position.set(F[0], 0, F[1]); S.lampara = (k, u = 0) => fa.ver(k, S.t)
    S.LA.agua.material.color.set('#2f5f7a')
    S.bote = lancha()
    S.nb = neblina(34, 40)
    const wear = [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    const O = {
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear },
      abuelo: { name: 'abuelo', skin: '#d8a878', skinKeep: true, body: 'old', scale: 0.95, hair: { style: 'bald' }, top: { kind: 'sweater', color: '#2f5aa8', inner: '#d8d8dc' }, pants: { kind: 'plain', color: '#3a3340' }, wear: [['moustache', '#e8e8ea'], ['cap', '#1f2a44']] },
      hijo: { name: 'hijo', skin: '#d8a878', skinKeep: true, hair: { style: 'swept', color: '#3a2418' }, top: { kind: 'jacket', color: '#e8b030' }, pants: { kind: 'jeans', color: '#2e3a52' } },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.k = libres.slice(6, 10).map((q) => { const c = someone(q); c.root.scale.setScalar(0.72); return c })
    S.todos = [S.sticky, S.abuelo, S.hijo, ...S.k]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    S.cosas = [S.LA.root, S.faro, S.bote, S.nb.root]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.frente = null; S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT; S.lampara(0)
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40)
    const nb = typeof q.toma.niebla === 'function' ? q.toma.niebla(q.u) : q.toma.niebla
    if (nb) S.nb.flota(S.t, new T.Color(S.luz.niebla[0]).lerp(new T.Color('#c8d4ec'), 0.45), nb, [m[0], 0, m[2]])
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { ctx, W, H } = env
    if (env.globalT < 1.9) {   // gancho: dos palabras grandes, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.6 ? (1.9 - env.globalT) / 0.3 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.11)}px "Lilita One"`
      for (const [t, y, col] of [['EL LOCO', -W * 0.07, '#ffffff'], ['DEL FARO', W * 0.07, '#ffd23a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
