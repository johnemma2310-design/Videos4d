"""Director de "EN ESTE PUEBLO SE ROBAN LOS DOMINGOS!!!" (helpers copiados de projects/vigilante/make_story.py)."""

import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
W = json.loads((HERE / "words.json").read_text(encoding="utf-8"))["words"]
L = json.loads((HERE / "line_starts.json").read_text())
FPS = 30
GIANT = 1.6   # escala del Vigilante


def wi(line, k=0):
    """índice global de la palabra k de la línea"""
    return L[line] + k


def lf(word, cue):
    return round(W[word]["t"] * FPS) - round(W[cue]["t"] * FPS)


# ------------------------------------------------------------------ escenas
INTERIOR = {"lights": {"hemi": {"sky": "#e6ddd2", "ground": "#8a7a6a", "intensity": 1.9},
                       "key": {"color": "#fff0dc", "intensity": 1.8, "from": [0.5, 0.8, 0.7], "shadow": True}}}
NOCHE_DENTRO = {"lights": {"hemi": {"sky": "#6a7aaa", "ground": "#2a2a3a", "intensity": 1.35},
                           "key": {"color": "#a8bcff", "intensity": 1.15, "from": [0.6, 0.7, 0.8], "shadow": True}}}
HAZE = {"fog": {"color": "#c4d2ec", "density": 0.0035}}

def librero(x, z, w=5.0, h=6.0, filas=4, seed=1):
    """v3: librero con libros de colores (muchas piezas pequeñas = más detalle)"""
    import random
    rnd = random.Random(seed)
    cols = ["#c83a3a", "#3a6ac8", "#e0b030", "#3a9a5a", "#8a4ab0", "#e07a30", "#2a2a3a", "#d8d0c0"]
    it = [{"shape": "box", "pos": [x, h / 2, z], "size": [w, h, 1.0], "color": "#5a3a24"}]
    for f in range(filas):
        y0 = 0.4 + f * (h - 0.6) / filas
        it.append({"shape": "box", "pos": [x, y0 - 0.08, z + 0.35], "size": [w - 0.2, 0.14, 0.5], "color": "#7a5236"})
        cx = x - w / 2 + 0.3
        while cx < x + w / 2 - 0.4:
            bw = rnd.uniform(0.18, 0.35); bh = rnd.uniform(0.7, 1.15) * (h - 0.6) / filas * 0.8
            it.append({"shape": "box", "pos": [cx + bw / 2, y0 + bh / 2, z + 0.45], "size": [bw, bh, 0.5],
                       "color": rnd.choice(cols), "rotZ": rnd.choice([0, 0, 0, 8])})
            cx += bw + 0.04
    return it


def cuadros(z=-10.9, y=6.2, xs=(-3.5, 0.5, 4.0)):
    cols = [("#6a4a2a", "#7ab0e0"), ("#3a2a1a", "#e0c070"), ("#6a4a2a", "#9ad07a")]
    it = []
    for (x, (marco, pint)) in zip(xs, cols):
        it.append({"shape": "box", "pos": [x, y, z], "size": [2.2, 1.7, 0.12], "color": marco})
        it.append({"shape": "box", "pos": [x, y, z + 0.08], "size": [1.8, 1.3, 0.06], "color": pint})
    return it


CUARTO_PROPS = {"type": "props", "items": [
    {"shape": "box", "pos": [-9, 0.6, -6], "size": [4.5, 1.2, 7], "color": "#6a4a32"},      # cama
    {"shape": "box", "pos": [-9, 1.45, -6], "size": [4.2, 0.5, 6.6], "color": "#eeeae2"},   # colchón
    {"shape": "box", "pos": [-9, 1.75, -4.4], "size": [4.3, 0.25, 3.6], "color": "#2a5ab0"},# cobija
    {"shape": "box", "pos": [-9, 1.9, -8.6], "size": [3.2, 0.6, 1.2], "color": "#f6f4ee"},  # almohada
    {"shape": "box", "pos": [-5.5, 1.0, -9.5], "size": [1.6, 2.0, 1.6], "color": "#5a3e2a"},# buró
    {"shape": "cyl", "pos": [-5.5, 2.4, -9.5], "size": [0.35, 0.8], "color": "#d8c8a0"},    # lámpara
    {"shape": "cyl", "pos": [-5.5, 3.0, -9.5], "size": [0.6, 0.6], "color": "#ffe8a0", "glow": 1.2},
    {"shape": "box", "pos": [6, 3.0, -10.4], "size": [5, 6, 1.2], "color": "#7a5236"},      # ropero
    {"shape": "box", "pos": [6, 3.0, -9.75], "size": [0.12, 5.4, 0.1], "color": "#3a2618"},
    {"shape": "box", "pos": [1, 0.03, -3], "size": [8, 0.06, 6], "color": "#8a3a4a"},       # tapete
] + librero(11.5, -10.3, seed=2) + cuadros(xs=(-2.5, 1.5))}
COCINA_PROPS = {"type": "props", "items": [
    {"shape": "cyl", "pos": [-1.5, 2.85, -6.5], "size": [0.35, 0.5], "color": "#e8e4dc"},    # taza
    {"shape": "box", "pos": [0.5, 2.7, -6.2], "size": [1.4, 0.15, 1.0], "color": "#d8b080"}, # pan
    {"shape": "box", "pos": [9, 2.5, -10.3], "size": [6, 5, 1.0], "color": "#c8d4dc"},       # alacena
    {"shape": "cyl", "pos": [2.5, 2.9, -6.8], "size": [0.3, 0.6], "color": "#e05a3a"},
] + librero(3.5, -10.3, w=4.0, h=5.0, seed=5) + cuadros(xs=(-6.0, -2.5), y=6.6)}

CALLE_PROPS = {"type": "props", "items": [
    {"shape": "box", "pos": [-8.2, 0.8, -12], "size": [1.6, 1.6, 1.6], "color": "#8a6038"},     # cajas
    {"shape": "box", "pos": [-8.0, 2.2, -12.3], "size": [1.2, 1.2, 1.2], "color": "#a07448"},
    {"shape": "cyl", "pos": [-8.3, 1.0, -15], "size": [0.8, 2.0], "color": "#6a4428"},         # barril
    {"shape": "cyl", "pos": [-8.3, 1.0, -16.8], "size": [0.8, 2.0], "color": "#5a3a22"},
    {"shape": "box", "pos": [-8.4, 0.9, -24], "size": [1.2, 1.8, 4.0], "color": "#4a6a3a"},    # carretilla de flores
    {"shape": "box", "pos": [-8.4, 2.0, -24], "size": [1.4, 0.5, 4.2], "color": "#e05a7a"},
    {"shape": "box", "pos": [-8.6, 1.2, -32], "size": [0.4, 2.4, 3.6], "color": "#3a2a1e"},    # banca
    {"shape": "cyl", "pos": [2.5, 3.0, -20], "size": [0.18, 6.0], "color": "#2a2a30"},         # farol
    {"shape": "box", "pos": [2.5, 6.2, -20], "size": [0.8, 0.8, 0.8], "color": "#ffe090", "glow": 1.0},
]}

SKY_DIA = {"top": "#5ea0e6", "horizon": "#cfe2f4", "gradientHeight": 0.35, "haze": "#dbe8f4", "hazeHeight": 0.03,
           "cloudLight": "#ffffff", "cloudDark": "#c6d2e2", "cloudCover": 0.35, "cloudScale": 1.2, "cloudSeed": 3}
DIA = {"fog": {"color": "#cfdcee", "density": 0.006}, "sky": SKY_DIA}
SUB_SHADOW = {"focus": [-3, 0, -8], "extent": 45}

ESC = {   # v5: el pueblo es el set "suburb" (casas de colores, aceras, árboles, farolas, colinas)
    "calle_dia": dict(set="suburb", look="DAY_SUN", lookOverrides=DIA, shadow=SUB_SHADOW, setParams={"lit": 0.05}),
    "calle_noche": dict(set="suburb", look="NIGHT_NAVY", shadow=SUB_SHADOW, setParams={"lit": 0.75}),
    "plaza": dict(set="suburb", look="DAY_SUN", lookOverrides=DIA, shadow={"focus": [0, 0, -6], "extent": 45},
                  setParams={"lit": 0.05, "seed": 21}),
    "campo_noche": dict(set="nightField", look="NIGHT_NAVY", shadow={"focus": [0, 0, -6], "extent": 40},
                        lookOverrides={"lights": {"hemi": {"sky": "#8a9ad8", "ground": "#2a2a40", "intensity": 1.7},
                                                  "key": {"color": "#d8e0ff", "intensity": 3.2, "from": [0.2, 0.5, 1.0], "shadow": True}}},
                        setParams={"houses": {"z": -70, "count": 34, "spanX": 200, "lit": 0.6}},
                        props={"type": "props", "items": [{"shape": "box", "pos": [x, 0.9, -16], "size": [0.3, 1.8, 0.3],
                                                            "color": "#5a3a24"} for x in range(-20, 22, 2)]
                               + [{"shape": "box", "pos": [0, 1.3, -16], "size": [40, 0.2, 0.12], "color": "#6a4a2a"},
                                  {"shape": "box", "pos": [0, 0.6, -16], "size": [40, 0.2, 0.12], "color": "#6a4a2a"}]}),
    "cocina": dict(set="kitchen", look="INTERIOR_DAY",
                   shadow={"focus": [-4, 3, -3], "extent": 26}, setParams={"chairs": []}, props=COCINA_PROPS),
    "cuarto": dict(set="kitchen", look="INTERIOR_NIGHT",
                   shadow={"focus": [-4, 3, -3], "extent": 26}, setParams={"chairs": [], "table": None},
                   props=CUARTO_PROPS),
    "recuerdo": dict(set="suburb", look="PEACH_HIGHKEY", shadow=SUB_SHADOW, setParams={"lit": 0, "seed": 33}),
    "recuerdo_tarde": dict(set="suburb", look="DUSK_MAGENTA", shadow=SUB_SHADOW, setParams={"lit": 0.3, "seed": 33}),
}

# dónde se para el protagonista y desde qué ángulo mira bien la cámara en cada lugar
SPOT = {"calle_dia": ((-3, -2), 15), "calle_noche": ((-3, -2), 15), "plaza": ((0, 0), 0),
        "campo_noche": ((0, -6), 0), "cocina": ((-4, -3), 65), "cuarto": ((-3, -3), 60),
        "recuerdo": ((-3, -2), 15), "recuerdo_tarde": ((-3, -2), 15)}


# ------------------------------------------------------------------ helpers
def A(ch, pos, yaw, faces, clips=None, talk=None, look=None, scale=None, path=None):
    a = {"character": ch, "pos": list(pos), "faces": faces}
    if yaw is not None:
        a["yaw"] = yaw
    if clips:
        a["clips"] = clips
    if talk is not None:
        a["talk"] = talk
    if look:
        a["look"] = look
    if scale:
        a["scale"] = scale
    if path:
        a["path"] = path
    return a


def F(*pares):
    """caras: F("worried", (word, "hollowShock"), ...)"""
    out = [{"f": 0, "v": pares[0]}]
    for w, v in pares[1:]:
        out.append({"word": w, "v": v})
    return out


DRIFT = {"close": 13, "med": 17, "wide": 12, "low": 10, "high": 10}   # v2: giro lento alrededor del sujeto (grados)
_giro = {"n": 0}


def cam(subj, kind, ang, s=1.0, push=None, whip=0, shake=None, ty=None, dist=None, cy=None, fov=None, drift=None):
    gen = dict(subj=subj, kind=kind, ang=ang, s=s, ty=ty, dist=dist, cy=cy, fov=fov)
    _giro["n"] += 1
    if not whip and kind != "wide" and _giro["n"] % 3:   # v3: whip-in en 2 de cada 3 tomas
        whip = 7 if _giro["n"] % 2 else -7
    dr = (drift if drift is not None else DRIFT[kind]) * (1 if _giro["n"] % 2 else -1)
    c = _cam(subj, kind, ang, s, push, whip, shake, ty, dist, cy, fov, dr)
    c["_gen"] = gen
    return c


def _cam(subj, kind, ang, s=1.0, push=None, whip=0, shake=None, ty=None, dist=None, cy=None, fov=None, drift=0.0):
    x, z = subj
    rec = {   # distancia, altura cámara, altura objetivo, fov, push por defecto
        "close": (9.2, 4.8, 4.1, 45, 0.08), "med": (12.0, 4.5, 3.9, 47, 0.24),
        "wide": (26.0, 9.0, 3.4, 47, 0.22), "low": (9.0, 1.2, 4.6, 52, 0.2),
        "high": (15.0, 15.0, 2.0, 47, 0.2),
    }[kind]
    d = (dist or rec[0]) * (s if kind in ("close", "low") else 1)
    tgt = [x, (ty if ty is not None else rec[2] * (s if kind in ("close", "low") else 1)), z]
    a = math.radians(ang)
    pos = [x + math.sin(a) * d, cy if cy is not None else rec[1] * (s if kind == "close" else 1), z + math.cos(a) * d]
    k = push if push is not None else rec[4]
    p1 = [p + (t - p) * k for p, t in zip(pos, tgt)]
    if drift:   # v2: el final de la toma gira alrededor del objetivo (la imagen nunca queda quieta)
        b = math.radians(drift)
        dx, dz = p1[0] - tgt[0], p1[2] - tgt[2]
        p1 = [tgt[0] + dx * math.cos(b) + dz * math.sin(b), p1[1], tgt[2] - dx * math.sin(b) + dz * math.cos(b)]
    p1 = [round(v, 2) for v in p1]
    keys = []
    if whip:
        keys.append({"f": -1, "pos": pos, "target": [tgt[0] + whip * math.cos(a), tgt[1], tgt[2] - whip * math.sin(a)]})
        keys.append({"f": 4, "pos": pos, "target": tgt, "ease": "easeOutCubic"})
    else:
        keys.append({"u": 0, "pos": [round(v, 2) for v in pos], "target": tgt})
    keys.append({"u": 1, "pos": p1, "target": tgt, "ease": "linear"})
    c = {"fov": fov or rec[3], "keys": keys}
    if shake:
        c["shake"] = shake
    return c


def impacto(f):
    return {"f0": max(0, f), "f1": max(0, f) + 10, "ampDeg": [0.5, 0.5], "mode": "alt", "decay": 0.75}


def miedo(f, n=25):
    return {"f0": max(0, f), "f1": max(0, f) + n, "ampDeg": [0.25, 0.35], "mode": "random"}


WHOOSH = ["whoosh_quick", "whoosh_air", "whoosh_short"]
POPS = ["pop_soft", "pop_b", "pop_c", "pop_soft_in"]
shots, cnt = [], {"w": 0, "p": 0}
ultimo = {"esc": None}


def S(id_, cue, esc, actors, camera, sfx=None, crowds=None, vfx=None, sound=None):
    sc = json.loads(json.dumps(ESC[esc]))
    props = sc.pop("props", None)
    gen = camera.pop("_gen", None)
    s = {"id": id_, "cue": cue, **sc, "actors": actors, "camera": camera}
    if gen:
        s["_gen"] = gen
    fx = list(sfx or [])
    if ultimo["esc"] is not None and ultimo["esc"] != esc:
        fx.append({"type": "transition", "at": 0, "gain": -3})
    elif any(k.get("f") == -1 for k in camera["keys"]):
        fx.append({"type": WHOOSH[cnt["w"] % 3], "at": 0}); cnt["w"] += 1
    for a in actors:                         # pop en cada cambio de cara (máx. 1 por toma)
        cambios = [f["word"] for f in a["faces"] if "word" in f]
        if cambios:
            fx.append({"type": POPS[cnt["p"] % 4], "word": cambios[0], "gain": -4}); cnt["p"] += 1
            break
    if esc == "calle_noche":
        fx.append({"type": "fire", "at": 0, "dur": "shot", "gain": -8})
    ultimo["esc"] = esc
    s["sfx"] = fx
    v = list(vfx or [])
    if props:
        v.append(props)
    if v:
        s["vfx"] = v
    if not crowds and esc in ("calle_dia", "recuerdo", "plaza"):   # v3: siempre gente atrás, en dos bandas
        pal = "fire" if esc == "plaza" else "water"
        near, far = ((-14, -20, 14, -11), (-14, -28, 14, -21)) if esc == "plaza" else ((-9, -30, 6, -14), (-12, -60, 10, -34))
        crowds = [gente(pal, n=18, walk=0.4, area=near, seed=len(shots)),
                  gente(pal, n=26, walk=0.2, area=far, seed=len(shots) + 50)]
    if crowds:
        s["crowds"] = crowds
    if sound:
        s["sound"] = sound
    shots.append(s)


def gente(palette="water", n=24, mood="calm", walk=0.5, area=(-9, -45, 6, -14), seed=3, cheer=0):
    c = {"palette": palette, "count": n, "area": list(area), "facing": 0, "walk": walk, "bothWays": True,
         "mood": mood, "seed": seed}
    if cheer:
        c["cheer"] = cheer
    return c


EMBERS = {"type": "embers", "count": 160, "box": [40, 20, 40], "centre": [0, 9, -14], "size": 0.16, "gain": 1.2}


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
  [dict(A(SK, (-9, -3.0), 0, F("deadpan", (wi(1, 6), "hollowShock")), look=[0, -0.03]), lie=1.75, blink=False)],
  {"fov": 46, "keys": [{"u": 0, "pos": [-3.2, 7.2, -1.0], "target": [-9, 2.2, -5.6]},
                       {"u": 1, "pos": [-4.0, 6.6, -2.0], "target": [-9, 2.2, -5.6], "ease": "linear"}]},
  sfx=[{"type": "bip", "word": wi(1, 9)}])
# 2 "El panadero tacha los domingos de todos los calendarios con una X negra."
c = wi(2)
S("02_calendario", c, "calle_dia",
  [A("panadero", (-4.0, -3.2), -70, F("deadpan", (wi(2, 3), "grittedAngry")), clips=[{"clip": "scribble", "at": -100}])],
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
  cam((-2.2, -1.4), "close", 70, s=0.5, dist=17), sfx=[{"type": "m_comer_caricatura", "word": wi(5, 4), "gain": -2}],
  vfx=[{"type": "props", "items": [Cy([-1.7, 1.3, -0.9], 0.18, 0.35, "#f6f2ea"), Cy([-1.7, 1.52, -0.9], 0.16, 0.05, "#5a3420")]}])
# 6 "Y hay una regla: si te quedas despierto el sábado a medianoche, te lleva el Hombre del Calendario."
c = wi(6)
S("06_regla", c, "calle_noche", [A(SK, st, 15, F("worried", (wi(6, 12), "hollowShock")), talk=True)],
  cam(st, "close", 15), sfx=[{"type": "riser_fear", "at": 0, "dur": 3.0, "gain": -5}])
# 7 "Dicen que es altísimo, hecho de papel arrugado, con dos agujas de reloj en la espalda."
c = wi(7)
S("07_leyenda", c, "torre",
  [A("calendario", (-7, -15), 200, F("hollowShock"), scale=GIGANTE)],
  {"fov": 50, "keys": [{"u": 0, "pos": [-3.5, 2.0, -3.5], "target": [-7.5, 8.5, -16]},
                       {"u": 1, "pos": [-4.0, 2.2, -5.5], "target": [-7.5, 8.5, -16], "ease": "linear"}],
   "shake": [miedo(0, 30)]}, sound="hit",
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
  cam((-3.5, -1), "low", 10, push=0.25), sfx=[{"type": "m_silencio_incomodo", "word": wi(15, 6), "gain": -3}])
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
  [A("calendario", (-11, -18), None, F("hollowShock"), scale=GIGANTE, clips=[{"clip": "walk", "at": -100}],
     path=[{"u": 0, "pos": [-13, -20]}, {"u": 1, "pos": [-8, -15]}]),
   A(SK, (-4, -12), 200, F("worried", (wi(18, 4), "scream")), clips=[{"clip": "flinch", "word": wi(18, 4)}])],
  {"fov": 47, "keys": [{"u": 0, "pos": [2, 3.5, 2], "target": [-11, 7, -18]},
                       {"u": 1, "pos": [0.5, 3.5, 0], "target": [-9, 7, -16], "ease": "linear"}]},
  sound="hit", sfx=[{"type": "knock", "word": wi(18, 3)}])
c = wi(18, 7)   # v2: segunda mitad de la toma larga: el Hombre del Calendario de cerca, Sticky retrocede
S("18b_crack", c, "torre",
  [A("calendario", (-8, -15), 30, F("hollowShock"), scale=GIGANTE, clips=[{"clip": "reachForward", "at": -100}])],
  cam((-8, -15), "low", 30, s=GIGANTE, push=0.25, shake=[miedo(lf(wi(18, 12), c), 25)]),
  sfx=[{"type": "papel", "word": wi(18, 12), "gain": 2}, {"type": "papel", "word": wi(18, 13), "gain": 2}])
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
  [dict(A(SK, (0.2, -3.6), -110, F("grittedAngry"), clips=[{"clip": "swingStrike", "word": wi(25, 4)}]), prop="bar"),
   A("calendario", (-4.6, -6.4), 60, F("worried", (wi(25, 9), "bigHappy")), scale=1.5)],
  cam((-2, -5), "med", 60, dist=15, shake=[impacto(lf(wi(25, 9), c))]), sound="hit",
  sfx=[{"type": "clank", "word": wi(25, 9), "gain": 3}])
# 26 "La máquina explotó en mil hojas de calendario."
c = wi(26)
S("26_hojas", c, "sotano_boom",
  [A(SK, (0.8, -3.2), -110, F("scream", (wi(26, 3), "laugh")), clips=[{"clip": "armsUp", "at": 0}]),
   A("calendario", (-5.5, -6.5), 60, F("bigHappy"), scale=1.5, clips=[{"clip": "castUpBoth", "at": 0}])],
  cam((-2, -5), "med", 60, dist=16, shake=[impacto(0)]), sound="hit",
  sfx=[{"type": "boom_grave", "at": 0}, {"type": "papel", "word": wi(26, 4), "gain": 3}, {"type": "m_revelacion", "word": wi(26, 6), "gain": -4}])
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
  [A("alcalde", st, 195, F("nervous", (wi(28, 9), "scream")), clips=[{"clip": "lookBack", "at": -100}])],
  cam(st, "med", 15, dist=12),
  vfx=[{"type": "props", "items": [Cy([st[0] + 0.2, 3.3, st[1] + 0.78], 0.72, 0.15, "#f4f0dc", rotX=90, rotY=15, glow=0.1),
                                   Cy([st[0] + 0.19, 3.3, st[1] + 0.7], 0.8, 0.1, "#c8a040", rotX=90, rotY=15),
                                   B([st[0] + 0.22, 3.5, st[1] + 0.88], [0.1, 0.5, 0.04], "#111"),
                                   B([st[0] + 0.34, 3.3, st[1] + 0.88], [0.3, 0.08, 0.04], "#111")]}],
  sfx=[{"type": "clock_tick", "at": 0, "dur": "shot", "gain": -4}, {"type": "campana", "word": wi(28, 13), "gain": -4},
       {"type": "m_bruh", "word": wi(28, 15), "gain": -2}])
# 29 CIERRE (regla del canal): "El comentario más creativo de este video... ¡sale como personaje en el próximo capítulo!"
#    un aldeano mira a cámara con un cartel "?" y suena una moneda/destello
def cartel(x, y, z):
    tinta = "#141414"
    it = [B([x, y, z], [1.7, 2.1, 0.12], "#fbf6e6"), B([x, y - 1.6, z - 0.05], [0.14, 1.4, 0.14], "#7a5232")]
    for (dx, dy, w, h) in [(-0.05, 0.62, 0.75, 0.18), (0.32, 0.36, 0.18, 0.6), (0.05, 0.06, 0.55, 0.18),
                           (-0.12, -0.2, 0.18, 0.4)]:
        it.append(B([x + dx, y + dy, z + 0.08], [w, h, 0.05], tinta))
    it.append(B([x - 0.12, y - 0.62, z + 0.08], [0.2, 0.2, 0.05], tinta))
    return it


c = wi(29)
S("29_cierre", c, "calle_dia",
  [A("aldeano", st, 0, F("smug", (wi(29, 6), "bigHappy")), look=[0, 0], clips=[{"clip": "handUpQuick", "at": -100}])],
  {"fov": 44, "keys": [{"f": -1, "pos": [st[0] - 0.4, 5.0, st[1] + 9.8], "target": [st[0] + 7, 4.4, st[1]]},
                       {"f": 4, "pos": [st[0] - 0.4, 5.0, st[1] + 9.8], "target": [st[0] - 0.7, 4.6, st[1]], "ease": "easeOutCubic"},
                       {"u": 1, "pos": [st[0] - 0.5, 4.9, st[1] + 8.4], "target": [st[0] - 0.7, 4.6, st[1]], "ease": "linear"}]},
  vfx=[{"type": "props", "items": cartel(st[0] - 1.6, 5.6, st[1] + 0.3)}],
  sfx=[{"type": "money", "at": 2, "gain": -2}, {"type": "whoosh_quick", "at": 0}])


# ------------------------------------------- v2: cortes extra en tomas largas
ALT = {"close": "med", "med": "close", "wide": "med", "low": "close", "high": "med"}
END = W[-1]["end"]


def partir(shots):
    out = []
    for i, s in enumerate(shots):
        t0 = W[s["cue"]]["t"]
        t1 = W[shots[i + 1]["cue"]]["t"] if i + 1 < len(shots) else END
        gen = s.pop("_gen", None)
        moving = any("path" in a for a in s["actors"])
        if moving or t1 - t0 < 1.75 or s["id"].startswith("29_cierre"):   # el cierre (CTA) va en una sola toma
            if gen is not None: s["_gen"] = gen
            out.append(s); continue
        nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W)
        cand = [w for w in range(s["cue"] + 1, nxt) if W[w]["t"] - t0 >= 0.7 and t1 - W[w]["t"] >= 0.7]
        if not cand:
            out.append(s); continue
        w = min(cand, key=lambda k: abs(W[k]["t"] - (t0 + t1) / 2))
        b = json.loads(json.dumps(s))
        b["id"] = s["id"] + "_b"; b["cue"] = w
        lado = 1 if i % 2 else -1
        if gen:
            g = dict(gen)
            if g["s"] == 1 and g["dist"] is None:
                g["kind"] = ALT[g["kind"]]
            g["ang"] = g["ang"] + 25 * lado
            b["camera"] = cam(whip=6 * lado, **g); b["camera"].pop("_gen", None)
        else:   # v2: cámara a mano -> contraplano: más cerca (35 %) y girado 20° alrededor del mismo objetivo
            b["camera"] = json.loads(json.dumps(s["camera"]))
            for k in b["camera"]["keys"]:
                k["pos"] = orbita(acercar(k["pos"], k["target"], 0.35), k["target"], 20 * lado)
        # el sonido de palabras posteriores pasa a la segunda parte; capas de fondo en las dos
        s["sfx"] = [x for x in s.get("sfx", []) if x.get("word", -1) < w]
        b["sfx"] = [x for x in b.get("sfx", []) if x.get("word", -1) >= w or x.get("dur") == "shot"]
        b["sfx"].append({"type": WHOOSH[i % 3], "at": 0, "gain": -4})
        b.pop("sound", None)
        for a in b["actors"]:
            caras = a["faces"]
            previo = [f for f in caras if f.get("f") == 0 or f.get("word", 10 ** 6) <= w]
            a["faces"] = [{"f": 0, "v": previo[-1]["v"]}] + [f for f in caras if f.get("word", -1) > w]
            if a.get("clips"):
                a["clips"] = [({"clip": c["clip"], "at": -100} if c.get("word", 10 ** 6) <= w or c.get("at", 1) <= 0 else c)
                              for c in a["clips"]]
        out += [s, b]
    return out


def acercar(pos, tgt, k):
    return [round(p + (t - p) * k, 2) for p, t in zip(pos, tgt)]


def orbita(pos, tgt, deg):
    b = math.radians(deg); dx, dz = pos[0] - tgt[0], pos[2] - tgt[2]
    return [round(tgt[0] + dx * math.cos(b) + dz * math.sin(b), 2), pos[1], round(tgt[2] - dx * math.sin(b) + dz * math.cos(b), 2)]


def girar_manuales(shots):
    """v2: las cámaras a mano también se mueven: el último cuadro gira 12° y se acerca un 10 %"""
    for i, s in enumerate(shots):
        if s.get("_gen") is not None or s["id"].startswith("29_cierre"):
            continue
        ks = s["camera"]["keys"]
        last = ks[-1]
        if last.get("u") == 1:
            last["pos"] = orbita(acercar(last["pos"], last["target"], 0.10), last["target"], 12 * (1 if i % 2 else -1))
    return shots


shots = girar_manuales(shots)
for _ in range(3):          # v2: se parte hasta que (casi) ninguna toma pase de 2 s
    shots = partir(shots)
for s in shots:
    s.pop("_gen", None)


def whip_out(shots):
    """v4: si la toma siguiente entra con whip-in, esta termina con un barrido rápido hacia el mismo lado"""
    for i, s in enumerate(shots[:-1]):
        nk = shots[i + 1]["camera"]["keys"]
        ks = s["camera"]["keys"]
        if nk[0].get("f") != -1 or ks[-1].get("u") != 1:
            continue
        last = ks[-1]
        sw = nk[0]["target"][0] - nk[1]["target"][0]
        hold = dict(last); hold["u"] = 0.93
        end = {"u": 1.07, "pos": last["pos"], "ease": "easeInQuart",
               "target": [last["target"][0] - (sw if abs(sw) > 1 else 8), last["target"][1], last["target"][2]]}
        ks[-1:] = [hold, end]
    return shots


shots = whip_out(shots)
story = {"audio": "audio/domingos.wav", "names": ["Nico"], "sfx": [], "endHoldFrames": 30,
         "shots": shots}
(HERE / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(shots), "tomas")

# ------------------------------------------------------------- música por actos
ACTOS = [(0, "misterio"), (5, "comico"), (6, "tension"), (8, "misterio"), (17, "tension"), (22, "triste"), (25, "tension"), (26, "calido")]
SR = 48000
MUS = HERE.parents[2] / "assets" / "musica"
# regla del canal: priorizar la biblioteca local (Pixabay, sin Content ID) sobre las pistas sintéticas
PISTA = {"misterio": "misterio_suspenso.mp3", "tension": "sax_oscuro.mp3", "triste": "piano_triste_lluvia.mp3",
         "calido": "storytime_trap_inspirador.mp3", "comico": "lofi_vlog.mp3"}


def dec(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<i2").astype(np.float32) / 32768


total = W[-1]["end"] + 2.0
mus = np.zeros(int(total * SR), np.float32)
for k, (line, acto) in enumerate(ACTOS):
    a = W[L[line]]["t"] - (0.3 if k else 0)
    b = (W[L[ACTOS[k + 1][0]]]["t"] if k + 1 < len(ACTOS) else total)
    if acto == "silencio":
        continue
    m = dec(MUS / PISTA.get(acto, f"{acto}.wav"))
    n = int((b - a + 0.5) * SR)
    seg = np.tile(m, n // len(m) + 1)[:n].copy()
    fi = int(0.3 * SR)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fi:] *= np.linspace(1, 0, fi)
    i = int(a * SR)
    mus[i:i + len(seg)] += seg[: len(mus) - i]
with wave.open(str(HERE / "audio" / "music.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mus, -1, 1) * 32767).astype("<i2").tobytes())
print("música por actos:", ", ".join(a for _, a in ACTOS))
