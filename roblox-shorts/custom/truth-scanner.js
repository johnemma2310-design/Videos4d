// stick3DD (Capítulo 4): la linterna escáner del guardia (detecta la verdad). Se sostiene en la mano.
// Uso: "has": [{ "thing": "truth scanner", "hold": true, "light": "red" | "green" | "scan" }]
// "scan": rojo que parpadea y a los "at_s" segundos (1.2) se pone verde (pasó la prueba).
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const g = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o })
    const handle = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 1.0, 12), M('#2a2c33')); g.add(handle)
    const head = new T.Mesh(new T.CylinderGeometry(0.34, 0.22, 0.6, 16), M('#3d4049', { metalness: 0.6 })); head.position.y = 0.75; g.add(head)
    const lens = new T.Mesh(new T.CircleGeometry(0.3, 20), new T.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); lens.rotation.x = -Math.PI / 2; lens.position.y = 1.06; g.add(lens)
    const beam = new T.Mesh(new T.ConeGeometry(0.9, 2.2, 20, 1, true), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, toneMapped: false }))
    beam.rotation.x = Math.PI; beam.position.y = 2.15; g.add(beam)
    const glow = new T.PointLight('#ff2a2a', 6, 8, 1.8); glow.position.y = 1.4; g.add(glow)
    g.userData.parts = { lens, beam, glow }; g.scale.setScalar(size); return g
  },
  update(g, { shotTe = 0, light = 'red', at_s = 1.2 }) {
    const P = g.userData.parts; if (!P) return
    let col = light === 'green' ? '#39ff6a' : '#ff2a2a', a = 0.28
    if (light === 'scan') { if (shotTe >= at_s) col = '#39ff6a'; else a = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(shotTe * 18)) }
    P.lens.material.color.set(col); P.beam.material.color.set(col); P.beam.material.opacity = a; P.glow.color.set(col)
  },
}
