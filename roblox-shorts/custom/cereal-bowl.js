// stick3DD (Capítulo 8): tazón de cereal con cuchara (Sticky desayunando).
// Uso: "has": [{ "thing": "cereal bowl", "hold": true, "owner": "sticky" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.5 })
    const bowl = new T.Mesh(new T.CylinderGeometry(0.55, 0.36, 0.42, 20, 1, true), new T.MeshStandardMaterial({ color: '#2a7af2', roughness: 0.4, side: 2 })); root.add(bowl)
    const bottom = new T.Mesh(new T.CircleGeometry(0.36, 20), M('#2a7af2')); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -0.2; root.add(bottom)
    const milk = new T.Mesh(new T.CircleGeometry(0.5, 20), M('#fbfbf5')); milk.rotation.x = -Math.PI / 2; milk.position.y = 0.14; root.add(milk)
    const cols = ['#ffb12a', '#ff5a5a', '#39d98a', '#ffe04a', '#b07aff']
    for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 0.1 + (i % 4) * 0.09; const o = new T.Mesh(new T.TorusGeometry(0.06, 0.03, 6, 10), M(cols[i % 5])); o.rotation.x = -Math.PI / 2; o.position.set(Math.cos(a) * rr, 0.17, Math.sin(a) * rr); root.add(o) }
    const spoon = new T.Mesh(new T.BoxGeometry(0.06, 0.04, 0.8), M('#d8dbe2')); spoon.position.set(0.2, 0.3, -0.1); spoon.rotation.x = -0.6; root.add(spoon)
    root.scale.setScalar(size)
    return root
  },
}
