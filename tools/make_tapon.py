"""Efectos del Capítulo 16 (El Tapón), sintetizados con numpy (libres de derechos).
  assets/sfx/desague.wav   una tina que se destapa: succión que gira y gorgoteos que bajan (2.6 s)
  assets/sfx/chapuzon.wav  algo cae al agua: golpe hueco, salpicadura y burbujas (1.6 s)
  assets/sfx/goteo.wav     gotas de lodo cayendo en agua, a destiempo (2.4 s)
Uso: python tools/make_tapon.py"""
from pathlib import Path
import wave
import numpy as np
SR = 44100
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(16)
def t(s): return np.arange(int(SR * s)) / SR
def lp(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y
def glug(f0, f1, d, amp=1.0):
    tt = t(d); f = np.linspace(f0, f1, len(tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return amp * np.sin(ph) * np.exp(-tt / (d * 0.35)) * (1 - np.exp(-tt / 0.004))
def pon(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]
def guarda(x, nombre, pico=0.89):
    x = x / (np.abs(x).max() + 1e-9) * pico; p = ROOT / "assets" / "sfx" / nombre
    with wave.open(str(p), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        st = np.stack([x, np.roll(x, int(SR * 0.005))], 1); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(p.relative_to(ROOT), f"{len(x) / SR:.1f} s")
# desagüe: ruido filtrado que "gira" (modulación) + gorgoteos cada vez más graves
d = 2.6; tt = t(d); b = np.zeros(len(tt))
suc = lp(rng.standard_normal(len(tt)), 0.05) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + 4 * tt / d) * tt)) * np.minimum(1, tt / 0.3) * np.exp(-np.maximum(0, tt - 2.0) / 0.25)
b += suc * 1.6
for i in range(22):
    at = 0.05 + i * 0.105 + rng.uniform(-0.02, 0.02); f0 = 520 - i * 15 + rng.uniform(-40, 40)
    pon(b, glug(f0, f0 * 0.45, 0.09 + rng.uniform(0, 0.05), 0.9 - i * 0.02), at)
pon(b, glug(160, 60, 0.35, 1.4), 2.15)   # el último trago, grave
guarda(b, "desague.wav")
# chapuzón
d = 1.6; tt = t(d); b = np.zeros(len(tt))
b += np.sin(2 * np.pi * np.cumsum(np.linspace(140, 50, len(tt))) / SR) * np.exp(-tt / 0.08) * 1.2
b += lp(rng.standard_normal(len(tt)), 0.35) * np.exp(-tt / 0.18) * (1 - np.exp(-tt / 0.01)) * 1.4
b += lp(rng.standard_normal(len(tt)), 0.08) * np.exp(-tt / 0.5) * 0.6
for i in range(14): pon(b, glug(rng.uniform(500, 1300), rng.uniform(900, 2000), 0.04, 0.35), 0.15 + rng.uniform(0, 1.1))
guarda(b, "chapuzon.wav")
# goteo
d = 2.4; b = np.zeros(int(SR * d))
for i in range(11):
    f = rng.uniform(700, 1400); pon(b, glug(f * 0.7, f * 1.6, 0.07, rng.uniform(0.5, 1)), 0.05 + i * 0.2 + rng.uniform(-0.05, 0.05))
guarda(b, "goteo.wav")
