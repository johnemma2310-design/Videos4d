// Mundo 3D de caricatura para los personajes recortados (estilo "ilustrado 3D"): sombreado en 3 tonos (toon),
// contorno negro grueso (casco invertido), colores saturados. Sets: depa (cuarto + mesa + sala + cocina) y calle.
// Unidades: metros; un personaje mide 1.85. Las cámaras miran desde +z.
import * as T from 'three'

let GRAD = null
const grad = () => {
  if (GRAD) return GRAD
  const d = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]); GRAD = new T.DataTexture(d, 3, 1, T.RGBAFormat)
  GRAD.minFilter = GRAD.magFilter = T.NearestFilter; GRAD.needsUpdate = true; return GRAD
}
const mats = new Map()
export const Mt = (color, o = {}) => {
  const nuevo = () => new T.MeshToonMaterial({ color, gradientMap: grad(), map: o.map ?? null, emissive: o.brilla ?? '#000000', transparent: !!o.alfa, opacity: o.alfa ?? 1 })
  if (o.map) return nuevo()
  const k = `${color}|${o.brilla ?? ''}|${o.alfa ?? ''}`
  if (!mats.has(k)) mats.set(k, nuevo())
  return mats.get(k)
}
const TINTA = new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })
const E = 0.035   // grosor del contorno

function malla(g, geo, color, x, y, z, o = {}) {
  const m = new T.Mesh(geo, o.mat ?? Mt(color, o)); m.position.set(x, y, z); m.castShadow = o.sombra !== false; m.receiveShadow = true
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz
  g.add(m)
  if (o.borde !== false) { const b = new T.Mesh(o.geoBorde ?? geo, TINTA); if (!o.geoBorde) { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new T.Vector3()); b.scale.set(1 + 2 * E / Math.max(s.x, 0.01), 1 + 2 * E / Math.max(s.y, 0.01), 1 + 2 * E / Math.max(s.z, 0.01)) } m.add(b) }
  return m
}
/** caja de w×h×d apoyada en y (base), centrada en x, z */
export const caja = (g, w, h, d, color, x = 0, y = 0, z = 0, o = {}) => malla(g, new T.BoxGeometry(w, h, d), color, x, y + h / 2, z, { ...o, geoBorde: o.borde === false ? undefined : new T.BoxGeometry(w + 2 * E, h + 2 * E, d + 2 * E) })
export const cil = (g, r1, r2, h, color, x = 0, y = 0, z = 0, o = {}) => malla(g, new T.CylinderGeometry(r1, r2, h, o.lados ?? 28), color, x, y + h / 2, z, { ...o, geoBorde: new T.CylinderGeometry(r1 + E, r2 + E, h + 2 * E, o.lados ?? 28) })
export const esfera = (g, r, color, x, y, z, o = {}) => malla(g, new T.SphereGeometry(r, 28, 18), color, x, y, z, { ...o, geoBorde: new T.SphereGeometry(r + E, 28, 18) })

/** Un lienzo como textura: dibujo(ctx, w, h) */
export function lienzo(w, h, dibujo) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); dibujo(c, w, h)
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.userData.c = c; tx.userData.cv = cv; return tx
}
export function cartel(g, w, h, tex, x, y, z, o = {}) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), o.basica ? new T.MeshBasicMaterial({ map: tex, transparent: true }) : Mt('#ffffff', { map: tex })); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; m.receiveShadow = true; g.add(m); return m
}
const txt = (c, s, x, y, px, color = '#fff', font = 'Lilita One') => { c.font = `${px}px "${font}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y) }

// ------------------------------------------------------------------ utilería
export function planta(g, x, z, k = 1, y = 0) {
  const p = new T.Group(); cil(p, 0.28 * k, 0.2 * k, 0.45 * k, '#d0704a'); for (let i = 0; i < 6; i++) { const h = esfera(p, 0.22 * k, '#4aa04a', Math.cos(i) * 0.18 * k, (0.75 + (i % 3) * 0.18) * k, Math.sin(i) * 0.18 * k); h.scale.set(0.7, 1.4, 0.7); h.rotation.z = Math.cos(i * 2) * 0.5 }
  p.position.set(x, y, z); g.add(p); return p
}
export function despertador(g, x, y, z, k = 1) {
  const r = new T.Group(); r.position.set(x, y, z); r.scale.setScalar(k); g.add(r)
  const cuerpo = new T.Group(); r.add(cuerpo)
  const c = cil(cuerpo, 0.55, 0.55, 0.32, '#e23a32', 0, 0.75, 0, { rx: Math.PI / 2 }); c.position.set(0, 0.75, 0)
  const cara = lienzo(256, 256, () => {}); const fc = cartel(cuerpo, 0.92, 0.92, cara, 0, 0.75, 0.17, { basica: true })
  for (const s of [-1, 1]) { esfera(cuerpo, 0.22, '#f2c230', s * 0.38, 1.28, -0.02).scale.set(1, 0.75, 0.6); cil(cuerpo, 0.035, 0.035, 0.42, '#241a17', s * 0.32, 0, 0, { rz: s * 0.5, borde: false }) }
  const dib = (h, m) => {
    const q = cara.userData.c; q.clearRect(0, 0, 256, 256); q.beginPath(); q.arc(128, 128, 124, 0, 7); q.fillStyle = '#fffaf0'; q.fill(); q.lineWidth = 6; q.strokeStyle = '#241a17'; q.stroke()
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; q.beginPath(); q.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); q.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); q.lineWidth = i % 3 ? 4 : 9; q.stroke() }
    txt(q, '264', 128, 188, 34, '#e23a32')
    const ah = ((h % 12) + m / 60) / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2; q.lineCap = 'round'
    q.beginPath(); q.moveTo(128, 128); q.lineTo(128 + Math.sin(ah) * 58, 128 - Math.cos(ah) * 58); q.lineWidth = 12; q.strokeStyle = '#241a17'; q.stroke()
    q.beginPath(); q.moveTo(128, 128); q.lineTo(128 + Math.sin(am) * 90, 128 - Math.cos(am) * 90); q.lineWidth = 7; q.strokeStyle = '#e23a32'; q.stroke(); cara.needsUpdate = true
  }
  let ult = ''
  return { obj: r, hora(h, m, suena = 0, t = 0) { const k2 = `${h}:${Math.floor(m)}`; if (k2 !== ult) { dib(h, m); ult = k2 } cuerpo.position.x = Math.sin(t * 60) * 0.04 * suena; cuerpo.rotation.z = Math.sin(t * 47) * 0.06 * suena } }
}
export function pecera(g, x, y, z) {
  const p = new T.Group(); p.position.set(x, y, z); g.add(p)
  const v = new T.Mesh(new T.SphereGeometry(0.42, 32, 20), new T.MeshToonMaterial({ color: '#8fe0ff', gradientMap: grad(), transparent: true, opacity: 0.45 })); v.position.y = 0.4; p.add(v)
  const b = new T.Mesh(new T.SphereGeometry(0.45, 32, 20), TINTA); b.position.y = 0.4; p.add(b)
  cil(p, 0.3, 0.3, 0.08, '#e8d28a', 0, 0.05, 0, { borde: false })
  const pez = new T.Group(); p.add(pez); const cu = esfera(pez, 0.13, '#ff8a2a', 0, 0, 0); cu.scale.set(1.3, 1, 0.7)
  const cola = new T.Mesh(new T.ConeGeometry(0.09, 0.16, 3), Mt('#ff7a1a')); cola.rotation.z = Math.PI / 2; cola.position.x = -0.2; pez.add(cola)
  for (const s of [-1, 1]) { const o = esfera(pez, 0.045, '#ffffff', 0.08, 0.04, s * 0.07, { borde: false }); esfera(o, 0.025, '#111111', 0.01, 0, s * 0.03, { borde: false }) }
  return { obj: p, nada(t) { pez.position.set(Math.sin(t * 1.3) * 0.14, 0.38 + Math.sin(t * 2.1) * 0.04, 0); pez.rotation.y = Math.cos(t * 1.3) > 0 ? 0 : Math.PI } }
}
export function taza(g, x, y, z, color = '#ffffff') { const q = new T.Group(); q.position.set(x, y, z); cil(q, 0.13, 0.11, 0.26, color); const a = new T.Mesh(new T.TorusGeometry(0.07, 0.025, 8, 16), Mt(color)); a.position.set(0.15, 0.14, 0); q.add(a); g.add(q); return q }

// ------------------------------------------------------------------ sets
/** Depa: cuarto a la izquierda (x<-2), mesa al centro, sala y cocina a la derecha. Pared del fondo en z=-5. */
export function depa(scene) {
  const g = new T.Group(); scene.add(g)
  const pared = lienzo(512, 256, (c) => { c.fillStyle = '#f3d6a4'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#efcb90'; for (let i = 0; i < 512; i += 64) c.fillRect(i, 0, 32, 256) }); pared.wrapS = pared.wrapT = T.RepeatWrapping; pared.repeat.set(6, 1)
  const piso = lienzo(256, 256, (c) => { c.fillStyle = '#c98a54'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#a86c3c'; c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke() } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 + (i % 2) * 32, i * 64); c.lineTo(i * 64 + (i % 2) * 32, i * 64 + 64); c.stroke() } }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(10, 6)
  caja(g, 22, 0.1, 14, '#ffffff', 0, -0.1, 0, { map: piso, borde: false })
  caja(g, 22, 5, 0.3, '#ffffff', 0, 0, -5.15, { map: pared, borde: false }); caja(g, 0.3, 5, 14, '#f0cf98', -10.9, 0, 0, { borde: false }); caja(g, 0.3, 5, 14, '#f0cf98', 10.9, 0, 0, { borde: false })
  caja(g, 22, 0.25, 0.1, '#c9925a', 0, 0, -4.96, { borde: false })
  // cuarto
  const cielo = lienzo(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6ec4ff'); gr.addColorStop(1, '#d8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.fillStyle = '#9fb6d6'; for (let i = 0; i < 6; i++) c.fillRect(i * 44, 150 - (i % 3) * 30, 38, 200); c.fillStyle = '#fff'; c.beginPath(); c.arc(70, 60, 22, 0, 7); c.arc(100, 52, 28, 0, 7); c.arc(130, 62, 20, 0, 7); c.fill() })
  const ventana = cartel(g, 2.0, 1.6, cielo, -6.5, 2.6, -4.98, { basica: true }); caja(g, 2.3, 0.15, 0.25, '#f4efe4', -6.5, 1.7, -4.9); caja(g, 2.3, 0.15, 0.2, '#f4efe4', -6.5, 3.4, -4.9); caja(g, 0.12, 1.6, 0.12, '#f4efe4', -6.5, 1.8, -4.92); caja(g, 0.15, 1.8, 0.2, '#f4efe4', -7.6, 1.75, -4.9); caja(g, 0.15, 1.8, 0.2, '#f4efe4', -5.4, 1.75, -4.9)
  for (const s of [-1, 1]) caja(g, 0.5, 2.3, 0.15, '#e0574a', -6.5 + s * 1.3, 1.4, -4.8)
  // cama (cabecera a la izquierda)
  caja(g, 3.2, 0.45, 1.9, '#8a5a34', -6.3, 0, -3.6); caja(g, 3.1, 0.3, 1.8, '#ffffff', -6.3, 0.45, -3.6); caja(g, 0.2, 1.4, 1.9, '#8a5a34', -7.9, 0, -3.6)
  const alm = esfera(g, 0.4, '#f4f4ff', -7.3, 0.9, -3.6); alm.scale.set(0.8, 0.4, 1.4)
  const cobija = caja(g, 2.2, 0.22, 1.86, '#4a7ad0', -5.75, 0.7, -3.6)
  // buró y lámpara
  caja(g, 0.8, 0.8, 0.7, '#9a6a40', -4.1, 0, -4.4); cil(g, 0.04, 0.04, 0.7, '#241a17', -4.1, 0.8, -4.4, { borde: false }); const pant = cil(g, 0.2, 0.35, 0.4, '#ffd86a', -4.1, 1.45, -4.4)
  const foco = new T.PointLight('#ffd890', 0, 6, 1.5); foco.position.set(-4.1, 1.6, -4.0); g.add(foco)
  // puerta
  caja(g, 1.3, 2.7, 0.12, '#b8743e', -2.6, 0, -4.98); esfera(g, 0.07, '#f2c230', -2.15, 1.3, -4.88)
  // pizarra del récord
  const piz = lienzo(512, 320, () => {}); const pizM = cartel(g, 2.2, 1.4, piz, 0.2, 2.9, -4.95); caja(g, 2.4, 1.6, 0.08, '#9a6a40', 0.2, 2.1, -5.02, { borde: false })
  const escribe = (a, b) => { const c = piz.userData.c; c.fillStyle = '#2e5a44'; c.fillRect(0, 0, 512, 320); txt(c, a, 256, 110, 84, '#ffffff'); txt(c, b, 256, 220, 96, '#ffffff'); piz.needsUpdate = true }; escribe('RÉCORD', '264 H')
  // repisa y cuadros
  caja(g, 1.8, 0.08, 0.35, '#9a6a40', 2.9, 3.1, -4.85); ;['#e05a3a', '#3a8ad8', '#f2b230', '#6ab04a'].forEach((c, i) => caja(g, 0.2, 0.55 - (i % 2) * 0.1, 0.25, c, 2.3 + i * 0.24, 3.18, -4.85)); planta(g, 3.5, -4.85, 0.6, 3.18)
  const cua = lienzo(256, 192, (c) => { c.fillStyle = '#5a9a6a'; c.fillRect(0, 0, 256, 192); c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.moveTo(20, 160); c.lineTo(110, 70); c.lineTo(160, 120); c.lineTo(236, 40); c.stroke() })
  caja(g, 1.3, 1.0, 0.08, '#8a5a30', 5.2, 2.4, -5.0, { borde: false }); cartel(g, 1.1, 0.8, cua, 5.2, 2.9, -4.95)
  // mesa, silla, pecera, tazas, despertador
  caja(g, 2.8, 0.12, 1.3, '#b27a48', 1.6, 0.95, -1.8); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(g, 0.12, 0.95, 0.12, '#8a5a34', 1.6 + a * 1.25, 0, -1.8 + b * 0.5)
  const silla = new T.Group(); g.add(silla); caja(silla, 0.65, 0.08, 0.6, '#a8703e', 0, 0.55, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(silla, 0.07, 0.55, 0.07, '#7a4a2a', a * 0.27, 0, b * 0.25); caja(silla, 0.65, 0.75, 0.07, '#7a4a2a', 0, 0.63, -0.28); silla.position.set(-0.4, 0, -1.6)
  const pez = pecera(g, 0.7, 1.07, -1.9), reloj = despertador(g, 2.5, 1.07, -2.0, 0.85)
  const tazas = []; for (let i = 0; i < 20; i++) { const q = taza(g, 1.3 + (i % 5) * 0.27 - Math.floor(i / 5) * 0.05, 1.07 + Math.floor(i / 5) * 0.27, -1.45 - Math.floor(i / 5) * 0.06, ['#ffffff', '#ffe08a', '#a8d8ff', '#ffb0b0'][i % 4]); q.visible = false; tazas.push(q) }
  planta(g, 4.0, -4.3, 1.2)
  // sala: tele en la pared del fondo, sofá
  caja(g, 1.6, 0.6, 0.6, '#6a4a30', 6.6, 0, -4.5); caja(g, 2.2, 1.3, 0.15, '#2a2a32', 6.6, 0.75, -4.5); const tv = lienzo(256, 144, (c) => { c.fillStyle = '#1a2030'; c.fillRect(0, 0, 256, 144) }); const pant2 = cartel(g, 2.0, 1.1, tv, 6.6, 1.4, -4.41, { basica: true })
  const sofa = new T.Group(); g.add(sofa); caja(sofa, 2.8, 0.5, 1.1, '#d0573e', 0, 0.15, 0); caja(sofa, 2.8, 0.9, 0.3, '#c04a34', 0, 0.15, -0.5); for (const s of [-1, 1]) caja(sofa, 0.3, 0.75, 1.1, '#b8442e', s * 1.45, 0.15, 0); sofa.position.set(6.6, 0, 0.6); sofa.rotation.y = Math.PI
  // cocina
  caja(g, 2.2, 1.0, 0.9, '#f0f0f0', 9.3, 0, -4.4); caja(g, 2.3, 0.08, 1.0, '#5a5a66', 9.3, 1.0, -4.4); const sarten = cil(g, 0.35, 0.3, 0.08, '#2a2a2a', 9.1, 1.08, -4.3); caja(g, 0.6, 0.05, 0.08, '#241a17', 9.65, 1.12, -4.3)
  // alfombra
  const alf = new T.Mesh(new T.CircleGeometry(2.4, 40), Mt('#d0573e')); alf.rotation.x = -Math.PI / 2; alf.scale.y = 0.55; alf.position.set(1.5, 0.01, 0); alf.receiveShadow = true; g.add(alf)
  return { obj: g, pez, reloj, tazas, escribe, foco, pant, silla, sofa, tv, cobija, ventana, pantTV: pant2,
    estado({ n_tazas = 0, hora = [9, 0], suena = 0, lampara = false, tele = null, t = 0 }) {
      tazas.forEach((q, i) => (q.visible = i < n_tazas)); reloj.hora(hora[0], hora[1], suena, t); pez.nada(t); foco.intensity = lampara ? 3 : 0
    } }
}

function edificioTex(color, noche) {
  return lienzo(256, 512, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 256, 512)
    for (let y = 30; y < 440; y += 70) for (let x = 24; x < 230; x += 60) { c.fillStyle = noche && Math.random() < 0.5 ? '#ffe07a' : '#8fc8ef'; c.fillRect(x, y, 38, 46); c.strokeStyle = '#241a17'; c.lineWidth = 4; c.strokeRect(x, y, 38, 46) }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(100, 440, 56, 72)
  })
}
/** Calle: acera del fondo en z -3..-1, calle z -1..5, acera de enfrente z 5..7. Edificios a ambos lados. Señal de alto en x 6. */
export function calle(scene) {
  const g = new T.Group(); scene.add(g)
  const asf = lienzo(256, 256, (c) => { c.fillStyle = '#4a4a54'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#f2f2e0'; c.fillRect(0, 120, 120, 14) }); asf.wrapS = T.RepeatWrapping; asf.repeat.set(30, 1)
  caja(g, 160, 0.1, 6, '#ffffff', 0, -0.1, 2, { map: asf, borde: false })
  const ace = lienzo(128, 128, (c) => { c.fillStyle = '#cfcac2'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#a9a39a'; c.lineWidth = 4; c.strokeRect(0, 0, 128, 128) }); ace.wrapS = ace.wrapT = T.RepeatWrapping; ace.repeat.set(80, 2)
  caja(g, 160, 0.2, 3.4, '#ffffff', 0, 0, -2.7, { map: ace }); caja(g, 160, 0.2, 3, '#ffffff', 0, 0, 6.5, { map: ace })
  const cols = ['#e8a35a', '#d0644a', '#f2cf72', '#7ab0d8', '#b88ad0', '#e88a7a', '#9ac878']; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (const lado of [-1, 1]) {
    let x = -70
    while (x < 70) {
      const w = 4 + rnd() * 3, h = 6 + rnd() * 9, c = cols[Math.floor(rnd() * cols.length)], z = lado < 0 ? -6.6 : 10.6
      const tx = edificioTex(c, false); tx.wrapS = T.RepeatWrapping; tx.repeat.set(Math.round(w / 2.4), Math.round(h / 4))
      const m = caja(g, w, h, 4.4, c, x + w / 2, 0, z, { map: tx }); caja(g, w + 0.3, 0.35, 4.7, '#7a5a4a', x + w / 2, h, z)
      x += w + 0.4
    }
  }
  for (let i = 0; i < 9; i++) { const x = -32 + i * 8; cil(g, 0.06, 0.06, 4.2, '#3a3a44', x, 0.2, -1.3, { lados: 10 }); caja(g, 0.5, 0.25, 0.3, '#e8e8e8', x, 4.3, -1.3) }
  for (let i = 0; i < 6; i++) { const x = -26 + i * 11; cil(g, 0.16, 0.2, 2.2, '#7a4a2a', x, 0.2, -2.4); esfera(g, 1.1, '#5ab04a', x, 3.2, -2.4) }
  // señal de alto
  const sen = new T.Group(); sen.position.set(6, 0.2, -1.6); g.add(sen); cil(sen, 0.05, 0.05, 2.4, '#8a8a92', 0, 0, 0, { lados: 10 })
  const so = lienzo(256, 256, () => {}); const oct = new T.Mesh(new T.CircleGeometry(0.55, 8), new T.MeshBasicMaterial({ map: so, transparent: true })); oct.rotation.z = Math.PI / 8; oct.position.y = 2.8; oct.position.z = 0.03; sen.add(oct)
  const borde = new T.Mesh(new T.CircleGeometry(0.6, 8), new T.MeshBasicMaterial({ color: '#241a17' })); borde.rotation.z = Math.PI / 8; borde.position.y = 2.8; sen.add(borde)
  const pinta = (cara) => {
    const c = so.userData.c; c.clearRect(0, 0, 256, 256); c.save(); c.translate(128, 128); c.rotate(-Math.PI / 8)
    c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; c.lineTo(Math.cos(a) * 128, Math.sin(a) * 128) } c.closePath(); c.fillStyle = '#e8322a'; c.fill()
    c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; c.lineTo(Math.cos(a) * 112, Math.sin(a) * 112) } c.closePath(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke()
    txt(c, 'ALTO', 0, cara ? 30 : 6, 70)
    if (cara) { for (const s2 of [-1, 1]) { c.beginPath(); c.ellipse(s2 * 34, -40, 20, 24, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#241a17'; c.stroke(); c.beginPath(); c.arc(s2 * 34, -36, 9, 0, 7); c.fillStyle = '#241a17'; c.fill() }
      c.beginPath(); c.moveTo(-60, 84); c.quadraticCurveTo(0, 62, 60, 84); c.quadraticCurveTo(0, 100, -60, 84); c.fillStyle = '#3a2418'; c.fill() }
    c.restore(); so.needsUpdate = true
  }
  pinta(false)
  return { obj: g, senal: sen, cara: (v) => { if (v !== g.userData.cara) { pinta(v); g.userData.cara = v } } }
}

// ------------------------------------------------------------------ luz
export function luz(scene, tipo = 'dia') {
  const L = { dia: ['#bfe6ff', '#fff4dc', 2.6, 1.1, '#9fd4ff'], tarde: ['#ffb070', '#ffcf9a', 2.4, 0.9, '#ff9a5a'], noche: ['#2a3070', '#8fa0ff', 0.9, 0.55, '#1a2350'], interior: ['#fff0d8', '#ffe8c8', 2.2, 1.2, '#f3d6a4'] }[tipo]
  const g = new T.Group(); scene.add(g)
  const h = new T.HemisphereLight(L[1], '#6a5a4a', L[3]); g.add(h)
  const d = new T.DirectionalLight(L[1], L[2]); d.position.set(-8, 14, 10); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const sc = d.shadow.camera; sc.left = sc.bottom = -16; sc.right = sc.top = 16; sc.near = 1; sc.far = 60; d.shadow.bias = -0.0005; g.add(d, d.target)
  return { obj: g, dir: d, hemi: h, cielo: L[4], pon(t2, cx = 0, cz = 0) { const M = { dia: 0, tarde: 1, noche: 2, interior: 3 } ; const K = { dia: ['#bfe6ff', '#fff4dc', 2.6, 1.1, '#9fd4ff'], tarde: ['#ffb070', '#ffcf9a', 2.4, 0.9, '#ff9a5a'], noche: ['#2a3070', '#8fa0ff', 0.9, 0.55, '#1a2350'], interior: ['#fff0d8', '#ffe8c8', 2.2, 1.2, '#f3d6a4'] }[t2]
    h.color.set(K[1]); h.intensity = K[3]; d.color.set(K[1]); d.intensity = K[2]; d.position.set(cx - 8, 14, cz + 10); d.target.position.set(cx, 0, cz); this.cielo = K[4] } }
}
