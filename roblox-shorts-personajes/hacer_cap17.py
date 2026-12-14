"""Genera roblox-shorts/story.json del Capítulo 17 (EN ESTE PUEBLO, NUNCA LE DIGAS TU EDAD AL PASTELERO!!!) con el motor de cine.
Brief de viralidad del 2026-12-14: la regla completa antes del segundo 2, susto antes del 6, víctima antes del 15, velas en pantalla,
giro imposible (9 velas para 8 años), el monstruo le habla al espectador y corte seco. Tomas en roblox-shorts/scenes/cap17.js.
Uso: python roblox-shorts-personajes/hacer_cap17.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, TI, NI, PA = "es-MX-JorgeNeural", "es-MX-DaliaNeural", "es-AR-ElenaNeural|nino", "es-MX-JorgeNeural|pastelero"
VOZ = {TI: {"speed": 1.08}, NI: {"pitch": "+22%", "speed": 1.12}, PA: {"pitch": "-24%", "speed": 0.74}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, nunca le digas tu edad.", N, 1.7, "tension"),
     ("¿Y cuántos añitos cumples, mi amor?", TI, 0.15, "comico"),
     ("¡Ocho!", NI, 0.8),
     ("Lo gritó en su fiesta, frente a todo el pueblo... y alguien más lo escuchó.", N, 0.4, "misterio_suspenso"),
     ("Del otro lado de la reja se asomó un gorro de chef. Altísimo.", N, 0.6),
     ("A la mañana siguiente había un pastel en su puerta. Con su nombre... y ocho velas apagadas.", N, 0.4),
     ("Entonces, una se prendió sola.", N, 0.7, "tension"),
     ("Lo escondimos en el refri. Por la rendija se veía la luz... se seguían prendiendo.", N, 0.4),
     ("Aquí nadie dice su edad. Ni en los cumpleaños. Las velas se cuentan con los dedos, en silencio.", N, 0.4, "misterio"),
     ("En la pastelería, los pasteles de Navidad no llevan velas. Ninguno.", N, 0.4),
     ("Porque cuando se prende la mitad... El Pastelero ya está afuera.", N, 0.6, "tension"),
     ("Intenté soplarlas. Volvían a prenderse, más altas. Solo él puede apagarlas.", N, 0.4),
     ("Esa noche nadie cantó las mañanitas en ninguna casa. Todo el pueblo apagó las luces.", N, 0.4, "misterio_suspenso"),
     ("La mamá de Tomi agarró el rodillo. Tomi se metió debajo de la cama.", N, 0.5),
     ("Siete.", N, 0.9),
     ("La puerta se abrió sola... y por el pasillo entró un brazo larguísimo, con una manga de betún.", N, 0.5, "tension"),
     ("Feliz... cumpleaños.", PA, 0.5),
     ("Y sopló. Le sopló los ocho años de un jalón.", N, 0.4),
     ("Tomi quedó del tamaño de un bebé. Con su gorrito de fiesta.", N, 0.5, "misterio"),
     ("Por eso aquí nadie dice su edad. Yo nunca la he dicho. Nunca.", N, 0.9),
     ("Pero el pastel tenía nueve velas. Y la novena... no era de Tomi.", N, 0.5, None),
     ("Y tú, que estás viendo esto... no escribas tu edad.", PA, 0.3)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap17", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap17_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, NUNCA LE DIGAS TU EDAD AL PASTELERO!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [80, 100]}', encoding="utf-8")
print(len(beats), "líneas")
