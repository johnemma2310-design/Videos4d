// stick3DD · MOTOR DE CINE (desde el Capítulo 10). Escenas dirigidas a mano: cámara libre, sin planificador automático.
// Un capítulo = scenes/capN.js con una lista de líneas; cada línea, una lista de tomas:
//   { on: 'palabra' | segundos, luz: 'dia', haz(S, u, p, env) {...}, sfx: 'boom_grave' | [{ s, gain, t }],
//     cam: { de:[x,y,z], a:[x,y,z], mira:[x,y,z], miraA:[x,y,z], fov, fovA, rol, foco, lineal, frena } }
// "de/a" = dónde empieza y termina la cámara; "mira/miraA" = a qué mira; "foco" = distancia nítida (el fondo se desenfoca).
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { T } from '../lib/blocky/index.js'

export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const suave = (x) => { x = cl(x); return x * x * (3 - 2 * x) }
export const mez = (a, b, k) => a + (b - a) * k
export const mez3 = (a, b, k) => [mez(a[0], b[0], k), mez(a[1], b[1], k), mez(a[2], b[2], k)]
export const azar = (s) => { let x = 1 + (Math.abs(s) * 7919) % 2147483646; return () => ((x = (x * 16807) % 2147483647) / 2147483647) }

// ------------------------------------------------------------------ materiales y cajas con textura a tamaño real
const MATS = new Map(), TEX = new Map()
const cargar = (n, srgb, ok) => { const t = new T.TextureLoader().load(`/textures/${n}.jpg`, ok, undefined, ok); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; TEX.set(n + srgb, t); return t }
const textura = (n, srgb) => TEX.get(n + srgb) ?? cargar(n, srgb)
/** Espera a que carguen las texturas (si no, los primeros cuadros salen lisos). */
export const precargar = (nombres) => Promise.all(nombres.flatMap((n) => [[n, true], [n + '_n', false]]).map(([n, s]) => new Promise((ok) => cargar(n, s, ok))))
export function M(color, { tex = null, rug = 0.85, luz = null, k = 1, metal = 0, lado = null, rel = 0.8, vidrio = 0, liso = 0 } = {}) {
  const id = [color, tex, rug, luz, k, metal, lado, vidrio, liso].join()
  if (!MATS.has(id)) {
    const m = new T.MeshStandardMaterial({ color, roughness: rug, metalness: metal })
    if (tex) { if (!liso) m.map = textura(tex, true); m.normalMap = textura(tex + '_n', false); m.normalScale.set(rel, rel) }
    if (luz) { m.emissive.set(luz); m.emissiveIntensity = k }
    if (lado) m.side = T.DoubleSide
    if (vidrio) { m.transparent = true; m.opacity = vidrio; m.depthWrite = false }
    MATS.set(id, m)
  }
  return MATS.get(id)
}
/** Caja con textura en studs (una repetición cada "esc" studs). y = base de la caja. */
export function caja(p, w, h, d, m, x = 0, y = 0, z = 0, esc = 6) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, uv.getX(f * 4 + i) * dims[f][0] / esc, uv.getY(f * 4 + i) * dims[f][1] / esc)
  const o = new T.Mesh(g, m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; p.add(o); return o
}
/** Une todo lo quieto de un grupo en una malla por material: miles de piezas cuestan lo mismo que unas pocas. */
export function fundir(grupo) {
  grupo.updateMatrixWorld(true)
  const inv = grupo.matrixWorld.clone().invert(), cub = new Map(), fuera = []
  grupo.traverse((o) => {
    if (!o.isMesh || o.userData.suelto || Array.isArray(o.material)) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n)
    g.clearGroups(); g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
    if (!cub.has(o.material)) cub.set(o.material, [])
    cub.get(o.material).push(g); fuera.push(o)
  })
  for (const o of fuera) o.parent.remove(o)
  for (const [m, gs] of cub) { const o = new T.Mesh(mergeGeometries(gs, false), m); o.castShadow = !m.transparent; o.receiveShadow = true; grupo.add(o) }
  return grupo
}

// ------------------------------------------------------------------ luz, cielo y color
export const LUCES = {
  dia: { cielo: ['#2f7fe0', '#bfe4ff'], hemi: ['#cfe4ff', '#8f8a72', 1.5], sol: ['#fff1d6', 3.1, [38, 60, 34]], niebla: ['#bfe0fb', 120, 520], exp: 1.0, sat: 1.16, con: 1.06, tinte: [1, 1, 1], vin: 0.22, farol: 0, ventana: 0 },
  tarde: { cielo: ['#4b4a86', '#ffb06a'], hemi: ['#ffd0b0', '#6a5566', 1.1], sol: ['#ffb070', 2.8, [-50, 26, 30]], niebla: ['#f0b48a', 70, 280], exp: 1.0, sat: 1.1, con: 1.08, tinte: [1.04, 1, 0.95], vin: 0.32, farol: 10, ventana: 0.7 },
  noche: { cielo: ['#03061a', '#152a5c'], hemi: ['#6f90e8', '#1a2240', 1.15], sol: ['#a9c4ff', 2.0, [-30, 52, 34]], niebla: ['#12214a', 50, 260], exp: 1.12, sat: 1.12, con: 1.12, tinte: [0.92, 0.98, 1.12], vin: 0.5, farol: 38, ventana: 2.4 },
  oscuro: { cielo: ['#01020a', '#0a1433'], hemi: ['#4560a8', '#080a14', 0.42], sol: ['#8fb0ff', 1.15, [-30, 52, 34]], niebla: ['#060d22', 22, 130], exp: 1.12, sat: 1.06, con: 1.16, tinte: [0.9, 0.98, 1.14], vin: 0.6, farol: 0, ventana: 0 },
  rojo: { cielo: ['#100000', '#3a0505'], hemi: ['#ff5030', '#200000', 0.7], sol: ['#ff6a40', 1.4, [0, 40, 30]], niebla: ['#200404', 20, 90], exp: 1.0, sat: 1.2, con: 1.15, tinte: [1.12, 0.92, 0.9], vin: 0.6, farol: 0, ventana: 0 },
  interior: { cielo: ['#03061a', '#152a5c'], hemi: ['#ffeeda', '#6a5648', 0.9], sol: ['#ffe6c8', 1.1, [8, 14, 34]], niebla: ['#12214a', 60, 260], exp: 1.0, sat: 1.12, con: 1.08, tinte: [1.0, 1, 0.98], vin: 0.42, farol: 30, ventana: 2.4 },
  interior_azul: { cielo: ['#03061a', '#1c3a78'], hemi: ['#5f82e0', '#10162c', 0.8], sol: ['#b4ccff', 3.4, [-5, 19, -32]], niebla: ['#0e1c40', 40, 220], exp: 1.1, sat: 1.08, con: 1.14, tinte: [0.9, 0.98, 1.14], vin: 0.55, farol: 0, ventana: 0 },
  ambar: { cielo: ['#200c02', '#5a2808'], hemi: ['#ffc880', '#5a3416', 0.8], sol: ['#ffd8a0', 1.25, [4, 14, 34]], niebla: ['#6a3410', 18, 60], exp: 1.0, sat: 1.0, con: 1.1, tinte: [1.06, 0.98, 0.88], vin: 0.5, farol: 0, ventana: 0 },
  bruma: { cielo: ['#9fb0c2', '#d3dde6'], hemi: ['#dfe8f0', '#7c8288', 1.25], sol: ['#fff4e4', 1.7, [30, 52, 34]], niebla: ['#c9d4de', 16, 92], exp: 0.98, sat: 1.06, con: 1.1, tinte: [0.97, 1, 1.03], vin: 0.4, farol: 8, ventana: 0.5 },
  bruma_roja: { cielo: ['#0a0410', '#4a1016'], hemi: ['#b06a78', '#1a0c16', 0.75], sol: ['#ff9a80', 1.3, [-30, 52, 34]], niebla: ['#3a0f18', 14, 88], exp: 0.95, sat: 1.0, con: 1.14, tinte: [1.03, 0.97, 0.99], vin: 0.6, farol: 5, ventana: 1.4 },
  interior_rojo: { cielo: ['#12040a', '#5a1016'], hemi: ['#a86a70', '#24101a', 0.75], sol: ['#ff5a3c', 3.4, [-5, 19, -32]], niebla: ['#4a1018', 30, 120], exp: 1.08, sat: 1.1, con: 1.12, tinte: [1.04, 0.97, 0.98], vin: 0.5, farol: 0, ventana: 0 },
  // pro: el look nuevo (día brillante, colores muy saturados, sombras suaves y poca viñeta)
  pro: { cielo: ['#3a8ef0', '#d6efff'], hemi: ['#dcebff', '#d8c098', 1.8], sol: ['#fff1dc', 2.55, [30, 58, 40]], niebla: ['#cfe8ff', 90, 420], exp: 0.93, bloom: 0.12, sat: 1.22, con: 1.05, tinte: [1.035, 1, 0.965], vin: 0.1, farol: 0, ventana: 0 },
  recuerdo: { cielo: ['#8a6a48', '#e8c89a'], hemi: ['#ffe2b8', '#6a5038', 1.3], sol: ['#ffdca8', 2.4, [38, 50, 34]], niebla: ['#d8b88a', 60, 240], exp: 0.98, sat: 0.42, con: 1.06, tinte: [1.16, 1.0, 0.78], vin: 0.5, farol: 0, ventana: 0.3 },
}
const CIELOS = {}
function cielo(nombre) {
  if (CIELOS[nombre]) return CIELOS[nombre]
  const L = LUCES[nombre], c = document.createElement('canvas'); c.width = 2048; c.height = 1024
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 1024), r = azar(77)
  gr.addColorStop(0, L.cielo[0]); gr.addColorStop(0.5, L.cielo[1]); gr.addColorStop(1, L.cielo[1]); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024)
  if (/noche|oscuro|interior/.test(nombre)) for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(220,232,255,${0.25 + r() * 0.7})`; const s = r() < 0.06 ? 3 : 1.5; g.fillRect(r() * 2048, r() * 500, s, s) }
  else if (!/rojo|ambar|bruma/.test(nombre)) for (let i = 0; i < 26; i++) {
    const x = r() * 2048, y = 250 + r() * 210, w = 70 + r() * 130
    for (let k = 0; k < 26; k++) { const px = x + (r() - 0.5) * w * 2, py = y - r() * w * 0.3, R = 16 + r() * w * 0.32, q = g.createRadialGradient(px, py, 0, px, py, R); q.addColorStop(0, 'rgba(255,255,255,0.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(px - R, py - R, 2 * R, 2 * R) }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (CIELOS[nombre] = t)
}
export function luces(scene) {
  const hemi = new T.HemisphereLight(), sol = new T.DirectionalLight()
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; scene.add(hemi, sol, sol.target)
  const domo = new T.Mesh(new T.SphereGeometry(420, 40, 24), new T.MeshBasicMaterial({ color: '#d4d8de', side: T.BackSide, fog: false, depthWrite: false })); domo.renderOrder = -10; scene.add(domo)
  const cara = new T.PointLight('#dce8ff', 0, 26, 1.3); scene.add(cara)   // luz de cine para la cara (S.frente = [x, y, z, fuerza])
  return { hemi, sol, domo, cara }
}
export function ponerLuz(R, scene, camera, nombre, centro, alcance = 46) {
  const L = LUCES[nombre], s = R.sol.shadow.camera
  R.hemi.color.set(L.hemi[0]); R.hemi.groundColor.set(L.hemi[1]); R.hemi.intensity = L.hemi[2]; R.sol.color.set(L.sol[0]); R.sol.intensity = L.sol[1]
  R.sol.target.position.set(...centro); R.sol.position.set(centro[0] + L.sol[2][0], centro[1] + L.sol[2][1], centro[2] + L.sol[2][2])
  if (s.right !== alcance) { Object.assign(s, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 220 }); s.updateProjectionMatrix() }
  R.domo.position.copy(camera.position)
  const tx = cielo(nombre); if (R.domo.material.map !== tx) { R.domo.material.map = tx; R.domo.material.needsUpdate = true }
  scene.fog ??= new T.Fog('#ffffff', 1, 2); scene.fog.color.set(L.niebla[0]); scene.fog.near = L.niebla[1]; scene.fog.far = L.niebla[2]
  return L
}
const Color = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, vin: { value: 0.3 }, tinte: { value: null }, t: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat,con,vin,t; uniform vec3 tinte; varying vec2 v;
  void main(){ vec3 c=texture2D(tDiffuse,v).rgb; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat)*tinte; c=max((c-.45)*con+.45,c*.72); vec2 q=(v-.5)*vec2(1.05,1.); c*=1.-vin*smoothstep(.28,.78,length(q));
  float n=fract(sin(dot(v*vec2(1080.,1920.)+t,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*.012; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`,
}
let CMP = null
export function pintar({ renderer, scene, camera, L, t = 0, foco = null, apertura = 0.0012, blur = 0.008 }) {
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = L.exp
  const z = renderer.getDrawingBufferSize(new T.Vector2())
  if (!CMP) {
    const c = new EffectComposer(renderer, new T.WebGLRenderTarget(z.x, z.y, { type: T.HalfFloatType, samples: 4 })), rp = new RenderPass(scene, camera), ao = new GTAOPass(scene, camera, z.x, z.y)
    const bk = new BokehPass(scene, camera, { focus: 10, aperture: 0.0012, maxblur: 0.008 }), bl = new UnrealBloomPass(z.clone(), 0.28, 0.5, 0.92), co = new ShaderPass(Color)
    ao.updateGtaoMaterial({ radius: 1.8, distanceExponent: 1.4, thickness: 1.5, scale: 1.0, samples: 12 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 12 }); ao.blendIntensity = 0.7
    const ov = ao._overrideVisibility.bind(ao)
    ao._overrideVisibility = function () { ov(); const q = this._visibilityCache; this.scene.traverse((o) => { if (o.visible && (o.isSprite || (o.isMesh && [].concat(o.material).some((m) => m.transparent || m.depthWrite === false)))) { o.visible = false; q.push(o) } }) }
    for (const p of [rp, ao, bk, bl, new OutputPass(), co]) c.addPass(p)
    CMP = { c, rp, ao, bk, bl, co }
  }
  CMP.bk.enabled = foco != null; CMP.bl.strength = L.bloom ?? 0.28
  if (foco != null) { const u = CMP.bk.uniforms; u.focus.value = foco; u.aperture.value = apertura; u.maxblur.value = blur; u.nearClip.value = camera.near; u.farClip.value = camera.far; u.aspect.value = camera.aspect }
  const u = CMP.co.uniforms; u.sat.value = L.sat; u.con.value = L.con; u.vin.value = L.vin; u.tinte.value = new T.Vector3(...L.tinte); u.t.value = (t * 60) % 97
  CMP.c.render()
}

// ------------------------------------------------------------------ tomas, cámara, sonido y subtítulos
const llano = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '')
/** Qué toma toca ahora: { toma, n, u: segundos dentro, p: 0..1, ini, fin } */
export function tomaDe(lineas, env) {
  const ts = lineas[env.index].tomas, ini = ts.map((q, i) => {
    if (!i) return 0
    if (typeof q.on === 'number') return q.on
    const w = env.words.find((x) => llano(x.word) === llano(q.on)); if (!w) throw new Error(`cine: la línea ${env.index + 1} no tiene la palabra "${q.on}" (${env.words.map((x) => x.word).join(' ')})`)
    return Math.max(0, w.start - 0.06)
  })
  let n = 0; for (let i = 0; i < ts.length; i++) if (env.raw >= ini[i] - 1e-4) n = i
  const fin = ini[n + 1] ?? env.dur
  return { toma: ts[n], n, ini: ini[n], fin, u: env.raw - ini[n], p: cl((env.raw - ini[n]) / Math.max(0.1, fin - ini[n])) }
}
export function camara(camera, c, p, t) {
  const k = c.lineal ? p : c.frena ? 1 - (1 - p) ** 3 : suave(p), P = mez3(c.de, c.a ?? c.de, k), Q = mez3(c.mira, c.miraA ?? c.mira, k)
  camera.fov = mez(c.fov ?? 40, c.fovA ?? c.fov ?? 40, k)
  camera.position.set(P[0] + Math.sin(t * 0.9) * 0.025, P[1] + Math.sin(t * 1.3 + 1) * 0.02, P[2])
  camera.lookAt(...Q); if (c.rol) camera.rotateZ(c.rol * Math.PI / 180)
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true)
}
/** Los efectos de sonido de la toma (los recoge la mezcla del motor). */
export function sonidos(env, q) {
  const ev = (window.FK_EVENTS = []), b = env.globalT - env.raw
  ;[].concat(q.toma.sfx ?? []).forEach((s, i) => { const o = typeof s === 'string' ? { s } : s; ev.push({ kind: 'sfx', key: `cine:${env.index}:${q.n}:${i}`, at: b + q.ini + 0.03 + (o.t ?? 0), name: o.s, gain: o.gain ?? 0, pitch: 0 }) })
}
/** Subtítulo de una sola palabra, con borde oscuro y un color por personaje. */
export function subtitulo(env, color = '#ffffff', y = 0.69) {
  globalThis.FK_SCENE_CAPTIONS = true
  const { ctx, W, H, words, raw } = env; let w = null; for (const x of words) if (raw >= x.start - 0.03) w = x
  if (!w || raw > w.end + 0.45) return
  const s = w.word.replace(/[.,!?¡¿"“”…:;]/g, '').toLowerCase(), k = cl((raw - w.start + 0.03) / 0.08); if (!s) return
  let z = Math.min(W, H) * 0.082 * (0.9 + 0.1 * k)   // min(W,H): igual en vertical, proporcionado en horizontal
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `700 ${z}px Montserrat`
  const an = ctx.measureText(s).width; if (an > W * 0.76) { z *= W * 0.76 / an; ctx.font = `700 ${z}px Montserrat` }
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = z * 0.2; ctx.strokeStyle = '#0a0708'; ctx.lineWidth = z * 0.2; ctx.strokeText(s, W / 2, H * y)
  ctx.shadowBlur = 0; ctx.fillStyle = color; ctx.fillText(s, W / 2, H * y); ctx.restore()
}
