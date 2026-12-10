"""Genera roblox-shorts/story.json del Capítulo 15 (SI TU CAJITA DE MÚSICA SE QUEDA SIN CUERDA, LA BAILARINA SALE A BUSCARTE!!!, terror tierno)
con el motor de cine. Las tomas están en roblox-shorts/scenes/cap15.js (una lista por línea, en el mismo orden). Reglas del CEO (2026-12-07):
gancho en el segundo 0 y corte seco sin despedida hablada (la última pista de música es None = silencio antes del remate).
Música: biblioteca + el vals original de cajita (tools/make_cajita.py: cajita_vals y cajita_gigante).
Uso: python roblox-shorts-personajes/hacer_cap15.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.32
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, IN, TO, PA, BA = "es-MX-JorgeNeural", "es-ES-ElviraNeural", "es-CO-GonzaloNeural", "es-CL-LorenzoNeural", "es-MX-DaliaNeural"
VOZ = {IN: {"pitch": "-10%", "speed": 0.86}, TO: {"speed": 1.1}, PA: {"speed": 0.95}, BA: {"pitch": "+25%", "speed": 0.78}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, si tu cajita de música se queda sin cuerda... la Bailarina sale a buscarte.", N, 0.35, "misterio_suspenso"),
     ("Es una caja de música más alta que las casas. Camina sobre patas de metal.", N, 0.25),
     ("Y arriba gira una bailarina sin cara.", N, 0.45),
     ("Si su canción se acaba frente a ti, te vuelves figurita de porcelana... girando en su tapa.", N, 0.6),
     ("Por eso aquí todos le dan cuerda a su cajita. A cada rato.", N, 0.25, "comico"),
     ("Don Chuy pone alarma cada tres horas. Los novios le dan cuerda en la boda, antes del beso.", N, 0.3),
     ("Todas las hizo Doña Inés, la juguetera, hace sesenta años.", N, 0.1, "misterio"),
     ("Denle cuerda... y escúchenla. Las dos cosas.", IN, 0.45),
     ("Pero mi vecino Toño decía que eso era cuento de abuelas.", N, 0.1),
     ("¡Es una cajita! ¿Qué me va a hacer?", TO, 0.8),
     ("Esa noche, la cajita de Toño se fue alentando. Nota por nota.", N, 0.3, "misterio_suspenso"),
     ("Y se calló.", N, 0.5),
     ("A lo lejos sonó la misma canción, enorme. Y pasos de metal.", N, 0.4, "cajita_gigante"),
     ("La Bailarina cruzó la calle, abrió la tapa... y giró frente a su ventana.", N, 0.6),
     ("En la mañana, Toño ya no estaba. En la tapa giraba una figurita nueva... con audífonos.", N, 0.4, "misterio_suspenso"),
     ("Seguro salió temprano.", PA, 0.5),
     ("Esa semana desaparecieron tres más, y en sus casas nadie lo notó hasta la noche.", N, 0.5),
     ("Así que hice lo prohibido.", N, 0.3, "tension"),
     ("Dejé que mi cajita se quedara sin cuerda.", N, 0.9),
     ("Las patas de metal se pararon frente a mi casa.", N, 0.4),
     ("La tapa se abrió, la bailarina giró... y me volví de porcelana.", N, 0.8),
     ("Pero no me dolió. Desde la tapa se veía todo el pueblo.", N, 0.4, "cajita_vals"),
     ("Y las otras figuritas no estaban asustadas. Estaban bailando.", N, 0.4),
     ("Las cajitas no se callan por falta de cuerda. Se callan cuando en tu casa nadie te escucha.", N, 0.4, "piano_emotivo"),
     ("Toño, con sus papás pegados al teléfono. Ximena, que comía sola. Don Aurelio, al que nadie visitaba.", N, 0.4),
     ("La Bailarina no se los llevaba. Bailaba con ellos, porque nadie más lo hacía.", N, 0.6),
     ("La regla tenía dos partes... y el pueblo solo se aprendió la primera.", N, 0.6),
     ("Esa noche, los papás de Toño salieron a la calle y bailaron frente a la Bailarina.", N, 0.3, "calido"),
     ("La canción terminó... y Toño volvió. Y luego todos los demás.", N, 0.4),
     ("Ahora hay baile en la plaza cada viernes. Don Chuy ya no pone alarmas: pone música.", N, 0.6, "cajita_vals"),
     ("Pero anoche, estaba solo en casa... y mi cajita empezó a alentarse sola.", N, 0.4, "misterio_suspenso"),
     ("Por la ventana, la bailarina sin cara se inclinó hacia mí.", N, 0.9),
     ("¿Bailamos?", BA, 0.25, None)]
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap15", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap15_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "SI TU CAJITA DE MÚSICA SE QUEDA SIN CUERDA, LA BAILARINA SALE A BUSCARTE!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [100, 130]}', encoding="utf-8")
print(len(beats), "líneas")
