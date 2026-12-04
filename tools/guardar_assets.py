"""Biblioteca de assets de stick3DD: junta todo lo creado en todos los capítulos para reutilizarlo.
Uso: python tools/guardar_assets.py   (correrlo al terminar CADA video, antes del commit)
- assets/biblioteca/biblioteca.json: personajes, gestos, bucles, secuencias y lugares de todos los story.json. Solo agrega, nunca borra.
- docs/CATALOGO_ASSETS.md: lista legible de todo, con las piezas 3D, los monstruos, los escenarios y las caras del motor de cine."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
RS = R / "roblox-shorts"
BIB = R / "assets" / "biblioteca" / "biblioteca.json"
lib = json.loads(BIB.read_text(encoding="utf-8")) if BIB.exists() else {}
for k in ("personajes", "gestures", "loops", "sequences", "lugares"):
    lib.setdefault(k, {})

historias = sorted((RS / "done").glob("capitulo*/story.json"), key=lambda p: int(re.sub(r"\D", "", p.parent.name) or 0)) + [RS / "story.json"]
for f in historias:
    if not f.exists():
        continue
    s = json.loads(f.read_text(encoding="utf-8-sig"))
    cap = f.parent.name if f.parent.parent.name == "done" else (s.get("beats") or [{}])[0].get("scene", "actual")
    for c in s.get("cast", []):
        base = {k: v for k, v in c.items() if k != "name"}
        previo = lib["personajes"].get(c["name"])
        clave = c["name"] if previo is None or {k: v for k, v in previo.items() if k != "capitulo"} == base else f"{c['name']} ({cap})"
        lib["personajes"].setdefault(clave, {**base, "capitulo": cap})
    for k in ("gestures", "loops", "sequences"):
        for n, v in (s.get(k) or {}).items():
            lib[k].setdefault(n, v)
    for p in s.get("places", []):
        b = p.get("build")
        if b:
            lib["lugares"].setdefault(b, {"ejemplo": p.get("name"), "capitulo": cap})
BIB.parent.mkdir(parents=True, exist_ok=True)
BIB.write_text(json.dumps(lib, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


def nota(f):
    """Primera frase del comentario que abre el archivo."""
    m = re.match(r"\s*(?://\s*(.+)|/\*+\s*(.+))", f.read_text(encoding="utf-8-sig"))
    t = (m.group(1) or m.group(2) or "").strip() if m else ""
    return re.sub(r"^stick3DD\s*[:·]?\s*", "", t).replace("|", "/")


def por_que(v):
    return (v.get("why", "") if isinstance(v, dict) else "").replace("|", "/")


o = ["# Catálogo de assets reutilizables", "",
     "Generado por `python tools/guardar_assets.py`; **no lo edites a mano**. Antes de crear algo nuevo, busca aquí.",
     "Los datos completos (looks, poses) están en `assets/biblioteca/biblioteca.json`. El audio está en `assets/CATALOGO_AUDIO.md`.", "",
     "## Motor de cine (`roblox-shorts/cine/`)", "", "| Archivo | Qué es |", "|---|---|"]
o += [f"| `{f.name}` | {nota(f)} |" for f in sorted((RS / "cine").glob("*.js"))]
o += ["", "## Piezas 3D y efectos (`roblox-shorts/custom/`)", "", "| Pieza | Qué es |", "|---|---|"]
o += [f"| `{f.stem.replace('-', ' ')}` | {nota(f)} |" for f in sorted((RS / "custom").glob("*.js")) if not re.search(r"-[b-g]$", f.stem)]
o += ["", "## Personajes", "", "| Nombre | Capítulo | Quién es |", "|---|---|---|"]
o += [f"| {n} | {v.get('capitulo', '')} | {por_que(v)} |" for n, v in sorted(lib["personajes"].items())]
for k, t in (("gestures", "Gestos"), ("loops", "Bucles (≤ 2 Hz)"), ("sequences", "Secuencias")):
    o += ["", f"## {t}", "", "| Nombre | Para qué |", "|---|---|"] + [f"| `{n}` | {por_que(v)} |" for n, v in sorted(lib[k].items())]
o += ["", "## Lugares", "", "| Construcción | Ejemplo |", "|---|---|"] + [f"| `{n}` | {v['ejemplo']} ({v['capitulo']}) |" for n, v in sorted(lib["lugares"].items())]
(R / "docs" / "CATALOGO_ASSETS.md").write_text("\n".join(o) + "\n", encoding="utf-8", newline="\n")
print({k: len(v) for k, v in lib.items()})
