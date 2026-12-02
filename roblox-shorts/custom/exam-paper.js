// stick3DD (Capítulo 7): el examen calificado que el profe enseña (hoja con renglones y un 10 en rojo).
// Uso: "has": [{ "thing": "exam paper", "hold": true, "owner": "profe" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 330; const x = cv.getContext('2d')
    x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, 256, 330); x.strokeStyle = '#9cc3ea'; x.lineWidth = 3
    for (let y = 70; y < 320; y += 26) { x.beginPath(); x.moveTo(16, y); x.lineTo(240, y); x.stroke() }
    x.fillStyle = '#16161c'; x.font = 'bold 30px Arial'; x.fillText('EXAMEN', 20, 44)
    x.strokeStyle = '#d8322c'; x.lineWidth = 6; x.beginPath(); x.arc(190, 120, 44, 0, 7); x.stroke()
    x.fillStyle = '#d8322c'; x.font = 'bold 50px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('10', 190, 122)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const sheet = new T.Mesh(new T.PlaneGeometry(0.9, 1.16), new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.9 })); root.add(sheet)
    root.scale.setScalar(size)
    return root
  },
}
