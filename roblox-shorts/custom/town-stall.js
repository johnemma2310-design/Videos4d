// stick3DD (Capítulo 9): puesto de calle con toldo y letrero. Variantes (cada una es su propia pieza):
//   "coffee stall" (vasos de café y monedas) | "pillow stall" (almohadas) | "bakery stall" (cerrado: persiana y gorro en el suelo)
// Uso: "has": [{ "thing": "coffee stall", "at": [x, y], "facing": "camera" }]
export default {
  kind: 'thing',
  build({ T, size = 1, what = 'coffee' }) {
    const C = { coffee: ['CAFÉ', '#7a4a24', '#f3e2c4'], pillow: ['ALMOHADAS', '#2a7af2', '#ffffff'], bakery: ['PANADERÍA', '#e07a1f', '#fff3d6'] }[what]
    const root = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o })
    const add = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; root.add(o); return o }
    const box = (w, h, d, c, x, y, z) => add(new T.BoxGeometry(w, h, d), M(c), x, y, z)
    box(8, 2.6, 1.6, C[1], 0, 1.3, 0); box(8.4, 0.25, 2.0, '#e9d2ab', 0, 2.72, 0)
    for (const s of [-1, 1]) box(0.3, 8, 0.3, '#5b3a20', s * 4, 4, -0.6)
    for (let i = 0; i < 8; i++) { const a = box(1.08, 0.2, 3.4, i % 2 ? C[1] : C[2], -3.78 + i * 1.08, 7.6, 0.4); a.rotation.x = 0.28 }
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 220; const x = cv.getContext('2d')
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 1024, 220); x.strokeStyle = C[1]; x.lineWidth = 18; x.strokeRect(9, 9, 1006, 202); x.fillStyle = C[1]; x.font = 'bold 140px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(C[0], 512, 118)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    add(new T.BoxGeometry(6.6, 1.45, 0.2), [0, 0, 0, 0, 1, 0].map((f) => f ? new T.MeshStandardMaterial({ map: tx, roughness: 0.7 }) : M('#fffaf0')), 0, 8.9, 0.3)
    if (what === 'coffee') {
      for (let i = 0; i < 9; i++) { const px = -3.4 + i * 0.85; add(new T.CylinderGeometry(0.3, 0.22, 0.8, 14), M('#ffffff'), px, 3.25, 0.35); add(new T.CylinderGeometry(0.32, 0.32, 0.12, 14), M('#5b3a20'), px, 3.68, 0.35); add(new T.CylinderGeometry(0.305, 0.26, 0.3, 14), M('#7a4a24'), px, 3.25, 0.36) }
    } else if (what === 'pillow') {
      const g = new T.SphereGeometry(1, 20, 14); g.scale(1.05, 0.42, 0.7)
      for (const s of [-1, 1]) for (let r = 0; r < 3; r++) add(g, M(['#ffffff', '#9cc4ff', '#ffc4dd', '#fff0a8'][(r + (s > 0 ? 2 : 0)) % 4]), s * 2.85, 3.25 + r * 0.72, 0.1) // el centro queda libre: ahí se ve al vendedor
    } else {
      for (let i = 0; i < 9; i++) box(7.6, 0.46, 0.2, i % 2 ? '#9aa1ad' : '#b4bac4', 0, 3.1 + i * 0.5, -0.3)
      const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 160; const y = c2.getContext('2d'); y.fillStyle = '#d42a2a'; y.fillRect(0, 0, 512, 160); y.fillStyle = '#fff'; y.font = 'bold 96px Arial'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('CERRADO', 256, 84)
      const t2 = new T.CanvasTexture(c2); t2.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(3.8, 1.2), new T.MeshStandardMaterial({ map: t2 }), 0, 5, -0.12)
      const hat = new T.Group(); const a = new T.Mesh(new T.CylinderGeometry(0.6, 0.56, 0.6, 20), M('#fff')); a.position.y = 0.3; const b = new T.Mesh(new T.SphereGeometry(0.8, 18, 12), M('#fff')); b.scale.y = 0.6; b.position.y = 0.85; hat.add(a, b); hat.position.set(1.6, 0, 2.2); hat.rotation.z = -0.5; root.add(hat)
    }
    root.scale.setScalar(size)
    return root
  },
}
