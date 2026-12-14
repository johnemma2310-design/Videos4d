// stick3DD (Capítulo 17): EL PASTELERO, el que te sopla los años. Monstruo original nuestro (mismo esqueleto que el Relojero).
// Cara = pastel de cumpleaños de dos pisos: betún blanco, ojos de pozo negro que escurren mermelada, sonrisa de crema que
// se abre en dientes de VELA encendidos. Arriba, corona de velas y un gorro de chef altísimo y torcido.
// Cuello de betún con anillos rosas, filipina blanca, delantal manchado de mermelada y brazos larguísimos con dedos de duya.
// const P = pastelero(); scene.add(P.root)
// P.pon({ pos, giro, cabeza:[x,y,z] (mundo), mira:[x,y,z], boca:0..1 (dientes de vela), sopla:0..1 (boca en "O"), manoI, manoD,
//         velas: cuántas velas de la corona están prendidas, inclina, ladeo, paso, t, manga: true (manga pastelera en la mano derecha) })
// pastel(max) = pastel de puerta con su nombre; .pon({ total, prendidas, t, soplo:0..1, nombre })
// escaparate() = vitrina de pastelería con pasteles de Navidad (sin velas)
import { T } from '../lib/blocky/index.js'
import { M, azar, cl, caja } from './nucleo.js'
const V = (a) => new T.Vector3(...a), MASA = '#ead2ae', BETUN = '#fbf4ea', ROSA = '#f29ab8', MERM = '#b8121e'
const COLV = ['#ff6a8a', '#5ab8ff', '#ffd23a', '#7ae08a', '#c88aff', '#ff9a3a']

// ---------- texturas ----------
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t } }
function betun(g, W, H, seed = 3) {
  const r = azar(seed); g.fillStyle = BETUN; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H, R = 10 + r() * 50, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(210,190,165,0.18)'); q.addColorStop(1, 'rgba(210,190,165,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R) }
}
function chorros(g, W, y0, n, largo, seed = 7, color = MERM) {   // mermelada que escurre desde y0
  const r = azar(seed); g.fillStyle = color
  g.fillRect(0, y0 - 6, W, 20)
  for (let i = 0; i < n; i++) { const x = r() * W, w = 10 + r() * 26, l = largo * (0.3 + r()); g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.lineTo(x + w * 0.3, y0 + l - w / 2); g.arc(x, y0 + l - w / 2, w * 0.42, 0, Math.PI); g.lineTo(x - w * 0.3, y0 + l - w / 2); g.fill() }
}
function cara(g, W, H, boca, sopla) {
  betun(g, W, H, 11)
  chorros(g, W, 0, 26, 120, 5)
  // ojos: dos pozos negros alargados que escurren mermelada oscura, con pupila blanca diminuta
  for (const s of [-1, 1]) {
    const x = W / 2 + s * 205, y = H * 0.36
    for (const [dx, l, w] of [[-30, 150, 12], [6, 230, 18], [36, 120, 9]]) { const q = g.createLinearGradient(0, y + 50, 0, y + 50 + l); q.addColorStop(0, 'rgba(70,4,10,0.95)'); q.addColorStop(1, 'rgba(70,4,10,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + dx - w, y + 50); g.lineTo(x + dx + w, y + 50); g.lineTo(x + dx + w * 0.2, y + 50 + l); g.lineTo(x + dx - w * 0.2, y + 50 + l); g.fill() }
    g.save(); g.translate(x, y); g.rotate(-s * 0.14); g.scale(0.85, 1.2); const q = g.createRadialGradient(0, 0, 30, 0, 0, 118); q.addColorStop(0, '#000'); q.addColorStop(0.65, 'rgba(3,1,1,0.98)'); q.addColorStop(0.82, 'rgba(90,20,24,0.6)'); q.addColorStop(1, 'rgba(120,40,40,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.restore()
    g.shadowColor = '#fff'; g.shadowBlur = 18; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 12, y + 14, 8, 0, 7); g.fill(); g.shadowBlur = 0
  }
  const cy = H * 0.74
  if (sopla > 0.05) {   // boca en "O" para soplar
    const R = 30 + sopla * 46; g.fillStyle = '#fbe0ea'; g.beginPath(); g.ellipse(W / 2, cy, R + 22, R * 1.15 + 22, 0, 0, 7); g.fill(); g.fillStyle = '#080203'; g.beginPath(); g.ellipse(W / 2, cy, R, R * 1.15, 0, 0, 7); g.fill(); return
  }
  // sonrisa de crema de oreja a oreja; con boca > 0 se abre llena de velas encendidas
  const A = 300, arr = (x) => cy - 40 + 60 * Math.pow(Math.abs(x) / A, 2.2) * -1 + 40, ab = (x) => (8 + boca * 150) * Math.pow(Math.max(0, 1 - (x / A) ** 2), 0.6)
  const borde = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const x = -A + 2 * A * i / 40; g.lineTo(W / 2 + x, arr(x) - ab(x) * 0.35) } for (let i = 40; i >= 0; i--) { const x = -A + 2 * A * i / 40; g.lineTo(W / 2 + x, arr(x) + ab(x) * 0.65) } g.closePath() }
  g.save(); borde(); g.lineWidth = 34; g.strokeStyle = ROSA; g.stroke(); g.lineWidth = 14; g.strokeStyle = '#fff6fa'; g.stroke(); g.fillStyle = '#070102'; g.fill()
  if (boca > 0.05) {
    g.clip()
    for (let i = -11; i <= 11; i++) {
      const x = i * 26, h = ab(x) * 0.42, ya = arr(x) - ab(x) * 0.35, yb = arr(x) + ab(x) * 0.65, col = COLV[(i + 11) % COLV.length]
      for (const [y, d] of [[ya, 1], [yb, -1]]) {   // vela: cuerpo a rayas, mecha y llama hacia el centro de la boca
        g.fillStyle = col; g.fillRect(W / 2 + x - 8, Math.min(y, y + d * h), 16, h); g.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < h; k += 14) g.fillRect(W / 2 + x - 8, y + d * k, 16, 5)
        const fy = y + d * (h + 16); g.shadowColor = '#ffb020'; g.shadowBlur = 26; g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(W / 2 + x, fy, 7, 13, 0, 0, 7); g.fill(); g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(W / 2 + x, fy + d * 3, 3, 6, 0, 0, 7); g.fill(); g.shadowBlur = 0
      }
    }
  }
  g.restore()
}

// ---------- piezas ----------
const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
function vela(color, alto = 1) {   // vela con llama; .prende(k, t)
  const g = new T.Group(), cv = lienzo(32, 128); cv.g.fillStyle = color; cv.g.fillRect(0, 0, 32, 128); cv.g.fillStyle = '#ffffff'; for (let y = -32; y < 160; y += 26) { cv.g.save(); cv.g.translate(0, y); cv.g.transform(1, -0.6, 0, 1, 0, 0); cv.g.fillRect(0, 0, 32, 9); cv.g.restore() }
  add(g, new T.CylinderGeometry(0.09, 0.09, alto, 12), new T.MeshStandardMaterial({ map: cv.t, roughness: 0.5 }), 0, alto / 2, 0)
  add(g, new T.CylinderGeometry(0.015, 0.015, 0.14, 4), M('#1a1a1a'), 0, alto + 0.07, 0)
  const ll = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), new T.MeshBasicMaterial({ color: '#ffd24a', fog: false })); ll.scale.set(1, 2.1, 1); ll.position.y = alto + 0.24; g.add(ll)
  const nu = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), new T.MeshBasicMaterial({ color: '#fffbe8', fog: false })); nu.position.y = -0.03; ll.add(nu)
  const brillo = new T.Sprite(new T.SpriteMaterial({ map: halo(), color: '#ffb040', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); brillo.scale.setScalar(0.9); brillo.position.y = alto + 0.24; g.add(brillo)
  g.prende = (k, t = 0, i = 0) => { const on = k > 0.02; ll.visible = brillo.visible = on; const f = 1 + 0.12 * Math.sin(t * 17 + i * 2.3) + 0.06 * Math.sin(t * 31 + i); ll.scale.set(k * f, 2.1 * k * f, k * f); ll.rotation.z = 0.08 * Math.sin(t * 9 + i); brillo.scale.setScalar(0.9 * k * f) }
  g.prende(1); return g
}
let HALO
function halo() { if (HALO) return HALO; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,220,150,0.5)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (HALO = new T.CanvasTexture(c)) }
function piso(p, R, h, y, m) {   // un piso de pastel con cordón de betún rosa abajo y arriba
  add(p, new T.CylinderGeometry(R, R, h, 64), m, 0, y + h / 2, 0)
  for (const [yy, rr] of [[y + 0.06, R + 0.04], [y + h - 0.02, R - 0.02]]) { const o = add(p, new T.TorusGeometry(rr, Math.max(0.06, R * 0.05), 8, 64), M(ROSA, { rug: 0.5 }), 0, yy, 0); o.rotation.x = Math.PI / 2 }
}
function texMerm(seed) { const L = lienzo(1024, 256); betun(L.g, 1024, 256, seed); chorros(L.g, 1024, 0, 34, 90, seed); return L.t }

export function pastel(max = 10) {
  const root = new T.Group(), m = new T.MeshStandardMaterial({ map: texMerm(21), roughness: 0.55 })
  add(root, new T.CylinderGeometry(1.45, 1.5, 0.1, 40), M('#e8e8ee', { metal: 0.6, rug: 0.3 }), 0, 0.05, 0)
  piso(root, 1.15, 0.75, 0.1, m); piso(root, 0.82, 0.5, 0.85, m)
  const nom = lienzo(512, 128), placa = new T.Mesh(new T.CylinderGeometry(1.16, 1.16, 0.42, 48, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ map: nom.t, transparent: true, roughness: 0.5 })); placa.position.y = 0.5; root.add(placa)
  const velas = Array.from({ length: max }, (_, i) => { const v = vela(COLV[i % COLV.length], 0.55); root.add(v); return v })
  const luz = new T.PointLight('#ffb050', 0, 10, 1.6); luz.position.y = 2.2; root.add(luz)
  let nm = ''
  return { root, pon({ total = 8, prendidas = 0, t = 0, soplo = 0, nombre = 'TOMI' } = {}) {
    root.visible = true
    if (nombre !== nm) { nm = nombre; const g = nom.g; g.clearRect(0, 0, 512, 128); g.font = 'italic 700 96px "Comic Sans MS", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#fff6fa'; g.strokeText(nombre, 256, 66); g.fillStyle = MERM; g.fillText(nombre, 256, 66); nom.t.needsUpdate = true }
    let on = 0
    velas.forEach((v, i) => { v.visible = i < total; const a = (i / total) * Math.PI * 2 + 0.2, R = total > 6 ? 0.6 : 0.45; v.position.set(Math.sin(a) * R, 1.35, Math.cos(a) * R); const k = cl(prendidas - i) * (1 - soplo); v.prende(k, t, i); if (v.visible && k > 0.02) on++ })
    luz.intensity = on * 1.4
  } }
}

export function escaparate() {   // vitrina de pastelería: 12 x 8, vidrio al frente (+z), pasteles de Navidad sin velas
  const root = new T.Group(), mad = M('#6a3a22', { tex: 'wood', rug: 0.6 })
  caja(root, 12, 0.6, 3, mad, 0, 0, 0); caja(root, 12.4, 0.3, 3.4, M('#f2ede2'), 0, 3.2, 0); caja(root, 12, 0.2, 3, M('#f6eee4'), 0, 1.8, 0)
  for (const s of [-1, 1]) caja(root, 0.3, 6.5, 3.2, mad, s * 6.1, 0, 0)
  const vid = new T.Mesh(new T.PlaneGeometry(11.8, 5.6), M('#cfe6ff', { vidrio: 0.15, rug: 0.05 })); vid.position.set(0, 3.4, 1.55); root.add(vid)
  const r = azar(4)
  for (const [y, n] of [[0.6, 4], [2.0, 4]]) for (let i = 0; i < n; i++) {
    const p = new T.Group(), m = new T.MeshStandardMaterial({ map: texMerm(30 + i + y * 10), roughness: 0.55 }); p.position.set(-4.3 + i * 2.9, y, 0); root.add(p)
    piso(p, 0.85, 0.6, 0, m); add(p, new T.ConeGeometry(0.3, 0.7, 12), M('#2f8a4a'), 0, 0.95, 0); add(p, new T.SphereGeometry(0.1, 8, 6), M('#d8242c'), 0.3 * (r() - 0.5), 0.8, 0.25)
  }
  const cv = lienzo(1024, 160); cv.g.fillStyle = '#7a1f24'; cv.g.fillRect(0, 0, 1024, 160); cv.g.font = '700 110px Georgia, serif'; cv.g.textAlign = 'center'; cv.g.textBaseline = 'middle'; cv.g.fillStyle = '#f6e0b0'; cv.g.fillText('PASTELERÍA', 512, 84)
  const le = new T.Mesh(new T.PlaneGeometry(12, 1.9), new T.MeshStandardMaterial({ map: cv.t, roughness: 0.6 })); le.position.set(0, 7.4, 1.4); root.add(le)
  return { root }
}

export function pastelero() {
  const root = new T.Group(), cuerpo = new T.Group(); root.add(cuerpo); root.userData.suelto = true
  const blanco = M('#f2efe8', { tex: 'fabric', liso: 1, rug: 0.95, lado: 1 }), masa = M(MASA, { rug: 0.6 }), cromo = M('#c8ccd4', { metal: 0.85, rug: 0.25 }), negro = M('#1a1418', { rug: 0.4 })
  { // filipina larga de chef, con pliegues
    const pts = [[3.4, 0.5], [3.1, 2.5], [2.7, 5.5], [2.3, 8.5], [2.15, 11], [2.45, 12.6], [2.25, 13.8], [1.3, 14.7], [0.5, 15]].map((p) => new T.Vector2(...p)), g = new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40), 96), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = cl(1 - y / 12), f = 1 + b * 0.08 * Math.sin(a * 11 + Math.sin(a * 3)); p.setXYZ(i, x * f, y - (y < 1.6 ? Math.abs(Math.sin(a * 17)) * 0.5 - 0.4 : 0), z * f * 0.78); uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 5) }
    g.computeVertexNormals(); add(cuerpo, g, blanco)
  }
  for (const s of [-1, 1]) { add(cuerpo, new T.SphereGeometry(1.35, 24, 18), blanco, s * 2.1, 13.1, 0).scale.set(1, 0.95, 0.95); add(cuerpo, new T.BoxGeometry(1.1, 0.5, 2.2), negro, s * 1.2, 0.26, 2.0) }
  add(cuerpo, new T.SphereGeometry(2.1, 28, 20), blanco, 0, 13.3, -0.9).scale.set(1.15, 0.85, 0.8)
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(cuerpo, new T.SphereGeometry(0.2, 12, 10), negro, s * 0.7, 12.6 - i * 1.15, 1.62 + i * 0.1)   // botones dobles
  { // delantal manchado de mermelada
    const L = lienzo(512, 1024); betun(L.g, 512, 1024, 2); chorros(L.g, 512, 0, 10, 260, 9); const r = azar(8)
    for (let i = 0; i < 14; i++) { L.g.fillStyle = `rgba(150,10,24,${0.5 + r() * 0.4})`; L.g.beginPath(); L.g.arc(r() * 512, 300 + r() * 700, 10 + r() * 34, 0, 7); L.g.fill() }
    const g = new T.CylinderGeometry(2.75, 3.25, 8.5, 32, 6, true, -0.95, 1.9), d = add(cuerpo, g, new T.MeshStandardMaterial({ map: L.t, roughness: 0.8, side: T.DoubleSide }), 0, 5.4, 0.25); d.scale.z = 0.86
    const bol = add(cuerpo, new T.BoxGeometry(1.8, 1.2, 0.2), M('#f4efe6', { rug: 0.9 }), 0.6, 4.2, 2.95); bol.rotation.x = -0.1
    add(cuerpo, new T.CylinderGeometry(0.07, 0.07, 2.4, 8), cromo, 0.3, 5.0, 3.0).rotation.z = 0.2; add(cuerpo, new T.SphereGeometry(0.3, 12, 10), cromo, 0.55, 6.1, 3.05).scale.set(1, 1.4, 0.5)   // cuchara de madera... de metal
  }
  // cuello de betún con anillos rosas
  const cuello = new T.Mesh(new T.BufferGeometry(), M('#f6eee6', { rug: 0.55 })); cuello.castShadow = cuello.receiveShadow = true; cuello.frustumCulled = false; root.add(cuello)
  const N = 22, aros = new T.InstancedMesh(new T.TorusGeometry(1, 0.22, 10, 22), M(ROSA, { rug: 0.5 }), N); aros.castShadow = true; aros.frustumCulled = false; root.add(aros)
  // cabeza = pastel
  const cab = new T.Group(), lado = new T.MeshStandardMaterial({ map: texMerm(13), roughness: 0.55 }); root.add(cab)
  piso(cab, 3.05, 3.4, -1.9, lado); piso(cab, 2.2, 1.4, 1.5, lado)
  const CF = lienzo(1024, 512), face = new T.Mesh(new T.CylinderGeometry(3.09, 3.09, 3.2, 64, 1, true, -1.2, 2.4), new T.MeshStandardMaterial({ map: CF.t, roughness: 0.5, emissiveMap: CF.t, emissive: '#ffffff', emissiveIntensity: 0.14 })); face.position.y = -0.2; cab.add(face)
  const corona = Array.from({ length: 12 }, (_, i) => { const v = vela(COLV[i % COLV.length], 1.1), a = -1.25 + i * (2.5 / 11); v.position.set(Math.sin(a) * 1.85, 2.9, Math.cos(a) * 1.85); cab.add(v); return v })
  const luzC = new T.PointLight('#ffb050', 0, 16, 1.5); luzC.position.set(0, 4.6, 1.6); cab.add(luzC)
  const gorro = new T.Group(); gorro.position.set(0.3, 2.85, -0.7); gorro.rotation.set(-0.18, 0, -0.22); cab.add(gorro)
  add(gorro, new T.CylinderGeometry(1.15, 1.05, 4.6, 32), M('#ffffff', { tex: 'fabric', liso: 1, rug: 1 }), 0, 2.3, 0)
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(gorro, new T.SphereGeometry(0.85, 18, 14), M('#ffffff', { tex: 'fabric', liso: 1, rug: 1 }), Math.cos(a) * 0.75, 5.0, Math.sin(a) * 0.75) }
  add(gorro, new T.SphereGeometry(1.0, 18, 14), M('#ffffff', { tex: 'fabric', liso: 1, rug: 1 }), 0, 5.4, 0)
  // brazos larguísimos; dedos de duya de metal
  const seg = (m, r1, r2) => { const o = add(root, new T.CylinderGeometry(r2, r1, 1, 16), m); o.geometry.translate(0, 0.5, 0); return o }
  const brazos = [-1, 1].map((s) => {
    const mano = new T.Group(); root.add(mano); add(mano, new T.SphereGeometry(0.5, 18, 14), masa).scale.set(1, 0.55, 1.2)
    const dedos = [-0.36, -0.12, 0.12, 0.36].map((x, i) => {
      const d = new T.Group(), d2 = new T.Group(); d.position.set(x, 0, 0.4); d.rotation.y = x * 0.5; mano.add(d); add(d, new T.CylinderGeometry(0.1, 0.13, 1.1, 10), masa, 0, 0, 0.5).rotation.x = Math.PI / 2
      d2.position.z = 1.05; d.add(d2); add(d2, new T.ConeGeometry(0.12, 1.1, 8), cromo, 0, 0, 0.5).rotation.x = Math.PI / 2; add(d2, new T.SphereGeometry(0.12, 10, 8), masa); return { d, d2, i }
    })
    return { s, sup: seg(blanco, 0.75, 0.55), inf: seg(blanco, 0.62, 0.42), mun: seg(masa, 0.28, 0.24), codo: add(root, new T.SphereGeometry(0.62, 16, 12), blanco), mano, dedos }
  })
  const manga = new T.Group(); brazos[1].mano.add(manga); manga.position.set(0, 0.6, 0.8)
  { const o = add(manga, new T.ConeGeometry(0.75, 2.6, 20), M('#e8e2f2', { rug: 0.35 }), 0, 0, 0); o.rotation.x = Math.PI / 2; add(manga, new T.ConeGeometry(0.2, 0.5, 8), cromo, 0, 0, 1.5).rotation.x = Math.PI / 2; add(manga, new T.SphereGeometry(0.22, 10, 8), M(MERM), 0, 0, 1.85) }
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), tiende = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(Y, d.normalize()) }
  let clave = ''
  return { root, cab, pon({ pos = [0, 0, 0], giro = 0, cabeza = null, mira = null, boca = 0, sopla = 0, manoI = null, manoD = null, velas = 6, t = 0, inclina = 0, ladeo = 0, paso = null, manga: conManga = false, brillo = 1 }) {
    root.visible = true; root.position.set(...pos); root.rotation.y = giro * Math.PI / 180; const res = Math.sin(t * 1.1) * 0.12
    cuerpo.rotation.set(inclina * Math.PI / 180, 0, paso == null ? 0 : Math.sin(paso) * 0.045); cuerpo.position.y = paso == null ? 0 : Math.abs(Math.cos(paso)) * 0.25; root.updateMatrixWorld(true)
    const base = cuerpo.localToWorld(new T.Vector3(0, 14.3 + res * 0.5, 0.2)), H = cabeza ? V(cabeza) : root.localToWorld(new T.Vector3(0, 21, 3.5)); H.y += res; H.x += Math.sin(t * 0.7) * 0.06
    const esc = root.scale.x; cab.position.copy(root.worldToLocal(H.clone()))
    const Q = V(mira ?? [H.x, H.y - 1, H.z + 10]), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(Q, H, Y)).multiply(new T.Quaternion().setFromAxisAngle(Z, ladeo * Math.PI / 180))
    cab.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw))
    const atras = Z.clone().negate().applyQuaternion(qw), abajo = Y.clone().negate().applyQuaternion(qw), fin = H.clone().addScaledVector(atras, 0.6 * esc).addScaledVector(abajo, 1.6 * esc), alto = Math.max(2.5, (base.y - H.y) * 0.45 + 3) * esc
    const c1 = base.clone().add(new T.Vector3(0, alto, 0)).add(new T.Vector3(0, 0, 0.6).applyQuaternion(root.quaternion)), c2 = fin.clone().addScaledVector(atras, 2.6 * esc).add(new T.Vector3(0, (H.y < base.y ? 3.2 : 0.2) * esc, 0))
    const cur = new T.CubicBezierCurve3(...[base, c1, c2, fin].map((q) => root.worldToLocal(q.clone()))); cuello.geometry.dispose(); cuello.geometry = new T.TubeGeometry(cur, 48, 0.55, 14)
    const o = new T.Object3D()
    for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; o.position.copy(cur.getPointAt(k)); o.quaternion.setFromUnitVectors(Z, cur.getTangentAt(k)); o.scale.setScalar(0.6 - 0.08 * k); o.updateMatrix(); aros.setMatrixAt(i, o.matrix) }
    aros.instanceMatrix.needsUpdate = true
    for (const b of brazos) {
      const h = root.worldToLocal(cuerpo.localToWorld(new T.Vector3(b.s * 2.5, 13.1, 0.1))), obj = b.s < 0 ? manoI : manoD, m = obj ? root.worldToLocal(V(obj)) : new T.Vector3(b.s * 3.1, 2.2 + res, 1.4 + (paso == null ? 0 : Math.sin(paso) * b.s * 1.2)), d = m.clone().sub(h), l = Math.min(d.length(), 15)
      if (d.length() > l) m.copy(h).addScaledVector(d.clone().normalize(), l)
      const codo = h.clone().add(m).multiplyScalar(0.5).add(new T.Vector3(b.s * 0.75, 0.1, -0.65).normalize().multiplyScalar(Math.sqrt(Math.max(0, 58 - l * l / 4))))
      const mu = codo.clone().lerp(m, 0.78); tiende(b.sup, h, codo); b.codo.position.copy(codo); tiende(b.inf, codo, mu); tiende(b.mun, mu, m); b.mano.position.copy(m); b.mano.quaternion.setFromUnitVectors(Z, m.clone().sub(codo).normalize())
      for (const f of b.dedos) { f.d.rotation.x = 0.1 + Math.sin(t * 0.9 + f.i) * 0.08; f.d2.rotation.x = 0.3 + Math.sin(t * 1.3 + f.i) * 0.1 }
    }
    manga.visible = conManga
    let on = 0; corona.forEach((v, i) => { const k = cl(velas - i) * (1 - sopla); v.prende(k * brillo, t, i); if (k > 0.02) on++ }); luzC.intensity = on * 4 * brillo
    const k2 = [Math.round(boca * 20), Math.round(sopla * 10)].join(); if (k2 !== clave) { clave = k2; cara(CF.g, 1024, 512, Math.round(boca * 20) / 20, Math.round(sopla * 10) / 10); CF.t.needsUpdate = true }
  } }
}
