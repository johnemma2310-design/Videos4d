// Capítulo 13: SI TIRAS COMIDA, EL TRAGÓN SE COME TU CASA!!! (motor de cine, ver cine/nucleo.js)
// Reglas del CEO: gancho en el segundo 0 (SFX seco, cámara en movimiento, 4 palabras grandes) y corte seco al final.
import { setThree, Classic, someone, loadFonts, T } from '../lib/blocky/index.js'
import { luces, ponerLuz, pintar, tomaDe, camara, sonidos, subtitulo, precargar, suave, cl, mez, mez3, fundir, M, caja } from '../cine/nucleo.js'
import { tragon, panza, velo } from '../cine/tragon.js'
import { calle, casa, farol, arbol } from '../cine/calle.js'
import { cuarto, cocina } from '../cine/interiores.js'
import { plato, brocoli, sandwich, olla, bote, mesa, perro, cucharon, luna } from '../cine/comida.js'
import { rotulo } from '../cine/nombres.js'
import { azar } from '../cine/nucleo.js'
import { cara } from '../cine/caras.js'

// [CAMEO GANADOR DE EL QUE TE LLAMA]: apodo del comentario ganador (cartelito sobre la cocinera). Vacío = sin cartel.
const CAMEO = ''
const NAR = '#ffffff', TI = '#9cff7a', CO = '#ffe27a', TR = '#ff5a3c'
const X = 150, KX = 300, PX = 600, TX = -150, RX = -150, RZ = 110   // cuarto, cocina/fonda, panza por dentro, barrio de Tito, río del restaurante
const pon = (c, x, z, giro = 0, f = 'normal', y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, giro * Math.PI / 180, 0); cara(c, f); c.pose({ armL: [0, 5], armR: [0, 5], legL: [0], legR: [0], head: [0, 0, 0], torso: [0, 0, 0] }) }
const anda = (c, x, z0, v, t, giro, f, fase = 0, y = 0.25) => { pon(c, x + Math.sin(giro * Math.PI / 180) * v * t, z0 + Math.cos(giro * Math.PI / 180) * v * t, giro, f, y); c.walk(t * v * 1.75 + fase, 26) }
const cabeza = (c, n, g, l = 0) => c.pose({ head: [n, g, l] })
const hablaDe = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.04); return w ? 0.25 + 0.7 * Math.abs(Math.sin((env.raw - w.start) * 13)) : 0 }
const boca = (env) => { const w = env.words.find((q) => env.raw >= q.start && env.raw <= q.end + 0.05); return w ? 0.25 + 0.55 * Math.abs(Math.sin((env.raw - w.start) * 7)) : 0.05 }
const dice = (c, f, env) => cara(c, f, { habla: hablaDe(env) })
const manos = (c, k = 1) => c.pose({ armL: [150 * k, -50 * k], armR: [150 * k, -50 * k] })   // manos a la cara (probado en el Cap. 12)
const enCama = (c, x, y, z, k, f, e = 1) => { const a = -Math.PI / 2 * (1 - k), h = 2 * e; pon(c, x, z, 0, f); c.root.rotation.x = a; c.root.position.set(x, y - h * Math.cos(a), z - h * Math.sin(a)); c.pose({ armL: [k * 30, 5], armR: [k * 30, 5], legL: [k * 90], legR: [k * 90], head: [0, 0, 0] }) }
const lleva = (c, lado, o, y = -1.45, z = 0.1) => { const g = c.parts['arm' + lado].parent; if (o.parent !== g) { g.add(o); o.position.set(0, y, z) } o.visible = true }
const suelta = (S, o) => { if (o.parent !== S.scene) S.scene.add(o); o.visible = true; o.rotation.set(0, 0, 0); o.scale.setScalar(1) }
const G = (S, o) => S.G.pon({ casas: S.nCasas ?? 3, ...o })
const sucio = (S, ...cs) => cs.forEach((c) => (S.slime.get(c).visible = true))
const noche = { luz: 'noche', alcance: 90 }
// el monstruo en la calle, de frente a +z
const calleG = (S, u, o = {}) => G(S, { pos: [0, 0, -40], t: u, ojos: 1, ...o })

const lineas = [
  { color: NAR, tomas: [   // En este pueblo, si tiras comida... algo se come tu casa.
    { ...noche, alcance: 120, cam: { de: [5, 3, -86], a: [3, 44, -100], mira: [8, 28, -132], miraA: [24, 66, -165], fov: 52, lineal: 1 }, sfx: [{ s: 'corte_seco', t: 0, gain: 0 }, { s: 'boom_grave', t: 0.05, gain: -2 }, { s: 'whoosh_drive', t: 0.05, gain: -6 }],
      haz(S, u) { S.luna.visible = true; G(S, { pos: [40, 0, -175], giro: -20, t: u, agacha: -12, ojos: suave(u / 0.6), boca: 0.15, tiembla: 0.3 }) } },
    { on: 'algo', ...noche, alcance: 120, cam: { de: [-3, 2.2, 26], a: [-2.4, 2.6, 22], mira: [0, 40, -40], fov: 56 }, sfx: { s: 'boom_grave', t: 0.3, gain: -3 },
      haz(S, u) { calleG(S, u, { pos: [0, 0, -46 + u * 3], paso: u * 1.6, boca: suave((u - 0.3) / 0.8) * 0.8, baba: 1 }); anda(S.v[0], -3, 4, 3, u, 0, 'terror'); anda(S.v[1], 2.6, 0, 3.4, u, 0, 'terror', 2) } }] },
  { color: NAR, tomas: [   // Es más grande que la torre del reloj.
    { ...noche, alcance: 140, cam: { de: [-6, 4, -40], a: [-5, 6, -48], mira: [14, 46, -150], fov: 50 }, sfx: { s: 'boom_grave', t: 0.4, gain: -6 },
      haz(S, u) { S.luna.visible = true; G(S, { pos: [30, 0, -162], giro: -20, t: u, ojos: 1, agacha: -8, paso: u * 1.2 }) } }] },
  { color: NAR, tomas: [   // Le dicen El Tragón.
    { ...noche, cam: { de: [0, 66, 14], a: [0, 66.5, 10], mira: [0, 66, -18], fov: 42, frena: 1 }, sfx: [{ s: 'latido', gain: -4 }, { s: 'riser', gain: -12 }],
      haz(S, u) { calleG(S, u, { ojos: cl((u - 0.1) / 0.6), mira: [0, -0.3] }) } }] },
  { color: NAR, tomas: [   // Tiene la panza transparente, y adentro se ve todo lo que se ha tragado: bicicletas, sofás, buzones...
    { ...noche, cam: { de: [14, 22, 22], a: [10, 26, 16], mira: [0, 31, -34], fov: 46 }, sfx: { s: 'burbujeo', gain: -8 },
      haz(S, u) { calleG(S, u, { panza: 0.8, mira: [0.3, -0.6] }) } },
    { on: 'bicicletas', ...noche, cam: { de: [10, 29, -8], a: [8, 30, -10], mira: [0, 30, -34], fov: 46 }, sfx: { s: 'burbujeo', gain: -10 },
      haz(S, u) { calleG(S, u + 3, { panza: 1, baba: 0 }) } }] },
  { color: NAR, tomas: [   // Huele las sobras desde el otro lado del cerro.
    { ...noche, cam: { de: [14, 52, 34], a: [13, 53, 31], mira: [0, 60, -16], fov: 38 }, sfx: { s: 'sorbo', t: 0.3, gain: -4 },
      haz(S, u) { calleG(S, u, { nariz: 0.5 + 0.5 * Math.abs(Math.sin(u * 3.2)), mira: [0.8, 0] }) } }] },
  { color: NAR, tomas: [   // Y cuando llega, abre la boca desde la barbilla hasta la panza.
    { ...noche, alcance: 100, cam: { de: [0, 30, 40], a: [0, 34, 32], mira: [0, 45, -20], fov: 50 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'burbujeo', t: 1.2, gain: -6 }],
      haz(S, u, p, env) { const w = env.words.find((q) => q.word.startsWith('abre')); calleG(S, u, { boca: suave((env.raw - (w?.start ?? 0.8)) / 1.4), baba: 1, panza: 0.5 }) } }] },
  { color: NAR, tomas: [   // Por eso aquí nadie deja nada. Los platos se lamen. Los perros están gorditos.
    { luz: 'dia', alcance: 30, cam: { de: [KX + 3, 5, 9], a: [KX + 2.6, 5, 8], mira: [KX, 4, -1], fov: 42 },
      haz(S, u) { S.mesaK.visible = true; pon(S.v[2], KX - 1.6, 0.4, 20, 'feliz'); pon(S.v[3], KX + 1.8, 0.6, -20, 'feliz'); [S.v[2], S.v[3]].forEach((c, i) => { c.pose({ armR: [50, 0] }); lleva(c, 'R', S.pl[i], -1.6, 0.5); S.pl[i].lleno(0) }) } },
    { on: 'platos', luz: 'dia', alcance: 30, cam: { de: [KX + 3.6, 5.2, 4.4], a: [KX + 3.3, 5.1, 4.1], mira: [KX - 1, 4.4, 0.6], fov: 40 }, sfx: { s: 'sorbo', t: 0.2, gain: -6 },
      haz(S, u) { S.mesaK.visible = true; pon(S.v[2], KX - 1, 0.4, 0, 'feliz'); S.v[2].pose({ armR: [150, -40], armL: [150, -40], head: [-10, Math.sin(u * 9) * 8, 0] }); S.pl[0].visible = true; suelta(S, S.pl[0]); S.pl[0].position.set(KX - 1, 4.5, 1.25); S.pl[0].rotation.x = Math.PI / 2 - 0.2; S.pl[0].lleno(0) } },
    { on: 'perros', luz: 'dia', alcance: 40, cam: { de: [4.5, 2.6, 16], a: [4, 2.4, 15], mira: [2, 1.4, 8], fov: 42 }, sfx: { s: 'pato_juguete', t: 0.5, gain: -10 },
      haz(S, u) { S.dog.visible = true; S.dog.position.set(2, 0, 8); S.dog.rotation.y = 0.4; S.dog.cola(u); S.pl[1].visible = true; suelta(S, S.pl[1]); S.pl[1].position.set(3.2, 0, 10.4); S.pl[1].lleno(0) } }] },
  { color: NAR, tomas: [   // Y la abuela Chela te sirve tres veces y te vigila hasta la última migaja.
    { luz: 'dia', alcance: 30, cam: { de: [KX + 4, 5.6, 9], a: [KX + 3.4, 5.5, 8.2], mira: [KX, 4, 0], fov: 42 }, sfx: [{ s: 'pop', t: 0.6, gain: -10 }, { s: 'pop', t: 1.2, gain: -10 }, { s: 'pop', t: 1.8, gain: -10 }],
      haz(S, u) { S.mesaK.visible = true; pon(S.abu, KX - 1.8, -0.6, 60, 'feliz'); S.abu.pose({ armR: [80 + 30 * Math.abs(Math.sin(u * 5.2)), -10] }); lleva(S.abu, 'R', S.cuch, -1.5, 0.2); pon(S.sticky, KX + 1.8, 1, -60, 'miedo'); S.pl[2].visible = true; suelta(S, S.pl[2]); S.pl[2].position.set(KX + 0.4, 3.02, 0.4); S.pl[2].lleno(Math.min(1, 0.4 + u * 0.4)); S.pl[2].scale.setScalar(1 + Math.min(1, u * 0.35)) } },
    { on: 'vigila', luz: 'dia', alcance: 30, cam: { de: [KX - 1.4, 4.8, 5.4], a: [KX - 1.4, 4.8, 4.8], mira: [KX - 1.8, 4.6, -0.6], fov: 38 }, sfx: { s: 'silencio_incomodo', gain: -14 },
      haz(S, u) { pon(S.abu, KX - 1.8, -0.6, 20, 'sospecha'); S.abu.pose({ head: [12, 10 * Math.sin(u * 1.5), 0], torso: [12, 0, 0] }) } }] },
  { color: NAR, tomas: [   // En la fonda, la cocinera grita:
    { luz: 'dia', alcance: 30, cam: { de: [KX + 1, 6, 12], a: [KX + 0.6, 5.8, 10.5], mira: [KX, 5, -3], fov: 44 }, sfx: { s: 'campana', gain: -12 },
      haz(S, u) { S.fonda.visible = true; pon(S.coc, KX + 0.5, -0.6, 0, 'feliz'); S.coc.pose({ armR: [60, -10] }); lleva(S.coc, 'R', S.cuch, -1.5, 0.2) } }] },
  { color: CO, tomas: [   // ¡Plato limpio, casa segura!   [CAMEO GANADOR DE EL QUE TE LLAMA]
    { luz: 'dia', alcance: 30, cam: { de: [KX + 0.6, 4.9, 7.4], a: [KX + 0.5, 4.9, 6.6], mira: [KX + 0.5, 4.6, -0.6], fov: 38 },
      haz(S, u, p, env) { S.fonda.visible = true; pon(S.coc, KX + 0.5, -0.6, 0, 'feliz'); dice(S.coc, 'feliz', env); S.coc.pose({ armR: [160, -8], armL: [90 + 20 * Math.sin(u * 7), 20] }); lleva(S.coc, 'R', S.cuch, -1.5, 0.2); S.cameoEn = S.coc } }] },
  { color: NAR, tomas: [   // Pero mi vecino Tito odia el brócoli.
    { luz: 'dia', alcance: 30, cam: { de: [KX + 1.4, 4.5, 6.6], a: [KX + 1.3, 4.5, 6.0], mira: [KX + 0.4, 4.0, -0.6], fov: 40 }, sfx: { s: 'bruh', t: 1.0, gain: -10 },
      haz(S, u) { S.mesaK.visible = true; pon(S.tito, KX + 0.4, -0.9, 0, u < 0.6 ? 'normal' : 'enojo'); S.tito.pose({ armL: [60, 10], armR: [60, -10], head: [-16, 20 * suave((u - 0.6) / 0.3), 0] }); S.pl[3].visible = true; suelta(S, S.pl[3]); S.pl[3].position.set(KX + 0.4, 3.02, 0.5); S.pl[3].lleno(0); S.bro.visible = true; suelta(S, S.bro); S.bro.position.set(KX + 0.9 + 0.4 * suave((u - 0.6) / 0.3), 3.1, 0.7); S.bro.scale.setScalar(0.55) } }] },
  { color: NAR, tomas: [   // Esa noche lo vi por la ventana: tiró su brócoli a la basura.
    { ...noche, cam: { de: [TX + 5, 5.4, 15], a: [TX + 4.6, 5.2, 13.6], mira: [TX + 1.6, 2.6, 0], fov: 44 }, sfx: { s: 'puerta', gain: -10 },
      haz(S, u) { S.ventana = 1; S.luna.visible = true; anda(S.tito, TX - 2.8, -2.4, 1.6, Math.min(u, 1.6), 90, 'enojo'); S.tito.pose({ armR: [70, 0] }); lleva(S.tito, 'R', S.bro, -1.6, 0.4); S.bote.tapa(suave((u - 1.4) / 0.4)) } },
    { on: 'basura', ...noche, alcance: 30, cam: { de: [TX + 9, 5, 10], a: [TX + 8.6, 5, 9.4], mira: [TX + 3.6, 2.6, 1], fov: 44 }, sfx: { s: 'golpe', t: 0.45, gain: -8 },
      haz(S, u) { pon(S.tito, TX + 2.6, 1, 90, 'enojo'); S.tito.pose({ armR: [100 - 60 * suave(u / 0.3), 0] }); S.bote.tapa(1); const k = cl(u / 0.45); suelta(S, S.bro); S.bro.position.set(mez(TX + 3.4, TX + 4.6, k), 3.6 + 1.2 * Math.sin(k * Math.PI) - k * 1.6, 1); S.bro.rotation.z = k * 4; S.bro.visible = k < 1 } }] },
  { color: NAR, tomas: [   // A medianoche, el piso empezó a temblar.
    { luz: 'interior', alcance: 30, cam: { de: [X - 3.2, 7.6, 10.4], a: [X - 3.3, 7.4, 9.6], mira: [X - 5, 2.8, -3], fov: 46 }, sfx: [{ s: 'boom_grave', t: 0.5, gain: -4 }, { s: 'boom_grave', t: 1.4, gain: -4 }],
      haz(S, u) { S.H.lampara(0.5); S.H.cobija(true); enCama(S.sticky, X - 6, 2.2, -3.7, suave((u - 0.6) / 0.6), u < 0.6 ? 'dormido' : 'terror', 1); S.sacude = u > 0.45 ? 0.25 : 0; S.frente = [X - 2, 7, 4, 10] } }] },
  { color: NAR, tomas: [   // Una sombra tapó la luna.
    { ...noche, alcance: 140, cam: { de: [TX + 4, 2, 20], a: [TX + 4, 2.2, 19], mira: [TX + 4, 80, -60], fov: 60 }, sfx: [{ s: 'viento', gain: -6 }, { s: 'boom_grave', t: 0.6, gain: -6 }],
      haz(S, u) { S.luna.visible = true; S.luna.position.set(TX + 4, 342, -280); G(S, { pos: [TX - 24 + u * 14, 0, -45], giro: 90, t: u, paso: u * 1.4, ojos: 1 }) } }] },
  { color: NAR, tomas: [   // Y la casa de Tito... se levantó del suelo.
    { ...noche, alcance: 100, cam: { de: [TX + 6, 3, 21], a: [TX + 5, 3.4, 19.5], mira: [TX, 22, -22], fov: 56 }, sfx: [{ s: 'riser', gain: -10 }, { s: 'golpe', t: 1.0, gain: -4 }],
      haz(S, u) { const k = suave((u - 0.9) / 1.0); S.casaT.position.set(TX, k * 14, -10); S.casaT.rotation.z = k * 0.08; G(S, { pos: [TX, 0, -52], t: u, ojos: 1, agacha: 8, manoI: [TX - 9, 6 + k * 14, -9], manoD: [TX + 9, 6 + k * 14, -9], abre: 0.6, baba: 1 }) } }] },
  { color: NAR, tomas: [   // Se la tragó entera. Con el techo, la chimenea y el buzón.
    { ...noche, alcance: 120, cam: { de: [TX + 30, 6, 30], a: [TX + 28, 7, 27], mira: [TX, 38, -40], fov: 54 }, sfx: [{ s: 'comer_caricatura', t: 1.3, gain: -6 }, { s: 'burbujeo', t: 1.6, gain: -8 }],
      haz(S, u) { const k = suave(u / 1.3); S.nCasas = u < 1.3 ? 3 : 3; S.casaT.visible = u < 1.3; S.casaT.position.set(TX, mez(14, 38, k), mez(-10, -30, k)); S.casaT.rotation.set(k * 0.3, 0, 0.08); S.casaT.scale.setScalar(mez(1, 0.4, k)); S.buz.visible = u < 1.3; suelta(S, S.buz); S.buz.position.set(TX + 6 + k * -6, mez(0, 36, k), mez(-2, -28, k)); S.buz.rotation.z = k * 6
        G(S, { pos: [TX, 0, -52], t: u, ojos: 1, agacha: 6, boca: u < 1.3 ? suave(u / 0.6) : 1 - suave((u - 1.3) / 0.4), manoI: [TX - 8, mez(20, 34, k), mez(-9, -24, k)], manoD: [TX + 8, mez(20, 34, k), mez(-9, -24, k)], panza: u > 1.3 ? 1 : 0.4, baba: 1 }) } }] },
  { color: NAR, tomas: [   // Tito y sus papás salieron rodando por la calle, en pijama. Llenos de baba, pero bien.
    { ...noche, alcance: 40, cam: { de: [TX + 1, 4.5, 24], a: [TX + 0.6, 4.5, 22.5], mira: [TX - 1, 2.5, 7], fov: 58 }, sfx: [{ s: 'boing', t: 0.2, gain: -8 }, { s: 'golpe', t: 1.4, gain: -8 }],
      haz(S, u) { S.casaT.visible = false; S.lotes.visible = true; [[S.tito, -2, 0.8], [S.papa, 0, 1], [S.mama, 2.4, 1]].forEach(([c, dz, e], i) => { const k = cl(u / 1.8); pon(c, mez(TX - 7, TX + 4 - i * 3, k), 7 + dz * 1.4, 0, 'asombro'); const a = k * 4 * Math.PI, h = 2.4 * e; c.root.rotation.set(0, 0, -a); c.root.position.x -= h * Math.sin(a); c.root.position.y = h - h * Math.cos(a) }); sucio(S, S.tito, S.papa, S.mama) } },
    { on: 'Llenos', ...noche, alcance: 40, cam: { de: [TX + 0.5, 4.6, 17], a: [TX + 0.4, 4.6, 16], mira: [TX, 4, 7], fov: 46 }, sfx: { s: 'sorbo', t: 0.5, gain: -8 },
      haz(S, u) { S.casaT.visible = false; S.lotes.visible = true; pon(S.papa, TX - 2.6, 7, 10, 'asombro'); pon(S.tito, TX, 7.6, 0, 'asombro'); pon(S.mama, TX + 2.6, 7, -10, 'calma'); S.papa.pose({ armR: [150, 10] }); S.mama.pose({ armL: [40, 20], armR: [40, -20] }); S.tito.pose({ armL: [60 + 30 * Math.sin(u * 6), 30], armR: [60 - 30 * Math.sin(u * 6), 30] }); sucio(S, S.tito, S.papa, S.mama); S.frente = [TX, 7, 14, 9] } }] },
  { color: NAR, tomas: [   // Esa semana desaparecieron tres casas más. Y nadie había tirado nada.
    { luz: 'dia', alcance: 70, cam: { de: [TX + 4, 13, 21], a: [TX + 14, 13, 21], mira: [TX + 10, 2, -10], fov: 50, lineal: 1 }, sfx: { s: 'viento', gain: -8 },
      haz(S, u) { S.bh.forEach((h) => (h.visible = false)); S.casaT.visible = false; S.lotes.visible = true; pon(S.v[4], TX + 14, 6, 180, 'asombro'); pon(S.v[5], TX + 22, 6, 200, 'asombro') } },
    { on: 'nadie', luz: 'dia', alcance: 40, cam: { de: [TX + 18, 4.6, 18], a: [TX + 18, 4.6, 17], mira: [TX + 18, 4, 6], fov: 42 }, sfx: { s: 'confundido_reverb', gain: -12 },
      haz(S, u) { S.bh.forEach((h) => (h.visible = false)); S.casaT.visible = false; S.lotes.visible = true; [[S.v[4], -1.7], [S.v[5], 1.7]].forEach(([c, dx], i) => { pon(c, TX + 18 + dx, 6, -dx * 10, 'sospecha'); c.pose({ armL: [30, -60 * suave(u / 0.4)], armR: [30, -60 * suave(u / 0.4)], head: [0, 0, 10 * (i ? 1 : -1)] }) }) } }] },
  { color: TI, tomas: [   // ¡Yo solo tiré un brócoli!
    { luz: 'dia', alcance: 40, cam: { de: [TX + 0.2, 3.8, 13.4], a: [TX + 0.2, 3.8, 12.8], mira: [TX, 3.2, 7], fov: 40 },
      haz(S, u, p, env) { S.bh.forEach((h) => (h.visible = false)); S.casaT.visible = false; S.lotes.visible = true; pon(S.tito, TX, 7, 0, 'llanto'); dice(S.tito, 'llanto', env); S.tito.pose({ armL: [50, -30], armR: [50, -30], head: [-14, 0, 0] }); sucio(S, S.tito) } }] },
  { color: NAR, tomas: [   // Así que esa noche hice lo prohibido.
    { ...noche, cam: { de: [0.4, 4.8, 22], a: [0.3, 4.8, 19.5], mira: [0, 4.4, 8], fov: 40 }, sfx: { s: 'pasos', gain: -8 },
      haz(S, u) { anda(S.sticky, 0, 4, 1.4, u, 0, 'decidido'); S.sticky.pose({ armR: [50, 0] }); lleva(S.sticky, 'R', S.san, -1.6, 0.5); S.frente = [2, 7, 18, 9] } }] },
  { color: NAR, tomas: [   // Fui a la plaza y tiré mi sándwich a la basura. Completo.
    { ...noche, alcance: 60, cam: { de: [13, 5, -35], a: [12, 5, -36.5], mira: [3, 3.5, -40], fov: 44 }, sfx: { s: 'puerta', t: 1.2, gain: -12 },
      haz(S, u) { S.boteP.visible = true; S.boteP.tapa(suave((u - 1.1) / 0.4)); const k = cl((u - 1.7) / 0.5); pon(S.sticky, 2.4, -40, 90, 'decidido'); S.sticky.pose({ armR: [70 + 30 * k, 0] }); if (k < 1) lleva(S.sticky, 'R', S.san, -1.6, 0.5); else S.san.visible = false } },
    { on: 'Completo', ...noche, alcance: 30, cam: { de: [7.4, 5.4, -35], a: [7.1, 5.3, -35.5], mira: [4.4, 1.9, -40], fov: 40 }, sfx: { s: 'golpe', gain: -8 },
      haz(S, u) { S.boteP.visible = true; S.boteP.tapa(1); suelta(S, S.san); S.san.position.set(4.4, 2.2, -40); S.san.rotation.set(0.2, 0.6, 0.1) } }] },
  { color: NAR, tomas: [   // El suelo tembló. Y la boca bajó hasta mí.
    { ...noche, alcance: 120, cam: { de: [10, 3.5, -27], a: [9.5, 3.8, -29], mira: [-5, 12, -70], fov: 52 }, sfx: [{ s: 'boom_grave', t: 0.1, gain: -2 }, { s: 'boom_grave', t: 0.8, gain: -4 }],
      haz(S, u) { S.boteP.visible = true; S.boteP.tapa(0); pon(S.sticky, 2.4, -40, 30, 'terror'); S.sacude = 0.35 * (1 - suave(u / 1.4)); G(S, { pos: [4, 0, -110 + u * 6], t: u, paso: u * 1.6, ojos: 1, nariz: 1 }) } },
    { on: 'boca', ...noche, alcance: 100, cam: { de: [8, 2.4, -30], a: [7.6, 2.2, -31], mira: [0, 14, -55], fov: 62 }, sfx: [{ s: 'riser', gain: -8 }, { s: 'burbujeo', t: 0.8, gain: -6 }],
      haz(S, u) { pon(S.sticky, 2.4, -40, 180, 'terror'); manos(S.sticky, 1); const k = suave(u / 1.4); G(S, { pos: [3, 0, -90], t: u, ojos: 1, agacha: mez(10, 36, k), boca: mez(0.2, 1, k), baba: 1, manoI: [-14, 1, -52], manoD: [18, 1, -52] }) } }] },
  { color: NAR, tomas: [   // Me tragó.
    { ...noche, alcance: 60, cam: { de: [3, 8, -34], a: [3, 8.4, -36], mira: [3, 18, -60], fov: 56 }, sfx: [{ s: 'comer_caricatura', t: 0.1, gain: -6 }, { s: 'corte_seco', t: 0.5, gain: -6 }],
      haz(S, u) { G(S, { pos: [3, 0, -90], t: u, ojos: 1, agacha: 36, boca: 1 - suave(u / 0.45), baba: 1, manoI: [-14, 1, -52], manoD: [18, 1, -52] }); S.negro = suave((u - 0.35) / 0.15) } }] },
  { color: NAR, tomas: [   // Adentro todo era tibio y verde... y ahí estaban las casas, enteras, con la luz prendida.
    { luz: 'interior', alcance: 60, cam: { de: [PX + 2, 3, 22], a: [PX + 1.6, 3.6, 18], mira: [PX, 4, 0], fov: 44 }, sfx: { s: 'burbujeo', gain: -6 },
      haz(S, u) { S.P.pon(u); pon(S.sticky, PX, 6, 0, u < 0.7 ? 'asombro' : 'miedo'); cabeza(S.sticky, -10, Math.sin(u * 1.4) * 40); sucio(S, S.sticky); S.frente = [PX + 2, 7, 14, 10, '#c8ffb0'] } },
    { on: 'casas', luz: 'interior', alcance: 80, cam: { de: [PX + 7, 3, 13], a: [PX + 6.4, 3.2, 12], mira: [PX - 3, 9, -8], fov: 58 }, sfx: { s: 'angel', gain: -14 },
      haz(S, u) { S.P.pon(u + 3); pon(S.sticky, PX + 1, 4, 100, 'asombro'); cabeza(S.sticky, -30, 0); sucio(S, S.sticky) } }] },
  { color: NAR, tomas: [   // Pero no había comida. Ni una migaja.
    { luz: 'interior', alcance: 60, cam: { de: [PX + 5, 5.6, 14], a: [PX + 4.4, 5.4, 13], mira: [PX, 2.6, 4], fov: 44 }, sfx: { s: 'silencio_incomodo2', gain: -14 },
      haz(S, u) { S.P.pon(u + 6); pon(S.sticky, PX, 4, 30 - 60 * Math.sin(u * 1.2), 'sospecha'); S.sticky.pose({ armL: [40, -50], armR: [40, -50], head: [26, 0, 0], torso: [16, 0, 0] }); sucio(S, S.sticky); S.frente = [PX + 3, 7, 10, 9, '#c8ffb0'] } }] },
  { color: NAR, tomas: [   // No se comía las casas. Las guardaba. Seguía el olor de la comida tirada... y nunca encontraba nada.
    { luz: 'interior', alcance: 60, cam: { de: [PX - 5, 5, 16], a: [PX - 4.4, 5, 15], mira: [PX + 2, 8, -14], fov: 48 },
      haz(S, u) { S.P.pon(u + 9); pon(S.sticky, PX - 2, 6, 10, 'triste'); cabeza(S.sticky, -24, 0); sucio(S, S.sticky) } },
    { on: 'Seguía', ...noche, alcance: 100, cam: { de: [14, 10, 0], a: [12, 11, -4], mira: [0, 30, -50], fov: 50 }, sfx: { s: 'sorbo', t: 0.3, gain: -8 },
      haz(S, u) { S.boteP.visible = true; S.boteP.tapa(1); G(S, { pos: [3, 0, -90], t: u, ojos: 0.45, agacha: 26, nariz: 0.5 + 0.5 * Math.abs(Math.sin(u * 3)), mira: [0, -0.8], manoI: [-6, 1, -50], manoD: [8, 3.2, -41], abre: 0.4, baba: 0.3 }) } }] },
  { color: NAR, tomas: [   // Tenía hambre desde hacía cien años.
    { ...noche, alcance: 100, cam: { de: [12, 24, -30], a: [11, 25, -34], mira: [3, 34, -74], fov: 48 }, sfx: { s: 'burbujeo', gain: -6 },
      haz(S, u) { G(S, { pos: [3, 0, -90], t: u, ojos: 0.35, agacha: 18, mira: [0, -1], panza: 0.4 + 0.4 * Math.abs(Math.sin(u * 2.4)), baba: 0.2 }) } }] },
  { color: NAR, tomas: [   // Y por la panza vi quién tiraba comida cada noche: Don Pancracio, el del restaurante, vaciando sus ollas en el río.
    { luz: 'interior', alcance: 60, cam: { de: [PX + 2.5, 5.2, -19], a: [PX + 2.2, 5.1, -20], mira: [PX + 1, 4.6, -28], fov: 46 },
      haz(S, u) { S.P.pon(u + 12); pon(S.sticky, PX + 1, -28, 15, 'sospecha'); manos(S.sticky, 0); S.sticky.pose({ armL: [90, 0], armR: [90, 0] }); sucio(S, S.sticky); S.frente = [PX + 1, 8, -20, 10, '#c8ffb0'] } },
    { on: 'Don', ...noche, alcance: 50, cam: { de: [RX + 12, 5, RZ + 10], a: [RX + 11, 5, RZ + 9], mira: [RX, 3, RZ + 5], fov: 44 }, sfx: [{ s: 'burbujeo', gain: -10 }, { s: 'sorbo', t: 1.2, gain: -10 }],
      haz(S, u) { S.velo.visible = true; S.rio.visible = true; pon(S.pan, RX, RZ + 4, 0, 'sospecha'); S.pan.pose({ armL: [100, 10], armR: [100, -10], torso: [10, 0, 0] }); S.oll.visible = true; S.oll.position.set(RX, 2.6, RZ + 6.2); S.oll.rotation.set(1.1, 0, 0); S.oll.chorro(u, 1) } }] },
  { color: NAR, tomas: [   // Al día siguiente, el pueblo armó una mesa larguísima en la plaza.
    { luz: 'dia', alcance: 80, cam: { de: [14, 26, 40], a: [10, 22, 34], mira: [0, 2, -6], fov: 46 }, sfx: { s: 'campana', gain: -10 },
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(0); S.v.forEach((c, i) => anda(c, (i % 2 ? 4.2 : -4.2), -18 + i * 6, 0.8, u, i % 2 ? 180 : 0, 'feliz', i)) } }] },
  { color: NAR, tomas: [   // Don Pancracio cocinó todas sus sobras... y El Tragón comió por primera vez.
    { luz: 'dia', alcance: 60, cam: { de: [6, 5, 30], a: [5, 5, 28], mira: [0, 3, 16], fov: 42 }, sfx: { s: 'pop', t: 0.6, gain: -10 },
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(cl(u / 1.4)); pon(S.pan, 3.6, 19, -60, 'feliz'); S.pan.pose({ armL: [70, 10], armR: [70, -10] }); S.oll.visible = true; suelta(S, S.oll); S.oll.position.set(3.0, 0, 21); S.v.slice(0, 4).forEach((c, i) => pon(c, i % 2 ? 4.2 : -4.2, 6 + i * 3, i % 2 ? -90 : 90, 'feliz')) } },
    { on: 'Tragón', luz: 'dia', alcance: 110, cam: { de: [-8, 12, 42], a: [-7, 13, 38], mira: [0, 30, -30], fov: 52 }, sfx: [{ s: 'comer_caricatura', t: 0.5, gain: -8 }, { s: 'awww', t: 1.6, gain: -14 }],
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(1 - cl(u / 2.4)); const c = Math.abs(Math.sin(u * 2.2)); G(S, { pos: [0, 0, -52], t: u, ojos: 1, agacha: 16, boca: 0.2 + 0.7 * c, manoI: [-2, 4 + 10 * c, -20 + 2 * c], manoD: [2.4, 4 + 10 * (1 - c), -18], abre: 0.8, panza: 0.8, baba: 0.6 }); S.v.slice(0, 4).forEach((c2, i) => { pon(c2, i % 2 ? 4.2 : -4.2, -8 + i * 4, i % 2 ? -150 : 150, 'feliz'); c2.pose({ armR: [140, 0] }) }) } }] },
  { color: NAR, tomas: [   // Escupió las casas, una por una. Un poco babosas, pero enteras.
    { luz: 'dia', alcance: 110, cam: { de: [TX + 24, 6, 34], a: [TX + 22, 7, 30], mira: [TX, 18, -14], fov: 54 }, sfx: [{ s: 'pop', t: 0.4, gain: -6 }, { s: 'pop', t: 1.2, gain: -6 }, { s: 'pop', t: 2.0, gain: -6 }],
      haz(S, u) { S.lotes.visible = false; S.nCasas = 3; const casas = [[S.bh[0], TX - 18, 0.2], [S.casaT, TX, 1.0], [S.bh[1], TX + 18, 1.8]]; G(S, { pos: [TX, 0, -62], t: u, ojos: 1, agacha: 10, boca: Math.max(...casas.map(([, , t0]) => Math.max(0, 1 - Math.abs(u - t0 - 0.1) * 3))), baba: 1 })
        for (const [h, x, t0] of casas) { const k = cl((u - t0) / 0.7); h.visible = u > t0; h.position.set(mez(TX, x, k), 36 * (1 - k) + 6 * Math.sin(k * Math.PI), mez(-38, -10, k)); h.scale.setScalar(mez(0.4, 1, k)); h.rotation.set((1 - k) * 0.5, 0, 0) } S.bh[2].visible = u > 2.4 } },
    { on: 'babosas', luz: 'dia', alcance: 50, cam: { de: [TX + 5, 9, 12], a: [TX + 4.6, 9, 11], mira: [TX, 10, -6], fov: 46 }, sfx: { s: 'sorbo', gain: -8 },
      haz(S, u) { S.gotas.visible = true; S.gotas.children.forEach((g, i) => { g.position.y = g.userData.y - ((u * 1.3 + i * 0.37) % 1) * 2.2 }) } }] },
  { color: NAR, tomas: [   // Ahora cenamos todos con él. Y Tito ya come brócoli.
    { luz: 'tarde', alcance: 110, cam: { de: [-10, 10, 32], a: [-8, 11, 28], mira: [0, 14, -20], fov: 52 }, sfx: { s: 'campana', gain: -12 },
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(0.7); G(S, { pos: [0, 0, -52], t: u, ojos: 1, agacha: 14, boca: 0.3 + 0.3 * Math.abs(Math.sin(u * 2)), manoI: [-6, 4, -18], manoD: [6, 4, -18], abre: 0.5, panza: 0.7, baba: 0.3 }); S.v.forEach((c, i) => pon(c, i % 2 ? 4.2 : -4.2, -14 + i * 5, i % 2 ? -90 : 90, 'feliz')); pon(S.sticky, -4.2, 16, 90, 'feliz'); pon(S.abu, 4.2, 12, -90, 'feliz') } },
    { on: 'Tito', luz: 'tarde', alcance: 40, cam: { de: [4.5, 5, 3.3], a: [4.1, 5, 3.3], mira: [-4.2, 4.2, 3.3], fov: 56 }, sfx: { s: 'comer_caricatura', t: 0.6, gain: -12 },
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(0.7); pon(S.tito, -4.2, 2, 90, 'feliz'); const k = Math.abs(Math.sin(u * 3)); S.tito.pose({ armR: [80 + 60 * k, -20] }); lleva(S.tito, 'R', S.bro, -1.6, 0.4); S.bro.scale.setScalar(0.7); pon(S.sticky, -4.2, 4.7, 90, 'feliz'); cabeza(S.sticky, 0, -40) } }] },
  { color: NAR, tomas: [   // Pero anoche, El Tragón olió algo. Algo que alguien dejó en el plato.
    { ...noche, alcance: 100, cam: { de: [10, 52, 14], a: [9, 52.5, 11], mira: [0, 59, -36], fov: 40 }, sfx: { s: 'sorbo', t: 0.4, gain: -6 },
      haz(S, u) { calleG(S, u, { pos: [0, 0, -60], nariz: suave((u - 0.2) / 0.6), mira: [Math.sin(u * 2) * 0.8, 0] }) } },
    { on: 'Algo', ...noche, alcance: 30, cam: { de: [0.8, 5.4, 4.2], a: [0.6, 5.0, 3.6], mira: [0, 3, 0], fov: 40 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u) { S.mesa.visible = true; S.mesa.platos(0); S.solo.visible = true } }] },
  { color: NAR, tomas: [   // Y se asomó... hacia aquí.
    { luz: 'oscuro', alcance: 100, cam: { de: [0, 40, 40], a: [0, 42, 34], mira: [0, 50, -20], fov: 50, frena: 1 }, sfx: { s: 'corte_seco', t: 0.6, gain: -6 },
      haz(S, u) { const k = suave(u / 1.1); G(S, { pos: [0, 0, -40], t: u, ojos: 1, agacha: mez(-6, 18, k), mira: [0, 0], baba: 0.8 }) } }] },
  { color: TR, tomas: [   // ¿Vas a terminar eso?   (silencio total antes; corte seco al terminar)
    { luz: 'oscuro', alcance: 100, cam: { de: [0, 44, 58], a: [0, 44, 52], mira: [0, 44, -20], fov: 50, frena: 1 }, sfx: { s: 'latido', gain: -6 },
      haz(S, u, p, env) { G(S, { pos: [0, 0, -40], t: u, ojos: 1.2, agacha: 18, mira: [0, -0.2], boca: boca(env), baba: 1, panza: 0.3 }) } }] },
]
const humano = (q) => { const n = parseInt(someone(q).look.skin.slice(1), 16); return (n >> 16) >= ((n >> 8) & 255) && ((n >> 8) & 255) >= (n & 255) }

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts(); await precargar(['grass', 'cobble', 'stone', 'tiles', 'planks', 'shingle', 'brick', 'wood', 'fabric'])
    const S = { scene, L: luces(scene), C: calle(), G: tragon(), P: panza(), H: cuarto(), K: cocina() }
    S.sticky = Classic({ name: 'sticky', skin: '#f4f4f4', skinKeep: true, hair: { style: 'none' }, top: { kind: 'suit', color: '#1c1c26', tie: '#101014' }, pants: { kind: 'plain', color: '#15151b', shoes: '#08080a' }, wear: [['nerd', '#111111'], ['scarf', '#2a7af2'], ['bowtie', '#101014'], ['bracelet', '#26262c']] }); S.sticky.piel = '#f4f4f4'
    S.tito = Classic({ name: 'tito', skin: '#e8b88c', skinKeep: true, scale: 0.78, hair: { style: 'none' }, top: { kind: 'onesie', color: '#4caf50', inner: '#d8f0c0' }, pants: { kind: 'plain', color: '#4caf50' }, wear: [['animalhood', 'dino', '#4caf50', '#d8f0c0']] }); S.tito.piel = '#e8b88c'
    S.papa = Classic({ name: 'papaTito', skin: '#e8b88c', skinKeep: true, hair: { style: 'slick', color: '#2a1c16' }, top: { kind: 'stripes', color: '#6f8fd0', ink: '#ffffff' }, pants: { kind: 'plain', color: '#6f8fd0' }, wear: ['moustache'] }); S.papa.piel = '#e8b88c'
    S.mama = Classic({ name: 'mamaTito', skin: '#e8b88c', skinKeep: true, body: 'girl', hair: { style: 'bun', color: '#5a3420' }, top: { kind: 'blouse', color: '#f2a6c8' }, pants: { kind: 'plain', color: '#f2a6c8' } }); S.mama.piel = '#e8b88c'
    S.abu = Classic({ name: 'chela', skin: '#f2c9a0', skinKeep: true, body: 'old', scale: 0.92, hair: { style: 'bun', color: '#d8d8dc' }, top: { kind: 'sweater', color: '#e2574c', inner: '#ffffff' }, pants: { kind: 'skirt', color: '#5a5d63' }, wear: ['nerd'] }); S.abu.piel = '#f2c9a0'
    S.coc = Classic({ name: 'cocinera', skin: '#c98d62', skinKeep: true, body: 'girl', hair: { style: 'ponytail', color: '#1c1410' }, top: { kind: 'chef', color: '#f6f6f6', tie: '#2e9c6a' }, pants: { kind: 'plain', color: '#22242c' }, wear: ['chefhat'] }); S.coc.piel = '#c98d62'
    S.pan = Classic({ name: 'pancracio', skin: '#f2c9a0', skinKeep: true, body: 'chubby', hair: { style: 'none' }, top: { kind: 'chef', color: '#f6f6f6', tie: '#d8322c' }, pants: { kind: 'stripe', color: '#22242c' }, wear: ['chefhat', 'moustache'] }); S.pan.piel = '#f2c9a0'
    const libres = Array.from({ length: 90 }, (_, i) => i + 211).filter((q) => humano(q) && !someone(q).look.worn.length); S.v = libres.slice(0, 6).map((q) => someone(q))
    S.todos = [S.sticky, S.tito, S.papa, S.mama, S.abu, S.coc, S.pan, ...S.v]; for (const c of S.todos) scene.add(c.root)
    // baba pegada (Tito, sus papás y Sticky)
    const bm = new T.MeshStandardMaterial({ color: '#cfeea8', roughness: 0.05, transparent: true, opacity: 0.7, emissive: '#3a5a1a', emissiveIntensity: 0.2 }), r = azar(9)
    S.slime = new Map([S.tito, S.papa, S.mama, S.sticky].map((c) => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const o = new T.Mesh(new T.SphereGeometry(0.1 + r() * 0.12, 12, 10), bm); o.position.set((i % 2 ? 1 : -1) * (0.5 + r() * 0.2), 0.2 + r() * 1.1, 0.35 + r() * 0.2); o.scale.set(1, 1.6, 0.5); g.add(o) } c.parts.head.parent.add(g); return [c, g] }))
    // barrio de Tito
    S.casaT = casa(2); S.casaT.position.set(TX, 0, -10); S.bh = [[5, -18], [1, 18], [7, 36]].map(([k, x]) => { const h = casa(k); h.position.set(TX + x, 0, -10); return h })
    const barrio = new T.Group(); caja(barrio, 90, 0.06, 12, M('#b3a398', { tex: 'cobble', rug: 0.9 }), TX + 8, -0.02, 8, 7); for (const [k, x] of [[6, -6], [0, 12]]) { const h = casa(k); h.position.set(TX + x, 0, 32); h.rotation.y = Math.PI; barrio.add(h) }
    for (const x of [-26, 8, 28]) farol(barrio, TX + x, 2.8); const rr = azar(4); for (const x of [-30, -9, 9, 27, 45]) arbol(barrio, TX + x, -1.5, 0.7, rr); fundir(barrio)
    S.lotes = new T.Group(); for (const x of [-18, 0, 18, 36]) { caja(S.lotes, 12, 0.12, 10, M('#6b5038', { rug: 1 }), TX + x, 0, -10); caja(S.lotes, 13, 0.6, 0.6, M('#9a9086', { tex: 'stone' }), TX + x, 0, -4.7) }
    S.bote = bote(); S.bote.position.set(TX + 4.6, 0, 1); S.buz = new T.Group(); { const b = (await import('../cine/comida.js')).buzon(); S.buz.add(b) } S.buz.position.set(TX + 6, 0, -2)
    S.marco = new T.Group(); { const m = M('#f2ede2'); caja(S.marco, 0.5, 9, 0.3, m, TX + 0.6, 4, 24); caja(S.marco, 0.5, 9, 0.3, m, TX + 5.6, 4, 24); caja(S.marco, 5.6, 0.5, 0.3, m, TX + 3.1, 12.6, 24); caja(S.marco, 5.6, 0.5, 0.3, m, TX + 3.1, 4, 24) }
    // cocina y fonda (KX), cuarto (X), panza (PX), río (RX, RZ)
    S.K.root.children.filter((g) => g.isGroup).forEach((g) => (g.visible = false)); S.H.root.position.set(X, 0, 0); S.K.root.position.set(KX, 0, 0); S.P.root.position.set(PX, 0, 0)
    S.mesaK = new T.Group(); caja(S.mesaK, 4.4, 0.3, 3, M('#8a5a36', { tex: 'wood' }), KX, 2.7, 0.6); for (const [x, z] of [[-2, -0.8], [2, -0.8], [-2, 2], [2, 2]]) caja(S.mesaK, 0.3, 2.7, 0.3, M('#8a5a36', { tex: 'wood' }), KX + x, 0, 0.6 + z)
    S.fonda = rotulo('FONDA', 5, 1.4, { fondo: '#c4262c', tinta: '#ffffff', fuente: '900 170px Arial' }); S.fonda.position.set(KX, 9.6, -5.2)
    S.rio = new T.Group(); caja(S.rio, 120, 0.1, 16, new T.MeshStandardMaterial({ color: '#2a5a8a', roughness: 0.1, metalness: 0.2 }), RX, -0.3, RZ + 14); caja(S.rio, 120, 0.4, 1, M('#9a9086', { tex: 'stone' }), RX, -0.3, RZ + 6)
    { const h = casa(3); h.position.set(RX - 14, 0, RZ - 12); S.rio.add(h); const t = rotulo('RESTAURANTE', 7, 1.3, { fondo: '#2a2a32', tinta: '#ffd23a', fuente: '900 120px Arial' }); t.position.set(RX - 14, 14.6, RZ - 6.2); S.rio.add(t) }
    S.velo = velo(); S.luna = luna(14); S.luna.position.set(TX + 10, 150, -300)
    // utilería
    S.pl = [0, 1, 2, 3].map((i) => plato(1, i + 7)); S.bro = brocoli(); S.san = sandwich(); S.oll = olla(); S.boteP = bote(); S.boteP.position.set(4.4, 0, -40); S.cuch = cucharon(); S.dog = perro(1.9)
    S.mesa = mesa(44); S.mesa.position.set(0, 0, 0); S.solo = plato(0.5, 33); S.solo.position.set(0, 3.02, 0.2)
    S.gotas = new T.Group(); { const gm = new T.MeshStandardMaterial({ color: '#cfeea8', roughness: 0.05, transparent: true, opacity: 0.8 }); for (let i = 0; i < 14; i++) { const o = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), gm); o.scale.set(1, 1.8, 1); o.position.set(TX - 6 + i * 0.9, 0, -4.4 + (i % 3) * 0.2); o.userData.y = 12 + (i % 4) * 0.6; S.gotas.add(o) } }
    S.cosas = [S.G.root, S.P.root, S.casaT, ...S.bh, S.lotes, S.bote, S.buz, S.marco, S.mesaK, S.fonda, S.rio, S.velo, S.luna, ...S.pl, S.bro, S.san, S.oll, S.boteP, S.cuch, S.dog, S.mesa, S.solo, S.gotas]
    scene.add(S.C.root, S.H.root, S.K.root, barrio, ...S.cosas); S.cosas.push(...S.slime.values()); return S
  },
  update(env) {
    const { state: S, scene, camera } = env, q = tomaDe(lineas, env), c = q.toma.cam, m = c.miraA ?? c.mira
    for (const x of S.todos) x.root.visible = false
    for (const x of S.cosas) x.visible = false
    S.casaT.visible = true; S.casaT.position.set(TX, 0, -10); S.casaT.rotation.set(0, 0, 0); S.casaT.scale.setScalar(1); S.bh.forEach((h, i) => { h.visible = true; h.position.set(TX + [-18, 18, 36][i], 0, -10); h.rotation.set(0, 0, 0); h.scale.setScalar(1) }); S.bote.visible = true; S.bote.tapa(0); S.buz.visible = true; S.buz.position.set(TX + 6, 0, -2); S.buz.rotation.set(0, 0, 0)
    for (const p of S.pl) { p.lleno(1); p.scale.setScalar(1) } S.bro.scale.setScalar(1)
    S.luna.position.set(TX + 10, 150, -300); S.frente = null; S.ventana = 0; S.sacude = 0; S.negro = 0; S.nCasas = 3; S.cameoEn = null; S.H.lampara(0); S.H.cortina(0.3); S.H.cobija(false)
    S.q = q; S.cam = camera; S.foco = c.foco; S.t = env.globalT
    q.toma.haz(S, q.u, q.p, env); camara(camera, c, q.p, env.globalT)
    if (S.sacude) { const t = env.globalT; camera.position.x += Math.sin(t * 47) * S.sacude; camera.position.y += Math.sin(t * 61 + 1) * S.sacude; camera.updateMatrixWorld(true) }
    if (S.velo.visible) { const d = 1.2, h = 2 * d * Math.tan(camera.fov * Math.PI / 360) * 1.05, f = new T.Vector3(); camera.getWorldDirection(f); S.velo.position.copy(camera.position).addScaledVector(f, d); S.velo.quaternion.copy(camera.quaternion); S.velo.scale.set(h * camera.aspect, h, 1) }
    S.luz = ponerLuz(S.L, scene, camera, typeof q.toma.luz === 'function' ? q.toma.luz(q.u) : q.toma.luz ?? 'dia', [m[0], 0, m[2]], q.toma.alcance ?? 40); S.C.noche(S.luz)
    S.L.cara.intensity = S.frente?.[3] ?? 0; S.L.cara.color.set(S.frente?.[4] ?? '#dce8ff'); if (S.frente) S.L.cara.position.set(S.frente[0], S.frente[1], S.frente[2])
    window.FK_SHOT = `${env.index}:${q.n}`; sonidos(env, q)
  },
  render({ renderer, scene, camera, state: S }) { pintar({ renderer, scene, camera, L: S.luz, t: S.t, foco: S.foco }) },
  overlay(env) {
    const { state: S, ctx, W, H } = env
    if (S.negro > 0) { ctx.save(); ctx.globalAlpha = S.negro; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore() }
    if (S.ventana) {   // marco de la ventana desde donde lo vi
      ctx.save(); ctx.strokeStyle = '#efe8da'; ctx.lineWidth = W * 0.07; ctx.strokeRect(W * 0.035, H * 0.02, W * 0.93, H * 0.96); ctx.lineWidth = W * 0.03; ctx.beginPath(); ctx.moveTo(0, H * 0.3); ctx.lineTo(W, H * 0.3); ctx.stroke(); ctx.restore()
    }
    if (env.globalT < 1.7) {   // gancho del primer segundo (regla del CEO): la regla en grande, de golpe
      const k = Math.min(1, env.globalT / 0.12), f = env.globalT > 1.45 ? (1.7 - env.globalT) / 0.25 : 1, z = 1.18 - 0.18 * k
      ctx.save(); ctx.globalAlpha = Math.max(0, f); ctx.translate(W / 2, H * 0.2); ctx.scale(z, z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
      ctx.font = `${Math.round(W * 0.125)}px "Lilita One"`
      for (const [t, y, c] of [['NO TIRES', -W * 0.07, '#ffffff'], ['COMIDA', W * 0.07, '#7dff4a']]) { ctx.lineWidth = W * 0.022; ctx.strokeStyle = '#000'; ctx.strokeText(t, 0, y); ctx.fillStyle = c; ctx.fillText(t, 0, y) }
      ctx.restore()
    }
    if (CAMEO && S.cameoEn) {   // cartelito del cameo sobre la cocinera
      const p = S.cameoEn.root.localToWorld(new T.Vector3(0, 7.6, 0)).project(S.cam), x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H
      ctx.save(); ctx.font = `700 ${Math.round(W * 0.045)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(CAMEO).width + W * 0.05
      ctx.fillStyle = 'rgba(10,10,20,0.72)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - W * 0.04, w, W * 0.08, W * 0.02); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.fillText(CAMEO, x, y); ctx.restore()
    }
    subtitulo(env, lineas[env.index].color)
  },
}
