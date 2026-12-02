// stick3DD (Capítulo 7): lupa gigante del doctor. Uso: "has": [{ "thing": "magnifier", "hold": true, "owner": "doctor" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group()
    const rim = new T.Mesh(new T.TorusGeometry(0.55, 0.08, 10, 32), new T.MeshStandardMaterial({ color: '#2b2f3a', metalness: 0.6, roughness: 0.35 })); rim.position.y = 0.9; root.add(rim)
    const glass = new T.Mesh(new T.CircleGeometry(0.52, 32), new T.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.35, roughness: 0.05, side: T.DoubleSide })); glass.position.y = 0.9; root.add(glass)
    const handle = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 0.8, 12), new T.MeshStandardMaterial({ color: '#8a4b22', roughness: 0.7 })); handle.position.y = 0.0; root.add(handle)
    root.scale.setScalar(size)
    return root
  },
}
