// stick3DD (Capítulo 4): letrero de neón rojo en la pared del callejón (flota a "height" studs del piso).
// Uso: "has": [{ "thing": "neon sign", "at": [x, z], "facing": "camera", "text": "ABIERTO", "color": "#ff2a3a", "scenery": true }]
export default {
  kind: 'thing',
  build({ T, size = 1, text = 'ABIERTO', color = '#ff2a3a', height = 9 }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const anchor = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.05), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); anchor.position.y = 0.02; g.add(anchor)
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 320; const x = cv.getContext('2d')
    let fs = 200; x.font = `bold ${fs}px Arial`; while (x.measureText(text).width > 900) { fs -= 8; x.font = `bold ${fs}px Arial` }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = color; x.shadowColor = color; x.shadowBlur = 40
    x.strokeText(text, 512, 165); x.shadowBlur = 10; x.lineWidth = 5; x.strokeStyle = '#ffe0e4'; x.strokeText(text, 512, 165)
    x.strokeStyle = color; x.lineWidth = 10; x.shadowBlur = 30; x.strokeRect(20, 20, 984, 280)
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace
    const back = new T.Mesh(new T.BoxGeometry(7.4, 2.4, 0.2), new T.MeshStandardMaterial({ color: '#141418', roughness: 0.8 })); back.position.set(0, height, -0.15); g.add(back)
    const face = new T.Mesh(new T.PlaneGeometry(7.2, 2.25), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); face.position.set(0, height, 0); g.add(face)
    const glow = new T.PointLight(color, 40, 20, 1.5); glow.position.set(0, height - 1, 2.5); g.add(glow)
    g.scale.setScalar(size); root.userData.parts = { glow }
    return root
  },
  update(root, { te = 0 }) { const P = root.userData.parts; if (P) P.glow.intensity = 34 + 8 * Math.sin(te * 11) * Math.sin(te * 3.7) },
}
