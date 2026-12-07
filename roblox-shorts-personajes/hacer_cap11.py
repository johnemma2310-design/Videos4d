"""Genera roblox-shorts/story.json del Capítulo 11 (NUNCA LE DIGAS SALUD!!!, terror con humor) con el motor de cine.
Las tomas están en roblox-shorts/scenes/cap11.js (una lista por línea, en el mismo orden). No se usa plan-scene.mjs.
Uso: python roblox-shorts-personajes/hacer_cap11.py; cd roblox-shorts; node voice.mjs make --provider free --voice es-MX-JorgeNeural --pause 0.3 --speed 1.1
Correr otra vez después de la voz: arma la música por actos con voice/timing.json. Plantilla para los próximos capítulos de cine."""
import json, pathlib, subprocess
RS = pathlib.Path(__file__).resolve().parent.parent / "roblox-shorts"
N, R, AB, G = "es-MX-JorgeNeural", "es-ES-AlvaroNeural", "es-CO-SalomeNeural", "es-CO-GonzaloNeural"
VOZ = {R: {"pitch": "-32%", "speed": 0.78}, AB: {"pitch": "-6%", "speed": 0.95}, G: {}, N: {}}
# (texto, voz, pausa después, pista de música que empieza aquí). Las pausas largas dejan oír el estornudo.
L = [("En este pueblo, si él estornuda... nunca le digas salud.", N, 0.45, "misterio_suspenso"),
     ("Sabes que viene porque su nariz se enciende en la niebla.", N, 0.4),
     ("Estornuda.", N, 1.0),
     ("Vuelan los sombreros, vuelan los techos... y todos se tapan la boca.", N, 0.45),
     ("Porque si le dices salud... se lleva la tuya.", N, 0.6),
     ("Te quedas gris y quieto, como una foto vieja. Y él se pone tu bufanda.", N, 0.45),
     ("Por eso aquí, en las bodas, se brinda diciendo:", N, 0.15),
     ("¡Provecho!", G, 0.4),
     ("Y el Centro de Salud se llama, nada más... Centro.", N, 0.5),
     ("Todo iba bien. Hasta que vino a visitarme mi abuela.", N, 0.35),
     ("Mi abuela lleva ochenta años diciendo salud. Le sale solo.", N, 0.5),
     ("Esa noche, la niebla se puso roja.", N, 0.6, "tension"),
     ("Él estornudó.", N, 0.95),
     ("Y le metí a mi abuela un pan en la boca.", N, 0.35),
     ("Estornudó otra vez.", N, 0.95),
     ("Otro pan.", N, 0.5),
     ("La luz roja se apagó. Se fue. Lo habíamos logrado.", N, 0.6),
     ("Y entonces... estornudé yo.", N, 0.95),
     ("¡Salud, mi niño!", AB, 0.8),
     ("Afuera, los pasos se detuvieron.", N, 0.7),
     ("Gracias.", R, 0.8),
     ("Mi abuela se puso gris. Primero las pantuflas. Luego el delantal. Al final, la sonrisa.", N, 0.5),
     ("Salí corriendo detrás de él. Y en la colina, su nariz se volvió a encender.", N, 0.4),
     ("Estornudó en mi cara.", N, 0.95),
     ("Y me acordé de lo que dice mi abuela: al primero, salud. Al segundo...", N, 0.3),
     ("¡Dinero!", N, 0.5),
     ("Se quedó confundido. Se revisó los bolsillos. Tenía una moneda.", N, 0.4),
     ("Y estornudó otra vez.", N, 0.95),
     ("Nadie, nunca, había llegado al tercero.", N, 0.4),
     ("Amor.", N, 0.8),
     ("Su nariz se apagó. No estaba enfermo. Tenía frío, y nadie lo había abrazado.", N, 0.5, "piano_emotivo"),
     ("Devolvió todas las bufandas. Y el pueblo recuperó su color.", N, 0.4),
     ("Mi abuela le tejió una azul, como la mía. Usó toda la lana del país.", N, 0.4),
     ("Ahora duerme detrás de la colina, calientito, y ya no estornuda.", N, 0.6),
     ("Pero anoche, alguien estornudó.", N, 1.3, "misterio_suspenso"),
     ("Y no fue él.", N, 0.9),
     ("Y tú... cuando lo escuchaste, ¿qué dijiste?", N, 1.1),
     ("Gracias.", R, 0.25, None)]   # None = corte seco: la música se calla 0.8 s antes y el video termina aquí (regla del CEO, 2026-12-07)
beats = [{"line": q[0], "voice": q[1], "pause": q[2], "style": "town", "scene": "cap11", **VOZ[q[1]]} for q in L]

MUS = RS / "audio" / "local" / "musica"; MIX = MUS / "cap11_mezcla.mp3"; tj = RS / "voice" / "timing.json"
T = json.loads(tj.read_text(encoding="utf-8-sig"))["lines"] if tj.exists() else []
if len(T) == len(L):
    act = [(q[3], 0.0 if i == 0 else T[i]["start"] - (0.5 if q[3] is None else 0)) for i, q in enumerate(L) if len(q) > 3]; fin = T[-1]["end"] + 0.5
    corte = [a for a in act if a[0] is None]; act = [a for a in act if a[0] is not None]
    cmd, f = ["ffmpeg", "-v", "error", "-y"], ""
    for i, (p, ini) in enumerate(act):
        fin_i = act[i + 1][1] + 0.6 if i + 1 < len(act) else (corte[0][1] if corte else fin); d = fin_i - ini; cmd += ["-stream_loop", "-1", "-i", str(MUS / f"{p}.mp3")]
        f += f"[{i}]atrim=0:{d:.2f},afade=t=in:st=0:d=0.7,afade=t=out:st={d - (0.12 if corte and i + 1 == len(act) else 0.9):.2f}:d={0.12 if corte and i + 1 == len(act) else 0.9},adelay={int(max(0, ini - 0.3) * 1000)}:all=1[m{i}];"
    f += "".join(f"[m{i}]" for i in range(len(act))) + f"amix=inputs={len(act)}:normalize=0,atrim=0:{fin:.2f}"
    subprocess.run(cmd + ["-filter_complex", f, "-b:a", "192k", str(MIX)], check=True); print("música:", [(p, round(s, 1)) for p, s in act])
story = {"title": "NUNCA LE DIGAS SALUD!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "horror", "dark": True, "cine": True,
         "voice": {"provider": "free", "id": N}, "music": f"audio/local/musica/{MIX.name if MIX.exists() else 'misterio_suspenso.mp3'}", "sound": {"music": -24}, "beats": beats}
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
(RS / "qa.json").write_text('{"dur": [75, 155]}', encoding="utf-8")
print(len(beats), "líneas")
