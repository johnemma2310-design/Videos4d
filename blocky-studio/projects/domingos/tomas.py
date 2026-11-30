# Tomas de "EN ESTE PUEBLO SE ROBAN LOS DOMINGOS!!!" (se pegan detrás de los helpers de vigilante en make_story.py).
import random

# --------------------------------------------------- escenas propias
def B(pos, size, color, **kw):
    return {"shape": "box", "pos": pos, "size": size, "color": color, **kw}


def Cy(pos, r, h, color, **kw):
    return {"shape": "cyl", "pos": pos, "size": [r, h], "color": color, **kw}


def calendario(x=-6.2, z=-4):
    it = [B([x, 2.9, z], [3.6, 4.6, 0.25], "#fbfaf4"), B([x, 4.85, z + 0.15], [3.6, 0.7, 0.1], "#d8342c"),
          Cy([x, 0.9, z - 0.3], 0.12, 1.8, "#5a3a24")]
    for r in range(4):
        for c in range(7):
            cx, cy = x - 1.5 + c * 0.5, 4.15 - r * 0.64
            it.append(B([cx, cy, z + 0.16], [0.42, 0.52, 0.04], "#e8e4d8"))
            if c == 6:   # domingos tachados: X negra gruesa que se sale del cuadro
                it += [B([cx, cy, z + 0.22], [0.16, 0.9, 0.05], "#0c0c0c", rotZ=42),
                       B([cx, cy, z + 0.22], [0.16, 0.9, 0.05], "#0c0c0c", rotZ=-42)]
    return it


ESCUELA = [B([0, 5.4, -10.8], [12, 4.5, 0.2], "#2f5a3a"), B([0, 5.4, -10.9], [12.6, 5.1, 0.1], "#8a6038"),
           Cy([7.5, 7.6, -10.8], 0.9, 0.12, "#fbfbf6", rotX=90), B([7.5, 7.9, -10.65], [0.08, 0.6, 0.04], "#111"),
           B([7.65, 7.6, -10.65], [0.4, 0.08, 0.04], "#111"), B([-2, 6.6, -10.65], [3.0, 0.12, 0.04], "#f4f4ee"),
           B([-1.5, 5.6, -10.65], [4.0, 0.12, 0.04], "#f4f4ee"), B([-2.5, 4.6, -10.65], [2.4, 0.12, 0.04], "#f4f4ee")]
for x, z in [(-6, -6), (-2, -6), (2, -6), (-6, -8.5), (-2, -8.5), (2, -8.5)]:
    ESCUELA += [B([x, 1.8, z], [2.6, 0.18, 1.6], "#b88a58"), B([x, 0.9, z], [2.2, 1.8, 0.15], "#7a5a3a"),
                B([x, 1.94, z], [0.9, 0.08, 0.6], "#fbfbf6")]

TORRE = [B([-14, 11, -24], [7, 22, 7], "#8a7a68"), B([-14, 23, -24], [8, 2, 8], "#6a5a4a"),
         B([-14, 25.5, -24], [5.5, 3, 5.5], "#3a4a6a"),
         Cy([-14, 17, -20.4], 2.4, 0.3, "#f4f0dc", rotX=90, glow=0.12), B([-14, 18.0, -20.2], [0.25, 2.0, 0.1], "#141414"),
         B([-13.4, 17, -20.2], [1.3, 0.25, 0.1], "#141414"), B([-14, 2.5, -20.4], [3, 5, 0.3], "#2a1c14")]
SACO = [{"shape": "sphere", "pos": [-4.6, 3.2, -13.6], "size": [1.5, 1.6, 1.5], "color": "#ffd860", "glow": 0.7},
        B([-4.6, 4.1, -13.6], [0.5, 0.35, 0.5], "#c8a040")]

MAQUINA = [B([2, 3.5, -8], [7, 7, 4], "#5a6470"), Cy([-0.5, 7.8, -8], 0.8, 2.2, "#7a8490"), Cy([4, 8.2, -8], 0.6, 3, "#7a8490"),
           B([2, 4.5, -5.95], [3, 1.6, 0.1], "#ff8a30", glow=1.2), B([5.8, 2.0, -8], [0.6, 4, 0.6], "#3a4048"),
           B([-1.0, 1.4, -6.0], [0.5, 0.6, 0.3], "#c8a040")]          # el candado
CADENA = [{"shape": "torus", "pos": [-3.2 + k * 0.62, 2.6, -6.4], "size": [0.28, 0.07], "color": "#8a8a92", "rotY": 90 * (k % 2)}
          for k in range(6)]
rnd = random.Random(3)
HOJAS = [B([rnd.uniform(-9, 7), rnd.uniform(5.5, 11), rnd.uniform(-10, -2)], [0.7, 0.9, 0.03], "#fff6dc", glow=0.22,
           rotX=rnd.uniform(-60, 60), rotY=rnd.uniform(-90, 90), rotZ=rnd.uniform(-40, 40)) for _ in range(50)]
HOJAS_CALLE = [B([rnd.uniform(-10, 10), rnd.uniform(3, 14), rnd.uniform(-30, 2)], [0.7, 0.9, 0.03], "#fff6dc", glow=0.15,
                 rotX=rnd.uniform(-60, 60), rotY=rnd.uniform(-90, 90), rotZ=rnd.uniform(-40, 40)) for _ in range(60)]

NOCHE_LUZ = {"lights": {"hemi": {"sky": "#8a9ad8", "ground": "#2a2a40", "intensity": 1.6},
                        "key": {"color": "#d8e0ff", "intensity": 2.8, "from": [0.3, 0.5, 1.0], "shadow": True}}}
ESC.update({
    "torre_dia": dict(set="suburb", look="DAY_SUN", lookOverrides=DIA, shadow={"focus": [-7, 0, -16], "extent": 50},
                      setParams={"lit": 0.05, "seed": 11}, props={"type": "props", "items": TORRE}),
    "torre": dict(set="suburb", look="NIGHT_NAVY", lookOverrides=NOCHE_LUZ, shadow={"focus": [-7, 0, -16], "extent": 50},
                  setParams={"lit": 0.7, "seed": 11}, props={"type": "props", "items": TORRE}),
    "escuela": dict(set="kitchen", look="INTERIOR_DAY", shadow={"focus": [-2, 3, -3], "extent": 26},
                    setParams={"chairs": [], "table": None}, props={"type": "props", "items": ESCUELA}),
    "sotano": dict(set="kitchen", look="INTERIOR_NIGHT", shadow={"focus": [-1, 3, -5], "extent": 26},
                   setParams={"chairs": [], "table": None}, props={"type": "props", "items": MAQUINA + CADENA}),
    "sotano_boom": dict(set="kitchen", look="INTERIOR_NIGHT", shadow={"focus": [-1, 3, -5], "extent": 26},
                        setParams={"chairs": [], "table": None}, props={"type": "props", "items": MAQUINA + HOJAS}),
})
SPOT.update({"torre_dia": ((-7, -15), 20), "torre": ((-7, -15), 20), "escuela": ((-3.5, -1), 35),
             "sotano": ((-1, -3.5), 60), "sotano_boom": ((-1, -3.5), 60)})

GIGANTE = 1.9
SK = "sticky"
st = SPOT["calle_dia"][0]
ck = SPOT["cocina"][0]
cq = SPOT["cuarto"][0]
TORRE_CAM = {"fov": 50, "keys": [{"u": 0, "pos": [-6, 4, 6], "target": [-14, 17, -20.4]},
                                 {"u": 1, "pos": [-6.6, 4.2, 3.5], "target": [-14, 17, -20.4], "ease": "linear"}]}

# 0 "En este pueblo no existe el domingo."
c = wi(0)
S("00_pueblo", c, "calle_dia", [A(SK, st, 15, F("smug", (wi(0, 5), "worried")), talk=True)], cam(st, "wide", 15))
# 1 "El sábado te duermes y cuando abres los ojos ya es lunes."
c = wi(1)
S("01_lunes", c, "cuarto",
  [A(SK, (-7.5, -6), 70, F("eyesClosedTalk", (wi(1, 6), "hollowShock")), clips=[{"clip": "shrugOut", "word": wi(1, 7)}])],
  cam((-7.5, -6), "med", 60, dist=11), sfx=[{"type": "bip", "word": wi(1, 9)}])
# 2 "El panadero tacha los domingos de todos los calendarios con una X negra."
c = wi(2)
S("02_calendario", c, "calle_dia",
  [A("panadero", (-4.0, -3.2), -70, F("deadpan", (wi(2, 3), "grittedAngry")), clips=[{"clip": "reachForward", "word": wi(2, 2)}])],
  {"fov": 45, "keys": [{"u": 0, "pos": [0.6, 4.6, 7.2], "target": [-5.2, 3.4, -4.1]},
                       {"u": 1, "pos": [0.0, 4.5, 6.0], "target": [-5.2, 3.4, -4.1], "ease": "linear"}]},
  vfx=[{"type": "props", "items": calendario()}], sfx=[{"type": "papel", "word": wi(2, 11), "gain": -2}])
# 3 "Los relojes saltan del sábado a medianoche directo al lunes. Clic."
c = wi(3)
S("03_relojes", c, "torre_dia", [A(SK, (-7, -15), 20, F("blank"), look=[0, -0.05])], TORRE_CAM,
  sfx=[{"type": "clock_tick", "at": 0, "dur": "shot", "gain": -6}, {"type": "click", "word": wi(3, 10), "gain": 3}])
# 4 "Aquí nadie descansa. Todos tienen ojeras hasta el piso."
c = wi(4)
S("04_ojeras", c, "calle_dia",
  [A("vecino", (-3.5, -2.5), 20, F("deadpan")), A("mama", (-0.8, -3.8), -15, F("worried"))],
  cam((-2.2, -3.2), "med", 15), crowds=[gente(n=14, mood="stunned", walk=0.7, area=(-5, -26, 8, -10), seed=12)])
# 5 "Hasta los bebés toman café descafeinado para aguantar la semana."
c = wi(5)
S("05_bebe", c, "cocina",
  [A("bebe", (-2.2, -1.4), 70, F("deadpan", (wi(5, 4), "nervous")), scale=0.5, clips=[{"clip": "presentPlate", "word": wi(5, 3)}])],
  cam((-2.2, -1.4), "close", 70, s=0.5, dist=17),
  vfx=[{"type": "props", "items": [Cy([-1.7, 1.3, -0.9], 0.18, 0.35, "#f6f2ea"), Cy([-1.7, 1.52, -0.9], 0.16, 0.05, "#5a3420")]}])
# 6 "Y hay una regla: si te quedas despierto el sábado a medianoche, te lleva el Hombre del Calendario."
c = wi(6)
S("06_regla", c, "calle_noche", [A(SK, st, 15, F("worried", (wi(6, 12), "hollowShock")), talk=True)],
  cam(st, "close", 15), sfx=[{"type": "riser_fear", "at": 0, "dur": 3.0, "gain": -5}])
# 7 "Dicen que es altísimo, hecho de papel arrugado, con dos agujas de reloj en la espalda."
c = wi(7)
S("07_leyenda", c, "torre",
  [A("calendario", (-7, -15), 200, F("hollowShock"), scale=GIANT)],
  cam((-7, -15), "low", 200, s=GIGANTE, shake=[miedo(0, 30)]), sound="hit",
  sfx=[{"type": "papel", "word": wi(7, 5), "gain": -2}, {"type": "boom_grave", "at": 0, "gain": -6}])
# 8 "Nos mudamos un miércoles y nadie nos avisó."
c = wi(8)
S("08_mudanza", c, "calle_dia",
  [A(SK, (-2, 6), None, F("bigHappy", (wi(8, 4), "neutralTalk")), clips=[{"clip": "walk", "at": -100}],
     path=[{"u": 0, "pos": [-2, 6]}, {"u": 1, "pos": [-2.5, 0]}], talk=True),
   A("mama", (0.2, 6.5), None, F("happyArcs"), clips=[{"clip": "walk", "at": -100}],
     path=[{"u": 0, "pos": [0.2, 6.5]}, {"u": 1, "pos": [-0.3, 0.5]}])],
  cam((-1, 1), "med", 20, dist=16, push=0.3), crowds=[gente(n=20, walk=0.6)],
  vfx=[{"type": "props", "items": [B([2.2, 0.9, 1.5], [1.8, 1.8, 1.8], "#c8a070"), B([2.4, 2.3, 1.4], [1.4, 1.0, 1.4], "#b89060")]}])
# 9 "Yo tenía el reloj digital viejo de mi abuelo, que no estaba conectado al pueblo."
c = wi(9)
S("09_reloj", c, "cuarto",
  [A(SK, cq, 55, F("smug", (wi(9, 4), "bigHappy")), clips=[{"clip": "handUpQuick", "word": wi(9, 2)}], talk=True)],
  cam(cq, "close", 55, dist=7.5), sfx=[{"type": "bip", "word": wi(9, 3)}])
# 10 "El sábado el reloj del pueblo marcó las doce y saltó al lunes."
c = wi(10)
S("10_doce", c, "torre", [A(SK, (-7, -15), 20, F("blank"), look=[0, -0.05])], TORRE_CAM,
  sfx=[{"type": "campana", "word": wi(10, 6), "gain": -3}, {"type": "click", "word": wi(10, 10), "gain": 2}])
# 11 "Pero el mío marcó las doce y un minuto. Bip."
c = wi(11)
S("11_bip", c, "cuarto",
  [A(SK, cq, 50, F("worried", (wi(11, 9), "bigHappy")), clips=[{"clip": "handUpQuick", "at": 0}], talk=True)],
  cam(cq, "close", 50, dist=7.0, shake=[impacto(lf(wi(11, 9), c))]), sfx=[{"type": "bip", "word": wi(11, 9), "gain": 4}])
# 12 "Afuera había un silencio absoluto. Todo el pueblo seguía dormido."
c = wi(12)
S("12_silencio", c, "calle_dia",
  [A(SK, st, 15, F("worried", (wi(12, 5), "hollowShock")), look=[0.04, 0])],
  cam(st, "wide", 25, dist=30, push=0.15), crowds=[gente(n=1, walk=0, area=(-5, -60, -4, -59))])
# 13 "Fui a preguntarle al alcalde qué pasaba con los domingos."
c = wi(13)
S("13_pregunta", c, "escuela",
  [A("alcalde", (-3.5, -1), 55, F("neutralTalk", (wi(13, 4), "worried"))),
   A(SK, (1.5, 1.8), -120, F("smug"), talk=True)],
  {"fov": 44, "keys": [{"u": 0, "pos": [3.5, 4.5, 9.5], "target": [-2.4, 3.5, -0.8]},
                       {"u": 1, "pos": [3.1, 4.5, 8.6], "target": [-2.4, 3.5, -0.8], "ease": "linear"}]},
  sfx=[{"type": "transition", "at": 0, "gain": -3}])
# 14 "Se puso nervioso y acomodó su galera."
c = wi(14)
S("14_galera", c, "escuela",
  [A("alcalde", (-3.5, -1), 30, F("nervous"), clips=[{"clip": "pointUp", "word": wi(14, 4)}])],
  cam((-3.5, -1), "close", 30), sfx=[{"type": "pop_b", "word": wi(14, 4)}])
# 15 "Desde que llegaste andas haciendo preguntas raras."  (habla el alcalde)
c = wi(15)
S("15_raras", c, "escuela",
  [A("alcalde", (-3.5, -1), 10, F("angryTalk", (wi(15, 4), "angryFrown")), talk=True,
     clips=[{"clip": "reachForward", "word": wi(15, 3)}])],
  cam((-3.5, -1), "low", 10, push=0.25))
# 16 "Pero alcancé a ver una llave dorada en su bolsillo."  (la llave asoma por el costado derecho del saco)
c = wi(16)
S("16_llave", c, "escuela",
  [A("alcalde", (-3.5, -1), 20, F("smug"), look=[-0.04, 0])],
  {"fov": 40, "keys": [{"u": 0, "pos": [-1.2, 3.4, 5.5], "target": [-2.6, 2.4, -0.7]},
                       {"u": 1, "pos": [-1.4, 3.3, 4.6], "target": [-2.6, 2.4, -0.7], "ease": "linear"}]},
  vfx=[{"type": "props", "items": [B([-2.35, 2.25, -0.55], [0.22, 0.85, 0.14], "#ffd23a", glow=0.9),
                                   {"shape": "torus", "pos": [-2.35, 2.8, -0.55], "size": [0.24, 0.07], "color": "#ffd23a", "glow": 0.9},
                                   B([-2.25, 1.85, -0.5], [0.3, 0.1, 0.1], "#ffd23a", glow=0.9)]}],
  sfx=[{"type": "bell_pop", "word": wi(16, 5)}])
# 17 "El sábado siguiente me escondí detrás de la torre del reloj."
c = wi(17)
S("17_escondido", c, "torre",
  [A(SK, (-9.5, -18.5), 140, F("worried", (wi(17, 3), "nervous")), look=[0.04, 0])],
  cam((-9.5, -18.5), "med", 110, dist=10), sfx=[{"type": "latido", "at": 0, "dur": "shot", "gain": -6}])
# 18 "A medianoche la puerta se abrió y salió el Hombre del Calendario. Crack, crack."
c = wi(18)
S("18_sale", c, "torre",
  [A("calendario", (-11, -18), None, F("hollowShock"), scale=GIANT, clips=[{"clip": "walk", "at": -100}],
     path=[{"u": 0, "pos": [-13, -20]}, {"u": 1, "pos": [-8, -15]}]),
   A(SK, (-4, -12), 200, F("scream"), clips=[{"clip": "armsUp", "word": wi(18, 4)}])],
  {"fov": 47, "keys": [{"u": 0, "pos": [2, 3.5, 2], "target": [-11, 7, -18]},
                       {"u": 1, "pos": [0.5, 3.5, 0], "target": [-9, 7, -16], "ease": "linear"}]},
  sound="hit", sfx=[{"type": "knock", "word": wi(18, 3)}, {"type": "papel", "word": wi(18, 12), "gain": 2},
                    {"type": "papel", "word": wi(18, 13), "gain": 2}])
# 19 "Llevaba una bolsa llena de sol, risas y horas libres robadas."
c = wi(19)
S("19_saco", c, "torre",
  [A("calendario", (-7, -15), 20, F("blank"), scale=GIGANTE, clips=[{"clip": "reachForward", "at": -100}])],
  cam((-7, -15), "low", 20, s=GIGANTE, push=0.2), vfx=[{"type": "props", "items": SACO}],
  sfx=[{"type": "riser", "at": 0, "lead": 0.3, "gain": -6}])
# 20 "Lo seguí hasta el sótano de la torre."
c = wi(20)
S("20_sigo", c, "sotano",
  [A(SK, (1, -1.5), None, F("nervous"), clips=[{"clip": "walk", "at": -100}],
     path=[{"u": 0, "pos": [4, 1.5]}, {"u": 1, "pos": [1, -1.5]}])],
  cam((1, -1.5), "med", 55, dist=13), sfx=[{"type": "transition", "at": 0}])
# 21 "Había una máquina gigante conectada a la mansión del alcalde."
c = wi(21)
S("21_maquina", c, "sotano", [A(SK, (1, -1.5), 200, F("hollowShock"), look=[0, -0.04])],
  {"fov": 50, "keys": [{"u": 0, "pos": [6, 2.0, 5], "target": [2, 5, -8]},
                       {"u": 1, "pos": [5, 2.0, 3.5], "target": [2, 5, -8], "ease": "linear"}]},
  sfx=[{"type": "boom_grave", "at": 0, "gain": -8}])
# 22 "Entonces entendí. El monstruo no se comía los domingos."
c = wi(22)
S("22_entendi", c, "sotano", [A(SK, (1, -1.5), 40, F("worried", (wi(22, 2), "blank")), talk=True)],
  cam((1, -1.5), "close", 40))
# 23 "El alcalde lo tenía encadenado para robarlos y pagar sus lujos."
c = wi(23)
S("23_cadena", c, "sotano",
  [A("calendario", (-4.6, -6.4), 60, F("worried"), scale=1.5)],
  cam((-4.6, -6.4), "med", 70, dist=14), sfx=[{"type": "clank", "word": wi(23, 4), "gain": -6}])
# 24 "El Hombre del Calendario me miró con ojos de tinta corrida."
c = wi(24)
S("24_tinta", c, "sotano", [A("calendario", (-4.6, -6.4), 50, F("worried"), scale=1.5, look=[0.03, 0.02])],
  cam((-4.6, -6.4), "close", 50, s=1.5, dist=8.5))
# 25 "Agarré una barra de hierro y rompí el candado. ¡Clank!"
c = wi(25)
S("25_clank", c, "sotano",
  [A(SK, (0.2, -3.6), -110, F("grittedAngry"), clips=[{"clip": "castForward", "word": wi(25, 6)}]),
   A("calendario", (-4.6, -6.4), 60, F("worried", (wi(25, 9), "bigHappy")), scale=1.5)],
  cam((-2, -5), "med", 60, dist=15, shake=[impacto(lf(wi(25, 9), c))]), sound="hit",
  sfx=[{"type": "clank", "word": wi(25, 9), "gain": 3}])
# 26 "La máquina explotó en mil hojas de calendario."
c = wi(26)
S("26_hojas", c, "sotano_boom",
  [A(SK, (0.8, -3.2), -110, F("scream", (wi(26, 3), "laugh")), clips=[{"clip": "armsUp", "at": 0}]),
   A("calendario", (-5.5, -6.5), 60, F("bigHappy"), scale=1.5, clips=[{"clip": "castUpBoth", "at": 0}])],
  cam((-2, -5), "med", 60, dist=16, shake=[impacto(0)]), sound="hit",
  sfx=[{"type": "boom_grave", "at": 0}, {"type": "papel", "word": wi(26, 4), "gain": 3}])
# 27 "Todas las ventanas se abrieron y la gente salió en pijama a disfrutar el sol del domingo."
c = wi(27)
S("27_domingo", c, "calle_dia",
  [A(SK, st, 15, F("laugh"), clips=[{"clip": "cheerLoop", "at": 0}]),
   A("mama", (-0.6, -3.6), -15, F("bigHappy"), clips=[{"clip": "cheerLoop", "at": 0}])],
  cam((-2, -3), "med", 15, dist=15), crowds=[gente(n=30, mood="cheer", walk=0.3, cheer=0.5, area=(-6, -40, 9, -10), seed=7)],
  vfx=[{"type": "props", "items": HOJAS_CALLE}], sfx=[{"type": "crowd_cheer", "word": wi(27, 7), "gain": -6}])
# 28 "¿Y el alcalde? Ahora tiene un reloj pegado a la espalda que suena cada cinco minutos."
c = wi(28)
S("28_alcalde", c, "calle_dia",
  [A("alcalde", st, 200, F("nervous", (wi(28, 9), "scream")), clips=[{"clip": "armsUp", "word": wi(28, 12)}])],
  cam(st, "med", 200, dist=11),
  vfx=[{"type": "props", "items": [Cy([st[0], 3.4, st[1] - 0.62], 0.7, 0.15, "#f4f0dc", rotX=90),
                                   B([st[0], 3.6, st[1] - 0.72], [0.1, 0.5, 0.04], "#111"),
                                   B([st[0] + 0.15, 3.4, st[1] - 0.72], [0.3, 0.08, 0.04], "#111")]}],
  sfx=[{"type": "clock_tick", "at": 0, "dur": "shot", "gain": -4}, {"type": "campana", "word": wi(28, 13), "gain": -4}])
# 29 "Dale like y suscríbete, o este lunes llega antes de que te duermas."
c = wi(29)
S("29_suscribete", c, "calle_dia",
  [A(SK, st, 15, F("bigHappy", (wi(29, 6), "smug")), talk=True, clips=[{"clip": "wave", "at": 0}])],
  cam(st, "close", 15), sfx=[{"type": "bell_pop", "at": 0}])
