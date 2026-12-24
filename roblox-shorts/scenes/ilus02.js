// "11 días sin dormir" en estilo documental animado 3D: barrio 3D de caricatura (cine/barrio.js), personajes
// 2D recortados (cine/recorte.js) y lenguaje de cámara de documental animado: un corte cada 1–2 s, primerísimos
// planos con angular, barridos rápidos, plano subjetivo del celular, travelling caminando, cenitales y tráfico.
import * as T from 'three'
import { tomaDe, camara, sonidos, cl, suave, mez } from '../cine/nucleo.js'
import { barrio, sol, Z } from '../cine/barrio.js'
import { recorte, STICKY, LUPE, GESTOS, extra } from '../cine/recorte.js'
import { INSERTOS } from './ilus01.js'
import { revisar } from '../cine/revisor.js'

const A = Z.aceraA                     // z de la acera de Sticky
const PUERTA = [0, -10.1], PUERTA_L = [10.4, -10.1]
const K = (de, a, mira, miraA, fov = 50, fovA, o = {}) => ({ de, a: a ?? de, mira, miraA: miraA ?? mira, fov, fovA: fovA ?? fov, ...o })
const quien = { S: 'sticky', L: 'lupe', N: null }
const TAZA = { brazoD: [30, 110], taza: true }
const conTaza = (p) => ({ ...p, ...TAZA })
const st = (x, z, cara, pose = TAZA, o = {}) => ({ x, z, cara, pose, ...o })

const LINEAS = [
  { q: 'N', etiqueta: true, tomas: [
    { cam: K([2.4, 1.05, -6.9], [1.9, 1.15, -7.5], [0.1, 1.4, -10.1], null, 48, 44), hz: (S) => { S.st = st(...PUERTA, 'cansado') } },
    { on: 'once', cam: K([0.62, 1.5, -9.3], [0.5, 1.52, -9.42], [0.0, 1.5, -10.1], null, 58, 54, { rol: -5 }), hz: (S) => { S.st = st(...PUERTA, 'cansado') } },
    { on: 'cuatro', whip: 1, cam: K([-4.2, 2.6, -6.6], [-2.6, 2.4, -6.2], [7, 0.8, -2.4], [9, 0.9, -2.4], 56), hz: (S, u) => { S.st = st(2 + 1.25 * u, A, 'cansado', conTaza(GESTOS.camina(u * 1.2)), { espalda: true }) } },
    { on: 'saludó', whip: -1, cam: K([11.6, 0.7, 0.4], [11.9, 0.75, 0.1], [14.4, 1.9, -2.5], null, 50, 44, { frena: true }), hz: (S, u) => { S.st = st(13.2, A, 'feliz', GESTOS.saluda(u)) }, sfx: [{ s: 'boing', t: 0.15, gain: -12 }] },
  ] },
  { q: 'N', tomas: [
    { cam: K([17.4, 2.75, -0.9], [17.2, 2.7, -1.2], [13.2, 1.45, -3.2], null, 46, 40), hz: (S, u) => { S.st = st(13.2, A, 'feliz', GESTOS.saluda(u), { mira: 1 }) } },
    { on: 'cerebro', inserto: 'cerebro', sfx: [{ s: 'whoosh_drive', gain: -8 }] },
  ] },
  { q: 'N', reloj: [7, 0], tomas: [
    { whip: 1, cam: K([-7, 9.5, 3], [-2.4, 3.2, -2.6], [0, 0.6, -10], [0, 1.2, -10], 56, 50), hz: (S, u) => { S.st = st(PUERTA[0], PUERTA[1] + Math.min(1.4, u * 0.8), 'cansado', conTaza(u < 1.6 ? GESTOS.camina(u) : {})) }, sfx: [{ s: 'whoosh_drive', gain: -10 }] },
    { on: 'calculadora', cel: 'calc', cam: K([0.1, 1.55, -4.1], [0.12, 1.5, -4.0], [0.2, 0.0, -1.0], null, 52), hz: (S) => { S.st = null }, sfx: [{ s: 'clic', t: 0.2, gain: -4 }, { s: 'clic', t: 0.5, gain: -4 }, { s: 'clic', t: 0.8, gain: -4 }] },
  ] },
  { q: 'S', reloj: [7, 1], tomas: [
    { cam: K([1.6, 0.85, -0.7], [-0.7, 0.9, -0.8], [0, 1.4, A], null, 46), hz: (S, u) => { S.st = st(0, A, 'normal', { ...TAZA, brazoI: [60 + 20 * Math.sin(u * 5), -30] }) } },
    { on: 'tercio', cel: 'tercio', cam: K([0.1, 1.55, -4.1], [0.1, 1.5, -4.0], [0.25, 0.0, -1.0], null, 52), hz: (S) => { S.st = null }, sfx: [{ s: 'pop_drive', gain: -6 }] },
  ] },
  { q: 'S', reloj: [7, 2], tomas: [
    { zoom: 1, temblor: 1, cam: K([0.55, 1.45, -1.9], [0.5, 1.47, -2.0], [0, 1.55, A], null, 46), hz: (S, u) => { S.st = st(0, A, 'grito', GESTOS.grita(u)); S.peaton = [{ x: -3 + 2.4 * u, z: -4.4, cara: 'asombro', i: 2 }] }, sfx: [{ s: 'boing', gain: -10 }] },
    { on: 'ojos', relojRapido: true, cam: K([1.4, 7.8, -0.6], [1.0, 6.6, -1.4], [0, 0.6, A], null, 48, 44), hz: (S, u) => { S.st = st(0, A, 'dormido', { ...TAZA, torso: Math.sin(u * 2) * 4, cabeza: 8 }) }, sfx: [{ s: 'ronquido', t: 0.2, gain: -8 }] },
  ] },
  { q: 'S', reloj: [7, 3], tomas: [
    { whip: -1, sigue: true, cam: K([5.6, 0.85, -2.3], [5.6, 0.85, -2.3], [2.0, 1.35, A], null, 50), hz: (S, u) => { S.st = st(2 + 1.3 * u, A, 'decidido', conTaza(GESTOS.camina(u * 1.2))) } },
    { on: 'gratis', cam: K([8.6, 1.28, -2.35], [8.55, 1.3, -2.45], [7.95, 1.52, A], null, 54, 50, { rol: 6 }), hz: (S) => { S.st = st(7.95, A, 'presumido') }, sfx: [{ s: 'campana', gain: -10 }] },
  ] },
  { q: 'N', tomas: [
    { whip: 1, cam: K([13.2, 1.0, -7.0], [12.8, 1.05, -7.3], [10.4, 1.25, -9.2], [10.4, 1.3, -8.6], 48, 44), hz: (S, u) => { S.lu = { x: PUERTA_L[0], z: PUERTA_L[1] + Math.min(1.6, u * 0.9), mira: -1, cara: 'calma', pose: u < 1.8 ? GESTOS.camina(u) : {} } }, rotulo: ['LUPE', 'ESTUDIA EL SUEÑO'] },
    { on: 'diez', cam: K([10.95, 1.5, -7.55], [10.85, 1.52, -7.7], [10.4, 1.5, -8.5], null, 54, 50), hz: (S, u) => { S.lu = { x: PUERTA_L[0], z: -8.5, mira: -1, cara: 'feliz', pose: GESTOS.explica(u) } }, rotulo: ['10 AÑOS', 'EN UN LABORATORIO'] },
  ] },
  { q: 'L', tomas: [
    { cam: K([7.4, 0.7, -0.3], [7.4, 0.75, -0.7], [7.4, 1.35, A], null, 52, 48), hz: (S, u) => { S.st = st(8.3, A, 'cansado'); S.lu = { x: 6.5, z: A - 0.1, mira: 1, cara: 'sospecha', pose: GESTOS.cruzado() } } },
  ] },
]

// colores de palabras clave en los subtítulos
const llano = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const COLOR = { once: '#8dff5a', cuatro: '#8dff5a', senal: '#ff6a5a', cerebro: '#ff9ad0', lunes: '#8fd8ff', calculadora: '#ffd23a', tercio: '#ffd23a', dormido: '#ff5a5a', cerrados: '#ff5a5a', gratis: '#8dff5a', lupe: '#8fd8ff', sueno: '#8fd8ff', diez: '#ffd23a', funciona: '#ff6a5a' }

function texto(ctx, s, x, y, px, color = '#fff', o = {}) {
  ctx.save(); ctx.font = `${px}px "Anton"`; ctx.textAlign = o.al ?? 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
  if (o.borde !== 0) { ctx.lineWidth = px * (o.borde ?? 0.2); ctx.strokeStyle = '#111'; ctx.strokeText(s, x, y) }
  ctx.fillStyle = color; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore()
  const al = o.al ?? 'center'; return { x: al === 'center' ? x - w / 2 : al === 'left' ? x : x - w, y: y - px * 0.6, w, h: px * 1.2 }
}
function pantallaCel(tx, modo, u) {
  const c = tx.userData.c, w = 256, h = 512; c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
  if (modo === 'calc') {
    c.fillStyle = '#20242c'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe8a8'; c.fillRect(16, 30, w - 32, 110)
    const n = u < 0.35 ? '8' : u < 0.7 ? '8 × 365' : '= 2920 H'; c.font = '44px "Anton"'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#1a2a1a'; c.fillText(n, w - 28, 88)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = j === 2 && i === 3 ? '#ff9a3a' : '#e8e8e8'; c.beginPath(); c.roundRect(22 + j * 74, 170 + i * 80, 62, 62, 12); c.fill() }
  } else {
    c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, w, h); c.font = '30px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a2a40'; c.fillText('MI VIDA', w / 2, 52)
    const k = cl(u * 2.5); c.beginPath(); c.arc(w / 2, 230, 92, 0, 7); c.fillStyle = '#8fd8ff'; c.fill(); c.beginPath(); c.moveTo(w / 2, 230); c.arc(w / 2, 230, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 / 3 * k); c.closePath(); c.fillStyle = '#5a4ad0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a1a2a'; c.beginPath(); c.arc(w / 2, 230, 92, 0, 7); c.stroke()
    c.font = '64px "Anton"'; c.fillStyle = '#d8322c'; c.fillText('1/3', w / 2, 390); c.font = '28px "Anton"'; c.fillStyle = '#2a2a40'; c.fillText('DURMIENDO', w / 2, 446)
  }
  tx.needsUpdate = true
}

export default {
  async create({ scene, camera }) {
    for (const u of ['/cine/fuentes/Anton-Regular.ttf', '/fonts/Anton-Regular.ttf']) try { const f = new FontFace('Anton', `url(${u})`); await f.load(); document.fonts.add(f); break } catch { }
    camera.far = 2500; camera.updateProjectionMatrix()
    const S = { b: barrio(scene), luz: sol(scene) }
    scene.background = new T.Color('#f3d8c8'); scene.fog = new T.Fog('#f2d4c4', 70, 320)
    S.sticky = recorte(T, STICKY); S.lupe = recorte(T, LUPE); scene.add(S.sticky.obj, S.lupe.obj)
    S.peatones = [0, 1, 2, 3].map((i) => { const p = recorte(T, extra(i)); scene.add(p.obj); return p })
    // celular en la mano (plano subjetivo)
    const cel = new T.Group(); scene.add(cel); cel.visible = false
    const cuerpo = new T.Mesh(new T.BoxGeometry(0.12, 0.23, 0.012), new T.MeshBasicMaterial({ color: '#1a1a20' })); cel.add(cuerpo)
    const ctx2 = document.createElement('canvas'); ctx2.width = 256; ctx2.height = 512; const ptx = new T.CanvasTexture(ctx2); ptx.colorSpace = T.SRGBColorSpace; ptx.userData.c = ctx2.getContext('2d')
    const pant = new T.Mesh(new T.PlaneGeometry(0.105, 0.21), new T.MeshBasicMaterial({ map: ptx })); pant.position.z = 0.0065; cel.add(pant)
    const mano = new T.Mesh(new T.SphereGeometry(0.05, 20, 14), new T.MeshToonMaterial({ color: '#f7f5f0' })); mano.scale.set(1.2, 1.5, 0.8); mano.position.set(0.06, -0.115, -0.02); cel.add(mano)
    const manoB = new T.Mesh(new T.SphereGeometry(0.054, 20, 14), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })); mano.add(manoB)
    const manga = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.35, 16), new T.MeshToonMaterial({ color: '#1f2b5c' })); manga.position.set(0.09, -0.26, -0.06); manga.rotation.z = 0.35; manga.rotation.x = 0.5; cel.add(manga)
    const taza = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.13, 20), new T.MeshToonMaterial({ color: '#fbf3e4' })); scene.add(taza); taza.visible = false
    const tb = new T.Mesh(new T.CylinderGeometry(0.066, 0.056, 0.14, 20), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })); taza.add(tb)
    const cafe = new T.Mesh(new T.CircleGeometry(0.055, 20), new T.MeshBasicMaterial({ color: '#5a3018' })); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.06; taza.add(cafe)
    Object.assign(S, { cel, ptx, taza, pant })
    try { S.boca = await (await fetch('voice/mouth.json')).json() } catch { S.boca = null }
    return S
  },
  update(env) {
    const { camera, state: S } = env, q = tomaDe(LINEAS, env), tm = q.toma, L = LINEAS[env.index], t = env.globalT, u = q.u
    sonidos(env, q); S.q = q; S.inserto = tm.inserto ?? null
    if (S.inserto) { camera.position.set(0, 500, 0); camera.lookAt(0, 600, 0); camera.updateMatrixWorld(true); return }
    S.st = null; S.lu = null; S.peaton = null
    tm.hz?.(S, u, q.p)
    // cámara
    const c = { ...tm.cam }
    if (tm.sigue && S.st) { const dx = S.st.x - 2; c.de = [c.de[0] + dx, c.de[1], c.de[2]]; c.a = c.de; c.mira = [c.mira[0] + dx, c.mira[1], c.mira[2]]; c.miraA = c.mira }
    if (tm.temblor) { const k = tm.temblor * Math.max(0.15, 1 - u * 1.2); c.de = c.de.map((v, i) => v + Math.sin(t * (41 + i * 7)) * 0.04 * k); c.a = c.a.map((v, i) => v + Math.sin(t * (37 + i * 5)) * 0.04 * k) }
    camara(camera, c, q.p, t)
    camera.position.x += Math.sin(t * 1.7) * 0.012; camera.position.y += Math.sin(t * 2.3 + 1) * 0.01
    if (tm.whip && u < 0.24) camera.rotateY(tm.whip * 0.75 * (1 - suave(u / 0.24)) ** 2)
    if (tm.zoom) { camera.fov = c.fov * (1 + 0.9 * (1 - suave(cl(u / 0.22)))); camera.updateProjectionMatrix() }
    camera.updateMatrixWorld(true)
    S.luz.en(camera.position.x, Math.min(camera.position.z, 0) - 4)
    S.b.trafico(t); S.b.cielo_en(camera)
    // personajes
    const f = S.boca ? S.boca.frames[Math.min(S.boca.frames.length - 1, Math.floor(t * S.boca.fps))] : null, habla = f ? f[0] : 0
    for (const [p, d, n] of [[S.sticky, S.st, 'sticky'], [S.lupe, S.lu, 'lupe']]) {
      if (!d) { p.obj.visible = false; continue }
      const pose = { alza: Math.abs(Math.sin(t * 1.6 + (n === 'lupe' ? 1 : 0))) * 3, ...(d.pose ?? {}) }
      p.pon(d.x, d.z, { mira: d.mira ?? 1, cara: d.cara, pose, habla: quien[L.q] === n ? habla : 0, espalda: d.espalda, parpadeo: d.cara !== 'dormido' && ((t * 0.9 + (n === 'lupe' ? 1.3 : 0)) % 4) < 0.12 ? 1 : 0 })
      p.dibuja(t, camera)
    }
    // peatones de fondo: caminan por la acera de enfrente
    S.peatones.forEach((p, i) => {
      const pe = S.peaton?.find((o) => o.i === i)
      if (pe) { p.pon(pe.x, pe.z, { cara: pe.cara, pose: GESTOS.camina(t * 1.5), mira: 1 }); p.dibuja(t, camera); return }
      const v = i % 2 ? -1.3 : 1.2, x = ((i * 23 + v * t + camera.position.x + 60) % 120 + 120) % 120 + camera.position.x - 60
      p.pon(x, Z.aceraB + (i % 2 ? 0.1 : -0.6), { cara: 'normal', pose: GESTOS.camina(t * 1.3 + i), mira: v > 0 ? 1 : -1 }); p.dibuja(t, camera)
    })
    // celular en mano
    S.cel.visible = !!tm.cel; S.taza.visible = !!tm.cel
    if (tm.cel) {
      pantallaCel(S.ptx, tm.cel, u)
      S.cel.position.copy(camera.localToWorld(new T.Vector3(-0.05 + Math.sin(t * 1.3) * 0.008, -0.03 + Math.sin(t * 1.7) * 0.008, -0.85))); S.cel.scale.setScalar(2.6); S.cel.quaternion.copy(camera.quaternion); S.cel.rotateX(0.12); S.cel.rotateZ(-0.06)
      S.taza.position.copy(camera.localToWorld(new T.Vector3(0.52, -0.4, -1.0))); S.taza.scale.setScalar(2.8); S.taza.quaternion.copy(camera.quaternion); S.taza.rotateX(0.35)
    }
  },
  overlay(env) {
    const { ctx, W, H, state: S } = env, q = S.q, L = LINEAS[env.index], t = env.globalT, tm = q.toma
    globalThis.FK_SCENE_CAPTIONS = true; const cajas = []
    if (S.inserto) INSERTOS[S.inserto](ctx, W, H, q.u, t)
    // líneas de velocidad en los barridos
    if (tm.whip && q.u < 0.24) { const k = 1 - q.u / 0.24; ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const y = ((i * 97) % 100) / 100 * H, l = W * (0.3 + ((i * 37) % 50) / 100); ctx.fillRect(((i * 53) % 100) / 100 * W - l / 2, y, l, 2 + (i % 3) * 2) } ctx.restore() }
    // etiqueta del episodio (arriba a la izquierda)
    if (L.etiqueta && env.raw > 0.3) { const s = '11 DÍAS SIN DORMIR', px = H * 0.03; ctx.font = `${px}px "Anton"`; const w = ctx.measureText(s).width + px * 1.2, x = W * 0.025, y = H * 0.035; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = px * 0.18; ctx.beginPath(); ctx.roundRect(x, y, w, px * 1.6, px * 0.35); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'etiqueta', x, y, w, h: px * 1.6 }); texto(ctx, s, x + w / 2, y + px * 0.82, px, '#111', { borde: 0 }) }
    // reloj (LUNES 7:00)
    if (L.reloj) {
      let [hh, mm] = L.reloj; if (tm.relojRapido) { const k = q.u * 3.2; hh = (hh + Math.floor(k)) % 24; mm = Math.floor((k % 1) * 60) }
      const x = W * 0.025, y = H * 0.035, w = H * 0.15, h = H * 0.11; ctx.fillStyle = '#16161c'; ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, h * 0.18); ctx.fill(); ctx.stroke(); cajas.push({ tipo: 'reloj', x, y, w, h })
      texto(ctx, 'LUNES', x + w / 2, y + h * 0.2, h * 0.22, '#ffffff', { borde: 0 }); texto(ctx, `${hh}:${String(mm).padStart(2, '0')}`, x + w / 2, y + h * 0.62, h * 0.5, '#ffd23a', { borde: 0 })
    }
    // rótulo de presentación (abajo a la izquierda, sube)
    if (tm.rotulo) { const k = suave(q.u * 4), x = W * 0.05, y = H * 0.62 + (1 - k) * H * 0.05; ctx.save(); ctx.globalAlpha = k; const r1 = texto(ctx, tm.rotulo[0], x, y, H * 0.085, '#ffd23a', { al: 'left' }), r2 = texto(ctx, tm.rotulo[1], x, y + H * 0.075, H * 0.045, '#ffffff', { al: 'left' }); ctx.restore(); cajas.push({ tipo: 'rótulo', x, y: r1.y, w: Math.max(r1.w, r2.w), h: r2.y + r2.h - r1.y }) }
    // subtítulos: 1–2 palabras, mayúsculas, colores en las palabras clave
    const ws = env.words, raw = env.raw; let i = -1; ws.forEach((w, j) => { if (raw >= w.start - 0.02) i = j })
    if (i >= 0 && raw <= ws[ws.length - 1].end + 0.3) {
      const grupos = []; let g = []
      ws.forEach((w, j) => { g.push(j); if (g.length === 2 || /[.,!?…:;]$/.test(w.word) || llano(w.word).length > 8) { grupos.push(g); g = [] } }); if (g.length) grupos.push(g)
      const gr = grupos.find((x) => x.includes(i)), s = gr.map((j) => ws[j].word.replace(/[.,!?¡¿"“”…:;]/g, '')).join(' ').toUpperCase()
      const col = gr.map((j) => COLOR[llano(ws[j].word)]).find(Boolean) ?? '#ffffff', k = suave(cl((raw - ws[gr[0]].start) / 0.09))
      cajas.push({ tipo: 'subtítulo', ...texto(ctx, s, W / 2, H * 0.875, H * 0.085 * (0.85 + 0.15 * k), col, { borde: 0.22 }) })
    }
    const habla = quien[L.q]
    revisar(env, {
      personajes: [{ nombre: 'Sticky', obj: S.sticky.obj, habla: habla === 'sticky', principal: true }, { nombre: 'Lupe', obj: S.lupe.obj, habla: habla === 'lupe', principal: true }, ...S.peatones.map((p, i) => ({ nombre: `peatón ${i + 1}`, obj: p.obj }))],
      textos: cajas, pantallas: [{ nombre: 'celular', obj: S.pant }], toma: S.inserto ? null : `${env.index}:${q.n}`,
    })
  },
}
