"""Genera roblox-shorts/story.json del Capítulo 26 (EN ESTE PUEBLO NACES CON 90 AÑOS Y VAS REJUVENECIENDO) con el motor de cine.
Gancho: Sticky acaba de nacer… con bastón. Cada cumpleaños, un año menos. Su papá nació 30 años antes, así que siempre se ve más
joven que Sticky: lo saca al parque en silla de ruedas. A los 40, Sticky corre detrás de un papá de 10 años que empieza a olvidar.
Giro: una noche el papá vuelve a ser bebé (en este pueblo eso es el final). Él lo cargó el día que nació; esa noche, Sticky lo carga
a él. Corte seco: todos necesitamos que alguien nos cargue.
Uso: python roblox-shorts-personajes/hacer_cap26.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.22 --speed 1.3
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Tomas en scenes/cap26.js."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, N1 = "es-MX-JorgeNeural", "es-MX-JorgeNeural|regla"
SV, ST = "es-ES-AlvaroNeural|viejo", "es-MX-JorgeNeural|sticky"
PA, PN = "es-MX-JorgeNeural|papa", "es-MX-DaliaNeural|papanino"
VOZ = {N1: {"speed": 1.3}, N: {}, SV: {"speed": 1.0, "pitch": "-12Hz"}, ST: {"speed": 1.12}, PA: {"speed": 1.05, "pitch": "-18Hz"}, PN: {"speed": 1.2, "pitch": "+30Hz"}}
# (texto, voz, pausa después, pista de música que empieza aquí; None = corte seco)
L = [("Sticky acaba de nacer… con noventa años. Y bastón.", N1, 0.4, "misterio"),
     ("En este pueblo, todos nacen con noventa años y van rejuveneciendo. ¿Y sabes cómo termina?", N, 0.3),
     ("¿Y cada cumpleaños? Un año menos. Y una arruga menos.", N, 0.35, "comico"),
     ("Mi primer día me caí de la cuna… y me rompí la cadera.", SV, 0.35),
     ("Mi papá me sacaba al parque en silla de ruedas.", N, 0.3),
     ("Papá, ¿por qué tú te ves más joven que yo?", SV, 0.3),
     ("Porque yo nací treinta años antes, hijo. Ya me tocó ser viejo.", PA, 0.4),
     ("A los setenta, Sticky por fin dejó la silla de ruedas.", N, 0.3),
     ("A los sesenta, tiró el bastón.", N, 0.35, "storytime_trap_inspirador"),
     ("Y a los cuarenta, corría más rápido que su papá.", N, 0.3),
     ("¡Hijo, espérame! ¡Pásame el balón!", PN, 0.3),
     ("Porque su papá, ahora, tenía diez años.", N, 0.4),
     ("Y cada año era un poquito más pequeño.", N, 0.35, "misterio_suspenso"),
     ("Empezó a olvidar cosas. Primero las llaves. Luego las calles.", N, 0.35),
     ("Oye… ¿tú quién eres?", PN, 0.45),
     ("Soy yo, papá. Sticky. Tu hijo.", ST, 0.5, "piano_triste_lluvia"),
     ("Una noche, el papá de Sticky volvió a ser un bebé. ¿Y sabes qué significa?", N, 0.35),
     ("Aquí todos lo saben. Que ya le queda poquito.", N, 0.45),
     ("Él me cargó el día que nací. Noventa años, bastón y todo. ¿Sabes lo que pesa eso?", ST, 0.35, "calido"),
     ("Así que esa noche, yo lo cargué a él.", ST, 0.4),
     ("Y le canté la canción que él me cantaba en la silla de ruedas.", N, 0.35),
     ("El bebé sonrió. Y se quedó dormido.", N, 0.5),
     ("Aquí uno nace viejo para aprender una sola cosa.", ST, 0.35),
     ("Que al final, todos necesitamos que alguien nos cargue. ¿A quién cargarías tú?", ST, 0.3, None)]
beats = [{"line": q[0], "voice": q[1].split("|")[0], "pause": q[2], "style": "town", "scene": "cap26", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap26_mezcla.mp3"; tj = RS / "voice" / "timing.json"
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
story = {"title": "EN ESTE PUEBLO NACES CON 90 AÑOS Y VAS REJUVENECIENDO", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "heartfelt", "dark": False, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'comico.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [65, 100]}', encoding="utf-8")
print(len(beats), "líneas")
