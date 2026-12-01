// stick3DD (Capítulo 5): el Guardia Ojo, un robot flotante con forma de ojo gigante (amable pero estricto).
// Uso: "has": [{ "thing": "eye bot", "at": [x, z], "facing": "camera", "state": "watch" }]
// state: "watch" (pupila que vigila de lado a lado), "scan" (luz roja que barre), "error" (la pupila da vueltas y tiembla).
// "height": altura a la que flota (studs, 6 por defecto). "size": tamaño.
export default {
  kind: 'thing',
  build({ T, size = 1, height = 6 }) {
    const root = new T.Group(), g = new T.Group(); root.add(g)
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.35, ...o })
    const ball = new T.Mesh(new T.SphereGeometry(1.6, 40, 28), M('#f6f7fb')); ball.castShadow = true; g.add(ball)
    const ring = new T.Mesh(new T.TorusGeometry(1.62, 0.16, 12, 48), M('#5a6070', { metalness: 0.7, roughness: 0.3 })); ring.rotation.y = Math.PI / 2; g.add(ring)
    const eye = new T.Group(); g.add(eye)
    const iris = new T.Mesh(new T.CircleGeometry(0.78, 40), new T.MeshBasicMaterial({ color: '#2a7af2', toneMapped: false })); iris.position.z = 1.55; eye.add(iris)
    const pupil = new T.Mesh(new T.CircleGeometry(0.38, 32), new T.MeshBasicMaterial({ color: '#0b0b10' })); pupil.position.z = 1.57; eye.add(pupil)
    const shine = new T.Mesh(new T.CircleGeometry(0.14, 16), new T.MeshBasicMaterial({ color: '#ffffff' })); shine.position.set(0.25, 0.25, 1.58); eye.add(shine)
    // el iris va en la superficie de la esfera: se curva un poco hacia afuera
    for (const m of [iris, pupil, shine]) m.position.z = Math.sqrt(Math.max(0, 1.6 * 1.6 - m.position.x ** 2 - m.position.y ** 2)) + (m === iris ? 0.01 : m === pupil ? 0.02 : 0.03)
    const ant = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.9, 8), M('#5a6070', { metalness: 0.7 })); ant.position.y = 2.0; g.add(ant)
    const tip = new T.Mesh(new T.SphereGeometry(0.18, 12, 10), new T.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false })); tip.position.y = 2.5; g.add(tip)
    const rot = new T.Group(); rot.position.y = 1.62; g.add(rot)
    for (let i = 0; i < 2; i++) { const b = new T.Mesh(new T.BoxGeometry(2.6, 0.06, 0.3), M('#3b404c', { metalness: 0.6 })); b.rotation.y = i * Math.PI / 2; rot.add(b) }
    const hub = new T.Mesh(new T.CylinderGeometry(0.25, 0.3, 0.3, 12), M('#3b404c', { metalness: 0.6 })); hub.position.y = 1.55; g.add(hub)
    const beam = new T.Mesh(new T.ConeGeometry(2.4, 7, 24, 1, true), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, toneMapped: false }))
    beam.rotation.x = -Math.PI / 2; beam.position.z = 5.1; beam.visible = false; g.add(beam)
    const light = new T.PointLight('#8fc0ff', 6, 10, 1.6); light.position.z = 2.4; g.add(light)
    g.position.y = height; g.scale.setScalar(size)
    root.userData.parts = { g, eye, iris, pupil, rot, beam, tip, light, height }
    return root
  },
  update(root, { te = 0, t = 0, state = 'watch' }) {
    const P = root.userData.parts; if (!P) return
    P.g.position.y = P.height + Math.sin(t * 2.2) * 0.25; P.rot.rotation.y = t * 22; P.tip.visible = Math.floor(t * 3) % 2 === 0
    const err = state === 'error'
    P.iris.material.color.set(err ? '#ff2a2a' : state === 'scan' ? '#ff5a3a' : '#2a7af2'); P.light.color.set(err || state === 'scan' ? '#ff5a5a' : '#8fc0ff')
    const px = err ? Math.cos(te * 14) * 0.32 : Math.sin(te * 1.6) * 0.3, py = err ? Math.sin(te * 14) * 0.32 : 0
    P.pupil.position.x = px; P.pupil.position.y = py
    P.beam.visible = state === 'scan'; P.beam.rotation.z = Math.sin(te * 2) * 0.3
    P.g.rotation.z = err ? Math.sin(te * 40) * 0.08 : 0; P.g.rotation.y = state === 'scan' ? Math.sin(te * 2) * 0.25 : 0
  },
}
