"""Vals de cajita de música ORIGINAL (Capítulo 15, La Bailarina), sintetizado con numpy (libre de derechos).

Genera:
  assets/musica/cajita_vals.wav      vals de 16 compases en 3/4 (La menor), timbre de peine de metal, ~30 s, en loop
  assets/musica/cajita_gigante.wav   la misma canción una octava abajo, lenta y con eco largo: el tema del monstruo
  assets/sfx/cajita_frena.wav        la cajita que se queda sin cuerda: cada nota tarda más y baja un poquito, hasta callarse
  assets/sfx/cajita_frase.wav        dos compases sueltos (insertos: darle cuerda, la boda)
  assets/sfx/cajita_enorme.wav       la frase del monstruo a lo lejos (6 s, con eco)
Uso: python tools/make_cajita.py
"""
from pathlib import Path
import wave
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(15)


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(s):            # "A5", "G#5"
    p = N[s[0]] + (1 if "#" in s else 0)
    return 12 * (int(s[-1]) + 1) + p


def diente(f, dur, vel=1.0, caida=1.4):
    """Un diente del peine: parcial fundamental + parciales inarmónicos que se apagan rápido."""
    n = int(SR * dur)
    x = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * x)
         + 0.45 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x / 0.09)
         + 0.22 * np.sin(2 * np.pi * f * 5.40 * x) * np.exp(-x / 0.035)
         + 0.10 * np.sin(2 * np.pi * f * 8.93 * x) * np.exp(-x / 0.015))
    e = np.exp(-x / caida) * np.clip(x / 0.0015, 0, 1)
    return s * e * vel


def eco(x, largo=1.6, mezcla=0.28, pre=0.0):
    n = int(SR * largo)
    k = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * largo / 6))
    k[: int(SR * pre)] = 0
    k /= np.abs(k).sum() / 3
    L = len(x) + n
    m = 1 << (L - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(k, m), m)[:L]
    out = np.zeros(len(x) + n)
    out[: len(x)] += x
    return out * (1 - mezcla) + w * mezcla


# melodía original: (compás 1..16) -> [(nota, tiempos)]
MEL = [
    [("E5", 1), ("A5", 1), ("C6", 1)], [("D6", 2), ("C6", 1)], [("B5", 1), ("G5", 1), ("D5", 1)], [("E5", 3)],
    [("A5", 1), ("C6", 1), ("F6", 1)], [("E6", 2), ("D6", 1)], [("B5", 1), ("G#5", 1), ("E5", 1)], [("A5", 3)],
    [("C6", 1), ("B5", 1), ("A5", 1)], [("F5", 2), ("A5", 1)], [("G5", 1), ("B5", 1), ("D6", 1)], [("C6", 2), ("E5", 1)],
    [("F5", 1), ("A5", 1), ("C6", 1)], [("B5", 1.5), ("A5", 0.5), ("G#5", 1)], [("A5", 3)], [("E5", 1), (None, 2)],
]
ACO = ["Am", "Dm", "G", "C", "F", "Dm", "E", "Am", "Am", "Dm", "G", "C", "F", "E", "Am", "Am"]
ACORDES = {"Am": ("A3", "C5", "E5"), "Dm": ("D4", "F4", "A4"), "G": ("G3", "B4", "D5"), "C": ("C4", "E4", "G4"),
           "F": ("F3", "A4", "C5"), "E": ("E4", "G#4", "B4")}


def notas(bpm, desde=0, hasta=16):
    """[(segundo, midi, vel, es_melodia)] del vals."""
    b = 60 / bpm
    o = []
    for c in range(desde, hasta):
        t0 = (c - desde) * 3 * b
        raiz, a, bb = ACORDES[ACO[c]]
        o += [(t0, midi(raiz) + 12, 0.38, 0), (t0 + b, midi(a) + 12, 0.22, 0), (t0 + b, midi(bb) + 12, 0.2, 0),
              (t0 + 2 * b, midi(a) + 12, 0.2, 0), (t0 + 2 * b, midi(bb) + 12, 0.18, 0)]
        t = t0
        for nota, d in MEL[c]:
            if nota:
                o.append((t, midi(nota), 0.75, 1))
            t += d * b
    return o, 3 * b * (hasta - desde)


def render(ev, dur, trans=0, caida=1.4, detune=0.0, cola=2.5):
    x = np.zeros(int(SR * (dur + cola)))
    for t, m, v, mel in ev:
        f = hz(m + trans) * (1 + detune * (rng.random() - 0.5))
        s = diente(f, min(cola + 1.5, 4.0), v, caida)
        i = int(t * SR)
        x[i:i + len(s)] += s[: max(0, len(x) - i)]
    return x


def guarda(x, p, pico=0.89):
    x = x / (np.abs(x).max() + 1e-9) * pico
    p.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(p), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        st = np.stack([x, np.roll(x, int(SR * 0.004))], 1)        # un poco de ancho estéreo
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(p.relative_to(ROOT), f"{len(x) / SR:.1f} s")


def loop(x, dur):
    """Pliega la cola sobre el inicio para que el vals se repita sin corte."""
    n = int(SR * dur)
    y = x[:n].copy()
    resto = x[n:]
    y[: len(resto)] += resto[: n]
    return y


if __name__ == "__main__":
    ev, d = notas(96)
    vals = eco(render(ev, d), 1.4, 0.22)
    guarda(loop(vals, d), ROOT / "assets" / "musica" / "cajita_vals.wav")

    ev, d = notas(96 * 0.62)
    g = render(ev, d, trans=-12, caida=2.6, detune=0.006, cola=4)
    t = np.arange(len(g)) / SR
    g += 0.18 * np.sin(2 * np.pi * hz(45) * t) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 9))      # zumbido grave del cuerpo de madera
    g = eco(g, 3.2, 0.42, 0.05)
    guarda(loop(g, d), ROOT / "assets" / "musica" / "cajita_gigante.wav")
    guarda(g[: int(SR * 6.5)] * np.clip((6.5 - np.arange(int(SR * 6.5)) / SR) / 1.5, 0, 1), ROOT / "assets" / "sfx" / "cajita_enorme.wav")

    ev, d = notas(96, 0, 2)
    fr = eco(render(ev, d, cola=1.6), 1.2, 0.2)
    guarda(fr[: int(SR * (d + 1.4))], ROOT / "assets" / "sfx" / "cajita_frase.wav")

    # se queda sin cuerda: compases 13-15, cada nota un 25 % más tarde que la anterior y un poco más grave
    ev, _ = notas(96, 12, 15)
    mel = [e for e in ev if e[3]]
    t, o, GAP = 0.0, [], [0.32, 0.4, 0.5, 0.64, 0.82, 1.05]
    for i, (t0, m, v, _) in enumerate(mel[:7]):
        o.append((t, m - 0.04 * i, v * (1 - 0.05 * i), 1))
        if i % 2 == 0:
            o.append((t + 0.02, m - 12 - 0.04 * i, 0.18, 0))
        t += GAP[i] if i < len(GAP) else 0
    x = np.zeros(int(SR * (t + 3)))
    for t0, m, v, _ in o:
        s = diente(hz(m), 3.0, v, 1.2)
        i = int(t0 * SR)
        x[i:i + len(s)] += s[: max(0, len(x) - i)]
    guarda(eco(x, 1.2, 0.2)[: int(SR * (t + 1.2))], ROOT / "assets" / "sfx" / "cajita_frena.wav")
