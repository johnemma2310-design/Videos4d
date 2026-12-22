"""Genera roblox-shorts/story.json del Capítulo 24 (DIJIMOS QUE EL ABUELO DEL FARO ESTABA LOCO… HASTA QUE APAGÓ LA LUZ) con el motor de cine.
Gancho: los niños se burlan del faro. Giro: la noche que el faro no se prende, Sticky se pierde en la niebla del lago; la luz
vuelve (el abuelo, con fiebre) y lo trae de vuelta. El abuelo la prende cada noche desde que su hijo no encontró el camino.
Uso: python roblox-shorts-personajes/hacer_cap24.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap24.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, TO, AB = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural", "es-CO-GonzaloNeural"
ST = "es-MX-JorgeNeural|sticky"
VOZ = {N1: {"speed": 1.3}, N: {}, TO: {"speed": 1.35}, AB: {"speed": 1.0}, ST: {"speed": 1.1}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("Dijimos que el abuelo del faro estaba loco… hasta que apagó la luz.", N1, 0.4, "misterio"),
     ("En este pueblo hay un lago. Y en el lago, un faro.", N, 0.35),
     ("Hace treinta años que no pasa ni un barco.", N, 0.35),
     ("Pero el abuelo Tomás lo prende todas las noches. A las siete en punto.", N, 0.4),
     ("¡Loco del faro! ¡Aquí no hay barcos!", TO, 0.3, "comico"),
     ("Y yo me reía con ellos. Todos nos reíamos.", N, 0.35),
     ("Él nunca contestaba. Solo subía las escaleras, despacio, y prendía la luz.", N, 0.5),
     ("Una tarde, Toño me apostó que no me atrevía a cruzar el lago en bote.", N, 0.35),
     ("Obvio que dije que sí. Para eso son los amigos.", N, 0.4),
     ("A mitad del lago, cayó la niebla.", N, 0.35, "misterio_suspenso"),
     ("Tan espesa que no me veía ni las manos.", N, 0.35),
     ("No sabía para dónde quedaba la orilla.", N, 0.35, "tension"),
     ("Y esa noche, por primera vez en treinta años, el faro no se prendió.", N, 0.5),
     ("¡Auxilio!", ST, 0.4),
     ("Nadie me oía. Remé en círculos. Tenía frío. Tenía miedo.", N, 0.5),
     ("Y de pronto, entre la niebla… una luz.", N, 0.5, "calido"),
     ("Remé hacia ella hasta que el bote chocó con el muelle.", N, 0.4),
     ("Arriba, en el faro, estaba el abuelo Tomás. Temblando de fiebre.", N, 0.4),
     ("Me quedé dormido, muchacho. Perdóname.", AB, 0.5),
     ("Esa noche supe por qué prendía la luz.", N, 0.4, "piano_triste_lluvia"),
     ("Hace treinta años, su hijo salió a pescar con niebla. Y no encontró el camino de vuelta.", N, 0.5),
     ("Desde entonces la prende cada noche. Por si alguien más se pierde.", N, 0.6),
     ("Al día siguiente subí con él. Y prendimos la luz juntos.", N, 0.4, "storytime_trap_inspirador"),
     ("Ahora, cuando el abuelo está cansado, la prendo yo.", N, 0.6),
     ("Y los niños del pueblo… ahora me dicen loco a mí.", N, 0.3, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap24", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap24_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "DIJIMOS QUE EL ABUELO DEL FARO ESTABA LOCO… HASTA QUE APAGÓ LA LUZ", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [70, 100]}', encoding="utf-8")
print(len(beats), "líneas")
