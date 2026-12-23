"""Genera roblox-shorts/story.json del Capítulo 25 (EN ESTE PUEBLO, TODO LO ROTO SE ARREGLA SOLO… MENOS UNA COSA) con el motor de cine.
Gancho: aquí nada se rompe para siempre, excepto una cosa. Sticky rompe de todo porque mañana estará nuevo; en un partido le grita a
Toño que no quiere volver a jugar con él. Todo el pueblo se arregla esa noche… menos Toño. La abuela Rosa: lo de afuera se arregla
solo; lo de adentro, con las manos. Sticky rompe su maceta, la pega él mismo y se la lleva a Toño. Corte seco: es lo único roto
del pueblo, y lo que más quiere.
Uso: python roblox-shorts-personajes/hacer_cap25.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap25.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, AB, TO = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural|abuela", "es-MX-DaliaNeural"
ST = "es-MX-JorgeNeural|sticky"
VOZ = {N1: {"speed": 1.3}, N: {}, AB: {"speed": 1.0}, TO: {"speed": 1.35}, ST: {"speed": 1.15}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("Aquí nada se rompe para siempre. Excepto una cosa. ¿Adivinas cuál?", N1, 0.4, "misterio"),
     ("En este pueblo, todo lo roto se arregla solo. ¿Cómo? Nadie sabe.", N, 0.3),
     ("Rompes una ventana, y a la mañana siguiente está nueva.", N, 0.3),
     ("Se cae una maceta, y los pedazos vuelven solitos a su lugar. Raro, ¿no?", N, 0.35),
     ("¿Y qué pasa en un pueblo así? Que nadie tiene cuidado. Y yo, menos.", N, 0.3, "comico"),
     ("Pateaba el balón contra las ventanas. ¿Para qué cuidarlas, si mañana estaban nuevas?", N, 0.3),
     ("Mi mejor amigo, Toño, siempre me decía: un día vas a romper algo de verdad.", N, 0.3),
     ("¿Algo de verdad? Yo me reía.", N, 0.4),
     ("Una tarde, en el partido, Toño metió un gol… en nuestra propia portería.", N, 0.3, "tension"),
     ("Perdimos. ¿Y yo qué hice? Le grité delante de todos.", N, 0.3),
     ("¡Eres el peor! ¡No quiero volver a jugar contigo nunca!", ST, 0.4),
     ("Total, mañana se arreglaba. ¿O no?", N, 0.45),
     ("Esa noche, el pueblo se arregló solo. La ventana. La maceta. El balón.", N, 0.4, "misterio_suspenso"),
     ("En la mañana fui a buscar a Toño. Toqué una vez. Dos veces.", N, 0.3),
     ("Y Toño no me abrió.", N, 0.4),
     ("Ni ese día. Ni el siguiente. ¿Qué se había roto?", N, 0.45, "piano_triste_lluvia"),
     ("Fui donde la abuela Rosa: noventa y dos años, y lo sabe todo.", N, 0.3),
     ("Aquí se arregla solo lo que se rompe por fuera, mijo.", AB, 0.3),
     ("¿Y lo que se rompe por dentro? Eso se arregla con las manos.", AB, 0.5),
     ("Esa noche rompí mi maceta a propósito. Y no dejé que se arreglara sola.", N, 0.35, "calido"),
     ("Recogí los cuatro pedazos y la pegué yo. Quedó toda torcida.", N, 0.35),
     ("Se la llevé a Toño, con una nota que decía: perdóname.", N, 0.4),
     ("¿Y Toño? Toño abrió la puerta.", N, 0.5, "storytime_trap_inspirador"),
     ("Ahora es la única cosa rota de todo el pueblo.", N, 0.35),
     ("Y es la que más quiero. ¿Tú qué arreglarías con tus manos?", N, 0.3, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap25", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap25_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, TODO LO ROTO SE ARREGLA SOLO… MENOS UNA COSA", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [65, 100]}', encoding="utf-8")
print(len(beats), "líneas")
