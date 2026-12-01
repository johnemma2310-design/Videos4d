"""Genera roblox-shorts/story.json del Capítulo 4 (En este pueblo NADIE puede decir la VERDAD).
Uso: python roblox-shorts-personajes/hacer_cap4.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo4 --force)

Sigue docs/GUIA_DIRECCION.md: cada toma con acción (act/move), cámara abierta y calmada, insertos de los objetos clave.
Novedades: diálogos con voz propia por personaje ("voice" y "pitch" por línea, parche 12), el medidor del collar sobre la
cabeza (custom/lie-meter.js), el escáner del guardia, el cartel de la regla, el cortocircuito y la notificación final.
El reloj de la esquina es una cuenta regresiva en vivo que llega a 00:00 cuando Sticky mira su reloj en la salida
(se calcula con voice/timing.json: correr este script otra vez después de node voice.mjs make)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"

# ---- voces (edge-tts gratis) -----------------------------------------------------------------------------------------
NARRADOR = "es-US-AlonsoNeural"
V_STICKY = "es-MX-JorgeNeural"
V_CIUDADANO = "es-AR-TomasNeural"
V_CHICA = "es-MX-DaliaNeural"
V_GUARDIA = "es-ES-AlvaroNeural"          # grave y seco ("pitch" -18 %)
V_ALCALDE = "es-CO-GonzaloNeural"

# ---- marcas (de node render.mjs world; ver world.txt) -----------------------------------------------------------------
P_CARTEL = [-8.0, -14.0]       # el cartel de la regla, al fondo de la plaza
P_STICKY = [3.0, -3.0]         # Sticky mirando el cartel
P_CIUDADANO = [-4.0, -4.0]
C_GUARDIA, C_CHICA, C_STICKY_PASA, C_STICKY = [0.5, -1.0], [-3.7, 0.6], [9.0, -7.0], [5.2, -4.0]
A_GATE, A_ALCALDE, A_G1, A_G2, A_STICKY, A_ENTRA = [0.0, -14.0], [0.0, -6.0], [-3.4, -9.5], [3.4, -9.5], [0.0, 3.0], [0.0, 11.0]
S_LINEA, S_ANTES, S_DESPUES, S_ALDEANO = [0.0, -2.0], [0.0, -9.0], [0.0, 3.0], [-3.0, 0.0]

# ---- animación propia (se guarda en la biblioteca compartida del motor) ----------------------------------------------
GESTOS = {
 "st_gafas": {"why": "adjusts his glasses with one finger, confident", "armR": [150, -38], "head": [-4, 0, 0]},
 "st_corbatin": {"why": "straightens the bow tie at the neck with both hands", "armL": [125, -48], "armR": [125, -48], "head": [10, 0, 0]},
 "st_dedo": {"why": "raises one finger: he has an idea", "snap": True, "armR": [168, 8], "head": [-6, 0, 0]},
 "st_cielo": {"why": "points up at the sky, smiling too hard", "armR": [165, 15], "head": [-18, 0, 0]},
 "st_calva": {"why": "rubs the top of his bald head, proud of the 'haircut'", "armR": [172, -30], "head": [6, 0, 0]},
 "st_aplauso": {"why": "both hands together in front of the chest, clapping", "armL": [88, -42], "armR": [88, -42]},
 "st_bloquear": {"why": "arm stretched out sideways, blocking the way", "armR": [90, 78], "torso": [0, 0, 0]},
 "st_bloquear_izq": {"why": "left arm stretched out sideways toward the person next to him, blocking the way", "armL": [90, 78]},
}
BUCLES = {
 "st_aplaudir": {"ch": "armR", "axis": 1, "amp": 12, "hz": 1.6, "why": "slow claps"},
 "st_sudar": {"ch": "head", "axis": 2, "amp": 4, "hz": 6, "why": "nervous little head shakes, sweating"},
 "st_salsa": {"ch": "torso", "axis": 1, "amp": 9, "hz": 2.2, "head": True, "why": "a tiny salsa sway of the hips"},
}
SECUENCIAS = {}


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


# ---- la cuenta regresiva de la esquina ----------------------------------------------------------------------------------
UNTIL = 52.0
tj = RS / "voice" / "timing.json"


def reloj():
    return [{"thing": "digital watch", "corner": True, "until": UNTIL}]


CARTEL = lambda **o: [{"thing": "rule sign", "at": P_CARTEL, "facing": "camera", "scenery": True, **o}]
MEDIDOR = lambda state="lie", **o: [{"thing": "lie meter", "state": state, **o}]
ESCANER = lambda light="red", **o: [{"thing": "truth scanner", "hold": True, "owner": "guardia", "light": light, **o}]
NEON = [{"thing": "neon sign", "at": [-10.0, -15.0], "facing": "camera", "text": "ALCALDÍA", "scenery": True},
        {"thing": "neon sign", "at": [10.0, -15.0], "facing": "camera", "text": "MENTIRAS 24H", "scenery": True}]
GATE = lambda **o: [{"thing": "town gate", "at": A_GATE, "facing": "camera", "scenery": True, **o}]
LINEA = [{"thing": "white line", "at": S_LINEA, "facing": "camera", "scenery": True}]
CHISPAS = [{"thing": "short circuit", "at_s": 0.25, "spread": 0.27}]
NOTI = lambda at_s=0.0: [{"thing": "notification", "title": "PUEBLO #2", "text": "PROHIBIDO PARPADEAR", "at_s": at_s, "y": 0.3}]

PLAZA, CALLE, CALLEJON, SALIDA = "la plaza del pueblo", "el camino del parque", "el callejón del alcalde", "la salida del pueblo"
TRIO = {"alcalde": {"at": A_ALCALDE, "facing": "camera"}, "guardia": {"at": A_G1, "facing": "camera"}, "guardia2": {"at": A_G2, "facing": "camera"}}

beats = [
 # --- 1. el gancho: la plaza con la regla ------------------------------------------------------------------------------
 {"line": "En este pueblo, si dices una sola verdad... desapareces al instante.", "place": PLAZA, "time": "noon", "voice": NARRADOR, "pause": 0.6,
  "blocking": {"sticky": {"at": P_STICKY}, "ciudadano": {"at": P_CIUDADANO, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky stands in the sunny town square looking up at a giant red digital sign", "sticky", "wide", "confused",
              CARTEL(scenery=False) + reloj(), act=act(K(pose="peek", ease="smooth")), sfx="riser"),
            S("desapareces", "medium", ["sticky"], "Sticky looks up at the blinking red rule sign, shocked", "sticky", "right", "shock",
              CARTEL(scenery=False) + reloj(), act=act(K(pose="hands_on_head", ease="quick")))]},
 {"line": "¡Qué día tan horrible!", "place": PLAZA, "voice": V_CIUDADANO, "pause": 0.2,
  "shots": [S(0, "medium", ["ciudadano", "sticky"], "a citizen in a green shirt points at the bright sun and smiles nervously; his collar glows green", "ciudadano", "front",
              {"ciudadano": "nervous", "sticky": "confused"}, CARTEL() + MEDIDOR("lie", at_s=0.5) + reloj(), talk="ciudadano",
              act={"ciudadano": [K(pose="st_cielo", ease="smooth")], "sticky": [K(pose="arms_crossed", look="ciudadano")]}, sfx="ding")]},
 {"line": "Aquí todos llevan un collar que detecta la verdad.", "place": PLAZA, "voice": NARRADOR, "pause": 0.8,
  "shots": [S(0, "medium", ["ciudadano"], "the citizen's green collar glows on his neck as he walks away", "ciudadano", "right", "smile",
              CARTEL() + reloj(), move=walk("ciudadano", [-12.0, 4.0])),
            S("collar", "medium", ["sticky"], "Sticky raises his arm and checks his digital watch, then looks up alarmed", "sticky", "front", "worried",
              CARTEL() + reloj(), act=act(K(pose="st_mira_reloj", ease="smooth"), K(on=1.2, pose="shock", ease="quick")))]},
 # --- 2. la regla en acción: el guardia y la chica ---------------------------------------------------------------------
 {"line": "¿Te gusta mi nuevo corte de pelo?", "place": CALLE, "time": "day", "voice": V_GUARDIA, "pitch": "-18%", "pause": 0.15,
  "blocking": {"guardia": {"at": C_GUARDIA, "facing": "camera"}, "chica": {"at": C_CHICA, "facing": "camera"}, "sticky": {"at": C_STICKY_PASA}},
  "shots": [S(0, "wide", ["guardia", "chica", "sticky"], "a bald guard with a red visor stops a girl with a backpack while Sticky walks by in the back", "guardia", "wide",
              {"guardia": "smirk", "chica": "scared", "sticky": "worried"}, reloj(), talk="guardia",
              act={"guardia": [K(pose="st_calva", ease="smooth")], "chica": [K(pose="hug_self")]}, move=walk("sticky", C_STICKY, "sneak"), sfx="pasos")]},
 {"line": "¡Es... el mejor peinado del mundo!", "place": CALLE, "voice": V_CHICA, "pause": 0.35,
  "shots": [S(0, "wide", ["chica", "guardia"], "the girl sweats and forces a big smile; her collar blinks green", "chica", "front",
              {"chica": "sweat", "guardia": "happy"}, MEDIDOR("lie", from_="scan") + reloj(), talk="chica",
              act={"chica": [K(pose="tada", ease="quick"), K(on=0.3, loop="st_sudar")], "guardia": [K(pose="hands_on_hips", look="chica")]}, sfx="ding"),
            S("mundo", "medium", ["chica", "guardia"], "the guard lets her pass and the girl hurries away down the street", "chica", "left",
              {"chica": "nervous", "guardia": "smile"}, reloj(), move=walk("chica", [-14.0, 10.0], "hurry"),
              act={"guardia": [K(pose="wave", look="chica")]})]},
 # --- 3. la primera trampa de Sticky -----------------------------------------------------------------------------------
 {"line": "Tú, el del esmoquin. ¿Tienes miedo ahora mismo?", "place": CALLE, "voice": V_GUARDIA, "pitch": "-18%", "pause": 0.3,
  "shots": [S(0, "wide", ["guardia", "sticky"], "the guard steps in front of Sticky, blocking the way out of town", "guardia", "wide",
              {"guardia": "angry", "sticky": "worried"}, ESCANER("red") + reloj(), talk="guardia",
              blocking={"guardia": {"at": [0.6, -4.0], "facing": "camera"}, "sticky": {"at": C_STICKY, "facing": "camera"}}, act={"guardia": [K(on=0.9, pose="st_bloquear_izq")]}, sfx="pasos"),
            S("miedo", "medium", ["guardia", "sticky"], "the guard points his red scanner light at Sticky's blue scarf", "sticky", "two",
              {"guardia": "sharp", "sticky": "worried"}, ESCANER("red") + MEDIDOR("scan") + reloj(), talk="guardia",
              act={"guardia": [K(pose="hold_up", reach={"armR": "sticky"})]}, sfx="glitch")]},
 {"line": "Para nada. Estoy pensando en bailar salsa.", "place": CALLE, "voice": V_STICKY, "pause": 0.8,
  "shots": [S(0, "medium", ["sticky", "guardia"], "Sticky calmly adjusts his black glasses with one finger and smiles", "sticky", "front",
              {"sticky": "cool", "guardia": "sharp"}, ESCANER("scan", at_s=1.6) + MEDIDOR("scan") + reloj(), talk="sticky",
              act={"sticky": [K(pose="st_gafas", ease="smooth")], "guardia": [K(pose="hold_up", look="sticky")]}),
            S("salsa", "medium", ["sticky", "guardia"], "Sticky sways a little salsa step; the scanner and his meter turn green", "sticky", "front",
              {"sticky": "smirk", "guardia": "confused"}, ESCANER("green") + MEDIDOR("lie") + reloj(), talk="sticky",
              act={"sticky": [K(pose="hands_on_hips"), K(on=0.1, loop="st_salsa")], "guardia": [K(pose="hold_up", look="sticky")]}, sfx="ding")]},
 # --- 4. el callejón del alcalde ----------------------------------------------------------------------------------------
 {"line": "Pero el alcalde conocía el único punto débil de Sticky...", "place": CALLEJON, "time": "night", "voice": NARRADOR, "pause": 0.8,
  "blocking": {**TRIO, "sticky": {"at": A_ENTRA}},
  "shots": [S(0, "wide", ["sticky"], "Sticky walks into a dark alley lit by red neon signs", "sticky", "wide", "worried",
              NEON + GATE() + reloj(), move=walk("sticky", A_STICKY, "sneak"), sfx="pasos"),
            S("punto", "wide", ["alcalde", "guardia", "guardia2"], "the mayor in a golden suit and top hat claps slowly between two guards, in front of the town gate", "alcalde", "wide",
              {"alcalde": "fang", "guardia": "sharp", "guardia2": "sharp"}, NEON + GATE() + reloj(),
              act={"alcalde": [K(pose="st_aplauso", ease="smooth"), K(on=0.2, loop="st_aplaudir")], "guardia": [K(pose="arms_crossed")], "guardia2": [K(pose="arms_crossed")]},
              sfx="boom_grave")]},
 {"line": "Nadie ha logrado cruzar mi puerta. Responde esto y eres libre.", "place": CALLEJON, "voice": V_ALCALDE, "pitch": "-8%", "pause": 0.3,
  "shots": [S(0, "wide", ["alcalde", "sticky"], "the mayor spreads his arms in front of the barred gate; Sticky keeps his distance", "alcalde", "wide",
              {"alcalde": "smirk", "sticky": "worried"}, NEON + GATE(scenery=False) + reloj(), talk="alcalde",
              act={"alcalde": [K(pose="tada", ease="smooth")], "sticky": [K(pose="clutch")]}),
            S("responde", "medium", ["alcalde"], "the mayor leans forward and points at Sticky", "alcalde", "front", "sharp",
              NEON + GATE() + reloj(), talk="alcalde", act={"alcalde": [K(pose="point_accuse", look="sticky")]})]},
 # --- 5. la pregunta imposible ------------------------------------------------------------------------------------------
 {"line": "Dime ahora mismo... ¿la siguiente frase que vas a decir es una mentira?", "place": CALLEJON, "voice": V_ALCALDE, "pitch": "-8%", "pause": 1.0,
  "shots": [S(0, "wide", ["alcalde", "sticky"], "three-quarter view: the mayor on the left points at Sticky's watch, Sticky on the right", "alcalde", "left",
              {"alcalde": "fang", "sticky": "sweat"}, NEON + GATE() + reloj(), talk="alcalde",
              act={"alcalde": [K(pose="point_accuse", reach={"armR": "sticky"}, look="sticky")], "sticky": [K(pose="st_mira_reloj")]}),
            S("mentira", "medium", ["sticky"], "Sticky sweats behind his black glasses, trembling", "sticky", "front", "sweat",
              NEON + GATE() + reloj(), act=act(K(pose="hug_self"), K(on=0.1, loop="st_sudar")), sfx="latido")]},
 {"line": "Si decía que sí, estaba diciendo la verdad... y desaparecería.", "place": CALLEJON, "voice": NARRADOR, "pause": 1.1,
  "shots": [S(0, "medium", ["sticky"], "Sticky stares at his digital watch as it counts down", "sticky", "right", "scared",
              NEON + GATE() + reloj(), act=act(K(pose="st_mira_reloj", ease="smooth"), K(on=0.3, loop="st_sudar")), sfx="reloj_tictac"),
            S("estaba", "wide", ["alcalde", "guardia", "guardia2", "sticky"], "the mayor and his guards lean in, waiting; Sticky alone in the red light", "sticky", "wide",
              {"alcalde": "fang", "guardia": "sharp", "guardia2": "sharp", "sticky": "scared"}, NEON + GATE() + reloj(),
              act={"alcalde": [K(pose="hands_on_hips", look="sticky")], "guardia": [K(pose="arms_crossed", look="sticky")], "guardia2": [K(pose="arms_crossed", look="sticky")], "sticky": [K(pose="clutch")]}),
            S("y", "medium", ["sticky"], "Sticky alone in the red neon light, trembling and swallowing hard", "sticky", "left", "scared",
              NEON + GATE() + reloj(), act=act(K(pose="clutch"), K(on=0.1, loop="st_temblar")), sfx="latido")]},
 # --- 6. el colapso del sistema -----------------------------------------------------------------------------------------
 {"line": "¡No sé qué voy a decir, y además tú eres el alcalde más honesto del universo!", "place": CALLEJON, "voice": V_STICKY, "pause": 0.2,
  "shots": [S(0, "medium", ["sticky"], "Sticky raises one finger with a sly smile", "sticky", "front", "smirk",
              NEON + GATE() + reloj(), talk="sticky", act=act(K(pose="st_dedo", ease="quick"))),
            S("eres", "medium", ["sticky", "alcalde"], "Sticky points at the mayor while he talks; the mayor's collar starts to blink red", "sticky", "two",
              {"sticky": "grin", "alcalde": "shock"}, NEON + GATE() + reloj(), talk="sticky",
              act={"sticky": [K(pose="point_accuse", look="alcalde")], "alcalde": [K(pose="shock")]})]},
 {"line": "Error... paradoja detectada...", "place": CALLEJON, "voice": V_GUARDIA, "pitch": "-30%", "speed": 0.95, "pause": 0.9,
  "shots": [S(0, "wide", ["alcalde", "guardia", "guardia2"], "the mayor's and the guards' collars short-circuit: sparks and blue smoke", "alcalde", "wide",
              {"alcalde": "dizzy", "guardia": "spiral", "guardia2": "dizzy"}, NEON + GATE() + CHISPAS + MEDIDOR("error", pos=[0.5, 0.3]) + reloj(), talk="guardia",
              act={"alcalde": [K(pose="hands_on_head"), K(on=0.2, loop="jitter")], "guardia": [K(pose="shock"), K(on=0.2, loop="jitter")], "guardia2": [K(pose="hands_on_head"), K(on=0.3, loop="jitter")]},
              sfx="glitch"),
            S("detectada", "wide", ["alcalde", "sticky"], "Sticky slips past the smoking mayor toward the open gate", "alcalde", "left", {"alcalde": "dizzy", "sticky": "grin"},
              NEON + GATE(open=True) + [{"thing": "short circuit", "at_s": 0.0}] + reloj(), move=walk("sticky", [3.5, -11.0], "hurry"), sfx="boom")]},
 # --- 7. la salida al amanecer y el giro ----------------------------------------------------------------------------------
 {"line": "Sticky sobrevivió a la mentira... pero lo que lo esperaba afuera era peor.", "place": SALIDA, "time": "morning", "voice": NARRADOR, "pause": 0.6,
  "blocking": {"sticky": {"at": S_ANTES}},
  "shots": [S(0, "wide", ["sticky"], "at dawn, Sticky walks across the white line at the edge of town", "sticky", "wide", "happy",
              LINEA + reloj(), move=walk("sticky", S_DESPUES, facing="camera"), sfx="pasos"),
            S("mentira", "medium", ["sticky"], "Sticky straightens his bow tie, relieved", "sticky", "front", "smile",
              LINEA + reloj(), blocking=at("sticky", S_DESPUES, facing="camera"), act=act(K(pose="st_corbatin", ease="smooth"))),
            S("afuera", "medium", ["sticky"], "Sticky checks his watch at 00:00 and a floating notification pops up: TOWN #2: NO BLINKING; he freezes", "sticky", "front", "scream",
              LINEA + reloj() + NOTI(0.25), act=act(K(pose="st_mira_reloj"), K(on=0.3, pose="shock", ease="quick")), sfx="corte_seco")]},
 {"line": "¿Tú qué habrías respondido? El comentario más creativo... ¡sale como personaje en el próximo capítulo!",
  "place": SALIDA, "voice": NARRADOR, "speed": 1.2,
  "blocking": {"aldeano": {"at": S_ALDEANO, "facing": "camera"}},
  "shots": [S(0, "wide", ["aldeano"], "aldeano looks straight at the camera and points up", "aldeano", "wide", "smirk",
              LINEA + [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}] + NOTI(), act={"aldeano": [K(pose="point_accuse")]}),
            S("sale", "medium", ["aldeano"], "aldeano cheers at the camera", "aldeano", "front", "happy",
              LINEA + [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"aldeano": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

# el medidor de la chica: escanea y da el resultado (from_ -> from, para no chocar con la palabra de Python)
for b in beats:
    for s in b["shots"]:
        for h in s.get("has", []):
            if "from_" in h:
                h["from"] = h.pop("from_")

# la cuenta regresiva llega a 00:00 cuando Sticky mira su reloj en la salida
if tj.exists():
    T = json.loads(tj.read_text(encoding="utf-8-sig"))
    i = next(k for k, b in enumerate(beats) if b["line"].startswith("Sticky sobrevivió"))
    if len(T["lines"]) == len(beats):
        L = T["lines"][i]
        w = next((x for x in L["words"] if x["word"].lower().startswith("afuera")), None)
        UNTIL = round((w["start"] if w else L["end"]) + 0.15, 2)
        for b in beats:
            for s in b["shots"]:
                for h in s.get("has", []):
                    if h.get("thing") == "digital watch" and h.get("corner"):
                        h["until"] = UNTIL
print("cuenta regresiva hasta:", UNTIL, "s")

story = {
 "title": "En este pueblo NADIE puede decir la VERDAD", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "horror",
 "taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.2, "gap": 1.0, "hold": 2.4}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": SECUENCIAS,
 "seed": 580404, "voice": {"provider": "free", "id": NARRADOR},
 "keys": ["verdad", "mentira", "collar", "salsa", "alcalde", "paradoja", "parpadear", "comentario"],
 "music": "audio/local/musica/misterio_suspenso.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista del canal, que llega al pueblo de las mentiras"},
  {"name": "ciudadano", "preset": "dad", "why": "un vecino de la plaza que miente para sobrevivir",
   "look": {"preset": "dad", "top": {"kind": "tee", "color": "#3aa655"}, "wear": [["necklace", "#39ff6a"]]}},
  {"name": "chica", "preset": "sister", "why": "una chica del pueblo a la que el guardia pone a prueba",
   "look": {"preset": "sister", "top": {"kind": "hoodie", "color": "#f0a23a"}, "wear": [["backpack", "#d9433a"], ["necklace", "#39ff6a"]]}},
  {"name": "guardia", "preset": "cop", "why": "el guardia calvo del visor rojo que vigila que nadie diga la verdad",
   "look": {"preset": "cop", "skin": "#e8c7a0", "hair": {"style": "none"}, "top": {"kind": "uniform", "color": "#23262e"},
            "pants": {"kind": "plain", "color": "#1a1c22"}, "wear": [["shades", "#e0202a"], ["necklace", "#39ff6a"]]}},
  {"name": "guardia2", "preset": "cop", "why": "el segundo guardia del alcalde, que cuida la puerta de salida",
   "look": {"preset": "cop", "skin": "#8a5a3c", "top": {"kind": "uniform", "color": "#23262e"},
            "pants": {"kind": "plain", "color": "#1a1c22"}, "wear": [["shades", "#e0202a"], ["necklace", "#39ff6a"]]}},
  {"name": "alcalde", "preset": "rich guy", "why": "el alcalde del pueblo, que inventó la regla y cuida la única salida",
   "look": {"preset": "rich guy", "hair": {"style": "none"}, "top": {"kind": "suit", "color": "#d4a52a", "tie": "#7a1010"}, "pants": {"kind": "plain", "color": "#8a6a14"},
            "wear": [["tophat", "#141414"], ["moustache", "#2b1d0e"], ["necklace", "#e0202a"]]}},
  {"name": "aldeano", "preset": "farmer", "why": "el vecino del cierre que mira a cámara"}],
 "places": [
  {"name": PLAZA, "build": "world:plaza", "theme": "sunny"},
  {"name": CALLE, "build": "world:park", "theme": "sunny"},
  {"name": CALLEJON, "build": "world:downtown", "theme": "night", "view": "road"},
  {"name": SALIDA, "build": "world:hills", "theme": "sunny"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo4")
    b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print("story.json:", len(beats), "líneas")
