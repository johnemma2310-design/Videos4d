// stick3DD (Capítulo 9): oveja de bloques (prohibida en el pueblo: alguien podría contarlas).
// Uso: "has": [{ "thing": "sheep", "at": [x, y], "facing": "camera", "size": 1 }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.95 })
    const box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; root.add(m); return m }
    box(2.0, 1.5, 2.6, '#f7f4ec', 0, 1.75, -0.3)
    for (const [x, y, z] of [[-0.7, 2.5, 0.4], [0.6, 2.55, -0.2], [-0.4, 2.5, -1.0], [0.95, 1.9, 0.3], [-1.0, 1.8, -0.5], [1.0, 1.6, -1.0]]) box(0.8, 0.5, 0.8, '#ffffff', x, y, z)
    const head = new T.Group(); head.position.set(0, 2.35, 1.35); root.add(head)
    const hb = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); head.add(m) }
    hb(1.0, 1.1, 0.9, '#3a3540', 0, 0, 0); hb(1.15, 0.45, 0.8, '#ffffff', 0, 0.65, -0.1)
    for (const s of [-1, 1]) { hb(0.45, 0.24, 0.3, '#3a3540', s * 0.7, 0.25, -0.05); hb(0.24, 0.28, 0.04, '#ffffff', s * 0.24, 0.12, 0.46); hb(0.12, 0.16, 0.04, '#101014', s * 0.22, 0.1, 0.49) }
    for (const x of [-0.6, 0.6]) for (const z of [-1.2, 0.6]) box(0.4, 1.05, 0.4, '#3a3540', x, 0.52, z)
    root.userData.head = head; root.scale.setScalar(size)
    return root
  },
  update(root, { t = 0 }) { root.userData.head.rotation.z = 0.1 * Math.sin(t * Math.PI * 1.2) },
}
