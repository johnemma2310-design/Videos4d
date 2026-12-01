"""Genera roblox-shorts/story.json del Capítulo 3 (El hotel donde nadie puede salir de su habitación).
Uso: python roblox-shorts-personajes/hacer_cap3.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo3)

Versión 3 (acción): Sticky NARRA pero en pantalla HACE cada cosa que cuenta (camina, recibe la llave, mira el reloj,
golpea la pared, se agacha, lee, rebusca en los bolsillos, desliza el papel). Cada toma lleva "act" con gestos propios
(abajo, GESTOS/BUCLES/SECUENCIAS) o caminatas con "move". Planos abiertos (lente 0.82) con el ambiente a la vista, el
reloj de la esquina como contador (11:52 -> 11:57 -> 12:00), pausas antes de cada giro y cámara calmada."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# marcas (de node render.mjs world)
PUERTA = [5.5, -9.05]       # puerta 404, en la pared del fondo
BANO = [-2.5, -9.05]        # puerta del baño
TELE = [12.4, -7.9]         # tele en la esquina
ENTRADA = [6.5, 3.5]        # por donde entra Sticky al cuarto
CAMA = [-4.5, -2.5]         # junto a la cama
ANTE_PUERTA = [5.5, -5.4]   # frente a la pared de ladrillo
JUNTO_LADRILLO = [8.7, -7.3]  # al lado de la pared de ladrillo (la cámara lo ve de frente)
ANTE_TELE = [6.2, 0.8]      # a un lado de la tele (nunca entre la cámara y la pantalla)
ANTE_BANO = [-2.5, -5.8]    # frente a la puerta del baño
SUELO_BANO = [-2.5, -8.0]   # el comprobante, ya del otro lado de la rendija
LOBBY_ENTRA, LOBBY_STICKY, LOBBY_RECEP = [21.0, 4.0], [18.0, -11.0], [13.0, -12.2]

# ---- animación propia (se guarda en la biblioteca compartida del motor) --------------------------------------------
GESTOS = {
 "st_mira_reloj": {"why": "looks down at the wristwatch on the raised left forearm", "armL": [95, -55], "head": [28, 0, 0], "torso": [6, 0, 0]},
 "st_bolsillos": {"why": "both hands digging in the trouser pockets, looking down", "armL": [-12, -18], "armR": [-12, -18], "torso": [12, 0, 0], "head": [22, 0, 0]},
 "st_golpe_lado": {"why": "knocking sideways on a wall next to him with the right fist", "snap": True, "armR": [90, 80]},
 "st_golpe": {"why": "fist raised to knock on a wall", "snap": True, "armR": [100, 0], "torso": [6, 0, 0]},
 "st_bajo_cama": {"why": "down on the knees peering under the bed", "drop": 1.6, "torso": [55, 0, 0], "head": [-25, 0, 0], "armL": [60, 10], "armR": [60, 10], "legL": [80, 0], "legR": [80, 0]},
 "st_leer": {"why": "holding an open notebook with both hands, reading it", "armL": [95, -25], "armR": [95, -25], "head": [18, 0, 0]},
 "st_estirarse": {"why": "a relaxed stretch, arms up and back", "armL": [170, 40], "armR": [170, 40], "torso": [-8, 0, 0], "head": [-10, 0, 0]},
 "st_retroceder": {"why": "steps back in fright, arms up in front", "snap": True, "armL": [85, 30], "armR": [85, 30], "torso": [-12, 0, 0], "head": [-6, 0, 0]},
 "st_recibir": {"why": "reaching out to take something", "armR": [80, 5], "torso": [6, 0, 0]},
 "st_manos_pared": {"why": "both palms flat on a wall, pushing", "armL": [95, -5], "armR": [95, -5], "torso": [10, 0, 0]},
}
BUCLES = {
 "st_rebuscar": {"ch": "armR", "axis": 1, "amp": 14, "hz": 5, "why": "rummaging in a pocket"},
 "st_tocar": {"ch": "armR", "axis": 0, "amp": 16, "hz": 3.2, "why": "knocking on a door or a wall"},
 "st_temblar": {"ch": "torso", "axis": 2, "amp": 3, "hz": 9, "head": True, "why": "trembling with fear"},
 "st_leer_cabeza": {"ch": "head", "axis": 1, "amp": 6, "hz": 1.2, "why": "eyes running along the lines while reading"},
}
SECUENCIAS = {
 "st_deslizar": [
  {"t": 0, "drop": 1.6, "pose": {"torso": [55, 0, 0], "legL": [80, 0], "legR": [80, 0], "armR": [30, 0], "head": [-10, 0, 0]}, "ease": "smooth"},
  {"t": 0.6, "drop": 1.6, "slide": [0, 0.5], "pose": {"armR": [75, 0]}, "ease": "smooth"},
  {"t": 1.3, "drop": 1.6, "pose": {"armR": [40, 0]}, "ease": "smooth"}],
}


def K(**k):          # una clave de animación
    k.setdefault("on", 0)
    return k


def act(*keys, who="sticky"):
    return {who: list(keys)}


def door(**o):
    o.setdefault("scenery", True)
    return [{"thing": "hotel door", "at": PUERTA, "facing": "camera", **o}]


def bath(**o):
    o.setdefault("scenery", True)
    return [{"thing": "bath door", "at": BANO, "facing": "camera", **o}]


def tv(**o):
    o.setdefault("scenery", True)
    return [{"thing": "haunted tv", "at": TELE, "facing": "camera", **o}]


MALETA_CAMA = [{"thing": "suitcase", "at": "bed", "scenery": True}]


def reloj(hora):     # el contador de la esquina
    return [{"thing": "digital watch", "time": hora, "corner": True}]


def room(brick=False, tv_on=False, focus=None, maleta=True, hora=None, **o):
    """Todo lo que se ve en el cuarto en cada toma (1:1 con el guion). focus = "door" | "bath" | "tv": la toma trata de eso."""
    d, b, t = door(brick=brick, **o), bath(), tv(on=tv_on)
    for name, lst in (("door", d), ("bath", b), ("tv", t)):
        if focus == name:
            for x in lst:
                x["scenery"] = False
    return d + b + t + (MALETA_CAMA if maleta else []) + (reloj(hora) if hora else [])


def S(on, frame, who, see, subject, camera, face=None, has=None, **kw):
    s = {"on": on, "frame": frame, "who": who, "does": see, "subject": subject, "camera": camera}
    if face:
        s["face"] = face
    if has is not None:
        s["has"] = has
    s.update(kw)
    return s


def INS(on, thing, see, has, camera="front", frame="medium", **kw):
    """Inserto: la cosa sola en cuadro (sin nadie), quieta, para que el espectador la mire."""
    return S(on, frame, [], see, thing, camera, None, has, **kw)


def at(m, **o):
    return {"sticky": {"at": m, **o}}


def walk(to, speed="walk", **o):
    return {"sticky": {"to": to, "speed": speed, **o}}


LOBBY, CUARTO, CALLE = "el vestíbulo", "la habitación 404", "la calle del hotel"
MOSTRADOR = {"sticky": {"at": LOBBY_STICKY, "facing": "camera"}, "recepcionista": {"at": LOBBY_RECEP, "facing": "camera"}}
KEY = [{"thing": "rusty key", "hold": True}]
NB = [{"thing": "red notebook", "hold": True}]
RC = [{"thing": "receipt", "hold": True}]
MALETA = [{"thing": "suitcase", "hold": True}]

beats = [
 # --- llegada de noche al hotel -------------------------------------------------------------------------------------
 {"line": "Me registré en el hotel más barato de la ciudad", "place": CALLE, "time": "night", "blocking": at([-9, 1.5]), "pause": 0.35,
  "shots": [S(0, "wide", ["sticky"], "Sticky walks along the empty night street toward the cheap hotel, carrying his suitcase", "sticky", "wide", "neutral",
              MALETA + reloj("11:52"), move=walk([-1, 6.5]), sfx="pasos"),
            S("barato", "wide", ["sticky"], "Sticky stops at the hotel door and looks up at the old HOTEL sign", "sticky", "left", "confused",
              MALETA + reloj("11:52"), blocking=at([-1, 6.5]), act=act(K(pose="peek", ease="smooth")))]},
 {"line": "sin saber que nadie había logrado salir de ahí.", "place": LOBBY, "time": "evening",
  "blocking": {"sticky": {"at": LOBBY_ENTRA}, "recepcionista": {"at": LOBBY_RECEP, "facing": "camera"}}, "pause": 0.9,
  "shots": [S(0, "wide", ["sticky", "recepcionista"], "Sticky walks into the empty lobby to the front desk while the receptionist waits, arms crossed", "sticky", "wide", "neutral",
              MALETA + reloj("11:53"), move=walk(LOBBY_STICKY), act={"recepcionista": [K(pose="arms_crossed", look="sticky")]}),
            S("salir", "medium", ["sticky", "recepcionista"], "Sticky hugs his suitcase, uneasy, while the receptionist stares at him without blinking", "sticky", "front", "worried",
              MALETA + reloj("11:53"), blocking=MOSTRADOR, act={"recepcionista": [K(pose="cute_lean", look="sticky")], "sticky": [K(pose="hug_self", look="recepcionista")]})]},
 {"line": "Al llegar al mostrador, el recepcionista me entregó una llave oxidada con el número cuatro cero cuatro",
  "place": LOBBY, "blocking": MOSTRADOR, "pause": 0.6,
  "shots": [S(0, "wide", ["recepcionista", "sticky"], "the receptionist hands the rusty key to Sticky; Sticky reaches out and takes it", "recepcionista", "wide", "neutral",
              [{"thing": "rusty key", "hold": True, "owner": "recepcionista"}] + reloj("11:54"),
              act={"recepcionista": [K(pose="give", reach={"armR": "sticky"}, look="sticky")], "sticky": [K(on=0.5, pose="st_recibir", reach={"armR": "recepcionista"}, look="recepcionista")]}),
            S("llave", "medium", ["sticky", "recepcionista"], "Sticky holds the rusty key up to the light; the receptionist watches him", "sticky", "front", "confused",
              KEY + reloj("11:54"), act={"sticky": [K(pose="hold_up", ease="smooth")], "recepcionista": [K(pose="arms_crossed", look="sticky")]}),
            S("cuatro", "medium", ["sticky"], "Sticky turns the key and reads the wooden 404 tag", "sticky", "right", "shock",
              KEY + reloj("11:54"), act=act(K(pose="hold_up"), K(on=0.4, loop="nod")))]},
 {"line": "y me advirtió que por ningún motivo abriera la puerta después de medianoche.", "place": LOBBY, "blocking": MOSTRADOR, "pause": 1.0,
  "shots": [S(0, "medium", ["recepcionista", "sticky"], "the receptionist points a finger at Sticky, serious, shaking it slowly", "recepcionista", "front", "angry",
              reloj("11:55"), act={"recepcionista": [K(pose="point_accuse", look="sticky"), K(on=0.3, loop="shake")]}),
            S("medianoche", "wide", ["sticky", "recepcionista"], "Sticky backs away from the desk clutching the key, scared", "sticky", "wide", "scared",
              KEY + reloj("11:55"), move=walk([20.5, -6.0], "sneak"), act={"sticky": [K(pose="clutch")], "recepcionista": [K(pose="arms_crossed", look="sticky")]})]},
 # --- la habitación 404 ----------------------------------------------------------------------------------------------
 {"line": "Subí por las escaleras, entré a la habitación y dejé mi maleta sobre la cama.", "place": CUARTO, "time": "night", "blocking": at(ENTRADA), "pause": 0.7,
  "shots": [S(0, "wide", ["sticky"], "Sticky walks into the old room carrying his suitcase", "sticky", "wide", "neutral",
              room(maleta=False, hora="11:57") + MALETA, move=walk(CAMA), sfx="pasos"),
            S("la", "medium", ["sticky"], "Sticky looks around the room as he walks to the bed", "sticky", "left", "confused",
              room(maleta=False, hora="11:57") + MALETA, act=act(K(pose="peek", ease="smooth"))),
            S("maleta", "wide", ["sticky"], "Sticky leans over and drops his suitcase on the bed", "sticky", "left", "smile",
              room(hora="11:57"), blocking=at(CAMA), act=act(K(pose="reach_down", ease="smooth")))]},
 {"line": "Todo parecía normal...", "place": CUARTO, "blocking": at(CAMA), "pause": 1.1, "holds": 1,
  "shots": [S(0, "wide", ["sticky"], "Sticky stretches, relaxed, in the quiet room; the door, the bathroom door and the old TV are all calm", "sticky", "wide", "happy",
              room(hora="11:58"), act=act(K(pose="st_estirarse", ease="smooth"), K(on=1.6, pose="rest", ease="smooth")))]},
 {"line": "hasta que miré mi reloj digital: eran las doce en punto.", "place": CUARTO, "blocking": at(CAMA), "pause": 1.4,
  "shots": [S(0, "medium", ["sticky"], "Sticky raises his left arm and looks down at his digital watch", "sticky", "front", "neutral",
              room() + [{"thing": "digital watch", "time": "12:00", "from": "11:59"}], act=act(K(pose="st_mira_reloj", ease="smooth")), sfx="reloj_tictac"),
            S("doce", "wide", ["sticky"], "Sticky freezes with his arm still up, staring at the watch", "sticky", "wide", "shock",
              room(hora="12:00"), act=act(K(pose="st_mira_reloj"), K(on=0.3, loop="st_temblar")), sfx="campana")]},
 {"line": "En ese instante, la puerta principal desapareció por completo", "place": CUARTO, "blocking": at([1.2, -3.2]), "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky slowly looks back over his shoulder toward the door", "sticky", "front", "worried",
              room(hora="12:00"), act=act(K(seq="look_back"))),
            INS("principal", "hotel door", "the room door flashes and turns into a solid brick wall", room(focus="door", change="to-brick", at_s=0.8, hora="12:00"), frame="wide", sfx="boom_grave")]},
 {"line": "y en su lugar quedó una pared lisa de ladrillo.", "place": CUARTO, "blocking": at([1.2, -3.2]), "pause": 1.0,
  "shots": [S(0, "medium", ["sticky"], "Sticky grabs his head with one hand and points back at the brick wall", "sticky", "front", "shock",
              room(brick=True, hora="12:00"), act=act(K(pose="head_grab_point", ease="quick"))),
            S("ladrillo", "wide", ["sticky"], "Sticky walks slowly up to the brick wall where the door was", "sticky", "wide", "scared",
              room(brick=True, hora="12:00"), move=walk(JUNTO_LADRILLO, "sneak"))]},
 {"line": "Intenté golpear la pared, pero sonaba completamente sólida.", "place": CUARTO, "blocking": at(JUNTO_LADRILLO, facing="camera"), "pause": 1.2,
  "shots": [INS(0, "hotel door", "the brick wall where the door was; Sticky's fist knocks on its edge again and again",
                room(brick=True, focus="door", hora="12:00"), frame="wide", blocking=at(JUNTO_LADRILLO, facing="camera"),
                act=act(K(pose="st_golpe_lado"), K(on=0.2, loop="st_tocar")), sfx="golpe"),
            S("sonaba", "medium", ["sticky"], "Sticky turns away from the solid wall, scared, hands up, trembling", "sticky", "front", "worried",
              room(brick=True, focus="door", hora="12:00"), blocking=at(JUNTO_LADRILLO, facing="camera"), act=act(K(pose="st_retroceder"), K(on=0.2, loop="st_temblar")), sfx="punetazo")]},
 {"line": "De pronto, la televisión antigua de la esquina se encendió sola", "place": CUARTO, "blocking": at(JUNTO_LADRILLO), "pause": 0.8,
  "shots": [S(0, "medium", ["sticky"], "Sticky backs away from the wall into the dark room", "sticky", "left", "worried",
              room(brick=True, hora="12:01"), move=walk(ANTE_TELE, "sneak")),
            INS("antigua", "haunted tv", "the old TV in the corner turns on by itself with static",
                door(brick=True) + bath() + tv(turn_on=True, scenery=False) + MALETA_CAMA + reloj("12:01"), frame="wide", sfx="glitch",
                blocking=at(ANTE_TELE))]},
 {"line": "y mostró a tres huéspedes anteriores atrapados en habitaciones idénticas, pidiendo ayuda.", "place": CUARTO, "blocking": at(ANTE_TELE), "pause": 1.2,
  "shots": [INS(0, "haunted tv", "the TV screen: three trapped guests in identical rooms waving for help", room(brick=True, tv_on=True, focus="tv", hora="12:01"), frame="wide"),
            S("atrapados", "medium", ["sticky"], "Sticky steps back from the TV, trembling", "sticky", "front", "scared",
              room(brick=True, tv_on=True, hora="12:01"), act=act(K(pose="st_retroceder"), K(on=0.2, loop="st_temblar"))),
            INS("pidiendo", "haunted tv", "the trapped guests on the TV wave for help", room(brick=True, tv_on=True, focus="tv", hora="12:01"))]},
 {"line": "Miré debajo de la cama y encontré una libreta vieja", "place": CUARTO, "blocking": at(ANTE_TELE), "pause": 0.6,
  "shots": [S(0, "wide", ["sticky"], "Sticky hurries to the bed and kneels down to look under it", "sticky", "wide", "determined",
              room(brick=True, tv_on=True, hora="12:02"), move=walk(CAMA, "hurry"), act=act(K(on=1.4, pose="st_bajo_cama", ease="smooth"))),
            S("libreta", "wide", ["sticky"], "Sticky, still kneeling, pulls an old red notebook out from under the bed", "sticky", "front", "shock",
              room(brick=True, tv_on=True, hora="12:02") + NB, blocking=at(CAMA), act=act(K(pose="kneel"), K(on=0.5, pose="hold_up")), sfx="revelacion")]},
 {"line": "con una sola regla escrita en rojo: el hotel solo libera a quien entregue algo que nunca haya usado.", "place": CUARTO, "blocking": at(CAMA), "pause": 1.4,
  "shots": [S(0, "medium", ["sticky"], "Sticky opens the notebook with both hands and reads the rule written in red", "sticky", "front", "shock",
              room(brick=True, tv_on=True, hora="12:02") + NB, act=act(K(pose="st_leer", ease="smooth"), K(on=0.3, loop="st_leer_cabeza"))),
            S("libera", "wide", ["sticky"], "Sticky reads on, standing by the bed with the notebook", "sticky", "wide", "determined",
              room(brick=True, tv_on=True, hora="12:02") + NB, act=act(K(pose="st_leer"), K(on=0.2, loop="st_leer_cabeza"))),
            S("nunca", "medium", ["sticky"], "Sticky lowers the notebook and thinks hard, hand on his chin", "sticky", "left", "confused",
              room(brick=True, tv_on=True, hora="12:02"), act=act(K(pose="think", ease="smooth")))]},
 {"line": "Revisé mis bolsillos desesperado, saqué el comprobante del pago que nunca firmé", "place": CUARTO, "blocking": at(CAMA), "pause": 0.6,
  "shots": [S(0, "wide", ["sticky"], "Sticky digs through his tuxedo pockets, desperate", "sticky", "wide", "worried",
              room(brick=True, tv_on=True, hora="12:03"), act=act(K(pose="st_bolsillos"), K(on=0.1, loop="st_rebuscar"))),
            S("comprobante", "medium", ["sticky"], "Sticky pulls a white receipt out of his pocket and holds it up", "sticky", "right", "smirk",
              room(brick=True, tv_on=True, hora="12:03") + RC, act=act(K(pose="st_bolsillos"), K(on=0.4, pose="hold_up", ease="quick"))),
            S("nunca", "medium", ["sticky"], "Sticky shows the empty signature line of the receipt", "sticky", "right", "determined",
              room(brick=True, tv_on=True, hora="12:03") + RC, act=act(K(pose="hold_up"), K(on=0.3, loop="nod")))]},
 {"line": "y lo deslicé por debajo de la puerta del baño.", "place": CUARTO, "blocking": at(CAMA), "pause": 1.4,
  "shots": [S(0, "wide", ["sticky"], "Sticky walks to the bathroom door, crouches and slides the receipt under it", "sticky", "right", "determined",
              room(brick=True, tv_on=True, focus="bath", hora="12:03") + RC, move=walk(ANTE_BANO, "hurry"), act=act(K(on=1.0, seq="st_deslizar")), sfx="papel"),
            INS("puerta", "receipt", "the receipt lies on the floor at the foot of the bathroom door, half under it",
                room(brick=True, tv_on=True, hora="12:03") + [{"thing": "receipt", "at": SUELO_BANO}], blocking=at([-8.5, -0.5]))]},
 {"line": "Al segundo siguiente, la pared volvió a convertirse en puerta", "place": CUARTO, "blocking": at([-8.5, -0.5]), "pause": 0.7,
  "shots": [INS(0, "hotel door", "the brick wall flashes and turns back into the room door", room(focus="door", change="to-door", at_s=0.7, tv_on=True, hora="12:04"), frame="wide", sfx="puerta"),
            S("puerta", "wide", ["sticky"], "Sticky cheers and runs for the door", "sticky", "wide", "laugh",
              room(tv_on=True, hora="12:04"), move=walk([5.5, -6.5], "run"), act=act(K(pose="arms_up", ease="quick")))]},
 # --- la huida -------------------------------------------------------------------------------------------------------
 {"line": "y salí corriendo del edificio antes de que volviera a cerrarse.", "place": CALLE, "blocking": at([0, 7]), "pause": 0.5,
  "shots": [S(0, "wide", ["sticky"], "Sticky bursts out of the hotel door and runs down the empty street at night", "sticky", "wide", "scream",
              reloj("12:05"), move=walk([-8, 2], "run"), sfx="pasos"),
            S("cerrarse", "wide", ["sticky"], "Sticky stops on the pavement, out of breath, and looks back at the hotel", "sticky", "left", "happy",
              reloj("12:05"), blocking=at([-8, 2]), act=act(K(pose="slump"), K(on=0.5, seq="look_back")), sfx="portazo")]},
 {"line": "El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!",
  "place": CALLE, "speed": 1.55,
  "blocking": {"aldeano": {"at": [-3, 3], "facing": "camera"}},
  "shots": [S(0, "wide", ["aldeano"], "aldeano looks straight at the camera and points up", "aldeano", "wide", "smirk",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"aldeano": [K(pose="point_accuse")]}),
            S("sale", "medium", ["aldeano"], "aldeano cheers at the camera", "aldeano", "front", "happy",
              [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], act={"aldeano": [K(pose="arms_up", ease="quick")]}, sfx="ting")]},
]
story = {
 "title": "El hotel donde nadie puede salir de su habitación", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "horror",
 # cámara calmada y abierta: sin temblor, empuje lento suave, lente 0.82 (más ambiente), planos de ~2.4 s
 "taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.4, "gap": 1.0, "hold": 2.5}},
 "gestures": GESTOS, "loops": BUCLES, "sequences": SECUENCIAS,
 "narrator": "sticky", "seed": 730404, "voice": {"provider": "free", "id": "es-MX-JorgeNeural"},
 "keys": ["hotel", "llave", "medianoche", "reloj", "ladrillo", "televisión", "libreta", "regla", "comprobante", "puerta"],
 "music": "audio/local/musica/misterio.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista del canal, que cuenta lo que le pasó"},
  {"name": "recepcionista", "preset": "old man", "why": "el recepcionista que entrega la llave 404 y advierte de la medianoche"},
  {"name": "aldeano", "preset": "mailman", "why": "el vecino del cierre que mira a cámara"}],
 "places": [
  {"name": CALLE, "build": "city:hotel", "theme": "night"},
  {"name": LOBBY, "build": "building:hotel:reception", "pieces": ["reception", "plant", "plant"], "only": True},
  {"name": CUARTO, "build": "building:hotel:bedroom", "pieces": ["bed"], "only": True}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72},
}
for b in beats:
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo3")
    b.setdefault("take", False)   # cada toma como la dirigimos (sin plano secuencia automático)
    for s in b["shots"]:
        s.setdefault("talk", "")   # narración: nadie mueve la boca
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(ROOT / "roblox-shorts" / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print("story.json:", len(beats), "líneas")
