// stick3DD (Capítulo 9): cama con alguien dormido (recostado en la almohada, arropado, con "Z" que suben).
// Uso: "has": [{ "thing": "sleeper bed", "at": [x, y], "facing": "camera", "skin": "#f2c29b", "hair": "#3a2417", "hat": "chef", "color": "#e8483f" }]
// Para varias camas en el mismo lugar: "sleeper bed", "sleeper bed b", "c", "d".
const FACE = (T, skin) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')
  x.lineWidth = 13; x.lineCap = 'round'; x.strokeStyle = '#101014'
  for (const cx of [84, 172]) { x.beginPath(); x.arc(cx, 102, 24, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke() }
  x.beginPath(); x.arc(128, 150, 34, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke()
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t
}
export default {
  kind: 'thing',
  build({ T, size = 1, skin = '#f2c29b', hair = '#3a2417', hat = null, color = '#e8483f' }) {
    const root = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, ...o })
    const box = (w, h, d, c, x, y, z, rx = 0, p = root) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = m.receiveShadow = true; p.add(m); return m }
    box(3.9, 0.6, 6.2, '#8a5a34', 0, 0.75, 0); box(3.9, 3.4, 0.4, '#8a5a34', 0, 1.7, -3.1); box(3.9, 1.5, 0.4, '#8a5a34', 0, 0.9, 3.1)
    box(3.6, 0.7, 5.9, '#fbfbf5', 0, 1.3, 0)
    box(3.0, 1.7, 0.7, '#ffffff', 0, 2.5, -2.45, -0.3)                       // almohada
    const cob = box(3.75, 0.9, 4.2, color, 0, 1.75, 0.9); box(3.78, 0.16, 0.7, '#ffffff', 0, 2.2, -0.95)   // cobija y doblez
    const body = box(2.1, 1.3, 1.5, color, 0, 2.1, -0.9, -0.45)
    const head = new T.Group(); head.position.set(0, 3.15, -1.65); head.rotation.x = -0.12; root.add(head)
    const h = new T.Mesh(new T.CylinderGeometry(0.66, 0.66, 1.25, 28), M(skin, { roughness: 0.6 })); h.castShadow = true; head.add(h)
    const f = new T.Mesh(new T.CylinderGeometry(0.672, 0.672, 1.25, 28, 1, true, -0.95, 1.9), new T.MeshStandardMaterial({ map: FACE(T, skin), transparent: true, roughness: 0.7 })); head.add(f)
    if (hat === 'chef') { const a = new T.Mesh(new T.CylinderGeometry(0.7, 0.66, 0.5, 20), M('#ffffff')); a.position.y = 0.8; head.add(a); const b = new T.Mesh(new T.SphereGeometry(0.86, 18, 12), M('#ffffff')); b.scale.y = 0.6; b.position.y = 1.2; head.add(b) }
    else if (hair) { const a = new T.Mesh(new T.CylinderGeometry(0.72, 0.74, 0.42, 20), M(hair)); a.position.y = 0.56; head.add(a); const b = new T.Mesh(new T.BoxGeometry(1.35, 0.9, 0.4), M(hair)); b.position.set(0, 0.15, -0.5); head.add(b) }
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.font = 'bold 110px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#101014'; x.strokeText('Z', 64, 68); x.fillStyle = '#ffffff'; x.fillText('Z', 64, 68)
    const zt = new T.CanvasTexture(cv); zt.colorSpace = T.SRGBColorSpace
    const zs = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); root.add(s); return s })
    root.userData.sl = { zs, cob, body }; root.scale.setScalar(size)
    return root
  },
  update(root, { t = 0 }) {
    const { zs, body } = root.userData.sl
    body.scale.y = 1 + 0.06 * Math.sin(t * Math.PI * 0.8)
    zs.forEach((s, i) => { const u = (t * 0.4 + i / 3) % 1; s.position.set(0.9 + u * 0.9, 3.9 + u * 2.2, -1.4); const k = 0.35 + u * 0.6; s.scale.set(k, k, 1); s.material.opacity = Math.sin(u * Math.PI) })
  },
}
