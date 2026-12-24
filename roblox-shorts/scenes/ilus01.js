// Largo "11 días sin dormir" en estilo ilustrado 3D: sets 3D de caricatura (cine/toon.js) con los personajes 2D
// recortados (cine/recorte.js) y cámara 3D de verdad (grúas, giros alrededor, acercamientos de golpe, contrapicados).
import * as T from 'three'
import { tomaDe, camara, sonidos, cl, suave, mez } from '../cine/nucleo.js'
import { depa, calle, luz, esfera } from '../cine/toon.js'
import { recorte, STICKY, LUPE, GESTOS, cabeza, forma, elipse, cajaR, trazo, TINTA } from '../cine/recorte.js'

const CX = 300   // la calle vive lejos del depa
const SILLA = [-0.4, -1.45], ST0 = [0.4, -0.7], LU0 = [3.3, -0.6], SEN = [CX + 6, -1.6]
const STC = [CX + 4.6, -2.0], LUC = [CX + 2.9, -2.5]

// cámara: de → a, mirando mira → miraA
const K = (de, a, mira, miraA, fov = 38, fovA, o = {}) => ({ de, a, mira, miraA: miraA ?? mira, fov, fovA: fovA ?? fov, ...o })
const quien = { S: 'sticky', L: 'lupe', N: null }

function hookCalle(S, u, cara = true) {
  S.lugar = 'calle'; S.senal = cara
  S.st = { x: STC[0], z: STC[1], mira: 1, cara: 'feliz', pose: GESTOS.saluda(u) }
  S.lu = { x: LUC[0], z: LUC[1], mira: 1, cara: 'asombro', pose: { brazoD: [150, 70] } }
}
const sentado = (S, cara, pose = {}) => { S.st = { x: SILLA[0], z: SILLA[1], y: 0.33, mira: 1, cara, pose: { sentado: true, ...pose } } }

const LINEAS = [
  { q: 'N', tomas: [
    { cam: K([CX - 6, 9, 7.5], [CX + 2.8, 1.9, 4.6], [CX + 1, 0, -3], [CX + 4.6, 1.4, -2], 50, 38), hz: (S, u) => hookCalle(S, u), sfx: [{ s: 'whoosh_drive', gain: -8 }] },
    { on: 'saludó', cam: K([CX + 2.6, 1.0, 3.2], [CX + 4.4, 1.2, 2.6], [CX + 5.1, 1.8, -1.8], [CX + 5.2, 2.0, -1.8], 44, 38, { frena: true }), hz: (S, u) => hookCalle(S, u), sfx: [{ s: 'boing', t: 0.2, gain: -10 }] },
  ] },
  { q: 'N', tomas: [
    { cam: K([CX + 5.0, 1.7, 1.2], [CX + 3.5, 3.4, 9.5], [CX + 5.0, 1.6, -1.8], [CX + 4.5, 1.6, -2], 40, 46), hz: (S, u) => { hookCalle(S, u, true); S.st.cara = 'feliz'; S.lu.cara = 'sospecha'; S.lu.pose = GESTOS.cruzado() } },
    { on: 'cerebro', inserto: 'cerebro', sfx: [{ s: 'whoosh_drive', gain: -8 }] },
  ] },
  { q: 'N', rotulo: 'LA IDEA', tomas: [
    { cam: K([-5.5, 4.2, 6.5], [-0.6, 2.0, 2.8], [-1, 0.6, -2.5], [0, 1.0, -1.6], 44, 40), hz: (S, u) => { S.lugar = 'depa'; sentado(S, 'normal', GESTOS.taza()) }, sfx: [{ s: 'whoosh_drive', gain: -8 }] },
    { on: 'calculadora', inserto: 'calc', sfx: [{ s: 'clic', t: 0.1, gain: -4 }, { s: 'clic', t: 0.45, gain: -4 }] },
  ] },
  { q: 'S', tomas: [
    { cam: K([0.9, 0.55, 1.6], [0.25, 0.75, 0.9], [-0.35, 1.35, -1.45], [-0.4, 1.4, -1.45], 42, 38), hz: (S, u) => { S.lugar = 'depa'; sentado(S, 'normal', GESTOS.explica(u)) } },
    { on: 'tercio', inserto: 'tercio', sfx: [{ s: 'pop_drive', gain: -6 }] },
  ] },
  { q: 'S', tomas: [
    { cam: K([0.4, 1.6, 3.6], [0.4, 1.55, 1.9], [0.4, 1.55, -0.7], null, 50, 30, { frena: true }), cartel: ['¡25 AÑOS', 'DORMIDO!'], temblor: 0.6, hz: (S, u) => { S.lugar = 'depa'; S.st = { x: ST0[0], z: ST0[1], mira: 1, cara: 'grito', pose: GESTOS.grita(u) } }, sfx: [{ s: 'boing', gain: -10 }] },
    { on: 'ojos', cam: K([-6.2, 5.5, 1.2], [-6.0, 3.0, -1.2], [-6.6, 0.7, -3.6], null, 40, 36), hz: (S) => { S.lugar = 'depa'; S.cama = true }, sfx: [{ s: 'ronquido', t: 0.1, gain: -8 }] },
  ] },
  { q: 'S', tomas: [
    { cam: K([3.2, 1.2, 3.0], [-2.4, 1.6, 2.6], [0.4, 1.4, -0.7], null, 38, 40, { lineal: true }), hz: (S, u) => { S.lugar = 'depa'; S.st = { x: ST0[0], z: ST0[1], mira: 1, cara: 'decidido', pose: GESTOS.brazos(u) } } },
    { on: 'gratis', cam: K([0.55, 1.55, 1.5], [0.5, 1.6, 1.1], [0.4, 1.55, -0.7], null, 34, 30), hz: (S) => { S.lugar = 'depa'; S.st = { x: ST0[0], z: ST0[1], mira: 1, cara: 'presumido' } }, sfx: [{ s: 'campana', gain: -10 }] },
  ] },
  { q: 'N', tomas: [
    { cam: K([8.5, 2.6, 2.6], [4.6, 1.8, 2.4], [6.2, 1.2, -0.6], [3.4, 1.3, -0.6], 44, 40), hz: (S, u) => { S.lugar = 'depa'; const k = cl(u / 1.6); S.lu = { x: mez(7.5, LU0[0], suave(k)), z: LU0[1], mira: -1, cara: 'calma', pose: k < 1 ? GESTOS.camina(u) : GESTOS.explica(u) }; S.st = { x: ST0[0], z: ST0[1], mira: 1, cara: 'feliz' } } },
    { on: 'laboratorio', cam: K([3.6, 1.45, 1.6], [3.4, 1.5, 1.0], [3.3, 1.45, -0.6], null, 38, 32), cartel: ['10 AÑOS', 'ESTUDIANDO EL SUEÑO'], hz: (S, u) => { S.lugar = 'depa'; S.lu = { x: LU0[0], z: LU0[1], mira: -1, cara: 'feliz', pose: GESTOS.explica(u) } } },
  ] },
  { q: 'L', tomas: [
    { cam: K([1.8, 1.3, 3.4], [1.9, 1.35, 2.9], [1.9, 1.2, -0.65], null, 40, 38), hz: (S, u) => { S.lugar = 'depa'; S.st = { x: ST0[0], z: ST0[1], mira: 1, cara: 'normal' }; S.lu = { x: LU0[0], z: LU0[1], mira: -1, cara: 'sospecha', pose: GESTOS.cruzado() } } },
  ] },
]

// ------------------------------------------------------------------ insertos 2D a pantalla completa (datos grandes)
function rayos(ctx, W, H, color, t) {
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.2); ctx.fillStyle = 'rgba(255,255,255,0.13)'
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, W * 1.5, i / 16 * Math.PI * 2, (i + 0.5) / 16 * Math.PI * 2); ctx.fill() } ctx.restore()
}
function grande(ctx, s, x, y, px, color = '#fff', borde = 0.16) { ctx.save(); ctx.font = `${px}px "Lilita One"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = px * borde; ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore() }
const INSERTOS = {
  calc(ctx, W, H, u, t) {
    rayos(ctx, W, H, '#ffcf4a', t); ctx.save(); ctx.translate(W / 2, H / 2); const k = 0.85 + 0.15 * suave(u * 4); ctx.scale(k * H / 1080, k * H / 1080); ctx.rotate(-0.06 + Math.sin(u * 2) * 0.02)
    forma(ctx, cajaR(-260, -380, 520, 760, 50), '#3a3a48', { sombra: [0.2, 0] }); forma(ctx, cajaR(-200, -320, 400, 160, 20), '#bfe8a8', { sombra: null, brillo: false })
    ctx.font = '110px "Lilita One"'; ctx.textAlign = 'right'; ctx.fillStyle = '#1a2a1a'; ctx.fillText('8 × 365', 170, -200)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) forma(ctx, cajaR(-190 + j * 130, -120 + i * 120, 110, 95, 18), j === 2 && i === 3 ? '#ff9a3a' : '#e8e8e8', { sombra: [0, -0.3], brillo: false, linea: 0.7 })
    ctx.restore()
  },
  tercio(ctx, W, H, u, t) { rayos(ctx, W, H, '#6ac8ff', t); grande(ctx, '1/3', W / 2, H / 2, H * 0.32 * (0.6 + 0.4 * suave(u * 4))); grande(ctx, 'DE TU VIDA', W / 2, H * 0.78, H * 0.09, '#ffd23a') },
  cerebro(ctx, W, H, u, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a6a'); g.addColorStop(1, '#3a1a6a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 50; i++) { ctx.beginPath(); ctx.arc((i * 397) % W, ((i * 211) - t * 30 * (1 + i % 3)) % H + (((i * 211) - t * 30 * (1 + i % 3)) % H < 0 ? H : 0), 3 + i % 4, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill() }
    ctx.save(); ctx.translate(W / 2, H / 2 + Math.sin(t * 2) * 10); const k = (H / 1080) * 1.3 * (0.85 + 0.15 * suave(u * 3)); ctx.scale(k, k); ctx.rotate(Math.sin(t * 1.5) * 0.05)
    const pts = Array.from({ length: 14 }, (_, a) => [Math.cos(a / 14 * Math.PI * 2) * (300 + 26 * Math.sin(a * 2.7)), Math.sin(a / 14 * Math.PI * 2) * (210 + 20 * Math.cos(a * 1.9))])
    forma(ctx, { p: (c) => { c.moveTo(...pts[0]); for (let i = 0; i < 14; i++) { const p0 = pts[(i + 13) % 14], p1 = pts[i], p2 = pts[(i + 1) % 14], p3 = pts[(i + 2) % 14]; c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]) } c.closePath() }, bb: [-330, -230, 330, 230] }, '#ff9ab8', { sombra: [0.15, 0.05] })
    for (const [a, b] of [[[-220, -60], [-60, -150]], [[-160, 60], [40, -40]], [[80, -140], [220, -20]], [[60, 80], [230, 100]]]) trazo(ctx, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 40], b], 9, '#c86a88')
    for (const s of [-1, 1]) { forma(ctx, elipse(s * 70, 0, 34, 20), '#fff', { sombra: null, brillo: false, linea: 0.7 }); ctx.beginPath(); ctx.arc(s * 70, 4, 12, 0, 7); ctx.fillStyle = TINTA; ctx.fill() }
    trazo(ctx, [[-40, 80], [0, 70], [40, 80]], 8); ctx.restore(); grande(ctx, '¿DÍA 11?', W / 2, H * 0.12, H * 0.1, '#6dff4a')
  },
}

export { INSERTOS, grande }
export default {
  async create({ scene, camera }) {
    const S = { sets: { depa: depa(scene), calle: calle(scene) } }
    S.sets.calle.obj.position.x = CX
    S.luz = luz(scene, 'dia')
    S.cielo = new T.Color('#9fd4ff'); scene.background = S.cielo; scene.fog = new T.Fog(S.cielo, 40, 120)
    S.sticky = recorte(T, STICKY); S.lupe = recorte(T, LUPE); scene.add(S.sticky.obj, S.lupe.obj)
    // Sticky acostado: solo su cabeza sobre la almohada (lienzo aparte)
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360; S.cabC = cv.getContext('2d'); S.cabT = new T.CanvasTexture(cv); S.cabT.colorSpace = T.SRGBColorSpace
    S.cab = new T.Mesh(new T.PlaneGeometry(0.75, 0.75), new T.MeshBasicMaterial({ map: S.cabT, transparent: true, alphaTest: 0.3 })); S.cab.position.set(-7.15, 1.12, -3.55); scene.add(S.cab)
    try { S.boca = await (await fetch('voice/mouth.json')).json() } catch { S.boca = null }
    return S
  },
  update(env) {
    const { camera, state: S } = env, q = tomaDe(LINEAS, env), tm = q.toma, L = LINEAS[env.index], t = env.globalT
    sonidos(env, q)
    S.q = q; S.inserto = tm.inserto ?? null
    if (S.inserto) { camera.position.set(0, 500, 0); camera.lookAt(0, 600, 0); return }   // el inserto tapa todo
    S.lugar = 'depa'; S.st = null; S.lu = null; S.cama = false; S.senal = false
    tm.hz?.(S, q.u, q.p)
    const tipoLuz = S.lugar === 'calle' ? 'tarde' : (S.cama ? 'tarde' : 'interior')
    const lugarX = S.lugar === 'calle' ? CX + 4 : 0
    S.luz.pon(tipoLuz, lugarX, 0); env.scene.background.set(S.luz.cielo); env.scene.fog.color.set(S.luz.cielo)
    S.sets.calle.cara(S.senal)
    S.sets.depa.estado({ n_tazas: 0, hora: [9, (t * 8) % 60], t, lampara: S.cama })
    const f = S.boca ? S.boca.frames[Math.floor(t * S.boca.fps)] : null, habla = f ? f[0] : 0
    for (const [p, d, n] of [[S.sticky, S.st, 'sticky'], [S.lupe, S.lu, 'lupe']]) {
      if (!d || S.cama && n === 'sticky') { p.obj.visible = false; continue }
      const pose = { alza: Math.abs(Math.sin(t * 1.6 + (n === 'lupe' ? 1 : 0))) * 3, ...(d.pose ?? {}) }
      p.pon(d.x, d.z, { y: d.y, mira: d.mira, cara: d.cara, pose, habla: quien[L.q] === n ? habla : 0, parpadeo: ((t * 0.9 + (n === 'lupe' ? 1.3 : 0)) % 4) < 0.12 ? 1 : 0 })
    }
    // cámara
    const c = { ...tm.cam }; if (tm.temblor) { const k = tm.temblor * Math.max(0, 1 - q.u * 1.5); c.de = c.de.map((v, i) => v + Math.sin(t * (40 + i * 7)) * 0.05 * k); c.a = (c.a ?? c.de).map((v, i) => v + Math.sin(t * (43 + i * 5)) * 0.05 * k) }
    camara(camera, c, q.p, t); camera.position.y += Math.sin(t * 0.8) * 0.02
    S.sticky.dibuja(t, camera); S.lupe.dibuja(t, camera)
    S.cab.visible = S.cama
    if (S.cama) { const c2 = S.cabC; c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, 360, 360); c2.translate(180, 330); c2.scale(0.95, 0.95); cabeza(c2, STICKY, { cara: 'dormido', giro: 0, habla: 0 }, t); S.cabT.needsUpdate = true; S.cab.lookAt(camera.position) }
  },
  overlay(env) {
    const { ctx, W, H, state: S } = env, q = S.q, L = LINEAS[env.index], t = env.globalT
    globalThis.FK_SCENE_CAPTIONS = true
    if (S.inserto) INSERTOS[S.inserto](ctx, W, H, q.u, t)
    if (t < 3.0) { const k = suave(t * 4); grande(ctx, '11 DÍAS', W / 2, H * 0.17, H * 0.13 * (0.7 + 0.3 * k)); grande(ctx, 'SIN DORMIR', W / 2, H * 0.31, H * 0.15 * (0.7 + 0.3 * k), '#6dff4a') }
    if (L.rotulo && env.raw < 2.6) { const k = suave(env.raw * 4) * (1 - suave((env.raw - 2.2) * 2.5)), x = -W * 0.28 + W * 0.3 * k; ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#241a17'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x, H * 0.06, W * 0.27, H * 0.09, 18); ctx.fill(); ctx.stroke(); grande(ctx, L.rotulo, x + W * 0.135, H * 0.105, H * 0.06, '#1a1a1a', 0) }
    if (q.toma.cartel) { const k = suave(q.u * 5), c = q.toma.cartel; ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); grande(ctx, c[0], 0, -H * 0.07, H * 0.09); grande(ctx, c[1], 0, H * 0.06, H * 0.12, '#ffd23a'); ctx.restore() }
    // viñeta
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    // subtítulos: grupos de 4 palabras, la que suena en amarillo
    const ws = env.words; let i = -1; ws.forEach((w, j) => { if (env.raw >= w.start - 0.02) i = j })
    if (i >= 0 && env.raw <= ws[ws.length - 1].end + 0.25) {
      const a = Math.floor(i / 4) * 4, gr = ws.slice(a, a + 4), px = H * 0.07; ctx.font = `${px}px "Lilita One"`
      const an = gr.map((w) => ctx.measureText(w.word + ' ').width); let x = W / 2 - an.reduce((s, v) => s + v, 0) / 2
      gr.forEach((w, j) => { ctx.save(); ctx.font = `${px}px "Lilita One"`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.16; ctx.strokeStyle = '#000'; ctx.strokeText(w.word, x, H * 0.9); ctx.fillStyle = a + j === i ? '#ffd23a' : '#fff'; ctx.fillText(w.word, x, H * 0.9); ctx.restore(); x += an[j] })
    }
  },
}
