// Revisor visual de las escenas ilustradas 3D. Solo trabaja con ?revisa en la URL (cine/revisar.mjs lo abre así):
// en el video normal no hace nada. Cada cuadro revisado deja sus problemas en window.FK_REVISION y los marca en rojo
// sobre la imagen, para la hoja de capturas.
//   ❌ cámara dentro de un objeto · personaje que atraviesa una casa, seto, auto, farol… · subtítulo sobre la cara (>50 %)
//   ⚠️ cámara rozando un objeto · personajes encimados · personaje tapado · el que habla fuera de cuadro ·
//      subtítulo sobre la cara (>22 %) o sobre la pantalla del celular · textos encimados o fuera de cuadro · corte sin cambio de plano
// Los objetos sólidos se marcan con userData.solido = 'casa' (o el nombre que se quiera) en su grupo; los personajes con
// userData.personaje. Lo que no tiene nombre (suelo, calle, cielo) no se revisa.
import * as T from 'three'

const ON = typeof location !== 'undefined' && /[?&]revisa\b/.test(location.search)
export const revisando = () => ON
const nombreDe = (o) => { while (o) { if (o.userData?.solido) return o.userData.solido; o = o.parent } return null }
const visible = (o) => { while (o) { if (!o.visible) return false; o = o.parent } return true }
const area = (b) => Math.max(0, b.w) * Math.max(0, b.h)
const cruce = (a, b) => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y), w: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) })
let antes = null   // la toma y la cámara del cuadro anterior (para los saltos de corte)

/**
 * env: el del overlay (scene, camera, ctx, W, H, globalT).
 * personajes: [{ nombre: 'Sticky', obj, habla, alto }]   textos: [{ tipo: 'subtítulo', x, y, w, h }]
 * pantallas: [{ nombre: 'celular', obj }]   toma: una clave por toma ('3:1'), o null en un inserto 2D
 */
export function revisar(env, { personajes = [], textos = [], pantallas = [], toma = null } = {}) {
  if (!ON) return
  const { scene, camera, ctx, W, H } = env, R = (window.FK_REVISION ??= []), t = +env.globalT.toFixed(2), marcas = []
  const add = (nivel, tipo, msg, caja) => { if (!R.some((r) => r.t === t && r.msg === msg)) R.push({ t, nivel, tipo, msg }); if (caja) marcas.push([nivel, caja, msg]) }
  const pantalla = (v) => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z } }
  // textos: encimados o fuera de cuadro
  for (let i = 0; i < textos.length; i++) {
    const a = textos[i]; if (a.x < -2 || a.y < -2 || a.x + a.w > W + 2 || a.y + a.h > H + 2) add('⚠️', 'texto', `"${a.tipo}" se sale del cuadro`, a)
    for (const b of textos.slice(i + 1)) { const c = cruce(a, b); if (area(c) > 0.08 * Math.min(area(a), area(b))) add('⚠️', 'texto', `se enciman "${a.tipo}" y "${b.tipo}"`, c) }
  }
  if (toma == null) { antes = null; dibuja(ctx, marcas); return }   // inserto 2D: no hay mundo que revisar
  camera.updateMatrixWorld(true)
  const cam = camera.getWorldPosition(new T.Vector3()), dir = camera.getWorldDirection(new T.Vector3())
  // sólidos visibles (caja de cada malla, sin los contornos)
  const solidos = [], mallas = []
  scene.traverse((o) => {
    if (!o.isMesh || o.material?.side === T.BackSide) return
    const n = nombreDe(o); if (!n || !visible(o)) return
    const b = new T.Box3().setFromObject(o); solidos.push({ n, b }); mallas.push(o)
  })
  // 1. la cámara dentro de un objeto o rozándolo
  let dentro = null, roza = null
  for (const s of solidos) { const d = s.b.distanceToPoint(cam); if (d === 0) { dentro = s.n; break } if (d < 0.1 && !roza) roza = s.n }
  if (dentro) add('❌', 'cámara', `la cámara está dentro de: ${dentro}`, { x: 0, y: 0, w: W, h: H })
  else if (roza) add('⚠️', 'cámara', `la cámara casi toca: ${roza} (se puede ver cortado)`)
  // 2. personajes: atraviesan sólidos, se enciman, quedan tapados, fuera de cuadro, subtítulo sobre la cara
  const vivos = personajes.filter((p) => p.obj && visible(p.obj))
  const subs = textos.filter((x) => x.tipo === 'subtítulo')
  const ray = new T.Raycaster()
  for (const p of vivos) {
    const o = p.obj.position, alto = p.alto ?? 1.85, base = o.y, sentado = !!p.sentado
    const cuerpo = new T.Box3(new T.Vector3(o.x - 0.2, base + 0.08, o.z - 0.2), new T.Vector3(o.x + 0.2, base + alto * 0.92, o.z + 0.2))
    const choques = new Set(); for (const s of solidos) if (s.b.max.y > base + 0.4 && s.b.intersectsBox(cuerpo) && !(sentado && (s.n === 'silla' || s.n === p.sobre))) choques.add(s.n)
    for (const n of choques) add('❌', 'atraviesa', `${p.nombre} atraviesa: ${n}`, caraEn(p, pantalla, camera, alto))
    for (const q of vivos) if (q !== p && q.nombre > p.nombre && Math.hypot(q.obj.position.x - o.x, q.obj.position.z - o.z) < 0.55) add('⚠️', 'encimados', `${p.nombre} y ${q.nombre} están encimados`)
    const cabeza = new T.Vector3(o.x, base + alto * 0.8, o.z), dc = cabeza.distanceTo(cam), sp = pantalla(cabeza)
    const enCuadro = sp.z < 1 && sp.x > -0.02 * W && sp.x < 1.02 * W && sp.y > -0.05 * H && sp.y < 1.05 * H && cabeza.clone().sub(cam).dot(dir) > 0
    if (!enCuadro) { if (p.habla) add('⚠️', 'cuadro', `habla ${p.nombre} pero su cara está fuera de cuadro`); continue }
    if (p.principal) { ray.set(cam, cabeza.clone().sub(cam).normalize()); ray.far = dc - 0.35
    const hit = ray.intersectObjects(mallas, false)[0]
    if (hit) add('⚠️', 'tapado', `${p.nombre} queda tapado por: ${nombreDe(hit.object)}`, caraEn(p, pantalla, camera, alto)) }
    const cara = cruce(caraEn(p, pantalla, camera, alto), { x: 0, y: 0, w: W, h: H })
    for (const s of subs) { const k = area(cruce(cara, s)) / Math.max(1, area(cara)); if (k > 0.5) add('❌', 'subtítulo', `el subtítulo tapa la cara de ${p.nombre} (${Math.round(k * 100)} %)`, cara); else if (k > 0.22) add('⚠️', 'subtítulo', `el subtítulo tapa parte de la cara de ${p.nombre} (${Math.round(k * 100)} %)`, cara) }
  }
  // 3. el subtítulo sobre una pantalla importante (el celular)
  for (const sc of pantallas) {
    if (!sc.obj || !visible(sc.obj)) continue
    const b = new T.Box3().setFromObject(sc.obj), pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(pantalla(new T.Vector3(x, y, z)))
    const bx = { x: Math.min(...pts.map((q) => q.x)), y: Math.min(...pts.map((q) => q.y)) }; bx.w = Math.max(...pts.map((q) => q.x)) - bx.x; bx.h = Math.max(...pts.map((q) => q.y)) - bx.y
    for (const s of subs) { const k = area(cruce(bx, s)) / Math.max(1, area(bx)); if (k > 0.2) add('⚠️', 'subtítulo', `el subtítulo tapa la pantalla del ${sc.nombre} (${Math.round(k * 100)} %)`, bx) }
  }
  // 4. corte sin cambio de plano (salto): toma nueva con casi la misma cámara
  if (antes && antes.toma !== toma && antes.cam.distanceTo(cam) < 0.4 && antes.dir.angleTo(dir) < 0.14) add('⚠️', 'salto', 'corte a una toma casi igual a la anterior (parece un salto)')
  antes = { toma, cam, dir }
  dibuja(ctx, marcas)
}
function caraEn(p, pantalla, camera, alto) {
  const o = p.obj.position, c = new T.Vector3(o.x, o.y + alto * 0.8, o.z), der = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
  const a = pantalla(c), b = pantalla(c.clone().addScaledVector(der, 0.34)), r = Math.max(4, Math.hypot(b.x - a.x, b.y - a.y))
  return { x: a.x - r, y: a.y - r * 1.05, w: r * 2, h: r * 2.1 }
}
function dibuja(ctx, marcas) {
  ctx.save(); ctx.lineWidth = 5; ctx.font = '22px sans-serif'; ctx.textBaseline = 'top'
  for (const [nivel, b, msg] of marcas) { ctx.strokeStyle = nivel === '❌' ? '#ff1a1a' : '#ffae00'; ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.fillStyle = 'rgba(0,0,0,0.7)'; const w = ctx.measureText(msg).width + 12; const y = Math.max(0, Math.min(b.y - 30, ctx.canvas.height - 30)); ctx.fillRect(Math.max(0, b.x), y, w, 28); ctx.fillStyle = ctx.strokeStyle; ctx.fillText(msg, Math.max(0, b.x) + 6, y + 3) }
  ctx.restore()
}
