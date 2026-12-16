// stick3DD: sombras con vida propia (Cap. 20, "tu sombra hace lo que piensas").
// sombra(opts) = silueta negra plana de un Classic con las mismas opciones (pelo, cuerpo, escala) que su dueño; se pone en el
//   piso (`piso`) o en una pared (`pared`) y se mueve con su propia pose (baila, abraza, señala, se ríe, se encoge, guiña).
// leon(), osito(), paraguas(), muro(), pizarron(), puesto(), paloma(), banderines(), mostrador().
import { T, Classic } from '../lib/blocky/index.js'
import { M, caja, fundir } from './nucleo.js'

let NG = null
const negro = () => NG ?? (NG = new T.MeshBasicMaterial({ color: '#07070c', transparent: true, opacity: 0.93, depthWrite: false, fog: false, toneMapped: false }))
const negra = (g) => { g.traverse((o) => { if (o.isMesh) { o.material = negro(); o.castShadow = false; o.receiveShadow = false; o.renderOrder = 3 } }); return g }

/** Silueta plana de un muñeco. ojos: dos ojitos blancos para guiñar. */
export function sombra(opts, { ojos = false } = {}) {
  const c = Classic({ ...opts, name: (opts.name ?? 'x') + '_sombra' }); negra(c.root)
  const plano = new T.Group(); plano.add(c.root); plano.scale.z = 0.02
  const root = new T.Group(); root.rotation.order = 'YXZ'; root.add(plano)
  const extra = new T.Group(); c.joints.neck.add(extra)   // lo que va en la cabeza (lengua, ojos)
  let ojo = null
  if (ojos) {
    const m = new T.MeshBasicMaterial({ color: '#fff7d8', side: T.DoubleSide, fog: false, toneMapped: false })
    ojo = [-1, 1].map((s) => { const o = new T.Mesh(new T.CircleGeometry(0.16, 20), m); o.position.set(s * 0.27, 0.62, 30); o.renderOrder = 4; extra.add(o); return o })
  }
  const lengua = caja(extra, 0.42, 0.13, 0.3, negro(), 0.72, 0.26, 0); lengua.renderOrder = 3; lengua.visible = false
  return {
    root, c, ojo, lengua,
    pose: (p) => c.pose(p),
    /** En el piso: pies en [x,z], la cabeza hacia `rumbo` grados (0 = hacia -z), `largo` estira la sombra. */
    piso(x, z, rumbo = 0, largo = 1.3, y = 0.16) { root.visible = true; root.position.set(x, y, z); root.rotation.set(-Math.PI / 2, rumbo * Math.PI / 180, 0); root.scale.set(1, largo, 1); c.root.position.set(0, 0, 0) },
    /** En una pared que mira hacia `giro` grados (0 = hacia +z); [x,y,z] = donde quedan los pies. */
    pared(x, y, z, giro = 0, e = 1) { root.visible = true; root.position.set(x, y, z); root.rotation.set(0, giro * Math.PI / 180, 0); root.scale.set(e, e, 1) },
    guino(k) { if (ojo) ojo[1].scale.y = Math.max(0.08, 1 - k) },
    ojos(v) { if (ojo) for (const o of ojo) o.visible = v },
  }
}

/** Silueta de león (para la sombra del perrito): cuerpo, melena, patas y cola, de perfil hacia +x. */
export function leon() {
  const g = new T.Group(), q = new T.Group(); g.add(q)
  caja(q, 3.4, 1.5, 0.1, negro(), 0, 1.3, 0); for (const x of [-1.3, -0.7, 0.8, 1.3]) caja(q, 0.42, 1.4, 0.1, negro(), x, 0, 0)
  const melena = new T.Mesh(new T.CircleGeometry(1.25, 18), negro()); melena.position.set(1.9, 2.5, 0); q.add(melena)
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, p = new T.Mesh(new T.CircleGeometry(0.42, 3), negro()); p.position.set(1.9 + Math.cos(a) * 1.25, 2.5 + Math.sin(a) * 1.25, 0); p.rotation.z = a - Math.PI / 2; q.add(p) }
  caja(q, 0.9, 0.55, 0.1, negro(), 2.9, 2.1, 0)   // hocico
  const cola = new T.Group(); cola.position.set(-1.7, 2.5, 0); q.add(cola); caja(cola, 0.16, 1.6, 0.1, negro(), 0, 0, 0).rotation.z = 0.6; const bola = new T.Mesh(new T.CircleGeometry(0.28, 12), negro()); bola.position.set(-0.9, 1.4, 0); cola.add(bola)
  negra(g); g.cola = cola; return g
}

/** Osito de peluche (silueta, para la sombra de Toño). */
export function osito() {
  const g = new T.Group(), c = (r, x, y) => { const o = new T.Mesh(new T.CircleGeometry(r, 20), negro()); o.position.set(x, y, 0); g.add(o) }
  c(0.55, 0, 0); c(0.42, 0, 0.82); c(0.17, -0.32, 1.15); c(0.17, 0.32, 1.15); c(0.2, -0.45, 0.2); c(0.2, 0.45, 0.2); c(0.22, -0.3, -0.5); c(0.22, 0.3, -0.5)
  return negra(g)
}

/** Paraguas abierto (de verdad, con color); el puño queda en el origen y abre hacia +y. */
export function paraguas(color = '#c4262c') {
  const g = new T.Group(), m = M(color, { rug: 0.5, lado: 1 })
  const tela = new T.Mesh(new T.ConeGeometry(2.1, 0.9, 8, 1, true), m); tela.position.y = 3.15; tela.castShadow = true; g.add(tela)
  const palo = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 3.5, 8), M('#2a2a30', { metal: 0.5 })); palo.position.y = 1.75; g.add(palo)
  const puno = new T.Mesh(new T.TorusGeometry(0.2, 0.06, 8, 16, Math.PI), M('#5a3a22')); puno.rotation.z = Math.PI; g.add(puno)
  return g
}

/** Pared lisa (para que se vea la sombra): w de ancho, h de alto, frente hacia +z, base en y=0. */
export function muro(w = 10, h = 7, color = '#efe6d2', tex = null) {
  const g = new T.Group(); caja(g, w, h, 0.4, M(color, { tex, rug: 0.95, rel: 0.4 }), 0, 0, -0.2); return g
}

/** Pizarrón verde con marco de madera, centro en el origen. */
export function pizarron(w = 9, h = 3.6) {
  const g = new T.Group(); caja(g, w + 0.4, h + 0.4, 0.16, M('#7a5232', { tex: 'wood' }), 0, -h / 2 - 0.2, 0); caja(g, w, h, 0.12, M('#3f6a4e', { rug: 0.95 }), 0, -h / 2, 0.05)
  caja(g, w, 0.14, 0.4, M('#7a5232', { tex: 'wood' }), 0, -h / 2 - 0.2, 0.2); return g
}

/** Puesto de feria: mesa, toldo a rayas y pared trasera clara (donde cae una sombra). */
export function puesto(color = '#d8322c') {
  const g = new T.Group(), q = new T.Group(); g.add(q)
  caja(q, 6, 6, 0.3, M('#f4ecd8', { rug: 0.95 }), 0, 0, -2.2); caja(q, 6, 2.4, 1.6, M('#a8784a', { tex: 'wood' }), 0, 0, 0.2)
  for (const x of [-2.9, 2.9]) caja(q, 0.2, 6.4, 0.2, M('#6a4a2a', { tex: 'wood' }), x, 0, 1)
  for (let i = 0; i < 6; i++) { const o = caja(q, 1, 0.16, 3.6, M(i % 2 ? '#fbf3dc' : color, { rug: 0.7 }), -2.5 + i, 6.2, -0.4); o.rotation.x = -0.22 }
  for (let i = 0; i < 5; i++) { const o = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), M(['#e84a4a', '#ffd23a', '#58b45a', '#f08a2a', '#9a5ad8'][i], { rug: 0.5 })); o.position.set(-2 + i, 2.7, 0.4); q.add(o) }
  fundir(q); return g
}

/** Paloma (de verdad), mirando a +z; picotea con `p.pica(k)`. */
export function paloma() {
  const g = new T.Group(), m = M('#8a8f9a', { rug: 0.8 }), cuerpo = new T.Mesh(new T.SphereGeometry(0.32, 14, 10), m); cuerpo.scale.set(0.8, 0.75, 1.25); cuerpo.position.y = 0.38; cuerpo.castShadow = true; g.add(cuerpo)
  const cab = new T.Group(); cab.position.set(0, 0.62, 0.32); g.add(cab); const h = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), M('#6a7080')); cab.add(h)
  const pico = new T.Mesh(new T.ConeGeometry(0.05, 0.16, 6), M('#e8b040')); pico.rotation.x = Math.PI / 2; pico.position.z = 0.19; cab.add(pico)
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.035, 6, 6), M('#ff7a2a')); o.position.set(s * 0.1, 0.05, 0.12); cab.add(o) }
  g.pica = (k) => { cab.rotation.x = k * 0.9; cab.position.y = 0.62 - k * 0.22 }; return g
}

/** Tira de banderines entre dos postes (x de -w/2 a w/2), a altura y. */
export function banderines(w = 20, y = 7, colores = ['#e84a4a', '#ffd23a', '#2a7af2', '#58b45a', '#f08a2a']) {
  const g = new T.Group(), n = Math.round(w / 1.1)
  for (let i = 0; i < n; i++) { const t = i / (n - 1), x = -w / 2 + t * w, yy = y - Math.sin(t * Math.PI) * 1.2, o = new T.Mesh(new T.ConeGeometry(0.4, 0.8, 3), M(colores[i % colores.length], { rug: 0.7 })); o.position.set(x, yy - 0.4, 0); o.rotation.x = Math.PI; g.add(o) }
  const cuerda = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, w, 4), M('#333')); cuerda.rotation.z = Math.PI / 2; cuerda.position.y = y - 0.6; g.add(cuerda)
  return g
}

/** Mostrador de tienda con estantes y frascos atrás (estantes contra la pared z = -2). */
export function mostrador() {
  const g = new T.Group(), q = new T.Group(); g.add(q); const mad = M('#9a6a3e', { tex: 'wood' })
  caja(q, 7, 3, 1.6, mad, 0, 0, 0); caja(q, 7.4, 0.2, 1.9, M('#c8a070', { tex: 'wood' }), 0, 3, 0)
  for (const y of [4.2, 6.2]) { caja(q, 8, 0.2, 1, mad, 0, y, -3); for (let i = 0; i < 7; i++) { const o = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.8, 12), M(['#e84a4a', '#ffd23a', '#58b45a', '#f08a2a', '#9a5ad8', '#2a7af2', '#e8e0c8'][(i + y) % 7], { rug: 0.3, vidrio: 0.2 })); o.position.set(-3.3 + i * 1.1, y + 0.6, -3); q.add(o) } }
  fundir(q); return g
}
