"""Aplica las reglas de audio de Sticky 3D al motor roblox-shorts (v3.8) y prepara la biblioteca local.

Uso (desde stick3DD):  python tools/parche_roblox_shorts.py
Repetirlo después de cada actualización de la skill (la actualización copia template/ encima y borra estos cambios).
Es idempotente: si un cambio ya está, lo salta.

Qué hace:
1. audio/sfx-mix.mjs: todos los efectos entre -10 y -14 dB bajo el pico de la voz (antes impact -1, transition -7).
2. audio/soundtrack.mjs: la música queda 24 dB bajo la voz por defecto (antes 10).
3. audio/sfx-plan.mjs: registra los sonidos de la biblioteca local (audio/local/sfx/*.wav) con rol "kit" (-12 dB)
   para usarlos con d.sfx("nombre") o en beat.sfx.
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
    print(f"  música: {len(list(mus.glob('*.mp3')))} pistas a -14 LUFS en {mus.relative_to(ROOT)}")
    print(f"  efectos: {n} (verdes y amarillos) en {sfx.relative_to(ROOT)}; rojos excluidos: {', '.join(sorted(ROJOS))}")


if __name__ == "__main__":
    main()
