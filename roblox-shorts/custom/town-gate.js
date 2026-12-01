// stick3DD (Capítulo 4): la puerta de salida del pueblo: dos pilares de piedra, reja de hierro y letrero "SALIDA".
// Uso: "has": [{ "thing": "town gate", "at": [x, z], "facing": "camera", "open": false, "scenery": true }]
export default {
  kind: 'thing',
  build({ T, size = 1, label = 'SALIDA' }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o })
    for (const s of [-1, 1]) {
      const p = new T.Mesh(new T.BoxGeometry(2.2, 13, 2.2), M('#6f6a66')); p.position.set(s * 6.4, 6.5, 0); p.userData.tex = 'stone'; g.add(p)
      const cap = new T.Mesh(new T.BoxGeometry(2.8, 0.8, 2.8), M('#55504c')); cap.position.set(s * 6.4, 13.4, 0); g.add(cap)
      const lamp = new T.Mesh(new T.SphereGeometry(0.45, 12, 10), new T.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false })); lamp.position.set(s * 6.4, 14.3, 0); g.add(lamp)
    }
    const beam = new T.Mesh(new T.BoxGeometry(15, 1.6, 1.4), M('#3b2a1e')); beam.position.set(0, 12.2, 0); g.add(beam)
    const cv = document.createElement('canvas'); cv.width = 768; cv.height = 160; const x = cv.getContext('2d')
    x.fillStyle = '#1b120c'; x.fillRect(0, 0, 768, 160); x.fillStyle = '#ffd21f'; x.font = 'bold 120px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 384, 86)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const sign = new T.Mesh(new T.PlaneGeometry(7.6, 1.55), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); sign.position.set(0, 12.2, 0.72); g.add(sign)
    const bars = new T.Group(), iron = M('#1f2024', { metalness: 0.7, roughness: 0.4 })
    for (let i = -5; i <= 5; i++) { const b = new T.Mesh(new T.BoxGeometry(0.22, 10.6, 0.22), iron); b.position.set(i * 0.95, 5.5, 0); bars.add(b) }
    for (const y of [1.2, 5.5, 10.4]) { const b = new T.Mesh(new T.BoxGeometry(10.6, 0.3, 0.3), iron); b.position.set(0, y, 0); bars.add(b) }
    g.add(bars)
    const glow = new T.PointLight('#ff3030', 20, 18, 1.6); glow.position.set(0, 13, 3); g.add(glow)
    g.scale.setScalar(size); root.userData.parts = { bars }
    return root
  },
  update(root, { open = false }) { const P = root.userData.parts; if (P) P.bars.visible = !open },
}
