// Capítulo 23: EN ESTE PUEBLO TE DAN SOLO 3 PALABRAS CADA MAÑANA… Y STICKY GASTÓ DOS (motor de cine, ver cine/nucleo.js)
// Regla visible: el letrero de cada puerta dice cuántas palabras te quedan hoy; si se acaban, la boca se cierra.
// Sticky gasta una en un «¡Auch!» y otra en un «Hola» a Mía. Guarda la última y la usa para salvar a un niño del camión
// del pan. Al día siguiente su letrero dice 4: Mía le regaló una de las suyas. Corte seco: Mía, callada y sonriendo.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { pan } from '../cine/utileria.js'
import { banca } from '../cine/tejido.js'
import { puesto } from '../cine/sombra.js'
import { letrero } from '../cine/lugares.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', STK = '#ffd23a'
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const corre = (c, x, z0, v, t, giro, f) => { anda(c, x, z0, v, t, giro, f); c.walk(t * v * 2.4, 48) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const chista = (c, k = 1) => c.pose({ armR: [136 * k, -30 * k], armL: [0, 5] })
const tapa = (c) => c.pose({ armR: [140, -34], armL: [140, 34] })       // las dos manos en la boca
const grita = (c, u, f = 'grito') => { cara(c, f, { habla: 0.7 + 0.3 * Math.abs(Math.sin(u * 14)) }); c.pose({ armL: [160 + Math.sin(u * 12) * 14, -30], armR: [160 + Math.cos(u * 12) * 14, -30] }) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })
const sube = (u, a, d = 0.8) => suave((u - a) / d)

// la puerta de Sticky: letrero en [-10.6, 0, -8], mirando a la calle (+x)
const PX = -10.6, PZ = -8
const CALLE = (S) => { S.C.root.visible = true; S.extras.visible = true }
const cartel = (S, n) => { for (const k in S.cart) S.cart[k].visible = k === String(n) }
// la plaza a las seis: vecinos (x, z, giro)
const VEC = [[-5, 1, 40], [-3, -2.6, 30], [-6.6, 4.4, 60], [-1.6, -4.4, 10], [-7.4, -1, 70], [-4.4, 7, 80]]
const vecinos = (S, f, u, fn) => VEC.forEach(([x, z, g], i) => { pon(S.v[i], x, z, g, f); if (fn) fn(S.v[i], u + i * 0.7) })
// el camión del pan baja por el carril x = 4 (de -z a +z)
const CX = 4.2
const camion = (S, z) => { S.camion.visible = true; S.camion.position.set(CX, 0, z); for (const r of S.ruedas) r.rotation.x = z * 0.9 }
const pelota = (S, x, z, giro = 0) => { S.pelota.visible = true; S.pelota.position.set(x, 0.55, z); S.pelota.rotation.z = -giro }

const lineas = [
  { color: NAR, tomas: [   // En este pueblo te dan solo tres palabras cada mañana. Y yo ya gasté dos.
    { luz: 'dia', alcance: 30, cam: { de: [5.6, 5.2, -5.0], a: [4.6, 5.2, -5.2], mira: [-10, 4.4, -7.9], fov: 46 }, sfx: [{ s: 'campana', gain: -12 }],
      haz(S, u) { CALLE(S); cartel(S, 1); pon(S.sticky, -8.8, -4.2, 90, 'sospecha'); cabeza(S.sticky, 0, -40) } },
    { on: 'gasté', luz: 'dia', alcance: 30, cam: { de: [-5.4, 5.4, -1.2], a: [-5.7, 5.4, -1.4], mira: [-9.6, 5.2, -3.2], fov: 38 }, sfx: [{ s: 'ding', gain: -12 }],
      haz(S, u) { CALLE(S); cartel(S, 1); pon(S.sticky, -9.6, -3.2, 70, 'falsa'); S.sticky.pose({ armR: [70, -10] }) } }] },
  { color: NAR, tomas: [   // Cada mañana, el letrero de tu puerta te dice cuántas tienes.
    { luz: 'dia', alcance: 40, cam: { de: [2, 4.6, 2], a: [1.4, 4.8, 1.2], mira: [PX, 4.4, PZ], fov: 44 },
      haz(S, u) { CALLE(S); cartel(S, 3); anda(S.sticky, -8, -1.4, 0.7, u * 2, 20, 'normal'); pon(S.v[0], -6, -16, 20, 'feliz'); pon(S.v[1], 6, -20, -30, 'normal') } },
    { on: 'cuántas', luz: 'dia', alcance: 30, cam: { de: [-7.6, 5.6, -6.6], a: [-7.9, 5.6, -6.9], mira: [PX, 5.6, PZ], fov: 30 }, sfx: [{ s: 'pop_drive', gain: -12 }],
      haz(S, u) { CALLE(S); cartel(S, 3) } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie dice buenos días. Dicen: días.
    { luz: 'dia', alcance: 40, cam: { de: [5.4, 4.4, 9], a: [4.8, 4.4, 8.2], mira: [0, 4, 1], fov: 44 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); anda(S.v[0], -4, 1.2, 1.1, u * 2.4, 90, 'normal'); anda(S.v[1], 4, 0, 1.1, u * 2.4, -90, 'normal'); pon(S.panadero, -6, -10, 20, 'feliz') } },
    { on: 'Dicen', luz: 'dia', alcance: 40, cam: { de: [0, 5.0, 8.4], a: [0, 5.0, 8.0], mira: [0, 4.6, 0.6], fov: 40 }, sfx: [{ s: 'pop_drive', gain: -10 }],
      haz(S, u, p, env) { CALLE(S); pon(S.v[0], -1.2, 1.2, 70, 'feliz'); pon(S.v[1], 1.2, 0, -110, 'feliz'); habla(S.v[0], 'feliz', env, u); S.v[0].pose({ armR: [120, -10] }); cabeza(S.v[1], 10 * Math.sin(u * 6), 0) } }] },
  { color: NAR, tomas: [   // El panadero solo dice precios.
    { luz: 'dia', alcance: 40, cam: { de: [4.4, 5.0, -3.6], a: [4.0, 5.0, -4.4], mira: [3, 4.6, -11], fov: 42 }, sfx: [{ s: 'ding', t: 0.6, gain: -10 }],
      haz(S, u, p, env) { CALLE(S); pon(S.panadero, 3, -11.6, 0, 'decidido'); habla(S.panadero, 'decidido', env, u); S.panadero.pose({ armR: [150, -10] }); pon(S.v[2], 6.8, -8.8, -120, 'normal') } }] },
  { color: NAR, tomas: [   // Y los novios ahorran toda la semana para decir te quiero el sábado.
    { luz: 'tarde', alcance: 40, cam: { de: [-2, 4.0, 9], a: [-1.6, 4.2, 8.2], mira: [-0.2, 3.6, 2], fov: 42 },
      haz(S, u) { CALLE(S); S.banca.visible = true; sienta(S.v[3], -1.0, 1.55, 2.2, 0, 'normal'); sienta(S.v[4], 0.6, 1.55, 2.2, 0, 'normal'); cabeza(S.v[3], 0, 20); cabeza(S.v[4], 0, -20 * sube(u, 0.3)) } },
    { on: 'quiero', luz: 'tarde', alcance: 40, cam: { de: [0.4, 3.6, 6.4], a: [0.3, 3.6, 6.0], mira: [-0.2, 3.6, 2.2], fov: 34 }, sfx: [{ s: 'awww', gain: -14 }],
      haz(S, u, p, env) { CALLE(S); S.banca.visible = true; sienta(S.v[3], -1.0, 1.55, 2.2, 40, 'feliz'); sienta(S.v[4], 0.6, 1.55, 2.2, -40, 'feliz'); habla(S.v[3], 'feliz', env, u) } }] },
  { color: NAR, tomas: [   // Si gastas la última, la boca se te cierra hasta mañana.
    { luz: 'dia', alcance: 40, cam: { de: [2.2, 5.0, 6.4], a: [2.0, 5.0, 5.8], mira: [0, 4.8, 1], fov: 38 },
      haz(S, u, p, env) { CALLE(S); pon(S.v[5], 0, 1, 20, 'feliz'); habla(S.v[5], 'feliz', env, u); S.v[5].pose({ armR: [100 + Math.sin(u * 8) * 10, 10] }) } },
    { on: 'cierra', luz: 'dia', alcance: 40, cam: { de: [1.0, 5.4, 4.6], a: [0.9, 5.4, 4.4], mira: [0, 5.2, 1], fov: 32 }, sfx: [{ s: 'corte_seco', gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.v[5], 0, 1, 20, 'asombro'); tapa(S.v[5]) } }] },
  { color: NAR, tomas: [   // Pensar es gratis. Por eso yo hablo tanto… por dentro.
    { luz: 'dia', alcance: 40, cam: { de: [3.4, 4.6, 10], a: [3.0, 4.6, 9.0], mira: [0, 4.4, 2], fov: 44 },
      haz(S, u) { CALLE(S); anda(S.sticky, -1.4, 0, 0.6, u * 3.2, 20, 'calma'); vecinos(S, 'normal', u) } },
    { on: 'dentro', luz: 'dia', alcance: 40, cam: { de: [0.6, 5.6, 7.2], a: [0.5, 5.6, 6.9], mira: [0, 5.4, 2.6], fov: 32 }, sfx: [{ s: 'tictac', gain: -14 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0, 2.6, 10, 'sospecha'); cabeza(S.sticky, 0, 20 * Math.sin(u * 3)) } }] },
  { color: NAR, tomas: [   // Esta mañana gasté la primera sin querer.
    { luz: 'dia', alcance: 30, cam: { de: [3.4, 2.8, 10], a: [3.2, 2.9, 9.6], mira: [-1.4, 2.8, 4], fov: 48 }, sfx: [{ s: 'pasos', gain: -10 }],
      haz(S, u) { CALLE(S); S.banca.visible = true; anda(S.sticky, -3.6, 4.2, 1.0, u * 2.2, 90, 'normal') } }] },
  { color: STK, tomas: [   // ¡Auch!
    { luz: 'dia', alcance: 30, cam: { de: [1.8, 4.6, 10], a: [1.7, 4.6, 9.6], mira: [-1.2, 3.8, 4.2], fov: 40 }, sfx: [{ s: 'golpe', gain: -4 }, { s: 'boing', t: 0.2, gain: -12 }],
      haz(S, u, p, env) { CALLE(S); S.banca.visible = true; pon(S.sticky, -1.2, 4.2, 40, 'grito', Math.abs(Math.sin(u * 9)) * 0.5); habla(S.sticky, 'grito', env, u); S.sticky.pose({ legL: [-70], armL: [60, -20], armR: [120, -30], torso: [12, 0, 0] }) } }] },
  { color: NAR, tomas: [   // Y la segunda se la di a Mía, la chica nueva.
    { luz: 'dia', alcance: 40, cam: { de: [5.6, 4.4, 9.4], a: [5.0, 4.4, 8.8], mira: [0.4, 3.8, 2.4], fov: 46 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -0.8, 2, 60, 'normal'); anda(S.mia, 4.0, 4.4, 0.9, Math.min(u * 2.4, 2), -110, 'feliz') } }] },
  { color: STK, tomas: [   // Hola.
    { luz: 'dia', alcance: 30, cam: { de: [1.4, 5.0, 5.8], a: [1.3, 5.0, 5.6], mira: [-0.8, 5.0, 2], fov: 34 }, sfx: [{ s: 'ding', t: 0.1, gain: -12 }],
      haz(S, u, p, env) { CALLE(S); pon(S.sticky, -0.8, 2, 60, 'feliz'); habla(S.sticky, 'feliz', env, u); S.sticky.pose({ armR: [150 + Math.sin(u * 14) * 12, -20] }) } }] },
  { color: NAR, tomas: [   // Ella me sonrió. Pero no me contestó. Guarda las suyas para algo importante.
    { luz: 'dia', alcance: 30, cam: { de: [-1.8, 4.4, 6.4], a: [-1.6, 4.4, 6.0], mira: [1.4, 3.9, 2.8], fov: 36 },
      haz(S, u) { CALLE(S); pon(S.mia, 1.4, 2.8, -60, 'feliz'); S.mia.pose({ armR: [100 + Math.sin(u * 10) * 10, 20] }); pon(S.sticky, -0.8, 2, 60, 'feliz') } },
    { on: 'Guarda', luz: 'dia', alcance: 30, cam: { de: [-1.0, 4.2, 5.6], a: [-0.9, 4.2, 5.4], mira: [1.4, 4.0, 2.8], fov: 32 }, sfx: [{ s: 'chist', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.mia, 1.4, 2.8, -60, 'feliz'); chista(S.mia, sube(u, 0.05, 0.3)) } }] },
  { color: NAR, tomas: [   // Me quedaba una. Y la estaba guardando.
    { luz: 'tarde', alcance: 40, cam: { de: [0.8, 5.4, 6.8], a: [0.7, 5.4, 6.4], mira: [0, 5.2, 2], fov: 34 }, sfx: [{ s: 'reloj_tictac', gain: -12 }],
      haz(S, u) { CALLE(S); pon(S.sticky, 0, 2, 10, 'decidido'); chista(S.sticky, 1) } }] },
  { color: NAR, tomas: [   // A las seis, en la plaza, un niño corría detrás de su pelota.
    { luz: 'tarde', alcance: 50, cam: { de: [-1, 4.4, 16], a: [-1.4, 4.6, 15], mira: [-4, 2.6, 5], fov: 50 }, sfx: [{ s: 'campana', gain: -14 }],
      haz(S, u) { CALLE(S); pelota(S, -6 + u * 4, 5, u * 9); corre(S.k[0], -8.4, 5, 2.6, u * 1.5, 90, 'feliz'); pon(S.mia, -6.4, 10.6, 120, 'feliz'); pon(S.sticky, -8, 9, 100, 'normal') } },
    { on: 'pelota', luz: 'tarde', alcance: 30, cam: { de: [0.6, 1.4, 8], a: [0.8, 1.4, 7.4], mira: [-1, 1, 5], fov: 46 }, sfx: [{ s: 'boing', gain: -12 }],
      haz(S, u) { CALLE(S); pelota(S, -1.6 + u * 2.4, 5, u * 9); corre(S.k[0], -4.6, 5, 2.6, u * 1.2, 90, 'feliz') } }] },
  { color: NAR, tomas: [   // Directo a la calle. Y el camión del pan venía bajando, sin frenos.
    { luz: 'tarde', alcance: 60, cam: { de: [-1, 3.2, 12], a: [-0.6, 3.4, 11], mira: [3, 2.4, -20], fov: 44 }, sfx: [{ s: 'riser', gain: -10 }],
      haz(S, u) { CALLE(S); pelota(S, 1.4 + u * 1.4, 5, u * 9); corre(S.k[0], -1.6, 5, 2.4, u, 90, 'feliz'); camion(S, -70 + u * 18) } },
    { on: 'camión', luz: 'tarde', alcance: 50, cam: { de: [8.6, 3.2, -14], a: [8.2, 3.4, -15], mira: [CX, 3, -40], fov: 40 }, sfx: [{ s: 'viento', gain: -8 }],
      haz(S, u) { CALLE(S); camion(S, -48 + u * 14) } },
    { on: 'frenos', luz: 'tarde', alcance: 40, cam: { de: [6.6, 4.2, -12], a: [6.4, 4.2, -12.6], mira: [CX, 4, -30], fov: 34 }, sfx: [{ s: 'sirena', gain: -16 }],
      haz(S, u) { CALLE(S); camion(S, -32 + u * 6); S.chofer.root.visible = true; cara(S.chofer, 'terror') } }] },
  { color: NAR, tomas: [   // Todos lo vieron. Pero a esa hora, ya nadie tenía palabras.
    { luz: 'tarde', alcance: 40, cam: { de: [3.4, 4.6, 6.6], a: [3.0, 4.6, 6.0], mira: [-4, 4.2, 1], fov: 46 }, sfx: [{ s: 'latido', gain: -8 }],
      haz(S, u) { CALLE(S); vecinos(S, 'terror', u); pon(S.mia, -2.4, 6, 120, 'terror'); pon(S.panadero, -7, 6, 110, 'terror') } },
    { on: 'nadie', luz: 'tarde', alcance: 40, cam: { de: [-1.6, 5.2, 4.8], a: [-1.8, 5.2, 4.4], mira: [-5, 5, 1], fov: 34 },
      haz(S, u) { CALLE(S); vecinos(S, 'miedo', u, (c) => tapa(c)) } }] },
  { color: NAR, tomas: [   // Gritaban sin sonido.
    { luz: 'tarde', alcance: 40, cam: { de: [1.6, 4.4, 5.4], a: [1.2, 4.4, 5.0], mira: [-5, 4.6, 2], fov: 40 }, sfx: [{ s: 'latido', gain: -6 }],
      haz(S, u) { CALLE(S); vecinos(S, 'grito', u, (c, w) => grita(c, w)); pon(S.panadero, -7, 6, 110, 'grito'); grita(S.panadero, u) } }] },
  { color: NAR, tomas: [   // Mía también. Ya no le quedaba ninguna.
    { luz: 'tarde', alcance: 30, cam: { de: [0.4, 4.0, 8.6], a: [0.2, 4.0, 8.2], mira: [-2.4, 3.8, 6], fov: 34 }, sfx: [{ s: 'latido', gain: -6 }],
      haz(S, u) { CALLE(S); pon(S.mia, -2.4, 6, 110, 'llanto'); grita(S.mia, u, 'llanto') } }] },
  { color: NAR, tomas: [   // Pero yo tenía una.
    { luz: 'tarde', alcance: 30, cam: { de: [-3.0, 5.2, 9.8], a: [-3.3, 5.2, 9.7], mira: [-8, 5.0, 9], fov: 38 }, sfx: [{ s: 'latido', gain: -4 }, { s: 'riser', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.sticky, -8, 9, 100, 'decidido') } }] },
  { color: STK, tomas: [   // ¡ALTO!
    { luz: 'tarde', alcance: 40, cam: { de: [-2.4, 3.4, 10.4], a: [-2.7, 3.5, 10.2], mira: [-7.8, 5.0, 9], fov: 46 }, sfx: [{ s: 'golpe', gain: -4 }, { s: 'whoosh_drive', t: 0.1, gain: -8 }],
      haz(S, u, p, env) { CALLE(S); pon(S.sticky, -8, 9, 100, 'grito'); habla(S.sticky, 'grito', env, u); S.sticky.pose({ armR: [155, -25], armL: [155, 25], torso: [-8, 0, 0] }) } }] },
  { color: NAR, tomas: [   // El niño frenó en seco. El camión le pasó rozando la nariz.
    { luz: 'tarde', alcance: 50, cam: { de: [-4, 3.2, 12], a: [-3.8, 3.2, 11.4], mira: [1.6, 2.4, 5], fov: 44 }, sfx: [{ s: 'corte_seco', gain: -10 }],
      haz(S, u) { CALLE(S); pon(S.k[0], 1.6, 5, 90, 'asombro'); S.k[0].pose({ torso: [-10, 0, 0], armL: [40, -30], armR: [40, -30] }); pelota(S, 2.8, 5, 0); camion(S, -40 + u * 30) } },
    { on: 'camión', luz: 'tarde', alcance: 30, cam: { de: [-2.8, 3.4, 7.6], a: [-2.7, 3.4, 7.4], mira: [2.4, 3.0, 4], fov: 46 }, sfx: [{ s: 'whoosh_drive', t: 0.2, gain: -2 }, { s: 'viento', gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.k[0], 1.6, 5, -90, 'asombro'); camion(S, -14 + u * 44) } }] },
  { color: NAR, tomas: [   // Esa noche no pude decir gracias. Ni buenas noches. Nada.
    { luz: 'noche', alcance: 40, cam: { de: [3.6, 4.6, 8], a: [3.2, 4.6, 7.4], mira: [0, 4.2, 2], fov: 42 }, sfx: [{ s: 'triste', gain: -16 }],
      haz(S, u) { CALLE(S); pon(S.v[2], 1.6, 1.6, -110, 'llanto'); S.v[2].pose({ armL: [150, -30], armR: [150, -30] }); pon(S.k[0], 1.0, 2.6, -110, 'triste'); pon(S.sticky, -1.4, 2, 70, 'triste') } },
    { on: 'Nada', luz: 'noche', alcance: 40, cam: { de: [0.4, 5.4, 6.4], a: [0.3, 5.4, 6.0], mira: [-1.4, 5.2, 2], fov: 32 },
      haz(S, u) { CALLE(S); pon(S.sticky, -1.4, 2, 40, 'triste'); chista(S.sticky, 1) } }] },
  { color: NAR, tomas: [   // Pero a la mañana siguiente, el letrero de mi puerta decía: cuatro.
    { luz: 'dia', alcance: 30, cam: { de: [-2.2, 5.0, -1.6], a: [-2.6, 5.0, -2.0], mira: [-9.6, 4.6, -6.4], fov: 46 }, sfx: [{ s: 'campana', gain: -12 }],
      haz(S, u) { CALLE(S); cartel(S, 1); pon(S.sticky, -9.6, -3.2, 150, 'normal'); cabeza(S.sticky, 0, -50 * sube(u, 0.3)) } },
    { on: 'cuatro', luz: 'dia', alcance: 30, cam: { de: [-7.6, 5.6, -6.6], a: [-7.8, 5.6, -6.8], mira: [PX, 5.6, PZ], fov: 30 }, sfx: [{ s: 'revelacion', gain: -8 }],
      haz(S, u) { CALLE(S); cartel(S, 4) } }] },
  { color: NAR, tomas: [   // Alguien me había regalado una.
    { luz: 'dia', alcance: 30, cam: { de: [-4.8, 5.4, -0.6], a: [-5.0, 5.4, -0.8], mira: [-9.6, 5.0, -3.4], fov: 42 },
      haz(S, u) { CALLE(S); cartel(S, 4); pon(S.sticky, -9.6, -3.2, 70, u < 0.4 ? 'asombro' : 'feliz'); cabeza(S.sticky, 0, -30 + 30 * sube(u, 0.4)) } }] },
  { color: NAR, tomas: [   // Mía no dijo nada en todo el día. Solo sonreía.   (corte seco)
    { luz: 'dia', alcance: 30, cam: { de: [3.8, 4.4, 6.4], a: [3.6, 4.4, 6.0], mira: [1.4, 4.0, 2.8], fov: 34 },
      haz(S, u) { CALLE(S); pon(S.mia, 1.4, 2.8, 30, 'feliz'); chista(S.mia, 1) } }] },
]

const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }
// palabras que le quedan a Sticky en cada línea (null = no se muestra)
const QUEDAN = [1, null, null, null, null, null, null, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 4, 4, null]

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle() }
    S.extras = new T.Group()
    // la puerta de Sticky: marco, puerta y un letrero por cada número
    caja(S.extras, 0.4, 6, 4, M('#3a2a20', { tex: 'wood' }), PX - 1.4, 0, PZ - 3.2); caja(S.extras, 0.3, 5.4, 2.8, M('#7a3a2a', { tex: 'wood' }), PX - 1.2, 0, PZ - 3.2)
    S.cart = {}; for (const n of [1, 3, 4]) { const l = letrero(`HOY: ${n}`, 4.2, 1.6, '#fff6e0', n === 4 ? '#2a8a3a' : '#b8261c'); l.position.set(PX, 0, PZ); l.rotation.y = Math.PI / 2; S.extras.add(l); S.cart[n] = l }
    // panadería
    const pu = puesto('#e8a040'); pu.position.set(3, 0, -12.4); S.extras.add(pu); for (let i = 0; i < 5; i++) { const p = pan(0.7); p.position.set(1.4 + i * 0.8, 3.1, -10.6); S.extras.add(p) }
    S.banca = banca(5); S.banca.position.set(-0.2, 0, 2.2)
    // camión del pan: cabina roja, caja crema con «PAN», cuatro ruedas
    S.camion = new T.Group(); { const g = S.camion; caja(g, 3.6, 3.4, 3, M('#c8261c', { metal: 0.3, rug: 0.4 }), 0, 0.9, 4.2); caja(g, 3.2, 1.3, 0.1, M('#9fd0ff', { metal: 0.2, rug: 0.1 }), 0, 2.9, 5.75)
      caja(g, 3.8, 4.6, 7, M('#f2e6cc', { rug: 0.8 }), 0, 0.9, -1.2); const l = letrero('PAN', 5, 1.6, '#f2e6cc', '#c8261c'); l.children.slice(0, 3).forEach((o) => (o.visible = false)); l.rotation.y = Math.PI / 2; l.position.set(1.95, 0.4, -1.2); g.add(l)
      for (const s of [-1, 1]) caja(g, 0.5, 0.4, 0.2, M('#ffe08a', { luz: '#ffd060', k: 2 }), s * 1.3, 1.6, 5.75)
      S.ruedas = []; for (const [x, z] of [[-1.8, 4.2], [1.8, 4.2], [-1.8, -3.4], [1.8, -3.4]]) { const r = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.6, 18), M('#1a1a1e', { rug: 0.9 })); r.rotation.order = 'ZXY'; r.rotation.z = Math.PI / 2; r.position.set(x, 0.9, z); g.add(r); S.ruedas.push(r) } }
    S.pelota = new T.Mesh(new T.SphereGeometry(0.55, 20, 14), M('#e83a3a', { rug: 0.35 }))
    // reparto
    const wear = [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']]
    const O = {
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear },
      mia: { name: 'mia', skin: '#d9a679', skinKeep: true, body: 'girl', scale: 0.88, hair: { style: 'long', color: '#2a1a14' }, top: { kind: 'hoodie', color: '#e85a8a' }, pants: { kind: 'jeans', color: '#2e3a52', shoes: 'sneakers' }, lashes: true },
      panadero: { name: 'panadero', skin: '#e8b888', skinKeep: true, body: 'chubby', hair: { style: 'swept', color: '#3a2418' }, top: { kind: 'chef', color: '#f4f4f4' }, pants: { kind: 'plain', color: '#3a3a44' } },
      chofer: { name: 'chofer', skin: '#c98d62', skinKeep: true, hair: { style: 'none' }, top: { kind: 'jacket', color: '#2a4a8a' }, pants: { kind: 'plain', color: '#1f2a44' }, wear: [['cap', '#c8261c']] },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    S.camion.add(S.chofer.root)
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 6).map((q) => someone(q)); S.k = libres.slice(6, 8).map((q) => { const c = someone(q); c.root.scale.setScalar(0.62); return c })
    S.todos = [S.sticky, S.mia, S.panadero, ...S.v, ...S.k]; for (const c of [...S.todos, S.chofer]) c.root.traverse((o) => o.isMesh && (o.castShadow = false))
    for (const c of S.todos) scene.add(c.root)
    S.cosas = [S.C.root, S.extras, S.banca, S.camion, S.pelota]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.chofer.root.visible = false; S.chofer.root.position.set(-0.8, 1.6, 4.4); S.chofer.root.scale.setScalar(0.8)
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
    const txt = (t, x, y, px, col, lw = 0.02) => { ctx.font = `${Math.round(px)}px "Lilita One"`; ctx.lineWidth = W * lw; ctx.strokeStyle = '#000'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y) }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    if (env.globalT < 1.9) {   // gancho: el cartel con 1, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.6 ? (1.9 - env.globalT) / 0.3 : 1, z = 1.18 - 0.18 * k
      ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z)
      txt('PALABRAS DE HOY:', 0, -W * 0.07, W * 0.095, '#ffffff'); txt('1', 0, W * 0.1, W * 0.2, '#ffd23a', 0.026)
    } else {   // contador de palabras de Sticky, arriba
      const n = QUEDAN[env.index]
      if (n != null) { const y = H * 0.12, col = n === 0 ? '#ff5a4a' : n === 4 ? '#5ad86a' : '#ffd23a'; txt(`PALABRAS: ${n}`, W / 2, y, W * 0.075, col) }
      if (env.index === 19) { const k = Math.min(1, env.raw / 0.1); ctx.translate(W / 2, H * 0.32); ctx.scale(1.3 - 0.3 * k, 1.3 - 0.3 * k); txt('¡ALTO!', 0, 0, W * 0.2, '#ff5a4a', 0.03) }
    }
    ctx.restore()
    subtitulo(env, lineas[env.index].color)
  },
}
