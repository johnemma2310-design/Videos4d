"""Genera roblox-shorts/story.json del Capítulo 6 (EN ESTE MUNDO, UN NÚMERO SOBRE TU CABEZA DICE CUÁNTAS PERSONAS TE EXTRAÑAN!!!).
Uso: python roblox-shorts-personajes/hacer_cap6.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo6 --force)

Guion propio de Claude con la fórmula de los Shorts de mundo de bloques más vistos (solo la fórmula, nada copiado):
regla del mundo + número gigante sobre la cabeza que cambia, 2-3 ejemplos rápidos de otros, el misterio del protagonista
(su número nunca cambia), investigación de noche con linterna, giro emocional y cierre cálido. Narra Sticky en primera
persona; planos medios de los personajes haciendo cada cosa (más cerca que los capítulos 3-5) y generales para ubicar.
Piezas nuevas en roblox-shorts/custom/: head-number (+ copias b/c/d), memory-tint (recuerdo en sepia), flashlight,
old-photo, bread-basket."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"

NARRA = "es-MX-JorgeNeural"          # Sticky cuenta su historia
V_TITO = "es-AR-TomasNeural"

# ---- marcas ---------------------------------------------------------------------------------------------------------
P_STICKY, P_CARTERO, P_VECINO, P_SENORA = [1.5, -1.0], [-3.5, -2.0], [4.5, -3.5], [-1.0, -5.5]
M_NINA, M_TRUCK = [-1.0, 1.0], [9.0, -5.0]
N_ENTRA, N_STICKY = [0.0, -10.0], [0.0, 2.0]
H_ENTRA, H_PUERTA = [0.0, 6.0], [0.0, -1.0]
R_TITO, R_NINO = [-1.5, 2.0], [1.5, 2.5]
B_FOGATA, B_STICKY = [1.5, -1.5], [-1.0, 0.0]

GESTOS = {
 "st_tocar_puerta": {"why": "knocks on the door with his knuckles, arm raised in front", "armR": [100, -8], "head": [0, 0, 0]},
 "st_mirar_arriba": {"why": "looks up at the number floating over his own head", "head": [-26, 0, 0], "armL": [20, 10], "armR": [20, 10]},
 "st_foto": {"why": "holds an old framed photo against his chest with both hands, looking down at it", "armL": [70, -30], "armR": [70, -30], "head": [16, 0, 0]},
 "st_preguntar": {"why": "both palms up, asking a question", "armL": [55, 40], "armR": [55, 40], "head": [-4, 0, 6]},
}
BUCLES = {
 # suaves (desde el Cap. 6 v2): nada por encima de ~2 vueltas por segundo; a 30 cuadros, 4-9 Hz parecía un parpadeo
 "st_no_lento": {"ch": "head", "axis": 1, "amp": 14, "hz": 1.3, "why": "slowly shakes his head: no"},
 "st_emocion": {"ch": "torso", "axis": 2, "amp": 1.5, "hz": 1.2, "head": True, "why": "the old man sways gently, moved"},
 "st_miedo_suave": {"ch": "torso", "axis": 2, "amp": 2, "hz": 2.0, "head": True, "why": "a soft nervous shiver"},
 "st_tocar_lento": {"ch": "armR", "axis": 0, "amp": 14, "hz": 1.8, "why": "knocks on the door, slowly"},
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


SUF = ["", " b", " c", " d", " e"]
# cada personaje usa siempre su propia copia: el motor recuerda una pieza por nombre en cada lugar y, si dos personas
# comparten nombre, el número de una salía sobre la otra (el 40 de Don Tito sobre Sticky)
DUENO = {"sticky": 0, "tito": 1, "cartero": 2, "nina": 2, "vecino": 3, "senora": 4}


def HN(owner, n=None, frm=None, to=None, at_s=0.0, dur=1.0, top=False, head=True, arrow=None, k=0, label=None):
    h = {"thing": "head number" + SUF[DUENO.get(owner, k)], "owner": owner}
    if n is not None:
        h["n"] = n
    if frm is not None:
        h.update({"from": frm, "to": to, "at_s": at_s, "dur": dur})
    if top:
        h["top"] = True
    if not head:
        h["head"] = False
    if arrow:
        h.update({"arrow": arrow, "at_s": at_s})
    if label:
        h["label"] = label
    return [h]


RECUERDO = [{"thing": "memory tint"}]
LINTERNA = [{"thing": "flashlight", "hold": True, "owner": "sticky", "grip": "as-built"}]
FOTO = [{"thing": "old photo", "hold": True, "owner": "tito"}]
PAN = lambda who="sticky": [{"thing": "bread basket", "hold": True, "owner": who}]
FOGATA = [{"thing": "fire", "at": B_FOGATA}]

PLAZA, CALLE, CUARTO, CASA = "la plaza", "la calle de la mudanza", "el hospital", "la casa de Sticky"
BOSQUE, NOCHE, COLINA, SALA, ANTES = "el bosque", "el pueblo de noche", "la casa de la colina", "la sala de Don Tito", "la puerta de Don Tito hace años"

beats = [
 # --- 1. la regla del mundo -------------------------------------------------------------------------------------------
 {"line": "En este mundo, todos tenemos un número sobre la cabeza.", "place": PLAZA, "time": "noon", "pause": 0.3,
  "blocking": {"sticky": {"at": P_STICKY, "facing": "camera"}, "cartero": {"at": P_CARTERO, "facing": "camera"}, "vecino": {"at": P_VECINO, "facing": "camera"}, "senora": {"at": P_SENORA, "facing": "camera"}},
  "shots": [S(0, "wide", ["cartero", "sticky", "vecino", "senora"], "a sunny town square where every person has a big number floating over the head", "sticky", "wide",
              {"cartero": "happy", "sticky": "smile", "vecino": "smile", "senora": "happy"},
              HN("cartero", 2000) + HN("sticky", 1, k=1) + HN("vecino", 12, k=2) + HN("senora", 300, k=3),
              act={"cartero": [K(pose="wave")], "vecino": [K(pose="hands_on_hips")], "senora": [K(pose="arms_crossed")], "sticky": [K(pose="st_mirar_arriba", ease="smooth")]}, sfx="riser"),
            S("sobre", "medium", ["sticky"], "Sticky points up at the number over his head", "sticky", "front", "smile",
              HN("sticky", 1, top=True), act=act(K(pose="st_cielo", ease="smooth")), sfx="pop")]},
 {"line": "Dice cuántas personas te extrañan, ahora mismo.", "place": PLAZA, "pause": 0.4,
  "shots": [S(0, "medium", ["vecino"], "the neighbor waves; the number 12 floats over his head", "vecino", "front", "happy",
              HN("vecino", 12, top=True, label="te extrañan"), act={"vecino": [K(pose="wave")]}),
            S("ahora", "medium", ["senora"], "the lady of the shop smiles proudly; 300 floats over her head", "senora", "left", "smirk",
              HN("senora", 300, top=True, label="te extrañan"), act={"senora": [K(pose="hands_on_hips", ease="smooth")]}, sfx="ding")]},
 # --- 2. ejemplos rápidos -------------------------------------------------------------------------------------------------
 {"line": "El cartero tenía dos mil.", "place": PLAZA, "pause": 0.2,
  "shots": [S(0, "medium", ["cartero"], "the mailman with his bag delivers a letter, 2000 over his head", "cartero", "front", "happy",
              HN("cartero", 2000, top=True), act={"cartero": [K(pose="give", ease="smooth")]}, sfx="papel")]},
 {"line": "Un día se enfermó... y el número no paró de subir.", "place": CUARTO, "time": "day", "pause": 0.5,
  "blocking": {"cartero": {"at": "hbed", "pose": "lie"}},
  "shots": [S(0, "wide", ["cartero"], "the mailman lies sick in bed with a red nose", "cartero", "wide", "sad",
              HN("cartero", 2000, top=True), act={"cartero": [K(pose="rest")]}),
            S("no", "medium", ["cartero"], "the number over the sick mailman keeps going up and up", "cartero", "right", "oh",
              HN("cartero", frm=2000, to=2341, at_s=0.2, dur=1.6, top=True), act={"cartero": [K(pose="rest")]}, sfx="ding")]},
 {"line": "Una niña se mudó de ciudad, y en el camión de la mudanza, su número pasó de cero a cuarenta.", "place": CALLE, "time": "day", "pause": 0.5,
  "blocking": {"nina": {"at": M_NINA, "facing": "camera"}},
  "shots": [S(0, "wide", ["nina"], "a girl with a backpack waves goodbye next to a moving truck", "nina", "wide", "sad",
              HN("nina", 0) + [{"thing": "truck", "at": M_TRUCK}], act={"nina": [K(pose="wave")]}),
            S("mudanza", "medium", ["nina"], "the girl hugs her backpack, the number over her head starts to rise", "nina", "front", "oh",
              HN("nina", frm=0, to=12, at_s=0.3, dur=1.4, top=True) + [{"thing": "truck", "at": M_TRUCK}], act={"nina": [K(pose="hug_self")]}),
            S("cero", "medium", ["nina"], "the number shoots up to forty and the girl smiles with tears", "nina", "left", "happy",
              HN("nina", frm=12, to=40, at_s=0.2, dur=1.2, top=True) + [{"thing": "truck", "at": M_TRUCK}], act={"nina": [K(pose="arms_up", ease="quick")]}, sfx="ding")]},
 # --- 3. el misterio de Sticky ----------------------------------------------------------------------------------------------
 {"line": "¿Y yo? Yo tenía uno. Solo uno.", "place": CASA, "time": "day", "pause": 0.6,
  "blocking": {"sticky": {"at": "center", "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky at home looks up at the tiny number 1 over his head", "sticky", "wide", "confused",
              HN("sticky", 1, top=True), act=act(K(pose="st_mirar_arriba", ease="smooth"))),
            S("solo", "medium", ["sticky"], "Sticky shrugs, a little sad", "sticky", "left", "sad",
              HN("sticky", 1, top=True), act=act(K(pose="shrug", ease="smooth")), sfx="triste")]},
 {"line": "Si me iba de vacaciones, uno. Si me quedaba en casa, uno.", "place": CASA, "pause": 0.3,
  "shots": [S(0, "wide", ["sticky"], "Sticky carries a suitcase ready for vacation; still 1 over his head", "sticky", "wide", "happy",
              HN("sticky", 1, top=True) + [{"thing": "suitcase", "hold": "carry", "owner": "sticky"}], act=act(K(pose="rest"))),
            S("quedaba", "medium", ["sticky"], "Sticky sits on the sofa at home; still 1", "sticky", "right", "bored",
              HN("sticky", 1, top=True), blocking={"sticky": {"at": "sofa:1", "pose": "sit"}}, act=act(K(pose="arms_crossed")))]},
 {"line": "Si pasaba un mes sin salir... uno.", "place": CASA, "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky slumps on the sofa, bored for a whole month", "sticky", "front", "bored",
              HN("sticky", 1, top=True), act=act(K(pose="slump", ease="smooth")), sfx="reloj_tictac")]},
 {"line": "Le pregunté a todo el pueblo: ¿tú me extrañas?", "place": PLAZA, "pause": 0.3,
  "blocking": {"sticky": {"at": [0.5, -1.0], "facing": "camera"}, "vecino": {"at": [-2.6, -2.0], "facing": "camera"}, "cartero": {"at": [3.4, -2.5], "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky", "vecino"], "Sticky asks the neighbor with his palms up", "sticky", "wide", "worried",
              HN("sticky", 1) + HN("vecino", 12, k=1), talk="sticky", act={"sticky": [K(pose="st_preguntar", look="vecino")], "vecino": [K(pose="think")]})]},
 {"line": "Nadie. Ni mi vecino, ni el cartero.", "place": PLAZA, "pause": 0.6,
  "shots": [S(0, "medium", ["vecino"], "the neighbor shakes his head: no", "vecino", "front", "frown",
              HN("vecino", 12), act={"vecino": [K(pose="arms_crossed"), K(on=0.1, loop="st_no_lento")]}, sfx="nope"),
            S("cartero", "medium", ["cartero"], "the mailman shrugs, sorry", "cartero", "right", "worried",
              HN("cartero", 2341), act={"cartero": [K(pose="shrug")]})]},
 # --- 4. la prueba en el bosque -----------------------------------------------------------------------------------------------
 {"line": "Así que hice una prueba: me escondí tres días en el bosque.", "place": BOSQUE, "time": "night", "pause": 0.4,
  "blocking": {"sticky": {"at": B_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky alone at night in the forest next to a small campfire", "sticky", "wide", "determined",
              FOGATA + HN("sticky", 1), act=act(K(pose="arms_crossed")), sfx="viento"),
            S("tres", "medium", ["sticky"], "Sticky peeks out from behind the trees, hiding", "sticky", "front", "squint",
              FOGATA + HN("sticky", 1, top=True), act=act(K(pose="peek")))]},
 {"line": "El número no bajó, ni subió. Alguien me extrañaba todos los días, sin falta.", "place": BOSQUE, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "Sticky stares at the number 1 by the fire", "sticky", "front", "stare",
              FOGATA + HN("sticky", 1, top=True), act=act(K(pose="st_mirar_arriba"))),
            S("alguien", "medium", ["sticky"], "Sticky thinks hard, hand on his chin", "sticky", "left", "think" if False else "squint",
              FOGATA + HN("sticky", 1, top=True), act=act(K(pose="think", ease="smooth")), sfx="latido"),
            S("todos", "wide", ["sticky"], "Sticky alone by the fire in the dark forest, the 1 still over his head", "sticky", "wide", "worried",
              FOGATA + HN("sticky", 1), act=act(K(pose="hug_self")))]},
 {"line": "La tercera noche, el número parpadeó... y se convirtió en una flecha.", "place": BOSQUE, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "the number over Sticky blinks on and off", "sticky", "front", "oh",
              FOGATA + HN("sticky", 1, top=True), act=act(K(pose="st_mirar_arriba")), sfx="glitch"),
            S("flecha", "medium", ["sticky"], "the number turns into a big white arrow pointing the way; Sticky is shocked", "sticky", "right", "shock",
              FOGATA + HN("sticky", arrow="right", at_s=0.1, top=True), act=act(K(pose="shock", ease="quick")), sfx="revelacion")]},
 # --- 5. la investigación de noche ------------------------------------------------------------------------------------------------
 {"line": "La seguí por todo el pueblo, de noche, con mi linterna.", "place": NOCHE, "time": "night", "pause": 0.3,
  "blocking": {"sticky": {"at": N_ENTRA}},
  "shots": [S(0, "wide", ["sticky"], "Sticky walks down the dark street with a flashlight, the arrow floating over his head", "sticky", "wide", "worried",
              LINTERNA + HN("sticky", arrow="right"), move=walk("sticky", N_STICKY, "sneak", facing="camera"), sfx="pasos"),
            S("noche", "medium", ["sticky"], "Sticky points the flashlight ahead, following the arrow", "sticky", "front", "squint",
              LINTERNA + HN("sticky", arrow="up", top=True), blocking={"sticky": {"at": N_STICKY, "facing": "camera"}}, act=act(K(pose="hold_up")))]},
 {"line": "Me llevó a la casa vieja de la colina, la que todos dicen que está vacía.", "place": COLINA, "time": "night", "pause": 0.5,
  "blocking": {"sticky": {"at": H_ENTRA, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "an old dark house on top of the hill; Sticky arrives with his flashlight", "sticky", "wide", "scared",
              LINTERNA + HN("sticky", arrow="up"), move=walk("sticky", H_PUERTA, "sneak"), sfx="viento"),
            S("todos", "medium", ["sticky"], "Sticky swallows hard in front of the old house", "sticky", "front", "scared",
              LINTERNA + HN("sticky", arrow="up", top=True), blocking={"sticky": {"at": H_PUERTA, "facing": "camera"}}, act=act(K(pose="clutch"), K(on=0.1, loop="st_miedo_suave")), sfx="latido")]},
 {"line": "Toqué la puerta. Nada. Pero en la ventana había una luz encendida.", "place": COLINA, "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky knocks on the old wooden door", "sticky", "profile-left", "worried",
              LINTERNA, blocking={"sticky": {"at": H_PUERTA, "facing": 180}}, act=act(K(pose="st_tocar_puerta"), K(on=0.2, loop="st_tocar_lento")), sfx="golpe"),
            S("nada", "wide", ["sticky"], "nobody answers; Sticky waits in front of the dark house with his flashlight", "sticky", "wide", "worried",
              LINTERNA, blocking={"sticky": {"at": H_PUERTA, "facing": "camera"}}, act=act(K(pose="shrug")), sfx="silencio_incomodo"),
            S("pero", "medium", ["sticky"], "Sticky turns toward the camera, a lit window of the house behind him", "sticky", "front", "oh",
              LINTERNA, blocking={"sticky": {"at": H_PUERTA, "facing": "camera"}}, act=act(K(pose="peek", ease="smooth")))]},
 # --- 6. Don Tito ------------------------------------------------------------------------------------------------------------------
 {"line": "Adentro, un señor muy viejito miraba por la ventana, con una foto mía de niño.", "place": SALA, "time": "night", "pause": 0.6,
  "blocking": {"tito": {"at": "sofa:1", "pose": "sit"}},
  "shots": [S(0, "wide", ["tito"], "a very old man sits alone by the window of his living room", "tito", "wide", "sad",
              FOTO, act={"tito": [K(pose="st_foto")]}),
            S("miraba", "medium", ["tito"], "the old man looks out of the window, waiting", "tito", "front", "worried",
              FOTO, act={"tito": [K(pose="st_foto")]}),
            S("foto", "medium", ["tito"], "the old man holds up a framed photo of Sticky as a little kid", "tito", "front", "tear",
              FOTO, act={"tito": [K(pose="hold_up", ease="smooth"), K(on=0.3, loop="st_emocion")]}, sfx="awww")]},
 {"line": "Era Don Tito. Cuando yo tenía siete años, le llevaba pan todas las mañanas.", "place": ANTES, "time": "morning", "pause": 0.4,
  "blocking": {"tito": {"at": R_TITO, "facing": "camera"}, "stickynino": {"at": R_NINO, "facing": "camera"}},
  "shots": [S(0, "wide", ["tito"], "years ago, a younger Don Tito smiles at his front door", "tito", "wide", "happy",
              RECUERDO, act={"tito": [K(pose="wave")]}, sfx="flashback"),
            S("siete", "medium", ["stickynino", "tito"], "little Sticky gives a basket of warm bread to Don Tito", "stickynino", "two",
              {"stickynino": "happy", "tito": "grin"}, RECUERDO + PAN("stickynino"), act={"stickynino": [K(pose="give", reach={"armR": "tito"})], "tito": [K(pose="st_recibir")]}),
            S("pan", "medium", ["tito"], "young Don Tito smells the warm bread and laughs", "tito", "front", "laugh",
              RECUERDO + PAN("tito"), act={"tito": [K(pose="hold_up")]})]},
 {"line": "Después me mudé de calle... y nunca volví.", "place": ANTES, "pause": 0.4,
  "shots": [S(0, "medium", ["stickynino"], "little Sticky walks away down the street with his family's boxes", "stickynino", "front", "sad",
              RECUERDO, move=walk("stickynino", [6.0, 8.0])),
            S("nunca", "medium", ["tito"], "Don Tito waves goodbye alone at his door", "tito", "front", "sad",
              RECUERDO, act={"tito": [K(pose="wave")]})]},
 {"line": "Y él me esperó en esa ventana, todos los días.", "place": SALA, "time": "night", "pause": 0.6,
  "shots": [S(0, "wide", ["tito"], "Don Tito, old now, looks out of the window, waiting", "tito", "wide", "sad",
              FOTO, act={"tito": [K(pose="st_foto")]}, sfx="triste"),
            S("ventana", "medium", ["tito"], "Don Tito looks at the photo, then out of the window again", "tito", "front", "tear",
              FOTO, act={"tito": [K(pose="st_foto"), K(on=0.2, loop="st_emocion")]})]},
 {"line": "Y su número... era cero. Nadie lo extrañaba a él.", "place": SALA, "pause": 0.8,
  "shots": [S(0, "medium", ["tito"], "a big 0 floats over Don Tito's head", "tito", "front", "cry",
              FOTO + HN("tito", 0, top=True), act={"tito": [K(pose="st_foto")]}),
            S("nadie", "medium", ["tito"], "Don Tito hugs the photo, alone", "tito", "right", "sad",
              FOTO + HN("tito", 0), act={"tito": [K(pose="hug_self")]}),
            S("a", "wide", ["tito"], "the old man alone in his dark living room, a 0 over his head", "tito", "wide", "sad",
              FOTO + HN("tito", 0), act={"tito": [K(pose="st_foto")]}, sfx="triste")]},
 # --- 7. Sticky vuelve ------------------------------------------------------------------------------------------------------------
 {"line": "Entré, me senté a su lado y le dije:", "place": SALA, "pause": 0.2,
  "shots": [S(0, "medium", ["sticky", "tito"], "Sticky sits down on the sofa next to Don Tito", "sticky", "front",
              {"sticky": "smile", "tito": "oh"}, FOTO, blocking={"sticky": {"at": "sofa:2", "pose": "sit"}},
              act={"sticky": [K(pose="rest", look="tito")]})]},
 {"line": "Mañana te traigo pan.", "place": SALA, "pause": 0.7,
  "shots": [S(0, "medium", ["sticky", "tito"], "Sticky smiles at Don Tito; the old man starts to cry with happiness", "sticky", "front",
              {"sticky": "happy", "tito": "cry"}, FOTO, talk="sticky",
              act={"sticky": [K(pose="give", reach={"armR": "tito"})], "tito": [K(pose="st_foto"), K(on=0.2, loop="st_emocion")]}, sfx="awww")]},
 {"line": "Volví al día siguiente. Y al otro. Y al otro.", "place": SALA, "time": "day", "pause": 0.3,
  "blocking": {"sticky": {"at": [1.5, 1.0], "facing": "camera"}, "tito": {"at": "sofa:1", "pose": "sit"}},
  "shots": [S(0, "wide", ["sticky", "tito"], "in the morning Sticky arrives with a basket of bread", "sticky", "front",
              {"sticky": "happy", "tito": "happy"}, PAN(), act={"sticky": [K(pose="give", reach={"armR": "tito"})], "tito": [K(pose="wave")]}),
            S("otro", "medium", ["tito"], "Don Tito eats bread and laughs", "tito", "front", "laugh",
              PAN("tito"), act={"tito": [K(pose="eat_at_face")]}, sfx="comer_caricatura")]},
 {"line": "Su número subió a uno... a cinco cuando traje a mis amigos... y a cuarenta cuando lo supo todo el pueblo.", "place": SALA, "pause": 0.5,
  "blocking": {"amigo": {"at": [-3.5, 1.5], "facing": "camera"}, "amiga": {"at": [3.8, 1.8], "facing": "camera"}},
  "shots": [S(0, "medium", ["tito"], "the number over Don Tito goes from 0 to 1", "tito", "front", "oh",
              HN("tito", frm=0, to=1, at_s=0.3, dur=0.6, top=True), act={"tito": [K(pose="st_foto")]}, sfx="ding"),
            S("cinco", "wide", ["tito", "amigo", "amiga", "sticky"], "Sticky's friends come in waving; the number jumps to 5", "tito", "front",
              {"tito": "happy", "amigo": "happy", "amiga": "grin", "sticky": "smile"}, HN("tito", frm=1, to=5, at_s=0.2, dur=0.8, top=True),
              act={"amigo": [K(pose="wave")], "amiga": [K(pose="wave")], "tito": [K(pose="arms_up")], "sticky": [K(pose="tada")]}, sfx="pop"),
            S("cuarenta", "medium", ["tito"], "the number shoots up to 40 and Don Tito cries with joy", "tito", "front", "cry",
              HN("tito", frm=5, to=40, at_s=0.2, dur=1.4, top=True, label="te extrañan"), act={"tito": [K(pose="arms_up", ease="quick")]}, sfx="campana"),
            S("supo", "medium", ["sticky", "tito"], "Sticky hugs Don Tito, both laughing, 40 over the old man's head", "tito", "front",
              {"sticky": "happy", "tito": "laugh"}, HN("tito", 40, top=True, label="te extrañan"), act={"sticky": [K(pose="hug_self")], "tito": [K(pose="arms_up")]})]},
 {"line": "Y el mío... también subió.", "place": SALA, "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky looks up: his own number grows from 1 to 6", "sticky", "front", "happy",
              HN("sticky", frm=1, to=6, at_s=0.5, dur=1.0, top=True), act=act(K(pose="st_mirar_arriba"), K(on=0.9, pose="arms_up", ease="quick")), sfx="ding")]},
 # --- 8. moraleja y cierre --------------------------------------------------------------------------------------------------------
 {"line": "Si tu número es bajito, no esperes a que te extrañen: ve a visitar a alguien.", "place": PLAZA, "time": "noon", "pause": 0.3,
  "blocking": {"sticky": {"at": [-0.8, -7.0]}, "tito": {"at": [2.6, -1.0], "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky", "tito"], "Sticky walks toward the camera through the sunny square to meet Don Tito, who waves", "sticky", "front",
              {"sticky": "happy", "tito": "happy"}, HN("sticky", 6) + HN("tito", 40, k=1),
              move={"sticky": {"to": [-0.8, -1.0], "speed": "walk", "facing": "camera"}}, act={"tito": [K(pose="wave")]}),
            S("visitar", "medium", ["sticky", "tito"], "Sticky and Don Tito wave at the camera", "sticky", "front",
              {"sticky": "grin", "tito": "laugh"}, HN("sticky", 6) + HN("tito", 40, k=1), act={"sticky": [K(pose="wave")], "tito": [K(pose="wave")]})]},
 {"line": "El comentario más creativo... ¡sale como personaje en el próximo capítulo!", "place": PLAZA, "speed": 1.15,
  "blocking": {"amiga": {"at": [-2.0, 0.5], "facing": "camera"}},
  "shots": [S(0, "medium", ["amiga"], "a villager looks straight at the camera and points up", "amiga", "front", "smirk",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"amiga": [K(pose="point_accuse")]}),
            S("sale", "medium", ["amiga"], "the villager cheers at the camera", "amiga", "front", "happy",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"amiga": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

story = {
 "title": "EN ESTE MUNDO, UN NÚMERO SOBRE TU CABEZA DICE CUÁNTAS PERSONAS TE EXTRAÑAN!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "heartfelt",
 "taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.0, "gap": 0.9, "hold": 2.2}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": {},
 "seed": 600606, "voice": {"provider": "free", "id": NARRA},
 "keys": ["extrañan", "cuarenta", "uno", "bosque", "flecha", "vacía", "foto", "cero", "visitar", "comentario"],
 "music": "audio/local/musica/piano_emotivo.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista, que siempre tiene un 1 sobre la cabeza"},
  {"name": "cartero", "preset": "mailman", "why": "el cartero del pueblo, que tiene 2000 personas que lo extrañan"},
  {"name": "vecino", "preset": "flannel dad", "why": "el vecino de Sticky"},
  {"name": "senora", "preset": "lunch lady", "why": "la señora de la tienda de la plaza"},
  {"name": "nina", "preset": "puffer kid", "gender": "girl", "why": "la niña que se muda de ciudad", "look": {"preset": "puffer kid", "wear": [["backpack", "#ff5fb0"]]}},
  {"name": "tito", "preset": "grandpa", "personality": "kind", "why": "Don Tito, el señor viejito de la colina al que Sticky le llevaba pan de niño"},
  {"name": "stickynino", "character": "sticky", "why": "Sticky de niño, en el recuerdo", "look": {"scale": 0.75}},
  {"name": "amigo", "preset": "skater", "why": "amigo de Sticky que visita a Don Tito"},
  {"name": "amiga", "preset": "cozy girl", "why": "amiga de Sticky; también es la del cierre que mira a cámara"}],
 "places": [
  {"name": PLAZA, "build": "world:plaza", "theme": "sunny"},
  {"name": CALLE, "build": "city:house", "theme": "sunny"},
  {"name": CUARTO, "build": "building:hospital:ward"},
  {"name": CASA, "build": "building:house:living"},
  {"name": BOSQUE, "build": "world:forest", "theme": "night"},
  {"name": NOCHE, "build": "world:suburb", "theme": "night", "view": "road"},
  {"name": COLINA, "build": "city:house", "theme": "night"},
  {"name": SALA, "build": "building:apartment:living"},
  {"name": ANTES, "build": "city:apartment", "theme": "sunny"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("voice", NARRA)
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo6")
    b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
# el QA de videos largos (formato Gelo, ~2 min): rango de duración propio para este capítulo
(RS / "qa.json").write_text(json.dumps({"dur": [85, 150]}), encoding="utf-8")
print("story.json:", len(beats), "líneas")
