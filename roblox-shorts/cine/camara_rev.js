// Auditor de cámara (pedido de John, 28 dic 2026: "nada de planos muy cerca, que se vea súper bien").
// Medido sobre los planos de CusterBloxy y GELO: cámara a la altura del pecho, personaje entero o de la cintura para
// arriba, cabeza siempre dentro del cuadro, horizonte derecho y un corte cada ~2 s (nunca planos relámpago).
// Se llama en update() de cada escena 3D; solo trabaja con ?revisa (node cine/revisar.mjs), así que no cuesta en el render.
// Una toma puede declarar cam.detalle: true (inserto de un objeto, sin personaje): entonces no exige personaje.
import { T } from '../lib/blocky/index.js'

const REVISA = typeof location !== 'undefined' && location.search.includes('revisa')
let caja = null, v = null
const ESTADO = { toma: null, az: null, fov: 40, detalle: false, cerca: [] }   // T se llena con setThree(): se crean al primer uso

/** Rectángulo en pantalla (NDC, -1..1) de un personaje, más el punto de arriba de la cabeza. */
function enPantalla(c, camera) {
  caja ??= new T.Box3(); v ??= new T.Vector3()
  caja.setFromObject(c.root, true)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, detras = false
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y, i & 4 ? caja.max.z : caja.min.z).project(camera)
    if (v.z > 1) detras = true
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y)
  }
  const cab = v.set((caja.min.x + caja.max.x) / 2, caja.max.y, (caja.min.z + caja.max.z) / 2).project(camera).y
  return { x0, x1, y0, y1, cab, detras, alto: y1 - y0, dist: camera.position.distanceTo(caja.getCenter(v)) }
}

/** personas: los personajes de la escena (Classic). q: lo que da tomaDe(). */
export function revisarCamara(env, camera, personas, q) {
  if (!REVISA) return
  const sale = (window.FK_REVISION ??= []), mal = (msg) => sale.push({ nivel: '❌', msg: `cámara: ${msg}` }), ojo = (msg) => sale.push({ nivel: '⚠️', msg: `cámara: ${msg}` })
  const c = q.toma.cam ?? {}, dur = q.fin - q.ini, toma = `línea ${env.index + 1}, toma ${q.n + 1}`
  if (dur < 0.6) mal(`${toma} dura ${dur.toFixed(2)} s (plano relámpago; mínimo 0.6 s)`)
  else if (dur > 4.5) ojo(`${toma} dura ${dur.toFixed(1)} s sin corte (los canales de referencia cortan cada ~2 s)`)
  // corte sin cambio de ángulo (salto feo): la toma nueva tiene que cambiar el ángulo o la distancia
  const clave = `${env.index}:${q.n}`, az = Math.atan2(camera.position.x - (c.mira?.[0] ?? 0), camera.position.z - (c.mira?.[2] ?? 0)) * 180 / Math.PI
  if (ESTADO.toma !== clave) { if (ESTADO.az != null && !c.detalle && !ESTADO.detalle) { const d = Math.abs(((az - ESTADO.az + 540) % 360) - 180); if (d < 12 && Math.abs(c.fov - ESTADO.fov) < 6) ojo(`${toma}: mismo ángulo que la toma anterior (${d.toFixed(0)}°): el corte no se nota, cambia el lado o la distancia`) } ESTADO.toma = clave; ESTADO.az = az; ESTADO.fov = c.fov ?? 40; ESTADO.detalle = !!c.detalle }
  if (c.detalle) return   // inserto de un objeto: no se mide el encuadre del personaje
  const dir = new T.Vector3(); camera.getWorldDirection(dir); const pitch = Math.asin(dir.y) * 180 / Math.PI
  if (pitch > 12) mal(`${toma}: contrapicado de ${pitch.toFixed(0)}° (cámara mirando hacia arriba; los canales de referencia filman a la altura del pecho)`)
  else if (pitch < -32) ojo(`${toma}: picado de ${(-pitch).toFixed(0)}° (cámara muy desde arriba)`)
  if (Math.abs(c.rol ?? 0) > 8) mal(`${toma}: horizonte torcido ${c.rol}° (máximo 8°)`)
  if (camera.position.y < 0.9 && !c.detalle) mal(`${toma}: cámara a ${camera.position.y.toFixed(2)} del piso (debajo de la rodilla; sube a la altura del pecho)`)
  const vis = personas.filter((p) => p?.root?.visible).map((p) => ({ p, s: enPantalla(p, camera) })).filter(({ s }) => !s.detras && s.x1 > -1 && s.x0 < 1 && s.y1 > -1 && s.y0 < 1)
  if (!vis.length) { if (!c.detalle) ojo(`${toma}: no se ve ningún personaje (si es un inserto de un objeto, márcalo cam.detalle)`); return }
  const area = ({ s }) => (Math.min(1, s.x1) - Math.max(-1, s.x0)) * (Math.min(1, s.y1) - Math.max(-1, s.y0)) * (Math.abs((Math.max(-1, s.x0) + Math.min(1, s.x1)) / 2) < 0.6 ? 1 : 0.3)
  const pr = vis.reduce((a, b) => (area(b) > area(a) ? b : a)), s = pr.s, nombre = pr.p.name ?? 'el personaje'   // el principal: el que más se ve dentro del cuadro (no el que se asoma por el borde)
  for (const o of vis) if (o !== pr && (o.s.x0 < -1 || o.s.x1 > 1) && o.s.alto > s.alto * 1.3 && area(o) > 0.6) ojo(`${toma}: ${o.p.name ?? 'alguien'} se asoma gigante por el borde (tapa el plano)`)
  const visto = (Math.min(1, s.y1) - Math.max(-1, s.y0)) / Math.max(1e-6, s.alto)   // qué parte del cuerpo entra en el cuadro
  if (s.cab > 1.0) mal(`${toma}: a ${nombre} se le corta la cabeza arriba (plano demasiado cerca)`)
  if (visto < 0.42) mal(`${toma}: solo se ve el ${Math.round(visto * 100)} % de ${nombre} (plano demasiado cerca; como mínimo de la cintura para arriba)`)
  else if (s.alto / 2 > 1.7 && s.cab > 0.86) ojo(`${toma}: ${nombre} llena el cuadro de arriba abajo (plano muy cerrado)`)
  if (visto < 0.95 && !ESTADO.cerca.includes(clave)) { const t = env.globalT ?? 0; if (ESTADO.cerca.some((k) => Math.abs(ESTADO.tc[k] - t) < 8)) ojo(`${toma}: dos planos cortados (de la cintura para arriba) en menos de 8 s; los canales de referencia usan casi siempre el cuerpo entero`); ESTADO.cerca.push(clave); (ESTADO.tc ??= {})[clave] = t }
  const ancho = (Math.min(1, s.x1) - Math.max(-1, s.x0)) / 2
  if (s.x0 < -1.02 && s.x1 > 1.02) ojo(`${toma}: ${nombre} se sale por los dos costados (deja aire a los lados)`)
  if (s.alto / 2 < 0.16) ojo(`${toma}: ${nombre} se ve muy chiquito (${Math.round(s.alto * 50)} % del alto)`)
  const cx = (Math.max(-1, s.x0) + Math.min(1, s.x1)) / 2
  if ((s.x0 < -1.02 || s.x1 > 1.02) && Math.abs(cx) > 0.45) ojo(`${toma}: ${nombre} queda cortado por el costado`)
  if (s.cab > 0.62 && s.cab <= 1.0 && s.y1 - s.cab < 0.02 && s.cab > 0.95) ojo(`${toma}: la cabeza de ${nombre} toca el borde de arriba (deja aire)`)
}
