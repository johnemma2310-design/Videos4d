// stick3DD (Capítulo 3): la libreta vieja de debajo de la cama, abierta, con la única regla escrita en rojo.
// Uso: "has": [{ "thing": "red notebook", "hold": true }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const g = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.8 })
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const x = cv.getContext('2d')
    x.fillStyle = '#efe3c4'; x.fillRect(0, 0, 512, 360); x.strokeStyle = 'rgba(90,120,170,0.35)'; x.lineWidth = 2
    for (let y = 60; y < 360; y += 34) { x.beginPath(); x.moveTo(10, y); x.lineTo(502, y); x.stroke() }
    x.fillStyle = '#6b4423'; x.fillRect(253, 0, 6, 360)
    x.fillStyle = '#c0141c'; x.font = 'bold 44px Arial'; x.textAlign = 'center'
    for (const [t, y] of [['SOLO', 92], ['SALE', 160], ['QUIEN', 228], ['ENTREGUE', 296]]) x.fillText(t, 128, y)
    for (const [t, y] of [['ALGO', 92], ['QUE NUNCA', 160], ['HAYA', 228], ['USADO', 296]]) x.fillText(t, 384, y)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const cover = new T.Mesh(new T.BoxGeometry(1.9, 0.06, 1.35), M('#7a1a1e')); g.add(cover)
    const pages = new T.Mesh(new T.PlaneGeometry(1.8, 1.27), new T.MeshStandardMaterial({ map: tx, roughness: 0.9 })); pages.rotation.x = -Math.PI / 2; pages.position.y = 0.035; g.add(pages)
    const root = new T.Group(); g.rotation.x = Math.PI / 2.4; root.add(g); root.scale.setScalar(size); return root
  },
}
