"""Aplica las reglas de audio de Sticky 3D al motor roblox-shorts (v3.8) y prepara la biblioteca local.

Uso (desde stick3DD):  python tools/parche_roblox_shorts.py
Repetirlo después de cada actualización de la skill (la actualización copia template/ encima y borra estos cambios).
Es idempotente: si un cambio ya está, lo salta.

Qué hace:
1. audio/sfx-mix.mjs: todos los efectos entre -10 y -14 dB bajo el pico de la voz (antes impact -1, transition -7).
2. audio/soundtrack.mjs: la música queda 24 dB bajo la voz por defecto (antes 10).
3. audio/sfx-plan.mjs: registra los sonidos de la biblioteca local (audio/local/sfx/*.wav) con rol "kit" (-12 dB)
   para usarlos con d.sfx("nombre") o en beat.sfx.
13. render.mjs corre tools/qa_check.py al terminar cada video completo (QA obligatorio antes de publicar).
14. plan-scene.mjs: las piezas de pantalla respetan su "owner" (antes se dibujaban sobre el personaje principal de la toma).
16. director.js: "sfx_gain" en una toma ajusta el volumen de su efecto (p. ej. -12 para una sirena continua, que con el
    nivel por pico sonaba más fuerte que la voz).
15. director.js: noche más clara, estilo Gelo (el filtro de noche baja de 0.8 a 0.45; la plaza de noche quedaba casi negra).
4. Copia la biblioteca: música de assets/musica -> audio/local/musica (normalizada a -14 LUFS) y efectos 🟢/🟡 de
   assets/sfx_drive -> audio/local/sfx (wav, pico a -1 dBFS). Los 🔴 del catálogo no se copian.
"""
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"
ROJOS = {"alerta_twitch", "among_us", "doraemon_notificacion", "illuminati", "spiderman3_meme", "taco_bell"}


def parche(rel, viejo, nuevo, marca):
    p = RS / rel
    s = p.read_text(encoding="utf-8")
    if marca in s:
        print(f"  ya estaba: {rel}")
        return
    if viejo not in s:
        raise SystemExit(f"no encuentro el punto a cambiar en {rel}; la skill cambió: revisar a mano")
    p.write_text(s.replace(viejo, nuevo, 1), encoding="utf-8")
    print(f"  aplicado: {rel}")


def main():
    if not (RS / "render.mjs").exists():
        raise SystemExit("no existe roblox-shorts/: instala primero la skill")
    print("1-3. motor de audio")
    parche("audio/sfx-mix.mjs",
           "const ROLE_DB = { impact: -1, transition: -7, soft: -10, kit: -12, subtle: -15 }",
           "const ROLE_DB = { impact: -10, transition: -12, soft: -12, kit: -12, subtle: -14 }   // stick3DD: efectos y memes 10-14 dB bajo la voz",
           "stick3DD: efectos y memes")
    parche("audio/soundtrack.mjs",
           "(typeof S.music === 'number' ? S.music : voice ? -10 : 0)",
           "(typeof S.music === 'number' ? S.music : voice ? -24 : 0) /* stick3DD: música 22-26 dB bajo la voz */",
           "stick3DD: música 22-26")
    parche("audio/sfx-plan.mjs",
           "const RANK = { impact: 4, transition: 3, soft: 2, kit: 1.5, subtle: 1 }",
           """// stick3DD: la biblioteca local (audio/local/sfx/*.wav) también se puede pedir por nombre, con rol "kit" (-12 dB)
const LOCAL = path.join(path.dirname(fileURLToPath(import.meta.url)), 'local', 'sfx')
if (fs.existsSync(LOCAL)) for (const f of fs.readdirSync(LOCAL)) if (f.endsWith('.wav')) SOUNDS[f.slice(0, -4)] ??= [path.join('..', 'local', 'sfx', f), 'kit']
const RANK = { impact: 4, transition: 3, soft: 2, kit: 1.5, subtle: 1 }""",
           "stick3DD: la biblioteca local")
    parche("voice.mjs",
           "const text = clean(beat.line), voice = beat.voice || main",
           "const text = clean(beat.line), voice = beat.voice || main, speed = beat.speed ?? SPEED0   // stick3DD: velocidad por línea (el cierre de 3.5 s)",
           "stick3DD: velocidad por línea")
    parche("voice.mjs",
           "const lines = [], parts = []; let t = 0",
           "const lines = [], parts = []; let t = 0; const SPEED0 = speed",
           "const SPEED0 = speed")
    print("5. calle sin árboles frente al lugar de la historia")
    parche("lib/blocky/director.js",
           "      globalThis.FK_WORLDMAP = () => worldMap(S, SPOT)",
           """      // stick3DD: ningún árbol de la calle a menos de 26 studs de donde actúan los personajes (las ramas tapaban a Sticky)
      if (S.C) { S.C.root.updateMatrixWorld(true); const v = new T.Vector3(); for (const q of Object.values(SPOT)) if (q.city) S.C.root.traverse((o) => { if (!o.userData.tree && !o.userData.photoTree) return; o.getWorldPosition(v); if (Math.abs(v.x - q.x) < 26 && Math.abs(v.z - q.z) < 26) o.visible = false }) }
      globalThis.FK_WORLDMAP = () => worldMap(S, SPOT)""",
           "stick3DD: ningún árbol de la calle")
    print("6. edificio hotel (vestíbulo con recepción, habitación 404 y baño)")
    parche("lib/blocky/building.js",
           "  diner: { layout: 'hall', main: 'diner', side: ['kitchen'],",
           "  hotel: { layout: 'hall', main: 'reception:lobby', side: ['bedroom:room 404', 'bathroom'], facade: ['#7a3b2e', '#e8d9c0'], roof: 'flat', sign: 'HOTEL' },   // stick3DD: Capítulo 3\n"
           "  diner: { layout: 'hall', main: 'diner', side: ['kitchen'],",
           "stick3DD: Capítulo 3")
    print("7. story.json acepta por nombre los SFX reales de la biblioteca local en \"sfx\" de cada toma")
    parche("plan-scene.mjs",
           "const SFX_NAMES = ['whoosh', 'whoosh2', 'swoosh', 'click', 'tick', 'pop', 'ting', 'camera', 'snap', 'break', 'hit', 'drop']",
           "const SFX_NAMES = ['whoosh', 'whoosh2', 'swoosh', 'click', 'tick', 'pop', 'ting', 'camera', 'snap', 'break', 'hit', 'drop']\n"
           "{ const L = path.join(ROOT, 'audio', 'local', 'sfx'); if (fs.existsSync(L)) for (const f of fs.readdirSync(L)) if (f.endsWith('.wav') && !SFX_NAMES.includes(f.slice(0, -4))) SFX_NAMES.push(f.slice(0, -4)) }   // stick3DD: SFX reales de audio/local/sfx (copiados de assets/sfx y assets/sfx_drive)",
           "stick3DD: SFX reales de audio/local/sfx")
    print("8. \"scenery\": true en un has = decorado que se ve pero la cámara no persigue")
    parche("plan-scene.mjs",
           "S.named = [...new Set(thingsIn(s, '').map((t) => t.word))]",
           "S.named = [...new Set(thingsIn(s, '').filter((t) => !t.opts?.scenery).map((t) => t.word))]   /* stick3DD: scenery = decorado */",
           "stick3DD: scenery = decorado")
    print("9. los SFX pedidos por nombre en story.json ganan a los automáticos (pop, whoosh) si caen juntos")
    parche("audio/sfx-plan.mjs",
           "const RANK = { impact: 4, transition: 3, soft: 2, kit: 1.5, subtle: 1 }",
           "const RANK = { impact: 4, transition: 3, soft: 2, kit: 5, subtle: 1 }   // stick3DD: kit = SFX reales pedidos por el guion, nunca descartados",
           "stick3DD: kit = SFX reales pedidos")
    print("10. cámara calmada: el zoom, deslizamiento, giro e inclinación de cada plano siguen a taste.camera.push")
    parche("lib/blocky/direct.js",
           "        fov = fov / (1 + zoom * e)",
           "        const CK = globalThis.FK_STYLE?.push ?? 1   // stick3DD: cámara calmada (push < 1 = menos zoom, deslizamiento y giro; < 0.6 = sin inclinación)\n"
           "        fov = fov / (1 + zoom * CK * e)",
           "stick3DD: cámara calmada")
    parche("lib/blocky/direct.js",
           "        pos = [pos[0] + px * tr, pos[1] + lift, pos[2] + pz * tr]; look = [look[0] + px * tr * 0.6, look[1], look[2] + pz * tr * 0.6]\n"
           "        const dutch = h(5) < 0.4 ? flip * (4 + 4 * h(6)) : 0\n"
           "        roll = (dutch + flip * (1 + 2.5 * h(7)) * e) * Math.PI / 180 }",
           "        pos = [pos[0] + px * tr * CK, pos[1] + lift * CK, pos[2] + pz * tr * CK]; look = [look[0] + px * tr * 0.6 * CK, look[1], look[2] + pz * tr * 0.6 * CK]\n"
           "        const dutch = CK >= 0.6 && h(5) < 0.4 ? flip * (4 + 4 * h(6)) : 0   // stick3DD: sin inclinación holandesa en cámara calmada\n"
           "        roll = (dutch + flip * (1 + 2.5 * h(7)) * e * CK) * Math.PI / 180 }",
           "sin inclinación holandesa en cámara calmada")
    print("11. subtítulos seguros: el texto se achica para dejar 12 % libre a cada lado (nunca toca los bordes)")
    parche("lib/blocky/direct.js",
           "const size = Math.round(W * 0.085 * Math.min(1.4, Math.max(0.5, cs.size ?? 1))), text = parts.map((q) => q.text).join(' '); ctx.font = `${size}px \"Lilita One\", Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'",
           "let size = Math.round(W * 0.085 * Math.min(1.4, Math.max(0.5, cs.size ?? 1))), text = parts.map((q) => q.text).join(' '); ctx.font = `${size}px \"Lilita One\", Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'\n"
           "      { const lim = W * (1 - 2 * (cs.margin ?? 0.12)), tw0 = ctx.measureText(text).width + size * 0.25; if (tw0 > lim) { size = Math.floor(size * lim / tw0); ctx.font = `${size}px \"Lilita One\", Montserrat` } }   // stick3DD: margen seguro",
           "stick3DD: margen seguro")
    print("12. tono de voz por línea (\"pitch\": \"-20%\" en un beat; voz gratis)")
    parche("voice.mjs",
           "async function freeTts(text, voice, speed = 1) {",
           "async function freeTts(text, voice, speed = 1, pitch = null) {   // stick3DD: tono por línea",
           "stick3DD: tono por línea")
    parche("voice.mjs",
           "await tts.toStream(text, rate)",
           "await tts.toStream(text, pitch ? { ...(rate ?? {}), pitch } : rate)",
           "pitch ? { ...(rate ?? {}), pitch } : rate")
    parche("voice.mjs",
           ".update([p, process.env.FISH_MODEL || '', voice, speed, spoken].join('|'))",
           ".update([p, process.env.FISH_MODEL || '', voice, speed, spoken].concat(beat.pitch ? [beat.pitch] : []).join('|'))",
           "concat(beat.pitch ? [beat.pitch] : [])")
    parche("voice.mjs",
           "await TTS[p](spoken, voice, speed)",
           "await TTS[p](spoken, voice, speed, beat.pitch)",
           "TTS[p](spoken, voice, speed, beat.pitch)")
    print("13. QA obligatorio: al terminar cada video corre tools/qa_check.py (qa_frames/<escena>/)")
    parche("render.mjs",
           "\\nThe video is here: ${outFile}`) }",
           "\\nThe video is here: ${outFile}`)\n"
           "        if (until >= DUR - 0.01) try { const qa = path.join(ROOT, '..', 'tools', 'qa_check.py'); if (fs.existsSync(qa)) spawnSync(process.platform === 'win32' ? 'python' : 'python3', [qa, outFile, '--story', path.join(ROOT, 'story.json'), '--name', String(story.beats?.[0]?.scene ?? path.basename(outFile, '.mp4'))], { stdio: 'inherit' }) } catch (e) { console.log('QA no se pudo correr: ' + e.message) }   // stick3DD: QA obligatorio\n"
           "      }",
           "stick3DD: QA obligatorio")
    print("14. las piezas de pantalla (once) respetan su \"owner\" (el número de cada quien sobre su propia cabeza)")
    parche("plan-scene.mjs",
           "...here.filter((t) => t.once).map((t) => ({ ...t, owner }))]",
           "...here.filter((t) => t.once).map((t) => ({ ...t, owner: t.opts?.owner ?? owner /* stick3DD: owner de pantalla */ }))]",
           "stick3DD: owner de pantalla")
    print("15. noche más clara (filtro de noche 0.45 en vez de 0.8)")
    parche("lib/blocky/director.js",
           "env.state.tone = 'night'; env.state.toneAmount = 0.8 }",
           "env.state.tone = 'night'; env.state.toneAmount = 0.45 /* stick3DD: noche clara */ }",
           "stick3DD: noche clara")
    print("16. \"sfx_gain\" por toma (efectos continuos más bajos)")
    parche("lib/blocky/director.js",
           "d.sfx(sh.sfx, d.t0 + 0.04, { gain: sh.sfx === 'hit' || sh.sfx === 'snap' ? 0 : -2 })",
           "d.sfx(sh.sfx, d.t0 + 0.04, { gain: sh.sfx_gain ?? (sh.sfx === 'hit' || sh.sfx === 'snap' ? 0 : -2) /* stick3DD: sfx_gain */ })",
           "stick3DD: sfx_gain")
    parche("plan-scene.mjs",
           "        if (S.sfx && !SFX_NAMES.includes(S.sfx)) fail(",
           "        if (s.sfx_gain != null) S.sfx_gain = s.sfx_gain   // stick3DD: sfx_gain plan\n        if (S.sfx && !SFX_NAMES.includes(S.sfx)) fail(",
           "stick3DD: sfx_gain plan")
    print("17. personajes gigantes (look.scale hasta 2.2)")
    parche("character.mjs",
           "if (L.scale != null && !(L.scale >= 0.4 && L.scale <= 1.4)) bad.push(",
           "if (L.scale != null && !(L.scale >= 0.4 && L.scale <= 2.2 /* stick3DD: gigantes */)) bad.push(",
           "stick3DD: gigantes")
    print("18. pares de cara \"Ojos+boca\" aceptados al revisar el plan (bostezo, ojeras)")
    parche("plan-check.mjs",
           "if (!MOODS.has(f)) errors.push(",
           "if (!MOODS.has(f) && !String(f).includes('+') /* stick3DD: pares de cara */) errors.push(",
           "stick3DD: pares de cara")
    print("19. plaza de noche sin banderines (tapaban a los personajes altos)")
    parche("lib/blocky/places.js",
           "for (const z of [16, 2, -22]) { const cols",
           "for (const z of TH.lit ? [] /* stick3DD: plaza de noche */ : [16, 2, -22]) { const cols",
           "stick3DD: plaza de noche")
    print("20. sin entrada caminando automática (tapaba el gesto de la primera toma de cada lugar)")
    parche("lib/blocky/direct.js",
           "if (fresh && raw < W) {",
           "if (fresh && raw < W && false /* stick3DD: sin entrada automática */) {",
           "stick3DD: sin entrada automática")
    print("21. \"talk\" explícito mueve la boca aunque la frase no lleve comillas")
    parche("plan-scene.mjs",
           "      if (DIRECTED && s.talk === undefined) { delete S.vo;",
           "      if (!DIRECTED && s.talk && who.includes(s.talk)) S.talk = s.talk /* stick3DD: talk explícito */; if (DIRECTED && s.talk === undefined) { delete S.vo;",
           "stick3DD: talk explícito")
    print("22. altura del globo ??? (\"up\") para que no tape la cara en planos medios")
    parche("custom/question-marks.js", "text = '???' })", "text = '???', up = 150 /* stick3DD: altura */ })", "stick3DD: altura")
    parche("custom/question-marks.js", "at[1] - 150 * s", "at[1] - (up /* stick3DD: up */) * s", "stick3DD: up")
    print("4. biblioteca local")
    mus, sfx = RS / "audio" / "local" / "musica", RS / "audio" / "local" / "sfx"
    mus.mkdir(parents=True, exist_ok=True); sfx.mkdir(parents=True, exist_ok=True)
    for f in sorted((ROOT / "assets" / "musica").iterdir()):
        if f.suffix.lower() in (".mp3", ".wav", ".m4a"):
            dst = mus / (f.stem + ".mp3")
            if not dst.exists():
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                                "-ar", "44100", "-b:a", "192k", str(dst)], check=True)
    n = 0
    for f in sorted((ROOT / "assets" / "sfx_drive").iterdir()):
        if f.stem in ROJOS or f.suffix.lower() not in (".mp3", ".wav", ".m4a"):
            continue
        dst = sfx / (f.stem + ".wav")
        if not dst.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-ac", "2", "-ar", "44100",
                            "-af", "silenceremove=start_periods=1:start_threshold=-50dB,alimiter=limit=0.89", str(dst)], check=True)
        n += 1
    # efectos propios de assets/sfx (campana, pasos, puerta, portazo, golpe, boom_grave...): los mismos nombres del catálogo.
    # pop y whoosh ya existen en el kit de la skill (ganan los del kit).
    for f in sorted((ROOT / "assets" / "sfx").iterdir()):
        if f.suffix.lower() not in (".mp3", ".wav") or f.stem in ("pop", "whoosh"):
            continue
        dst = sfx / (f.stem + ".wav")
        if not dst.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-ac", "2", "-ar", "44100",
                            "-af", "silenceremove=start_periods=1:start_threshold=-50dB,alimiter=limit=0.89", str(dst)], check=True)
        n += 1
    print(f"  música: {len(list(mus.glob('*.mp3')))} pistas a -14 LUFS en {mus.relative_to(ROOT)}")
    print(f"  efectos: {n} (verdes y amarillos) en {sfx.relative_to(ROOT)}; rojos excluidos: {', '.join(sorted(ROJOS))}")


def look_pro():
    """17. Look nuevo 3D (John, 28 dic 2026): Classic({ pro: true }) con ropa de tela, costuras, cuadros y botas.
    Los cambios viven en tools/look_pro_classic.json (pares [antes, después]) porque lib/ no se sube al repo."""
    import json
    for viejo, nuevo in json.loads((ROOT / "tools" / "look_pro_classic.json").read_text(encoding="utf-8")):
        parche("lib/blocky/classic.js", viejo, nuevo, nuevo)


if __name__ == "__main__":
    main()
    look_pro()
