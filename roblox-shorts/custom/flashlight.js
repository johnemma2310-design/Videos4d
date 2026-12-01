// stick3DD (Capítulo 6): linterna con haz de luz real (SpotLight) y un cono visible, para caminar de noche.
// Uso: "has": [{ "thing": "flashlight", "hold": true, "grip": "as-built" }]
export default {
  kind: 'thing',
  build({ T, size = 1 }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o })
    const body = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 1.0, 16), M('#2b2f3a', { metalness: 0.5 })); body.rotation.x = Math.PI / 2; g.add(body)
    const head = new T.Mesh(new T.CylinderGeometry(0.28, 0.18, 0.35, 16), M('#ffd21f')); head.rotation.x = Math.PI / 2; head.position.z = 0.65; g.add(head)
    const lens = new T.Mesh(new T.CircleGeometry(0.25, 16), new T.MeshBasicMaterial({ color: '#fffbe0', toneMapped: false })); lens.position.z = 0.83; g.add(lens)
    const cone = new T.Mesh(new T.ConeGeometry(2.2, 9, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false, toneMapped: false }))
    cone.rotation.x = -Math.PI / 2; cone.position.z = 5.3; g.add(cone)
    const spot = new T.SpotLight('#fff1c4', 60, 30, 0.45, 0.5, 1.4); spot.position.z = 0.8; const tgt = new T.Object3D(); tgt.position.z = 10; g.add(tgt); spot.target = tgt; g.add(spot)
    g.scale.setScalar(size)
    return root
  },
}
