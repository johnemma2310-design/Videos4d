// stick3DD (Capítulo 3): la llave oxidada de la habitación 404, con su llavero de madera.
// Uso: "has": [{ "thing": "rusty key", "hold": true }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const g = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.35, ...o })
    const rust = '#9c5a2a'
    const ring = new T.Mesh(new T.TorusGeometry(0.28, 0.08, 10, 24), M(rust)); ring.position.y = 0.55; g.add(ring)
    const shaft = new T.Mesh(new T.BoxGeometry(0.12, 0.8, 0.08), M(rust)); shaft.position.y = 0; g.add(shaft)
    for (const [y, w] of [[-0.3, 0.3], [-0.15, 0.22]]) { const t = new T.Mesh(new T.BoxGeometry(w, 0.1, 0.08), M('#7a4420')); t.position.set(w / 2, y, 0); g.add(t) }
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 192; const x = cv.getContext('2d')
    x.fillStyle = '#c8955a'; x.fillRect(0, 0, 128, 192); x.fillStyle = '#4a2a12'; x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.fillText('404', 64, 118)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const tag = new T.Mesh(new T.BoxGeometry(0.55, 0.8, 0.08), [M('#a8784a'), M('#a8784a'), M('#a8784a'), M('#a8784a'), new T.MeshStandardMaterial({ map: tx }), new T.MeshStandardMaterial({ map: tx })])
    tag.position.set(0, 1.15, 0); g.add(tag)
    g.scale.setScalar(size); return g
  },
}
