// stick3DD (Capítulo 3): el comprobante de pago sin firmar que Sticky saca del bolsillo y desliza bajo la puerta del baño.
// Uso: "has": [{ "thing": "receipt", "hold": true }] o en el piso: [{ "thing": "receipt", "at": [x, z] }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = 256; const x = cv.getContext('2d')
    x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, 160, 256); x.fillStyle = '#2b2f38'; x.font = 'bold 22px Arial'; x.textAlign = 'center'; x.fillText('HOTEL', 80, 34)
    x.fillStyle = '#8a8f98'; for (let y = 60; y < 190; y += 18) x.fillRect(20, y, 80 + ((y * 7) % 40), 6)
    x.strokeStyle = '#2b2f38'; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 225); x.lineTo(140, 225); x.stroke(); x.font = '14px Arial'; x.fillText('FIRMA', 80, 246)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const p = new T.Mesh(new T.BoxGeometry(0.8, 1.25, 0.02), [0, 0, 0, 0, 1, 1].map((k) => k ? new T.MeshStandardMaterial({ map: tx, roughness: 0.9 }) : new T.MeshStandardMaterial({ color: '#fbfbf6' })))
    const g = new T.Group(); g.add(p); g.scale.setScalar(size); return g
  },
}
