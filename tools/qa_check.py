"""Control de calidad automático de un video terminado, antes de publicarlo.

Uso (desde stick3DD):
    python tools/qa_check.py roblox-shorts/out/video.mp4 [--story roblox-shorts/story.json] [--name capitulo5]

Revisa:
  1. Resolución: vertical 9:16 (p. ej. 1080x1920).
  2. Duración: 52-59.5 s es PASS; 50-52 s o 59.5-60 s es WARN; menos de 50 s o más de 60 s es FAIL (Shorts).
     Un capítulo largo pone su rango en qa.json junto al story.json: {\"dur\": [85, 150]} (hacer_capN.py lo escribe).
  3. Audio: loudness integrado entre -16 y -12 LUFS, true peak <= -0.5 dBTP y nada de silencio total (ebur128 de ffmpeg).
  4. Fotogramas: extrae 8 (0.5, 5, 12, 22, 32, 42, 50 s y 2 s antes del final) en qa_frames/<nombre>/, con una hoja de
     contacto 4x2 con los tiempos (contact_sheet.jpg), y en cada uno mira:
       - márgenes: texto de alto contraste (blanco o amarillo con contorno negro) en el 10 % izquierdo o derecho, dentro
         de la franja de los subtítulos (caption.y del story ± 9 %; así el decorado y el contador de arriba no cuentan);
       - lente libre: un color sólido que cubra más del 65 % del cuadro (lente tapado por una pared u objeto).
  5. Cierre (regla del CEO, 2026-12-07): corte seco. La última línea del story.json NO es una despedida ni una llamada a la
     acción hablada (comentario, like, suscríbete, próximo capítulo); la pregunta-juego va solo en el copy y el comentario
     fijado. Los últimos segundos no están mudos, y el primer segundo tampoco (el gancho arranca de golpe).
Escribe qa_frames/<nombre>/qa_report.json e imprime PASS / WARN / FAIL por criterio. Sale con código 1 si algo falla.
render.mjs lo corre solo al terminar cada video (parche 13 de tools/parche_roblox_shorts.py).
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
TIEMPOS = [0.5, 5, 12, 22, 32, 42, 50]          # + 2 s antes del final
BORDE = 0.10                                     # franja lateral revisada (10 %)
SOLIDO = 0.65                                    # un color en más del 65 % del cuadro = lente tapado


def ffprobe(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                        "-of", "json", str(mp4)], capture_output=True, text=True, check=True)
    j = json.loads(r.stdout)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    a = any(s["codec_type"] == "audio" for s in j["streams"])
    return (v["width"], v["height"]) if v else (0, 0), float(j["format"]["duration"]), a


def loudness(mp4, desde=None):
    cmd = ["ffmpeg", "-nostats", "-hide_banner"] + (["-ss", str(desde)] if desde is not None else []) + \
          ["-i", str(mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    resumen = r.stderr[r.stderr.rfind("Summary:"):] if "Summary:" in r.stderr else r.stderr
    I = re.search(r"I:\s*(-?[\d.]+|-inf)\s*LUFS", resumen)
    P = re.search(r"Peak:\s*(-?[\d.]+|-inf)\s*dBFS", resumen)
    num = lambda m: None if not m or m.group(1) == "-inf" else float(m.group(1))
    return num(I), num(P)


def loudness_rango(mp4, desde, dura):
    """Volumen medio (dBFS) de un tramo corto; None si no se pudo medir."""
    r = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-ss", str(desde), "-t", str(dura), "-i", str(mp4), "-vn",
                        "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.search(r"mean_volume:\s*(-?[\d.]+|-inf)\s*dB", r.stderr)
    return None if not m or m.group(1) == "-inf" else float(m.group(1))


def fotograma(mp4, t, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", "-q:v", "3", str(dst)], check=True)
    return Image.open(dst).convert("RGB")


def texto_en_borde(img, cy=0.72):
    """Píxeles de 'subtítulo' (blanco o amarillo muy claro pegado a un contorno casi negro) en las franjas laterales.
    Devuelve la fracción del alto de la franja con ese patrón, por lado."""
    a = np.asarray(img).astype(np.int16)
    H, W, _ = a.shape
    lum = a.mean(axis=2)
    claro = (lum > 225) | ((a[..., 0] > 230) & (a[..., 1] > 190) & (a[..., 2] < 90))    # blanco o amarillo de palabra clave
    oscuro = lum < 35
    # claro con un oscuro a 3 px (el contorno de las letras)
    vecino = np.zeros_like(oscuro)
    for dx, dy in ((3, 0), (-3, 0), (0, 3), (0, -3)):
        vecino |= np.roll(np.roll(oscuro, dy, axis=0), dx, axis=1)
    letra = claro & vecino
    b = max(1, int(W * BORDE))
    y0, y1 = int(H * (cy - 0.09)), int(H * (cy + 0.09))  # solo la franja de los subtítulos (caption.y del story, 0.72)
    res = {}
    for lado, franja in (("izquierda", letra[y0:y1, :b]), ("derecha", letra[y0:y1, W - b:])):
        filas = franja.sum(axis=1) >= 3                    # una fila con 3+ píxeles de letra
        res[lado] = round(float(filas.mean()), 4)
    return res


def color_dominante(img):
    a = np.asarray(img.resize((270, 480))).astype(np.int16) // 24       # colores agrupados (tolera sombreado leve)
    k = a[..., 0] * 10000 + a[..., 1] * 100 + a[..., 2]
    _, n = np.unique(k, return_counts=True)
    return round(float(n.max() / k.size), 4)


def es_noche(img):
    """Cielo de noche, no lente tapado: el color que domina es casi negro y aun así hay un sujeto iluminado
    (≥ 8 % del cuadro claro). Una pared o un objeto pegado al lente es un tono medio que llena todo."""
    a = np.asarray(img.resize((270, 480)).convert("L")).astype(np.int16)
    return float((a < 24).mean()) > 0.5 and float((a > 110).mean()) >= 0.08


def hoja(fotos, dst):
    w, h = 270, 480
    sheet = Image.new("RGB", (w * 4 + 50, h * 2 + 30), "#111")
    d = ImageDraw.Draw(sheet)
    try:
        f = ImageFont.truetype("arialbd.ttf", 26)
    except OSError:
        f = ImageFont.load_default()
    for i, (t, img) in enumerate(fotos):
        x, y = 10 + (i % 4) * (w + 10), 10 + (i // 4) * (h + 10)
        sheet.paste(img.resize((w, h)), (x, y))
        lab = f"{t:.1f} s"
        d.rectangle([x, y, x + 110, y + 36], fill="#000")
        d.text((x + 8, y + 4), lab, fill="#ffd21f", font=f)
    sheet.save(dst, quality=88)


def cierre(story, mp4, dur):
    notas, ok = [], True
    if story and Path(story).exists():
        s = json.loads(Path(story).read_text(encoding="utf-8-sig"))
        ultima = (s.get("beats") or [{}])[-1].get("line", "").lower()
        for w in ("comentario", "suscr", "like", "próximo capítulo", "proximo capitulo", "dale a"):
            if w in ultima:
                ok = False; notas.append(f"la última línea es un cierre hablado ('{w}'): debe terminar en corte seco")
    else:
        notas.append("sin story.json: no se revisó el texto del cierre")
    I, _ = loudness(mp4, max(0, dur - 3.5))
    if I is None or I < -40:
        ok = False; notas.append("los últimos 3.5 s están mudos")
    I0 = loudness_rango(mp4, 0, 1.0)
    if I0 is None or I0 < -40:
        ok = False; notas.append("el primer segundo está mudo: el gancho debe arrancar de golpe")
    return ok, notas


def main():
    ap = argparse.ArgumentParser(description="QA de un video terminado")
    ap.add_argument("mp4")
    ap.add_argument("--story", default=None, help="story.json del video (para revisar el cierre)")
    ap.add_argument("--name", default=None, help="nombre de la carpeta en qa_frames/ (por defecto, el del archivo)")
    ap.add_argument("--out", default=str(ROOT / "qa_frames"))
    o = ap.parse_args()
    mp4 = Path(o.mp4).resolve()
    if not mp4.exists():
        raise SystemExit(f"no existe {mp4}")
    nombre = o.name or mp4.stem
    out = Path(o.out) / nombre
    out.mkdir(parents=True, exist_ok=True)
    R = {}

    (W, H), dur, tiene_audio = ffprobe(mp4)
    vertical = H > W and abs(W / H - 9 / 16) < 0.01
    R["Resolución"] = {"estado": "PASS" if vertical else "FAIL", "valor": f"{W}x{H}", "nota": "" if vertical else "no es vertical 9:16"}

    lo, hi = 52.0, 59.5          # Short normal; un capítulo largo (formato de ~2 min) lo cambia con qa.json junto al story
    qaj = Path(o.story).with_name("qa.json") if o.story else None
    if qaj and qaj.exists():
        lo, hi = json.loads(qaj.read_text(encoding="utf-8")).get("dur", [lo, hi])
    if lo <= dur <= hi:
        est, nota = "PASS", ""
    elif lo - 2 <= dur <= hi + 0.5:
        est, nota = "WARN", f"fuera de {lo}-{hi} s por poco"
    else:
        est, nota = "FAIL", f"más de {hi} s" if dur > hi else f"menos de {lo} s"
    R["Duración"] = {"estado": est, "valor": round(dur, 2), "nota": nota}

    I, P = loudness(mp4) if tiene_audio else (None, None)
    malas = []
    if I is None or I < -50:
        malas.append("audio mudo")
    else:
        if not -16 <= I <= -12:
            malas.append(f"loudness {I} LUFS fuera de -16..-12")
        if P is not None and P > -0.5:
            malas.append(f"clipping: true peak {P} dBTP > -0.5")
    R["Audio LUFS"] = {"estado": "FAIL" if malas else "PASS", "valor": {"LUFS": I, "true_peak_dBTP": P}, "nota": "; ".join(malas)}

    cy = 0.72
    if o.story and Path(o.story).exists():
        cy = float((json.loads(Path(o.story).read_text(encoding="utf-8-sig")).get("caption") or {}).get("y", 0.72))
    tiempos = [t for t in TIEMPOS if t < dur - 0.5] + [max(0.0, dur - 2)]
    fotos, bordes, tapados, noches = [], [], [], []
    for i, t in enumerate(tiempos):
        img = fotograma(mp4, t, out / f"frame_{i + 1:02d}_{t:05.1f}s.jpg")
        fotos.append((t, img))
        tb = texto_en_borde(img, cy)
        if max(tb.values()) > 0.03:
            bordes.append({"t": t, **tb})
        dom = color_dominante(img)
        if dom > SOLIDO:
            if es_noche(img):
                noches.append({"t": t, "color_dominante": dom})
            else:
                tapados.append({"t": t, "color_dominante": dom})
    hoja(fotos, out / "contact_sheet.jpg")
    R["Márgenes subtítulos"] = {"estado": "FAIL" if bordes else "PASS", "valor": bordes,
                                "nota": "texto de alto contraste tocando el 10 % lateral" if bordes else ""}
    R["Encuadre/Lente libre"] = {"estado": "FAIL" if tapados else "PASS", "valor": tapados + noches,
                                 "nota": f"un color cubre más del {int(SOLIDO * 100)} % del cuadro" if tapados else
                                 (f"cielo de noche oscuro en {[x['t'] for x in noches]} s (sujeto iluminado): mira la hoja" if noches else "")}

    ok, notas = cierre(o.story, mp4, dur)
    R["Cierre final"] = {"estado": "PASS" if ok else "FAIL", "valor": None, "nota": "; ".join(notas)}

    total = "FAIL" if any(v["estado"] == "FAIL" for v in R.values()) else "PASS"
    rep = {"video": str(mp4), "resultado": total, "criterios": R, "frames": [round(t, 2) for t in tiempos],
           "contact_sheet": str(out / "contact_sheet.jpg")}
    (out / "qa_report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\n== QA: {mp4.name} ==")
    for k, v in R.items():
        val = v["valor"]
        if isinstance(val, list):
            val = f"{len(val)} cuadro(s)" if val else "ok"
        elif isinstance(val, dict):
            val = ", ".join(f"{a}={b}" for a, b in val.items())
        print(f"  {v['estado']:<4}  {k:<22} {val}{'  <- ' + v['nota'] if v['nota'] else ''}")
    print(f"  ==> {total}")
    print(f"  hoja de contacto: {out / 'contact_sheet.jpg'}")
    print(f"  reporte: {out / 'qa_report.json'}")
    return 0 if total == "PASS" else 1


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
