// Capítulo 16: EN ESTE PUEBLO, SI TOCAS EL AGUA DEL LAGO, EL TAPÓN SALE A DEVOLVERTE TU BASURA!!! (motor de cine, ver cine/nucleo.js)
// Reglas del CEO: gancho en el segundo 0 (SFX seco, cámara en movimiento, 4 palabras grandes) y corte seco al final.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, M, caja, azar } from '../cine/nucleo.js'
import { tapon, chico, basura, guanteSuelto, remolinoTx } from '../cine/tapon.js'
import { calle } from '../cine/calle.js'
import { bano } from '../cine/interiores.js'
import { lago, burbuja, fuente } from '../cine/lugares.js'
import { perro } from '../cine/comida.js'
import { rafaga, neblina, lata, botella, anzuelo, cana, megafono, red, bolsa, envoltura, cepillo, charco, pato } from '../cine/utileria.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', RI = '#ffcf7a', AL = '#d8b0ff', TA = '#a8ff8a'
const LX = 700, BX = -700, KX = 1200, FZ = -108   // lago, burbuja del fondo, baño de Sticky; la fuente está en la calle (x 0, z FZ)
const TP = [LX, 0, -16]   // donde se para El Tapón; el muelle va de z 5 a z 31 (piso y 1.1) en x LX
const DY = 1.1
const V3 = (...a) => new T.Vector3(...a)
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'XYZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const sienta = (c, x, y, z, giro, f, e = 1) => { pon(c, x, z, giro, f, y - 2.05 * e); c.pose({ legL: [90], legR: [90] }) }
const agacha = (c, x, y, z, giro, f, k = 1) => { pon(c, x, z, giro, f, y - 1.5 * k); c.pose({ legL: [100 * k], legR: [100 * k], torso: [40 * k, 0, 0] }) }
const bocabajo = (c, x, y, z, giro, f) => { pon(c, x, z, 0, f, y); c.root.rotation.order = 'YXZ'; c.root.rotation.set(Math.PI / 2, giro * Math.PI / 180, 0) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const suelta = (S, o) => { if (o.parent !== S.scene) S.scene.add(o); o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const LAGO = (S, rem = 0, flota = 0) => { S.LA.root.visible = true; S.LA.onda(S.t); S.LA.remolino(S.t, rem, [0, TP[2] + 2], 26); S.flot.forEach((b, i) => { b.visible = flota > 0; b.position.y = -1.6 + Math.sin(S.t * 0.8 + i) * 0.15 }) }
const P = (S, o = {}) => S.P.pon({ t: S.t, pos: TP, mira: S.cam.position.toArray(), luz: 0.5, olor: 0.5, ...o })
const mano = (c, lado = 'R') => { c.root.updateMatrixWorld(true); return c.parts['arm' + lado].localToWorld(V3(0, -1.9, 0)) }
// el guante suelto (gS): sale del agua con los dedos hacia arriba y la palma hacia +z; e = escala
const guanteS = (S, [x, y, z], abre, e = 1, giro = 0, tumba = 0) => { const g = S.gS.root; g.visible = true; g.position.set(x, y, z); g.rotation.set(-Math.PI / 2 + tumba, giro * Math.PI / 180, 0, 'YXZ'); g.scale.setScalar(e); S.gS.abre(abre, S.t) }
// latas que salen de "de" y caen en "a", una por una (u: segundos de la toma)
const escupe = (S, u, de, a, n = 8, dur = 0.55, gap = 0.16, alto = 7) => S.latas.forEach((o, i) => {
  if (i >= n) return; const k = cl((u - i * gap) / dur); if (k <= 0) return; suelta(S, o)
  const ax = a[0] + ((i % 3) - 1) * 0.6, az = a[2] + (Math.floor(i / 3) - 1) * 0.5
  o.position.set(mez(de[0], ax, k), k >= 1 ? a[1] + 0.19 : mez(de[1], a[1], k * k) + Math.sin(k * Math.PI) * alto * 0.3, mez(de[2], az, k)); o.rotation.set(k * 8 + i, i * 1.3, k >= 1 ? Math.PI / 2 : k * 6)
})
// algo que vuela en arco de "de" a "a"
const arco = (S, o, k, de, a, alto = 3, gira = 6) => { suelta(S, o); const q = cl(k); o.position.set(mez(de[0], a[0], q), mez(de[1], a[1], q) + Math.sin(q * Math.PI) * alto, mez(de[2], a[2], q)); o.rotation.set(q * gira, q * gira * 0.6, 0); o.visible = k > 0 && k < 1.02 }
// anillo de onda en el agua
const onda = (S, [x, z], k, R = 3, y = 0.16) => { const o = S.onda; o.visible = k > 0 && k < 1; o.position.set(x, y, z); o.scale.setScalar(0.2 + R * k); o.material.opacity = (1 - k) * 0.8 }
// burbujas que suben y revientan alrededor de [x, z]
const burbujas = (S, [x, z], k, R = 1.6, y = 0.2) => { S.bur.visible = k > 0; const r = azar(4), m = new T.Matrix4(); for (let i = 0; i < 40; i++) { const a = r() * 6.3, d = r() * R, f = r() * 3, s = k * (0.05 + r() * 0.13) * (0.6 + 0.4 * Math.sin(S.t * 6 + f)) * (((S.t * (1 + r()) + f) % 1) < 0.85 ? 1 : 0); m.compose(V3(x + Math.cos(a) * d, y, z + Math.sin(a) * d), new T.Quaternion(), V3(s, s * 0.6, s)); S.bur.setMatrixAt(i, m) } S.bur.instanceMatrix.needsUpdate = true }
// salpicadura
const salpica = (S, u, de, f = 10) => S.spl.sopla(u, de, [0, 1, 0], f, '#dff2f4')
// mechones de pelo mojado: salen de "de" y se enredan alrededor de [x, y, z] (k 0..1)
const enreda = (S, de, [x, y, z], k) => S.mech.forEach((o, i) => {
  o.visible = k > 0.01; if (!o.visible) return; const a0 = i / S.mech.length * 6.283, p = [V3(...de).add(V3((i - 3) * 1.6, 0, 0))]
  p.push(V3(mez(de[0], x, 0.5) + (i - 3) * 0.8, mez(de[1], y, 0.5) - 6, mez(de[2], z, 0.5) + 2))
  for (let j = 0; j <= 10; j++) { const a = a0 + j * 0.95, h = y + 0.6 + j * 0.42; p.push(V3(x + Math.cos(a) * 1.15, h, z + Math.sin(a) * 1.15)) }
  o.geometry.dispose(); o.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, 0.16, 6); o.geometry.setDrawRange(0, Math.floor(o.geometry.index.count * cl(k) / 6) * 6)
})
// el dedo de hule del lavabo: sale k (0..1), se inclina hacia la cámara con ofrece (0..1)
const dedo = (S, k, ofrece = 0, envolt = 0) => { const D = S.dedo; D.visible = k > 0; const [x, y, z] = S.BA.coladera; D.position.set(KX + x, y - 1.3 + 1.6 * k, z); D.rotation.set(ofrece * 0.7, 0, Math.sin(S.t * 2.2) * 0.12); D.punta.rotation.x = 0.4 + ofrece * 0.5 + Math.sin(S.t * 3) * 0.08; S.env.visible = envolt > 0 }
const tarde = { luz: 'tarde', alcance: 90 }, noche = { luz: 'noche', alcance: 90, niebla: 0.4 }, dia = { luz: 'dia', alcance: 90 }, fondo = { luz: 'interior_azul', alcance: 46 }, bano_ = { luz: 'interior', alcance: 26 }
const recuerdo = { luz: 'recuerdo', alcance: 90 }
// Don Rigo en el muelle con su caña: giro 180 = mira al lago
const rigoPesca = (S, f = 'normal', giro = 180) => { sienta(S.rigo, LX, DY + 1.3, 7.4, giro, f); S.hielera.visible = true; S.hielera.position.set(LX, DY, 7.4); lleva(S.rigo, 'R', S.cana, -1.5, 0.3); S.rigo.pose({ armR: [70, -10], armL: [30, 10] }); S.cana.hilo(4) }
// los cuatro que se llevó: chica del celular, señor de traje, niño de la pelota y señora del perro
const cuatro = (S) => [S.chica, S.traje, S.nino, S.senora]

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si tocas el agua del lago... El Tapón sale a devolverte tu basura.
    { ...tarde, cam: { de: [LX + 7, 8, 36], a: [LX + 3, 4.5, 16], mira: [LX, 0, -12], fov: 56, lineal: 1 }, sfx: [{ s: 'corte_seco', t: 0, gain: 0 }, { s: 'desague', t: 0.05, gain: -3 }, { s: 'latido', t: 0.9, gain: -8 }],
      haz(S, u) { LAGO(S, 0.45 + 0.55 * suave(u / 2.4)); burbujas(S, [LX, TP[2] + 6], cl(u / 1.5), 6); onda(S, [LX, 8], (u % 1.2) / 1.2, 6) } },
    { on: 'el', ...tarde, alcance: 120, cam: { de: [LX + 8, 3, 26], a: [LX + 9, 4, 30], mira: [LX, 22, -16], miraA: [LX, 30, -16], fov: 62 }, sfx: [{ s: 'boom_grave', t: 0.05, gain: -2 }, { s: 'chapuzon', t: 0.1, gain: -4 }, { s: 'goteo', t: 0.6, gain: -10 }],
      haz(S, u) { LAGO(S, 1 - suave(u / 0.8)); P(S, { sube: mez(0.35, 1, suave(u / 1.0)), boca: 0.4, abreI: 1, abreD: 1, manoI: [LX - 22, 8, -4], manoD: [LX + 22, 8, -4] }); salpica(S, u, [LX, 0.2, -6], 26) } }] },
  { color: NAR, tomas: [   // Es un gigante hecho de todo lo que el pueblo tiró al lago en cincuenta años.
    { ...tarde, alcance: 130, cam: { de: [LX - 18, 6, 58], a: [LX - 14, 7, 50], mira: [LX, 24, -16], fov: 54 }, sfx: { s: 'goteo', gain: -10 },
      haz(S, u) { LAGO(S); P(S, {}); pon(S.v[0], LX - 1, 26, 180, 'miedo', DY); pon(S.v[1], LX + 1.2, 27, 180, 'miedo', DY) } },
    { on: 'tiro', ...tarde, alcance: 60, cam: { de: [LX + 24, 20, 18], a: [LX + 22, 19, 17], mira: [LX + 6, 18, -4], fov: 40 }, sfx: { s: 'papel', gain: -10 },
      haz(S, u) { LAGO(S); P(S, { ojos: 0.6 }) } }] },
  { color: NAR, tomas: [   // Pelo mojado, latas, llantas, guantes de hule... y una coladera oxidada por cara.
    { ...tarde, alcance: 60, cam: { de: [LX - 24, 46, 20], a: [LX - 22, 45, 19], mira: [LX - 8, 40, -6], fov: 42 }, sfx: { s: 'goteo', gain: -6 },
      haz(S, u) { LAGO(S); P(S, { goteo: 1 }) } },
    { on: 'guantes', ...tarde, alcance: 60, cam: { de: [LX + 3, 3, 20], a: [LX + 3.5, 3.2, 19], mira: [LX + 9, 6, 2], fov: 48 }, sfx: [{ s: 'chapuzon', gain: -8 }, { s: 'boing', t: 0.3, gain: -14 }],
      haz(S, u) { LAGO(S); P(S, {}); guanteS(S, [LX + 9, mez(-10, 1, suave(u / 0.7)), 2], mez(0.1, 1, suave((u - 0.3) / 0.5)), 0.8, -20); salpica(S, u, [LX + 9, 0.2, 2], 9) } },
    { on: 'coladera', ...tarde, alcance: 60, cam: { de: [LX + 3, 40, 18], a: [LX + 2, 39.5, 13], mira: [LX, 39, -2], fov: 44 }, sfx: [{ s: 'desague', gain: -6 }, { s: 'latido', t: 0.4, gain: -8 }],
      haz(S, u) { LAGO(S); P(S, { boca: mez(0.2, 0.8, suave(u / 1.0)), remolino: 0.6, luz: 1 }) } }] },
  { color: NAR, tomas: [   // Primero te escupe tu basura en los pies. Después te jala al fondo.
    { ...tarde, alcance: 70, cam: { de: [LX + 20, 10, 26], a: [LX + 19, 9.5, 25], mira: [LX + 1, 16, 2], fov: 58 }, sfx: [{ s: 'golpe', t: 0.6, gain: -10 }, { s: 'golpe', t: 0.8, gain: -12 }, { s: 'golpe', t: 1.0, gain: -10 }, { s: 'golpe', t: 1.2, gain: -12 }],
      haz(S, u) { LAGO(S); P(S, { boca: 0.9, inclina: 10, lengua: 0.2 }); pon(S.v[2], LX, 7, 180, u < 0.6 ? 'miedo' : 'terror', DY); S.v[2].pose({ armL: [40, 30], armR: [40, -30] }); escupe(S, u - 0.2, [LX, 41, -1], [LX, DY, 7.6], 8, 0.5, 0.12) } },
    { on: 'despues', ...tarde, alcance: 70, cam: { de: [LX - 10, 8, 20], a: [LX - 9, 7, 19], mira: [LX, 4, 4], fov: 52 }, sfx: [{ s: 'augh_grito', t: 0.1, gain: -14 }, { s: 'chapuzon', t: 0.75, gain: -4 }],
      haz(S, u) { LAGO(S); const k = suave((u - 0.35) / 0.8), y = mez(DY, -7, k), z = mez(7, 3, k); pon(S.v[2], LX, z, 180, 'terror', y); S.v[2].pose({ armL: [160, 20], armR: [160, -20] }); P(S, { inclina: 14 }); guanteS(S, [LX, mez(-4, y + 1.5, suave(u / 0.35)), z - 1.4], u < 0.35 ? 1 : 0.2, 0.45, 0, 0.5); escupe(S, 9, [0, 0, 0], [LX, DY, 7.6]); salpica(S, u - 0.9, [LX, 0.3, 3], 12) } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie toca el agua. Ni con un palito.
    { ...dia, cam: { de: [LX - 22, 5, 44], a: [LX - 20, 5, 42], mira: [LX - 8, 2, 26], fov: 50 }, sfx: { s: 'pasos', gain: -12 },
      haz(S, u) { LAGO(S); [S.v[3], S.v[4], S.v[5], S.v[6]].forEach((c, i) => anda(c, LX - 20 + i * 5, 34 + (i % 2) * 2, 2.4, u, 90, 'normal', i)) } },
    { on: 'ni', ...dia, alcance: 40, cam: { de: [LX - 3, 2.6, 26], a: [LX - 3.4, 2.5, 26], mira: [LX - 10.5, 1.2, 25.4], fov: 50 }, sfx: [{ s: 'silbato_juguete', t: 0.5, gain: -12 }],
      haz(S, u) { LAGO(S); const k = suave((u - 0.5) / 0.4); pon(S.nina, LX - 10, mez(26.4, 27.4, k), 180, k > 0.3 ? 'miedo' : 'sospecha'); S.nina.pose({ armR: [mez(70, 40, k), -10], torso: [mez(18, 0, k), 0, 0] }); lleva(S.nina, 'R', S.palo, -1.5, 0.2); S.palo.rotation.x = 0.9
        pon(S.v[7], LX - 11.6, 28.4, 140, 'enojo'); S.v[7].pose({ armR: [80, -30] }) } }] },
  { color: NAR, tomas: [   // Los niños aprenden a nadar en la arena. Y los patos del lago usan botas de hule.
    { ...dia, alcance: 40, cam: { de: [LX - 22, 3.2, 40], a: [LX - 23, 3, 39], mira: [LX - 27, 0.6, 32], fov: 46 }, sfx: { s: 'whoosh_drive', t: 0.3, gain: -14 },
      haz(S, u) { LAGO(S); S.ninos.forEach((c, i) => { bocabajo(c, LX - 31 + i * 4, 0.55, 31 + (i % 2) * 2.5, 180, 'feliz'); const w = S.t * 5 + i; c.pose({ armL: [100 + 70 * Math.sin(w), 20], armR: [100 - 70 * Math.sin(w), -20], legL: [15 * Math.sin(w * 2)], legR: [-15 * Math.sin(w * 2)] }) }) } },
    { on: 'y', ...dia, alcance: 40, cam: { de: [LX + 16, 2.6, 32], a: [LX + 15, 2.4, 31], mira: [LX + 10, 1.2, 25.5], fov: 44 }, sfx: [{ s: 'pato_juguete', t: 0.3, gain: -10 }, { s: 'pasos', t: 0.4, gain: -14 }],
      haz(S, u) { LAGO(S); S.patos.forEach((p, i) => p.pon({ pos: [LX + 6 + i * 2.2 + u * 1.2, 0, 25.5 + (i % 2) * 0.8], giro: 90, t: S.t + i * 0.3 })) } }] },
  { color: NAR, tomas: [   // Pero eso sí: todos siguen tirando cosas al lago. Desde el muelle, sin mirar.
    { ...dia, cam: { de: [LX + 12, 3, 22], a: [LX + 11, 3, 21], mira: [LX, 3, 12], fov: 50 }, sfx: [{ s: 'whoosh_drive', t: 0.5, gain: -12 }, { s: 'chapuzon', t: 1.2, gain: -12 }, { s: 'chapuzon', t: 1.8, gain: -14 }],
      haz(S, u) { LAGO(S); [[S.v[3], 9, S.bolsas[0]], [S.v[4], 14, S.botes[0]], [S.v[5], 19, S.bolsas[1]]].forEach(([c, z, o], i) => { const k = (u - 0.3 - i * 0.45) / 0.7; pon(c, LX + (i - 1) * 0.6, z, 0, 'feliz', DY); c.pose({ armR: [mez(20, 170, suave(k * 2)), -10] }); arco(S, o, k, [LX + (i - 1) * 0.6 - 0.8, 4.4, z], [LX - 3 + i * 3, 0.1, z - 14 - i * 2], 5) }); onda(S, [LX - 3, -5], (u - 1.0) / 1.2, 4) } },
    { on: 'desde', ...dia, alcance: 60, cam: { de: [LX - 16, 10, 2], a: [LX - 14, 9, 4], mira: [LX, 2, 16], fov: 48 }, sfx: [{ s: 'chapuzon', t: 0.4, gain: -12 }],
      haz(S, u) { LAGO(S); [S.v[3], S.v[4], S.v[5], S.v[6]].forEach((c, i) => { const k = (u - i * 0.25) / 0.7; pon(c, LX + (i % 2 ? 0.8 : -0.8), 10 + i * 4, 0, 'normal', DY); c.pose({ armR: [mez(20, 170, suave(k * 2)), -10] }); arco(S, [S.bolsas[0], S.botes[0], S.bolsas[1], S.botes[1]][i], k, [LX + (i % 2 ? 0.8 : -0.8), 4.4, 10 + i * 4], [LX + (i - 1.5) * 4, 0.1, -4 + i], 5) }) } }] },
  { color: NAR, tomas: [   // Sobre todo Don Rigo, el pescador.
    { ...tarde, alcance: 40, cam: { de: [LX - 4.5, 3.8, 2.6], a: [LX - 3.8, 3.6, 3.2], mira: [LX, 3.4, 7.4], fov: 44 }, sfx: { s: 'pasos', gain: -16 },
      haz(S, u) { LAGO(S); rigoPesca(S, 'normal'); cabeza(S.rigo, 0, 30 * suave((u - 0.6) / 0.5)); S.frente = [LX + 3, 5, 3, 3] } }] },
  { color: RI, tomas: [   // ¡El lago es enorme! ¿Quién se va a dar cuenta?
    { ...tarde, alcance: 40, cam: { de: [LX + 1.4, 4.8, 16], a: [LX + 1.3, 4.8, 15], mira: [LX, 4.2, 7.4], fov: 40 },
      haz(S, u, p, env) { LAGO(S); pon(S.rigo, LX, 7.4, 0, 'feliz', DY); dice(S.rigo, 'feliz', env); S.rigo.pose({ armL: [80, 70], armR: [80, -70] }); S.frente = [LX + 1, 6, 11, 5] } },
    { on: 'quien', ...tarde, alcance: 40, cam: { de: [LX + 6, 4.6, 15], a: [LX + 5.6, 4.6, 14.4], mira: [LX, 3.8, 5], fov: 48 }, sfx: [{ s: 'whoosh_drive', t: 0.1, gain: -12 }, { s: 'chapuzon', t: 0.75, gain: -12 }],
      haz(S, u, p, env) { LAGO(S); pon(S.rigo, LX, 7.4, 0, 'feliz', DY); dice(S.rigo, 'feliz', env); const k = suave(u / 0.35); S.rigo.pose({ armR: [mez(30, 170, k), -20], head: [0, 0, 6] }); arco(S, S.latas[0], (u - 0.1) / 0.6, [LX - 0.6, 5, 7.4], [LX - 1, 0.15, -2], 3, 9); onda(S, [LX - 1, -2], (u - 0.7) / 1.2, 3); S.frente = [LX + 2, 6, 10, 5] } }] },
  { color: NAR, tomas: [   // Una tarde se le cayó su anzuelo de la suerte... y metió la mano para sacarlo.
    { ...tarde, alcance: 30, cam: { de: [LX + 3.6, 3.6, 1.0], a: [LX + 3.3, 3.4, 1.3], mira: [LX + 0.4, 1.2, 4.6], fov: 46 }, sfx: [{ s: 'ting', t: 0.6, gain: -10 }, { s: 'chapuzon', t: 1.1, gain: -16 }],
      haz(S, u) { LAGO(S); agacha(S.rigo, LX, DY, 6, 180, 'asombro'); S.rigo.pose({ armR: [60, -10] }); suelta(S, S.anz); const k = cl((u - 0.5) / 0.6); S.anz.position.set(LX + 0.4, mez(2.6, 0.12, k * k), 4.4); S.anz.rotation.set(0, k * 4, k * 2); onda(S, [LX + 0.4, 4.4], (u - 1.1) / 0.8, 1.6) } },
    { on: 'metio', ...tarde, alcance: 30, cam: { de: [LX + 4.5, 3.4, 2.4], a: [LX + 4.1, 3.2, 2.8], mira: [LX, 1.6, 5.6], fov: 46 }, sfx: { s: 'latido', t: 0.4, gain: -10 },
      haz(S, u) { LAGO(S); agacha(S.rigo, LX, DY, 6, 180, 'sospecha'); S.rigo.pose({ torso: [mez(40, 70, suave(u / 0.8)), 0, 0], armR: [mez(40, 10, suave(u / 0.8)), -5] }); S.frente = [LX + 3, 4, 8, 3] } }] },
  { color: NAR, tomas: [   // Solo un dedo.
    { ...tarde, alcance: 30, cam: { de: [LX + 3.2, 3.2, 1.2], a: [LX + 2.8, 3.0, 1.6], mira: [LX + 0.3, 0.6, 4.2], fov: 44, frena: 1 }, sfx: [{ s: 'ting', t: 0.45, gain: -14 }],
      haz(S, u) { LAGO(S); agacha(S.rigo, LX, DY, 6, 180, 'sospecha'); S.rigo.pose({ torso: [70, 0, 0], armR: [10, -5] }); const h = mano(S.rigo); onda(S, [h.x, h.z], (u - 0.45) / 0.9, 2) } }] },
  { color: NAR, tomas: [   // El lago hizo un ruido, como una tina destapándose.
    { ...tarde, alcance: 80, cam: { de: [LX - 7, 5, 16], a: [LX - 6, 5.4, 15], mira: [LX, 0, -12], fov: 52 }, sfx: { s: 'desague', gain: -2 },
      haz(S, u) { LAGO(S, suave(u / 1.4)); agacha(S.rigo, LX, DY, 6, 180, 'miedo', mez(1, 0.3, suave(u / 0.8))) } },
    { on: 'tina', ...tarde, alcance: 80, cam: { de: [LX + 6, 30, 30], a: [LX + 5, 27, 27], mira: [LX, 0, TP[2] + 4], fov: 52 }, sfx: { s: 'burbujeo', gain: -6 },
      haz(S, u) { LAGO(S, 1); burbujas(S, [LX, TP[2] + 2], 1, 10); pon(S.rigo, LX, 6, 180, 'miedo', DY) } }] },
  { color: NAR, tomas: [   // Y salió El Tapón, chorreando lodo, con cien ojos de muñecos perdidos.
    { ...tarde, alcance: 120, cam: { de: [LX + 1.5, 3.2, 12], a: [LX + 1.8, 2.8, 13], mira: [LX, 14, -16], miraA: [LX, 38, -16], fov: 60 }, sfx: [{ s: 'boom_grave', t: 0.05, gain: -2 }, { s: 'chapuzon', t: 0.1, gain: -2 }, { s: 'riser', t: 0.2, gain: -12 }],
      haz(S, u) { LAGO(S, 1 - suave(u / 0.6)); P(S, { sube: mez(0.2, 1, suave(u / 0.9)), boca: 0.5, abreI: 1, abreD: 1 }); salpica(S, u, [LX, 0.2, -4], 28); pon(S.rigo, LX, 6.4, 180, 'terror', DY); S.rigo.pose({ armL: [60, 30], armR: [60, -30], head: [-25, 0, 0] }) } },
    { on: 'chorreando', ...tarde, alcance: 80, cam: { de: [LX + 30, 18, 28], a: [LX + 28, 17, 27], mira: [LX, 24, -12], fov: 46 }, sfx: { s: 'goteo', gain: -4 },
      haz(S, u) { LAGO(S); P(S, { goteo: 1, olor: 1 }) } },
    { on: 'cien', ...tarde, alcance: 60, cam: { de: [LX + 4, 46, 16], a: [LX + 3, 45.4, 14], mira: [LX - 11, 43, -6], fov: 42 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { LAGO(S); P(S, { goteo: 1 }) } }] },
  { color: NAR, tomas: [   // Le escupió en los pies todas sus latas. Una por una.
    { ...tarde, alcance: 70, cam: { de: [LX + 20, 10, 26], a: [LX + 19, 9.5, 25], mira: [LX + 1, 16, 2], fov: 58 }, sfx: [{ s: 'faaah', t: 0.05, gain: -16 }, { s: 'golpe', t: 0.75, gain: -10 }, { s: 'golpe', t: 0.95, gain: -12 }, { s: 'golpe', t: 1.15, gain: -10 }],
      haz(S, u) { LAGO(S); P(S, { boca: 1, inclina: 10, lengua: 0.25 }); pon(S.rigo, LX, 6.4, 180, 'terror', DY); escupe(S, u - 0.2, [LX, 41, -1], [LX, DY, 7.8], 8, 0.55, 0.12) } },
    { on: 'una', ...tarde, alcance: 40, cam: { de: [LX + 1.8, 2.3, 10.5], a: [LX + 1.6, 2.1, 10], mira: [LX, 1.3, 7.2], fov: 44 }, sfx: [{ s: 'golpe', t: 0.1, gain: -8 }, { s: 'golpe', t: 0.45, gain: -9 }, { s: 'golpe', t: 0.8, gain: -8 }],
      haz(S, u) { LAGO(S); pon(S.rigo, LX, 6.4, 180, 'terror', DY); escupe(S, 2 + u * 1.4, [LX, 30, 3], [LX, DY, 7.8], 8, 0.4, 0.35) } }] },
  { color: NAR, tomas: [   // Luego lo enredó con su pelo mojado... y se lo llevó al fondo.
    { ...tarde, alcance: 60, cam: { de: [LX + 5, 4.4, 0.6], a: [LX + 4.6, 4.3, 1.0], mira: [LX, 3.4, 6.4], fov: 50 }, sfx: [{ s: 'papel', gain: -12 }, { s: 'latido', t: 0.3, gain: -8 }],
      haz(S, u) { LAGO(S); P(S, { inclina: 18, boca: 0.4 }); pon(S.rigo, LX, 6.4, 180, 'terror', DY); S.rigo.pose({ armL: [10, 5], armR: [10, -5] }); enreda(S, [LX, 30, -2], [LX, DY, 6.4], suave(u / 1.4)) } },
    { on: 'y', ...tarde, alcance: 110, cam: { de: [LX + 22, 10, 30], a: [LX + 20, 9, 28], mira: [LX, 10, -6], fov: 48 }, sfx: [{ s: 'chapuzon', t: 0.65, gain: -2 }, { s: 'desague', t: 0.7, gain: -8 }],
      haz(S, u) { LAGO(S, suave((u - 0.7) / 0.5)); const k = suave(u / 0.9), y = mez(DY, 12, k) - 26 * suave((u - 0.6) / 0.7), z = mez(6.4, 0, k); pon(S.rigo, LX, z, 180, 'terror', y); S.rigo.pose({ armL: [10, 5], armR: [10, -5] }); enreda(S, [LX, 30 - 26 * suave((u - 0.4) / 0.9), -2], [LX, y, z], 1); P(S, { sube: mez(1, 0.25, suave((u - 0.4) / 0.9)), inclina: 10 }); salpica(S, u - 0.7, [LX, 0.3, -1], 18) } }] },
  { color: NAR, tomas: [   // Esa semana se llevó a cuatro más. Todos habían tocado el agua... y todos tiraban cosas.
    { ...noche, alcance: 50, cam: { de: [LX + 20, 3.4, 33], a: [LX + 19.6, 3.4, 32.4], mira: [LX + 12, 2, 23], fov: 46 }, sfx: [{ s: 'chapuzon', t: 1.0, gain: -10 }],
      haz(S, u) { LAGO(S); pon(S.chica, LX + 12, 24.5, 180, u < 0.9 ? 'normal' : 'terror'); S.chica.pose({ legR: [35], armL: [90, 10], head: [20, 0, 0] }); lleva(S.chica, 'L', S.cel, -1.6, 0.4); guanteS(S, [LX + 12.4, mez(-6, 1.4, suave((u - 0.6) / 0.5)), 22.6], mez(1, 0.3, suave((u - 1.1) / 0.3)), 0.32, 0, 0.6); salpica(S, u - 0.9, [LX + 12.4, 0.2, 22.6], 6); S.frente = [LX + 15, 4, 27, 3, '#bcd0ff'] } },
    { on: 'todos', ...noche, alcance: 50, cam: { de: [LX + 2.4, 4.2, 9], a: [LX + 2.2, 4, 8.4], mira: [LX + 1, 0, 2], fov: 50 }, sfx: { s: 'latido', gain: -8 },
      haz(S, u) { LAGO(S); S.frente = [LX + 2, 4, 6, 6, '#bcd0ff']; S.restos.forEach((o, i) => { o.visible = true; o.position.set(LX - 3 + i * 2.2, 0.15 + Math.sin(S.t * 1.4 + i) * 0.06, 1 + (i % 2) * 2.2); o.rotation.y = S.t * 0.2 + i }) } },
    { on: 'tiraban', ...recuerdo, alcance: 60, cam: { de: [LX + 10, 4, 22], a: [LX + 9.4, 3.8, 21], mira: [LX, 3, 12], fov: 50 }, sfx: { s: 'flashback', gain: -12 },
      haz(S, u) { LAGO(S); cuatro(S).forEach((c, i) => { const k = (u - i * 0.15) / 0.6; pon(c, LX + (i % 2 ? 0.8 : -0.8), 8 + i * 3.6, 0, 'normal', DY); c.pose({ armR: [mez(20, 170, suave(k * 2)), -10] }); arco(S, [S.bolsas[0], S.botes[0], S.bolsas[1], S.latas[1]][i], k, [LX + (i % 2 ? 0.8 : -0.8), 4.4, 8 + i * 3.6], [LX + (i - 1.5) * 4, 0.1, -6 + i], 5) }); S.perro.visible = true; S.perro.position.set(LX - 0.6, DY, 19.6) } }] },
  { color: AL, tomas: [   // ¡Nadie se acerque al lago! ¡Ni a los charcos!
    { ...dia, alcance: 40, cam: { de: [3.6, 4.6, FZ + 13], a: [3.3, 4.6, FZ + 12], mira: [0, 4.4, FZ + 6.2], fov: 44 },
      haz(S, u, p, env) { S.C.root.visible = true; S.fu.root.visible = true; pon(S.alc, 0, FZ + 6.2, 0, 'grito'); dice(S.alc, 'grito', env); S.alc.pose({ armR: [110, -40], armL: [40, 20] }); lleva(S.alc, 'R', S.meg, -1.7, 0.3); S.meg.rotation.x = -1.9; S.frente = [0, 6, FZ + 10, 5] } },
    { on: 'ni', ...dia, alcance: 40, cam: { de: [10, 3, FZ + 40], a: [9.6, 3, FZ + 39], mira: [3, 2, FZ + 31], fov: 52 }, sfx: [{ s: 'boing', t: 0.4, gain: -10 }],
      haz(S, u) { S.C.root.visible = true; S.ch.visible = true; S.ch.position.set(3, 0.03, FZ + 30); const k = cl((u - 0.25) / 0.55); pon(S.v[8], 3, FZ + 33 - u * 2.6, 180, 'miedo', Math.sin(k * Math.PI) * 1.1); S.v[8].walk(u * 4.6, 30); if (k > 0 && k < 1) S.v[8].pose({ legL: [50], legR: [-30], armL: [140, 30], armR: [140, -30] }) } }] },
  { color: NAR, tomas: [   // Pero algo no cuadraba. Así que hice lo prohibido.
    { ...noche, alcance: 50, cam: { de: [LX + 18, 5, 40], a: [LX + 17.6, 5, 39.6], mira: [LX + 7, 3.6, 31.6], fov: 40 }, sfx: { s: 'latido', t: 0.2, gain: -10 },
      haz(S, u) { LAGO(S); pon(S.sticky, LX + 8.4, 32.2, -90, 'sospecha'); cabeza(S.sticky, -4, 0); S.frente = [LX + 11, 6, 37, 6, '#bcd0ff'] } },
    { on: 'asi', ...noche, alcance: 50, cam: { de: [LX + 0.8, 5, 37], a: [LX + 0.6, 4.8, 32], mira: [LX, 3, 6], fov: 48 }, sfx: [{ s: 'pasos', gain: -8 }, { s: 'riser', t: 0.3, gain: -12 }],
      haz(S, u) { LAGO(S); anda(S.sticky, LX, 28, 2.4, u, 180, 'decidido', 0, DY) } }] },
  { color: NAR, tomas: [   // Metí la mano entera al lago.
    { ...noche, alcance: 30, cam: { de: [LX + 11, 5, 13], a: [LX + 10.5, 4.8, 12.6], mira: [LX + 0.2, 1.4, 5], fov: 38 }, sfx: [{ s: 'chapuzon', t: 0.6, gain: -16 }, { s: 'latido', t: 0.2, gain: -6 }],
      haz(S, u) { LAGO(S); agacha(S.sticky, LX, DY, 6, 180, 'decidido'); const k = suave((u - 0.2) / 0.6); S.sticky.pose({ torso: [mez(40, 75, k), 0, 0], armR: [mez(40, -5, k), -5] }); const h = mano(S.sticky); onda(S, [h.x, h.z], (u - 0.6) / 0.8, 2.4); S.frente = [LX + 3, 4, 6, 9, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // El agua burbujeó. Un guante de hule gigante me tomó de la muñeca...
    { ...noche, alcance: 30, cam: { de: [LX + 9, 3.6, 9], a: [LX + 8.6, 3.4, 8.7], mira: [LX + 0.2, 0.8, 4.4], fov: 36 }, sfx: { s: 'burbujeo', gain: -4 },
      haz(S, u) { LAGO(S); agacha(S.sticky, LX, DY, 6, 180, 'miedo'); S.sticky.pose({ torso: [75, 0, 0], armR: [-5, -5] }); const h = mano(S.sticky); burbujas(S, [h.x, h.z], cl(u / 0.5), 1.4); S.frente = [LX + 3, 4, 6, 9, '#bcd0ff'] } },
    { on: 'un', ...noche, alcance: 40, cam: { de: [LX + 8, 4.6, 11], a: [LX + 7.4, 4.4, 10.6], mira: [LX, 1.6, 4.2], fov: 50 }, sfx: [{ s: 'chapuzon', t: 0.2, gain: -6 }, { s: 'latido', t: 0.6, gain: -4 }],
      haz(S, u) { LAGO(S); agacha(S.sticky, LX, DY, 6, 180, 'terror'); S.sticky.pose({ torso: [60, 0, 0], armR: [10, -5], armL: [70, 40] }); const h = mano(S.sticky); guanteS(S, [h.x, mez(-7, h.y - 2.2, suave((u - 0.1) / 0.6)), h.z - 0.6], mez(1, 0.15, suave((u - 0.9) / 0.4)), 0.5, 0, 0.35); salpica(S, u - 0.15, [LX + 0.3, 0.2, 3.4], 6); S.frente = [LX + 4, 4, 7, 4, '#bcd0ff'] } }] },
  { color: NAR, tomas: [   // y me jaló hacia abajo.
    { ...noche, alcance: 40, cam: { de: [LX + 0.6, 14, 10], a: [LX + 0.6, 11, 9], mira: [LX + 0.3, 0, 4.4], fov: 50 }, sfx: [{ s: 'whoosh_drive', gain: -8 }, { s: 'chapuzon', t: 0.35, gain: 0 }],
      haz(S, u) { LAGO(S); const k = suave(u / 0.5); pon(S.sticky, LX + 0.3, mez(6, 4.4, k), 180, 'terror', mez(DY, -7, k)); S.sticky.root.rotation.x = -k * 1.2; S.sticky.pose({ armR: [-10, 0], armL: [160, 30] }); const h = mano(S.sticky); guanteS(S, [h.x, h.y - 2.2, h.z - 0.6], 0.15, 0.5, 0, 0.35); salpica(S, u - 0.35, [LX + 0.3, 0.3, 4.4], 8) } }] },
  { color: NAR, tomas: [   // Pero no me ahogué. Abajo había una burbuja de aire enorme.
    { ...fondo, cam: { de: [BX + 8, 4, 24], a: [BX + 7.4, 3.6, 22], mira: [BX + 6, 14, 8], miraA: [BX + 6, 3, 8], fov: 50 }, sfx: [{ s: 'golpe', t: 1.05, gain: -6 }, { s: 'burbujeo', gain: -12 }],
      haz(S, u) { S.BU.root.visible = true; S.BU.luz(S.t); const k = cl(u / 1.05); pon(S.sticky, BX + 6, 8, 180 + u * 40, k < 1 ? 'terror' : 'asombro', mez(19, 0, k * k)); if (k < 1) S.sticky.pose({ armL: [160, 40], armR: [160, -40], legL: [30], legR: [-20] }); S.frente = [BX + 7, 6, 14, 6, '#bff0e0'] } },
    { on: 'abajo', ...fondo, cam: { de: [BX + 2, 7, 30], a: [BX - 2, 8, 29], mira: [BX, 8, -10], fov: 62 }, sfx: { s: 'revelacion', gain: -10 },
      haz(S, u) { S.BU.root.visible = true; S.BU.luz(S.t); pon(S.sticky, BX + 6, 8, 200, 'asombro'); cabeza(S.sticky, -15, 0) } }] },
  { color: NAR, tomas: [   // Y ahí estaban Don Rigo y los demás... sentados, separando basura.
    { ...fondo, cam: { de: [BX - 1, 8, 17], a: [BX - 1.2, 7.6, 16], mira: [BX - 1, 1.6, 3], fov: 50 }, sfx: { s: 'papel', gain: -14 },
      haz(S, u) { S.BU.root.visible = true; S.BU.luz(S.t); const gente = [S.rigo, ...cuatro(S)]; gente.forEach((c, i) => { sienta(c, BX - 9 + i * 4, 0.9, 1.6, 0, i ? 'triste' : 'calma'); const w = Math.sin(S.t * 3 + i); c.pose({ armL: [60 + 10 * w, 10], armR: [60 - 10 * w, -10], head: [20, 0, 0] }) }); S.perro.visible = true; S.perro.position.set(BX + 9, 0, 4); S.frente = [BX - 1, 6, 8, 8, '#bff0e0'] } },
    { on: 'separando', ...fondo, alcance: 30, cam: { de: [BX + 3, 3.2, 7], a: [BX + 2.8, 3.1, 6.6], mira: [BX - 1, 1.2, 2.6], fov: 46 }, sfx: [{ s: 'golpe', t: 0.2, gain: -16 }, { s: 'papel', t: 0.6, gain: -16 }],
      haz(S, u) { S.BU.root.visible = true; S.BU.luz(S.t); sienta(S.rigo, BX - 1, 0.9, 1.6, 0, 'calma'); const w = Math.sin(S.t * 4); S.rigo.pose({ armL: [70 + 15 * w, 10], armR: [70 - 15 * w, -10], head: [24, 0, 0] }); suelta(S, S.latas[2]); S.latas[2].position.set(BX - 1 + Math.sin(S.t * 2) * 1.2, 0.4 + Math.abs(Math.sin(S.t * 2)) * 0.8, 3.6); S.frente = [BX - 1, 4, 6, 6, '#bff0e0'] } }] },
  { color: RI, tomas: [   // Nos trajo para que viéramos todo lo que tiramos.
    { ...fondo, alcance: 30, cam: { de: [BX - 0.6, 3.4, 6.4], a: [BX - 0.7, 3.3, 5.8], mira: [BX - 1, 2.9, 1.6], fov: 42 },
      haz(S, u, p, env) { S.BU.root.visible = true; S.BU.luz(S.t); sienta(S.rigo, BX - 1, 0.9, 1.6, 0, 'triste'); dice(S.rigo, 'triste', env); S.rigo.pose({ armL: [50, 10], armR: [50, -10], head: [8, 0, 0] }); S.frente = [BX - 1, 4, 5, 6, '#bff0e0'] } },
    { on: 'todo', ...fondo, cam: { de: [BX + 10, 6, 16], a: [BX - 8, 6, 16], mira: [BX + 4, 6, -16], miraA: [BX - 4, 6, -16], fov: 54, lineal: 1 },
      haz(S, u) { S.BU.root.visible = true; S.BU.luz(S.t); [S.rigo, ...cuatro(S)].forEach((c, i) => sienta(c, BX - 9 + i * 4, 0.9, 1.6, 0, 'triste')) } }] },
  { color: NAR, tomas: [   // El Tapón no era un monstruo del lago. Era el lago... ahogándose.
    { ...tarde, alcance: 120, cam: { de: [LX - 30, 9, 52], a: [LX - 28, 9, 50], mira: [LX, 20, -16], fov: 50 }, sfx: { s: 'goteo', gain: -10 },
      haz(S, u) { LAGO(S, 0, 1); P(S, { sube: 0.8, triste: 1, olor: 0.8, ojos: 0.8, manoI: [LX - 22, 2, -2], manoD: [LX + 22, 2, -2] }) } },
    { on: 'era', ...tarde, alcance: 60, cam: { de: [LX + 6, 32, 16], a: [LX + 5, 31.5, 14], mira: [LX, 31, -4], fov: 44 }, sfx: [{ s: 'burbujeo', gain: -8 }, { s: 'triste', t: 0.4, gain: -14 }],
      haz(S, u) { LAGO(S, 0, 1); P(S, { sube: 0.8, triste: 1, boca: 0.5 + 0.4 * Math.abs(Math.sin(S.t * 5)), tiembla: 0.4, abreI: 0.6, abreD: 0.6, manoI: [LX - 8, 26, -4], manoD: [LX + 8, 26, -4], ojos: 0.7 }) } }] },
  { color: NAR, tomas: [   // Por la regla, nadie lo había limpiado en cincuenta años. Solo le seguían tirando cosas.
    { ...recuerdo, alcance: 60, cam: { de: [LX + 9, 3.6, 38], a: [LX + 8.4, 3.6, 37], mira: [LX + 5, 3.6, 31], fov: 44 }, sfx: { s: 'flashback', gain: -12 },
      haz(S, u) { LAGO(S, 0, 1); S.bolsas.forEach((o, i) => arco(S, o, (u - i * 0.7) / 0.8, [LX + 3 + i, 4.5, 33], [LX + 1 + i * 2, 0.1, 22], 4)) } },
    { on: 'solo', ...tarde, alcance: 120, cam: { de: [LX + 26, 12, 40], a: [LX + 25, 12, 38], mira: [LX, 28, -16], fov: 50 }, sfx: [{ s: 'golpe', t: 0.3, gain: -10 }, { s: 'golpe', t: 0.6, gain: -10 }, { s: 'golpe', t: 0.9, gain: -12 }],
      haz(S, u) { LAGO(S, 0, 1); P(S, { sube: 0.8, triste: 1, ojos: 0.6, inclina: 6 }); escupe(S, u, [LX + 4, 70, 8], [LX, 37, -12], 8, 0.5, 0.15, 0) } }] },
  { color: NAR, tomas: [   // Nos jalaba porque el agua era la única forma de pedirnos ayuda.
    { ...tarde, alcance: 80, cam: { de: [LX + 2.4, 2.6, 17], a: [LX + 2.2, 2.8, 16], mira: [LX, 6, 1], fov: 50 }, sfx: { s: 'chapuzon', gain: -14 },
      haz(S, u) { LAGO(S); P(S, { pos: [LX, 0, -30], sube: 0.55, triste: 1, ojos: 0.8, manoI: [LX - 20, -4, -18], manoD: [LX + 20, -4, -18] }); guanteS(S, [LX, mez(-6, 2.5, suave(u / 1.6)), 1], 1, 0.7, 0, -0.35) } }] },
  { color: NAR, tomas: [   // Al día siguiente, todo el pueblo se metió al lago. Con guantes, redes y bolsas.
    { ...dia, alcance: 70, cam: { de: [LX + 20, 6, 48], a: [LX + 18, 6, 46], mira: [LX - 2, 3, 18], fov: 50 }, sfx: [{ s: 'chapuzon', t: 0.3, gain: -12 }, { s: 'pasos', gain: -12 }],
      haz(S, u) { LAGO(S, 0, 1); P(S, { sube: 0.6, ojos: 1, triste: 0.3, manoI: [LX - 22, -4, -4], manoD: [LX + 22, -4, -4] }); [S.sticky, S.v[0], S.v[1], S.v[3], S.v[4], S.v[5], S.alc, S.v[8]].forEach((c, i) => { const x = LX - 22 + i * 4 + (i > 4 ? 8 : 0), z = 26 - (i % 3); anda(c, x, z, 1.4, u, 180, 'decidido', i, -1.4 * suave(u / 1.6)) }) } },
    { on: 'con', ...dia, alcance: 40, cam: { de: [LX + 9, 3.8, 28], a: [LX + 8.8, 3.8, 27], mira: [LX + 8.6, 2.4, 20], fov: 46 }, sfx: { s: 'papel', gain: -14 },
      haz(S, u) { LAGO(S, 0, 1); [[S.v[0], S.gC.root, 'R'], [S.sticky, S.red, 'R'], [S.v[1], S.bolsas[2], 'L']].forEach(([c, o, l], i) => { pon(c, LX + 6 + i * 2.6, 20 - (i % 2) * 0.6, 0, 'decidido', -1.4); c.pose({ ['arm' + l]: [70, l === 'R' ? -10 : 10] }); lleva(c, l, o, -1.6, 0.3) }); S.gC.root.visible = true } }] },
  { color: NAR, tomas: [   // Con cada lata que sacábamos, El Tapón se hacía más chiquito... hasta quedar del tamaño de un patito.
    { ...dia, alcance: 100, cam: { de: [LX - 26, 10, 52], a: [LX - 22, 8, 44], mira: [LX, 20, -16], miraA: [LX, 8, -16], fov: 50 }, sfx: [{ s: 'pop', t: 0.4, gain: -10 }, { s: 'pop', t: 1.1, gain: -10 }, { s: 'pop', t: 1.8, gain: -10 }, { s: 'pop', t: 2.4, gain: -10 }],
      haz(S, u) { LAGO(S, 0, 1 - u / 2.9); const e = mez(1, 0.3, suave(u / 2.8)); P(S, { escala: e, sube: 0.8, ojos: 1, triste: 0, manoI: [LX - 22 * e, 3 * e, -16 + 10 * e], manoD: [LX + 22 * e, 3 * e, -16 + 10 * e] }); [S.v[0], S.v[1], S.v[3], S.v[4], S.sticky].forEach((c, i) => { pon(c, LX - 14 + i * 7, 16 + (i % 2) * 3, 180, 'feliz', -1.4); c.pose({ armR: [mez(10, 150, Math.abs(Math.sin(S.t * 2.5 + i))), -10] }); if (i < 4) lleva(c, 'R', S.latas[i + 3], -1.6, 0.3) }) } },
    { on: 'hasta', ...dia, alcance: 30, cam: { de: [LX + 9.6, 4.6, 26.4], a: [LX + 9.4, 4.4, 25.4], mira: [LX + 8.2, 3.0, 20.4], fov: 42 }, sfx: [{ s: 'awww', t: 1.0, gain: -12 }, { s: 'pato_juguete', t: 0.5, gain: -12 }],
      haz(S, u) { LAGO(S); pon(S.sticky, LX + 8.2, 19.2, 0, 'feliz', -1.4); S.sticky.pose({ armL: [80, 20], armR: [80, -20], head: [16, 0, 0] }); S.ch.visible = false; S.chi.pon({ pos: [LX + 8.2, 2.15, 20.5], giro: 0, t: S.t, saluda: suave((u - 0.6) / 0.4) }); S.patos[0].pon({ pos: [LX + 6.4, -0.7, 21.2], giro: 70, t: S.t, anda: 0.3 }); S.frente = [LX + 9, 5, 24, 5] } }] },
  { color: NAR, tomas: [   // Ahora vive en la fuente de la plaza. Y Don Rigo ya no pesca peces: pesca botellas.
    { ...dia, alcance: 40, cam: { de: [6.4, 4.4, FZ + 13], a: [6, 4.2, FZ + 12], mira: [0.8, 2.2, FZ + 3.9], fov: 46 }, sfx: [{ s: 'pato_juguete', t: 0.6, gain: -12 }],
      haz(S, u) { S.C.root.visible = true; S.fu.root.visible = true; S.chi.pon({ pos: [1.2, 1.3, FZ + 3.9], giro: 20, t: S.t, saluda: 1, salta: 0.5 }); [S.nino, S.v[9]].forEach((c, i) => { pon(c, -4.5 - i * 2.2, FZ + 6.6, 160, 'feliz'); c.pose({ armR: [100, -20] }) }); S.frente = [2, 5, FZ + 8, 4] } },
    { on: 'y', ...dia, alcance: 40, cam: { de: [LX - 3.4, 3.8, 0.6], a: [LX - 3.1, 3.7, 0.9], mira: [LX + 0.2, 3.2, 5.4], fov: 50 }, sfx: [{ s: 'chapuzon', t: 0.3, gain: -14 }, { s: 'ding', t: 1.0, gain: -10 }],
      haz(S, u) { LAGO(S); pon(S.rigo, LX, 7.4, 180, 'feliz', DY); lleva(S.rigo, 'R', S.cana, -1.5, 0.3); S.rigo.pose({ armR: [mez(60, 130, suave(u / 0.8)), -10], armL: [60, 10] }); S.rigo.root.updateMatrixWorld(true); const pt = S.cana.localToWorld(V3(0, 0, 5)), h = mez(4, 1.2, suave(u / 0.8)); S.cana.hilo(h); suelta(S, S.botes[2]); S.botes[2].position.set(pt.x, pt.y - h - 1, pt.z); S.botes[2].rotation.z = Math.sin(S.t * 3) * 0.3; S.frente = [LX + 3, 5, 9, 4] } }] },
  { color: NAR, tomas: [   // Pero anoche, mientras me lavaba los dientes... el lavabo hizo el mismo ruido.
    { ...bano_, cam: { de: [KX + 4.2, 5, -4.6], a: [KX + 4, 5, -4.4], mira: [KX, 4.2, -1.6], fov: 48 }, sfx: { s: 'clic', t: 0.1, gain: -14 },
      haz(S, u) { S.BA.root.visible = true; S.BA.lampara(1); pon(S.sticky, KX, -1.6, 180, 'calma'); const w = Math.sin(S.t * 14); S.sticky.pose({ armR: [150, -60 + 8 * w], head: [-4, 0, 0] }); lleva(S.sticky, 'R', S.cep, -1.55, 0.25); S.cep.rotation.x = 1.6; S.BA.agua(0.15, S.t, 0.2); S.frente = [KX + 3, 6, 0, 4] } },
    { on: 'el', ...bano_, cam: { de: [KX + 0.9, 5.1, -2.2], a: [KX + 0.7, 4.8, -2.6], mira: [KX, 2.7, -4.4], fov: 44 }, sfx: { s: 'desague', gain: -4 },
      haz(S, u) { S.BA.root.visible = true; S.BA.lampara(mez(1, 0.5, suave(u))); S.BA.agua(mez(0.5, 0.05, suave(u / 1.3)), S.t, 1.4) } }] },
  { color: NAR, tomas: [   // De la coladera salió un dedo de hule... con la envoltura de chicle que tiré ayer.
    { ...bano_, cam: { de: [KX + 0.6, 5.0, -2.2], a: [KX + 0.55, 4.8, -2.4], mira: [KX, 3.1, -4.4], fov: 42 }, sfx: [{ s: 'goteo', gain: -10 }, { s: 'latido', t: 0.6, gain: -6 }],
      haz(S, u) { S.BA.root.visible = true; S.BA.lampara(0.45); dedo(S, suave((u - 0.3) / 1.2)); S.BA.agua(0.05, S.t, 0.5) } },
    { on: 'con', ...bano_, cam: { de: [KX - 1.4, 4.0, -5.4], a: [KX - 1.3, 4.05, -5.2], mira: [KX + 0.2, 4.2, -1.6], fov: 54 }, sfx: { s: 'latido', gain: -4 },
      haz(S, u) { S.BA.root.visible = true; S.BA.lampara(0.45); pon(S.sticky, KX, -1.6, 180, 'terror'); S.sticky.pose({ armL: [60, 30], armR: [60, -30], head: [12, 0, 0] }); dedo(S, 1, 0, 1); S.frente = [KX, 6, -4.5, 5] } }] },
  { color: TA, tomas: [   // Se te cayó esto.   (silencio total antes; corte seco al terminar)
    { ...bano_, cam: { de: [KX + 0.5, 4.6, -1.9], a: [KX + 0.4, 4.3, -2.4], mira: [KX, 3.5, -4.4], fov: 40, frena: 1 }, sfx: { s: 'goteo', t: 0.05, gain: -16 },
      haz(S, u) { S.BA.root.visible = true; S.BA.lampara(0.4); dedo(S, 1, suave(u / 1.2), 1) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric', 'mud', 'sand'])
    const S = { scene, L: luces(scene), C: calle(), P: tapon(), LA: lago(), BU: burbuja(basura), BA: bano(remolinoTx('#9ac8d8', '#ffffff')), fu: fuente() }
    S.LA.root.position.set(LX, 0, 0); S.BU.root.position.set(BX, 0, 0); S.BA.root.position.set(KX, 0, 0); S.fu.root.position.set(0, 0, FZ)
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.rigo = Classic({ name: 'rigo', skin: '#c98d62', skinKeep: true, body: 'old', hair: { style: 'none' }, top: { kind: 'jacket', color: '#f2c230' }, pants: { kind: 'plain', color: '#3a4a5a', shoes: '#2e5a3a' }, wear: [['beanie', '#2a4a8a'], ['beard', '#9a9aa0']] }); S.rigo.piel = '#c98d62'
    S.alc = Classic({ name: 'alcaldesa', skin: '#f2c9a0', skinKeep: true, body: 'girl', hair: { style: 'bob', color: '#c4422a' }, top: { kind: 'suit', color: '#6a3a8a', tie: '#f2c230' }, pants: { kind: 'skirt', color: '#6a3a8a' }, wear: ['badge'] }); S.alc.piel = '#f2c9a0'
    S.chica = Classic({ name: 'chica', skin: '#e0b088', skinKeep: true, body: 'girl', hair: { style: 'long', color: '#2a1810' }, top: { kind: 'hoodie', color: '#e86a8a' }, pants: { kind: 'jeans', color: '#2e3a52' } }); S.chica.piel = '#e0b088'
    S.traje = Classic({ name: 'traje', skin: '#b07850', skinKeep: true, hair: { style: 'slick', color: '#1c1410' }, top: { kind: 'suit', color: '#4a5a7a', tie: '#c4262c' }, pants: { kind: 'plain', color: '#4a5a7a', shoes: '#1a1412' } }); S.traje.piel = '#b07850'
    S.nino = Classic({ name: 'nino', skin: '#d9a07a', skinKeep: true, scale: 0.72, hair: { style: 'spiky', color: '#3a2016' }, top: { kind: 'stripes', color: '#3f8a4a' }, pants: { kind: 'shorts', color: '#2e3a52' } }); S.nino.piel = '#d9a07a'
    S.senora = Classic({ name: 'senora', skin: '#f2c9a0', skinKeep: true, body: 'old', hair: { style: 'bun', color: '#9a9aa0' }, top: { kind: 'sweater', color: '#3a8a8a', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#4a3a40' } }); S.senora.piel = '#f2c9a0'
    S.nina = Classic({ name: 'nina', skin: '#c98d62', skinKeep: true, body: 'girl', scale: 0.72, hair: { style: 'pigtails', color: '#1c1410' }, top: { kind: 'tee', color: '#f2c230' }, pants: { kind: 'skirt', color: '#d8322c' } }); S.nina.piel = '#c98d62'
    const libres = Array.from({ length: 160 }, (_, i) => i + 640).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 10).map((q) => someone(q))
    S.ninos = libres.slice(10, 13).map((q) => { const c = someone(q); c.root.scale.setScalar(0.72); return c })
    S.todos = [S.sticky, S.rigo, S.alc, S.chica, S.traje, S.nino, S.senora, S.nina, ...S.v, ...S.ninos]; for (const c of S.todos) scene.add(c.root)
    // utilería
    S.latas = ['#c4262c', '#c4c8cc', '#2f6fb0', '#f2c230', '#3a9a4a', '#c4262c', '#e8e8e8', '#2f6fb0'].map((c) => lata(c))
    S.bolsas = [bolsa(), bolsa('#3a6a3a'), bolsa('#e8e4dc')]; S.botes = [botella(), botella('#3a8a4a'), botella('#a8d0e8')]
    S.anz = anzuelo(); S.cana = cana(); S.meg = megafono(); S.red = red(); S.cep = cepillo(); S.ch = charco(1.8); S.perro = perro(1.2, '#e8d8b8')
    S.hielera = new T.Group(); caja(S.hielera, 1.8, 1.2, 1.1, M('#2a6fd0', { rug: 0.4 }), 0, 0, 0); caja(S.hielera, 1.9, 0.25, 1.2, M('#f4f4f4', { rug: 0.4 }), 0, 1.2, 0)
    S.palo = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 2.6, 6), M('#7a5a36', { tex: 'wood' })); S.palo.geometry.translate(0, 0, 0); S.palo.geometry.rotateX(Math.PI / 2); S.palo.geometry.translate(0, 0, 1.2)
    S.cel = new T.Group(); caja(S.cel, 0.5, 0.9, 0.08, M('#1c1c22', { rug: 0.3 }), 0, -0.45, 0)
    // lo que quedó flotando de los cuatro: celular, pelota, maletín y la correa del perro
    S.restos = [S.cel.clone(), (() => { const o = new T.Mesh(new T.SphereGeometry(0.5, 16, 12), M('#d8322c', { rug: 0.4 })); return o })(), (() => { const g = new T.Group(); caja(g, 1.6, 1.1, 0.4, M('#5a3a24', { rug: 0.6 }), 0, 0, 0); return g })(), (() => { const o = new T.Mesh(new T.TorusGeometry(0.5, 0.08, 8, 20), M('#d8322c')); o.rotation.x = Math.PI / 2; return o })()]
    S.restos[0].rotation.x = -Math.PI / 2
    S.patos = [pato(), pato('#2f6fb0'), pato('#f2c230')]; S.chi = chico()
    S.gS = guanteSuelto(1); S.gC = guanteSuelto(0.1)
    S.flot = [[-24, -4], [24, 4], [-20, -22], [18, -26], [-30, 10], [-6, -34]].map(([x, z], i) => { const b = basura(70, 4, 80 + i, 0.9); b.position.set(LX + x, -1.6, z); return b })
    S.onda = new T.Mesh(new T.RingGeometry(0.9, 1, 48), new T.MeshBasicMaterial({ color: '#e8f6f4', transparent: true, depthWrite: false })); S.onda.rotation.x = -Math.PI / 2
    S.bur = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#d8f2ee', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.8 }), 40); S.bur.frustumCulled = false
    S.spl = rafaga(70)
    S.mech = Array.from({ length: 7 }, () => { const o = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: '#4a6a2a', roughness: 0.15, metalness: 0.1, emissive: '#16240a' })); o.frustumCulled = false; return o })
    // el dedo de hule del lavabo, con la envoltura de chicle
    S.dedo = new T.Group(); { const hule = M('#f2c81e', { rug: 0.32 }), a = new T.Mesh(new T.CapsuleGeometry(0.16, 0.9, 6, 12), hule); a.position.y = 0.45; S.dedo.add(a); const p = new T.Group(); p.position.y = 0.95; S.dedo.add(p); const b = new T.Mesh(new T.CapsuleGeometry(0.15, 0.5, 6, 12), hule); b.position.y = 0.25; p.add(b); S.dedo.punta = p; S.env = envoltura(); S.env.position.set(0.12, 0.55, 0.12); S.env.rotation.set(0.3, 0.5, 0.9); p.add(S.env) }
    S.nb = neblina(30, 46)
    S.cosas = [S.C.root, S.P.root, S.LA.root, S.BU.root, S.BA.root, S.fu.root, ...S.latas, ...S.bolsas, ...S.botes, S.anz, S.cana, S.meg, S.red, S.cep, S.ch, S.perro, S.hielera, S.palo, S.cel, ...S.restos, ...S.patos.map((p) => p.root), S.chi.root, S.gS.root, S.gC.root, ...S.flot, S.onda, S.bur, S.spl.root, ...S.mech, S.dedo, S.nb.root]
    scene.add(...S.cosas); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.frente = null; S.BA.lampara(1); S.BA.agua(0)
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    camara(camera, c, q.p, env.globalT); q.toma.haz(S, q.u, q.p, env)
    const luz = typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia'
    S.luz = ponerLuz(S.L, scene, camera, luz, [m[0], 0, m[2]], q.toma.alcance ?? 40); if (S.C.root.visible) S.C.noche(S.luz)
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
      for (const [t, y, c] of [['NO TOQUES', -W * 0.07, '#ffffff'], ['EL AGUA', W * 0.07, '#6ff0d8']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = c; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
