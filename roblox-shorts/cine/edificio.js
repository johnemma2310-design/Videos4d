// stick3DD (Capítulo 18): el edificio de 13 pisos de la plaza, para el motor de cine. Reutilizable.
// vestibulo(): 36 x 26, techo a 20, frente abierto (+z). Elevador grande al fondo (hueco x -5..5, y 0..14, z -13) con cabina
//   detrás (hasta z -21), puertas doradas que se abren (abre(0..1)), indicador de aguja arriba (dial, en y 16.6) y placa "13 PISOS".
//   Ventanales a la izquierda (x -18), columnas, buzones sin números a la derecha, corona(true) navideña, cabina(luz 0..1, color).
// pasillo(): pasillo de un piso a lo largo de z (x -6..6, de z 6 a -34, techo a 13). Puertas con número en las dos paredes,
//   elevador al fondo (z -34) con pantalla roja de pisos (pantalla(n, rojo)), escalera de emergencia a la derecha (z -26) con reja
//   de acordeón (reja(true)). piso(n) cambia los números de las puertas; apliques(k) prende las lámparas; abre(k) el elevador.
// torre(): fachada de 13 pisos (24 de ancho, 56 de alto) con el elevador de vidrio al centro; cabina(piso, luz) y ventanas(fn).
// botonera(): placa de botones 1–13 del elevador; sin7(true) quita el 7. carta(texto): sobre escrito a mano.
import { T } from '../lib/blocky/index.js'
import { M, caja, fundir, azar } from './nucleo.js'
import { dial, texReja } from './ascensorista.js'
const ORO = '#d6a93a', CREMA = '#efe4cc'
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t } }
const plano = (p, w, h, m, x, y, z, ry = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o }
function rotulo(texto, { w = 512, h = 256, fondo = '#2a1a0a', color = '#f6d886', fuente = '700 150px Georgia, serif' } = {}) {
  const L = lienzo(w, h); const pinta = (s) => { L.g.fillStyle = fondo; L.g.fillRect(0, 0, w, h); L.g.font = fuente; L.g.textAlign = 'center'; L.g.textBaseline = 'middle'; L.g.fillStyle = color; L.g.fillText(s, w / 2, h / 2 + 8); L.t.needsUpdate = true }
  pinta(texto); return { t: L.t, pinta }
}
function marmol(seed = 3) {   // piso de ajedrez de mármol
  const L = lienzo(512, 512), r = azar(seed)
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { L.g.fillStyle = (i + j) % 2 ? '#1c1a1e' : '#efe8dc'; L.g.fillRect(i * 256, j * 256, 256, 256) }
  L.g.strokeStyle = 'rgba(140,130,120,0.35)'; L.g.lineWidth = 2; for (let k = 0; k < 14; k++) { L.g.beginPath(); let x = r() * 512, y = r() * 512; L.g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 120; y += (r() - 0.3) * 90; L.g.lineTo(x, y) } L.g.stroke() }
  L.t.wrapS = L.t.wrapT = T.RepeatWrapping; L.t.repeat.set(6, 5); return new T.MeshStandardMaterial({ map: L.t, roughness: 0.25, metalness: 0.05 })
}
function puertasElev(p, ancho, alto, z, m) {   // dos hojas doradas que corren a los lados; abre(k)
  const hojas = [-1, 1].map((s) => { const g = new T.Group(); p.add(g); caja(g, ancho / 2, alto, 0.3, m, 0, 0, 0); for (let i = 0; i < 3; i++) caja(g, ancho / 2 - 0.8, 0.12, 0.34, M('#8a6418', { metal: 0.7, rug: 0.35 }), 0, alto * (0.25 + i * 0.25), 0); return { g, s } })
  return (k) => { for (const h of hojas) h.g.position.set(h.s * (ancho / 4 + k * ancho / 2), 0, z) }
}
function cabinaDe(p, ancho, alto, z0, fondo) {   // cabina de madera roja con lámpara
  const mad = M('#5a1a16', { tex: 'wood', rug: 0.5 }), luzM = new T.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffd08a', emissiveIntensity: 1 })
  caja(p, ancho, 0.3, fondo, M('#2a1a12', { tex: 'planks' }), 0, -0.3, z0 - fondo / 2); caja(p, ancho, 0.3, fondo, mad, 0, alto, z0 - fondo / 2)
  for (const s of [-1, 1]) caja(p, 0.3, alto, fondo, mad, s * ancho / 2, 0, z0 - fondo / 2); caja(p, ancho, alto, 0.3, mad, 0, 0, z0 - fondo)
  caja(p, ancho - 1, 0.2, 0.2, M(ORO, { metal: 0.8, rug: 0.3 }), 0, 3.6, z0 - fondo + 0.3)
  const lamp = caja(p, 3, 0.2, 2, luzM, 0, alto - 0.2, z0 - fondo / 2); lamp.castShadow = false
  const l = new T.PointLight('#ffd08a', 0, 20, 1.5); l.position.set(0, alto - 1.5, z0 - fondo / 2); p.add(l)
  return (k, color = '#ffd08a') => { l.intensity = 40 * k; l.color.set(color); luzM.emissiveIntensity = 1.6 * k; luzM.emissive.set(color) }
}

export function vestibulo() {
  const root = new T.Group(), q = new T.Group(); root.add(q)
  const pared = M(CREMA, { rug: 0.9 }), zoc = M('#4a2a18', { tex: 'wood', rug: 0.5 }), oro = M(ORO, { metal: 0.85, rug: 0.3 }), col = M('#f4efe6', { tex: 'stone', rug: 0.4 })
  caja(q, 36, 0.5, 26, marmol(), 0, -0.5, 0); caja(q, 36, 0.5, 26, M('#e8dcc4'), 0, 20, 0)
  caja(q, 13, 20, 0.5, pared, -11.5, 0, -13.2); caja(q, 13, 20, 0.5, pared, 11.5, 0, -13.2); caja(q, 10, 6, 0.5, pared, 0, 14, -13.2)   // fondo con el hueco del elevador
  caja(q, 0.5, 20, 26, pared, 18.2, 0, 0)
  for (const [z, d] of [[-13, 1.6], [-2.5, 1.6], [8, 1.6], [11, 4.2]]) { caja(q, 0.5, 20, d, pared, -18.2, 0, z) } caja(q, 0.5, 4, 26, pared, -18.2, 0, 0); caja(q, 0.5, 4.5, 26, pared, -18.2, 15.5, 0)   // ventanales
  for (const [w, d, x, z] of [[36, 0.3, 0, -12.9], [0.3, 26, 17.9, 0]]) caja(q, w, 4, d, zoc, x, 0, z)
  for (const x of [-11, 11]) for (const z of [-5, 6]) { const o = new T.Mesh(new T.CylinderGeometry(1.0, 1.15, 20, 24), col); o.position.set(x, 10, z); o.castShadow = o.receiveShadow = true; q.add(o); caja(q, 2.8, 0.8, 2.8, col, x, 0, z); caja(q, 2.8, 0.8, 2.8, col, x, 19.2, z) }
  caja(q, 7, 0.06, 24, M('#8a1a20', { tex: 'fabric', liso: 1, rug: 1 }), 0, 0, 0.5); caja(q, 6, 0.07, 23, M('#b8303a', { tex: 'fabric', liso: 1, rug: 1 }), 0, 0, 0.5)
  // marco dorado del elevador
  for (const s of [-1, 1]) caja(q, 0.8, 14.6, 0.8, oro, s * 5.4, 0, -12.8); caja(q, 11.6, 0.8, 0.8, oro, 0, 14.2, -12.8)
  // buzones sin número (pared derecha)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i * 4 + j > 12) continue; caja(q, 0.3, 1.4, 1.9, M('#8a6418', { metal: 0.6, rug: 0.35 }), 17.9, 4 + i * 1.6, -6 + j * 2.1); caja(q, 0.32, 0.3, 1.0, M('#e8d6a0', { metal: 0.3 }), 17.85, 4.9 + i * 1.6, -6 + j * 2.1) }
  fundir(q)
  for (const z of [-7.75, 2.75]) { const v = plano(root, 9, 11.5, new T.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#bfe0ff', emissiveIntensity: 0.6, roughness: 0.1 }), -18.3, 9.75, z, Math.PI / 2); for (let k = -1; k <= 1; k++) caja(root, 0.2, 11.5, 0.2, zoc, -18.2, 4, z + k * 3) }
  const ab = puertasElev(root, 10, 14, -12.75, M(ORO, { metal: 0.9, rug: 0.22 })), luzCab = cabinaDe(root, 10, 14, -13.4, 8)
  const D = dial(5); D.root.position.set(0, 16.9, -12.85); root.add(D.root)
  const pl = rotulo('13 PISOS', { w: 512, h: 160, fuente: '700 110px Georgia, serif' }); plano(root, 3, 0.95, new T.MeshStandardMaterial({ map: pl.t, roughness: 0.4, metalness: 0.3 }), 8, 8, -12.9)
  const bot = new T.Group(); root.add(bot); caja(bot, 0.9, 1.8, 0.2, M(ORO, { metal: 0.8, rug: 0.3 }), 6.6, 5, -12.9); for (const y of [5.5, 6.2]) { const o = new T.Mesh(new T.SphereGeometry(0.17, 12, 8), new T.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ff9a30', emissiveIntensity: 0.6 })); o.position.set(6.6, y, -12.75); bot.add(o) }
  // corona navideña sobre el marco
  const cor = new T.Group(); cor.position.set(0, 14.6, -12.2); root.add(cor); { const o = new T.Mesh(new T.TorusGeometry(1.3, 0.42, 12, 32), M('#1f6a34', { rug: 0.8 })); cor.add(o); const r = azar(3); for (let i = 0; i < 10; i++) { const a = i / 10 * 7, b = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), M(i % 2 ? '#d8242c' : '#f2c230', { rug: 0.3 })); b.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0.35 + r() * 0.1); cor.add(b) } const lz = new T.Mesh(new T.BoxGeometry(0.9, 0.6, 0.2), M('#c41a22')); lz.position.set(0, -1.3, 0.4); cor.add(lz) }
  // lámpara de globo
  const glo = new T.Mesh(new T.SphereGeometry(1.4, 24, 18), new T.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe2a8', emissiveIntensity: 1.2 })); glo.position.set(0, 16, 2); root.add(glo); caja(root, 0.08, 3, 0.08, M('#3a2a18'), 0, 17, 2)
  const lg = new T.PointLight('#ffe2b0', 40, 40, 1.3); lg.position.set(0, 14.5, 2); root.add(lg)
  return { root, dial: D, abre: ab, cabina: luzCab, corona(v) { cor.visible = v }, globo(k) { lg.intensity = 40 * k; glo.material.emissiveIntensity = 1.2 * k } }
}

export function pasillo() {
  const root = new T.Group(), q = new T.Group(); root.add(q)
  const L = lienzo(256, 256); L.g.fillStyle = '#6a2a34'; L.g.fillRect(0, 0, 256, 256); L.g.fillStyle = '#7a3640'; for (let x = 0; x < 256; x += 64) L.g.fillRect(x, 0, 28, 256); L.g.fillStyle = 'rgba(230,190,120,0.35)'; for (let y = 16; y < 256; y += 64) for (let x = 46; x < 256; x += 64) { L.g.beginPath(); L.g.arc(x, y, 6, 0, 7); L.g.fill() }
  L.t.wrapS = L.t.wrapT = T.RepeatWrapping; L.t.repeat.set(10, 3); const tapiz = new T.MeshStandardMaterial({ map: L.t, roughness: 0.9 }), zoc = M('#3a2416', { tex: 'wood', rug: 0.5 }), oro = M(ORO, { metal: 0.85, rug: 0.3 })
  caja(q, 12, 0.5, 40, M('#4a3a2c', { tex: 'planks', rug: 0.6 }), 0, -0.5, -14); caja(q, 12, 0.5, 40, M('#d8ccb4'), 0, 13, -14); caja(q, 5, 0.06, 40, M('#8a1a20', { tex: 'fabric', liso: 1, rug: 1 }), 0, 0, -14)
  for (const s of [-1, 1]) { caja(q, 0.5, 13, 40, tapiz, s * 6.2, 0, -14); caja(q, 0.3, 3.4, 40, zoc, s * 5.9, 0, -14) }
  caja(q, 12, 13, 0.5, tapiz, 0, 0, -34.3)
  fundir(q)
  const puertas = [], hojaM = M('#4a2618', { tex: 'planks', rel: 0.5, rug: 0.5 })
  for (const [s, z, letra] of [[-1, -2, 'A'], [1, -2, 'D'], [-1, -10, 'B'], [1, -10, 'E'], [-1, -18, 'C'], [1, -18, 'F']]) {
    const g = new T.Group(); g.position.set(s * 5.95, 0, z); root.add(g); caja(g, 0.3, 8.6, 4.6, zoc, 0, 0, 0); const hoja = new T.Group(); hoja.position.set(0, 0, -s * 2); g.add(hoja); caja(hoja, 0.25, 8, 4, hojaM, -s * 0.1, 0, s * 2)
    caja(hoja, 0.3, 0.3, 0.3, oro, -s * 0.3, 4, s * 3.5); const r = rotulo('7' + letra, { w: 256, h: 160, fuente: '700 110px Georgia, serif' }); plano(hoja, 1.4, 0.88, new T.MeshStandardMaterial({ map: r.t, roughness: 0.4, metalness: 0.3 }), -s * 0.26, 6.4, s * 2, -s * Math.PI / 2)
    puertas.push({ hoja, r, letra, s, z })
  }
  // elevador al fondo
  for (const s of [-1, 1]) caja(root, 0.7, 12.6, 0.7, oro, s * 4.4, 0, -33.8); caja(root, 9.5, 0.7, 0.7, oro, 0, 12.3, -33.8)
  const ab = puertasElev(root, 8, 12.2, -33.9, M(ORO, { metal: 0.9, rug: 0.22 })), luzCab = cabinaDe(root, 8, 12.2, -34.3, 7)
  caja(root, 0.6, 13, 8, tapiz, -4.3, 0, -38.3); caja(root, 0.6, 13, 8, tapiz, 4.3, 0, -38.3)
  const P = lienzo(512, 256), pm = new T.MeshStandardMaterial({ map: P.t, emissiveMap: P.t, emissive: '#ffffff', emissiveIntensity: 0.9 }); plano(root, 2.6, 1.3, pm, 0, 11.4, -33.4); caja(root, 2.9, 1.6, 0.2, M('#111'), 0, 10.6, -33.6)
  const luzP = new T.PointLight('#ff2a1a', 0, 34, 1.4); luzP.position.set(0, 9, -28); root.add(luzP)
  const pinta = (n, rojo) => { const g = P.g; g.fillStyle = '#080202'; g.fillRect(0, 0, 512, 256); g.font = '700 190px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = rojo ? '#ff2a1a' : '#ffb030'; g.shadowBlur = 30; g.fillStyle = rojo ? '#ff3a2a' : '#ffb030'; g.fillText(String(n).padStart(2, ' '), 300, 136); g.font = '700 120px sans-serif'; g.fillText('▼', 90, 136); g.shadowBlur = 0; P.t.needsUpdate = true }
  // escalera de emergencia (pared derecha, z -26) con reja de acordeón
  const esc = new T.Group(); esc.position.set(5.95, 0, -26); root.add(esc); caja(esc, 0.3, 8.6, 4.6, M('#5a6a5a', { metal: 0.4 }), 0, 0, 0); caja(esc, 0.3, 8, 4, M('#7a8a7a', { metal: 0.5, rug: 0.4 }), -0.15, 0, 0)
  const se = rotulo('ESCALERA', { w: 512, h: 128, fondo: '#0e6a2e', color: '#ffffff', fuente: '700 80px sans-serif' }); plano(esc, 3, 0.75, new T.MeshStandardMaterial({ map: se.t, emissiveMap: se.t, emissive: '#ffffff', emissiveIntensity: 0.8 }), -0.35, 9.3, 0, -Math.PI / 2)
  const rt = texReja('#1a1610'); rt.repeat.set(5, 6); const reja = plano(esc, 4.4, 8.2, new T.MeshStandardMaterial({ map: rt, roughness: 0.5, metalness: 0.5, alphaTest: 0.5, side: T.DoubleSide }), -0.5, 4.1, 0, -Math.PI / 2)
  { const C = lienzo(256, 256); C.g.drawImage(rt.image, 0, 0); const d = C.g.getImageData(0, 0, 256, 256); for (let i = 0; i < d.data.length; i += 4) if (d.data[i] < 60) d.data[i + 3] = 0; C.g.putImageData(d, 0, 0); C.t.wrapS = C.t.wrapT = T.RepeatWrapping; C.t.repeat.set(5, 6); reja.material.map = C.t; reja.material.transparent = true }
  const cad = new T.Mesh(new T.TorusGeometry(0.4, 0.1, 8, 16), M('#9aa0a8', { metal: 0.8 })); cad.position.set(-0.7, 4.2, 0); cad.rotation.y = Math.PI / 2; esc.add(cad)
  // apliques de pared
  const apl = [], aplM = new T.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffc070', emissiveIntensity: 1 })
  for (const s of [-1, 1]) for (const z of [-6, -14, -22, -30]) { const o = new T.Mesh(new T.SphereGeometry(0.45, 12, 10), aplM); o.position.set(s * 5.7, 8.5, z); root.add(o); const l = new T.PointLight('#ffc890', 0, 12, 1.6); l.position.set(s * 4.8, 8.5, z); root.add(l); apl.push(l) }
  let pisoAct = 7
  return { root, abre: ab, cabina: luzCab, pantalla(n, rojo = false, k = 1) { pinta(n, rojo); luzP.intensity = 9 * k; luzP.color.set(rojo ? '#ff2a1a' : '#ff9a30'); pm.emissiveIntensity = 0.9 * Math.max(0.2, k) },
    reja(v) { reja.visible = cad.visible = v }, apliques(k) { for (const l of apl) l.intensity = 14 * k; aplM.emissiveIntensity = 1.4 * k },
    piso(n) { if (n === pisoAct) return; pisoAct = n; for (const p of puertas) p.r.pinta(n + p.letra) }, puerta(letra, k) { const p = puertas.find((x) => x.letra === letra); p.hoja.rotation.y = p.s * k * 1.3 } }
}

export function torre() {
  const root = new T.Group(), q = new T.Group(), H = 4.2; root.add(q)
  const lad = M('#b86a4a', { tex: 'brick', rug: 0.85 }), pie = M('#d8ccb4', { tex: 'stone', rug: 0.7 })
  caja(q, 24, 13 * H + 1, 16, lad, 0, 0, 0); caja(q, 25.4, 1.2, 17.4, pie, 0, 13 * H + 1, 0); caja(q, 25, 5, 16.6, pie, 0, 0, 0)
  for (let i = 1; i < 13; i++) caja(q, 24.6, 0.35, 16.4, pie, 0, i * H + 0.6, 0)
  caja(q, 4, 13 * H - 4, 0.6, M('#2a2a32', { metal: 0.4 }), 0, 5, 8.1)   // hueco del elevador (fachada)
  caja(q, 6, 6, 4, M('#7a7068', { metal: 0.3 }), 6, 13 * H + 2.2, -3); for (const s of [-1, 1]) caja(q, 0.4, 3, 0.4, M('#5a5048'), 6 + s * 2, 13 * H + 2.2, -1)   // tinaco
  fundir(q)
  const vid = new T.Mesh(new T.PlaneGeometry(3.6, 13 * H - 4.4), new T.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.55 })); vid.position.set(0, 5.2 + (13 * H - 4.4) / 2, 8.5); root.add(vid)
  const cabM = new T.MeshStandardMaterial({ color: '#ffe6b0', emissive: '#ffb050', emissiveIntensity: 1 }), cab = new T.Mesh(new T.BoxGeometry(3.2, 3.4, 0.6), cabM); cab.position.z = 8.2; root.add(cab)
  const lc = new T.PointLight('#ffb050', 0, 16, 1.6); root.add(lc)
  const ven = []
  for (let f = 1; f < 13; f++) for (const x of [-9.5, -5, 5, 9.5]) { const m = new T.MeshStandardMaterial({ color: '#33506c', roughness: 0.2, emissive: '#ffbe62', emissiveIntensity: 0 }), o = new T.Mesh(new T.BoxGeometry(2.6, 2.6, 0.3), m); o.position.set(x, f * H + 1.9, 8.05); root.add(o); caja(root, 3.0, 0.3, 0.5, M('#e8dcc4'), x, f * H + 0.4, 8.15); ven.push({ m, f, x }) }
  // números de piso junto al hueco
  for (let f = 1; f <= 13; f++) { const r = rotulo(String(f), { w: 128, h: 128, fondo: '#e8dcc4', color: '#2a1a0a', fuente: '700 90px Georgia, serif' }); plano(root, 1.2, 1.2, new T.MeshStandardMaterial({ map: r.t, roughness: 0.6 }), -2.9, (f - 1) * H + 3 + (f === 1 ? 2 : 0), 8.35) }
  const mq = rotulo('EDIFICIO LA PLAZA', { w: 1024, h: 160, fondo: '#5a1a1a', color: '#f6d886', fuente: '700 96px Georgia, serif' }); plano(root, 12, 1.9, new T.MeshStandardMaterial({ map: mq.t, roughness: 0.5, emissiveMap: mq.t, emissive: '#ffffff', emissiveIntensity: 0.3 }), -7, 3.2, 8.4)
  caja(root, 4, 4.5, 0.4, M('#3a2416', { tex: 'planks' }), -7, 0, 8.2)
  return { root, cabina(piso, k = 1, color = '#ffb050') { const y = piso > 13.5 ? 13 * H + 6.5 : (piso - 1) * H + 3.6 + (piso <= 1 ? 1.6 : 0); cab.position.set(0, y, 8.3); lc.position.set(0, y, 10); lc.intensity = 40 * k; lc.color.set(color); cabM.emissiveIntensity = 1.6 * k; cabM.emissive.set(color) },
    ventanas(fn) { for (const v of ven) { const k = fn(v.f, v.x); v.m.emissiveIntensity = k; v.m.color.set(k > 0.1 ? '#8a6a3a' : '#33506c') } } }
}

export function botonera() {   // placa del elevador con los botones 1–13; sin7(true) = el 7 ya no está
  const root = new T.Group(), L = lienzo(512, 1024)
  const pinta = (sin7) => { const g = L.g; const q = g.createLinearGradient(0, 0, 512, 1024); q.addColorStop(0, '#8a6418'); q.addColorStop(0.5, '#f0d080'); q.addColorStop(1, '#7a5612'); g.fillStyle = q; g.fillRect(0, 0, 512, 1024)
    g.textAlign = 'center'; g.textBaseline = 'middle'
    for (let n = 1; n <= 13; n++) { const i = 13 - n, x = n === 13 ? 256 : (n % 2 ? 160 : 352), y = n === 13 ? 110 : 230 + Math.floor((12 - n) / 2) * 130
      if (n === 7 && sin7) { g.fillStyle = 'rgba(40,24,4,0.5)'; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,16,2,0.6)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 30 + k * 18, y - 40); g.lineTo(x - 40 + k * 22, y + 40); g.stroke() } continue }
      g.fillStyle = '#2a1a06'; g.beginPath(); g.arc(x, y, 54, 0, 7); g.fill(); g.fillStyle = '#f6ecd0'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.fillStyle = '#1c1408'; g.font = '700 54px Georgia, serif'; g.fillText(String(n), x, y + 3); void i }
    L.t.needsUpdate = true }
  pinta(false); const o = new T.Mesh(new T.PlaneGeometry(1.4, 2.8), new T.MeshStandardMaterial({ map: L.t, roughness: 0.3, metalness: 0.4 })); root.add(o)
  let s7 = false; return { root, sin7(v) { if (v !== s7) { s7 = v; pinta(v) } } }
}

export function carta(lineas = ['Para: Lupe', 'el de la esquina']) {   // sobre escrito a mano, frente +z, 1.6 x 1
  const root = new T.Group(), L = lienzo(512, 320), g = L.g; g.fillStyle = '#f6eedc'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#c8b890'; g.lineWidth = 4; g.strokeRect(6, 6, 500, 308)
  g.fillStyle = '#d8242c'; g.fillRect(400, 24, 80, 96); g.fillStyle = '#1a2a6a'; g.font = 'italic 54px "Comic Sans MS", cursive'; g.textAlign = 'left'; lineas.forEach((s, i) => g.fillText(s, 50, 190 + i * 70))
  root.add(new T.Mesh(new T.PlaneGeometry(1.6, 1), new T.MeshStandardMaterial({ map: L.t, roughness: 0.8, side: T.DoubleSide }))); return { root }
}
