// stick3DD (Capítulo 9): trompeta dorada (despiertan al abuelo con ella).
// Uso: "has": [{ "thing": "trumpet", "hold": true, "owner": "nino", "grip": "as-built" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), m = new T.MeshStandardMaterial({ color: '#ffc62e', roughness: 0.25, metalness: 0.55 })
    const tube = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.7, 12), m); tube.rotation.x = Math.PI / 2; tube.position.z = 0.4; root.add(tube)
    const bell = new T.Mesh(new T.CylinderGeometry(0.62, 0.1, 0.75, 20, 1, true), m.clone()); bell.material.side = 2; bell.rotation.x = Math.PI / 2; bell.position.z = 1.6; root.add(bell)
    const loop = new T.Mesh(new T.TorusGeometry(0.28, 0.07, 8, 20), m); loop.rotation.y = Math.PI / 2; loop.position.set(0, -0.2, 0.4); root.add(loop)
    for (const z of [0.2, 0.42, 0.64]) { const k = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.42, 8), m); k.position.set(0, 0.24, z); root.add(k) }
    root.scale.setScalar(size)
    return root
  },
}
