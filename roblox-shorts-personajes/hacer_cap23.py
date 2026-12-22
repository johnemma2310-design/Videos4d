"""Genera roblox-shorts/story.json del Capítulo 23 (EN ESTE PUEBLO TE DAN SOLO 3 PALABRAS CADA MAÑANA… Y STICKY GASTÓ DOS) con el motor de cine.
Fórmula: regla absurda visible (cada mañana el letrero te da 3 palabras; si se acaban, la boca se cierra) + gancho del cartel
"PALABRAS DE HOY: 1" + giro: Sticky guarda la última y la usa para salvar a un niño del camión; al día siguiente amanece con 4.
Uso: python roblox-shorts-personajes/hacer_cap23.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap23.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1, MIA = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla", "es-MX-DaliaNeural"
VOZ = {N1: {"speed": 1.35}, N: {}, MIA: {"speed": 1.25}, "es-MX-JorgeNeural|sticky": {"speed": 1.1}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
ST = "es-MX-JorgeNeural|sticky"
L = [("En este pueblo te dan solo tres palabras cada mañana. Y yo ya gasté dos.", N1, 0.4, "comico"),
     ("Cada mañana, el letrero de tu puerta te dice cuántas tienes.", N, 0.35),
     ("Por eso aquí nadie dice buenos días. Dicen: días.", N, 0.35),
     ("El panadero solo dice precios.", N, 0.35),
     ("Y los novios ahorran toda la semana para decir te quiero el sábado.", N, 0.4),
     ("Si gastas la última, la boca se te cierra hasta mañana.", N, 0.4),
     ("Pensar es gratis. Por eso yo hablo tanto… por dentro.", N, 0.5),
     ("Esta mañana gasté la primera sin querer.", N, 0.3),
     ("¡Auch!", ST, 0.5),
     ("Y la segunda se la di a Mía, la chica nueva.", N, 0.3, "calido"),
     ("Hola.", ST, 0.4),
     ("Ella me sonrió. Pero no me contestó. Guarda las suyas para algo importante.", N, 0.4),
     ("Me quedaba una. Y la estaba guardando.", N, 0.6),
     ("A las seis, en la plaza, un niño corría detrás de su pelota.", N, 0.3, "misterio_suspenso"),
     ("Directo a la calle. Y el camión del pan venía bajando, sin frenos.", N, 0.35, "tension"),
     ("Todos lo vieron. Pero a esa hora, ya nadie tenía palabras.", N, 0.35),
     ("Gritaban sin sonido.", N, 0.4),
     ("Mía también. Ya no le quedaba ninguna.", N, 0.4),
     ("Pero yo tenía una.", N, 0.5),
     ("¡ALTO!", ST, 0.6),
     ("El niño frenó en seco. El camión le pasó rozando la nariz.", N, 0.5, "calido"),
     ("Esa noche no pude decir gracias. Ni buenas noches. Nada.", N, 0.6, "piano_triste_lluvia"),
     ("Pero a la mañana siguiente, el letrero de mi puerta decía: cuatro.", N, 0.5, "storytime_trap_inspirador"),
     ("Alguien me había regalado una.", N, 0.7),
     ("Mía no dijo nada en todo el día. Solo sonreía.", N, 0.3, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap23", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap23_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO TE DAN SOLO 3 PALABRAS… Y GASTÉ DOS", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [70, 100]}', encoding="utf-8")
print(len(beats), "líneas")
