"""Genera roblox-shorts/story.json del Capítulo 16 (EN ESTE PUEBLO, SI TOCAS EL AGUA DEL LAGO, EL TAPÓN SALE A DEVOLVERTE TU BASURA!!!)
con el motor de cine. Las tomas están en roblox-shorts/scenes/cap16.js (una lista por línea, en el mismo orden). Reglas del CEO (2026-12-07):
gancho en el segundo 0 y corte seco sin despedida hablada (la última pista de música es None = silencio antes del remate).
Uso: python roblox-shorts-personajes/hacer_cap16.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.32
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, RI, AL, TA = "es-MX-JorgeNeural", "es-CL-LorenzoNeural", "es-AR-ElenaNeural", "es-MX-JorgeNeural|tapon"
VOZ = {RI: {"speed": 0.9}, AL: {"speed": 1.05}, TA: {"pitch": "-30%", "speed": 0.78}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si tocas el agua del lago... El Tapón sale a devolverte tu basura.", N, 0.35, "misterio_suspenso"),
     ("Es un gigante hecho de todo lo que el pueblo tiró al lago en cincuenta años.", N, 0.25),
     ("Pelo mojado, latas, llantas, guantes de hule... y una coladera oxidada por cara.", N, 0.45),
     ("Primero te escupe tu basura en los pies. Después te jala al fondo.", N, 0.6),
     ("Por eso aquí nadie toca el agua. Ni con un palito.", N, 0.25, "comico"),
     ("Los niños aprenden a nadar en la arena. Y los patos del lago usan botas de hule.", N, 0.3),
     ("Pero eso sí: todos siguen tirando cosas al lago. Desde el muelle, sin mirar.", N, 0.1, "misterio"),
     ("Sobre todo Don Rigo, el pescador.", N, 0.2),
     ("¡El lago es enorme! ¿Quién se va a dar cuenta?", RI, 0.8),
     ("Una tarde se le cayó su anzuelo de la suerte... y metió la mano para sacarlo.", N, 0.3, "misterio_suspenso"),
     ("Solo un dedo.", N, 0.6),
     ("El lago hizo un ruido, como una tina destapándose.", N, 0.4),
     ("Y salió El Tapón, chorreando lodo, con cien ojos de muñecos perdidos.", N, 0.5, "tension"),
     ("Le escupió en los pies todas sus latas. Una por una.", N, 0.4),
     ("Luego lo enredó con su pelo mojado... y se lo llevó al fondo.", N, 0.6),
     ("Esa semana se llevó a cuatro más. Todos habían tocado el agua... y todos tiraban cosas.", N, 0.4, "misterio_suspenso"),
     ("¡Nadie se acerque al lago! ¡Ni a los charcos!", AL, 0.5),
     ("Pero algo no cuadraba. Así que hice lo prohibido.", N, 0.3),
     ("Metí la mano entera al lago.", N, 0.9, "tension"),
     ("El agua burbujeó. Un guante de hule gigante me tomó de la muñeca...", N, 0.3),
     ("y me jaló hacia abajo.", N, 0.8),
     ("Pero no me ahogué. Abajo había una burbuja de aire enorme.", N, 0.4, "misterio"),
     ("Y ahí estaban Don Rigo y los demás... sentados, separando basura.", N, 0.4),
     ("Nos trajo para que viéramos todo lo que tiramos.", RI, 0.5),
     ("El Tapón no era un monstruo del lago. Era el lago... ahogándose.", N, 0.5, "piano_emotivo"),
     ("Por la regla, nadie lo había limpiado en cincuenta años. Solo le seguían tirando cosas.", N, 0.4),
     ("Nos jalaba porque el agua era la única forma de pedirnos ayuda.", N, 0.6),
     ("Al día siguiente, todo el pueblo se metió al lago. Con guantes, redes y bolsas.", N, 0.3, "calido"),
     ("Con cada lata que sacábamos, El Tapón se hacía más chiquito... hasta quedar del tamaño de un patito.", N, 0.4),
     ("Ahora vive en la fuente de la plaza. Y Don Rigo ya no pesca peces: pesca botellas.", N, 0.6, "comico"),
     ("Pero anoche, mientras me lavaba los dientes... el lavabo hizo el mismo ruido.", N, 0.4, "misterio_suspenso"),
     ("De la coladera salió un dedo de hule... con la envoltura de chicle que tiré ayer.", N, 0.9),
     ("Se te cayó esto.", TA, 0.25, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap16", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap16_mezcla.mp3"; tj = RS / "voice" / "timing.json"
T = json.loads(tj.read_text(encoding="utf-8-sig"))["lines"] if tj.exists() else []
if len(T) == len(L):
    act = [(q[3], 0.0 if i == 0 else T[i]["start"] - (0.85 if q[3] is None else 0)) for i, q in enumerate(L) if len(q) > 3]; fin = T[-1]["end"] + 0.5
    corte = [a for a in act if a[0] is None]; act = [a for a in act if a[0] is not None]
    cmd, f = ["ffmpeg", "-v", "error", "-y"], ""
    for i, (p, ini) in enumerate(act):
        ult = corte and i + 1 == len(act)
        fin_i = act[i + 1][1] + 0.6 if i + 1 < len(act) else (corte[0][1] if corte else fin); d = fin_i - ini; cmd += ["-stream_loop", "-1", "-i", str(MUS / f"{p}.mp3")]
        f += f"[{i}]atrim=0:{d:.2f},afade=t=in:st=0:d=0.7,afade=t=out:st={d - (0.12 if ult else 0.9):.2f}:d={0.12 if ult else 0.9},adelay={int(max(0, ini - 0.3) * 1000)}:all=1[m{i}];"
    f += "".join(f"[m{i}]" for i in range(len(act))) + f"amix=inputs={len(act)}:normalize=0,atrim=0:{fin:.2f}"
    subprocess.run(cmd + ["-filter_complex", f, "-b:a", "192k", str(MIX)], check=True); print("música:", [(p, round(s, 1)) for p, s in act])
story = {"title": "EN ESTE PUEBLO, SI TOCAS EL AGUA DEL LAGO, EL TAPÓN SALE A DEVOLVERTE TU BASURA!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [100, 130]}', encoding="utf-8")
print(len(beats), "líneas")
