"""Genera roblox-shorts/story.json del Capítulo 9 (AQUÍ NADIE BOSTEZA!!!).
Uso: python roblox-shorts-personajes/hacer_cap9.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo9 --force)
Guion aprobado por el dueño: docs/guiones/capitulo9.md. Correr otra vez después de la voz (arma la música con voice/timing.json).
Música: storytime_podcast (humor) → misterio_suspenso (la espera) → piano_emotivo (el bosque) → storytime_podcast (el alcalde).
Bostezo = par de cara "ClosedEyes+oh" + gesto st_bostezo. Ojeras = "Tired+neutral"."""
import json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
RS = ROOT / "roblox-shorts"
NARRA, V_GIGANTE = "es-MX-JorgeNeural", "es-ES-AlvaroNeural"
BOST, OJERAS = "ClosedEyes+oh", "Tired+neutral"

V1, V2, V3 = [-3.4, -2.2], [0.0, -5.6], [3.4, -2.2]

GESTOS = {
 "st_bostezo": {"why": "a huge yawn: one hand near the mouth, the other arm stretching up, head back", "armL": [168, 18], "armR": [118, -48], "torso": [-8, 0, 0], "head": [-12, 0, 0]},
 "st_tapar_ojos": {"why": "covers both eyes with the hands so as not to look", "armL": [128, -50], "armR": [128, -50], "head": [10, 0, 0]},
 "st_trompeta": {"why": "plays a trumpet held in front of the mouth", "armL": [105, -42], "armR": [105, -30], "head": [-6, 0, 0]},
 "st_brazos_cargando": {"why": "carries something soft in both arms against the chest", "armL": [70, -26], "armR": [70, -26]},
 "st_pregunta": {"why": "tilts the head kindly while holding a blanket, chin up", "armL": [70, -26], "armR": [70, -26], "head": [-12, 0, 8]},
 "st_agacharse": {"why": "a giant bends down kindly toward someone small", "torso": [22, 0, 0], "armL": [60, -22], "armR": [60, -22], "head": [10, 0, 0]},
}


def K(**k):
    k.setdefault("on", 0)
    return k


def act(*keys, who="sticky"):
    return {who: list(keys)}


def S(on, frame, who, see, subject, camera, face=None, has=None, **kw):
    if "move" not in kw and who:
        see += ", standing"   # sin esta palabra el planificador los pone a pasear y el gesto no se ve
    s = {"on": on, "frame": frame, "who": who, "does": see, "subject": subject, "camera": camera}
    if face:
        s["face"] = face
    if has is not None:
        s["has"] = has
    s.update(kw)
    return s


def A(m, **o):
    return {"at": m, "facing": "camera", **o}


def walk(who, to, speed="walk", **o):
    return {who: {"to": to, "speed": speed, **o}}


NEGRO = lambda d=1.2: [{"thing": "black card", "dur": d}]
ALMOHADA = [{"thing": "pillow", "hold": "hug", "owner": "policia"}]
OVEJA = [{"thing": "sheep", "at": [1.9, -2.2], "facing": "camera", "size": 1.15}]
TROMPETA = [{"thing": "trumpet", "hold": True, "owner": "nino", "grip": "as-built"}]
MALETA = [{"thing": "suitcase", "hold": True, "owner": "sticky"}]
FAROLES = [{"thing": "street lamp", "at": [-5.6, 5.0], "facing": "camera", "scenery": True, "power": 70},
           {"thing": "street lamp b", "at": [5.8, -5.0], "facing": "camera", "scenery": True, "power": 70}]
COBIJA = [{"thing": "blanket", "hold": "hug", "owner": "gigante"}]
PANADERIA = [{"thing": "bakery stall", "at": [-2.4, -6.0], "facing": "camera", "scenery": True}]
CAFE = [{"thing": "coffee stall", "at": [0.0, -1.2], "facing": "camera", "scenery": True}]
PUESTO_ALM = [{"thing": "pillow stall", "at": [-5.5, -5.2], "facing": "camera", "scenery": True}]
CAMA_PAN = {"thing": "sleeper bed", "at": [0.6, -3.4], "facing": "camera", "hat": "chef", "color": "#e8483f"}
CAMAS = [CAMA_PAN,
         {"thing": "sleeper bed b", "at": [-4.8, -5.0], "facing": "camera", "skin": "#c98e62", "hair": "#16161c", "color": "#2a7af2", "scenery": True},
         {"thing": "sleeper bed c", "at": [5.8, -5.2], "facing": "camera", "skin": "#f5d0a9", "hair": "#c9772c", "color": "#39b36a", "scenery": True}]
CAMAS2 = [{"thing": "sleeper bed", "at": [0.0, -3.0], "facing": "camera", "skin": "#f5d0a9", "hair": "#c9772c", "color": "#39b36a"},
          {"thing": "sleeper bed b", "at": [-5.0, -4.0], "facing": "camera", "skin": "#c98e62", "hair": "#16161c", "color": "#2a7af2", "scenery": True},
          {"thing": "sleeper bed d", "at": [5.0, -4.0], "facing": "camera", "hat": "chef", "color": "#ffb12a", "scenery": True}]

PLAZA, PARQUE, CASA_AB, NOCHE, MERCADO, CALLE, BOSQUE, DORMIDOS, CAMAS_P = (
    "la plaza", "el parque", "la casa del abuelo", "la plaza de noche", "la panadería", "la calle del alcalde", "el bosque", "el parque de noche", "el parque de las camas")
VECINOS = {"maestra": A(V1), "bombero": A(V2), "panadero": A(V3)}

beats = [
 {"line": "Pase lo que pase... no bosteces.", "place": PLAZA, "time": "noon", "pause": 0.25, "blocking": {"sticky": A([0.0, 0.0])},
  "shots": [S(0, "wide", ["sticky"], "Sticky warns the viewer with his finger in the sunny square", "sticky", "front", "worried", act=act(K(pose="st_dedo", ease="quick")), sfx="riser"),
            S("bosteces", "face", ["sticky"], "close on Sticky, very serious, warning the viewer", "sticky", "front", "scared", act=act(K(pose="point_accuse")))]},
 {"line": "En este pueblo, nadie bosteza desde hace veinte años.", "place": PLAZA, "pause": 0.3, "blocking": VECINOS,
  "shots": [S(0, "wide", ["maestra", "bombero", "panadero"], "three exhausted neighbors with tired eyes stand in the square", "bombero", "front",
              {"maestra": OJERAS, "bombero": OJERAS, "panadero": OJERAS}, act={"maestra": [K(pose="slump")], "bombero": [K(pose="st_ojos")], "panadero": [K(pose="hands_on_head")]}),
            S("desde", "face", ["bombero"], "close on a firefighter who can barely keep his eyes open", "bombero", "front", OJERAS, act={"bombero": [K(pose="st_ojos", ease="smooth")]})]},
 {"line": "Las almohadas están prohibidas.", "place": PLAZA, "pause": 0.3, "blocking": {"policia": A([-0.6, -0.6])},
  "shots": [S(0, "medium", ["policia"], "a police officer confiscates a pillow, carrying it in his arms", "policia", "front", "angry", ALMOHADA,
              act={"policia": [K(pose="st_brazos_cargando")]}, sfx="silbato_juguete", sfx_gain=-8)]},
 {"line": "Las ovejas también... porque alguien podría contarlas.", "place": PARQUE, "time": "day", "pause": 0.4, "blocking": {"vecina": A([-1.8, -1.0])},
  "shots": [S(0, "wide", ["vecina"], "a sheep stands in the park next to a neighbor", "vecina", "front", "shock", OVEJA, act={"vecina": [K(pose="st_retroceder", ease="quick")]}),
            S("alguien", "medium", ["vecina"], "the neighbor covers her eyes so she doesn't count the sheep", "vecina", "front", "worried", OVEJA,
              act={"vecina": [K(pose="st_tapar_ojos", ease="quick"), K(on=0.3, loop="st_no_lento")]}, sfx="confundido_reverb")]},
 {"line": "Y al abuelo lo despiertan con una trompeta.", "place": CASA_AB, "time": "day", "pause": 0.4,
  "blocking": {"abuelo": {"at": "sofa:1", "pose": "sit"}, "nino": {"at": "sofa:2", "pose": "sit"}},
  "shots": [S(0, "wide", ["abuelo", "nino"], "grandpa dozes on the sofa while a kid beside him plays a golden trumpet", "nino", "front", {"abuelo": "sleep", "nino": "smirk"}, TROMPETA,
              act={"abuelo": [K(pose="rest")], "nino": [K(pose="st_trompeta", ease="smooth")]}),
            S("trompeta", "face", ["abuelo"], "close on grandpa waking up with a fright", "abuelo", "front", "scream", act={"abuelo": [K(pose="shock", ease="quick")]}, sfx="sorpresa")]},
 {"line": "Porque dicen que al que bosteza... esa noche vienen por él.", "place": NOCHE, "time": "night", "pause": 0.7, "blocking": {"sombra": {"at": [-7.0, -8.0]}},
  "shots": [S(0, "wide", ["sombra"], "at night a huge dark shadow crosses the square behind the street lamps", "sombra", "wide", "blank", FAROLES,
              move=walk("sombra", [2.0, -8.0]), sfx="boom_grave"),
            S("esa", "medium", ["sombra"], "the giant dark silhouette stops and slowly turns toward the camera", "sombra", "front", "blank", blocking={"sombra": A([0.0, -6.0])}, act={"sombra": [K(pose="cast", ease="smooth")]})]},
 {"line": "Yo llegué un martes, después de doce horas de viaje.", "place": PLAZA, "time": "noon", "pause": 0.2, "blocking": {"sticky": {"at": [5.2, -12.0]}},
  "shots": [S(0, "wide", ["sticky"], "Sticky arrives walking toward the camera with a suitcase, exhausted", "sticky", "front", OJERAS, MALETA,
              move=walk("sticky", [5.2, -6.5], facing="camera"), sfx="pasos"),
            S("doce", "medium", ["sticky"], "Sticky stops, tired, with his suitcase", "sticky", "front", OJERAS, MALETA, blocking={"sticky": A([5.2, -6.5])}, act=act(K(pose="slump", ease="smooth")))]},
 {"line": "Y en plena plaza... bostecé.", "place": PLAZA, "pause": 0.7, "blocking": {"sticky": A([5.2, -6.5])},
  "shots": [S(0, "face", ["sticky"], "close on Sticky giving a gigantic yawn", "sticky", "front", BOST, act=act(K(pose="st_bostezo", ease="smooth")), sfx="corte_seco")]},
 {"line": "La maestra gritó. El bombero salió corriendo. Y el panadero... bostezó también.", "place": PLAZA, "pause": 0.4, "blocking": {**VECINOS, "bombero": A([0.0, -0.6])},
  "shots": [S(0, "medium", ["maestra"], "the teacher screams with her hands on her head", "maestra", "front", "scream", act={"maestra": [K(pose="hands_on_head", ease="quick")]}, sfx="sorpresa", sfx_gain=-8),
            S("bombero", "wide", ["bombero"], "the scared firefighter sprints across the square, sweating", "bombero", "front", "scared", move=walk("bombero", [0.3, 6.0], "run"), sfx="boing"),
            S("panadero", "face", ["panadero"], "close on the baker yawning too", "panadero", "front", BOST, act={"panadero": [K(pose="st_bostezo", ease="smooth")]})]},
 {"line": "Porque lo peor de un bostezo... es que se pega.", "place": PLAZA, "pause": 0.6, "blocking": {"sticky": A([5.2, -6.5])},
  "shots": [S(0, "medium", ["sticky"], "Sticky explains to the camera", "sticky", "front", "worried", act=act(K(pose="shrug", ease="smooth"))),
            S("pega", "face", ["sticky"], "close on Sticky looking suspiciously at the viewer", "sticky", "front", "sideeye", act=act(K(pose="think")))]},
 {"line": "A la mañana siguiente, la panadería no abrió.", "place": MERCADO, "time": "morning", "pause": 0.6, "blocking": {"sticky": A([1.6, -2.6])},
  "shots": [S(0, "wide", ["sticky"], "the bakery stall is closed, the baker's hat lies on the ground; Sticky stands beside it", "sticky", "front", "worried", PANADERIA, act=act(K(pose="hands_on_head", ease="smooth")), sfx="viento"),
            S("abrió", "face", ["sticky"], "close on Sticky, worried", "sticky", "front", "shock", act=act(K(pose="shock")))]},
 {"line": "Y yo noté algo raro: todos tenían ojeras... menos el alcalde.", "place": CALLE, "time": "day", "pause": 0.3,
  "blocking": {"alcalde": A([0.0, -3.4]), "maestra": A([-5.8, 0.6]), "bombero": A([5.8, 0.6])},
  "shots": [S(0, "wide", ["maestra", "alcalde", "bombero"], "the mayor, fresh and smiling, behind his coffee stall, with exhausted customers on both sides", "alcalde", "front",
              {"maestra": OJERAS, "bombero": OJERAS, "alcalde": "grin"}, CAFE, act={"maestra": [K(pose="slump")], "bombero": [K(pose="slump")], "alcalde": [K(pose="wave")]}),
            S("menos", "face", ["alcalde"], "close on the mayor smiling, wide awake", "alcalde", "front", "grin", CAFE, act={"alcalde": [K(pose="rest")]}, sfx="revelacion")]},
 {"line": "Y solo él vendía café.", "place": CALLE, "pause": 0.8,
  "shots": [S(0, "medium", ["alcalde"], "the mayor opens his arms proudly over the coffee cups", "alcalde", "front", "smirk", CAFE, act={"alcalde": [K(pose="tada", ease="quick")]}, sfx="ting")]},
 {"line": "Esa noche lo esperé despierto, en la plaza. Y a medianoche... el suelo tembló.", "place": NOCHE, "time": "night", "pause": 0.8, "music_cut": 1, "blocking": {"sticky": A([-1.6, 2.0])},
  "shots": [S(0, "wide", ["sticky"], "Sticky waits alone in the square at night between the street lamps", "sticky", "front", "worried", NEGRO() + FAROLES, act=act(K(pose="hug_self", ease="smooth"))),
            S("plaza", "medium", ["sticky"], "Sticky holds his eyes open with his fingers so as not to fall asleep", "sticky", "front", OJERAS, act=act(K(pose="st_ojos", ease="smooth")), sfx="reloj_tictac", sfx_gain=-8),
            S("suelo", "face", ["sticky"], "close on Sticky scared, looking up", "sticky", "front", "scared", act=act(K(pose="st_mirar_arriba", ease="quick")), sfx="boom_grave")]},
 {"line": "Era más alto que los faroles... y venía en pijama.", "place": NOCHE, "pause": 0.7, "blocking": {"gigante": {"at": [1.2, -9.0]}, "sticky": A([-1.6, 2.0])},
  "shots": [S(0, "wide", ["gigante"], "a purple giant taller than the street lamps walks toward the camera", "gigante", "wide", "neutral", FAROLES, move=walk("gigante", [1.2, -2.0], facing="camera")),
            S("pijama", "medium", ["gigante"], "the giant wears striped pajamas and a nightcap and carries a blanket", "gigante", "front", "smile", COBIJA, blocking={"gigante": A([1.2, -2.0])}, act={"gigante": [K(pose="st_brazos_cargando")]}, sfx="corte_seco")]},
 {"line": "Cerré los ojos. Y el monstruo me preguntó:", "place": NOCHE, "pause": 0.2, "blocking": {"sticky": A([-1.6, 2.0])},
  "shots": [S(0, "face", ["sticky"], "close on Sticky squeezing his eyes shut in fear", "sticky", "front", "HardBlink2+SadHalf", act=act(K(pose="hug_self", ease="quick"), K(on=0.3, loop="st_miedo_suave")), sfx="latido"),
            S("monstruo", "medium", ["sticky"], "Sticky, eyes shut, trembles with fear", "sticky", "front", "HardBlink2+SadHalf", act=act(K(pose="hug_self"), K(on=0.1, loop="st_miedo_suave")))]},
 {"line": "¿Ya te lavaste los dientes?", "place": NOCHE, "voice": V_GIGANTE, "pitch": "-22%", "pause": 1.0, "blocking": {"gigante": A([1.2, -2.0])},
  "shots": [S(0, "face", ["gigante"], "close on the gentle giant asking a question, like a grandma", "gigante", "front", "smile", COBIJA, talk="gigante", act={"gigante": [K(pose="st_pregunta", ease="smooth")]})]},
 {"line": "Lo seguí hasta el bosque. Y ahí estaban todos los desaparecidos... roncando, felices.", "place": BOSQUE, "time": "night", "pause": 0.6, "music_cut": 2, "blocking": {"sticky": {"at": [-1.6, 0.5]}},
  "shots": [S(0, "wide", ["sticky"], "Sticky walks into a forest clearing full of cozy beds with sleeping people", "sticky", "wide", "oh", CAMAS + [{"thing": "street lamp", "at": [-2.2, -7.5], "facing": "camera", "scenery": True, "power": 80}, {"thing": "street lamp c", "at": [-8.5, 5.0], "facing": "camera", "scenery": True, "power": 45}, {"thing": "street lamp b", "at": [3.4, -7.5], "facing": "camera", "scenery": True, "power": 80}],
              move=walk("sticky", [-2.4, 2.0], facing="camera")),
            S("desaparecidos", "medium", [], "the baker sleeps happily tucked into a bed", "sleeper bed", "front", None, [CAMA_PAN], blocking={"sticky": A([-5.5, 1.0])}, sfx="ronquido"),
            S("felices", "face", ["sticky"], "close on Sticky amazed", "sticky", "front", "oh", act=act(K(pose="shock", ease="quick")))]},
 {"line": "No se los llevaba para hacerles daño.", "place": BOSQUE, "pause": 0.2, "blocking": {"gigante": A([-3.6, -0.6])},
  "shots": [S(0, "medium", ["gigante"], "the giant smiles tenderly holding a blanket", "gigante", "front", "smile", COBIJA, act={"gigante": [K(pose="st_brazos_cargando")]})]},
 {"line": "Se los llevaba porque en el pueblo nadie los dejaba dormir.", "place": BOSQUE, "pause": 0.8, "blocking": {"gigante": A([-3.6, -0.6]), "sticky": A([4.2, 0.6])},
  "shots": [S(0, "wide", ["gigante", "sticky"], "the giant leans over the sleeping baker while Sticky watches, moved", "gigante", "front", {"gigante": "smile", "sticky": "smile"}, CAMAS,
              act={"gigante": [K(pose="st_agacharse", ease="smooth")], "sticky": [K(pose="st_manos_juntas")]}, sfx="awww", sfx_gain=-6),
            S("nadie", "face", ["sticky"], "close on Sticky, moved", "sticky", "front", "tear", act=act(K(pose="st_manos_juntas")))]},
 {"line": "¿Y quién inventó la regla? El alcalde.", "place": CALLE, "time": "day", "pause": 0.3, "music_cut": 3, "blocking": {"alcalde": A([0.0, -3.4]), "sticky": A([-5.6, 1.0])},
  "shots": [S(0, "wide", ["sticky", "alcalde"], "Sticky points at the mayor behind his coffee stall", "alcalde", "front", {"sticky": "angry", "alcalde": "shock"}, CAFE, act={"sticky": [K(pose="point_accuse", look="alcalde")], "alcalde": [K(pose="shock")]}),
            S("alcalde", "face", ["alcalde"], "close on the mayor, caught, sweating", "alcalde", "front", "sweat", CAFE, act={"alcalde": [K(pose="rest")]}, sfx="golpe")]},
 {"line": "Porque la gente con sueño... compra más café.", "place": CALLE, "pause": 0.7, "blocking": {"alcalde": A([0.0, -3.4])},
  "shots": [S(0, "medium", ["alcalde"], "the mayor shrugs over his coffee cups with a guilty smile", "alcalde", "front", "nervous", CAFE, act={"alcalde": [K(pose="shrug", ease="smooth")]}, sfx="ting"),
            S("compra", "face", ["alcalde"], "close on the mayor smiling greedily", "alcalde", "front", "smirk", CAFE, act={"alcalde": [K(pose="rest")]})]},
 {"line": "Esa noche, todo el pueblo bostezó al mismo tiempo.", "place": DORMIDOS, "time": "night", "pause": 0.3,
  "blocking": {"maestra": A([-2.9, -2.2]), "bombero": A([0.0, 1.0]), "abuelo": A([2.9, -2.2])},
  "shots": [S(0, "wide", ["maestra", "bombero", "abuelo"], "all the neighbors yawn at the same time at night", "bombero", "front", {"maestra": BOST, "bombero": BOST, "abuelo": BOST},
              [{"thing": "street lamp", "at": [-2.6, -7.5], "facing": "camera", "scenery": True, "power": 80}, {"thing": "street lamp b", "at": [2.6, -7.5], "facing": "camera", "scenery": True, "power": 80}],
              act={"maestra": [K(pose="st_bostezo", ease="smooth")], "bombero": [K(pose="st_bostezo", ease="smooth")], "abuelo": [K(pose="st_bostezo", ease="smooth")]}),
            S("mismo", "face", ["bombero"], "close on the firefighter's giant yawn", "bombero", "front", BOST, act={"bombero": [K(pose="st_bostezo")]})]},
 {"line": "Y durmió tres días seguidos.", "place": CAMAS_P, "time": "night", "pause": 0.6, "blocking": {"gigante": A([0.0, -7.6])},
  "shots": [S(0, "wide", ["gigante"], "the whole town sleeps in beds in the park while the giant watches over them", "gigante", "wide", "smile", CAMAS2 + FAROLES, act={"gigante": [K(pose="st_brazos_cargando")]}, sfx="ronquido")]},
 {"line": "¿Y el alcalde? Ahora vende almohadas.", "place": PARQUE, "time": "day", "pause": 0.6, "blocking": {"alcalde": A([-5.5, -7.2])},
  "shots": [S(0, "wide", ["alcalde"], "the mayor, now exhausted, sells pillows behind a stall", "alcalde", "front", OJERAS, PUESTO_ALM, act={"alcalde": [K(pose="rest")]}),
            S("vende", "face", ["alcalde"], "close on the tired mayor behind the pillows", "alcalde", "front", "bored", PUESTO_ALM, act={"alcalde": [K(pose="rest")]}, sfx="decepcion")]},
 {"line": "Y tú... ¿en qué segundo bostezaste?", "place": NOCHE, "time": "night", "pause": 0.3, "blocking": {"sticky": A([-1.6, 2.0])},
  "shots": [S(0, "wide", ["sticky"], "Sticky at night in the square points at the viewer", "sticky", "front", "smirk", FAROLES, act=act(K(pose="point_accuse", ease="quick"))),
            S("segundo", "face", ["sticky"], "close on Sticky pointing at the viewer", "sticky", "front", "smirk", act=act(K(pose="point_accuse")))]},
 {"line": "Dímelo... porque esta noche, te toca cobija.", "place": NOCHE, "pause": 0.4, "blocking": {"sticky": A([-1.6, 2.0]), "gigante": A([1.2, -2.0])},
  "shots": [S(0, "wide", ["sticky", "gigante"], "the giant in pajamas appears behind Sticky holding a blanket for the viewer", "gigante", "front", {"sticky": "smile", "gigante": "grin"}, COBIJA + FAROLES,
              act={"sticky": [K(pose="wave")], "gigante": [K(pose="st_brazos_cargando")]}, sfx="latido"),
            S("noche", "medium", ["gigante"], "the giant offers the blanket to the viewer", "gigante", "front", "grin", COBIJA, act={"gigante": [K(pose="st_pregunta", ease="smooth")]})]},
 {"line": "El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!", "place": PLAZA, "time": "morning", "speed": 1.15, "blocking": {"vecina": A([0.0, -1.0])},
  "shots": [S(0, "wide", ["vecina"], "a villager looks straight at the camera and points up", "vecina", "front", "smirk",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecina": [K(pose="point_accuse")]}),
            S("sale", "medium", ["vecina"], "the villager cheers at the camera", "vecina", "front", "happy",
              [{"thing": "question marks", "up": 340}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"vecina": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]

# ---- la música por actos -------------------------------------------------------------------------------------------------
MUS = RS / "audio" / "local" / "musica"
MIX = MUS / "cap9_mezcla.mp3"
tj = RS / "voice" / "timing.json"
cuts = {b.pop("music_cut"): i for i, b in enumerate(beats) if "music_cut" in b}
if tj.exists():
    T = json.loads(tj.read_text(encoding="utf-8-sig"))
    if len(T["lines"]) == len(beats):
        marks = [0.0] + [round(T["lines"][cuts[i]]["start"], 2) for i in (1, 2, 3)] + [T["lines"][-1]["end"] + 3]
        pistas = ["storytime_podcast", "misterio_suspenso", "piano_emotivo", "storytime_podcast"]
        cmd, f = ["ffmpeg", "-v", "error", "-y"], ""
        for i, p in enumerate(pistas):
            cmd += ["-stream_loop", "-1", "-i", str(MUS / f"{p}.mp3")]
            a, d = max(0, marks[i] - 0.3), marks[i + 1] - marks[i] + 0.6
            f += f"[{i}]atrim=0:{d:.2f},afade=t=in:st=0:d=0.7,afade=t=out:st={d - 0.9:.2f}:d=0.9,adelay={int(a * 1000)}|{int(a * 1000)}[m{i}];"
        f += "".join(f"[m{i}]" for i in range(4)) + f"amix=inputs=4:normalize=0,atrim=0:{marks[-1]:.2f}"
        subprocess.run(cmd + ["-filter_complex", f, "-b:a", "192k", str(MIX)], check=True)
        print("música: cambios en", marks[1:4], "->", MIX.name)

story = {
 "title": "AQUÍ NADIE BOSTEZA!!!", "kind": "own", "format": "vertical", "fps": 30, "language": "es", "genre": "comedy",
 "taste": {"camera": {"shake": 0, "push": 0.25, "lens": 1.0}, "look": {"saturation": 1.12, "contrast": 1.03}, "pace": {"shot": 2.0, "gap": 0.9, "hold": 2.2}, "life": {"people": 0, "cars": 0}},
 "gestures": GESTOS, "loops": {}, "sequences": {}, "seed": 900909, "voice": {"provider": "free", "id": NARRA},
 "keys": ["bosteces", "bosteza", "almohadas", "ovejas", "trompeta", "vienen", "bostecé", "pega", "panadería", "alcalde", "café", "pijama", "dientes", "roncando", "dormir", "segundo", "cobija", "comentario"],
 "music": f"audio/local/musica/{MIX.name}" if MIX.exists() else "audio/local/musica/storytime_podcast.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista: llega cansado y bosteza en la plaza"},
  {"name": "maestra", "preset": "teacher", "why": "la maestra con ojeras que grita"},
  {"name": "bombero", "preset": "firefighter", "why": "el bombero con ojeras que sale corriendo"},
  {"name": "panadero", "preset": "chef", "why": "el panadero que se contagia y desaparece"},
  {"name": "policia", "preset": "cop", "why": "el policía que decomisa almohadas"},
  {"name": "vecina", "preset": "cozy girl", "gender": "girl", "why": "la vecina que no quiere contar ovejas; también la del cierre"},
  {"name": "abuelo", "preset": "old man", "why": "el abuelo al que despiertan con una trompeta"},
  {"name": "nino", "preset": "school kid", "why": "el niño de la trompeta"},
  {"name": "alcalde", "preset": "rich guy", "why": "el alcalde que inventó la regla para vender café"},
  {"name": "sombra", "why": "la silueta enorme que cruza la plaza de noche", "look": {"skin": "#0b0b12", "scale": 2.0, "hair": {"style": "none"}, "top": {"kind": "tee", "color": "#0b0b12"}, "pants": {"kind": "plain", "color": "#0b0b12"}, "wear": [["slouchy", "#0b0b12"]]}},
  {"name": "gigante", "why": "el monstruo bueno en pijama que arropa a la gente", "face": "cute",
   "look": {"skin": "#9a7be0", "scale": 2.0, "body": "normal", "hair": {"style": "none"}, "top": {"kind": "stripes", "color": "#8ec5ff", "ink": "#ffffff"}, "pants": {"kind": "plain", "color": "#8ec5ff"}, "wear": [["beanie", "#3f6fd1"]]}}],
 "places": [
  {"name": PLAZA, "build": "world:plaza", "theme": "sunny"}, {"name": PARQUE, "build": "world:park", "theme": "sunny"},
  {"name": CASA_AB, "build": "building:apartment:living"}, {"name": NOCHE, "build": "world:plaza", "theme": "night"},
  {"name": MERCADO, "build": "world:market", "theme": "sunny"}, {"name": CALLE, "build": "world:oldtown", "theme": "sunny"},
  {"name": BOSQUE, "build": "world:forest", "theme": "night"}, {"name": DORMIDOS, "build": "world:park", "theme": "night"}, {"name": CAMAS_P, "build": "world:park", "theme": "night"}],
 "beats": beats, "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72, "margin": 0.12},
}
for b in beats:
    b.setdefault("voice", NARRA); b.setdefault("style", "town"); b.setdefault("scene", "capitulo9"); b.setdefault("take", False)
    for s in b["shots"]:
        s.setdefault("talk", "")
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(RS / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
(RS / "qa.json").write_text(json.dumps({"dur": [75, 150]}), encoding="utf-8")
print("story.json:", len(beats), "líneas")
