"""Genera roblox-shorts/story.json del Capítulo 19 (EN ESTE PUEBLO, TU BUFANDA SE TEJE CON TUS RECUERDOS!!!) con el motor de cine.
Formato emotivo (sin monstruo), fórmula tomada de un Short de referencia: regla rara, ejemplos rápidos del pueblo, un niño al que
todos juzgan mal, emergencia y sacrificio secreto. Historia, personajes y frases propias. Tomas en roblox-shorts/scenes/cap19.js.
Uso: python roblox-shorts-personajes/hacer_cap19.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, AB = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural|abuela"
VOZ = {N1: {"speed": 1.35}, AB: {"pitch": "-12%", "speed": 0.85}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("En este pueblo, tu bufanda se teje sola con tus recuerdos.", N1, 0.3, "comico"),
     ("Cada día feliz le agrega una vuelta.", N, 0.4),
     ("La abuela Chela arrastra la suya tres cuadras, y el cartero la usa de tendedero.", N, 0.4),
     ("El alcalde olvida todo. La suya es un cuadrito; la usa de portavasos.", N, 0.4),
     ("El bebé de los Ruiz cumplió un año, y le salió una vuelta rosa con forma de pastel.", N, 0.4),
     ("La mía es azul. Cada vuelta es un buen día.", N, 0.7),
     ("Y en invierno llegó Nico.", N, 0.4, "misterio"),
     ("No traía bufanda. Ni un hilo.", N, 0.5),
     ("En el recreo temblaba de frío, y nadie se le acercaba.", N, 0.4),
     ("Le decíamos el vacío. Un niño sin un solo recuerdo.", N, 0.6),
     ("Una noche lo vi por su ventana, con dos agujas, tejiendo hilos de colores.", N, 0.5, "misterio_suspenso"),
     ("Esos hilos no son suyos, dije. Y todos escondimos nuestras bufandas.", N, 0.7),
     ("El jueves cayó una nevada. Nico se desmayó en el patio.", N, 0.6, "tension"),
     ("Yo siempre había guardado mis recuerdos para mí.", N, 0.4),
     ("Ese día me quité la mitad de mi bufanda y se la enrollé.", N, 0.4),
     ("Lo cargué hasta el Centro de Salud.", N, 0.6),
     ("Afuera esperaba su abuela, con la bufanda más larga que he visto.", N, 0.4, "triste"),
     ("Le pregunté dónde estaba la de Nico.", N, 0.5),
     ("La traigo puesta.", AB, 0.8),
     ("Hace un año, ella empezó a olvidarlo todo. Su bufanda se deshacía, vuelta por vuelta.", N, 0.4, "piano_triste_lluvia"),
     ("Una noche ya no supo quién era su nieto.", N, 0.6),
     ("Nico deshizo su bufanda entera... y la tejió en la de ella.", N, 0.5),
     ("En la mañana, su abuela dijo su nombre.", N, 0.6, "calido"),
     ("Y a Nico no le quedó ni un recuerdo.", N, 0.7),
     ("El vacío no era él. Era el hueco que dejó su bufanda.", N, 0.6),
     ("Y esta mañana, la mitad que le di tejió su primera vuelta.", N, 0.9, None),
     ("Era azul... y salía yo.", N, 0.3)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap19", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap19_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO, TU BUFANDA SE TEJE CON TUS RECUERDOS!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [80, 105]}', encoding="utf-8")
print(len(beats), "líneas")
