"""Genera roblox-shorts/story.json del Capítulo 3 (El hotel donde nadie puede salir de su habitación).
Uso: python roblox-shorts-personajes/hacer_cap3.py  (luego: cd roblox-shorts; node plan-scene.mjs capitulo3)"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# marcas del cuarto 404 (de node render.mjs world); None = todavía sin medir
PUERTA = [5.5, -9.05]
BANO = [-2.5, -9.05]
TELE = [12.4, -7.9]
ANTE_PUERTA = [5.5, -5.2]
ANTE_BANO = [-2.5, -5.6]
CAMA = [-4.5, -2.5]


def door(**o):
    o.setdefault("scenery", True)
    return [{"thing": "hotel door", "at": PUERTA, "facing": "camera", **o}] if PUERTA else []


def bath():
    return [{"thing": "bath door", "at": BANO, "facing": "camera", "scenery": True}] if BANO else []


def tv(**o):
    o.setdefault("scenery", True)
    return [{"thing": "haunted tv", "at": TELE, "facing": "camera", **o}] if TELE else []


def room(brick=False, tv_on=False, focus=None, **o):   # todo lo que se ve en el cuarto en cada toma (1:1 con el guion)
    d, b, t = door(brick=brick, **o), bath(), tv(on=tv_on)   # focus: "door" | "bath" | "tv" = la toma trata de eso
    for name, lst in (("door", d), ("bath", b), ("tv", t)):
        if focus == name:
            for x in lst: x["scenery"] = False
    return d + b + t


def S(on, frame, who, does, subject, camera, face=None, has=None, **kw):
    s = {"on": on, "frame": frame, "who": who, "does": does, "subject": subject, "camera": camera}
    if face:
        s["face"] = face
    if has is not None:
        s["has"] = has
    s.update(kw)
    return s


def at(m):
    return {"sticky": {"at": m}}


LOBBY, CUARTO, CALLE = "el vestíbulo", "la habitación 404", "la calle del hotel"
MOSTRADOR = {"sticky": {"at": [-12.8, -11.2], "facing": "recepcionista"}, "recepcionista": {"at": [-17.4, -12.6], "facing": "sticky"}}
KEY = [{"thing": "rusty key", "hold": True}]
NB = [{"thing": "red notebook", "hold": True}]
RC = [{"thing": "receipt", "hold": True}]
MALETA_CAMA = [{"thing": "suitcase", "at": "bed", "scenery": True}]

beats = [
 {"line": "Me registré en el hotel más barato de la ciudad sin saber que nadie había logrado salir de ahí.",
  "place": LOBBY, "time": "evening", "blocking": MOSTRADOR,
  "shots": [
   S(0, "wide", ["sticky", "recepcionista"], "Sticky walks up to the old hotel front desk carrying his suitcase", "sticky", "two", "smile", [{"thing": "suitcase", "hold": True}]),
   S("barato", "medium", ["sticky", "recepcionista"], "Sticky looks around the shabby lobby, a little unsure", "sticky", "front", "confused", [{"thing": "suitcase", "hold": True}]),
   S("nadie", "medium", ["recepcionista", "sticky"], "the receptionist stares at Sticky without blinking", "recepcionista", "front", "smirk"),
   S("salir", "medium", ["sticky", "recepcionista"], "Sticky gulps, nervous", "sticky", "two", "worried")]},
 {"line": "Al llegar al mostrador, el recepcionista me entregó una llave oxidada con el número cuatro cero cuatro y me advirtió que por ningún motivo abriera la puerta después de medianoche.",
  "place": LOBBY, "blocking": MOSTRADOR,
  "shots": [
   S(0, "medium", ["sticky", "recepcionista"], "the receptionist gives Sticky a rusty key across the desk", "recepcionista", "two", "neutral", [{"thing": "rusty key", "hold": True, "owner": "recepcionista"}]),
   S("llave", "medium", ["sticky", "recepcionista"], "Sticky holds up the rusty key with the 404 tag, curious", "sticky", "front", "confused", KEY),
   S("cuatro", "medium", ["sticky"], "Sticky reads the 404 tag on the rusty key", "sticky", "right", "shock", KEY),
   S("advirtio", "medium", ["recepcionista", "sticky"], "the receptionist points at Sticky, serious", "recepcionista", "front", "angry"),
   S("puerta", "medium", ["recepcionista", "sticky"], "the receptionist leans in and whispers the warning", "recepcionista", "two", "scared"),
   S("medianoche", "medium", ["sticky", "recepcionista"], "Sticky freezes holding the key, scared", "sticky", "front", "scared", KEY)]},
 {"line": "Subí por las escaleras, entré a la habitación y dejé mi maleta sobre la cama.",
  "place": CUARTO, "time": "night", "blocking": at(CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky walks into the old room carrying his suitcase", "sticky", "wide", "neutral", room() + [{"thing": "suitcase", "hold": True}], sfx="pasos"),
   S("entre", "medium", ["sticky"], "Sticky looks around the room", "sticky", "left", "confused", room() + [{"thing": "suitcase", "hold": True}]),
   S("maleta", "medium", ["sticky"], "Sticky puts his suitcase down on the bed", "sticky", "front", "smile", room() + MALETA_CAMA)]},
 {"line": "Todo parecía normal hasta que miré mi reloj digital: eran las doce en punto.",
  "place": CUARTO, "blocking": at(CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky stretches, relaxed, next to the bed", "sticky", "wide", "happy", room() + MALETA_CAMA),
   S("reloj", "medium", ["sticky"], "Sticky raises his arm and looks at his digital watch", "sticky", "front", "neutral", room() + MALETA_CAMA + [{"thing": "digital watch", "time": "12:00", "from": "11:59"}], sfx="reloj_tictac"),
   S("doce", "medium", ["sticky"], "Sticky stares at his watch, shocked", "sticky", "left", "shock", room() + MALETA_CAMA + [{"thing": "digital watch", "time": "12:00"}], sfx="campana")]},
 {"line": "En ese instante, la puerta principal desapareció por completo y en su lugar quedó una pared lisa de ladrillo.",
  "place": CUARTO, "blocking": at([1.2, -3.2]),
  "shots": [
   S(0, "wide", ["sticky"], "the room door behind Sticky flashes and turns into a solid brick wall; Sticky turns, shocked", "sticky", "front", "shock", room(change="to-brick", at_s=0.5) + MALETA_CAMA, sfx="boom_grave"),
   S("completo", "medium", ["sticky"], "Sticky recoils, shocked", "sticky", "front", "scared", room(brick=True) + MALETA_CAMA),
   S("pared", "wide", ["sticky"], "Sticky looks at the brick wall where the door was", "sticky", "front", "shock", room(brick=True) + MALETA_CAMA),
   S("ladrillo", "medium", ["sticky"], "Sticky grabs his head, scared", "sticky", "left", "scream", room(brick=True) + MALETA_CAMA)]},
 {"line": "Intenté golpear la pared, pero sonaba completamente sólida.",
  "place": CUARTO, "blocking": at(ANTE_PUERTA or CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky knocks on the brick wall with his fist", "sticky", "wide", "angry", room(brick=True, focus="door") + MALETA_CAMA, sfx="golpe"),
   S("sonaba", "medium", ["sticky"], "Sticky knocks again, worried", "sticky", "left", "worried", room(brick=True, focus="door") + MALETA_CAMA, sfx="punetazo"),
   S("completamente", "medium", ["sticky"], "Sticky steps back from the wall, scared", "sticky", "front", "scared", room(brick=True) + MALETA_CAMA)]},
 {"line": "De pronto, la televisión antigua de la esquina se encendió sola y mostró a tres huéspedes anteriores atrapados en habitaciones idénticas, pidiendo ayuda.",
  "place": CUARTO, "blocking": at([10.2, -2.6]),
  "shots": [
   S(0, "wide", ["sticky"], "the old TV in the corner behind Sticky turns on by itself; Sticky jumps, scared", "sticky", "front", "shock", door(brick=True) + bath() + tv(turn_on=True) + MALETA_CAMA, sfx="glitch"),
   S("sola", "medium", ["sticky"], "Sticky stares at the TV, frozen", "sticky", "front", "scared", room(brick=True, tv_on=True) + MALETA_CAMA),
   S("anteriores", "wide", ["sticky"], "the TV shows three trapped guests waving for help in identical rooms", "sticky", "wide", "shock", room(brick=True, tv_on=True, focus="tv") + MALETA_CAMA),
   S("atrapados", "medium", ["sticky"], "Sticky covers his mouth, scared", "sticky", "left", "scared", room(brick=True, tv_on=True) + MALETA_CAMA),
   S("pidiendo", "wide", ["sticky"], "the TV shows the three trapped guests in identical rooms waving for help", "sticky", "wide", "scared", room(brick=True, tv_on=True, focus="tv") + MALETA_CAMA),
   S("ayuda", "medium", ["sticky"], "Sticky points at the TV, shocked", "sticky", "front", "shock", room(brick=True, tv_on=True, focus="tv") + MALETA_CAMA)]},
 {"line": "Miré debajo de la cama y encontré una libreta vieja con una sola regla escrita en rojo: el hotel solo libera a quien entregue algo que nunca haya usado.",
  "place": CUARTO, "blocking": at(CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky kneels down beside the bed and looks under it", "sticky", "wide", "determined", room(brick=True, tv_on=True) + MALETA_CAMA),
   S("libreta", "medium", ["sticky"], "Sticky pulls an old red notebook from under the bed", "sticky", "front", "shock", room(brick=True, tv_on=True) + MALETA_CAMA + NB, sfx="revelacion"),
   S("rojo", "medium", ["sticky"], "Sticky holds up the open notebook and reads the red rule", "sticky", "left", "confused", room(brick=True, tv_on=True) + MALETA_CAMA + NB),
   S("libera", "medium", ["sticky"], "Sticky reads the rule in the notebook, thinking", "sticky", "front", "determined", room(brick=True, tv_on=True) + MALETA_CAMA + NB),
   S("nunca", "medium", ["sticky"], "Sticky taps his chin, thinking hard", "sticky", "left", "confused", room(brick=True, tv_on=True) + MALETA_CAMA)]},
 {"line": "Revisé mis bolsillos desesperado, saqué el comprobante del pago que nunca firmé y lo deslicé por debajo de la puerta del baño.",
  "place": CUARTO, "blocking": at(CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky searches his tuxedo pockets, desperate", "sticky", "wide", "worried", room(brick=True, tv_on=True) + MALETA_CAMA),
   S("comprobante", "medium", ["sticky"], "Sticky pulls a white unsigned receipt out of his pocket", "sticky", "left", "smirk", room(brick=True, tv_on=True) + MALETA_CAMA + RC),
   S("nunca", "medium", ["sticky"], "Sticky holds up the unsigned receipt, sure of it", "sticky", "front", "determined", room(brick=True, tv_on=True) + MALETA_CAMA + RC),
   S("debajo", "wide", ["sticky"], "Sticky kneels at the bathroom door and slides the receipt under it", "sticky", "wide", "determined", room(brick=True, tv_on=True, focus="bath") + MALETA_CAMA, sfx="papel",
     blocking=at(ANTE_BANO or CAMA))]},
 {"line": "Al segundo siguiente, la pared volvió a convertirse en puerta",
  "place": CUARTO, "blocking": at(ANTE_BANO or CAMA),
  "shots": [
   S(0, "wide", ["sticky"], "behind Sticky the brick wall flashes and turns back into the room door", "sticky", "front", "shock", room(change="to-door", at_s=0.45, tv_on=True) + MALETA_CAMA, sfx="puerta"),
   S("puerta", "medium", ["sticky"], "Sticky cheers, happy", "sticky", "front", "laugh", room(tv_on=True) + MALETA_CAMA)]},
 {"line": "y salí corriendo del edificio antes de que volviera a cerrarse.",
  "place": CALLE, "time": "night", "blocking": at([0, 7]),
  "shots": [
   S(0, "wide", ["sticky"], "Sticky runs out of the hotel door onto the empty street at night", "sticky", "wide", "scream", move={"sticky": {"to": [-8, 2], "speed": "run"}}, sfx="pasos"),
   S("cerrarse", "medium", ["sticky"], "Sticky stops on the pavement, out of breath and relieved", "sticky", "front", "happy", blocking=at([-8, 2]), sfx="portazo")]},
 {"line": "El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!",
  "place": CALLE, "speed": 1.55,
  "blocking": {"aldeano": {"at": [-3, 3], "facing": "camera"}},
  "shots": [S(w, f, ["aldeano"], d, "aldeano", c, fc, [{"thing": "question marks"}, {"thing": "comment counter", "to": 1500, "label": "comentarios"}], **({"sfx": "ting"} if w == "en" else {}))
            for w, f, d, c, fc in [(0, "wide", "aldeano looks straight at the camera and points up", "wide", "smirk"),
                                   ("creativo", "medium", "aldeano grins at the camera", "front", "grin"),
                                   ("sale", "medium", "aldeano points up at the question marks", "front", "smirk"),
                                   ("en", "medium", "aldeano cheers at the camera", "low", "happy")]]},
]
for b in beats:
    b.setdefault("style", "town")
    b.setdefault("scene", "capitulo3")
story = {
 "title": "El hotel donde nadie puede salir de su habitación", "kind": "own", "format": "vertical", "fps": 30, "language": "es",
 "narrator": "sticky", "seed": 730404, "voice": {"provider": "free", "id": "es-MX-JorgeNeural"},
 "keys": ["hotel", "llave", "medianoche", "reloj", "ladrillo", "televisión", "libreta", "regla", "comprobante", "puerta"],
 "music": "audio/local/musica/misterio.mp3", "sound": {"music": -24},
 "cast": [
  {"name": "sticky", "character": "sticky", "why": "el protagonista del canal, que cuenta lo que le pasó"},
  {"name": "recepcionista", "preset": "old man", "why": "el recepcionista que entrega la llave 404 y advierte de la medianoche"},
  {"name": "aldeano", "preset": "mailman", "why": "el vecino del cierre que mira a cámara"}],
 "places": [
  {"name": LOBBY, "build": "building:hotel:reception", "pieces": ["reception", "plant", "waitchair", "waitchair"]},
  {"name": CUARTO, "build": "building:hotel:bedroom", "pieces": ["bed"], "only": True},
  {"name": CALLE, "build": "city:hotel", "theme": "night"}],
 "beats": beats,
 "caption": {"words": 3, "keyColors": ["#ffd21f"], "keyCase": "lower", "y": 0.72},
}
for p in story["places"]:
    p["lines"] = [i + 1 for i, b in enumerate(beats) if b["place"] == p["name"]]
(ROOT / "roblox-shorts" / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
print("story.json:", len(beats), "líneas")
