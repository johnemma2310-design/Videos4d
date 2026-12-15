"""Genera roblox-shorts/story.json del Capítulo 18 (EN ESTE PUEBLO, NUNCA LE DIGAS AL ASCENSORISTA EN QUÉ PISO VIVES!!!) con el motor de cine.
Brief de viralidad del 2026-12-14: la regla completa antes del segundo 2, susto antes del 6, víctima antes del 15, piso del elevador en
pantalla, giro imposible (piso 14 en un edificio de 13), el monstruo le habla al espectador y corte seco. Tomas en roblox-shorts/scenes/cap18.js.
Uso: python roblox-shorts-personajes/hacer_cap18.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, LU, AS = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural|lupe", "es-MX-JorgeNeural|ascensorista"
VOZ = {N1: {"speed": 1.4}, LU: {"pitch": "+8%", "speed": 1.1}, AS: {"pitch": "-30%", "speed": 0.78}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo nunca le digas en qué piso vives.", N1, 1.6, "tension"),
     ("¡Al siete, por favor!", LU, 0.3, "comico"),
     ("Lupe era nueva. Se acababa de mudar al edificio de la plaza... y nadie le avisó.", N, 0.4, "misterio_suspenso"),
     ("El botones sonrió. La flecha de su cara giró sola... y se clavó en el siete.", N, 0.5),
     ("Las puertas se cerraron. Y en todo el vestíbulo, nadie volvió a hablar.", N, 0.6),
     ("A medianoche, el elevador empezó a bajar solo. Trece.", N, 0.6, "tension"),
     ("Doce. Once. Va bajando piso por piso... hasta el tuyo.", N, 0.4),
     ("Lupe pegó la oreja a su puerta. Por la rendija entraba una luz roja.", N, 0.4),
     ("Aquí nadie dice su piso. Los buzones no tienen números, y en las cartas escribimos: el de la esquina.", N, 0.4, "misterio"),
     ("Ni el repartidor de pizza pregunta. Deja la caja en la banqueta y se va corriendo.", N, 0.4),
     ("Lupe corrió a la escalera de emergencia. Tenía una reja de acordeón. Nueve.", N, 0.4, "tension"),
     ("Las escaleras no sirven. Son de él.", N, 0.5),
     ("Yo vivo en el último piso. Bajé a buscarla.", N, 0.4, "misterio_suspenso"),
     ("Ocho. Las puertas se abrieron un poquito... y un guante blanco, larguísimo, tanteó la pared.", N, 0.5),
     ("Siete.", N, 0.9),
     ("Su piso... señorita.", AS, 0.5, "tension"),
     ("La abrazó con sus brazos de reja... y las puertas se cerraron.", N, 0.5),
     ("Al día siguiente, el botón del siete ya no estaba. Y en su cara había un siete nuevo... con la cara de Lupe.", N, 0.5, "misterio"),
     ("Por eso aquí nadie dice su piso. Yo vivo en el último, y nunca lo he dicho. Nunca.", N, 0.9),
     ("Pero anoche, la pantalla marcó catorce. Y el edificio tiene trece.", N, 0.5, None),
     ("Y tú, que estás viendo esto... no escribas en qué piso vives.", AS, 0.3)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap18", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap18_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, NUNCA LE DIGAS AL ASCENSORISTA EN QUÉ PISO VIVES!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [80, 100]}', encoding="utf-8")
print(len(beats), "líneas")
