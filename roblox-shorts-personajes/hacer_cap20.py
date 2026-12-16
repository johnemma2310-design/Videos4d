"""Genera roblox-shorts/story.json del Capítulo 20 (EN ESTE PUEBLO, TU SOMBRA HACE LO QUE PIENSAS… Y LA MÍA ME DELATÓ!!!) con el motor de cine.
Fórmula del viral de 917K ("tu sombra muestra quién eres de verdad"): regla, galería de contrastes, "menos la vecina nueva",
accidente que destapa la verdad y giro: la sombra que delata es la de Sticky. Historia y personajes propios. Tomas en scenes/cap20.js.
Uso: python roblox-shorts-personajes/hacer_cap20.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1 = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla"
VOZ = {N1: {"speed": 1.35}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, tu sombra hace lo que de verdad piensas.", N1, 0.3, "comico"),
     ("Nadie puede esconder lo que en verdad es.", N, 0.4),
     ("El profe Ramiro grita en clase... y su sombra baila cumbia en el pizarrón.", N, 0.4),
     ("Toño, el abusón, empuja a todos... y su sombra abraza un osito.", N, 0.4),
     ("Doña Pepa te sonríe en la tienda... y su sombra te saca la lengua.", N, 0.4),
     ("El perro del alcalde es chiquito y temblón, pero su sombra es un león.", N, 0.6),
     ("Todos tienen una sombra que los delata. Menos la vecina nueva.", N, 0.5, "misterio"),
     ("Doña Clara camina siempre con paraguas, hasta de noche.", N, 0.4),
     ("Y en su casa nunca se prende una luz.", N, 0.5),
     ("Los niños decían que era bruja. Yo dije algo peor: que su sombra era un monstruo.", N, 0.4, "misterio_suspenso"),
     ("Y todo el pueblo me creyó.", N, 0.7),
     ("En la feria del domingo, el viento le arrancó el paraguas.", N, 0.4, "tension"),
     ("Todos voltearon a ver su sombra.", N, 0.9),
     ("Era una sombra pequeñita, abrazada a sus rodillas, temblando.", N, 0.5, "triste"),
     ("Doña Clara no era bruja. Le daba miedo lo que pensaran de ella.", N, 0.6),
     ("Pero nadie estaba viendo su sombra. Estaban viendo la mía.", N, 0.6),
     ("Mi sombra la señalaba con el dedo... y se reía de ella.", N, 0.5),
     ("Era lo que yo pensaba de verdad. Y no me había dado cuenta.", N, 0.7, "piano_triste_lluvia"),
     ("Esa noche toqué su puerta, con su paraguas en la mano.", N, 0.4, "calido"),
     ("Le pedí perdón.", N, 0.5),
     ("Ella sonrió... y su sombra, por primera vez, se puso de pie.", N, 0.5),
     ("Ahora camina sin paraguas, y su sombra le da de comer a las palomas.", N, 0.6),
     ("Desde ese día, antes de pensar algo de alguien, miro mi sombra.", N, 0.9, None),
     ("Hoy me guiñó un ojo.", N, 0.3)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap20", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap20_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, TU SOMBRA HACE LO QUE PIENSAS… Y LA MÍA ME DELATÓ!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [74, 100]}', encoding="utf-8")
print(len(beats), "líneas")
