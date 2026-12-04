// stick3DD (Capítulo 9): cobija doblada de cuadros, para llevar en brazos (el gigante en pijama).
// Uso: "has": [{ "thing": "blanket", "hold": "hug", "owner": "gigante" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d')
    x.fillStyle = '#e8483f'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 12, 128); x.fillRect(0, i, 128, 12) }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const mat = new T.MeshStandardMaterial({ map: tx, roughness: 0.95 })
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.BoxGeometry(2.4 - i * 0.08, 0.34, 1.4 - i * 0.05), mat); m.position.y = (i - 1) * 0.36; m.castShadow = true; root.add(m) }
    root.scale.setScalar(size)
    return root
  },
}
