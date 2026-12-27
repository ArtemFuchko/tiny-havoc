"""The four shops of the summer town: tyres, paint, spare parts, a cafe. Whoever opens them gets stars from them every day."""
from shopkit import *

PICTURE, SHARP = 2560, True


def tyres_():
    n = 'shop_tyres'
    o = spot(n)
    flat_shop(o, n, plaster('tyre_wall', '#7f9fc8', .6, offset=11), ('#f7b51e', '#33303c'), '#4a5a78')
    tyre_sign(o, n)
    for i, (x, y, k) in enumerate(((2.75, 2.1, 3), (2.9, -2.45, 2), (1.0, 2.95, 2))):
        for j in range(k):
            tread_tyre(o + V(x + .05 * math.sin(j * 2 + i), y + .05 * math.cos(j * 3), j * .40), n, .52, .40, turn=j + i, plain=True)


def paints():
    n = 'shop_paint'
    o = spot(n)
    flat_shop(o, n, plaster('paint_wall', '#f0c4d0', .5, offset=17), ('#2f8ff0', '#fff6ea'), '#7a4ab0')
    paint_sign(o, n)
    for x, y, r, h, c in ((2.8, 2.05, .30, .52, '#e0342a'), (3.2, 1.65, .26, .46, '#ffc21c'), (2.85, -2.5, .30, .52, '#3fb83a'), (3.25, -2.2, .24, .42, '#ff8a1c')):
        lathe('tin', [(0, .0001), (0, r), (h, r), (h + .03, r * 1.06), (h + .06, r), (h + .05, .0001)], bright(), origin=o + V(x, y, 0), axis=(0, 0, 1), seg=16, sharp=35, node=n)
        lathe('colour', [(h * .25, r + .012), (h * .85, r + .012)], enamel('tin' + c, c), origin=o + V(x, y, 0), axis=(0, 0, 1), seg=16, node=n)
        lathe('paint', [(h + .055, .0001), (h + .07, r * .88), (h + .08, .0001)], enamel('tin' + c, c), origin=o + V(x, y, 0), axis=(0, 0, 1), seg=14, node=n)


def parts():
    n = 'shop_parts'
    o = spot(n)
    flat_shop(o, n, plaster('parts_wall', '#e0b47a', .7, offset=23), ('#e0342a', '#fff6ea'), '#5a4030')
    gear_sign(o, n)
    crate(o + V(2.85, 2.1, 0), n, (.8, 1.0, .6), '#8a8794', seed=3)
    drum(o + V(2.85, -2.5, 0), n, .38, 1.0, color='#2f8fe0')
    drum(o + V(1.1, 2.9, 0), n, .38, 1.0, color='#cf2a20')


def cafe():
    n = 'shop_cafe'
    o, k = spot(n), dict(node=n)
    flat_shop(o, n, plaster('cafe_wall', '#a8cfa0', .5, offset=31), ('#3f9a4a', '#fff6ea'), '#8f4a22')
    cup_sign(o, n)
    p, brown = o + V(3.5, 1.7, 0), wood()  # a table under a parasol
    lathe('top', [(.76, .0001), (.76, .56), (.88, .58), (.90, .0001)], brown, origin=p, axis=(0, 0, 1), seg=18, sharp=35, **k)
    cyl('pole', p, p + V(0, 0, 2.5), .05, bright(), seg=8, **k)
    for i in range(8):
        a, b = math.tau * i / 8, math.tau * (i + 1) / 8
        q = lambda t, r, z: p + V(math.cos(t) * r, math.sin(t) * r, z)
        hull('cloth', [q(t, r, z - d) for t in (a, b) for r, z in ((.04, 2.60), (1.15, 2.12)) for d in (0, .06)], enamel('cafe_green', '#3f9a4a', '#c8f0c0') if i % 2 else enamel('cafe_white', '#f8f2ea'), bevel=0, **k)
    for a in (40, 160, 280):
        q = p + V(math.cos(math.radians(a)) * .92, math.sin(math.radians(a)) * .92, 0)
        lathe('stool', [(0, .0001), (0, .16), (.44, .20), (.46, .27), (.56, .28), (.58, .0001)], brown, origin=q, axis=(0, 0, 1), seg=13, sharp=35, **k)


def build():
    for make in (tyres_, paints, parts, cafe):
        make()
