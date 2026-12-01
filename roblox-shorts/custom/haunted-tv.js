// stick3DD (Capítulo 3): la televisión antigua de la esquina, que se enciende sola y muestra a tres huéspedes
// atrapados en habitaciones idénticas a la 404, pidiendo ayuda con los brazos.
// Uso: "has": [{ "thing": "haunted tv", "at": [x, z], "facing": "camera", "on": true }]
// "on": false = apagada; "turn_on": true = se prende en esta toma (estática y luego la imagen).
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
    // mueble de madera
    const stand = new T.Mesh(new T.BoxGeometry(4.2, 2.6, 2.4), M('#6b4423')); stand.position.y = 1.3; g.add(stand)
    for (const x of [-1.9, 1.9]) { const l = new T.Mesh(new T.BoxGeometry(0.3, 0.4, 0.3), M('#3b2416')); l.position.set(x, -0.0, 0); }
    // caja del televisor de tubo
    const box = new T.Mesh(new T.BoxGeometry(3.8, 3.0, 2.6), M('#5a4632', { roughness: 0.5 })); box.position.set(0, 4.1, -0.1); g.add(box)
    const bezel = new T.Mesh(new T.BoxGeometry(3.0, 2.4, 0.2), M('#1c1a18')); bezel.position.set(-0.25, 4.1, 1.25); g.add(bezel)
    for (const y of [4.6, 3.9]) { const k = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.2, 14), M('#c9a14a', { metalness: 0.5 })); k.rotation.x = Math.PI / 2; k.position.set(1.55, y, 1.25); g.add(k) }
    for (const s of [-1, 1]) { const a = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.2, 6), M('#9aa0a8', { metalness: 0.8 })); a.position.set(s * 0.6, 6.4, -0.2); a.rotation.z = s * 0.5; g.add(a) }
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace
    const screen = new T.Mesh(new T.PlaneGeometry(2.7, 2.05), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.set(-0.25, 4.1, 1.37); g.add(screen)
    const glow = new T.PointLight('#9fd4ff', 0, 12, 1.8); glow.position.set(-0.25, 4.1, 3); g.add(glow)
    g.scale.setScalar(size)
    root.userData.parts = { cv, tex, glow }
    return root
  },
  update(root, { shotTe = 0, te = 0, on = true, turn_on = false }) {
    const P = root.userData.parts; if (!P) return
    const x = P.cv.getContext('2d'), W = 320, H = 240, fr = Math.floor(te * 30)
    let mode = on ? 'show' : 'off'; if (turn_on) mode = shotTe < 0.25 ? 'off' : shotTe < 0.75 ? 'static' : 'show'
    if (mode === 'off') { x.fillStyle = '#121414'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(20, 14, 120, 40); P.glow.intensity = 0; P.tex.needsUpdate = true; return }
    // tres habitaciones idénticas (cama, puerta 404) con un huésped en cada una agitando los brazos
    x.fillStyle = '#0c0f12'; x.fillRect(0, 0, W, H)
    if (mode === 'show') for (let i = 0; i < 3; i++) {
      const ox = 6 + i * 104, w = 100
      x.fillStyle = '#3d5a7a'; x.fillRect(ox, 30, w, 150); x.fillStyle = '#6b4a2e'; x.fillRect(ox, 150, w, 30)
      x.fillStyle = '#7a2e22'; x.fillRect(ox + 64, 70, 26, 80); x.fillStyle = '#c9a14a'; x.fillRect(ox + 70, 78, 14, 7)
      x.fillStyle = '#d8d0c0'; x.fillRect(ox + 6, 128, 44, 22)
      const wave = Math.sin(te * 9 + i * 1.7) * 0.6, cx = ox + 38, top = 82
      x.fillStyle = '#e8c39a'; x.fillRect(cx - 8, top, 16, 16)
      x.fillStyle = ['#c0392b', '#2e86c1', '#27ae60'][i]; x.fillRect(cx - 10, top + 17, 20, 24)
      x.fillStyle = '#2b2f38'; x.fillRect(cx - 9, top + 41, 8, 18); x.fillRect(cx + 1, top + 41, 8, 18)
      x.save(); x.fillStyle = '#e8c39a'; for (const s of [-1, 1]) { x.save(); x.translate(cx + s * 11, top + 19); x.rotate(s * (2.3 + wave)); x.fillRect(-3, 0, 6, 20); x.restore() } x.restore()
      x.fillStyle = '#ffffff'; x.font = 'bold 22px Arial'; x.textAlign = 'center'; x.fillText('¡AYUDA!', ox + w / 2, 58)
    }
    // estática y líneas de barrido
    const amount = mode === 'static' ? 1 : 0.28
    for (let k = 0; k < (mode === 'static' ? 2600 : 700); k++) { const r = hash(fr * 9973 + k), r2 = hash(fr * 31 + k * 7.3); x.fillStyle = `rgba(255,255,255,${(hash(k + fr) * amount).toFixed(2)})`; x.fillRect(Math.floor(r * W), Math.floor(r2 * H), 3, 2) }
    x.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = (fr * 3) % 6; y < H; y += 6) x.fillRect(0, y, W, 2)
    P.glow.intensity = mode === 'static' ? 14 : 10; P.tex.needsUpdate = true
  },
}
