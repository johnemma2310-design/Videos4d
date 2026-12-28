// Cuerpo curvo (pedido de John, 28 dic 2026: "los muñecos de él tienen curvas… los de nosotros están muy simples").
// Parte del cuerpo r15 de Classic y lo rehace al estilo de los avatares articulados que usan CusterBloxy y GELO:
// brazos y piernas en dos tramos con codo y rodilla, bordes muy redondeados, manos de mitón, zapatos con suela y punta,
// torso con cintura y caderas, todo con más segmentos para que la luz resbale suave. Mismo contrato que Classic
// (root, parts, pose, walk, idle, setFace…), así que caras.js, revisar.mjs y camara_rev.js siguen funcionando.
// pose() acepta además codoL/codoR/rodL/rodR en grados (doblar hacia adelante el codo, hacia atrás la rodilla);
// si no se dan, el codo queda apenas doblado y la rodilla se dobla sola según el paso (walk).
import { Classic, T } from '../lib/blocky/index.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const D = (g) => g * Math.PI / 180

/** Caja muy redondeada cuyo UV vertical cubre solo [v0, v1] de la textura (para partir una manga o un pantalón en dos). */
function tramo(w, h, d, r, mats, v0 = 0, v1 = 1, estrecha = 1) {
  const g = new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2 - 0.01, d / 2 - 0.01, h / 2 - 0.01)), uv = g.attributes.uv, pa = g.attributes.position, n = g.attributes.normal
  for (let i = 0; i < uv.count; i++) {
    if (Math.abs(n.getY(i)) < 0.7) uv.setY(i, v0 + uv.getY(i) * (v1 - v0))   // solo las caras de los lados; arriba y abajo quedan igual
    if (estrecha !== 1) { const t = pa.getY(i) / h + 0.5, k = estrecha + (1 - estrecha) * t; pa.setX(i, pa.getX(i) * k); pa.setZ(i, pa.getZ(i) * (0.5 + 0.5 * k)) }
  }
  g.computeVertexNormals()
  const m = new T.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true; return m
}

export function Curvo(o) {
  const C = Classic({ ...o, body: o.body ?? 'r15' })
  const P = C.parts, piel = o.skin ?? '#f4f4f4'
  const pielM = new T.MeshPhysicalMaterial({ color: piel, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5 })
  const zap = o.pants?.shoes ?? '#2a2a2a', suela = o.pants?.sole ?? '#1a1a1a'
  const zapM = new T.MeshPhysicalMaterial({ color: zap, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3 }), suelaM = new T.MeshStandardMaterial({ color: suela, roughness: 0.8 })

  // torso: más redondo, con cintura (más angosto abajo) y hombros que caen
  { const t = P.torso, w = t.geometry.parameters.width, d = t.geometry.parameters.depth, g = new RoundedBoxGeometry(w, 2, d, 6, 0.26), pa = g.attributes.position
    for (let i = 0; i < pa.count; i++) { const y = (pa.getY(i) + 1) / 2, k = y < 0.35 ? 0.9 + 0.04 * (y / 0.35) : 0.92 + 0.08 * Math.sin(Math.PI / 2 * (y - 0.35) / 0.65); pa.setX(i, pa.getX(i) * k); if (y > 0.82) pa.setY(i, pa.getY(i) - (y - 0.82) * 0.25 * Math.abs(pa.getX(i)) / (w / 2)) }
    g.computeVertexNormals(); t.geometry.dispose(); t.geometry = g }

  const codo = {}, rod = {}
  for (const s of ['L', 'R']) {
    // brazo: hombro (grupo de Classic) → brazo de arriba → codo → antebrazo → mano de mitón
    const a = P['arm' + s], sh = a.parent, aw = a.geometry.parameters.width, mats = a.material
    sh.remove(a); a.geometry.dispose()
    for (const ch of [...sh.children]) if (ch.isMesh && ch !== a && ch.geometry?.parameters?.height === 0.5) sh.remove(ch)   // la mano cuadrada del r15
    const arriba = tramo(aw * 0.9, 1.06, aw * 0.88, 0.2, mats, 0.48, 1, 0.94); arriba.position.y = -0.45; sh.add(arriba)
    const c = new T.Group(); c.position.y = -0.86; sh.add(c); codo[s] = c
    const ante = tramo(aw * 0.86, 0.98, aw * 0.84, 0.2, mats, 0, 0.52, 0.86); ante.position.y = -0.36; c.add(ante)
    const mano = new T.Mesh(new RoundedBoxGeometry(aw * 0.72, 0.46, aw * 0.62, 6, 0.2), pielM); mano.position.set(0, -1.02, 0.03); mano.rotation.x = 0.18; mano.castShadow = true; c.add(mano)
    const pulgar = new T.Mesh(new RoundedBoxGeometry(0.18, 0.26, 0.2, 4, 0.08), pielM); pulgar.position.set((s === 'L' ? -1 : 1) * aw * 0.3, -0.94, 0.16); mano.parent.add(pulgar)
    P['arm' + s] = arriba; P['hand' + s] = mano

    // pierna: cadera (grupo de Classic) → muslo → rodilla → canilla → zapato con suela y punta
    const l = P['leg' + s], hip = l.parent, lw = l.geometry.parameters.width, lm = l.material
    for (const ch of [...hip.children]) if (ch.isMesh && ch !== l && ch.material?.visible !== false) hip.remove(ch)   // el pie de bloque
    hip.remove(l); l.geometry.dispose()
    const muslo = tramo(lw * 0.94, 1.14, lw * 0.92, 0.22, lm, 0.48, 1, 0.92); muslo.position.y = -0.52; hip.add(muslo)
    const r = new T.Group(); r.position.y = -1.0; hip.add(r); rod[s] = r
    const can = tramo(lw * 0.86, 0.96, lw * 0.84, 0.2, lm, 0.06, 0.52, 0.88); can.position.y = -0.36; r.add(can)
    const pie = new T.Mesh(new RoundedBoxGeometry(lw * 0.9, 0.34, lw * 1.28, 6, 0.16), zapM); pie.position.set(0, -0.82, 0.14 * lw); pie.castShadow = true; r.add(pie)
    const sue = new T.Mesh(new RoundedBoxGeometry(lw * 0.94, 0.1, lw * 1.32, 4, 0.045), suelaM); sue.position.set(0, -0.96, 0.14 * lw); sue.castShadow = true; r.add(sue)
    if (o.pants?.bota) { const caña = tramo(lw * 0.97, 0.44, lw * 0.97, 0.18, zapM); caña.position.y = -0.62; r.add(caña) }
    P['leg' + s] = muslo; P['shin' + s] = can
    const sole = hip.children.find((ch) => ch.material?.visible === false); if (sole) { hip.remove(sole); sole.position.y = -0.98; r.add(sole) }   // la suela invisible que usa el chequeo de piso
  }

  // codos y rodillas: pose() los acepta; si no se dan, se doblan solos de forma natural
  const pose0 = C.pose.bind(C), extra = { codoL: null, codoR: null, rodL: null, rodR: null }
  C.pose = (p = {}) => {
    pose0(p)
    for (const k of Object.keys(extra)) if (p[k] != null) extra[k] = p[k]
    for (const s of ['L', 'R']) {
      const brazo = codo[s].parent.rotation.x, pierna = rod[s].parent.rotation.x   // negativo = adelante (Classic gira -swing)
      const ce = extra['codo' + s] ?? 14 + Math.max(0, -brazo) * 18   // el codo se dobla más cuando el brazo va adelante
      const re = extra['rod' + s] ?? Math.max(0, pierna) * 55 + (C.walking ? 6 : 0)   // la rodilla se dobla cuando la pierna queda atrás
      codo[s].rotation.x = -D(ce); rod[s].rotation.x = D(re)
    }
  }
  const walk0 = C.walk.bind(C)
  C.walk = (...a) => { for (const k of Object.keys(extra)) extra[k] = null; walk0(...a) }
  C.soltar = () => { for (const k of Object.keys(extra)) extra[k] = null }   // vuelve a los codos y rodillas automáticos
  C.curvo = true
  return C
}
