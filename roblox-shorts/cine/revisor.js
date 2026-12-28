// Revisor visual de las escenas ilustradas 3D. Solo trabaja con ?revisa en la URL (cine/revisar.mjs lo abre así):
// en el video normal no hace nada. Cada cuadro revisado deja sus problemas en window.FK_REVISION y los marca en rojo
// sobre la imagen, para la hoja de capturas.
//   ❌ cámara dentro de un objeto · personaje que atraviesa cualquier objeto (pared, mueble, cama, árbol, auto…) u otro personaje ·
//      personaje hundido en el piso · subtítulo sobre la cara (>50 %)
//   ⚠️ cámara rozando un objeto · personaje que flota · personajes encimados · personaje tapado · el que habla fuera de cuadro ·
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
  // sólidos visibles (caja de cada malla, sin los contornos). Desde el 28 dic TODO objeto cuenta, tenga nombre o no
  // (paredes, muebles, camas, árboles, mostradores…): solo se saltan el suelo y las alfombras (planos), el cielo y los cuartos
  // enteros (cajas de más de 4 m por lado), lo transparente y lo que lleve userData.noSolido. Los personajes y lo que cargan, nunca.
  const dePersonaje = new Set(); for (const p of personajes) if (p.obj) p.obj.traverse((x) => dePersonaje.add(x))
  const solidos = [], mallas = [], todas = []
  scene.traverse((o) => {
    if (!o.isMesh || o.material?.side === T.BackSide || dePersonaje.has(o) || !visible(o)) return
    let q = o, salta = false; while (q) { if (q.userData?.noSolido || q.userData?.personaje) { salta = true; break } q = q.parent }
    if (salta) return
    const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return
    todas.push(o)
    const m = Array.isArray(o.material) ? o.material[0] : o.material
    if (m?.transparent && (m.opacity ?? 1) < 0.6) return
    const sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z
    if (sy < 0.15 || Math.min(sx, sz) > 4 || sy > 30) return
    const c0 = b.getCenter(new T.Vector3()), n = nombreDe(o) || o.userData?.nombre || o.name || o.parent?.name || `un objeto del set (${(sx).toFixed(1)}×${(sy).toFixed(1)}×${(sz).toFixed(1)} m en x ${c0.x.toFixed(1)}, z ${c0.z.toFixed(1)})`
    solidos.push({ n, b, nombrado: !!nombreDe(o) }); mallas.push(o)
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
    const o = p.obj.position, alto = p.alto ?? 1.85, base = o.y, sentado = !!p.sentado, acostado = !!p.acostado
    const cuerpo = new T.Box3(new T.Vector3(o.x - 0.2, base + 0.08, o.z - 0.2), new T.Vector3(o.x + 0.2, base + alto * 0.92, o.z + 0.2))
    // atraviesa un objeto (el acostado está sobre su cama o en el piso: se revisa solo que no se hunda)
    if (!acostado) {
      const choques = new Set(); for (const s of solidos) if (s.b.max.y > base + (sentado ? 1.0 : 0.4) && s.b.intersectsBox(cuerpo) && !(sentado && (s.n === 'silla' || s.n === p.sobre))) choques.add(s.n)
      for (const n of choques) add('❌', 'atraviesa', `${p.nombre} atraviesa: ${n}`, caraEn(p, pantalla, camera, alto))
    }
    // se hunde en el piso o flota: rayo hacia abajo desde la cintura hasta la primera superficie
    if (!p.sinPiso) { ray.set(new T.Vector3(o.x, base + 0.9, o.z), new T.Vector3(0, -1, 0)); ray.far = 3
      const piso = ray.intersectObjects(todas, false)[0]
      if (piso && piso.point.y - base > 0.1 && !acostado) add('❌', 'piso', `${p.nombre} se hunde en: ${nombreDe(piso.object) || piso.object.name || 'el piso'}`, caraEn(p, pantalla, camera, alto))
      else if (piso && base - piso.point.y > 0.3 && !sentado && !acostado && !p.vuela) add('⚠️', 'piso', `${p.nombre} flota sobre el piso`, caraEn(p, pantalla, camera, alto)) }
    // personaje dentro de otro personaje (❌) o pegados de más (⚠️)
    for (const q of vivos) if (q !== p && q.nombre > p.nombre) { const dd = Math.hypot(q.obj.position.x - o.x, q.obj.position.z - o.z)
      if (dd < 0.3 && Math.abs(q.obj.position.y - base) < 1) add('❌', 'atraviesa', `${p.nombre} y ${q.nombre} se atraviesan (uno dentro del otro)`); else if (dd < 0.55) add('⚠️', 'encimados', `${p.nombre} y ${q.nombre} están encimados`) }
    const cabeza = new T.Vector3(o.x, base + alto * 0.8, o.z), dc = cabeza.distanceTo(cam), sp = pantalla(cabeza)
    const enCuadro = sp.z < 1 && sp.x > -0.02 * W && sp.x < 1.02 * W && sp.y > -0.05 * H && sp.y < 1.05 * H && cabeza.clone().sub(cam).dot(dir) > 0
    if (!enCuadro) { if (p.habla) add('⚠️', 'cuadro', `habla ${p.nombre} pero su cara está fuera de cuadro`); continue }
    if (p.principal) { ray.set(cam, cabeza.clone().sub(cam).normalize()); ray.far = dc - 0.35
    const hit = ray.intersectObjects(mallas, false)[0]
    if (hit) add('⚠️', 'tapado', `${p.nombre} queda tapado por: ${nombreDe(hit.object) || hit.object.name || 'un objeto del set'}`, caraEn(p, pantalla, camera, alto)) }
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
