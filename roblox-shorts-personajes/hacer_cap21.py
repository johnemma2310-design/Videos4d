"""Genera roblox-shorts/story.json del Capítulo 21 (EN ESTE PUEBLO, SI TE CHISTAN TE DUERMES… MENOS YO!!!) con el motor de cine.
Fórmula: tendencia "todos… menos yo" (HUSS / Hush) + regla de GELO (algo que todos hacen sin pensar) + giro de culpa como El Relojero
y el Cap. 20: la bibliotecaria que duerme al pueblo le chistaba a Sticky, cuya trompeta nocturna no dejaba dormir al hermanito de Mía.
Uso: python roblox-shorts-personajes/hacer_cap21.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap21.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, MIA = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural"
VOZ = {N1: {"speed": 1.35}, N: {}, MIA: {"speed": 1.25}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si alguien te chista, te quedas dormido al instante.", N1, 0.3, "comico"),
     ("El cartero se durmió encima de su bicicleta.", N, 0.35),
     ("El panadero, con la cara en la masa.", N, 0.35),
     ("Y el alcalde se duerme en cada discurso, porque su esposa lo chista desde la primera fila.", N, 0.5),
     ("Pero a quien todos le temen es a Doña Ofelia, la bibliotecaria.", N, 0.4, "misterio"),
     ("Nunca habla. Solo se pone un dedo en los labios, y chista.", N, 0.4),
     ("Ha dormido a todo el pueblo. Menos a mí.", N, 0.6),
     ("Un día me chistó en plena clase. Todos cayeron dormidos, y yo seguí despierto.", N, 0.5, "tension"),
     ("Nadie sabía por qué. Ni yo.", N, 0.5),
     ("Hasta que Mía, la chica nueva, me quitó un audífono.", N, 0.3),
     ("¿Cómo la vas a oír, si traes audífonos todo el día?", MIA, 0.4),
     ("Tenía razón. Nunca me los quitaba. Ni para dormir.", N, 0.6),
     ("Esa noche, Mía me llevó a la biblioteca.", N, 0.4, "misterio_suspenso"),
     ("Doña Ofelia estaba adentro, meciendo una cuna.", N, 0.4),
     ("Era la abuela de Mía. Y en la cuna estaba su hermanito.", N, 0.4),
     ("Llevaba semanas sin dormir, porque cada noche lo despertaba un ruido horrible.", N, 0.5),
     ("Mía me enseñó un video en su celular.", N, 0.4, "tension"),
     ("Una trompeta desafinada, a medianoche, en mi ventana.", N, 0.8),
     ("Era yo. Tocando con los audífonos puestos, sin escucharme.", N, 0.6, "triste"),
     ("Doña Ofelia no le chistaba al pueblo. Me chistaba a mí.", N, 0.5),
     ("Y yo era el único que no la escuchaba.", N, 0.8, "piano_triste_lluvia"),
     ("Esa noche guardé la trompeta, y me quité los audífonos.", N, 0.5, "calido"),
     ("Doña Ofelia me miró, y se puso un dedo en los labios.", N, 0.9, None),
     ("Dormí como nunca.", N, 0.3)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap21", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap21_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, SI TE CHISTAN TE DUERMES… MENOS YO!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [74, 100]}', encoding="utf-8")
print(len(beats), "líneas")
