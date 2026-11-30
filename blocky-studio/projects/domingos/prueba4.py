"""Prueba de 4 cuadros clave de "EN ESTE PUEBLO SE ROBAN LOS DOMINGOS!!!" (story_prueba.json).
Uso (desde blocky-studio): python projects/domingos/prueba4.py"""
import json
from pathlib import Path

HERE = Path(__file__).parent
L = json.loads((HERE / "line_starts.json").read_text())

cast = {
    "tomi": {"skin": "#f0c8a0", "hair": {"style": "fringe", "color": "#5a3418"},
             "outfit": {"torso": {"kind": "stripes", "color": "#2a7ad8", "color2": "#f4f4f4", "bands": 5},
                        "sleeves": {"color": "#2a7ad8", "length": 0.45}, "legs": {"color": "#2c3248", "length": 0.62, "shoes": "#e04040"}},
             "extras": {"watch": "#26262c"}},
    "nico": {"skin": "#c88a64", "hair": {"style": "curly", "color": "#1c1410"},
             "outfit": {"torso": {"kind": "plain", "color": "#f2b028"}, "sleeves": {"color": "#f2b028", "length": 0.45},
                        "legs": {"color": "#3a5a3a", "length": 0.62, "shoes": "#1a1a1a"}}},
    "alcalde": {"skin": "#e8b48e", "hair": {"style": "topHat", "color": "#16161c"},
                "outfit": {"torso": {"kind": "tuxedo", "color": "#1e2a4e", "shirt": "#f6f6f0", "lapel": "#2c3a66", "square": "#e8c040"},
                           "sleeves": {"color": "#1e2a4e"}, "legs": {"color": "#1a2444", "shoes": "#14100c"}},
                "extras": {"mustache": "#3a2416", "sash": "#f2c230", "sash2": "#c8202a"}},
    "calendario": {"skin": "#f4f2ea", "hair": {"style": "bald", "color": "#f4f2ea"},
                   "outfit": {"torso": {"kind": "paper", "color": "#ecebe4", "crease": "#9a968a"},
                              "sleeves": {"color": "#ecebe4"}, "legs": {"color": "#e2e0d6", "shoes": "#b8b4a8"}},
                   "extras": {"clockHands": "#2a2a30"}},
    "panadero": {"skin": "#e8b892", "hair": {"style": "beanie", "color": "#f6f4ee"},
                 "outfit": {"torso": {"kind": "plain", "color": "#f6f4ee"}, "sleeves": {"color": "#f6f4ee", "length": 0.45},
                            "legs": {"color": "#6a5a4a", "shoes": "#3a2a1a"}}},
}
(HERE / "cast.json").write_text(json.dumps(cast, ensure_ascii=False, indent=1), encoding="utf-8")

SKY_DIA = {"top": "#5ea0e6", "horizon": "#cfe2f4", "gradientHeight": 0.35, "haze": "#dbe8f4", "hazeHeight": 0.03,
           "cloudLight": "#ffffff", "cloudDark": "#c6d2e2", "cloudCover": 0.35, "cloudScale": 1.2, "cloudSeed": 3}
DIA = {"fog": {"color": "#cfdcee", "density": 0.006}, "sky": SKY_DIA}


def cam(p0, p1, t, fov=47):
    return {"fov": fov, "keys": [{"u": 0, "pos": p0, "target": t}, {"u": 1, "pos": p1, "target": t, "ease": "linear"}]}


def B(pos, size, color, **kw):
    return {"shape": "box", "pos": pos, "size": size, "color": color, **kw}


def C(pos, r, h, color, **kw):
    return {"shape": "cyl", "pos": pos, "size": [r, h], "color": color, **kw}


# --- 1. calendario gigante en la acera (las X negras = domingos tachados)
cal = [B([-6.2, 2.9, -4], [3.4, 4.4, 0.25], "#fbfaf4"), B([-6.2, 4.75, -3.85], [3.4, 0.7, 0.1], "#d8342c"),
       C([-6.2, 0.9, -4.3], 0.12, 1.8, "#5a3a24")]
for r in range(4):
    for c in range(7):
        x, y = -7.65 + c * 0.48, 4.1 - r * 0.62
        cal.append(B([x, y, -3.84], [0.4, 0.5, 0.04], "#e8e4d8"))
        if c == 6:   # columna del domingo: tachada con X negra
            cal += [B([x, y, -3.8], [0.06, 0.62, 0.03], "#111111", rotZ=40), B([x, y, -3.8], [0.06, 0.62, 0.03], "#111111", rotZ=-40)]

# --- 2. escuela: pizarrón, pupitres y reloj de pared
escuela = [B([0, 5.4, -10.8], [12, 4.5, 0.2], "#2f5a3a"), B([0, 5.4, -10.9], [12.6, 5.1, 0.1], "#8a6038"),
           C([7.5, 7.6, -10.8], 0.9, 0.12, "#fbfbf6", rotX=90), B([7.5, 7.9, -10.65], [0.08, 0.6, 0.04], "#111"),
           B([7.65, 7.6, -10.65], [0.4, 0.08, 0.04], "#111"),
           B([-4.55, 2.2, -1.3], [0.22, 0.9, 0.12], "#f2c230", glow=0.5), {"shape": "torus", "pos": [-4.55, 2.8, -1.3], "size": [0.26, 0.07], "color": "#f2c230", "glow": 0.5}]          # la llave dorada tras la espalda
for i, (x, z) in enumerate([(-6, -6), (-2, -6), (2, -6), (-6, -8.5), (-2, -8.5), (2, -8.5)]):
    escuela += [B([x, 1.8, z], [2.6, 0.18, 1.6], "#b88a58"), B([x, 0.9, z], [2.2, 1.8, 0.15], "#7a5a3a"),
                B([x, 1.94, z], [0.9, 0.08, 0.6], "#fbfbf6")]

# --- 3. torre del reloj de noche + saco brillante
torre = [B([-14, 11, -24], [7, 22, 7], "#8a7a68"), B([-14, 23, -24], [8, 2, 8], "#6a5a4a"),
         {"shape": "box", "pos": [-14, 25.5, -24], "size": [5.5, 3, 5.5], "color": "#3a4a6a"},
         C([-14, 17, -20.4], 2.4, 0.3, "#f4f0dc", rotX=90, glow=0.12), B([-14, 18.0, -20.2], [0.25, 2.0, 0.1], "#141414"),
         B([-13.4, 17, -20.2], [1.3, 0.25, 0.1], "#141414"), B([-14, 2.5, -20.4], [3, 5, 0.3], "#2a1c14"),
         {"shape": "sphere", "pos": [-4.6, 3.2, -13.6], "size": [1.5, 1.6, 1.5], "color": "#ffd860", "glow": 0.7},
         B([-4.6, 4.1, -13.6], [0.5, 0.35, 0.5], "#c8a040")]

# --- 4. sótano: máquina, cadena rota y hojas de calendario volando
sotano = [B([2, 3.5, -8], [7, 7, 4], "#5a6470"), C([-0.5, 7.8, -8], 0.8, 2.2, "#7a8490"), C([4, 8.2, -8], 0.6, 3, "#7a8490"),
          B([2, 4.5, -5.95], [3, 1.6, 0.1], "#ff8a30", glow=1.2), B([5.8, 2.0, -8], [0.6, 4, 0.6], "#3a4048")]
for k in range(6):   # eslabones de la cadena, del Hombre del Calendario a la máquina (rota en el medio)
    x = -2.5 + k * 0.7
    if k != 3:
        sotano.append({"shape": "torus", "pos": [x, 2.6, -6.5], "size": [0.28, 0.07], "color": "#8a8a92", "rotY": 90 * (k % 2)})
import random
rnd = random.Random(3)
for k in range(46):
    sotano.append(B([rnd.uniform(-9, 7), rnd.uniform(5.5, 11), rnd.uniform(-10, -2)], [0.7, 0.9, 0.03], "#fff6dc",
                    glow=0.22, rotX=rnd.uniform(-60, 60), rotY=rnd.uniform(-90, 90), rotZ=rnd.uniform(-40, 40)))

calles = [{"palette": "water", "count": 12, "area": [-3, -22, 8, -9], "facing": 0, "walk": 0.6, "bothWays": True,
           "mood": "worried", "seed": 4},
          {"palette": "fire", "count": 14, "area": [-5, -60, 8, -34], "facing": 0, "walk": 0.3, "bothWays": True,
           "mood": "stunned", "seed": 9}]

shots = [
    {"id": "1_calendario", "cue": 0, "set": "suburb", "setParams": {"lit": 0.05}, "look": "DAY_SUN", "lookOverrides": DIA,
     "shadow": {"focus": [-4, 0, -8], "extent": 45},
     "actors": [{"character": "panadero", "pos": [-4.0, -3.2], "yaw": -70, "faces": [{"f": 0, "v": "deadpan"}],
                 "clips": [{"clip": "reachForward", "at": -100}]},
                {"character": "tomi", "pos": [0.6, -1.0], "yaw": -60, "scale": 0.8, "faces": [{"f": 0, "v": "worried"}], "look": [-0.04, 0]}],
     "crowds": calles, "vfx": [{"type": "props", "items": cal}],
     "camera": cam([1.2, 4.8, 8.5], [0.9, 4.7, 7.6], [-4.6, 3.6, -4.2])},
    {"id": "2_escuela", "cue": L[22], "set": "kitchen", "setParams": {"chairs": [], "table": None}, "look": "INTERIOR_DAY",
     "shadow": {"focus": [-2, 3, -3], "extent": 26},
     "actors": [{"character": "alcalde", "pos": [-3.5, -1], "yaw": 55, "faces": [{"f": 0, "v": "nervous"}], "look": [0.04, 0],
                 "clips": [{"clip": "rest", "at": 0}]},
                {"character": "tomi", "pos": [1.5, 1.8], "yaw": -120, "scale": 0.8, "faces": [{"f": 0, "v": "smug"}]}],
     "vfx": [{"type": "props", "items": escuela}],
     "camera": cam([3.5, 4.5, 9.5], [3.1, 4.5, 8.6], [-2.4, 3.5, -0.8], 44)},
    {"id": "3_torre", "cue": L[27], "set": "suburb", "setParams": {"lit": 0.7, "seed": 11}, "look": "NIGHT_NAVY",
     "lookOverrides": {"lights": {"hemi": {"sky": "#8a9ad8", "ground": "#2a2a40", "intensity": 1.6},
                                  "key": {"color": "#d8e0ff", "intensity": 2.8, "from": [0.3, 0.5, 1.0], "shadow": True}}},
     "shadow": {"focus": [-7, 0, -16], "extent": 50},
     "actors": [{"character": "calendario", "pos": [-7, -15], "yaw": 20, "scale": 1.9, "faces": [{"f": 0, "v": "hollowShock"}],
                 "clips": [{"clip": "reachForward", "at": -100}]}],
     "vfx": [{"type": "props", "items": torre}],
     "camera": cam([2.5, 2.0, 6.0], [2.2, 2.0, 4.8], [-8, 9.5, -17], 50)},
    {"id": "4_sotano", "cue": L[36], "set": "kitchen", "setParams": {"chairs": [], "table": None}, "look": "INTERIOR_NIGHT",
     "shadow": {"focus": [-1, 3, -5], "extent": 26},
     "actors": [{"character": "tomi", "pos": [0.8, -3.2], "yaw": -110, "scale": 0.8, "faces": [{"f": 0, "v": "grittedAngry"}],
                 "clips": [{"clip": "castForward", "at": -100}]},
                {"character": "calendario", "pos": [-5.5, -6.5], "yaw": 60, "scale": 1.5, "faces": [{"f": 0, "v": "worried"}]}],
     "vfx": [{"type": "props", "items": sotano}],
     "camera": cam([7.5, 5.0, 8.5], [6.8, 5.0, 7.6], [-2.2, 4.2, -5.5], 46)},
]
story = {"audio": "audio/domingos_prueba.wav", "names": ["Nico"], "sfx": [], "shots": shots}
import shutil
T = HERE.parent / "domingos_prueba"; T.mkdir(exist_ok=True); (T / "audio").mkdir(exist_ok=True)
for f in ("words.json", "script.txt", "cast.json"):
    shutil.copy(HERE / f, T / f)
shutil.copy(HERE / "audio" / "narration.wav", T / "audio" / "narration.wav")
(T / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
print("ok", len(shots), "tomas")
