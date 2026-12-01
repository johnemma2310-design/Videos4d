// stick3DD (Capítulo 4): la línea blanca pintada en el piso que marca el fin del pueblo, con un poste "FIN DEL PUEBLO".
// Uso: "has": [{ "thing": "white line", "at": [x, z], "facing": "camera", "scenery": true }]
export default {
  kind: 'thing',
  build({ T, size = 1, label = 'FIN DEL PUEBLO' }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const line = new T.Mesh(new T.BoxGeometry(18, 0.06, 0.9), new T.MeshStandardMaterial({ color: '#f6f6f2', roughness: 0.6 })); line.position.y = 0.04; g.add(line)
    const post = new T.Mesh(new T.BoxGeometry(0.45, 6.5, 0.45), new T.MeshStandardMaterial({ color: '#6b4a2b', roughness: 0.9 })); post.position.set(7.5, 3.25, -0.6); g.add(post)
    const cv = document.createElement('canvas'); cv.width = 768; cv.height = 200; const x = cv.getContext('2d')
    x.fillStyle = '#f1e3c4'; x.fillRect(0, 0, 768, 200); x.strokeStyle = '#6b4a2b'; x.lineWidth = 14; x.strokeRect(7, 7, 754, 186)
    x.fillStyle = '#3a2412'; x.font = 'bold 92px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 384, 104)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const wood = new T.MeshStandardMaterial({ color: '#8a6a44' }), face = new T.MeshStandardMaterial({ map: tx })
    const board = new T.Mesh(new T.BoxGeometry(4.6, 1.2, 0.18), [wood, wood, wood, wood, face, face]); board.position.set(7.5, 5.6, -0.3); g.add(board)
    g.scale.setScalar(size); return root
  },
}
