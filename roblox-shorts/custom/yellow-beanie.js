// stick3DD (Capítulo 7): el gorro gigante amarillo de Luna en la mano (cuando Sticky se lo devuelve).
// Uso: "has": [{ "thing": "yellow beanie", "hold": true, "owner": "sticky" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.85 })
    const dome = new T.Mesh(new T.SphereGeometry(0.75, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffd21f')); dome.scale.y = 1.25; root.add(dome)
    const band = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 0.3, 24), M('#e8a90f')); band.position.y = 0.05; root.add(band)
    const pom = new T.Mesh(new T.SphereGeometry(0.25, 14, 10), M('#ff7a3a')); pom.position.y = 1.0; root.add(pom)
    root.scale.setScalar(size)
    return root
  },
}
