"""Genera roblox-shorts/story.json del Capítulo 14 (SI TIRAS LAS LUCES DE NAVIDAD, VUELVEN POR TI!!!, terror navideño) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap14.js (una lista por línea, en el mismo orden). Reglas del CEO (2026-12-07): gancho en
el segundo 0 y corte seco sin despedida hablada (la última pista de música es None = silencio antes del remate).
Uso: python roblox-shorts-personajes/hacer_cap14.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.32
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, M, RE, LU = "es-MX-JorgeNeural", "es-ES-AlvaroNeural", "es-AR-TomasNeural", "es-MX-DaliaNeural"
VOZ = {M: {"pitch": "-30%", "speed": 0.78}, RE: {"speed": 1.1}, LU: {"pitch": "+15%", "speed": 1.05}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si tiras las luces de Navidad... vuelven por ti.", N, 0.35, "misterio_suspenso"),
     ("Todas. Las fundidas, las enredadas, las que ya no quieres.", N, 0.25),
     ("Se juntan en el basurero... y forman a El Enredo.", N, 0.45),
     ("Es más alto que la torre del reloj. Hecho de miles de cables. Y cada foquito es un ojo.", N, 0.3),
     ("Camina de techo en techo, y donde pisa, se va la luz.", N, 0.6),
     ("Por eso aquí nadie tira nada. Las luces se heredan, como los anillos.", N, 0.25, "comico"),
     ("La abuela Chela tiene unas de mil novecientos cincuenta... y cada foquito tiene nombre.", N, 0.3),
     ("Hasta los fundidos tienen su cajita.", N, 0.45),
     ("Pero Don Remigio, el de la ferretería, vende luces nuevas cada año.", N, 0.1),
     ("¡Llévese las nuevas! ¡Las viejas, a la basura!", RE, 0.45),
     ("Y mi amiga Lupita le hizo caso. Tiró las de su abuela.", N, 0.8, "misterio_suspenso"),
     ("Esa noche, todas las luces del pueblo parpadearon al mismo tiempo.", N, 0.3),
     ("Y se fue la luz.", N, 0.5, "tension"),
     ("Entre los techos se prendieron cientos de foquitos. Mirando.", N, 0.4),
     ("Unos cables bajaron por la casa de Lupita... y la amarraron entera, como un regalo.", N, 0.4),
     ("¡No puedo abrir la puerta!", LU, 0.6),
     ("Esa semana amarró cuatro casas más. Y todos juraban que no habían tirado nada.", N, 0.5),
     ("Así que hice lo prohibido.", N, 0.3),
     ("Agarré mis luces, las buenas, y las tiré al basurero.", N, 0.9),
     ("Se prendieron solas. Una por una.", N, 0.4),
     ("Y El Enredo se agachó hasta mí.", N, 0.4),
     ("Me enrolló con un cable... y me subió hasta su cara.", N, 0.8),
     ("Pero no me apretó. Me enseñó algo.", N, 0.4, "misterio"),
     ("Desde arriba se veía todo el pueblo. Las casas amarradas eran las únicas que estaban a oscuras.", N, 0.4),
     ("Doña Amparo, que vive sola. Los Pérez, que este año no tenían para luces. Y Lupita, sin las de su abuela.", N, 0.4, "piano_emotivo"),
     ("No las castigaba. Las abrazaba, para que nadie pasara la Navidad sin luz.", N, 0.6),
     ("Y en su pecho vi cientos de etiquetas: Ferretería Remigio. Él tiraba las luces viejas de todos, para vender nuevas.", N, 0.6),
     ("Al día siguiente, el pueblo llevó a El Enredo a la plaza.", N, 0.3, "calido"),
     ("Se enroscó, y se enroscó... y se volvió el árbol más grande que hemos tenido.", N, 0.4),
     ("Don Remigio ahora arregla luces viejas gratis. Y Lupita recuperó las de su abuela.", N, 0.4),
     ("Yo le puse mi tira en la punta.", N, 0.6),
     ("Pero anoche, alguien tiró una tira en el basurero de al lado.", N, 0.4, "misterio_suspenso"),
     ("Y el foco más alto del árbol... se giró hacia aquí.", N, 0.9),
     ("¿Esas todavía prenden?", M, 0.25, None)]
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap14", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap14_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "SI TIRAS LAS LUCES DE NAVIDAD, VUELVEN POR TI!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [100, 125]}', encoding="utf-8")
print(len(beats), "líneas")
