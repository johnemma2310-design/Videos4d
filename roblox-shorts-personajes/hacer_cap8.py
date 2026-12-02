"""Genera roblox-shorts/story.json del Capítulo 8 (EN ESTE MUNDO, UNA SIRENA EN TU CABEZA SUENA CUANDO TIENES MIEDO!!!).
Uso: python roblox-shorts-personajes/hacer_cap8.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo8 --force)
Guion aprobado por el dueño: docs/guiones/capitulo8.md (fórmula de Gelo, historia nuestra).

Look más parecido a Gelo (desde este capítulo): más primeros planos ("face") de las reacciones, que el motor desenfoca
solo detrás de la cara; lente más cerrado (taste.camera.lens 1.0) y colores un poco más vivos (saturation 1.12).
Movimiento (docs/GUIA_DIRECCION.md §3c): bucles ≤ 2 Hz, caminatas hacia la cámara, cada sirena sobre su dueño.
Música: storytime_podcast (humor) → misterio_suspenso desde "Una noche" → piano_emotivo desde que encuentra a Mía.
La pista se arma aquí con ffmpeg a partir de voice/timing.json (correr este script otra vez después de la voz)."""
import json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"
NARRA = "es-MX-JorgeNeural"

# ---- marcas ---------------------------------------------------------------------------------------------------------
P_V1, P_V2, P_V3 = [-3.4, -1.6], [0.2, -2.6], [3.6, -1.4]
P_LUCHA, P_POLLO = [-0.8, -1.0], [1.3, -1.6]
S_MAESTRA = [0.0, -2.0]
A_ABUELO, A_ARANA = [-1.0, 0.5], [1.6, 1.8]
Q_N1, Q_N2, Q_STICKY = [-2.6, -1.4], [-4.2, -0.2], [2.0, -0.8]
N_STICKY, N_MAMA, N_V1, N_V2, N_V3 = [0.6, -0.6], [-2.4, -1.2], [-4.6, -3.4], [3.6, -2.6], [5.4, -4.6]
B_MIA, B_STICKY = [0.6, -0.8], [-1.6, -0.6]

GESTOS = {
 "st_sentado_suelo": {"why": "sits on the ground hugging the knees", "legL": [88, 0], "legR": [88, 0], "torso": [14, 0, 0],
                      "armL": [62, -28], "armR": [62, -28], "head": [8, 0, 0], "drop": 1.9},
 "st_sentado_suelo_lado": {"why": "sits on the ground next to someone, calm, one arm toward them", "legL": [88, 0], "legR": [88, 0], "torso": [6, 0, 0],
                           "armL": [20, 6], "armR": [55, -40], "head": [4, 0, 8], "drop": 1.9},
 "st_tapar_oidos": {"why": "covers both ears with the hands, annoyed by a loud noise", "armL": [150, -62], "armR": [150, -62], "head": [6, 0, 0]},
 "st_escuchar": {"why": "holds a stethoscope up toward the siren on the patient's head", "armR": [150, -12], "armL": [60, -20], "head": [-12, 0, 0]},
 "st_abrazo": {"why": "hugs the child tightly with both arms", "armL": [80, -55], "armR": [80, -55], "torso": [10, 0, 0], "head": [10, 0, 0]},
 "st_luchador": {"why": "a huge wrestler leans back in fear, hands up in front of him", "armL": [110, -20], "armR": [110, -20], "torso": [-12, 0, 0], "head": [-6, 0, 0]},
 "st_linterna": {"why": "holds a flashlight forward, lighting the way", "armR": [75, -8], "head": [2, 0, 0]},
}
BUCLES = {
 "st_aplauso_lento": {"ch": "armR", "axis": 1, "amp": 14, "hz": 1.8, "why": "claps slowly"},
 "st_llanto_suave": {"ch": "torso", "axis": 0, "amp": 3, "hz": 1.2, "head": True, "why": "sobs softly"},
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


SUF = {"sticky": "", "luchador": " b", "maestra": " b", "abuelo": " b", "doctora": " b",
       "nino1": " c", "mia": " c", "nino2": " d", "mama": " d", "vecino1": " e", "vecino2": " f", "vecino3": " g"}


def SIR(owner, state="on", at_s=0.0, **o):
    return [{"thing": "head siren" + SUF[owner], "owner": owner, "state": state, "at_s": at_s, **o}]


SUENA = SIR("sticky", "on")
NEGRO = lambda d=1.4: [{"thing": "black card", "dur": d}]
POLLITO = [{"thing": "chick", "at": P_POLLO, "facing": "camera", "size": 1.3}]
ARANA = [{"thing": "spider", "at": A_ARANA, "facing": "camera", "height": 4.2, "size": 1.2}]
EXAMEN = [{"thing": "exam paper", "hold": True, "owner": "maestra"}]
CEREAL = [{"thing": "cereal bowl", "hold": True, "owner": "sticky"}]
ESTETO = [{"thing": "stethoscope", "hold": True, "owner": "doctora"}]
FAROLES = [{"thing": "street lamp", "at": [-1.2, -5.0], "facing": "camera", "scenery": True, "power": 70},
           {"thing": "street lamp", "at": [3.6, -5.6], "facing": "camera", "scenery": True, "power": 70}]
LINTERNA = [{"thing": "flashlight", "hold": True, "owner": "sticky", "grip": "as-built"}]

PLAZA, SALON, CASA_AB, CASA, CUARTO, PATIO, CONSULTA, CALLE, NOCHE, BOSQUE, MANANA = (
    "la plaza", "el salón de clases", "la casa del abuelo", "la casa de Sticky", "el cuarto de Sticky", "el patio de la escuela",
    "el consultorio", "la calle", "la plaza de noche", "el bosque", "la plaza en la mañana")

beats = [
 # --- 1. la regla -------------------------------------------------------------------------------------------------------
 {"line": "En este mundo, todos tenemos una sirena en la cabeza que suena cuando tenemos miedo.", "place": PLAZA, "time": "noon", "pause": 0.3,
  "blocking": {"vecino1": {"at": P_V1, "facing": "camera"}, "vecino2": {"at": P_V2, "facing": "camera"}, "vecino3": {"at": P_V3, "facing": "camera"}},
  "shots": [S(0, "wide", ["vecino1", "vecino2", "vecino3"], "a sunny square; every person has a little red siren light on top of the head", "vecino2", "front",
              {"vecino1": "happy", "vecino2": "smile", "vecino3": "grin"}, SIR("vecino1", "off") + SIR("vecino2", "off") + SIR("vecino3", "off"),
              act={"vecino1": [K(pose="wave")], "vecino2": [K(pose="hands_on_hips")], "vecino3": [K(pose="st_mirar_arriba", ease="smooth")]}, sfx="riser"),
            S("sirena", "face", ["vecino3"], "close on a neighbor looking up at the red siren on his head", "vecino3", "front", "oh",
              SIR("vecino3", "off"), act={"vecino3": [K(pose="st_mirar_arriba")]}),
            S("miedo", "medium", ["vecino1"], "a neighbor gets startled and his siren starts spinning red", "vecino1", "front", "scared",
              SIR("vecino1", "on", at_s=0.15), act={"vecino1": [K(pose="shock", ease="quick")]}, sfx="sirena", sfx_gain=-12)]},
 # --- 2. ejemplos graciosos -------------------------------------------------------------------------------------------------
 {"line": "El luchador más fuerte del pueblo... suena cuando ve un pollito.", "place": PLAZA, "pause": 0.4,
  "blocking": {"luchador": {"at": P_LUCHA, "facing": "camera"}},
  "shots": [S(0, "wide", ["luchador"], "a huge wrestler flexes proudly in the square", "luchador", "front", "cool",
              SIR("luchador", "off"), act={"luchador": [K(pose="hands_on_hips", ease="smooth")]}),
            S("suena", "medium", ["luchador"], "a tiny yellow chick at his feet; the huge wrestler leans back scared, his siren spinning", "luchador", "front", "scared",
              POLLITO + SIR("luchador", "on", at_s=0.2), act={"luchador": [K(pose="st_luchador", ease="quick"), K(on=0.3, loop="st_miedo_suave")]}, sfx="sirena", sfx_gain=-12),
            S("pollito", "face", ["luchador"], "close on the wrestler screaming, the siren loud on his head", "luchador", "front", "scream",
              SIR("luchador", "loud"), act={"luchador": [K(pose="st_luchador")]}, sfx="boing")]},
 {"line": "A la maestra le suena... cuando califica los exámenes.", "place": SALON, "time": "day", "pause": 0.4,
  "blocking": {"maestra": {"at": S_MAESTRA, "facing": "camera"}},
  "shots": [S(0, "wide", ["maestra"], "the teacher in front of the board holding up an exam", "maestra", "wide", "neutral",
              EXAMEN + SIR("maestra", "off"), act={"maestra": [K(pose="hold_up", ease="smooth")]}, sfx="papel"),
            S("califica", "face", ["maestra"], "close on the teacher's wide eyes reading the exam; her siren spins", "maestra", "front", "shock",
              EXAMEN + SIR("maestra", "on", at_s=0.2), act={"maestra": [K(pose="hold_up")]}, sfx="sirena", sfx_gain=-12)]},
 {"line": "Y al abuelo, cada vez que ve una araña.", "place": CASA_AB, "time": "day", "pause": 0.5,
  "blocking": {"abuelo": {"at": A_ABUELO, "facing": "camera"}},
  "shots": [S(0, "wide", ["abuelo"], "a little spider hangs from its thread beside grandpa in the living room", "abuelo", "wide", "neutral",
              ARANA + SIR("abuelo", "off"), act={"abuelo": [K(pose="cane_stand")]}),
            S("vez", "face", ["abuelo"], "close on grandpa jumping back scared, his siren spinning", "abuelo", "front", "scared",
              ARANA + SIR("abuelo", "on", at_s=0.1), act={"abuelo": [K(pose="st_retroceder", ease="quick")]}, sfx="sirena", sfx_gain=-12)]},
 # --- 3. el defecto de Sticky ----------------------------------------------------------------------------------------------
 {"line": "¿Y la mía? La mía sonaba todo el tiempo.", "place": CASA, "time": "day", "pause": 0.5,
  "blocking": {"sticky": {"at": [0.0, 0.0], "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "Sticky at home points up at the siren on his own head", "sticky", "front", "confused",
              SUENA, act=act(K(pose="st_mirar_arriba", ease="smooth")), sfx="sirena", sfx_gain=-12),
            S("sonaba", "face", ["sticky"], "close on Sticky, tired, his siren spinning nonstop", "sticky", "front", "bored",
              SUENA, act=act(K(pose="shrug", ease="smooth")))]},
 {"line": "Comiendo cereal.", "place": CASA, "pause": 0.2,
  "shots": [S(0, "medium", ["sticky"], "Sticky sits on the sofa eating a bowl of cereal; the siren keeps ringing", "sticky", "front", "hungry",
              CEREAL + SUENA, blocking={"sticky": {"at": "sofa:1", "pose": "sit"}}, act=act(K(pose="eat_at_face", ease="smooth")), sfx="sirena", sfx_gain=-12)]},
 {"line": "Viendo caricaturas.", "place": CASA, "pause": 0.2,
  "shots": [S(0, "face", ["sticky"], "Sticky on the sofa laughing at cartoons; the siren keeps ringing", "sticky", "front", "laugh",
              SUENA, blocking={"sticky": {"at": "sofa:1", "pose": "sit"}}, act=act(K(pose="rest"), K(on=0.1, loop="st_risa_suave")))]},
 {"line": "Hasta dormido.", "place": CASA, "time": "night", "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "at night Sticky has fallen asleep on the sofa; the siren still spins on his head", "sticky", "front", "sleep",
              SUENA, blocking={"sticky": {"at": "sofa:1", "pose": "sit"}}, act=act(K(pose="rest")), sfx="ronquido")]},
 {"line": "En la escuela me decían: la ambulancia. Nadie quería jugar conmigo.", "place": PATIO, "time": "day", "pause": 0.5,
  "blocking": {"nino1": {"at": Q_N1, "facing": "camera"}, "nino2": {"at": Q_N2, "facing": "camera"}, "sticky": {"at": Q_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["nino1", "nino2", "sticky"], "in the schoolyard two kids cover their ears and laugh at Sticky's ringing siren", "nino1", "front",
              {"nino1": "laugh", "nino2": "grin", "sticky": "sad"}, SIR("nino1", "off") + SIR("nino2", "off") + SUENA,
              act={"nino1": [K(pose="st_tapar_oidos")], "nino2": [K(pose="point_accuse", look="sticky")], "sticky": [K(pose="hug_self")]}, sfx="risa_eco"),
            S("ambulancia", "medium", ["nino1"], "a kid covers his ears and laughs", "nino1", "left", "laugh",
              SIR("nino1", "off"), act={"nino1": [K(pose="st_tapar_oidos"), K(on=0.2, loop="st_risa_suave")]}),
            S("Nadie", "face", ["sticky"], "close on Sticky alone and sad, the siren ringing on his head", "sticky", "front", "sad",
              SUENA, act=act(K(pose="st_cabeza_baja", ease="smooth")))]},
 {"line": "La doctora me revisó y dijo: no eres miedoso... tu sirena está descompuesta.", "place": CONSULTA, "time": "day", "pause": 0.6,
  "blocking": {"doctora": {"at": [-1.6, -0.5], "facing": "camera"}, "sticky": {"at": [1.4, -0.3], "facing": "camera"}},
  "shots": [S(0, "wide", ["doctora", "sticky"], "a doctor holds a stethoscope up to the ringing siren on Sticky's head", "doctora", "front",
              {"doctora": "squint", "sticky": "worried"}, ESTETO + SUENA + SIR("doctora", "off"),
              act={"doctora": [K(pose="st_escuchar", reach={"armR": "sticky"})], "sticky": [K(pose="st_mirar_arriba")]}),
            S("miedoso", "face", ["doctora"], "close on the doctor shaking her head kindly", "doctora", "front", "confused",
              ESTETO + SIR("doctora", "off"), act={"doctora": [K(pose="think"), K(on=0.2, loop="st_no_lento")]}, sfx="confundido_reverb"),
            S("descompuesta", "face", ["sticky"], "close on Sticky, sad, his siren spinning", "sticky", "front", "sad",
              SUENA, act=act(K(pose="st_cabeza_baja")))]},
 {"line": "Así que aprendí a vivir con el ruido.", "place": CALLE, "time": "day", "pause": 1.0,
  "blocking": {"sticky": {"at": [0.0, -8.0]}},
  "shots": [S(0, "wide", ["sticky"], "Sticky walks alone down the street toward the camera, the siren ringing", "sticky", "front", "bored",
              SUENA, move=walk("sticky", [0.0, -1.0], facing="camera"), sfx="pasos"),
            S("vivir", "face", ["sticky"], "close on Sticky shrugging calmly", "sticky", "front", "neutral",
              SUENA, blocking={"sticky": {"at": [0.0, -1.0], "facing": "camera"}}, act=act(K(pose="shrug", ease="smooth")))]},
 # --- 4. la noche de la búsqueda (cambia la música) ---------------------------------------------------------------------------
 {"line": "Una noche, todo el pueblo salió a buscar a la pequeña Mía: se había perdido en el bosque.", "place": NOCHE, "time": "night", "pause": 0.6, "music_cut": 1,
  "blocking": {"mama": {"at": N_MAMA, "facing": "camera"}, "vecino1": {"at": N_V1, "facing": "camera"}, "vecino2": {"at": N_V2, "facing": "camera"},
               "vecino3": {"at": N_V3, "facing": "camera"}, "sticky": {"at": N_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["mama", "vecino1", "vecino2", "vecino3"], "after a black screen: the square at night, neighbors searching with flashlights", "mama", "front",
              {"mama": "cry", "vecino1": "worried", "vecino2": "worried", "vecino3": "worried"},
              NEGRO(1.4) + FAROLES + [{"thing": "flashlight b", "hold": True, "owner": "vecino1", "grip": "as-built"}, {"thing": "flashlight c", "hold": True, "owner": "vecino2", "grip": "as-built"}],
              act={"mama": [K(pose="hug_self"), K(on=0.2, loop="st_llanto_suave")], "vecino1": [K(pose="st_linterna")], "vecino2": [K(pose="st_linterna")], "vecino3": [K(pose="hands_on_head")]}, sfx="campana"),
            S("buscar", "face", ["mama"], "close on Mía's mom crying, worried", "mama", "front", "cry",
              SIR("mama", "on"), act={"mama": [K(pose="hug_self"), K(on=0.2, loop="st_llanto_suave")]}, sfx="latido"),
            S("perdido", "medium", ["vecino2"], "a neighbor lights the dark forest edge with a flashlight", "vecino2", "left", "worried",
              [{"thing": "flashlight c", "hold": True, "owner": "vecino2", "grip": "as-built"}], act={"vecino2": [K(pose="st_linterna")]})]},
 {"line": "Y entonces mi sirena sonó más fuerte que nunca... pero yo no tenía miedo.", "place": NOCHE, "pause": 0.6,
  "shots": [S(0, "face", ["sticky"], "close on Sticky at night: his siren lights up bigger than ever", "sticky", "front", "oh",
              SIR("sticky", "loud", at_s=0.2), act=act(K(pose="st_mirar_arriba", ease="smooth")), sfx="sirena_larga", sfx_gain=-12),
            S("fuerte", "medium", ["sticky"], "the giant siren glows red over Sticky in the dark square", "sticky", "right", "determined",
              SIR("sticky", "loud"), act=act(K(pose="hands_on_hips", ease="smooth"))),
            S("pero", "face", ["sticky"], "close on Sticky, calm and brave", "sticky", "front", "determined",
              SIR("sticky", "loud"), act=act(K(pose="rest")), sfx="riser")]},
 {"line": "Giró sola... y apuntó hacia el bosque, como una brújula.", "place": NOCHE, "pause": 0.6,
  "shots": [S(0, "medium", ["sticky"], "the siren on Sticky's head turns by itself and becomes a red arrow pointing to the forest", "sticky", "front", "oh",
              SIR("sticky", "arrow", at_s=0.3, dir="left"), act=act(K(pose="st_mirar_arriba")), sfx="revelacion"),
            S("hacia", "face", ["sticky"], "close on Sticky following the arrow with his eyes", "sticky", "left", "determined",
              SIR("sticky", "arrow", dir="left"), act=act(K(pose="point_accuse", ease="smooth")))]},
 {"line": "La seguí entre los árboles, con mi linterna.", "place": BOSQUE, "time": "night", "pause": 0.4,
  "blocking": {"sticky": {"at": [0.0, -8.0]}},
  "shots": [S(0, "wide", ["sticky"], "in the dark forest Sticky walks between the pines toward the camera with a flashlight, the red arrow on his head", "sticky", "front", "determined",
              LINTERNA + SIR("sticky", "arrow", dir="up"), move=walk("sticky", [0.0, -1.5], facing="camera"), sfx="viento"),
            S("linterna", "medium", ["sticky"], "Sticky holds the flashlight forward, lighting the path", "sticky", "right", "determined",
              LINTERNA + SIR("sticky", "arrow", dir="up"), blocking={"sticky": {"at": [0.0, -1.5], "facing": "camera"}}, act=act(K(pose="st_linterna", ease="smooth")), sfx="pasos")]},
 {"line": "Mientras más cerca estaba... más fuerte sonaba.", "place": BOSQUE, "pause": 0.6,
  "shots": [S(0, "face", ["sticky"], "close on Sticky in the dark forest; his siren rings faster and bigger", "sticky", "front", "determined",
              LINTERNA + SIR("sticky", "loud"), blocking={"sticky": {"at": [0.0, -1.5], "facing": "camera"}}, act=act(K(pose="st_linterna")), sfx="latido"),
            S("fuerte", "medium", ["sticky"], "the giant siren rings faster as Sticky lights the way", "sticky", "left", "determined",
              LINTERNA + SIR("sticky", "loud"), act=act(K(pose="st_linterna")))]},
 # --- 5. Mía (cambia la música a piano) ------------------------------------------------------------------------------------
 {"line": "Y ahí estaba Mía, sentada bajo un árbol, con mucho miedo.", "place": BOSQUE, "pause": 0.7, "music_cut": 2,
  "blocking": {"mia": {"at": B_MIA, "facing": "camera"}},
  "shots": [S(0, "wide", ["mia"], "a little girl sits on the ground under a pine tree hugging her knees, her siren ringing", "mia", "front", "scared",
              SIR("mia", "on"), act={"mia": [K(pose="st_sentado_suelo")]}, sfx="corte_seco"),
            S("sentada", "face", ["mia"], "close on Mía, teary and scared, her little siren spinning", "mia", "front", "cry",
              SIR("mia", "on"), act={"mia": [K(pose="st_sentado_suelo"), K(on=0.2, loop="st_llanto_suave")]}, sfx="awww")]},
 {"line": "Me senté a su lado y le dije: tranquila, ya te encontré.", "place": BOSQUE, "pause": 0.8,
  "blocking": {"mia": {"at": B_MIA, "facing": "camera"}, "sticky": {"at": B_STICKY, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky", "mia"], "Sticky sits on the ground next to Mía, the flashlight between them", "sticky", "front",
              {"sticky": "smile", "mia": "sad"}, SIR("sticky", "loud") + SIR("mia", "on"),
              act={"sticky": [K(pose="st_sentado_suelo_lado", ease="smooth")], "mia": [K(pose="st_sentado_suelo")]}),
            S("tranquila", "face", ["mia"], "close on Mía looking up, calmer; her siren switches off", "mia", "front", "oh",
              SIR("mia", "on", off_at=0.6), act={"mia": [K(pose="st_sentado_suelo")]})]},
 {"line": "La llevé de regreso con su mamá, y todo el pueblo aplaudió.", "place": NOCHE, "pause": 0.6,
  "blocking": {"mama": {"at": [-0.6, -0.8], "facing": "camera"}, "mia": {"at": [0.9, -0.6], "facing": "camera"}, "sticky": {"at": [3.0, -0.4], "facing": "camera"},
               "vecino1": {"at": [-4.2, -3.6], "facing": "camera"}, "vecino2": {"at": [6.2, -2.4], "facing": "camera"}},
  "shots": [S(0, "wide", ["mama", "mia"], "back in the square, the mom hugs Mía, both happy", "mia", "front",
              {"mama": "cry", "mia": "happy"}, SIR("mama", "off") + SIR("mia", "off"),
              act={"mama": [K(pose="st_abrazo", look="mia")], "mia": [K(pose="st_manos_juntas")]}),
            S("pueblo", "wide", ["vecino1", "sticky", "vecino2"], "the neighbors applaud Sticky with their flashlights", "sticky", "front",
              {"vecino1": "happy", "vecino2": "grin", "sticky": "happy"}, SIR("sticky", "off"),
              act={"vecino1": [K(pose="st_aplauso"), K(on=0.1, loop="st_aplauso_lento")], "vecino2": [K(pose="st_aplauso"), K(on=0.1, loop="st_aplauso_lento")], "sticky": [K(pose="wave")]},
              sfx="campana")]},
 # --- 6. el giro y el cierre ---------------------------------------------------------------------------------------------
 {"line": "Ese día entendí que mi sirena nunca fue de miedo: sonaba cuando alguien más me necesitaba.", "place": PLAZA, "time": "morning", "pause": 0.6,
  "blocking": {"sticky": {"at": P_V1, "facing": "camera"}},
  "shots": [S(0, "wide", ["sticky"], "in the morning Sticky stretches happily in the sunny square", "sticky", "front", "smile",
              SIR("sticky", "off"), act=act(K(pose="st_estirarse", ease="smooth"))),
            S("nunca", "medium", ["sticky"], "Sticky stops and thinks, smiling", "sticky", "right", "smile",
              SIR("sticky", "off"), blocking={"sticky": {"at": P_V1, "facing": "camera"}}, act=act(K(pose="think", ease="smooth"))),
            S("sonaba", "face", ["sticky"], "close on Sticky smiling; his siren turns into a calm blue light", "sticky", "front", "happy",
              SIR("sticky", "blue", at_s=0.2), blocking={"sticky": {"at": P_V1, "facing": "camera"}}, act=act(K(pose="st_manos_juntas", ease="smooth")), sfx="revelacion")]},
 {"line": "Ahora me dicen: el guardián. Y la tuya... ¿por qué suena?", "place": PLAZA, "time": "morning", "pause": 0.4,
  "shots": [S(0, "medium", ["sticky"], "Sticky stands proud, hands on hips, the blue siren glowing", "sticky", "right", "cool",
              SIR("sticky", "blue"), blocking={"sticky": {"at": P_V1, "facing": "camera"}}, act=act(K(pose="hands_on_hips", ease="smooth"))),
            S("tuya", "face", ["sticky"], "Sticky points straight at the camera", "sticky", "front", "smile",
              SIR("sticky", "blue"), act=act(K(pose="point_accuse")), sfx="latido")]},
 {"line": "El comentario más creativo... ¡sale como personaje en el próximo capítulo!", "place": PLAZA, "time": "morning", "speed": 1.15,
  "blocking": {"vecino3": {"at": P_V1, "facing": "camera"}},
  "shots": [S(0, "medium", ["vecino3"], "a villager looks straight at the camera and points up", "vecino3", "front", "smirk",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecino3": [K(pose="point_accuse")]}),
            S("sale", "medium", ["vecino3"], "the villager cheers at the camera", "vecino3", "front", "happy",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecino3": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

# ---- la música: humor → suspenso (búsqueda) → piano (Mía) ---------------------------------------------------------------
MUS = RS / "audio" / "local" / "musica"
MIX = MUS / "cap8_mezcla.mp3"
tj = RS / "voice" / "timing.json"
cuts = {b.pop("music_cut"): i for i, b in enumerate(beats) if "music_cut" in b}
if tj.exists():
    T = json.loads(tj.read_text(encoding="utf-8-sig"))
    if len(T["lines"]) == len(beats):
        t1, t2 = round(T["lines"][cuts[1]]["start"], 2), round(T["lines"][cuts[2]]["start"], 2)
        total = T["lines"][-1]["end"] + 3
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(MUS / "storytime_podcast.mp3"), "-stream_loop", "-1", "-i", str(MUS / "misterio_suspenso.mp3"),
                        "-stream_loop", "-1", "-i", str(MUS / "piano_emotivo.mp3"), "-filter_complex",
                        f"[0]atrim=0:{t1 + 0.8},afade=t=out:st={t1 - 0.4}:d=1.2,asetpts=N/SR/TB[a];"
                        f"[1]atrim=0:{t2 - t1 + 1.0},afade=t=in:st=0:d=1.0,afade=t=out:st={t2 - t1 - 0.2}:d=1.2,adelay={int((t1 - 0.2) * 1000)}|{int((t1 - 0.2) * 1000)}[b];"
                        f"[2]atrim=0:{total - t2},afade=t=in:st=0:d=1.0,adelay={int((t2 - 0.2) * 1000)}|{int((t2 - 0.2) * 1000)}[c];"
                        f"[a][b][c]amix=inputs=3:normalize=0,atrim=0:{total}",
                        "-b:a", "192k", str(MIX)], check=True)
        print("música: suspenso en", t1, "s, piano en", t2, "s ->", MIX.name)

story = {
 "title": "EN ESTE MUNDO, UNA SIRENA EN TU CABEZA SUENA CUANDO TIENES MIEDO!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "heartfelt",
 # look Gelo: lente más cerrado, colores más vivos, empuje suave; los primeros planos traen el fondo desenfocado solos
 "taste": {"camera": {"shake": 0, "push": 0.25, "lens": 1.0}, "look": {"saturation": 1.12, "contrast": 1.03}, "pace": {"shot": 2.0, "gap": 0.9, "hold": 2.2}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": {},
 "seed": 800808, "voice": {"provider": "free", "id": NARRA},
 "keys": ["sirena", "miedo", "pollito", "exámenes", "araña", "mía", "ambulancia", "descompuesta", "ruido", "Mía", "fuerte", "brújula", "linterna", "tranquila", "aplaudió", "necesitaba", "guardián", "comentario"],
 "music": f"audio/local/musica/{MIX.name}" if MIX.exists() else "audio/local/musica/storytime_podcast.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista, con la sirena que suena todo el tiempo"},
  {"name": "vecino1", "preset": "firefighter", "why": "vecino de la plaza; de noche busca a Mía con su linterna"},
  {"name": "vecino2", "preset": "farmer", "why": "vecina de la plaza; de noche busca a Mía"},
  {"name": "vecino3", "preset": "viking", "why": "vecino que se mira la sirena; también el del cierre"},
  {"name": "luchador", "preset": "bodybuilder", "why": "el luchador más fuerte del pueblo, que le teme a un pollito", "look": {"preset": "bodybuilder", "scale": 1.35}},
  {"name": "maestra", "preset": "karen", "why": "la maestra que se asusta al calificar"},
  {"name": "abuelo", "preset": "grandpa", "why": "el abuelo al que le dan miedo las arañas"},
  {"name": "nino1", "preset": "skater", "why": "niño de la escuela que se tapa los oídos"},
  {"name": "nino2", "preset": "panda kid", "why": "niña de la escuela que se burla"},
  {"name": "doctora", "preset": "nurse", "why": "la doctora del estetoscopio"},
  {"name": "mama", "preset": "mom", "why": "la mamá de Mía"},
  {"name": "mia", "preset": "bunny kid", "gender": "girl", "why": "Mía, la niña pequeña que se pierde en el bosque", "look": {"preset": "bunny kid", "scale": 0.8}}],
 "places": [
  {"name": PLAZA, "build": "world:plaza", "theme": "sunny"},
  {"name": SALON, "build": "building:school:classroom"},
  {"name": CASA_AB, "build": "building:house:living"},
  {"name": CASA, "build": "building:apartment:living"},
  {"name": PATIO, "build": "world:park", "theme": "sunny"},
  {"name": CONSULTA, "build": "building:hospital:clinic"},
  {"name": CALLE, "build": "world:oldtown", "theme": "sunny"},
  {"name": NOCHE, "build": "world:plaza", "theme": "night"},
  {"name": BOSQUE, "build": "world:forest", "theme": "night"},
  ],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("voice", NARRA)
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo8")
    b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
(RS / "qa.json").write_text(json.dumps({"dur": [75, 150]}), encoding="utf-8")
print("story.json:", len(beats), "líneas")
