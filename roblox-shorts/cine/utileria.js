// stick3DD: utilería de cine: muneca() = la muñeca de Sticky con reloj digital (primer plano), nieve() = nieve que cae.
import { T } from '../lib/blocky/index.js'
import { M, caja, azar } from './nucleo.js'

/** pon({ pos, texto: '08:15', tapa: 0..1 (la manga cubre el reloj), color }). El reloj mira a +z y mide unos 1.9 de ancho. */
export function muneca() {
  const root = new T.Group(), piel = M('#f4f4f4', { rug: 0.7 }), neg = M('#1c1c26', { tex: 'fabric', liso: 1, rug: 0.95 }), cor = M('#26262c', { rug: 0.6 })
  const red = (w, h, d, m, x, y, z, r = 0.22) => { const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4 }), m); o.position.set(x, y, z - d / 2); o.castShadow = o.receiveShadow = true; root.add(o); return o }
  red(4.6, 1.5, 1.3, piel, -0.9, 0, 0, 0.4)                                     // mano y antebrazo
  red(0.95, 1.66, 1.46, cor, 0, 0, 0, 0.3); red(2.0, 1.36, 0.34, M('#101014', { rug: 0.3 }), 0, 0, 0.92, 0.28)
  const man = new T.Group(); root.add(man); caja(man, 6, 2.1, 2.3, neg, 3, -1.05, 0.3); caja(man, 0.35, 1.95, 2.15, M('#ffffff', { rug: 0.9 }), -0.1, -0.975, 0.28); for (let i = 0; i < 3; i++) caja(man, 0.14, 0.14, 0.1, M('#d8b04a', { metal: 0.6, rug: 0.3 }), 0.5 + i * 0.4, -0.75, 1.47)
  const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const pa = new T.Mesh(new T.PlaneGeometry(1.66, 1.0), new T.MeshBasicMaterial({ map: tx, fog: false })); pa.position.set(0, 0, 1.17); root.add(pa); let k = ''
  return { root, pon({ pos = [0, 0, 0], texto = '08:15', tapa = 0, color = '#39ff6a', gira = 0 }) {
    root.visible = true; root.position.set(...pos); root.rotation.set(0, 0, gira * Math.PI / 180); man.position.x = 1.35 - 2.6 * tapa
    if (k !== texto + color) { k = texto + color; g.shadowBlur = 0; g.fillStyle = '#06170b'; g.fillRect(0, 0, 512, 300); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 26; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '190px "Lilita One"'; g.fillText(texto, 256, 160, 470); tx.needsUpdate = true }
  } }
}

/** Nieve: cae con cae(t) alrededor de [x, y, z]. */
export function nieve(n = 900, [x, y, z] = [0, 0, 0], R = 34) {
  const r = azar(3), b = Array.from({ length: n }, () => [(r() - 0.5) * 2 * R, r() * 30, (r() - 0.5) * 2 * R, 2 + r() * 2, r() * 7]), g = new T.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3))
  const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), d = q.createRadialGradient(16, 16, 2, 16, 16, 15); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = d; q.fillRect(0, 0, 32, 32)
  const root = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: 0.4, transparent: true, depthWrite: false, opacity: 0.9 })); root.frustumCulled = false
  return { root, cae(t) { root.visible = true; b.forEach((e, i) => { p[i * 3] = x + e[0] + Math.sin(t + e[4]) * 0.6; p[i * 3 + 1] = y + ((e[1] - t * e[3]) % 30 + 30) % 30; p[i * 3 + 2] = z + e[2] }); g.attributes.position.needsUpdate = true } }
}
