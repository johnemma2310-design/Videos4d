// stick3DD (Capítulo 8): una arañita de bloques colgando de su hilo (al abuelo le da miedo). Bichito simpático, nada de susto.
// Uso: "has": [{ "thing": "spider", "at": [x, y], "facing": "camera", "height": 4, "size": 1 }]
export default {
  kind: 'thing',
  build({ T, size = 1, height = 4 }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.6 })
    const thread = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 6, 4), new T.MeshBasicMaterial({ color: '#e8e8ee' })); thread.position.y = 3.3; g.add(thread)
    const body = new T.Mesh(new T.BoxGeometry(0.55, 0.45, 0.6), M('#2a2433')); g.add(body)
    const head = new T.Mesh(new T.BoxGeometry(0.36, 0.3, 0.3), M('#3a3245')); head.position.set(0, -0.02, 0.4); g.add(head)
    for (const x of [-0.08, 0.08]) { const e = new T.Mesh(new T.BoxGeometry(0.1, 0.12, 0.04), M('#ffffff')); e.position.set(x, 0.04, 0.56); g.add(e); const p = new T.Mesh(new T.BoxGeometry(0.05, 0.06, 0.02), M('#16161c')); p.position.set(x, 0.03, 0.585); g.add(p) }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const leg = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.06), M('#2a2433'))
      leg.position.set(side * 0.45, -0.05, -0.2 + i * 0.15); leg.rotation.z = side * -0.5; g.add(leg)
    }
    g.position.y = height; g.scale.setScalar(size)
    root.userData.g = g; root.userData.h = height
    return root
  },
  update(root, { t = 0 }) { const g = root.userData.g; g.position.y = root.userData.h + 0.25 * Math.sin(t * Math.PI * 0.8); g.rotation.y = 0.3 * Math.sin(t * Math.PI * 0.5) },
}
