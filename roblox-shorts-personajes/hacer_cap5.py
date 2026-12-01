"""Genera roblox-shorts/story.json del Capítulo 5 (En este pueblo está PROHIBIDO PARPADEAR).
Uso: python roblox-shorts-personajes/hacer_cap5.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo5 --force)

Sigue docs/GUIA_DIRECCION.md (cámara abierta: solo planos wide y medium, Sticky hace cada acción) y continúa el
Capítulo 4 (que terminó con la notificación "PUEBLO #2: PROHIBIDO PARPADEAR").
Piezas nuevas en roblox-shorts/custom/: bubble-trap (la burbuja que atrapa al que parpadea), eye-bot (el Guardia Ojo),
wind-gust, confetti, soap-bubbles, watch-holo (el holograma "PAUSA DEL SISTEMA"), giant-pillow; y rule-sign con
"eye"/"float", lie-meter con "ok"/"blink"/"what" y digital-watch con "since" (cronómetro de tiempo sin parpadear).
El cronómetro de la esquina arranca cuando Sticky dice "activado" (se lee de voice/timing.json: correr este script otra
vez después de node voice.mjs make)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"

# ---- voces (edge-tts gratis) -----------------------------------------------------------------------------------------
NARRADOR = "es-US-AlonsoNeural"
V_STICKY = "es-MX-JorgeNeural"
V_OJO = "es-PE-AlexNeural"            # el robot: grave y seco
V_NINO = "es-CO-SalomeNeural"         # el niño de la mochila (pitch alto)
V_VECINA = "es-CL-CatalinaNeural"
V_PESTANEO = "es-CU-ManuelNeural"     # el Señor Pestañeo, excéntrico

# ---- marcas (de node render.mjs world) --------------------------------------------------------------------------------
E_CARTEL, E_NINO, E_STICKY_ENTRA, E_STICKY = [-6.0, -13.0], [-4.0, -4.0], [12.0, 3.0], [4.5, 0.0]
E_BOT, E_N2, E_VE, E_ESPERA, E_RETO = [0.0, -6.0], [-3.2, -1.0], [3.2, -1.0], [9.0, -4.0], [0.0, 0.0]
C_ENTRA, C_STICKY, C_PEST0, C_PEST, C_BOT1, C_BOT2, C_GATO, C_SALE = [0.0, 12.0], [0.0, 3.0], [0.0, -14.0], [0.0, -5.0], [-6.5, -9.0], [6.5, -9.0], [-6.0, -1.0], [7.0, -12.0]
S_LINEA, S_ANTES, S_DESPUES, S_CARTEL, S_ALDEANO = [0.0, -2.0], [0.0, -9.0], [0.0, 3.0], [-10.0, -18.0], [-3.0, 0.0]

# ---- animación propia (se guarda en la biblioteca compartida del motor) ----------------------------------------------
GESTOS = {
 "st_ojos": {"why": "holds both eyelids wide open with his fingers, trying not to blink", "armL": [150, -36], "armR": [150, -36], "head": [-4, 0, 0]},
 "st_bufanda": {"why": "straightens the blue scarf around his neck with both hands", "armL": [118, -46], "armR": [118, -46], "head": [8, 0, 0]},
 "st_burbuja": {"why": "both palms pressed against the inside of a giant bubble", "armL": [125, 38], "armR": [125, 38], "head": [-8, 0, 0]},
}
BUCLES = {
 "st_flotar": {"ch": "torso", "axis": 2, "amp": 6, "hz": 0.9, "head": True, "why": "drifts and rocks gently inside a floating bubble"},
}
SECUENCIAS = {
 "st_pirueta": [
  {"t": 0.0, "slide": [-3, 0], "rise": 0, "pose": {"armL": [165, 25], "armR": [165, 25]}},
  {"t": 0.4, "slide": [-1.5, 0], "rise": 1.4, "spin": 180},
  {"t": 0.8, "slide": [0, 0], "rise": 0, "spin": 360},
  {"t": 1.2, "slide": [1.5, 0], "rise": 1.4, "spin": 540},
  {"t": 1.6, "slide": [3, 0], "rise": 0, "spin": 720}],
}


def K(**k):
    k.setdefault("on", 0)
    return k


def act(*keys, who="sticky"):
    return {who: list(keys)}


def S(on, frame, who, see, subject, camera, face=None, has=None, **kw):
    s = {"on": on, "frame": frame, "who": who, "does": see, "subject": subject, "camera": camera}
    if face:
        s["face"] = face
    if has is not None:
        s["has"] = has
    s.update(kw)
    return s


def INS(on, thing, see, has, camera="front", frame="medium", **kw):
    return S(on, frame, [], see, thing, camera, None, has, **kw)


def at(who, m, **o):
    return {who: {"at": m, **o}}


def walk(who, to, speed="walk", **o):
    return {who: {"to": to, "speed": speed, **o}}


# ---- el cronómetro de la esquina: segundos sin parpadear desde que Sticky acepta el reto -------------------------------
SINCE = 17.0
tj = RS / "voice" / "timing.json"


def reloj():
    return [{"thing": "digital watch", "corner": True, "since": SINCE}]


ATRAPADO = lambda who, at_s=0.3, **o: [{"thing": "bubble trap", "owner": who, "at_s": at_s, **o}]
FLOTA = lambda on=0.3: [K(on=on, pose="st_burbuja", rise=2.6, ease="smooth"), K(on=on + 0.2, loop="st_flotar")]
FLOTANDO = [K(pose="st_burbuja", rise=2.6), K(on=0.05, loop="st_flotar")]
CARTEL = lambda **o: [{"thing": "rule sign", "at": E_CARTEL, "facing": "camera", "title": "REGLA #2", "text": "PROHIBIDO|PARPADEAR", "eye": True, "scenery": True, **o}]
OJO = lambda state="watch", m=E_BOT, **o: [{"thing": "eye bot", "at": m, "facing": "camera", "state": state, "height": 6, **o}]
MEDIDOR = lambda state="ok", **o: [{"thing": "lie meter", "state": state, **o}]
BOTS = lambda state="watch": OJO(state, C_BOT1) + [{"thing": "eye bot", "at": C_BOT2, "facing": "camera", "state": state, "height": 6.5}]
BURBUJAS = lambda front=False: [{"thing": "soap bubbles", "n": 16 if not front else 10, "front": front}]
LUCES = [{"thing": "neon sign", "at": [-10.0, -15.0], "facing": "camera", "text": "SIN PARPADEAR", "scenery": True},
         {"thing": "neon sign", "at": [10.0, -15.0], "facing": "camera", "text": "DULCES SUEÑOS", "scenery": True}]
ALMOHADA = [{"thing": "giant pillow", "hold": True, "owner": "pestaneo", "size": 2}]
LINEA = [{"thing": "white line", "at": S_LINEA, "facing": "camera", "scenery": True}]
CARTEL3 = lambda **o: [{"thing": "town sign", "at": S_CARTEL, "facing": "camera", "title": "PUEBLO #3", "text": "PROHIBIDO|REÍRSE", "float": True, "color": "#ffd21f", "scenery": True, **o}]
NOTI3 = lambda at_s=0.0: [{"thing": "notification", "title": "PUEBLO #3", "text": "PROHIBIDO REÍRSE", "at_s": at_s, "y": 0.3}]
ALERTA = lambda at_s=0.0: [{"thing": "notification", "title": "¡ALERTA!", "text": "¡YA CASI PARPADEA!", "at_s": at_s, "y": 0.25}]

ENTRADA, CALLE, SALIDA = "la entrada del pueblo", "la calle de las burbujas", "la salida del pueblo"

beats = [
 # --- 1. el gancho: el cartel de la regla y el niño que parpadea ------------------------------------------------------
 {"line": "¡En este pueblo, si parpadeas una sola vez... quedas atrapado!", "place": ENTRADA, "time": "noon", "voice": NARRADOR, "pause": 0.9,
  "blocking": {"nino": {"at": E_NINO, "facing": "camera"}, "sticky": {"at": E_STICKY_ENTRA}},
  "shots": [S(0, "wide", ["nino"], "a kid in a colorful cap holds his eyes wide open with his fingers under a giant sign with a crossed-out eye", "nino", "wide", "stare",
              CARTEL(scenery=False), act={"nino": [K(pose="st_ojos", ease="smooth"), K(on=0.3, loop="st_sudar")]}, sfx="reloj_tictac"),
            S("parpadeas", "medium", ["nino"], "the kid blinks without wanting to and a giant bubble swallows him and lifts him up", "nino", "front", None,
              CARTEL() + ATRAPADO("nino", 0.45), act={"nino": [K(pose="st_ojos", face="sleep"), K(on=0.4, face="shock")] + FLOTA(0.45)}, sfx="boing"),
            S("atrapado", "wide", ["nino", "sticky"], "the kid floats inside his bubble while Sticky walks into the colorful square", "nino", "wide",
              {"sticky": "worried", "nino": "cry"}, CARTEL() + ATRAPADO("nino", 0), move=walk("sticky", E_STICKY),
              act={"nino": FLOTANDO}, sfx="pasos")]},
 # --- 2. el Guardia Ojo revisa a los vecinos ----------------------------------------------------------------------------
 {"line": "¡Mantengan los ojos abiertos! Cero parpadeos.", "place": ENTRADA, "voice": V_OJO, "pitch": "-12%", "pause": 0.2,
  "blocking": {"nino2": {"at": E_N2, "facing": "camera"}, "vecina": {"at": E_VE, "facing": "camera"}, "sticky": {"at": E_ESPERA}},
  "shots": [S(0, "wide", ["nino2", "vecina"], "a floating robot shaped like a giant eye scans two neighbors standing in line", "nino2", "wide",
              {"nino2": "nervous", "vecina": "worried"}, OJO("scan"), act={"nino2": [K(pose="hug_self")], "vecina": [K(pose="clutch")]}, sfx="clic"),
            S("cero", "medium", ["nino2", "vecina"], "the eye robot floats in front of the two neighbors, its red pupil sweeping left and right", "vecina", "front",
              {"nino2": "scared", "vecina": "nervous"}, OJO("scan"), act={"nino2": [K(pose="st_ojos")], "vecina": [K(pose="hug_self")]})]},
 {"line": "¡No voy a parpadear, nunca jamás!", "place": ENTRADA, "voice": V_NINO, "pitch": "+18%", "pause": 0.3,
  "shots": [S(0, "medium", ["nino2"], "a gust of wind blows into the boy's face; he trembles but keeps his eyes open", "nino2", "front", "stare",
              OJO("scan") + [{"thing": "wind gust", "owner": "nino2", "at_s": 0.1}], act={"nino2": [K(pose="st_ojos"), K(on=0.2, loop="st_temblar")]}, sfx="viento"),
            S("nunca", "medium", ["nino2"], "the boy passes the test: a green sign pops over his head", "nino2", "left", "grin",
              OJO() + MEDIDOR("ok", owner="nino2"), act={"nino2": [K(pose="arms_up", ease="quick")]}, sfx="ding")]},
 {"line": "¡Ay, qué bonito confeti!", "place": ENTRADA, "voice": V_VECINA, "pause": 0.6,
  "shots": [S(0, "medium", ["vecina"], "the eye robot throws colorful confetti in the old lady's face; she blinks from the surprise", "vecina", "front", None,
              OJO() + [{"thing": "confetti", "owner": "vecina", "at_s": 0.0}], act={"vecina": [K(pose="shock", face="oh"), K(on=0.55, face="sleep")]}, sfx="corcho_botella"),
            S("confeti", "wide", ["vecina", "nino2"], "pop: a pink bubble-gum bubble wraps the old lady and lifts her up", "vecina", "wide",
              {"vecina": "shock", "nino2": "oh"}, OJO() + ATRAPADO("vecina", 0.15, gum=True),
              act={"vecina": FLOTA(0.15), "nino2": [K(pose="hands_on_head", look="vecina")]}, sfx="pop")]},
 # --- 3. Sticky entra al reto -------------------------------------------------------------------------------------------
 {"line": "¿No parpadear? Fácil. Tengo el modo turbo activado.", "place": ENTRADA, "voice": V_STICKY, "pause": 0.3,
  "blocking": {"sticky": {"at": E_RETO, "facing": "camera"}},
  "shots": [S(0, "medium", ["sticky"], "Sticky straightens his blue scarf, then adjusts his black glasses, confident", "sticky", "front", None,
              CARTEL(), talk="sticky", act=act(K(pose="st_bufanda", ease="smooth", face="smirk"), K(on=1.6, pose="st_gafas", ease="smooth", face="determined"))),
            S("tengo", "wide", ["sticky"], "Sticky checks his digital watch and stares straight ahead: the no-blink timer starts in the corner", "sticky", "wide", None,
              CARTEL() + reloj(), talk="sticky", act=act(K(pose="st_mira_reloj", ease="smooth", face="squint"), K(on=0.9, face="determined")), sfx="reloj_tictac")]},
 {"line": "Pero Sticky todavía no conocía el truco del Guardián del Sueño...", "place": CALLE, "time": "evening", "voice": NARRADOR, "pause": 0.8,
  "blocking": {"sticky": {"at": C_ENTRA}, "pestaneo": {"at": C_PEST0, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky walks down a street full of colorful lights and floating soap bubbles", "sticky", "wide", "worried",
              LUCES + BURBUJAS() + reloj(), move=walk("sticky", C_STICKY), sfx="pasos"),
            S("truco", "wide", ["pestaneo"], "a strange man in blue night pajamas with a giant pillow walks out between two eye robots", "pestaneo", "wide", "smirk",
              LUCES + BURBUJAS() + BOTS() + ALMOHADA + reloj(), move=walk("pestaneo", C_PEST), sfx="latido")]},
 # --- 4. el Señor Pestañeo -----------------------------------------------------------------------------------------------
 {"line": "¡Bienvenido al Pueblo número dos! Aquí nadie aguanta más de treinta segundos.", "place": CALLE, "voice": V_PESTANEO, "pitch": "+6%", "pause": 0.3,
  "shots": [S(0, "wide", ["pestaneo", "sticky"], "Mister Blink opens his arms to welcome Sticky, his two eye robots floating behind him", "pestaneo", "wide",
              {"pestaneo": "grin", "sticky": "worried"}, LUCES + BURBUJAS() + BOTS() + ALMOHADA + reloj(), talk="pestaneo",
              act={"pestaneo": [K(pose="tada", ease="smooth")]}, sfx="boom"),
            S("nadie", "medium", ["pestaneo"], "Mister Blink points at Sticky with a sleepy, sly smile", "pestaneo", "front", "smirk",
              LUCES + BURBUJAS() + ALMOHADA + reloj(), talk="pestaneo", act={"pestaneo": [K(pose="point_accuse", look="sticky")]}),
            S("treinta", "wide", ["sticky", "pestaneo"], "Sticky and Mister Blink face each other in the street of lights", "sticky", "two",
              {"sticky": "stare", "pestaneo": "smirk"}, LUCES + BURBUJAS() + BOTS() + ALMOHADA + reloj(), talk="pestaneo",
              act={"sticky": [K(pose="arms_crossed")], "pestaneo": [K(pose="hands_on_hips")]})]},
 {"line": "Si Sticky parpadeaba, perdía el juego antes de salir.", "place": CALLE, "voice": NARRADOR, "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky stares with his eyes wide open, a drop of sweat on his bald head", "sticky", "front", "stare",
              LUCES + BURBUJAS() + reloj(), act=act(K(pose="clutch"), K(on=0.2, loop="st_sudar")), sfx="reloj_tictac"),
            S("juego", "wide", ["pestaneo", "sticky"], "Mister Blink fluffs his giant pillow while the eye robots scan Sticky", "pestaneo", "wide",
              {"pestaneo": "smirk", "sticky": "worried"}, LUCES + BURBUJAS() + BOTS("scan") + ALMOHADA + reloj(),
              act={"pestaneo": [K(pose="hold_up"), K(on=0.6, pose="st_dedo", ease="quick")], "sticky": [K(pose="hug_self")]}, sfx="snap")]},
 # --- 5. los trucos para hacerlo parpadear ------------------------------------------------------------------------------
 {"line": "¡Mira el gato! ¡Mira las luces! ¡Parpadea ya!", "place": CALLE, "voice": V_PESTANEO, "pitch": "+6%", "pause": 0.3,
  "blocking": {"gato": {"at": C_GATO, "facing": "camera"}, "sticky": {"at": C_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["gato", "sticky"], "a giant cat does pirouettes in front of Sticky, who keeps staring without blinking", "gato", "wide",
              {"gato": "cat", "sticky": "stare"}, LUCES + BURBUJAS() + reloj(), talk="pestaneo",
              act={"gato": [K(seq="st_pirueta")], "sticky": [K(pose="arms_crossed")]}, sfx="boing"),
            S("luces", "medium", ["sticky"], "soap bubbles float right in front of Sticky's face; he doesn't move", "sticky", "front", "determined",
              LUCES + BURBUJAS(True) + reloj(), talk="pestaneo", act=act(K(pose="arms_crossed"), K(on=0.1, loop="st_temblar")), sfx="whoosh"),
            S("parpadea", "medium", ["sticky"], "a warning sign pops up in front of Sticky: ALMOST BLINKING!", "sticky", "right", "sweat",
              LUCES + BURBUJAS() + ALERTA(0.1) + reloj(), talk="pestaneo", act=act(K(pose="clutch"), K(on=0.1, loop="st_sudar")), sfx="riser")]},
 {"line": "Los ojos le picaban, pero Sticky no cedía ni un milímetro.", "place": CALLE, "voice": NARRADOR, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "Sticky's eyes water but he keeps them wide open", "sticky", "front", "tear",
              LUCES + BURBUJAS() + reloj(), blocking=at("sticky", C_STICKY, facing="camera"), act=act(K(pose="hug_self"), K(on=0.1, loop="st_temblar")), sfx="latido"),
            S("pero", "medium", ["sticky"], "Sticky stays perfectly still, serious and focused", "sticky", "left", "determined",
              LUCES + BURBUJAS() + reloj(), act=act(K(pose="arms_crossed"))),
            S("ni", "wide", ["pestaneo", "sticky", "gato"], "Mister Blink stomps in frustration; the giant cat scratches its head", "pestaneo", "wide",
              {"pestaneo": "angry", "sticky": "cool", "gato": "confused"}, LUCES + BURBUJAS() + ALMOHADA + reloj(),
              act={"pestaneo": [K(pose="stomp_arms")], "gato": [K(pose="think")], "sticky": [K(pose="hands_on_hips")]})]},
 # --- 6. el truco maestro de Sticky -------------------------------------------------------------------------------------
 {"line": "¿Y si mejor parpadeas tú primero?", "place": CALLE, "voice": V_STICKY, "pause": 0.3,
  "blocking": {"sticky": {"at": C_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky raises his digital watch with a sly smile and it projects a blue hologram that says SYSTEM PAUSE at the eye robot", "sticky", "wide", None,
              LUCES + BOTS() + [{"thing": "watch holo", "owner": "sticky", "at_s": 0.6, "side": "left"}] + reloj(), talk="sticky",
              act=act(K(pose="st_mira_reloj", ease="smooth", face="smirk"), K(on=0.55, pose="hold_up", reach={"armR": "eye bot"}, face="grin")), sfx="revelacion")]},
 {"line": "¡Error! ¿Cómo se supone que parpadee un robot?", "place": CALLE, "voice": V_OJO, "pitch": "-20%", "speed": 0.95, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "the eye robots glitch: their pupils spin and a red ERROR sign blinks above them", "sticky", "wide", "grin",
              LUCES + BOTS("error") + MEDIDOR("what", pos=[0.5, 0.25]) + reloj(), act=act(K(pose="hands_on_hips")), sfx="glitch"),
            S("supone", "medium", ["sticky"], "Sticky walks calmly past the confused robots toward the end of the street", "sticky", "wide", "cool",
              LUCES + BOTS("error") + reloj(), move=walk("sticky", C_SALE)),
            S("robot", "medium", ["pestaneo"], "Mister Blink grabs his head in disbelief", "pestaneo", "front", "shock",
              LUCES + BURBUJAS() + reloj(), act={"pestaneo": [K(pose="hands_on_head", ease="quick")]}, sfx="ding")]},
 # --- 7. la salida y el giro del Pueblo #3 --------------------------------------------------------------------------------
 {"line": "Sticky logró salir sin parpadear... ¡pero el Pueblo número tres será mucho más difícil!", "place": SALIDA, "time": "morning", "voice": NARRADOR, "pause": 0.5,
  "blocking": {"sticky": {"at": S_ANTES}},
  "shots": [S(0, "wide", ["sticky"], "in the bright morning, Sticky walks across the white line at the edge of town", "sticky", "wide", "happy",
              LINEA + reloj(), move=walk("sticky", S_DESPUES, facing="camera"), sfx="pasos"),
            S("pero", "wide", ["sticky"], "Sticky takes a deep breath, relieved, hands on his hips", "sticky", "front", "smile",
              LINEA + reloj(), blocking=at("sticky", S_DESPUES, facing="camera"), act=act(K(pose="hands_on_hips", ease="smooth"))),
            S("mucho", "medium", ["sticky"], "a new floating sign pops up in front of Sticky: TOWN #3: NO LAUGHING; he facepalms, here we go again", "sticky", "front", "bored",
              LINEA + NOTI3(0.1) + reloj(), act=act(K(pose="facepalm", ease="quick")), sfx="corte_seco")]},
 {"line": "¿Tú cuánto tiempo aguantarías sin parpadear? El comentario más creativo... ¡sale como personaje en el próximo capítulo!",
  "place": SALIDA, "voice": NARRADOR, "speed": 1.2,
  "blocking": {"aldeano": {"at": S_ALDEANO, "facing": "camera"}},
  "shots": [S(0, "wide", ["aldeano"], "aldeano looks straight at the camera and points up", "aldeano", "wide", "smirk",
              LINEA + [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}] + NOTI3(), act={"aldeano": [K(pose="point_accuse")]}),
            S("sale", "medium", ["aldeano"], "aldeano cheers at the camera", "aldeano", "front", "happy",
              LINEA + [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"aldeano": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

# el cronómetro arranca cuando Sticky dice "activado"
if tj.exists():
    T = json.loads(tj.read_text(encoding="utf-8-sig"))
    i = next(k for k, b in enumerate(beats) if b["line"].startswith("¿No parpadear?"))
    if len(T["lines"]) == len(beats):
        L = T["lines"][i]
        w = next((x for x in L["words"] if x["word"].lower().startswith("activado")), None)
        SINCE = round(w["start"] if w else L["end"], 2)
        for b in beats:
            for s in b["shots"]:
                for h in s.get("has", []):
                    if h.get("thing") == "digital watch" and h.get("corner"):
                        h["since"] = SINCE
print("cronómetro desde:", SINCE, "s")

story = {
 "title": "En este pueblo está PROHIBIDO PARPADEAR", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "comedy",
 "taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.2, "gap": 1.0, "hold": 2.4}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": SECUENCIAS,
 "seed": 590505, "voice": {"provider": "free", "id": NARRADOR},
 "keys": ["parpadear", "parpadeas", "atrapado", "turbo", "sueño", "gato", "error", "robot", "reírse", "comentario"],
 "music": "audio/local/musica/misterio.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista del canal, que llega al Pueblo #2"},
  {"name": "nino", "preset": "gen alpha kid", "why": "el niño de gorra de colores que parpadea y queda en una burbuja",
   "look": {"preset": "gen alpha kid", "wear": [["cap", "#ff5fb0"]]}},
  {"name": "nino2", "preset": "school kid", "why": "el niño de la mochila que aguanta el viento sin parpadear",
   "look": {"preset": "school kid", "wear": [["backpack", "#2a7af2"]]}},
  {"name": "vecina", "preset": "old lady", "why": "la vecina a la que el confeti hace parpadear"},
  {"name": "pestaneo", "why": "el Señor Pestañeo, Guardián del Sueño: pijama de estrellas, gorro de dormir y almohada gigante", "face": "sleepy",
   "look": {"skin": "#f1d3b3", "hair": {"style": "none"}, "top": {"kind": "graphic", "color": "#26307a", "text": "★", "ink": "#ffd21f"},
            "pants": {"kind": "plain", "color": "#26307a"}, "wear": [["slouchy", "#3a46a8"], ["moustache", "#e8e8ea"]]}},
  {"name": "gato", "preset": "cat kid", "why": "el gato gigante que hace piruetas para distraer a Sticky", "look": {"preset": "cat kid", "scale": 1.4}},
  {"name": "aldeano", "preset": "mailman", "why": "el vecino del cierre que mira a cámara"}],
 "places": [
  {"name": ENTRADA, "build": "world:market", "theme": "sunny"},
  {"name": CALLE, "build": "world:downtown", "theme": "sunny", "view": "road"},
  {"name": SALIDA, "build": "world:hills", "theme": "sunny"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo5")
    b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print("story.json:", len(beats), "líneas")
