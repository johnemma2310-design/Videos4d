"""Genera roblox-shorts/story.json del Capítulo 10 (NUNCA LE DIGAS LA HORA!!!, terror) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap10.js (una lista por línea, en el mismo orden). No se usa plan-scene.mjs.
Uso: python roblox-shorts-personajes/hacer_cap10.py; cd roblox-shorts; node voice.mjs make --provider free ...; node render.mjs stills"""
import json, pathlib
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, R = "es-MX-JorgeNeural", "es-ES-AlvaroNeural"
# Por ahora solo la apertura (escena de prueba); el resto del guion está en docs/guiones/capitulo10.md
L = [("En este pueblo, nunca le digas la hora.", N, 0.45),
     ("Todas las mañanas se agacha, y te pregunta lo mismo.", N, 0.35),
     ("¿Qué hora es?", R, 0.7),
     ("Y tú solo puedes hacer una cosa: sonreír... y seguir caminando.", N, 0.5),
     ("Porque la hora que le digas... es la hora en que viene por ti.", N, 1.2)]
beats = [{"line": t, "voice": v, "pause": p, "style": "town", "scene": "cap10", **({"pitch": "-28%", "speed": 0.82} if v == R else {})} for t, v, p in L]
story = {"title": "NUNCA LE DIGAS LA HORA!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": "audio/local/musica/misterio_suspenso.mp3", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(beats), "líneas")
