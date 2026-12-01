// stick3DD (Capítulo 6): canasta con panes calientitos (lo que Sticky le llevaba a Don Tito).
// Uso: "has": [{ "thing": "bread basket", "hold": true }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.85 })
    const basket = new T.Mesh(new T.CylinderGeometry(0.75, 0.55, 0.5, 18, 1, true), M('#a8743a')); basket.material.side = T.DoubleSide; root.add(basket)
    const base = new T.Mesh(new T.CircleGeometry(0.55, 18), M('#8a5c2c')); base.rotation.x = -Math.PI / 2; base.position.y = -0.24; root.add(base)
    const cloth = new T.Mesh(new T.CircleGeometry(0.7, 18), M('#e04a4a')); cloth.rotation.x = -Math.PI / 2; cloth.position.y = 0.05; root.add(cloth)
    for (const [x, z, r] of [[-0.25, 0.05, 0.3], [0.25, -0.1, 0.5], [0.05, 0.25, -0.2]]) {
      const g = new T.SphereGeometry(0.28, 14, 10); g.scale(1.5, 0.75, 0.9)
      const b = new T.Mesh(g, M('#d99a4e')); b.position.set(x, 0.22, z); b.rotation.y = r; root.add(b)
    }
    const handle = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 8, 24, Math.PI), M('#8a5c2c')); handle.position.y = 0.22; root.add(handle)
    root.scale.setScalar(size)
    return root
  },
}
