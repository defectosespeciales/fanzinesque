#!/usr/bin/env python3
"""Genera los iconos de los formatos (assets/f*.png) con el estilo de fdos-a-dos.png.

Cada icono es el fanzine visto desde arriba: el lomo es el vértice, las cubiertas son
trazos gruesos y las hojas interiores, finos. Hay tantos trazos como hojas tiene el
fanzine montado. Los formatos apaisados llevan los trazos más largos.
fdos-a-dos.png es el original de referencia y no se genera aquí.

Uso: python3 tools/gen-iconos.py   (necesita Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'assets'
W, H, SS = 200, 250, 8   # tamaño final y sobremuestreo
THICK, THIN = 15, 5


class Icon:
    def __init__(self):
        self.mask = Image.new('L', (W * SS, H * SS), 0)
        self.d = ImageDraw.Draw(self.mask)

    def line(self, x1, y1, x2, y2, w):
        p = [v * SS for v in (x1, y1, x2, y2)]
        self.d.line(p, fill=255, width=round(w * SS))
        r = w * SS / 2
        for x, y in (p[:2], p[2:]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=255)

    def fan(self, x, y, x2, half, inner, glued=False, thick=THICK, thin=THIN):
        """Fanzine con el lomo en (x, y) abierto hasta x2, "half" por encima y por debajo.
        inner: hojas interiores. glued: dos fanzines pegados, con "inner" hojas cada uno."""
        covers = [-half, 0, half] if glued else [-half, half]
        for a, b in zip(covers, covers[1:]):
            for i in range(1, inner + 1):
                self.line(x, y, x2 - 3, y + a + (b - a) * i / (inner + 1), thin)
        for c in covers:
            self.line(x, y, x2, y + c, thick)

    def triangle(self, x, y, r, up):
        s = -1 if up else 1
        self.d.polygon([(px * SS, py * SS) for px, py in
                        ((x - r, y - s * r * .8), (x + r, y - s * r * .8), (x, y + s * r * .8))], fill=255)

    def save(self, name):
        a = self.mask.resize((W, H), Image.LANCZOS)
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        im.putalpha(a)
        im.save(OUT / name, optimize=True)


def icon(name, *fans, extra=None):
    ic = Icon()
    for args, kw in fans:
        ic.fan(*args, **kw)
    if extra:
        extra(ic)
    ic.save(name)


def f(*args, **kw):
    return args, kw


def staple(ic):
    """Grapa en el lomo: solo la lleva el formato a doble cara."""
    ic.line(12, 99, 12, 151, 7)
    ic.line(12, 99, 27, 99, 7)
    ic.line(12, 151, 27, 151, 7)


def heads(x, dy, r):
    """Un fanzine derecho y el otro cabeza abajo."""
    def draw(ic):
        ic.triangle(x, 125 - dy, r, True)
        ic.triangle(x, 125 + dy, r, False)
    return draw


icon('f8p.png', f(36, 125, 166, 74, 2))
icon('f16p.png', f(36, 125, 166, 100, 6))
icon('f16p-apaisado.png', f(10, 125, 190, 84, 6))
icon('f14p.png', f(10, 125, 190, 84, 2, glued=True))
icon('f26p.png', f(50, 125, 150, 88, 5, glued=True, thick=12, thin=4))
icon('ftete-beche.png', f(42, 125, 154, 66, 2, glued=True, thick=13), extra=heads(62, 72, 18))
icon('ftete-beche-7x10.png', f(30, 125, 172, 84, 2, glued=True), extra=heads(54, 88, 20))
icon('f8x2p.png', f(44, 125, 174, 100, 6), extra=staple)
icon('flibropdf.png', *[f(46, y, 154, 27, 2, thick=11, thin=4) for y in (42, 125, 208)])
# Para el formato de dos fanzines de 8 páginas apaisadas en el mismo folio.
icon('f8p-apaisado-x2.png', *[f(10, y, 190, 44, 2) for y in (62, 188)])
