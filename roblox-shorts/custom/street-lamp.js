// stick3DD (Capítulo 8): farol de plaza con luz cálida real (PointLight), para que las noches se vean claras (estilo Gelo).
// Uso: "has": [{ "thing": "street lamp", "at": [x, y], "facing": "camera", "scenery": true, "power": 60 }]
// Un objeto con "at" se queda en ese lugar todo el capítulo: basta ponerlo en la primera toma del lugar.
export default {
  kind: 'thing',
  build({ T, size = 1, power = 60, reach = 22 }) {
    const root = new T.Group(), M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
    const pole = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 7, 10), M('#2b2f3a', { metalness: 0.4 })); pole.position.y = 3.5; root.add(pole)
    const base = new T.Mesh(new T.BoxGeometry(0.8, 0.4, 0.8), M('#2b2f3a')); base.position.y = 0.2; root.add(base)
    const cap = new T.Mesh(new T.BoxGeometry(1.0, 0.25, 1.0), M('#2b2f3a')); cap.position.y = 8.1; root.add(cap)
    const glass = new T.Mesh(new T.BoxGeometry(0.75, 1.0, 0.75), new T.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false })); glass.position.y = 7.45; root.add(glass)
    const light = new T.PointLight('#ffd49a', power, reach, 1.2); light.position.set(0, 7.0, 0.6); root.add(light)
    root.scale.setScalar(size)
    return root
  },
}
