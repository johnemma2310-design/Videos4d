"""Genera roblox-shorts/story.json del Capítulo 13 (SI TIRAS COMIDA, EL TRAGÓN SE COME TU CASA!!!, terror urbano) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap13.js (una lista por línea, en el mismo orden). Reglas del CEO (2026-12-07): gancho en
el segundo 0 y corte seco sin despedida hablada (la última pista de música es None = silencio antes del remate).
Uso: python roblox-shorts-personajes/hacer_cap13.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.32
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, M, TI, CO = "es-MX-JorgeNeural", "es-ES-AlvaroNeural", "es-CO-SalomeNeural", "es-MX-DaliaNeural"
VOZ = {M: {"pitch": "-40%", "speed": 0.72}, TI: {"pitch": "+12%", "speed": 1.0}, CO: {"speed": 1.05}, N: {}}
# Cameo de la comunidad: [CAMEO GANADOR DE EL QUE TE LLAMA] = la cocinera de la fonda. El cartelito sale de la constante CAMEO
# de roblox-shorts/scenes/cap13.js: cuando el CEO elija el comentario, poner ahí el apodo y volver a renderizar.
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si tiras comida... algo se come tu casa.", N, 0.35, "misterio_suspenso"),
     ("Es más grande que la torre del reloj.", N, 0.25),
     ("Le dicen El Tragón.", N, 0.45),
     ("Tiene la panza transparente, y adentro se ve todo lo que se ha tragado: bicicletas, sofás, buzones...", N, 0.3),
     ("Huele las sobras desde el otro lado del cerro.", N, 0.3),
     ("Y cuando llega, abre la boca desde la barbilla hasta la panza.", N, 0.6),
     ("Por eso aquí nadie deja nada. Los platos se lamen. Los perros están gorditos.", N, 0.25, "comico"),
     ("Y la abuela Chela te sirve tres veces y te vigila hasta la última migaja.", N, 0.3),
     ("En la fonda, la cocinera grita:", N, 0.1),
     ("¡Plato limpio, casa segura!", CO, 0.45),
     ("Pero mi vecino Tito odia el brócoli.", N, 0.3, "misterio_suspenso"),
     ("Esa noche lo vi por la ventana: tiró su brócoli a la basura.", N, 0.8),
     ("A medianoche, el piso empezó a temblar.", N, 0.4, "tension"),
     ("Una sombra tapó la luna.", N, 0.4),
     ("Y la casa de Tito... se levantó del suelo.", N, 0.3),
     ("Se la tragó entera. Con el techo, la chimenea y el buzón.", N, 0.4),
     ("Tito y sus papás salieron rodando por la calle, en pijama. Llenos de baba, pero bien.", N, 0.6),
     ("Esa semana desaparecieron tres casas más. Y nadie había tirado nada.", N, 0.4),
     ("¡Yo solo tiré un brócoli!", TI, 0.6),
     ("Así que esa noche hice lo prohibido.", N, 0.3),
     ("Fui a la plaza y tiré mi sándwich a la basura. Completo.", N, 0.9),
     ("El suelo tembló. Y la boca bajó hasta mí.", N, 0.4),
     ("Me tragó.", N, 0.8),
     ("Adentro todo era tibio y verde... y ahí estaban las casas, enteras, con la luz prendida.", N, 0.4, "misterio"),
     ("Pero no había comida. Ni una migaja.", N, 0.5),
     ("No se comía las casas. Las guardaba. Seguía el olor de la comida tirada... y nunca encontraba nada.", N, 0.4, "piano_emotivo"),
     ("Tenía hambre desde hacía cien años.", N, 0.6),
     ("Y por la panza vi quién tiraba comida cada noche: Don Pancracio, el del restaurante, vaciando sus ollas en el río.", N, 0.6),
     ("Al día siguiente, el pueblo armó una mesa larguísima en la plaza.", N, 0.3, "calido"),
     ("Don Pancracio cocinó todas sus sobras... y El Tragón comió por primera vez.", N, 0.4),
     ("Escupió las casas, una por una. Un poco babosas, pero enteras.", N, 0.4),
     ("Ahora cenamos todos con él. Y Tito ya come brócoli.", N, 0.6),
     ("Pero anoche, El Tragón olió algo. Algo que alguien dejó en el plato.", N, 0.4, "misterio_suspenso"),
     ("Y se asomó... hacia aquí.", N, 0.9),
     ("¿Vas a terminar eso?", M, 0.25, None)]
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap13", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap13_mezcla.mp3"; tj = RS / "voice" / "timing.json"
T = json.loads(tj.read_text(encoding="utf-8-sig"))["lines"] if tj.exists() else []
if len(T) == len(L):
    act = [(q[3], 0.0 if i == 0 else T[i]["start"] - (0.5 if q[3] is None else 0)) for i, q in enumerate(L) if len(q) > 3]; fin = T[-1]["end"] + 0.5
    corte = [a for a in act if a[0] is None]; act = [a for a in act if a[0] is not None]
    cmd, f = ["ffmpeg", "-v", "error", "-y"], ""
    for i, (p, ini) in enumerate(act):
        ult = corte and i + 1 == len(act)
        fin_i = act[i + 1][1] + 0.6 if i + 1 < len(act) else (corte[0][1] if corte else fin); d = fin_i - ini; cmd += ["-stream_loop", "-1", "-i", str(MUS / f"{p}.mp3")]
        f += f"[{i}]atrim=0:{d:.2f},afade=t=in:st=0:d=0.7,afade=t=out:st={d - (0.12 if ult else 0.9):.2f}:d={0.12 if ult else 0.9},adelay={int(max(0, ini - 0.3) * 1000)}:all=1[m{i}];"
    f += "".join(f"[m{i}]" for i in range(len(act))) + f"amix=inputs={len(act)}:normalize=0,atrim=0:{fin:.2f}"
    subprocess.run(cmd + ["-filter_complex", f, "-b:a", "192k", str(MIX)], check=True); print("música:", [(p, round(s, 1)) for p, s in act])
story = {"title": "SI TIRAS COMIDA, EL TRAGÓN SE COME TU CASA!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [100, 125]}', encoding="utf-8")
print(len(beats), "líneas")
