// stick3DD (Capítulo 8): estetoscopio del doctor (para escuchar la sirena de Sticky).
// Uso: "has": [{ "thing": "stethoscope", "hold": true, "owner": "doctora" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.4, ...o })
    const tube = new T.Mesh(new T.TorusGeometry(0.45, 0.05, 8, 24, Math.PI * 1.3), M('#2b2f3a')); tube.rotation.z = -0.4; root.add(tube)
    const stem = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 8), M('#2b2f3a')); stem.position.set(0.2, -0.75, 0); root.add(stem)
    const disc = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.08, 20), M('#c9ccd4', { metalness: 0.7 })); disc.rotation.x = Math.PI / 2; disc.position.set(0.2, -1.12, 0.05); root.add(disc)
    root.scale.setScalar(size)
    return root
  },
}
