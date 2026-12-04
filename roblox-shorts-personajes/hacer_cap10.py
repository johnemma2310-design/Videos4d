"""Genera roblox-shorts/story.json del Capítulo 10 (NUNCA LE DIGAS LA HORA!!!, terror) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap10.js (una lista por línea, en el mismo orden). No se usa plan-scene.mjs.
Uso: python roblox-shorts-personajes/hacer_cap10.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.3 --speed 1.1
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Plantilla para los próximos capítulos de cine."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, R, LU = "es-MX-JorgeNeural", "es-ES-AlvaroNeural", "es-MX-DaliaNeural"
VOZ = {R: {"pitch": "-28%", "speed": 0.82}, LU: {"pitch": "+22%"}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí)
L = [("En este pueblo, nunca le digas la hora.", N, 0.45, "misterio_suspenso"),
     ("Todas las mañanas se agacha, y te pregunta lo mismo.", N, 0.35),
     ("¿Qué hora es?", R, 0.7),
     ("Y tú solo puedes hacer una cosa: sonreír... y seguir caminando.", N, 0.5),
     ("Porque la hora que le digas... es la hora en que viene por ti.", N, 0.7),
     ("Por eso aquí nadie usa reloj. El de la torre no tiene manecillas. Y el microondas está tapado con cinta.", N, 0.3),
     ("El único reloj del pueblo es el mío. Y lo llevo escondido en la manga.", N, 0.4),
     ("Luna, mi amiga de la escuela, era nueva en el pueblo. Y a ella... nadie le explicó la regla.", N, 0.35),
     ("Así que cuando él se agachó...", N, 0.3),
     ("¿Qué hora es?", R, 0.45),
     ("Luna miró mi manga.", N, 0.35),
     ("¡Son las ocho y cuarto!", LU, 0.7),
     ("Toda la calle se quedó callada. Y él... sonrió.", N, 0.8),
     ("Esa noche escondí a Luna en mi casa. Cerramos todo: la puerta, la ventana, las cortinas.", N, 0.4, "tension"),
     ("A las ocho y catorce, se apagaron las luces.", N, 0.6),
     ("A las ocho y quince... tocó la ventana. Con un solo dedo.", N, 0.7),
     ("Luna se levantó dormida. Y caminó hacia él.", N, 0.5),
     ("Entonces se abrió su pecho. Y adentro estaban todos los que algún día le contestaron.", N, 0.35),
     ("Quietos. Como un reloj parado.", N, 0.6),
     ("Corrí, y le grité:", N, 0.15),
     ("¡Te equivocaste de hora!", N, 0.5),
     ("Y él me lo preguntó en la cara.", N, 0.3),
     ("¿Qué hora es?", R, 0.6),
     ("Y yo le dije...", N, 0.4),
     ("Las veinticinco.", N, 0.8),
     ("Se quedó quieto. Buscó las veinticinco en su cara. Dio una vuelta. Dos vueltas. Y no estaban.", N, 0.5),
     ("Así que soltó a Luna... y se sentó a esperar.", N, 0.5, "piano_emotivo"),
     ("Lleva tres años ahí sentado, esperando una hora que no existe. En Navidad, hasta le ponemos luces.", N, 0.6),
     ("Pero anoche, mi reloj se trabó. Y marcó...", N, 1.1, "misterio_suspenso"),
     ("Ya es hora.", R, 0.8),
     ("Y tú... ¿a qué hora estás viendo esto? No. No la escribas.", N, 0.5),
     ("El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!", N, 0.8)]
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap10", **VOZ[q[1]]} for q in L]
beats[-1]["shots"] = [{"has": [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}]}]   # los revisa el QA

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap10_mezcla.mp3"; tj = RS / "voice" / "timing.json"
T = json.loads(tj.read_text(encoding="utf-8-sig"))["lines"] if tj.exists() else []
if len(T) == len(L):
    act = [(q[3], 0.0 if i == 0 else T[i]["start"]) for i, q in enumerate(L) if len(q) > 3]; fin = T[-1]["end"] + 3
    cmd, f = ["ffmpeg", "-v", "error", "-y"], ""
    for i, (p, ini) in enumerate(act):
        d = (act[i + 1][1] if i + 1 < len(act) else fin) - ini + 0.6; cmd += ["-stream_loop", "-1", "-i", str(MUS / f"{p}.mp3")]
        f += f"[{i}]atrim=0:{d:.2f},afade=t=in:st=0:d=0.7,afade=t=out:st={d - 0.9:.2f}:d=0.9,adelay={int(max(0, ini - 0.3) * 1000)}:all=1[m{i}];"
    f += "".join(f"[m{i}]" for i in range(len(act))) + f"amix=inputs={len(act)}:normalize=0,atrim=0:{fin:.2f}"
    subprocess.run(cmd + ["-filter_complex", f, "-b:a", "192k", str(MIX)], check=True); print("música:", [(p, round(s, 1)) for p, s in act])
story = {"title": "NUNCA LE DIGAS LA HORA!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [75, 150]}', encoding="utf-8")
print(len(beats), "líneas")
