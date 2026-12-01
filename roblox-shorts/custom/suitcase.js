// stick3DD (Capítulo 3): la maleta de Sticky (azul, con correa y asa).
// Uso: "has": [{ "thing": "suitcase", "hold": true }] o "at": "bed" / [x, z]
export default {
  kind: 'thing',
  build({ T, color = '#2a5fae', size = 1 }) {
    const g = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o })
    const body = new T.Mesh(new T.BoxGeometry(1.9, 1.4, 0.7), M(color)); body.position.y = 0.7; g.add(body)
    for (const x of [-0.5, 0.5]) { const st = new T.Mesh(new T.BoxGeometry(0.14, 1.42, 0.72), M('#6b4423')); st.position.set(x, 0.7, 0); g.add(st) }
    const h = new T.Mesh(new T.TorusGeometry(0.25, 0.06, 8, 16, Math.PI), M('#16161c')); h.position.set(0, 1.4, 0); g.add(h)
    g.scale.setScalar(size); return g
  },
}
