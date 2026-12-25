// Barrio 3D de caricatura (estilo "documental animado"): casas pastel de 2 pisos con techo a dos aguas, setos,
// acera clara, ciclovía verde menta, calle gris con línea amarilla, faroles, árboles redondos, botes de basura,
// autos de caja, centro con torres de vidrio al fondo y cielo de amanecer con nubes rosas.
// Ejes: la calle corre a lo largo de x. Acera de Sticky en z -5..-1.4, ciclovía -1.4..0, calle 0..8.
import * as T from 'three'
import { caja, cil, esfera, lienzo, Mt } from './toon.js'

export const Z = { aceraA: -3.2, cicloA: -0.7, carril1: 2.2, carril2: 5.0, aceraB: 11.2, fachadaA: -11, fachadaB: 19, puerta: -10.4 }

function rnd(s) { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647 }
const PASTEL = ['#f6dc8c', '#f4b8c4', '#c9b8ec', '#f2d6b0', '#b8e4d0', '#b8d4f2', '#f7c9a0', '#e8e0f4']
const TECHO = ['#c84a3a', '#7a5aa0', '#4a6aac', '#b4503a', '#6a4a8a', '#d0604a']

function fachada(color, puertaColor, conPuerta) {
  return lienzo(512, 384, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < h; y += 24) c.fillRect(0, y, w, 2)
    const ven = (x, y, vw, vh) => { c.fillStyle = '#ffffff'; c.fillRect(x - 8, y - 8, vw + 16, vh + 16); c.fillStyle = '#6a9ad0'; c.fillRect(x, y, vw, vh); c.fillStyle = '#a8ccf0'; c.fillRect(x, y, vw, vh * 0.45); c.fillStyle = '#ffffff'; c.fillRect(x + vw / 2 - 3, y, 6, vh); c.fillRect(x, y + vh / 2 - 3, vw, 6); c.strokeStyle = '#3a2a2a'; c.lineWidth = 3; c.strokeRect(x - 8, y - 8, vw + 16, vh + 16) }
    ven(60, 50, 110, 100); ven(w - 170, 50, 110, 100)
    if (conPuerta) { ven(40, 230, 100, 90); ven(w - 140, 230, 100, 90); c.fillStyle = '#ffffff'; c.fillRect(w / 2 - 62, 196, 124, 188); c.fillStyle = puertaColor; c.fillRect(w / 2 - 50, 208, 100, 176); c.strokeStyle = '#3a2a2a'; c.lineWidth = 4; c.strokeRect(w / 2 - 50, 208, 100, 176); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(w / 2 + 32, 300, 7, 0, 7); c.fill() }
    else { ven(60, 230, 110, 100); ven(w - 170, 230, 110, 100) }
  })
}
function techo(g, w, d, alto, color, x, y, z) {
  const sh = new T.Shape(); sh.moveTo(-d / 2 - 0.5, 0); sh.lineTo(0, alto); sh.lineTo(d / 2 + 0.5, 0); sh.lineTo(-d / 2 - 0.5, 0)
  const geo = new T.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false }); geo.translate(0, 0, -(w + 0.8) / 2); geo.rotateY(Math.PI / 2)
  const m = new T.Mesh(geo, Mt(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m)
  const b = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })); b.scale.set(1.01, 1.03, 1.03); m.add(b)
  return m
}
export function casa(g, x, zF, lado, i, { puerta = '#d8322c', color } = {}) {
  { const gg = new T.Group(); gg.userData.solido = 'casa'; g.add(gg); g = gg }
  const w = 8.4, d = 7, h = 6, col = color ?? PASTEL[i % PASTEL.length], zc = zF + lado * d / 2
  const tx = fachada(col, puerta, true)
  const mats = [Mt(col), Mt(col), Mt(col), Mt(col), lado < 0 ? Mt('#ffffff', { map: tx }) : Mt(col), lado > 0 ? Mt('#ffffff', { map: tx }) : Mt(col)]
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mats); m.position.set(x, h / 2, zc); m.castShadow = m.receiveShadow = true; g.add(m)
  const b = new T.Mesh(new T.BoxGeometry(w + 0.07, h + 0.07, d + 0.07), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })); m.add(b)
  techo(g, w, d, 2.6, TECHO[i % TECHO.length], x, h, zc)
  caja(g, 1.6, 0.25, 1.0, '#d8d4cc', x, 0, zF - lado * 0.5)   // escalón
  // caminito al portón
  const cam = new T.Mesh(new T.PlaneGeometry(1.5, Math.abs(zF - (lado < 0 ? -5 : 13))), Mt('#e4ded4')); cam.rotation.x = -Math.PI / 2; cam.position.set(x, 0.03, (zF + (lado < 0 ? -5 : 13)) / 2); cam.receiveShadow = true; g.add(cam)
  return m
}
function seto(g, x0, x1, z, y = 0) {
  { const gg = new T.Group(); gg.userData.solido = 'seto'; g.add(gg); g = gg }
  const w = x1 - x0; if (w < 0.6) return
  caja(g, w, 1.1, 1.2, '#4fae4a', (x0 + x1) / 2, y, z)
  const n = Math.max(1, Math.round(w / 1.1)); for (let i = 0; i < n; i++) esfera(g, 0.48, '#5cbc52', x0 + (i + 0.5) * w / n, y + 1.08, z, { borde: false }).scale.set(1.15, 0.55, 1.25)
}
export function arbol(g, x, z, k = 1) {
  { const gg = new T.Group(); gg.userData.solido = 'árbol'; g.add(gg); g = gg }
  cil(g, 0.16 * k, 0.22 * k, 2.4 * k, '#8a5a34', x, 0.15, z, { lados: 10 })
  for (const [a, b, c, r] of [[0, 3.3, 0, 1.25], [0.8, 2.9, 0.3, 0.95], [-0.8, 3.0, -0.2, 0.95], [0.2, 3.9, -0.4, 0.9], [-0.3, 2.8, 0.7, 0.85]]) esfera(g, r * k, '#5ab84a', x + a * k, b * k, z + c * k)
}
function farol(g, x, z, lado) {
  { const gg = new T.Group(); gg.userData.solido = 'farol'; g.add(gg); g = gg }
  cil(g, 0.08, 0.1, 5.6, '#3a3a44', x, 0.15, z, { lados: 10 }); caja(g, 0.1, 0.1, 1.6, '#3a3a44', x, 5.6, z - lado * 0.8); caja(g, 0.5, 0.18, 0.7, '#3a3a44', x, 5.45, z - lado * 1.5)
}
function bote(g, x, z) {
  { const gg = new T.Group(); gg.userData.solido = 'bote de basura'; g.add(gg); g = gg } cil(g, 0.38, 0.33, 1.05, '#3f8a4a', x, 0.15, z, { lados: 16 }); caja(g, 0.85, 0.1, 0.85, '#357a3e', x, 1.2, z); caja(g, 0.3, 0.06, 0.22, '#2a7af2', x, 1.3, z - 0.1, { borde: false }) }

export function carro(color = '#d8322c', tipo = 0) {
  const g = new T.Group(), L = tipo === 1 ? 5.2 : 4.3; g.userData.solido = 'auto'
  caja(g, L, 0.85, 1.95, color, 0, 0.35, 0)
  const vid = lienzo(128, 64, (c) => { c.fillStyle = color; c.fillRect(0, 0, 128, 64); c.fillStyle = '#9fd0f0'; c.fillRect(8, 8, 50, 48); c.fillRect(70, 8, 50, 48); c.fillStyle = '#d8eeff'; c.fillRect(8, 8, 20, 48) })
  const cab = new T.Mesh(new T.BoxGeometry(L * 0.55, 0.75, 1.8), [Mt('#9fd0f0'), Mt('#9fd0f0'), Mt(color), Mt(color), Mt('#ffffff', { map: vid }), Mt('#ffffff', { map: vid })]); cab.position.set(-L * 0.08, 1.57, 0); cab.castShadow = true; g.add(cab)
  const cb = new T.Mesh(new T.BoxGeometry(L * 0.55 + 0.07, 0.82, 1.87), new T.MeshBasicMaterial({ color: '#241a17', side: T.BackSide })); cab.add(cb)
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const r = cil(g, 0.4, 0.4, 0.3, '#24222a', a * L * 0.32, 0, b * 0.92, { rx: Math.PI / 2, lados: 16 }); r.position.y = 0.4 }
  caja(g, 0.1, 0.22, 0.4, '#fff6c0', L / 2, 0.6, 0.6, { borde: false }); caja(g, 0.1, 0.22, 0.4, '#fff6c0', L / 2, 0.6, -0.6, { borde: false })
  return g
}

function cielo(scene) {
  const tx = lienzo(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ea6dc'); g.addColorStop(0.32, '#b8b4e0'); g.addColorStop(0.44, '#e8bcd0'); g.addColorStop(0.5, '#ffd8b4'); g.addColorStop(0.56, '#fff0d8'); g.addColorStop(1, '#f6e6d8'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    const R = rnd(11)
    for (let i = 0; i < 26; i++) { const x = R() * w, y = 120 + R() * 110, s = 30 + R() * 60; c.fillStyle = i % 3 ? 'rgba(214,170,206,0.85)' : 'rgba(150,130,190,0.8)'; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + j * s * 0.55, y - Math.sin(j) * s * 0.25, s * 0.6, s * 0.32, 0, 0, 7); c.fill() } c.fillStyle = 'rgba(255,236,240,0.7)'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * s * 0.55, y - s * 0.12 - Math.sin(j) * s * 0.25, s * 0.42, s * 0.16, 0, 0, 7); c.fill() } }
  })
  tx.wrapS = T.RepeatWrapping; tx.repeat.x = 2
  const m = new T.Mesh(new T.SphereGeometry(600, 48, 24), new T.MeshBasicMaterial({ map: tx, side: T.BackSide, fog: false })); scene.add(m); return m
}

export function barrio(scene, { semilla = 5 } = {}) {
  const g = new T.Group(); scene.add(g); const R = rnd(semilla)
  const cielo3 = cielo(scene)
  // suelo
  const pasto = new T.Mesh(new T.PlaneGeometry(1400, 1400), Mt('#86c86c')); pasto.rotation.x = -Math.PI / 2; pasto.position.y = -0.1; pasto.receiveShadow = true; g.add(pasto)
  const asf = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#8e8c98'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4d23a'; c.fillRect(0, 118, w, 7); c.fillRect(0, 131, w, 7); c.fillStyle = '#f4f4f0'; c.fillRect(0, 4, w, 6); c.fillRect(0, h - 10, w, 6) }); asf.wrapS = T.RepeatWrapping; asf.repeat.set(120, 1); asf.anisotropy = 8
  const calle = new T.Mesh(new T.PlaneGeometry(1200, 8), Mt('#ffffff', { map: asf })); calle.rotation.x = -Math.PI / 2; calle.position.set(0, 0, 4); calle.receiveShadow = true; g.add(calle)
  const raya = lienzo(256, 32, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#f4f4f0'; c.fillRect(0, 12, 140, 8) }); raya.wrapS = T.RepeatWrapping; raya.repeat.set(200, 1)
  for (const z of [2, 6]) { const r = new T.Mesh(new T.PlaneGeometry(1200, 0.5), new T.MeshBasicMaterial({ map: raya, transparent: true })); r.rotation.x = -Math.PI / 2; r.position.set(0, 0.012, z); g.add(r) }
  const ace = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#ebe7e1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cdc7bd'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke() }); ace.wrapS = ace.wrapT = T.RepeatWrapping; ace.repeat.set(400, 1.2)
  const ciclo = Mt('#8fe2b6')
  for (const [z0, z1] of [[-5, -1.4], [9.4, 13]]) { const a = new T.Mesh(new T.BoxGeometry(1200, 0.15, z1 - z0), Mt('#ffffff', { map: ace })); a.position.set(0, 0.075, (z0 + z1) / 2); a.receiveShadow = true; g.add(a) }
  for (const [z0, z1] of [[-1.4, 0], [8, 9.4]]) { const a = new T.Mesh(new T.PlaneGeometry(1200, z1 - z0), ciclo); a.rotation.x = -Math.PI / 2; a.position.set(0, 0.01, (z0 + z1) / 2); a.receiveShadow = true; g.add(a) }
  for (const z of [-1.4, 9.4]) { const b = new T.Mesh(new T.BoxGeometry(1200, 0.17, 0.12), Mt('#f4f2ee')); b.position.set(0, 0.085, z); g.add(b) }
  // casas a ambos lados
  const casas = []
  for (const lado of [-1, 1]) {
    const zF = lado < 0 ? Z.fachadaA : Z.fachadaB
    for (let i = -8; i <= 10; i++) {
      const x = i * 10.4 + (lado > 0 ? 5 : 0), k = i + 20 + (lado > 0 ? 3 : 0)
      casas.push(casa(g, x, zF, lado, k, i === 0 && lado < 0 ? { puerta: '#d8322c', color: '#f6dc8c' } : i === 1 && lado < 0 ? { puerta: '#2f8a66', color: '#f4b8c4' } : {}))
      const zs = lado < 0 ? -5.6 : 13.6
      seto(g, x - 4.9, x - 1.0, zs, 0); seto(g, x + 1.0, x + 4.9, zs, 0)
      if ((i + (lado > 0 ? 1 : 0)) % 2 === 0) arbol(g, x + 5.2, lado < 0 ? -3.9 : 12.1)
      if (i % 2 === 0) farol(g, x - 2.6, lado < 0 ? -1.9 : 9.9, lado)
      if ((i + 8) % 3 === 0) bote(g, x + 1.5, lado < 0 ? -4.4 : 12.4)
    }
  }
  // centro al fondo
  const cols = ['#a8d0ec', '#c4dcec', '#e8a878', '#d8d0c4', '#9cc0e4', '#e6c48a']
  for (let i = 0; i < 26; i++) {
    const x = 210 + R() * 160, z = -60 + R() * 140, w = 14 + R() * 16, h = 26 + R() * 70, c = cols[i % cols.length]
    const tx = lienzo(128, 256, (q, W, H) => { q.fillStyle = c; q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 6; y < H; y += 16) q.fillRect(0, y, W, 6); q.fillStyle = 'rgba(40,60,90,0.25)'; for (let xx = 0; xx < W; xx += 22) q.fillRect(xx, 0, 3, H) })
    tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(Math.round(w / 8), Math.round(h / 16))
    const ed = new T.Group(); ed.userData.solido = 'edificio'; g.add(ed); caja(ed, w, h, w, '#ffffff', x, 0, z, { map: tx })
  }
  // señal de alto con cara
  const sen = new T.Group(); sen.userData.solido = 'señal de alto'; sen.position.set(16, 0.15, -1.9); sen.rotation.y = -2.0; g.add(sen); cil(sen, 0.05, 0.05, 2.5, '#8a8a92', 0, 0, 0, { lados: 10 })
  const so = lienzo(256, 256, () => {}); const oct = new T.Mesh(new T.CircleGeometry(0.55, 8), new T.MeshBasicMaterial({ map: so, transparent: true })); oct.rotation.z = Math.PI / 8; oct.position.set(0, 2.85, 0.03); sen.add(oct)
  const ob = new T.Mesh(new T.CircleGeometry(0.6, 8), new T.MeshBasicMaterial({ color: '#241a17' })); ob.rotation.z = Math.PI / 8; ob.position.set(0, 2.85, 0); sen.add(ob)
  const pintaSen = (cara) => {
    const c = so.userData.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.translate(128, 128); c.rotate(-Math.PI / 8)
    const oc = (r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.closePath() }
    oc(128); c.fillStyle = '#e8322a'; c.fill(); oc(112); c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke()
    c.font = '64px "Anton"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('ALTO', 0, cara ? 40 : 4)
    if (cara) { for (const s2 of [-1, 1]) { c.beginPath(); c.ellipse(s2 * 34, -36, 22, 26, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#241a17'; c.stroke(); c.beginPath(); c.arc(s2 * 34 + 6, -32, 10, 0, 7); c.fillStyle = '#241a17'; c.fill() } c.beginPath(); c.moveTo(-60, -76); c.lineTo(-14, -66); c.moveTo(60, -76); c.lineTo(14, -66); c.lineWidth = 7; c.stroke() }
    so.needsUpdate = true
  }
  pintaSen(true)
  // tráfico
  const coloresCarro = ['#d8322c', '#f2c230', '#f4f4f0', '#3a6ad0', '#2a2a34', '#e8783a', '#6ac0e0']
  const autos = []
  for (let i = 0; i < 14; i++) { const c = carro(coloresCarro[i % coloresCarro.length], i % 4 === 3 ? 1 : 0); g.add(c); autos.push({ obj: c, z: i % 2 ? Z.carril2 : Z.carril1, x0: -120 + i * 19 + R() * 8, v: (i % 2 ? -1 : 1) * (9 + R() * 5) }) }
  const estacionados = []; for (const x of [-26, 7.5, 34, 58]) { const c = carro(coloresCarro[(x * 7 & 7) % 7]); c.position.set(x, 0, 7.0); g.add(c); estacionados.push(c) }
  return {
    obj: g, cielo: cielo3, senal: sen, autos, estacionados,
    trafico(t, cam) { const lejos = (x, z) => !cam || Math.hypot(x - cam.position.x, z - cam.position.z) > 5.5; for (const a of autos) { const L = 260; let x = ((a.x0 + a.v * t + 130) % L + L) % L - 130; a.obj.position.set(x, 0, a.z); a.obj.rotation.y = a.v > 0 ? 0 : Math.PI; a.obj.visible = lejos(x, a.z) } for (const c of estacionados) c.visible = lejos(c.position.x, c.position.z) },
    cielo_en(cam) { cielo3.position.copy(cam.position) },
  }
}

/** Luz de amanecer: sol bajo y cálido, sombras largas; la sombra sigue al foco de la toma. */
export function sol(scene) {
  const h = new T.HemisphereLight('#e8e0ff', '#c8a888', 1.25); scene.add(h)
  const d = new T.DirectionalLight('#fff0d8', 2.4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048)
  const sc = d.shadow.camera; sc.left = sc.bottom = -22; sc.right = sc.top = 22; sc.near = 1; sc.far = 120; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02
  scene.add(d, d.target)
  return { h, d, en(x, z) { d.position.set(x + 30, 26, z + 22); d.target.position.set(x, 0, z) } }
}
