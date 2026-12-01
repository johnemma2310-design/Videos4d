// stick3DD (Capítulo 3): la puerta de la habitación 404, que a medianoche se vuelve una pared lisa de ladrillo.
// Uso en story.json (se apoya en el piso, en una marca del cuarto, mirando a cámara):
//   "has": [{ "thing": "hotel door", "at": [x, z], "facing": "camera", "brick": false }]
// "brick": true = pared de ladrillo; "change": "to-brick" | "to-door" = cambia durante la toma, con un destello,
// a los "at_s" segundos (0.4 por defecto). "label": el letrero de la puerta ("404" por defecto).
const brickTex = (T) => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 448; const x = cv.getContext('2d')
  x.fillStyle = '#d9cbb8'; x.fillRect(0, 0, 256, 448)
  const bh = 28, bw = 64
  for (let r = 0; r < 448 / bh; r++) for (let c = -1; c < 256 / bw + 1; c++) {
    const ox = (r % 2) * (bw / 2), tone = ['#a4462f', '#b14f35', '#9a3f2a', '#b85a3c'][(r * 7 + c * 3) & 3]
    x.fillStyle = tone; x.fillRect(c * bw + ox + 2, r * bh + 2, bw - 4, bh - 4)
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t
}
const plate = (T, label) => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d')
  x.fillStyle = '#c9a14a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#7a5a1c'; x.lineWidth = 10; x.strokeRect(5, 5, 246, 118)
  x.fillStyle = '#2b1d0e'; x.font = 'bold 84px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 128, 68)
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t
}
export function buildDoor({ T, label = '404', color = '#7a2e22', frame = '#3b2416', size = 1 }) {
  const root = new T.Group(), g = new T.Group(); root.add(g)
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
  const W = 4.4, H = 8
  const door = new T.Group()
  const fr = [[0.4, H, -W / 2 + 0.2, H / 2], [0.4, H, W / 2 - 0.2, H / 2], [W, 0.4, 0, H - 0.2]]
  for (const [w, h, x, y] of fr) { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.7), M(frame)); m.position.set(x, y, 0); door.add(m) }
  const panel = new T.Mesh(new T.BoxGeometry(W - 0.8, H - 0.4, 0.3), M(color)); panel.position.set(0, (H - 0.4) / 2, 0); door.add(panel)
  for (const y of [2.2, 5.4]) { const p = new T.Mesh(new T.BoxGeometry(W - 1.8, 2.2, 0.1), M(color, { roughness: 0.45 })); p.position.set(0, y, 0.2); p.material.color.offsetHSL(0, 0, -0.06); door.add(p) }
  const knob = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), M('#d8b24a', { metalness: 0.7, roughness: 0.3 })); knob.position.set(W / 2 - 0.9, 3.8, 0.3); door.add(knob)
  const pl = new T.Mesh(new T.PlaneGeometry(1.3, 0.65), new T.MeshStandardMaterial({ map: plate(T, label), roughness: 0.4 })); pl.position.set(0, 6.6, 0.27); door.add(pl)
  const wall = new T.Mesh(new T.BoxGeometry(W, H, 0.7), [M('#9a3f2a'), M('#9a3f2a'), M('#9a3f2a'), M('#9a3f2a'), new T.MeshStandardMaterial({ map: brickTex(T), roughness: 0.9 }), M('#9a3f2a')])
  wall.position.set(0, H / 2, 0); wall.visible = false
  const flash = new T.Mesh(new T.PlaneGeometry(W + 1.2, H + 1.2), new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0, depthWrite: false }))
  flash.position.set(0, H / 2, 0.5)
  const glow = new T.PointLight('#fff2c0', 0, 16, 1.6); glow.position.set(0, H / 2, 2)
  g.add(door, wall, flash, glow); g.scale.setScalar(size)
  root.userData.parts = { door, wall, flash, glow }
  return root
}
export function updateDoor(root, { shotTe = 0, brick = false, change = null, at_s = 0.4 }) {
  const P = root.userData.parts; if (!P) return
  let isBrick = !!brick, f = 0
  if (change === 'to-brick' || change === 'to-door') {
    const after = shotTe >= at_s; isBrick = change === 'to-brick' ? after : !after
    const d = Math.abs(shotTe - at_s); f = d < 0.18 ? 1 - d / 0.18 : 0
  }
  P.door.visible = !isBrick; P.wall.visible = isBrick
  P.flash.material.opacity = f * 0.95; P.flash.visible = f > 0; P.glow.intensity = f * 30
}
export default { kind: 'thing', build: buildDoor, update: updateDoor }
