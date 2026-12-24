// Revisor visual: recorre el video cuadro por cuadro (4 por segundo) con la escena en modo ?revisa (cine/revisor.js)
// y escribe out/revision_visual.json, out/revision_visual.md y out/revision_visual.jpg (capturas marcadas en rojo).
// Uso, desde roblox-shorts:   node cine/revisar.mjs [--fps 4] [--desde 0] [--hasta 30]
// Sale con código 1 si hay algún ❌. tools/auditor.py --3d lee el json y lo suma a la nota.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = process.cwd()
const opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? Number(process.argv[i + 1]) : d }
const FPS = opt('--fps', 4)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2' }
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x'), file = path.join(ROOT, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end() }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); return res.end() } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(buf) })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const puppeteer = (await import('puppeteer')).default
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 600000, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error('[página]', e.message))
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?lite=0.6&res=540&revisa`, { waitUntil: 'load', timeout: 180000 })
await page.waitForFunction(() => window.READY || window.FAILED, { timeout: 300000 })
const fallo = await page.evaluate(() => window.FAILED); if (fallo) { console.error(fallo); process.exit(2) }
await page.evaluate(() => { window.FK_REVISION = [] })
const DUR = await page.evaluate(() => window.DUR), desde = opt('--desde', 0), hasta = Math.min(DUR, opt('--hasta', DUR))
const OUT = path.join(ROOT, 'out'), CAP = path.join(OUT, 'revision'); fs.mkdirSync(CAP, { recursive: true }); for (const f of fs.readdirSync(CAP)) fs.unlinkSync(path.join(CAP, f))
const grupos = [], abiertos = new Map(); let n = 0, cap = 0
const t0 = Date.now()
for (let t = desde; t < hasta; t += 1 / FPS) {
  const jpg = await page.evaluate((v) => window.frame(v), t)
  const r = await page.evaluate(() => { const x = window.FK_REVISION ?? []; window.FK_REVISION = []; return x })
  const ahora = new Set()
  for (const p of r) {
    const k = p.nivel + p.msg; ahora.add(k)
    if (abiertos.has(k)) { abiertos.get(k).fin = +t.toFixed(2); continue }
    const g = { ...p, ini: +t.toFixed(2), fin: +t.toFixed(2), captura: null }
    if (cap < 40) { g.captura = `revision/${String(++cap).padStart(3, '0')}.jpg`; fs.writeFileSync(path.join(OUT, g.captura), Buffer.from(jpg, 'base64')) }
    abiertos.set(k, g); grupos.push(g)
  }
  for (const k of [...abiertos.keys()]) if (!ahora.has(k)) abiertos.delete(k)
  if (++n % 40 === 0) process.stdout.write(`\rrevisando ${Math.round((t - desde) / (hasta - desde) * 100)} %`)
}
await browser.close(); server.close()
const malos = grupos.filter((g) => g.nivel === '❌'), avisos = grupos.filter((g) => g.nivel !== '❌')
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`
const md = [`# Revisión visual (${n} cuadros, ${FPS} por segundo, ${((Date.now() - t0) / 1000).toFixed(0)} s)`, '',
  malos.length || avisos.length ? '' : '✅ Sin problemas: nadie atraviesa muros, la cámara no entra en objetos y los subtítulos no tapan caras.',
  ...grupos.map((g) => `- ${g.nivel} ${fmt(g.ini)}${g.fin > g.ini ? '–' + fmt(g.fin) : ''}: ${g.msg}${g.captura ? ` (${g.captura})` : ''}`)].join('\n')
fs.writeFileSync(path.join(OUT, 'revision_visual.md'), md + '\n')
fs.writeFileSync(path.join(OUT, 'revision_visual.json'), JSON.stringify({ cuadros: n, fps: FPS, desde, hasta, problemas: grupos }, null, 1))
if (cap) { const filas = Math.ceil(cap / 4); spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(CAP, '%03d.jpg'), '-vf', `scale=480:-1,tile=4x${filas}`, '-frames:v', '1', path.join(OUT, 'revision_visual.jpg')]) }
console.log(`\r${md}\n\n${malos.length} ❌, ${avisos.length} ⚠️ → out/revision_visual.md${cap ? ', out/revision_visual.jpg' : ''}`)
process.exit(malos.length ? 1 : 0)
