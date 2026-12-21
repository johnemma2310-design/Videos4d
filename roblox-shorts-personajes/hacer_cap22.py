"""Genera roblox-shorts/story.json del Capítulo 22 (EN ESTE PUEBLO, SI TE RÍES FLOTAS… MENOS YO!!!) con el motor de cine.
Fórmula: "todos… menos yo" + regla absurda visible (la gente flota al reír) + giro: Sticky sí se ríe, a escondidas, caminando
por el techo de su cuarto (las huellas lo delatan) desde que de niño se fue volando y el pueblo se burló. Mía lo hace reír en público.
Uso: python roblox-shorts-personajes/hacer_cap22.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap22.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, MIA = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural"
VOZ = {N1: {"speed": 1.35}, N: {}, MIA: {"speed": 1.25}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si te ríes, empiezas a flotar.", N1, 0.3, "comico"),
     ("El panadero trabaja amarrado al mostrador.", N, 0.35),
     ("En los cumpleaños, los niños se van volando como globos.", N, 0.35),
     ("Y el alcalde prohibió los chistes después de las ocho, porque la gente amanecía en los techos.", N, 0.5),
     ("Todo el pueblo ha flotado alguna vez. Menos yo.", N, 0.5, "misterio"),
     ("Nunca me han visto reír. Ni una vez.", N, 0.5),
     ("Hasta que llegó Mía, la chica nueva, y se propuso hacerme reír.", N, 0.3, "comico"),
     ("¿Qué hace una vaca en un terremoto? ¡Leche batida!", MIA, 0.4),
     ("Media plaza salió volando. Yo, ni una sonrisa.", N, 0.4),
     ("Probó con cosquillas. Con caras raras. Con un pastel en la cara.", N, 0.3),
     ("Nada.", N, 0.6),
     ("Esa noche, Mía se coló por mi ventana.", N, 0.4, "misterio_suspenso"),
     ("Y vio el techo de mi cuarto.", N, 0.4),
     ("Estaba lleno de huellas. Mis huellas.", N, 0.6, "tension"),
     ("¿Tú caminas en el techo?", MIA, 0.5),
     ("Sí me río. Todas las noches. Solo, donde nadie me ve.", N, 0.5, "triste"),
     ("Cuando tenía cinco años, me reí tanto en la plaza que me fui volando.", N, 0.4),
     ("Tuvieron que bajarme los bomberos. Y todo el pueblo se rió de mí.", N, 0.6, "piano_triste_lluvia"),
     ("Desde ese día, solo me río a escondidas.", N, 0.7),
     ("Al día siguiente, Mía me llevó a la plaza y me dio la mano.", N, 0.4, "calido"),
     ("Si te vas volando, me voy contigo.", MIA, 0.4),
     ("Y me contó el peor chiste del mundo.", N, 0.5),
     ("Me reí. Y esta vez no estaba solo.", N, 0.4, "storytime_trap_inspirador"),
     ("Esa tarde, todo el pueblo flotó con nosotros.", N, 0.8),
     ("Menos el alcalde. Él nunca entiende los chistes.", N, 0.3, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap22", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap22_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, SI TE RÍES FLOTAS… MENOS YO!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [74, 100]}', encoding="utf-8")
print(len(beats), "líneas")
