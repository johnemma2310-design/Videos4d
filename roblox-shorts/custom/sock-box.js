// stick3DD (Capítulo 7): caja de regalo abierta con un par de calcetines a rayas adentro.
// Uso: "has": [{ "thing": "sock box", "hold": true, "owner": "amigo" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.7 })
    const box = new T.Mesh(new T.BoxGeometry(1.0, 0.55, 0.8), M('#d8322c')); root.add(box)
    for (const [w, d] of [[1.02, 0.14], [0.14, 0.82]]) { const rib = new T.Mesh(new T.BoxGeometry(w, 0.57, d), M('#ffd21f')); root.add(rib) }
    const lid = new T.Mesh(new T.BoxGeometry(1.08, 0.12, 0.88), M('#d8322c')); lid.position.set(0, 0.55, -0.5); lid.rotation.x = -1.1; root.add(lid)
    for (const [x, c] of [[-0.2, '#2a7af2'], [0.2, '#39d98a']]) {
      const sock = new T.Group(); sock.position.set(x, 0.42, 0)
      for (let i = 0; i < 4; i++) { const seg = new T.Mesh(new T.BoxGeometry(0.22, 0.12, 0.22), M(i % 2 ? '#ffffff' : c)); seg.position.y = i * 0.12; sock.add(seg) }
      const foot = new T.Mesh(new T.BoxGeometry(0.22, 0.12, 0.36), M(c)); foot.position.set(0, -0.06, 0.08); sock.add(foot)
      root.add(sock)
    }
    root.scale.setScalar(size)
    return root
  },
}
