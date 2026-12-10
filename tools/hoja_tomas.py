"""Hojas de contacto de los stills de cada toma (roblox-shorts/stills/hojaN.jpg), con el número línea.toma.
Uso (desde roblox-shorts): python ../tools/hoja_tomas.py  (lee stills_tomas.json)"""
import json, os
from PIL import Image, ImageDraw
L = json.load(open('stills_tomas.json'))
nom = lambda t: f'stills/t{t:06.2f}.jpg'
ims = [(f'{a}.{b}', Image.open(nom(t))) for a, b, t in L]
w, h = ims[0][1].size; s = 0.36; W, H = int(w * s), int(h * s)
for part in range(0, len(ims), 24):
    sub = ims[part:part + 24]; sh = Image.new('RGB', (W * 8, H * 3), 'black')
    for i, (n, im) in enumerate(sub):
        x = im.resize((W, H)); d = ImageDraw.Draw(x); d.rectangle([0, 0, 70, 24], fill='black'); d.text((4, 4), n, fill='yellow'); sh.paste(x, ((i % 8) * W, (i // 8) * H))
    sh.save(f'stills/hoja{part // 24}.jpg', quality=85)
print(len(ims), 'tomas')
