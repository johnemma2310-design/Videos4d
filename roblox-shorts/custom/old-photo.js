// stick3DD (Capítulo 6): la foto vieja de Sticky de niño (marco de madera; cabeza blanca, gafas y bufanda azul).
// Uso: "has": [{ "thing": "old photo", "hold": true }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const x = cv.getContext('2d')
    x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#bcd7ef'; x.fillRect(16, 16, 224, 288)
    x.fillStyle = '#7cc46a'; x.fillRect(16, 230, 224, 74)
    x.fillStyle = '#15151b'; x.fillRect(96, 160, 64, 90)                         // el cuerpito con esmoquin
    x.fillStyle = '#2a7af2'; x.fillRect(90, 150, 76, 22)                         // la bufanda azul
    x.fillStyle = '#f7f7f7'; x.fillRect(88, 76, 80, 76); x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(88, 76, 80, 76)   // la cabeza blanca
    x.lineWidth = 4; x.strokeRect(100, 100, 22, 16); x.strokeRect(134, 100, 22, 16); x.beginPath(); x.moveTo(122, 108); x.lineTo(134, 108); x.stroke()   // gafas
    x.beginPath(); x.arc(128, 128, 12, 0.2, Math.PI - 0.2); x.stroke()            // sonrisa
    x.fillStyle = '#c98a3d'; x.fillRect(150, 196, 46, 26); x.fillStyle = '#e8b86a'; x.fillRect(154, 192, 38, 10)   // el pan
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace
    const frame = new T.Mesh(new T.BoxGeometry(1.05, 1.3, 0.08), new T.MeshStandardMaterial({ color: '#6b4325', roughness: 0.8 })); root.add(frame)
    const pic = new T.Mesh(new T.PlaneGeometry(0.88, 1.12), new T.MeshBasicMaterial({ map: tx })); pic.position.z = 0.045; root.add(pic)
    root.scale.setScalar(size)
    return root
  },
}
