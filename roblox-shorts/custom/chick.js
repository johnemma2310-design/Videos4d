// stick3DD (Capítulo 8): un pollito amarillo de bloques (al luchador le da miedo).
// Uso: "has": [{ "thing": "chick", "at": [x, y], "facing": "camera", "size": 1 }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.6 })
    const body = new T.Mesh(new T.BoxGeometry(0.9, 0.8, 0.9), M('#ffd84a')); body.position.y = 0.55; root.add(body)
    const head = new T.Mesh(new T.BoxGeometry(0.62, 0.6, 0.62), M('#ffe066')); head.position.set(0, 1.2, 0.12); root.add(head)
    const beak = new T.Mesh(new T.BoxGeometry(0.22, 0.14, 0.22), M('#ff8a1f')); beak.position.set(0, 1.15, 0.5); root.add(beak)
    for (const x of [-0.16, 0.16]) {
      const eye = new T.Mesh(new T.BoxGeometry(0.1, 0.14, 0.04), M('#16161c')); eye.position.set(x, 1.3, 0.44); root.add(eye)
      const leg = new T.Mesh(new T.BoxGeometry(0.08, 0.22, 0.08), M('#ff8a1f')); leg.position.set(x, 0.1, 0.05); root.add(leg)
    }
    for (const x of [-0.5, 0.5]) { const w = new T.Mesh(new T.BoxGeometry(0.12, 0.45, 0.6), M('#f5c533')); w.position.set(x, 0.6, 0); root.add(w) }
    const tuft = new T.Mesh(new T.BoxGeometry(0.1, 0.2, 0.1), M('#ffd84a')); tuft.position.set(0, 1.6, 0.1); root.add(tuft)
    root.scale.setScalar(size)
    return root
  },
  update(root, { t = 0 }) { root.children[1].rotation.z = 0.12 * Math.sin(t * Math.PI * 1.6); root.position.y = 0.06 * Math.abs(Math.sin(t * Math.PI * 1.6)) },
}
