"""Genera roblox-shorts/story.json del Capítulo 7 (EN ESTE MUNDO, TODOS PUEDEN VER LO QUE PIENSAS!!!).
Uso: python roblox-shorts-personajes/hacer_cap7.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo7 --force)
Guion aprobado por el dueño: docs/guiones/capitulo7.md (fórmula de Gelo, historia nuestra).

Reglas de movimiento (docs/GUIA_DIRECCION.md §3c): bucles ≤ 2 Hz, caminatas hacia la cámara, cada burbuja sobre su dueño.
Música: storytime_podcast (humor) hasta la línea 12 y cruce a piano_emotivo justo cuando el viento vuela el gorro;
la pista mezclada se arma aquí con ffmpeg a partir de voice/timing.json (correr este script otra vez después de la voz)."""
import json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"
NARRA = "es-MX-JorgeNeural"

# ---- marcas ---------------------------------------------------------------------------------------------------------
P_STICKY, P_V1, P_V2, P_V3 = [0.5, -1.0], [-3.6, -2.5], [3.8, -3.0], [-1.5, -5.5]
P_PEPA, P_MAMA, P_BEBE = [-1.8, -1.0], [1.6, -1.2], [2.9, -0.8]
P_AMIGO = [0.0, -1.0]
S_PROFE, S_C1, S_C2, S_STICKY = [0.0, -2.0], [-3.0, 1.0], [-1.6, 1.4], [2.6, 1.2]
Q_LUNA, Q_STICKY0, Q_STICKY, Q_C1, Q_C2 = [0.0, -1.0], [6.0, 6.0], [1.8, -0.6], [-5.0, -4.0], [-3.4, -4.6]

GESTOS = {
 "st_pensar_fuerte": {"why": "squeezes his eyes and fists, thinking really hard", "armL": [40, -30], "armR": [40, -30], "head": [-10, 0, 0], "torso": [6, 0, 0]},
 "st_mirar_arriba": {"why": "looks up at the bubble over his own head", "head": [-26, 0, 0], "armL": [20, 10], "armR": [20, 10]},
 "st_manos_juntas": {"why": "hands clasped together in front of the chest, delighted", "armL": [88, -40], "armR": [88, -40], "head": [6, 0, 6]},
 "st_gorro": {"why": "holds the giant hat down on her head with both hands", "armL": [165, -20], "armR": [165, -20], "head": [6, 0, 0]},
 "st_cabeza_baja": {"why": "looks down at the floor, shy and sad", "head": [24, 0, 0], "armL": [10, 8], "armR": [10, 8]},
 "st_lupa": {"why": "holds a giant magnifying glass up to look at something", "armR": [120, -10], "head": [-8, 0, 0]},
 "st_cuchichear": {"why": "leans to the side whispering to a friend, hand by the mouth", "armR": [140, -40], "torso": [0, 0, 10], "head": [0, 0, 12]},
}
BUCLES = {
 "st_risa_suave": {"ch": "torso", "axis": 0, "amp": 3, "hz": 1.8, "head": True, "why": "laughs gently"},
 "st_flotar_bocadillo": {"ch": "head", "axis": 2, "amp": 3, "hz": 0.8, "why": "a slow happy head sway"},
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


def walk(who, to, speed="walk", **o):
    return {who: {"to": to, "speed": speed, **o}}


SUF = {"sticky": "", "profe": " b", "pepa": " b", "doctor": " b", "mama": " c", "comp1": " c", "amigo": " d", "comp2": " d",
       "vecino1": " e", "luna": " e", "luna2": " e", "vecino2": " f"}


def B(owner, text=None, of=None, empty=False, lit=False, at_s=0.0):
    h = {"thing": "mind bubble" + SUF[owner], "owner": owner, "at_s": at_s}
    if text:
        h["text"] = text
    if of:
        h["of"] = of
    if empty:
        h["empty"] = True
    if lit:
        h["lit"] = True
    return [h]


VACIA = B("sticky", empty=True)
NEGRO = lambda d=1.4: [{"thing": "black card", "dur": d}]
EXAMEN = [{"thing": "exam paper", "hold": True, "owner": "profe"}]
REGALO = [{"thing": "sock box", "hold": True, "owner": "amigo"}]
LUPA = [{"thing": "magnifier", "hold": True, "owner": "doctor"}]
GORRO_MANO = [{"thing": "yellow beanie", "hold": True, "owner": "sticky"}]

PLAZA, SALON, CASA, CONSULTA, PATIO, TARDE = "la plaza", "el salón de clases", "la casa de Sticky", "el consultorio", "el patio de la escuela", "la plaza al atardecer"

beats = [
 # --- 1. la regla -------------------------------------------------------------------------------------------------------
 {"line": "En este mundo, todos pueden ver lo que piensas: una burbuja sobre tu cabeza lo dice todo.", "place": PLAZA, "time": "noon", "pause": 0.3,
  "blocking": {"sticky": {"at": P_STICKY, "facing": "camera"}, "vecino1": {"at": P_V1, "facing": "camera"}, "vecino2": {"at": P_V2, "facing": "camera"}},
  "shots": [S(0, "wide", ["vecino1", "sticky", "vecino2"], "a sunny square; every person has a thought bubble over the head", "sticky", "front",
              {"vecino1": "happy", "sticky": "smile", "vecino2": "grin"}, B("vecino1", of="pizza") + B("vecino2", of="heart") + VACIA,
              act={"vecino1": [K(pose="wave")], "vecino2": [K(pose="hands_on_hips")], "sticky": [K(pose="st_mirar_arriba", ease="smooth")]}, sfx="riser"),
            S("burbuja", "medium", ["vecino1"], "a neighbor rubs his belly, a pizza in his bubble", "vecino1", "front", "grin",
              B("vecino1", of="pizza"), act={"vecino1": [K(pose="hands_on_hips")]}, sfx="pop"),
            S("dice", "medium", ["vecino2"], "a neighbor smiles dreamily, a heart in her bubble", "vecino2", "front", "love",
              B("vecino2", of="heart"), act={"vecino2": [K(pose="st_manos_juntas", ease="smooth")]}, sfx="pop")]},
 # --- 2. ejemplos graciosos -------------------------------------------------------------------------------------------------
 {"line": "El profe dice: ¡qué buen examen!... y su burbuja dice: quiero dormir.", "place": SALON, "time": "day", "pause": 0.4,
  "blocking": {"profe": {"at": S_PROFE, "facing": "camera"}},
  "shots": [S(0, "wide", ["profe"], "the teacher smiles in front of the board, holding up a graded exam", "profe", "wide", "happy",
              EXAMEN, act={"profe": [K(pose="hold_up", ease="smooth")]}),
            S("burbuja", "medium", ["profe"], "close on the tired teacher, his bubble says I WANT TO SLEEP", "profe", "front", "bored",
              EXAMEN + B("profe", "QUIERO DORMIR", at_s=0.2), act={"profe": [K(pose="hold_up")]}, sfx="ronquido")]},
 {"line": "Doña Pepa le dice a una mamá: ¡qué bebé tan hermoso!", "place": PLAZA, "pause": 0.2,
  "blocking": {"pepa": {"at": P_PEPA, "facing": "camera"}, "mama": {"at": P_MAMA, "facing": "camera"}, "bebe": {"at": P_BEBE, "facing": "camera"}},
  "shots": [S(0, "wide", ["pepa", "mama", "bebe"], "an old lady leans toward a mom and her baby, hands together", "pepa", "front",
              {"pepa": "grin", "mama": "happy", "bebe": "cute"}, [], act={"pepa": [K(pose="st_manos_juntas", look="bebe")], "mama": [K(pose="hands_on_hips")]}),
            S("hermoso", "medium", ["pepa"], "close on Doña Pepa smiling too hard; her bubble says HE LOOKS LIKE A POTATO", "pepa", "front", "smirk",
              B("pepa", "PARECE UNA PAPA", at_s=0.3), act={"pepa": [K(pose="st_manos_juntas")]}, sfx="pop")]},
 {"line": "Aquí nadie puede mentir. Si dices: ¡me encanta tu regalo!...", "place": PLAZA, "pause": 0.5,
  "blocking": {"amigo": {"at": P_AMIGO, "facing": "camera"}},
  "shots": [S(0, "medium", ["amigo"], "a boy opens a gift box and smiles a fake smile", "amigo", "front", "smile",
              REGALO, act={"amigo": [K(pose="hold_up", ease="smooth")]}, sfx="papel"),
            S("regalo", "medium", ["amigo"], "inside the box: socks again; his bubble says SOCKS AGAIN", "amigo", "left", "frown",
              REGALO + B("amigo", "CALCETINES OTRA VEZ", at_s=0.2), act={"amigo": [K(pose="hold_up")]}, sfx="bruh")]},
 # --- 3. el misterio de Sticky ---------------------------------------------------------------------------------------------
 {"line": "¿Y yo? Mi burbuja siempre estaba vacía.", "place": PLAZA, "pause": 0.6,
  "blocking": {"sticky": {"at": P_STICKY, "facing": "camera"}},
  "shots": [S(0, "medium", ["sticky"], "close on Sticky looking up at his empty bubble with three grey dots", "sticky", "front", "confused",
              VACIA, act=act(K(pose="st_mirar_arriba", ease="smooth"))),
            S("siempre", "medium", ["sticky"], "Sticky shrugs, a little sad, the empty bubble over him", "sticky", "right", "sad",
              VACIA, act=act(K(pose="shrug", ease="smooth")), sfx="silencio_incomodo")]},
 {"line": "Pensaba fuerte en pizza: nada. En perritos: nada. En mi crush: nada de nada.", "place": CASA, "time": "day", "pause": 0.4,
  "blocking": {"sticky": {"at": "center", "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "at home, Sticky squeezes his eyes thinking hard about pizza; the bubble stays empty", "sticky", "wide", "determined",
              VACIA, act=act(K(pose="st_pensar_fuerte", ease="smooth")), sfx="tictac"),
            S("perritos", "medium", ["sticky"], "Sticky tries again, fists clenched; still empty", "sticky", "front", "squint",
              VACIA, act=act(K(pose="st_pensar_fuerte"))),
            S("crush", "medium", ["sticky"], "Sticky gives up and drops his arms, the bubble still empty", "sticky", "left", "sad",
              VACIA, act=act(K(pose="slump", ease="smooth")))]},
 {"line": "En la escuela me decían: el cabeza hueca.", "place": SALON, "pause": 0.4,
  "blocking": {"comp1": {"at": S_C1, "facing": "camera"}, "comp2": {"at": S_C2, "facing": "camera"}, "sticky": {"at": S_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["comp1", "comp2", "sticky"], "two classmates point at Sticky and laugh, their bubbles say HAHA", "comp1", "front",
              {"comp1": "laugh", "comp2": "grin", "sticky": "sad"}, B("comp1", "JAJA") + B("comp2", "JAJA") + VACIA,
              act={"comp1": [K(pose="point_accuse", look="sticky"), K(on=0.2, loop="st_risa_suave")], "comp2": [K(pose="point_accuse", look="sticky")], "sticky": [K(pose="hug_self")]}, sfx="risa_eco"),
            S("cabeza", "medium", ["sticky"], "close on Sticky, sad, the empty bubble over his head", "sticky", "front", "sad",
              VACIA, act=act(K(pose="st_cabeza_baja", ease="smooth")))]},
 {"line": "El doctor me revisó con una lupa y dijo: tu burbuja está sana... solo que no dice nada.", "place": CONSULTA, "time": "day", "pause": 0.5,
  "blocking": {"doctor": {"at": [-1.6, -0.5], "facing": "camera"}, "sticky": {"at": [1.4, -0.3], "facing": "camera"}},
  "shots": [S(0, "wide", ["doctor", "sticky"], "a doctor in a white coat looks at Sticky's bubble through a giant magnifying glass", "doctor", "front",
              {"doctor": "squint", "sticky": "worried"}, LUPA + VACIA, act={"doctor": [K(pose="st_lupa", reach={"armR": "sticky"})], "sticky": [K(pose="st_mirar_arriba")]}),
            S("sana", "medium", ["doctor"], "close on the puzzled doctor; his bubble shows question marks", "doctor", "front", "confused",
              LUPA + B("doctor", "¿?¿?", at_s=0.2), act={"doctor": [K(pose="think")]}, sfx="confundido_reverb"),
            S("solo", "medium", ["sticky"], "close on Sticky's empty bubble", "sticky", "front", "sad",
              VACIA, act=act(K(pose="st_cabeza_baja")))]},
 # --- 4. Luna ------------------------------------------------------------------------------------------------------------------
 {"line": "Un día llegó una niña nueva al pueblo: Luna.", "place": PATIO, "time": "day", "pause": 0.4,
  "blocking": {"luna": {"at": [0.0, -8.0]}},
  "shots": [S(0, "wide", ["luna"], "after a black screen, a new girl with a giant yellow hat walks into the schoolyard", "luna", "front", "shy",
              NEGRO(1.5), move=walk("luna", Q_LUNA, facing="camera"), sfx="transicion"),
            S("luna", "medium", ["luna"], "close on Luna, shy under her giant yellow hat", "luna", "front", "worried",
              [], blocking={"luna": {"at": Q_LUNA, "facing": "camera"}}, act={"luna": [K(pose="st_gorro", ease="smooth")]})]},
 {"line": "Luna siempre llevaba un gorro gigante que le tapaba la burbuja.", "place": PATIO, "pause": 0.3,
  "shots": [S(0, "medium", ["luna"], "Luna pulls her giant hat down with both hands, hiding whatever is above her head", "luna", "right", "shy",
              [], act={"luna": [K(pose="st_gorro", ease="smooth")]})]},
 {"line": "Nadie se juntaba con ella. Decían que escondía algo malo.", "place": PATIO, "pause": 0.6,
  "blocking": {"luna": {"at": [0.0, -1.0], "facing": "camera"}, "comp1": {"at": Q_C1, "facing": "camera"}, "comp2": {"at": Q_C2, "facing": "camera"}},
  "shots": [S(0, "wide", ["luna"], "Luna stands alone in the schoolyard, hugging herself", "luna", "wide", "sad",
              [], act={"luna": [K(pose="hug_self", ease="smooth")]}),
            S("algo", "medium", ["comp1", "comp2"], "two classmates whisper, their bubbles say WHAT IS SHE HIDING?", "comp1", "front",
              {"comp1": "smirk", "comp2": "squint"}, B("comp1", "¿QUÉ ESCONDE?") + B("comp2", "¿QUÉ ESCONDE?"),
              act={"comp1": [K(pose="st_cuchichear")], "comp2": [K(pose="arms_crossed")]})]},
 # --- 5. el viento (cambia la música) -------------------------------------------------------------------------------------------
 {"line": "En el recreo, el viento le voló el gorro... y todos vieron su burbuja.", "place": PATIO, "pause": 0.8, "music_cut": True,
  "blocking": {"luna2": {"at": Q_LUNA, "facing": "camera"}},
  "shots": [S(0, "medium", ["luna2"], "the wind blows Luna's giant yellow hat off her head", "luna2", "front", "shock",
              [{"thing": "flying hat", "owner": "luna2", "at_s": 0.4}], act={"luna2": [K(pose="shock", ease="quick")]}, sfx="viento"),
            S("todos", "medium", ["luna2"], "close on Luna; her bubble appears: I WISH SOMEONE WOULD TALK TO ME", "luna2", "front", "cry",
              B("luna2", "OJALÁ ALGUIEN ME HABLE", at_s=0.3), act={"luna2": [K(pose="hug_self", ease="smooth")]}, sfx="corte_seco")]},
 {"line": "Todos se quedaron callados. Nadie se movió.", "place": PATIO, "pause": 0.6,
  "blocking": {"comp1": {"at": Q_C1, "facing": "camera"}, "comp2": {"at": Q_C2, "facing": "camera"}, "sticky": {"at": Q_STICKY0, "facing": "camera"}},
  "shots": [S(0, "wide", ["luna2", "comp1", "comp2"], "everyone freezes and stares at Luna; she looks down", "luna2", "wide",
              {"luna2": "sad", "comp1": "oh", "comp2": "oh"}, B("luna2", "OJALÁ ALGUIEN ME HABLE"),
              act={"luna2": [K(pose="st_cabeza_baja")], "comp1": [K(pose="hands_on_head")], "comp2": [K(pose="clutch")]}, sfx="silencio_incomodo2")]},
 {"line": "Yo caminé hasta ella, le devolví su gorro... y le dije: hola.", "place": PATIO, "pause": 0.4,
  "shots": [S(0, "wide", ["sticky", "luna2"], "Sticky walks toward Luna holding her yellow hat", "sticky", "front",
              {"sticky": "smile", "luna2": "sad"}, GORRO_MANO + VACIA, move=walk("sticky", Q_STICKY, facing="camera"), sfx="pasos"),
            S("hola", "medium", ["sticky", "luna2"], "Sticky hands Luna her hat and says hello", "sticky", "front",
              {"sticky": "happy", "luna2": "oh"}, GORRO_MANO + VACIA,
              blocking={"sticky": {"at": Q_STICKY, "facing": "camera"}}, act={"sticky": [K(pose="give", reach={"armR": "luna2"})], "luna2": [K(pose="st_recibir")]})]},
 {"line": "Y entonces, por primera vez en mi vida... mi burbuja se encendió.", "place": PATIO, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "close on Sticky: his empty bubble starts to glow", "sticky", "front", "oh",
              VACIA, act=act(K(pose="st_mirar_arriba", ease="smooth")), sfx="riser"),
            S("burbuja", "medium", ["sticky"], "Sticky's bubble lights up and says HELLO!", "sticky", "right", "grin",
              B("sticky", "¡HOLA!", lit=True, at_s=0.1), act=act(K(pose="arms_up", ease="smooth")), sfx="revelacion")]},
 {"line": "Luna se rio. Su burbuja dijo: un amigo. Y la mía dijo: una amiga.", "place": PATIO, "pause": 0.6,
  "shots": [S(0, "medium", ["luna2"], "Luna laughs; her bubble says A FRIEND", "luna2", "front", "laugh",
              B("luna2", "UN AMIGO", at_s=0.6), act={"luna2": [K(pose="st_manos_juntas"), K(on=0.2, loop="st_risa_suave")]}, sfx="pop"),
            S("y", "medium", ["sticky", "luna2"], "Sticky and Luna side by side, two glowing bubbles: A FRIEND and A FRIEND", "sticky", "front",
              {"sticky": "happy", "luna2": "happy"}, B("luna2", "UN AMIGO") + B("sticky", "UNA AMIGA", lit=True, at_s=0.4),
              act={"sticky": [K(pose="wave")], "luna2": [K(pose="wave")]}, sfx="awww")]},
 # --- 6. cierre --------------------------------------------------------------------------------------------------------------------
 {"line": "Ese día entendí que mi burbuja no estaba vacía: estaba esperando algo que valiera la pena decir.", "place": TARDE, "time": "evening", "pause": 0.5,
  "blocking": {"sticky": {"at": [-0.8, -7.0]}, "luna2": {"at": [1.6, -7.2]}},
  "shots": [S(0, "wide", ["sticky", "luna2"], "at sunset, Sticky and Luna walk toward the camera through the square", "sticky", "front",
              {"sticky": "happy", "luna2": "smile"}, B("sticky", of="smile") + B("luna2", of="smile"),
              move={"sticky": {"to": [-0.8, -1.0], "speed": "walk", "facing": "camera"}, "luna2": {"to": [1.6, -1.2], "speed": "walk", "facing": "camera"}}, sfx="campana"),
            S("esperando", "medium", ["sticky"], "close on Sticky smiling, his bubble glowing with a smile", "sticky", "left", "smile",
              B("sticky", of="smile"), blocking={"sticky": {"at": [-0.8, -1.0], "facing": "camera"}}, act=act(K(pose="st_manos_juntas", ease="smooth")))]},
 {"line": "Ahora piensa en alguien que nunca habla en tu salón... ¿y si su burbuja dice lo mismo que la de Luna?", "place": SALON, "pause": 0.4,
  "blocking": {"sticky": {"at": [1.5, 0.5], "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "the empty classroom; Sticky stands by an empty desk", "sticky", "wide", "worried",
              B("sticky", of="question"), act=act(K(pose="think"))),
            S("burbuja", "medium", ["sticky"], "Sticky looks straight at the camera", "sticky", "front", "smile",
              B("sticky", of="heart"), act=act(K(pose="point_accuse")), sfx="latido")]},
 {"line": "El comentario más creativo... ¡sale como personaje en el próximo capítulo!", "place": PLAZA, "speed": 1.15,
  "blocking": {"vecino1": {"at": [-1.0, 0.0], "facing": "camera"}},
  "shots": [S(0, "medium", ["vecino1"], "a villager looks straight at the camera and points up", "vecino1", "front", "smirk",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecino1": [K(pose="point_accuse")]}),
            S("sale", "medium", ["vecino1"], "the villager cheers at the camera", "vecino1", "front", "happy",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecino1": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

# ---- tomas extra (una por segundo de voz, todas con sus burbujas) --------------------------------------------------------
EXTRA = {
 1: (1, S("examen", "medium", ["profe"], "the teacher proudly shows the exam with a big red 10", "profe", "left", "grin",
          EXAMEN, act={"profe": [K(pose="hold_up")]})),
 5: (1, S("nada", "medium", ["sticky"], "Sticky opens one eye: the bubble is still empty", "sticky", "right", "worried",
          VACIA, act=act(K(pose="st_mirar_arriba")))),
 7: (1, S("lupa", "medium", ["doctor", "sticky"], "the doctor peers through the giant magnifying glass at the empty bubble", "doctor", "front",
          {"doctor": "squint", "sticky": "worried"}, LUPA + VACIA, act={"doctor": [K(pose="st_lupa", reach={"armR": "sticky"})], "sticky": [K(pose="st_mirar_arriba")]})),
 9: (1, S("gigante", "medium", ["luna"], "Luna tugs the giant yellow hat even lower", "luna", "left", "worried",
          [], act={"luna": [K(pose="st_gorro")]})),
 12: (1, S("nadie", "medium", ["luna2"], "close on Luna looking down, her sad bubble over her head", "luna2", "front", "sad",
          B("luna2", "OJALÁ ALGUIEN ME HABLE"), act={"luna2": [K(pose="st_cabeza_baja")]})),
 15: (1, S("dijo", "medium", ["luna2"], "Luna's bubble says A FRIEND, she covers her smile", "luna2", "left", "happy",
          B("luna2", "UN AMIGO"), act={"luna2": [K(pose="st_manos_juntas")]})),
 16: (1, S("estaba", "medium", ["luna2"], "Luna smiles at Sticky in the sunset, a smile in her bubble", "luna2", "front", "smile",
          B("luna2", of="smile"), blocking={"luna2": {"at": [1.6, -1.2], "facing": "camera"}}, act={"luna2": [K(pose="wave")]})),
 17: (1, S("habla", "medium", ["sticky"], "Sticky looks at the empty desk, thinking", "sticky", "right", "worried",
          B("sticky", of="question"), act=act(K(pose="think")))),
}
for i, (pos, sh) in EXTRA.items():
    beats[i]["shots"].insert(pos, sh)
# variedad: el amigo del regalo abre en general; el cierre llega a la plaza con un general
beats[3]["shots"][0]["frame"] = "wide"
beats[18]["shots"][0]["frame"] = "wide"
beats[15]["shots"][-1]["frame"] = "wide"   # los dos juntos con sus burbujas
beats[15]["shots"][0]["frame"] = "wide"
beats[7]["shots"] = [x for x in beats[7]["shots"] if x["on"] != "solo"]   # muy pegada al final de la línea

# ---- la música con el cruce justo en la línea del viento --------------------------------------------------------------
MUS = RS / "audio" / "local" / "musica"
MIX = MUS / "cap7_mezcla.mp3"
tj = RS / "voice" / "timing.json"
cut_i = next(i for i, b in enumerate(beats) if b.pop("music_cut", False))
if tj.exists():
    T = json.loads(tj.read_text(encoding="utf-8-sig"))
    if len(T["lines"]) == len(beats):
        t0 = round(T["lines"][cut_i]["start"], 2)
        total = T["lines"][-1]["end"] + 3
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(MUS / "storytime_podcast.mp3"), "-stream_loop", "-1", "-i", str(MUS / "piano_emotivo.mp3"),
                        "-filter_complex",
                        f"[0]atrim=0:{t0 + 0.8},afade=t=out:st={t0 - 0.4}:d=1.2,asetpts=N/SR/TB[a];"
                        f"[1]atrim=0:{total - t0},afade=t=in:st=0:d=1.0,adelay={int((t0 - 0.2) * 1000)}|{int((t0 - 0.2) * 1000)}[b];"
                        f"[a][b]amix=inputs=2:normalize=0,atrim=0:{total}",
                        "-b:a", "192k", str(MIX)], check=True)
        print("música: cruce a piano en", t0, "s ->", MIX.name)

story = {
 "title": "EN ESTE MUNDO, TODOS PUEDEN VER LO QUE PIENSAS!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "heartfelt",
 "taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.0, "gap": 0.9, "hold": 2.2}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": {},
 "seed": 700707, "voice": {"provider": "free", "id": NARRA},
 "keys": ["piensas", "burbuja", "dormir", "papa", "mentir", "vacía", "hueca", "lupa", "Luna", "gorro", "hola", "encendió", "amigo", "amiga", "comentario"],
 "music": f"audio/local/musica/{MIX.name}" if MIX.exists() else "audio/local/musica/storytime_podcast.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista, con la burbuja siempre vacía"},
  {"name": "vecino1", "preset": "chef", "why": "un vecino de la plaza que piensa en pizza; también el del cierre"},
  {"name": "vecino2", "preset": "cheerleader", "why": "una vecina enamorada"},
  {"name": "profe", "preset": "teacher", "why": "el profe que dice que el examen está bueno pero quiere dormir"},
  {"name": "pepa", "preset": "old lady", "why": "Doña Pepa, la señora del mercado"},
  {"name": "mama", "preset": "mom", "why": "una mamá con su bebé"},
  {"name": "bebe", "preset": "baby brother", "why": "el bebé que según Doña Pepa parece una papa"},
  {"name": "amigo", "preset": "gamer", "why": "el amigo al que le regalan calcetines otra vez"},
  {"name": "doctor", "preset": "doctor", "why": "el doctor de la lupa gigante"},
  {"name": "comp1", "preset": "bully", "why": "compañero de clase que se burla de Sticky"},
  {"name": "comp2", "preset": "drip teen", "why": "compañera de clase"},
  {"name": "luna", "preset": "cozy girl", "gender": "girl", "why": "Luna, la niña nueva, con su gorro amarillo gigante (sin pelo debajo: el gorro no lo atraviesa)", "face": "side-cute",
   "look": {"preset": "cozy girl", "hair": {"style": "none"}, "top": {"kind": "sweater", "color": "#7fb7ff"}, "pants": {"kind": "skirt", "color": "#2b2f3c"}, "wear": [["beanie", "#ffd21f"]]}},
  {"name": "luna2", "preset": "cozy girl", "gender": "girl", "why": "Luna sin el gorro (después de que el viento se lo vuela)", "face": "side-cute",
   "look": {"preset": "cozy girl", "hair": {"style": "long", "color": "#3a2418"}, "top": {"kind": "sweater", "color": "#7fb7ff"}, "pants": {"kind": "skirt", "color": "#2b2f3c"}}}],
 "places": [
  {"name": PLAZA, "build": "world:plaza", "theme": "sunny"},
  {"name": SALON, "build": "building:school:classroom"},
  {"name": CASA, "build": "building:house:living"},
  {"name": CONSULTA, "build": "building:hospital:clinic"},
  {"name": PATIO, "build": "world:park", "theme": "sunny", "pieces": ["bench"]},
  {"name": TARDE, "build": "world:plaza", "theme": "sunny"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("voice", NARRA)
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo7")
    b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
(RS / "qa.json").write_text(json.dumps({"dur": [85, 150]}), encoding="utf-8")
print("story.json:", len(beats), "líneas")
