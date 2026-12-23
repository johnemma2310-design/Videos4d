// Capítulo 26: EN ESTE PUEBLO NACES CON 90 AÑOS Y VAS REJUVENECIENDO (motor de cine, ver cine/nucleo.js)
// Regla visible: Sticky nace viejo, con bastón, en una cuna. Su papá nació 30 años antes y siempre se ve más joven que él:
// lo pasea en silla de ruedas. A los 40, Sticky corre detrás de un papá de 10 años que empieza a olvidar. Una noche el papá
// vuelve a ser bebé (el final, en este pueblo). Él lo cargó el día que nació; esa noche Sticky lo carga a él. Corte seco.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, M, caja } from '../cine/nucleo.js'
import { calle } from '../cine/calle.js'
import { cuarto } from '../cine/interiores.js'
import { pastel } from '../cine/pastelero.js'
import { cara } from '../cine/caras.js'

const NAR = '#ffffff', STK = '#ffd23a', PAP = '#ffb46a'
const R = Math.PI / 180
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.rotation.order = 'YXZ'; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * R, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0) => { pon(c, x + Math.sin(giro * R) * v * t, z0 + Math.cos(giro * R) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const corre = (c, x, z0, v, t, giro, f, fase = 0) => { anda(c, x, z0, v, t, giro, f, fase); c.walk(t * v * 2.4 + fase, 48) }
const sienta = (c, x, y, z, giro, f) => { pon(c, x, z, giro, f, y - 2.05 * c.root.scale.y); c.pose({ legL: [90], legR: [90] }) }
const habla = (c, f, env, u) => cara(c, f, { habla: env.mouth ?? Math.abs(Math.sin(u * 14)) })
const rie = (c, u, f = 'feliz') => { cara(c, f, { habla: 0.6 + 0.4 * Math.abs(Math.sin(u * 16)) }); c.pose({ torso: [Math.sin(u * 18) * 5, 0, Math.sin(u * 9) * 3] }) }
const grita = (c, u, f = 'grito') => { cara(c, f, { habla: 0.7 + 0.3 * Math.abs(Math.sin(u * 14)) }); c.pose({ armL: [150 + Math.sin(u * 12) * 14, -30], armR: [150 + Math.cos(u * 12) * 14, 30] }) }
const sube = (u, a, d = 0.8) => suave((u - a) / d)
const P = (x, z, g, d) => [x + Math.sin(g * R) * d, z + Math.cos(g * R) * d]
// cámara de frente: mira a un personaje desde donde mira él (lado = grados alrededor)
const camF = (x, y, z, g, d, h, hm, fov = 40, lado = 0) => { const [a, b] = P(x, z, g + lado, d), [a2, b2] = P(x, z, g + lado + 5, d * 0.9); return { de: [a, y + h, b], a: [a2, y + h, b2], mira: [x, y + hm, z], fov } }
const luzF = (S, x, z, g, k = 3, col = '#ffe2b0') => { const [a, b] = P(x, z, g, 3); S.frente = [a, 4.8, b, k, col] }

const RX = 900                              // cuarto (la calle está en 0)
const CU = [RX + 2.5, -4.6]                // cuna, bajo la ventana
const ME = [RX - 0.6, 2.2]                 // mesa con el pastel
const CALLE = (S) => { S.C.root.visible = true }
const CUARTO = (S, lam = 1, cor = 1) => { S.Q.root.visible = true; S.Q.lampara(lam); S.Q.cortina(cor); S.Q.cobija(false); S.cuna.visible = true; S.mesa.visible = true }
const silla = (S, x, z, g) => { S.silla.visible = true; S.silla.position.set(x, 0, z); S.silla.rotation.set(0, g * R, 0) }
/** el bebé acostado en la cuna, boca arriba */
const enCuna = (S, f = 'dormido') => { const b = S.bebe.root; b.visible = true; b.rotation.order = 'YXZ'; b.position.set(CU[0], 1.85, CU[1] + 0.7); b.rotation.set(-Math.PI / 2, 0, 0); cara(S.bebe, f) }
/** c carga al bebé en brazos, de lado, frente al pecho */
const carga = (S, c, x, z, g, f = 'calma', mece = 0) => {
  pon(c, x, z, g, f); c.pose({ armL: [62, 34], armR: [62, -34], head: [22, 0, 0] })
  const [bx, bz] = P(x, z, g, 1.0), b = S.bebe.root; b.visible = true; b.rotation.order = 'YXZ'; b.scale.setScalar(0.34)
  b.position.set(bx + Math.cos(g * R) * 0.5, 2.75 + Math.sin(mece) * 0.05, bz - Math.sin(g * R) * 0.9); b.rotation.set(-0.5, g * R, Math.PI / 2 + Math.sin(mece) * 0.06)
}
function cuna() {
  const g = new T.Group(), mad = M('#e8dcc8', { tex: 'wood', rug: 0.7 })
  caja(g, 4, 0.3, 2.4, mad, 0, 1.2, 0); caja(g, 3.7, 0.4, 2.1, M('#bfe0ff', { tex: 'fabric', liso: 1, rug: 1 }), 0, 1.5, 0)
  for (const s of [-1, 1]) { caja(g, 0.25, 3.4, 0.25, mad, s * 1.9, 0, 1.1); caja(g, 0.25, 3.4, 0.25, mad, s * 1.9, 0, -1.1); caja(g, 0.2, 1.6, 2.4, mad, s * 1.9, 1.5, 0) }
  for (const z of [-1.1, 1.1]) { caja(g, 4, 0.2, 0.2, mad, 0, 3.0, z); for (let x = -1.6; x <= 1.65; x += 0.4) caja(g, 0.1, 1.5, 0.1, mad, x, 1.5, z) }
  return g
}
function sillaRuedas() {
  const g = new T.Group(), met = M('#9aa4b0', { metal: 0.7, rug: 0.3 }), tela = M('#2a3a5a', { tex: 'fabric', liso: 1, rug: 0.9 }), goma = M('#1a1a1e', { rug: 0.8 })
  caja(g, 2.1, 0.25, 1.9, tela, 0, 1.75, 0); caja(g, 2.1, 2.1, 0.2, tela, 0, 1.95, -1.0)
  for (const s of [-1, 1]) {
    const r = new T.Mesh(new T.TorusGeometry(1.15, 0.1, 8, 28), goma); r.rotation.y = Math.PI / 2; r.position.set(s * 1.2, 1.2, -0.25); g.add(r)
    const a = new T.Mesh(new T.TorusGeometry(0.95, 0.04, 6, 24), met); a.rotation.y = Math.PI / 2; a.position.set(s * 1.28, 1.2, -0.25); g.add(a)
    const c = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), goma); c.position.set(s * 0.8, 0.22, 0.85); g.add(c)
    caja(g, 0.1, 1.6, 0.1, met, s * 0.95, 0.2, 0.85); caja(g, 0.1, 0.1, 0.9, met, s * 0.95, 4.0, -1.35)
  }
  caja(g, 1.6, 0.1, 0.6, met, 0, 0.35, 1.15)
  return g
}

const lineas = [
  { color: NAR, tomas: [   // Sticky acaba de nacer… con bastón.
    { luz: 'ambar', alcance: 30, cam: { de: [CU[0] + 0.4, 4.6, CU[1] + 7.4], a: [CU[0] + 0.3, 4.4, CU[1] + 6.4], mira: [CU[0], 3.0, CU[1]], fov: 40 }, sfx: [{ s: 'whoosh_drive', gain: -10 }],
      haz(S, u) { CUARTO(S, 0.8); sienta(S.viejo, CU[0] + 0.3, 1.75, CU[1] - 0.2, 0, 'asombro'); S.viejo.pose({ head: [-6, 8 * Math.sin(u * 4), 0] }); pon(S.papa, CU[0] - 3.4, CU[1] + 1.6, 60, 'feliz'); S.papa.pose({ armL: [70, 40], armR: [70, -40] }); luzF(S, CU[0], CU[1], 0, 3) } }] },
  { color: NAR, tomas: [   // En este pueblo, todos nacen con noventa años y van rejuveneciendo.
    { luz: 'dia', alcance: 50, cam: { de: [2.4, 5.2, 22], a: [2.0, 5.0, 20], mira: [0, 2.4, 6], fov: 46 },
      haz(S, u) { CALLE(S); anda(S.viejo, -1.6, 2, 0.6, u * 3, 0, 'calma'); for (let i = 0; i < 4; i++) anda(S.v[i], [-5.4, 4.2, 2.2, -3.6][i], [-6, -10, 10, 12][i], 1.2, u * 3, [0, 0, 180, 180][i], 'normal', i) } }] },
  { color: NAR, tomas: [   // Cada cumpleaños tienes un año menos. Y una arruga menos.
    { luz: 'ambar', alcance: 30, cam: camF(ME[0], 0, ME[1] - 2.2, 0, 7.6, 4.4, 3.2, 40, -18), sfx: [{ s: 'whoosh_drive', t: 0.45, gain: -10 }],
      haz(S, u) { CUARTO(S, 1); S.pastel.root.visible = true; S.pastel.root.position.set(ME[0], 2.75, ME[1]); S.pastel.pon({ total: 9, prendidas: u < 0.5 ? 9 : 0, t: u * 3, soplo: sube(u, 0.45, 0.2), nombre: '89' })
        pon(S.viejo, ME[0], ME[1] - 2.2, 0, u < 0.45 ? 'feliz' : 'calma'); if (u < 0.55) S.viejo.pose({ head: [12, 0, 0], torso: [14, 0, 0] }); pon(S.papa, ME[0] + 2.8, ME[1] - 1.4, -40, 'feliz'); rie(S.papa, u); luzF(S, ME[0], ME[1] - 2.2, 0, 2.6) } }] },
  { color: STK, tomas: [   // Mi primer día me caí de la cuna… y me rompí la cadera.
    { luz: 'ambar', alcance: 30, cam: camF(CU[0] - 1.6, 0, CU[1] + 2.6, 20, 9.4, 3.8, 3.0, 42, -10), sfx: [{ s: 'golpe', t: 0.3, gain: -4 }],
      haz(S, u) { CUARTO(S, 1); pon(S.viejo, CU[0] - 1.6, CU[1] + 2.6, 20, 'llanto'); S.viejo.pose({ torso: [16, 0, 10], head: [-4, 0, 0], armR: [-30, -50], armL: [40, 20] }); habla(S.viejo, 'llanto', {}, u); pon(S.papa, CU[0] + 1.6, CU[1] + 3.6, -60, 'grito'); S.papa.pose({ armL: [120, -20], armR: [120, 20] }); luzF(S, CU[0] - 1.6, CU[1] + 2.6, 20, 3) } }] },
  { color: NAR, tomas: [   // Mi papá me sacaba al parque en silla de ruedas.
    { luz: 'tarde', alcance: 50, cam: { de: [7.6, 4.0, 14], a: [7.0, 4.0, 12.6], mira: [0, 2.4, 4], fov: 44 }, sfx: [{ s: 'pasos', gain: -12 }],
      haz(S, u) { CALLE(S); const z = -2 + u * 4.4; silla(S, 0, z, 0); sienta(S.viejo, 0, 1.95, z - 0.05, 0, 'calma'); anda(S.papa, 0, z - 2.4, 0, u * 3, 0, 'feliz'); S.papa.pose({ armL: [74, 8], armR: [74, -8] }) } }] },
  { color: STK, tomas: [   // Papá, ¿por qué tú te ves más joven que yo?
    { luz: 'tarde', alcance: 30, cam: camF(0, 0, 2.6, 0, 9, 4.0, 3.0, 40, 22),
      haz(S, u, p, env) { CALLE(S); silla(S, 0, 2.6, 0); sienta(S.viejo, 0, 1.95, 2.55, 0, 'asombro'); S.viejo.pose({ head: [-10, -40, 0] }); habla(S.viejo, 'asombro', env, u); pon(S.papa, 0, 0.2, 0, 'calma'); S.papa.pose({ armL: [74, 8], armR: [74, -8] }); luzF(S, 0, 2.6, 30, 2.4) } }] },
  { color: PAP, tomas: [   // Porque yo nací treinta años antes, hijo. Ya me tocó ser viejo.
    { luz: 'tarde', alcance: 30, cam: { de: [3.4, 4.8, 7.4], a: [3.2, 4.8, 6.9], mira: [0, 4.0, 0.2], fov: 32 },
      haz(S, u, p, env) { CALLE(S); silla(S, 0, 2.6, 0); sienta(S.viejo, 0, 1.95, 2.55, 0, 'calma'); pon(S.papa, 0, 0.2, 0, 'calma'); S.papa.pose({ armL: [74, 8], armR: [74, -8], head: [0, 0, 0] }); habla(S.papa, 'calma', env, u); luzF(S, 0, 0.2, -10, 2.6) } }] },
  { color: NAR, tomas: [   // A los setenta, Sticky por fin dejó la silla de ruedas.
    { luz: 'dia', alcance: 40, cam: { de: [-6.4, 4.4, 9.4], a: [-6.0, 4.3, 8.8], mira: [-0.4, 2.6, 2.0], fov: 44 }, sfx: [{ s: 'awww', t: 0.3, gain: -10 }],
      haz(S, u) { CALLE(S); silla(S, -1.2, 0.6, 0); const k = sube(u, 0.1, 0.5); if (k < 1) { sienta(S.viejo, -1.2, 1.95 + k * 0.4, 0.55 + k * 1.2, 0, 'decidido') } else pon(S.viejo, -1.2, 2.2, 0, 'feliz'); if (k >= 1) S.viejo.pose({ armL: [150, -20] }); pon(S.papa, 2.6, 3.6, -120, 'feliz'); rie(S.papa, u); S.papa.pose({ armL: [80, 40], armR: [80, -40] }) } }] },
  { color: NAR, tomas: [   // A los sesenta, tiró el bastón.
    { luz: 'dia', alcance: 40, cam: camF(0, 0, 2.4, 0, 7.2, 4.0, 3.0, 42, 10), sfx: [{ s: 'whoosh_drive', t: 0.3, gain: -8 }],
      haz(S, u) { CALLE(S); pon(S.sesenta, 0, 2.4, 0, 'feliz'); const k = sube(u, 0.25, 0.3); S.sesenta.pose({ armR: [160 * k, -20], armL: [150 * k, 30] }); if (k > 0) cara(S.sesenta, 'feliz', { habla: 0.8 }); S.baston.visible = true; S.baston.position.set(1.6 + k * 3, 0.15 + Math.sin(k * Math.PI) * 4, 2.4 - k * 6); S.baston.rotation.set(k * 6, 0, 1.4) } }] },
  { color: NAR, tomas: [   // Y a los cuarenta, corría más rápido que su papá.
    { luz: 'dia', alcance: 50, cam: { de: [5.4, 6.6, 30], a: [5.0, 6.4, 28.6], mira: [0, 2.0, 11], fov: 46 }, sfx: [{ s: 'pasos', gain: -8 }],
      haz(S, u) { CALLE(S); corre(S.sticky, -1, 4, 3.2, u * 3, 0, 'feliz'); corre(S.papaN, 1.6, 0.6, 2.6, u * 3, 0, 'feliz', 1); S.pelota.visible = true; S.pelota.position.set(-0.4, 0.55, 6 + u * 3 * 3.2); S.pelota.rotation.set(u * 30, 0, 0) } }] },
  { color: PAP, tomas: [   // ¡Hijo, espérame! ¡Pásame el balón!
    { luz: 'dia', alcance: 30, cam: camF(1.6, 0, 6, 0, 7.2, 2.8, 2.0, 38, 18),
      haz(S, u, p, env) { CALLE(S); pon(S.papaN, 1.6, 6, 0, 'grito'); S.papaN.walk(u * 9, 48); grita(S.papaN, u); luzF(S, 1.6, 6, 0, 2.4) } }] },
  { color: NAR, tomas: [   // Porque su papá, ahora, tenía diez años.
    { luz: 'dia', alcance: 30, cam: camF(0, 0, 6, 0, 10.4, 3.6, 2.4, 42, 0),
      haz(S, u) { CALLE(S); pon(S.sticky, -1.4, 6, 20, 'feliz'); S.sticky.pose({ armL: [40, 10] }); pon(S.papaN, 1.4, 6.4, -30, 'feliz'); rie(S.papaN, u); S.pelota.visible = true; S.pelota.position.set(0, 0.55, 7.4) } }] },
  { color: NAR, tomas: [   // Y cada año era un poquito más pequeño.
    { luz: 'tarde', alcance: 30, cam: camF(0, 0, 6, 0, 8.4, 3.0, 2.4, 40, 0),
      haz(S, u) { CALLE(S); pon(S.sticky, -1.4, 6, 20, 'calma'); const s = 0.62 - 0.14 * sube(u, 0.2, 0.7); S.papaN.root.scale.setScalar(s); pon(S.papaN, 1.4, 6.4, -30, 'calma') } }] },
  { color: NAR, tomas: [   // Empezó a olvidar cosas. Primero las llaves. Luego las calles.
    { luz: 'tarde', alcance: 40, cam: { de: [5, 3.4, 16], a: [4.6, 3.3, 15], mira: [0, 1.6, 6], fov: 42 },
      haz(S, u) { CALLE(S); S.papaN.root.scale.setScalar(0.5); pon(S.papaN, 0.6, 6, 140 + Math.sin(u * 5) * 60, 'miedo'); S.papaN.pose({ head: [0, Math.sin(u * 7) * 30, 0] }); pon(S.sticky, -4.6, 1.4, 30, 'triste') } }] },
  { color: PAP, tomas: [   // Oye… ¿tú quién eres?
    { luz: 'tarde', alcance: 25, cam: camF(0.6, 0, 6, 200, 3.6, 2.4, 2.0, 34, 12),
      haz(S, u, p, env) { CALLE(S); S.papaN.root.scale.setScalar(0.5); pon(S.papaN, 0.6, 6, 200, 'sospecha'); S.papaN.pose({ head: [-20, 0, 6] }); habla(S.papaN, 'sospecha', env, u); luzF(S, 0.6, 6, 200, 2.4) } }] },
  { color: STK, tomas: [   // Soy yo, papá. Sticky. Tu hijo.
    { luz: 'tarde', alcance: 25, cam: camF(-0.4, 0, 3.6, 20, 5.0, 3.4, 3.3, 36, -16),
      haz(S, u, p, env) { CALLE(S); pon(S.sticky, -0.4, 3.6, 20, 'triste'); S.sticky.pose({ legL: [90], legR: [-20], head: [10, 0, 0], armR: [50, -10] }); S.sticky.root.position.y = -1.1; habla(S.sticky, 'triste', env, u); luzF(S, -0.4, 3.6, 20, 2.6) } }] },
  { color: NAR, tomas: [   // Una noche, el papá de Sticky volvió a ser un bebé.
    { luz: 'noche', alcance: 25, cam: { de: [CU[0] + 0.4, 6.6, CU[1] + 4.2], a: [CU[0] + 0.3, 6.5, CU[1] + 3.8], mira: [CU[0], 1.8, CU[1] + 0.4], fov: 40 },
      haz(S, u) { CUARTO(S, 0.6, 0.6); enCuna(S, 'dormido'); luzF(S, CU[0], CU[1], 0, 2.4, '#ffd8a0') } }] },
  { color: NAR, tomas: [   // Y aquí todos saben lo que eso significa. Que ya le queda poquito.
    { luz: 'noche', alcance: 25, cam: { de: [CU[0] + 6.4, 4.6, CU[1] + 4.6], a: [CU[0] + 6.0, 4.5, CU[1] + 4.2], mira: [CU[0] + 0.4, 2.6, CU[1] + 1.2], fov: 42 },
      haz(S, u) { CUARTO(S, 0.6, 0.6); enCuna(S, 'dormido'); pon(S.sticky, CU[0] + 0.2, CU[1] + 2.6, 180, 'triste'); S.sticky.pose({ head: [24, 0, 0], armL: [30, 10], armR: [30, -10] }); luzF(S, CU[0] + 0.2, CU[1] + 2.6, 180, 3) } }] },
  { color: STK, tomas: [   // Él me cargó el día que nací. Con mis noventa años y mi bastón.
    { luz: 'bruma', alcance: 30, cam: camF(CU[0], 0, CU[1] + 2.4, 0, 8, 4.2, 2.8, 42, -12),
      haz(S, u) { CUARTO(S, 1); sienta(S.viejo, CU[0] + 0.3, 1.75, CU[1] - 0.2, 0, 'feliz'); S.viejo.pose({ armL: [90, -10], armR: [90, 10] }); pon(S.papa, CU[0] + 2.9, CU[1] + 0.6, -90, 'feliz'); S.papa.pose({ armL: [90, 10], armR: [90, -10], torso: [14, 0, 0] }); luzF(S, CU[0], CU[1], 0, 3) } }] },
  { color: STK, tomas: [   // Así que esa noche, yo lo cargué a él.
    { luz: 'noche', alcance: 25, cam: camF(RX + 2.4, 0, 0, 0, 9.5, 3.8, 3.0, 40, 16),
      haz(S, u) { CUARTO(S, 0.7, 0.5); carga(S, S.sticky, RX + 2.4, 0, 0, 'calma', u * 3); luzF(S, RX + 2.4, 0, 0, 4.2) } }] },
  { color: NAR, tomas: [   // Y le canté la canción que él me cantaba en la silla de ruedas.
    { luz: 'noche', alcance: 25, cam: camF(RX + 2.4, 0, 0, 0, 6.8, 4.0, 3.4, 36, -14),
      haz(S, u) { CUARTO(S, 0.7, 0.5); carga(S, S.sticky, RX + 2.4, 0, 0, 'calma', u * 6); cara(S.sticky, 'calma', { habla: 0.3 + 0.3 * Math.abs(Math.sin(u * 8)) }); S.sticky.root.rotation.z = Math.sin(u * 6) * 0.04; luzF(S, RX + 2.4, 0, 0, 4.2) } }] },
  { color: NAR, tomas: [   // El bebé sonrió. Y se quedó dormido.
    { luz: 'noche', alcance: 20, cam: { de: [CU[0] + 0.2, 6.6, CU[1] + 1.6], a: [CU[0] + 0.2, 6.5, CU[1] + 1.4], mira: [CU[0], 1.9, CU[1] - 0.2], fov: 32 },
      haz(S, u) { CUARTO(S, 0.5, 0.5); enCuna(S, u < 0.5 ? 'feliz' : 'dormido'); S.bebe.root.rotation.z = Math.sin(u * 4) * 0.05; luzF(S, CU[0], CU[1] + 1, 0, 3.6, '#ffd8a0') } }] },
  { color: STK, tomas: [   // Aquí uno nace viejo para aprender una sola cosa.
    { luz: 'noche', alcance: 25, cam: camF(RX + 2.4, 0, 0, 0, 5.4, 4.0, 3.4, 36, 24),
      haz(S, u, p, env) { CUARTO(S, 0.5, 0.5); carga(S, S.sticky, RX + 2.4, 0, 0, 'calma', u * 2); habla(S.sticky, 'calma', env, u); luzF(S, RX + 2.4, 0, 0, 4.2) } }] },
  { color: STK, tomas: [   // Que al final, todos necesitamos que alguien nos cargue.
    { luz: 'noche', alcance: 20, cam: camF(RX + 2.4, 0, 0, 0, 3.6, 4.2, 4.0, 30, 6),
      haz(S, u, p, env) { CUARTO(S, 0.5, 0.5); carga(S, S.sticky, RX + 2.4, 0, 0, 'llanto', u * 2); habla(S.sticky, 'llanto', env, u); luzF(S, RX + 2.4, 0, 0, 3.2) } }] },
]

const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), Q: cuarto() }
    S.Q.root.position.set(RX, 0, 0)
    S.cuna = cuna(); S.cuna.position.set(CU[0], 0, CU[1])
    S.mesa = new T.Group(); const mad = M('#8a5a36', { tex: 'wood', rug: 0.6 }); caja(S.mesa, 3.4, 0.25, 2.4, mad, ME[0], 2.5, ME[1]); for (const [x, z] of [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]]) caja(S.mesa, 0.2, 2.5, 0.2, mad, ME[0] + x, 0, ME[1] + z)
    S.pastel = pastel(9)
    S.silla = sillaRuedas()
    S.baston = new T.Group(); caja(S.baston, 0.14, 3.2, 0.14, M('#5a3a24', { tex: 'wood' }), 0, 0, 0); const cur = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 6, 12, Math.PI), M('#5a3a24', { tex: 'wood' })); cur.position.set(0.3, 3.2, 0); S.baston.add(cur)
    S.pelota = new T.Mesh(new T.SphereGeometry(0.55, 20, 14), M('#e83a3a', { rug: 0.35 })); S.pelota.castShadow = true
    const gaf = ['nerd', '#111111'], buf = ['scarf', '#2a7af2']
    const O = {
      viejo: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, body: 'old', hair: { style: 'none' }, top: { kind: 'sweater', color: '#24305e', inner: '#ffffff' }, pants: { kind: 'plain', color: '#4a4a52', shoes: '#1a1412' }, wear: [gaf, buf, ['beard', '#e8e8ec'], 'cane'] },
      sesenta: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, body: 'old', hair: { style: 'none' }, top: { kind: 'sweater', color: '#24305e', inner: '#ffffff' }, pants: { kind: 'plain', color: '#4a4a52', shoes: '#1a1412' }, wear: [gaf, buf, ['moustache', '#c8c8cc']] },
      sticky: { name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [gaf, buf, ['bowtie', '#101014']] },
      papa: { name: 'papa', skin: '#e0b088', skinKeep: true, body: 'old', hair: { style: 'short', color: '#d8d8dc' }, top: { kind: 'sweater', color: '#8a5a2c', inner: '#e8e0cc' }, pants: { kind: 'plain', color: '#3a3340', shoes: '#1a1412' }, wear: [['moustache', '#e8e8ea'], 'nerd'] },
      papaN: { name: 'papan', skin: '#e0b088', skinKeep: true, scale: 0.62, hair: { style: 'short', color: '#3a2418' }, top: { kind: 'sweater', color: '#8a5a2c', inner: '#e8e0cc' }, pants: { kind: 'shorts', color: '#3a3340' }, wear: ['nerd'] },
      bebe: { name: 'bebe', skin: '#e0b088', skinKeep: true, scale: 0.34, hair: { style: 'none' }, top: { kind: 'onesie', color: '#c89a6a', inner: '#f0dcc0' }, pants: { kind: 'plain', color: '#c89a6a', shoes: '#c89a6a' }, wear: ['nerd'] },
    }
    for (const k in O) { S[k] = Classic(O[k]); S[k].piel = O[k].skin }
    const libres = Array.from({ length: 200 }, (_, i) => i + 3000).filter((q) => humano(q) && !someone(q).look.worn.length)
    S.v = libres.slice(0, 4).map((q) => someone(q))
    S.todos = [S.viejo, S.sesenta, S.sticky, S.papa, S.papaN, S.bebe, ...S.v]; for (const c of S.todos) { scene.add(c.root); c.root.traverse((o) => o.isMesh && (o.castShadow = false)) }
    S.cosas = [S.C.root, S.Q.root, S.cuna, S.mesa, S.pastel.root, S.silla, S.baston, S.pelota]
    scene.add(...S.cosas.filter((o) => !o.parent)); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) { x.root.visible = false; x.root.rotation.set(0, 0, 0) }
    for (const x of S.cosas) x.visible = false
    S.papaN.root.scale.setScalar(0.62); S.bebe.root.scale.setScalar(0.34); S.pastel.root.visible = false; S.bebe.root.rotation.set(0, 0, 0); cara(S.bebe, 'dormido')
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
    if (env.globalT < 1.9) {   // gancho: dos líneas grandes, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.6 ? (1.9 - env.globalT) / 0.3 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.1); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.095)}px "Lilita One"`
      for (const [t, y, col] of [['NACIÓ CON', -W * 0.065, '#ffffff'], ['90 AÑOS', W * 0.065, '#ffd23a']]) { ctx.lineWidth = W * 0.02; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = col; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
