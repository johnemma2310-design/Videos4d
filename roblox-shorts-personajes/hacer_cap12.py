"""Genera roblox-shorts/story.json del Capítulo 12 (NUNCA DIGAS TU NOMBRE DESPUÉS DE LAS 9!!!, terror urbano) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap12.js (una lista por línea, en el mismo orden). Reglas del CEO (2026-12-07): gancho en
el segundo 0, corte seco sin despedida hablada (la última pista de música es None = silencio antes del remate).
Uso: python roblox-shorts-personajes/hacer_cap12.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.25 --speed 1.25
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, M, LU, SE, MA = "es-MX-JorgeNeural", "es-ES-AlvaroNeural", "es-CO-SalomeNeural", "es-CO-GonzaloNeural", "es-MX-DaliaNeural"
VOZ = {M: {"pitch": "-32%", "speed": 0.8}, LU: {"pitch": "+8%", "speed": 1.0}, SE: {"speed": 1.05}, MA: {"pitch": "-14%", "speed": 0.82}, N: {}}
# Cameo de la comunidad: [CAMEO GANADOR DE EL RELOJERO]. El cartelito sobre el sereno sale de la constante CAMEO de
# roblox-shorts/scenes/cap12.js: cuando el CEO elija el comentario, poner ahí el apodo y volver a renderizar. Aquí solo se anota.
CAMEO = ""
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, después de las nueve... nunca digas tu nombre.", N, 0.35, "misterio_suspenso"),
     ("Porque algo en la calle colecciona nombres.", N, 0.25),
     ("Le dicen El Que Te Llama.", N, 0.45),
     ("Su abrigo está lleno de etiquetas, y cada una es el nombre de alguien.", N, 0.3),
     ("Si dices el tuyo, lo escucha... y lo cose a su abrigo.", N, 0.3),
     ("Y desde ese momento, nadie recuerda cómo te llamas. Ni tú.", N, 0.6),
     ("Por eso, de noche, aquí todos usan apodos. El panadero es Bigote. La maestra es Tiza.", N, 0.25, "comico"),
     ("Y el bebé de la casa azul se llama Bolita.", N, 0.3),
     ("A las nueve, el sereno pasa gritando:", N, 0.1),
     ("¡Apodos, apodos! ¡Ya son las nueve!", SE, 0.45),
     ("Esa noche, mi amiga Luna se quedó a dormir en mi casa.", N, 0.25, "misterio_suspenso"),
     ("Le dije: buenas noches, Luna.", N, 0.3),
     ("Y el reloj de la plaza... ya había dado las nueve.", N, 0.8, "tension"),
     ("Alguien tocó la ventana.", N, 0.5),
     ("Hija... ¿cómo te llamas?", MA, 0.45),
     ("Le tapé la boca a Luna y grité:", N, 0.1),
     ("¡Se llama Pecas!", N, 0.5),
     ("La voz se calló. Pero en el vidrio, una aguja empezó a escribir.", N, 0.35),
     ("Una ele. Una u. Una ene...", N, 0.5),
     ("Ya la tenía. Por lo que yo dije.", N, 0.55),
     ("En la mañana, su nombre ya no estaba en su cuaderno. Ni en su mochila.", N, 0.35),
     ("Sticky... ¿cómo me llamo?", LU, 0.8),
     ("Esa noche salí a la calle. Y a las nueve en punto, dije mi nombre. El de verdad.", N, 0.7),
     ("Llegó sin hacer ruido. Sus agujas me tocaron la bufanda.", N, 0.35),
     ("Y vi su abrigo de cerca: cientos de nombres... y una etiqueta en blanco, en el pecho.", N, 0.45),
     ("Era la suya. Había olvidado su propio nombre, y lo buscaba entre los de todos.", N, 0.5, "piano_emotivo"),
     ("No necesitas un nombre. Necesitas que alguien te llame.", N, 0.35),
     ("Desde hoy te digo... Abrigo.", N, 0.7),
     ("Las etiquetas se soltaron y volaron a sus casas, como pájaros de papel.", N, 0.3, "calido"),
     ("¡Me llamo Luna!", LU, 0.4),
     ("Ahora, a las nueve, todo el pueblo le dice: buenas noches, Abrigo.", N, 0.6),
     ("Pero anoche vi una etiqueta nueva en su abrigo.", N, 0.35, "misterio_suspenso"),
     ("Seguía en blanco. Y me miró a mí... y luego, hacia aquí.", N, 0.9),
     ("¿Y tú... cómo te llamas?", M, 0.25, None)]
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap12", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap12_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "NUNCA DIGAS TU NOMBRE DESPUÉS DE LAS 9!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "cameo": CAMEO, "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [95, 118]}', encoding="utf-8")
print(len(beats), "líneas")
