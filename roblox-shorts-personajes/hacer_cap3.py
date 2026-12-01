"""Genera roblox-shorts/story.json del Capítulo 3 (El hotel donde nadie puede salir de su habitación).
Uso: python roblox-shorts-personajes/hacer_cap3.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo3)

Versión 2 (suspenso): 19 tramos con "pause" (silencio antes de cada giro), insertos de los objetos que cuentan la
historia (llave, puerta/ladrillo, tele, libreta, comprobante) alternados con reacciones de Sticky, y una cámara calmada
("taste": sin temblor, empuje lento suave, planos más largos). Nada de cámaras bajas ni primeros planos de cara."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# marcas del cuarto 404 (de node render.mjs world)
PUERTA = [5.5, -9.05]
BANO = [-2.5, -9.05]
TELE = [12.4, -7.9]
ANTE_PUERTA = [5.5, -5.2]
ANTE_BANO = [-2.5, -5.6]
CAMA = [-4.5, -2.5]
SUELO_BANO = [-2.5, -8.0]   # el comprobante, ya del otro lado de la rendija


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


def room(brick=False, tv_on=False, focus=None, maleta=True, **o):
    """Todo lo que se ve en el cuarto en cada toma (1:1 con el guion). focus = "door" | "bath" | "tv": la toma trata de eso."""
    d, b, t = door(brick=brick, **o), bath(), tv(on=tv_on)
    for name, lst in (("door", d), ("bath", b), ("tv", t)):
        if focus == name:
            for x in lst:
                x["scenery"] = False
    return d + b + t + (MALETA_CAMA if maleta else [])


def S(on, frame, who, does, subject, camera, face=None, has=None, **kw):
    s = {"on": on, "frame": frame, "who": who, "does": does, "subject": subject, "camera": camera}
    if face:
        s["face"] = face
    if has is not None:
        s["has"] = has
    s.update(kw)
    return s


def INS(on, thing, does, has, camera="front", frame="medium", **kw):
    """Inserto: la cosa sola en cuadro (sin nadie), quieta, para que el espectador la mire."""
    return S(on, frame, [], does, thing, camera, None, has, **kw)


def at(m):
    return {"sticky": {"at": m}}


LOBBY, CUARTO, CALLE = "el vestíbulo", "la habitación 404", "la calle del hotel"
MOSTRADOR = {"sticky": {"at": [18.0, -11.0], "facing": "camera"}, "recepcionista": {"at": [13.0, -12.2], "facing": "camera"}}
KEY = [{"thing": "rusty key", "hold": True}]
NB = [{"thing": "red notebook", "hold": True}]
RC = [{"thing": "receipt", "hold": True}]
WATCH = [{"thing": "digital watch", "time": "12:00", "from": "11:59"}]

beats = [
 # --- el vestíbulo -------------------------------------------------------------------------------------------------
 # planos de a dos abiertos (perfil) y reacciones de uno solo en 3/4 (left/right), nunca "front" con el otro delante
 {"line": "Me registré en el hotel más barato de la ciudad", "place": LOBBY, "time": "evening", "blocking": MOSTRADOR, "pause": 0.35,
  "shots": [S(0, "wide", ["sticky", "recepcionista"], "Sticky walks up to the old hotel front desk carrying his suitcase", "sticky", "front", "smile", [{"thing": "suitcase", "hold": True}], sfx="pasos"),
            S("barato", "medium", ["sticky"], "Sticky looks around the shabby lobby", "sticky", "front", "confused", [{"thing": "suitcase", "hold": True}])]},
 {"line": "sin saber que nadie había logrado salir de ahí.", "place": LOBBY, "blocking": MOSTRADOR, "pause": 0.9,
  "shots": [S(0, "medium", ["recepcionista"], "the receptionist stares at Sticky without blinking", "recepcionista", "front", "smirk"),
            S("salir", "wide", ["sticky", "recepcionista"], "Sticky and the receptionist look at each other in silence", "sticky", "front", "worried")]},
 {"line": "Al llegar al mostrador, el recepcionista me entregó una llave oxidada con el número cuatro cero cuatro",
  "place": LOBBY, "blocking": MOSTRADOR, "pause": 0.6,
  "shots": [S(0, "wide", ["sticky", "recepcionista"], "the receptionist slowly holds out a rusty key to Sticky", "recepcionista", "front", "neutral", [{"thing": "rusty key", "hold": True, "owner": "recepcionista"}]),
            S("llave", "medium", ["sticky"], "Sticky holds up the rusty key with the 404 tag", "sticky", "front", "confused", KEY),
            S("cuatro", "medium", ["sticky"], "Sticky holds the rusty key up next to his face and reads the 404 tag", "sticky", "front", "shock", KEY)]},
 {"line": "y me advirtió que por ningún motivo abriera la puerta después de medianoche.", "place": LOBBY, "blocking": MOSTRADOR, "pause": 1.0,
  "shots": [S(0, "medium", ["recepcionista"], "the receptionist warns Sticky, serious", "recepcionista", "front", "angry"),
            S("puerta", "wide", ["sticky", "recepcionista"], "Sticky holds the key, scared, while the receptionist stares", "sticky", "front", "scared", KEY)]},
 # --- la habitación 404 ----------------------------------------------------------------------------------------------
 {"line": "Subí por las escaleras, entré a la habitación y dejé mi maleta sobre la cama.", "place": CUARTO, "time": "night", "blocking": at(CAMA), "pause": 0.7,
  "shots": [S(0, "wide", ["sticky"], "Sticky walks into the old room carrying his suitcase", "sticky", "wide", "neutral", room(maleta=False) + [{"thing": "suitcase", "hold": True}], sfx="pasos"),
            S("la", "medium", ["sticky"], "Sticky looks around the old room, holding his suitcase", "sticky", "front", "confused", room(maleta=False) + [{"thing": "suitcase", "hold": True}]),
            INS("maleta", "suitcase", "the blue suitcase resting on the bed", room(maleta=False) + [{"thing": "suitcase", "at": "bed"}], frame="wide")]},
 {"line": "Todo parecía normal...", "place": CUARTO, "blocking": at(CAMA), "pause": 1.1, "holds": 1,
  "shots": [S(0, "wide", ["sticky"], "Sticky stands still in the quiet room; the door, the bathroom door and the old TV are all calm", "sticky", "wide", "neutral", room())]},
 {"line": "hasta que miré mi reloj digital: eran las doce en punto.", "place": CUARTO, "blocking": at(CAMA), "pause": 1.4,
  "shots": [S(0, "medium", ["sticky"], "Sticky raises his arm and looks at his digital watch", "sticky", "front", "neutral", room() + WATCH, sfx="reloj_tictac"),
            S("doce", "medium", ["sticky"], "Sticky stares at his watch without moving", "sticky", "left", "shock", room() + [{"thing": "digital watch", "time": "12:00"}], sfx="campana")]},
 {"line": "En ese instante, la puerta principal desapareció por completo", "place": CUARTO, "blocking": at([1.2, -3.2]), "pause": 0.5,
  "shots": [S(0, "medium", ["sticky"], "Sticky holds his breath, looking at the door", "sticky", "front", "worried", room()),
            INS("principal", "hotel door", "the room door flashes and turns into a solid brick wall", room(focus="door", change="to-brick", at_s=0.8), sfx="boom_grave")]},
 {"line": "y en su lugar quedó una pared lisa de ladrillo.", "place": CUARTO, "blocking": at([1.2, -3.2]), "pause": 1.0,
  "shots": [S(0, "wide", ["sticky"], "Sticky turns slowly and sees the brick wall where the door was", "sticky", "front", "shock", room(brick=True)),
            S("ladrillo", "medium", ["sticky"], "Sticky stands in front of the brick wall, scared", "sticky", "left", "scared", room(brick=True))]},
 {"line": "Intenté golpear la pared, pero sonaba completamente sólida.", "place": CUARTO, "blocking": at(ANTE_PUERTA), "pause": 1.2,
  "shots": [S(0, "wide", ["sticky"], "Sticky knocks on the brick wall with his fist", "sticky", "wide", "angry", room(brick=True, focus="door"), sfx="golpe"),
            S("sonaba", "medium", ["sticky"], "Sticky knocks again and listens", "sticky", "left", "worried", room(brick=True, focus="door"), sfx="punetazo")]},
 {"line": "De pronto, la televisión antigua de la esquina se encendió sola", "place": CUARTO, "blocking": at([6.2, 0.8]), "pause": 0.8,
  "shots": [S(0, "wide", ["sticky"], "Sticky stands still in the dark room", "sticky", "wide", "worried", room(brick=True)),
            INS("antigua", "haunted tv", "the old TV in the corner turns on by itself with static", door(brick=True) + bath() + tv(turn_on=True, scenery=False) + MALETA_CAMA, sfx="glitch")]},
 {"line": "y mostró a tres huéspedes anteriores atrapados en habitaciones idénticas, pidiendo ayuda.", "place": CUARTO, "blocking": at([6.2, 0.8]), "pause": 1.2,
  "shots": [INS(0, "haunted tv", "the TV screen: three trapped guests in identical rooms waving for help", room(brick=True, tv_on=True, focus="tv"), frame="wide"),
            S("atrapados", "medium", ["sticky"], "Sticky watches the TV, frozen", "sticky", "left", "scared", room(brick=True, tv_on=True)),
            INS("pidiendo", "haunted tv", "the trapped guests on the TV wave for help", room(brick=True, tv_on=True, focus="tv"))]},
 {"line": "Miré debajo de la cama y encontré una libreta vieja", "place": CUARTO, "blocking": at(CAMA), "pause": 0.6,
  "shots": [S(0, "wide", ["sticky"], "Sticky kneels down beside the bed and looks under it", "sticky", "wide", "determined", room(brick=True, tv_on=True)),
            S("libreta", "medium", ["sticky"], "Sticky pulls an old red notebook from under the bed", "sticky", "front", "shock", room(brick=True, tv_on=True) + NB, sfx="revelacion")]},
 {"line": "con una sola regla escrita en rojo: el hotel solo libera a quien entregue algo que nunca haya usado.", "place": CUARTO, "blocking": at(CAMA), "pause": 1.4,
  "shots": [S(0, "medium", ["sticky"], "Sticky holds the open notebook up in front of him; the rule written in red faces the camera", "sticky", "front", "shock", room(brick=True, tv_on=True) + NB),
            S("libera", "medium", ["sticky"], "Sticky reads the rule in the notebook, thinking", "sticky", "front", "determined", room(brick=True, tv_on=True) + NB),
            S("nunca", "medium", ["sticky"], "Sticky lowers the notebook and thinks hard", "sticky", "left", "confused", room(brick=True, tv_on=True))]},
 {"line": "Revisé mis bolsillos desesperado, saqué el comprobante del pago que nunca firmé", "place": CUARTO, "blocking": at(CAMA), "pause": 0.6,
  "shots": [S(0, "wide", ["sticky"], "Sticky searches his tuxedo pockets, desperate", "sticky", "wide", "worried", room(brick=True, tv_on=True)),
            S("comprobante", "medium", ["sticky"], "Sticky pulls a white unsigned receipt out of his pocket", "sticky", "left", "smirk", room(brick=True, tv_on=True) + RC),
            S("nunca", "medium", ["sticky"], "Sticky holds up the unsigned receipt with its empty signature line", "sticky", "right", "determined", room(brick=True, tv_on=True) + RC)]},
 {"line": "y lo deslicé por debajo de la puerta del baño.", "place": CUARTO, "blocking": at(ANTE_BANO), "pause": 1.4,
  "shots": [S(0, "wide", ["sticky"], "Sticky kneels at the bathroom door and slides the receipt under it", "sticky", "wide", "determined", room(brick=True, tv_on=True, focus="bath") + RC, sfx="papel"),
            INS("puerta", "receipt", "the receipt lies on the floor at the foot of the bathroom door, half under it", room(brick=True, tv_on=True) + [{"thing": "receipt", "at": SUELO_BANO}], blocking=at([-8.5, -0.5]))]},
 {"line": "Al segundo siguiente, la pared volvió a convertirse en puerta", "place": CUARTO, "blocking": at(ANTE_BANO), "pause": 0.7,
  "shots": [INS(0, "hotel door", "the brick wall flashes and turns back into the room door", room(focus="door", change="to-door", at_s=0.7, tv_on=True), sfx="puerta"),
            S("puerta", "medium", ["sticky"], "Sticky stands up and smiles, relieved", "sticky", "front", "laugh", room(tv_on=True))]},
 # --- la calle -------------------------------------------------------------------------------------------------------
 {"line": "y salí corriendo del edificio antes de que volviera a cerrarse.", "place": CALLE, "time": "night", "blocking": at([0, 7]), "pause": 0.5,
  "shots": [S(0, "wide", ["sticky"], "Sticky runs out of the hotel door onto the empty street at night", "sticky", "wide", "scream", move={"sticky": {"to": [-8, 2], "speed": "run"}}, sfx="pasos"),
            S("cerrarse", "medium", ["sticky"], "Sticky stops on the pavement, out of breath and relieved", "sticky", "front", "happy", blocking=at([-8, 2]), sfx="portazo")]},
 {"line": "El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!",
  "place": CALLE, "speed": 1.55,
  "blocking": {"aldeano": {"at": [-3, 3], "facing": "camera"}},
  "shots": [S(w, f, ["aldeano"], d, "aldeano", c, fc, [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], **({"sfx": "ting"} if w == "sale" else {}))
            for w, f, d, c, fc in [(0, "wide", "aldeano looks straight at the camera and points up", "wide", "smirk"),
                                   ("sale", "medium", "aldeano cheers at the camera", "front", "happy")]]},
]
for b in beats:
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo3")
story = {
 "title": "El hotel donde nadie puede salir de su habitación", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "genre": "horror",
 # cámara calmada: sin temblor, empuje lento muy suave, planos de ~2.4 s, nunca dos cortes a menos de 1 s
 "taste": {"camera": {"shake": 0, "push": 0.2}, "pace": {"shot": 2.4, "gap": 1.0, "hold": 2.5}},
 "narrator": "sticky", "seed": 730404, "voice": {"provider": "free", "id": "es-MX-JorgeNeural"},
 "keys": ["hotel", "llave", "medianoche", "reloj", "ladrillo", "televisión", "libreta", "regla", "comprobante", "puerta"],
 "music": "audio/local/musica/misterio.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista del canal, que cuenta lo que le pasó"},
  {"name": "recepcionista", "preset": "old man", "why": "el recepcionista que entrega la llave 404 y advierte de la medianoche"},
  {"name": "aldeano", "preset": "mailman", "why": "el vecino del cierre que mira a cámara"}],
 "places": [
  {"name": LOBBY, "build": "building:hotel:reception", "pieces": ["reception", "plant", "plant"], "only": True},
  {"name": CUARTO, "build": "building:hotel:bedroom", "pieces": ["bed"], "only": True},
  {"name": CALLE, "build": "city:hotel", "theme": "night"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72},
}
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(ROOT / "roblox-shorts" / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print("story.json:", len(beats), "líneas")
