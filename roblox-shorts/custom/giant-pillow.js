// stick3DD (Capítulo 5): la almohada gigante del Señor Pestañeo (azul con estrellas amarillas), para llevar en brazos.
// Uso: "has": [{ "thing": "giant pillow", "hold": "hug" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d')
    x.fillStyle = '#7fa8ff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffd21f'
    const star = (cx, cy, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) } x.closePath(); x.fill() }
    ;[[50, 50, 22], [180, 70, 16], [110, 140, 26], [40, 200, 14], [200, 200, 20]].forEach((p) => star(...p))
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const geo = new T.SphereGeometry(1, 32, 20); geo.scale(1.3, 0.85, 0.42)
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 })); m.castShadow = true; root.add(m)
    root.scale.setScalar(size)
    return root
  },
}
