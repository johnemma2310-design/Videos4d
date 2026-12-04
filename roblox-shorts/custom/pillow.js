// stick3DD (Capítulo 9): almohada blanca con rayas azules, para llevar en brazos.
// Uso: "has": [{ "thing": "pillow", "hold": "hug", "owner": "policia" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d')
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9cc4ff'; for (let i = 0; i < 128; i += 32) x.fillRect(i, 0, 10, 128)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const g = new T.SphereGeometry(1, 28, 18); g.scale(1.25, 0.8, 0.4)
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 })); m.castShadow = true; root.add(m); root.scale.setScalar(size)
    return root
  },
}
