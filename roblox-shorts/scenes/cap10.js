// Capítulo 10: NUNCA LE DIGAS LA HORA!!! (motor de cine, ver cine/nucleo.js)
import { setThree, Classic, someone, loadFonts } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, mez, mez3 } from '../cine/nucleo.js'
import { relojero } from '../cine/relojero.js'
import { calle } from '../cine/calle.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', RJ = '#ff7a2e'
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = giro * Math.PI / 180; cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.18 + 0.4 * Math.abs(Math.sin((env.raw - w.start) * 11)) : 0.02 }
const vecinos = (S, t, f = 'falsa') => { anda(S.v[0], 9.2, -4, 3.2, t, 0, f); anda(S.v[1], -9.4, 16, 2.8, t, 180, f, 2); anda(S.v[2], 8.9, -24, 3, t, 0, f, 1); anda(S.v[3], 9.8, 26, 2.6, t, 180, f, 3); anda(S.v[4], -9.2, -16, 3.1, t, 0, f, 4) }

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, nunca le digas la hora.
    { luz: 'dia', alcance: 75, cam: { de: [-8, 40, 86], a: [-3, 15, 48], mira: [0, 16, -40], miraA: [0, 12, -12], fov: 46, lineal: 1 }, sfx: 'whoosh_drive',
      haz(S, u) { vecinos(S, u); S.R.pon({ pos: [1, 0, -14 + u * 2.2], cabeza: [1.6, 19.5, -9 + u * 2.2], mira: [-4, 2, 18], t: u, paso: u * 2.6 }) } },
    { on: 'nunca', luz: 'dia', cam: { de: [-1.2, 1.3, 21], a: [-1, 1.5, 19], mira: [0.2, 9.6, -2], fov: 58 }, sfx: { s: 'boom_grave', gain: -4 },
      haz(S, u) { vecinos(S, u + 1.2); pon(S.sticky, -2.7, 10, 165, 'miedo'); cabeza(S.sticky, -24, 8); S.R.pon({ pos: [1.2, 0, -7 + u * 1.6], cabeza: [0.9, 17.2, u * 1.6], mira: [-2, 4, 14], t: u + 3, paso: u * 2.6 }) } }] },
  { color: NAR, tomas: [   // Todas las mañanas se agacha, y te pregunta lo mismo.
    { luz: 'dia', cam: { de: [8.5, 5.6, 25], a: [8, 5.2, 23], mira: [-0.5, 9.5, 4], miraA: [-0.3, 6.6, 7], fov: 50 }, sfx: { s: 'puerta', gain: -6 },
      haz(S, u, p) { vecinos(S, u + 2); pon(S.sticky, 0, 11, 150, 'terror'); cabeza(S.sticky, mez(-20, 0, suave(p)), 0); S.R.pon({ pos: [0, 0, -3], cabeza: mez3([0, 17.5, 3], [0, 6, 6.2], suave(p * 1.15)), mira: [0, 4.4, 10], t: u, inclina: 14 * suave(p), manoI: [-4.5, 1.5, 5], manoD: [4.5, 1.5, 5] }) } },
    { on: 'pregunta', luz: 'dia', cam: { de: [0.2, 4.6, 21.5], a: [0.2, 4.6, 20.4], mira: [0, 4.75, 8], fov: 38, foco: 11 },
      haz(S, u) { vecinos(S, u + 4); pon(S.sticky, 0.8, 10, -4, 'terror'); cabeza(S.sticky, 0, 0, 4 * suave(u / 0.7)); S.R.pon({ pos: [-2, 0, -5], cabeza: mez3([-0.8, 14, 6.5], [-0.7, 7.3, 7.4], suave(u / 0.75)), mira: [0.8, 4.2, 15], t: u, inclina: 14, ladeo: mez(0, 14, suave(u / 0.9)) }) } }] },
  { color: RJ, tomas: [   // ¿Qué hora es?
    { luz: 'dia', cam: { de: [1.9, 6.2, 18.2], a: [1.8, 6.2, 17.2], mira: [-0.1, 5.9, 8], fov: 37, foco: 10.5 }, sfx: 'latido',
      haz(S, u, p, env) { vecinos(S, u + 6); pon(S.sticky, 1.5, 13.4, 196, 'terror'); S.R.pon({ pos: [-1, 0, -5], cabeza: [-0.2, 6.3, 7.6], mira: [1.7, 5.2, 16], t: u + 1, inclina: 14, ladeo: 14, boca: boca(env) }) } }] },
  { color: NAR, tomas: [   // Y tú solo puedes hacer una cosa: sonreír... y seguir caminando.
    { luz: 'dia', cam: { de: [4.6, 4.7, 20], a: [4.2, 4.7, 19], mira: [0.1, 5.2, 8.6], fov: 40 },
      haz(S, u) { vecinos(S, u + 7); pon(S.sticky, 1.45, 10, 14, 'terror'); cabeza(S.sticky, 0, 8); S.R.pon({ pos: [-3, 0, -5], cabeza: [-1.2, 7.2, 7.4], mira: [1.5, 4.7, 10.4], t: u + 2, inclina: 14, ladeo: 8 }) } },
    { on: 'sonreír', luz: 'dia', cam: { de: [1.4, 4.6, 17], a: [1.4, 4.6, 16], mira: [1.2, 4.35, 9], fov: 30, foco: 6.6 },
      haz(S, u) { vecinos(S, u + 8); pon(S.sticky, 1.45, 10, 0, 'falsa'); S.R.pon({ pos: [-3, 0, -5], cabeza: [0.2, 7.0, 6.2], mira: [1.5, 4.0, 13], t: u + 3, inclina: 14, ladeo: 12 }) } },
    { on: 'seguir', luz: 'dia', cam: { de: [1, 3.4, 22], a: [1, 3.6, 25], mira: [0.6, 5.6, 8], miraA: [0.6, 5.4, 12], fov: 46, lineal: 1 }, sfx: { s: 'pasos', gain: -6 },
      haz(S, u) { vecinos(S, u + 9); anda(S.sticky, 1.8, 11, 3, u, 0, 'falsa', 0, 0); S.R.pon({ pos: [-2.4, 0, -4], cabeza: [-1.2, 6.6, 7.5 + u * 2.6], mira: [1.8, 4.6, 12 + u * 3], t: u + 4, inclina: 16, ladeo: -8 }) } }] },
  { color: NAR, tomas: [   // Porque la hora que le digas... es la hora en que viene por ti.
    { luz: 'dia', cam: { de: [0.5, 1.2, 13], a: [0.3, 1.4, 11.4], mira: [0, 11, -2], fov: 60 },
      haz(S, u, p) { S.R.pon({ pos: [0, 0, -3], cabeza: [0.6, 16.6, 3.5], mira: [0, 1.5, 14], t: u, pecho: 0.08 + p * 0.22, ladeo: 8 * p }) } },
    { on: 'es', luz: 'noche', cam: { de: [0, 4.2, 33], a: [0, 4.4, 29], mira: [0, 8, -10], fov: 44, lineal: 1 }, sfx: [{ s: 'campana', gain: -4 }, { s: 'boom_grave', gain: -2 }],
      haz(S, u) { S.R.pon({ pos: [0, 0, -24 + u * 3], cabeza: [0.5, 17.6, -19 + u * 3], mira: [0, 4, 30], t: u, paso: u * 2.8, pecho: 0.9 }) } },
    { on: 'ti', luz: 'noche', cam: { de: [0.3, 5, 20], a: [0.3, 5, 17.5], mira: [0.2, 5.2, 4], fov: 40, frena: 1 }, sfx: 'corte_seco',
      haz(S, u) { S.R.pon({ pos: [0, 0, -6], cabeza: [0.2, 5.6, 8], mira: [0.3, 5, 20], t: u, inclina: 16, boca: suave(u / 0.5) * 0.95, pecho: 0.7 }); S.frente = [3, 9, 17, 9] } }] },
]

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { L: luces(scene), C: calle(), R: relojero() }; scene.add(S.C.root, S.R.root)
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.v = [11, 24, 37, 52, 68].map((s) => someone(s)); S.todos = [S.sticky, ...S.v]; for (const c of S.todos) scene.add(c.root)
    return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    S.R.root.visible = false; S.frente = null; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    S.luz = ponerLuz(S.L, scene, camera, q.toma.luz ?? 'dia', [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) { subtitulo(env, lineas[env.index].color) },
}
