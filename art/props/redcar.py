"""The big red car under repair: the track runs over its hood. Nose at +x, the origin is on the floor under its middle."""
from props import *

PAINT = '#c4201c'


def livery():
    s = Sheet('redcar', PAINT)
    s.seam('top', [(1.18, 0), (1.22, 1.22), (2.62, 1.12), (2.86, 0)], .02)
    s.seam('top', [(1.4, .62), (2.7, .50)], .014)
    s.seam('side', [(.98, 1.7), (1.0, .60), (-.45, .46), (-.62, 1.0), (-.62, 1.7)], .02)
    s.seam('side', [(-3, 1.02), (3, .98)], .014)
    return s.ready()


def build():
    o = spot('redcar')
    red = surface('paint', PAINT, rough=.26, sheet=livery(), edge=.7, edge_color='#ff8a70', wear=.26, wear_color='#8a5a50', tone=.18, scratch=.4, rust=.06, dirt=.4)
    ch, bk, dk, gl, st = chrome(), black(), dark(), glass(), steel()
    k = dict(node='redcar')
    body = shell('body', [
        (2.98, 1.30, .46, .70, .92, 1.00, .84), (2.84, 1.56, .36, .72, 1.06, 1.16, .84), (2.40, 1.72, .32, .74, 1.18, 1.28, .84), (1.60, 1.76, .32, .74, 1.22, 1.32, .84),
        (1.10, 1.76, .32, .74, 1.24, 1.35, .86), (.2, 1.76, .32, .74, 1.26, 1.36, .88), (-1.0, 1.76, .32, .76, 1.26, 1.36, .88), (-2.0, 1.74, .34, .78, 1.24, 1.32, .86), (-2.8, 1.60, .44, .80, 1.14, 1.22, .84)], red, **k)
    wells(body, bk, [(1.95, .56, .56), (-1.75, .56, .56)], y0=1.2)
    cabin('cabin', (1.12, -2.0, 1.52, 1.46, 1.36, 1.34), (.10, -1.35, 1.20, 1.14, 2.12, 2.10), [red, bk, gl], pillars=(.50,), bow=.10, crown=.08, bevel=.09, seg=3, inset=.12, **k)
    for x in (1.95, -1.75):
        fender('arch', x, .56, red, .60, 1.40, 1.90, a0=-6, a1=186, swell=.14, lip=.05, steps=12, sym='mirror', **k)
        for s in (-1, 1):
            lathe('tyre', [(-.24, .36), (-.24, .50), (-.18, .55), (.18, .55), (.24, .50), (.24, .36), (.16, .34)], rubber(), origin=o + V(x, s * 1.62, .55), axis=(0, s, 0), seg=30, sharp=40, **k)
            lathe('rim', [(.16, .35), (.20, .35), (.18, .30), (.10, .24), (.14, .12), (.18, .0001)], ch, origin=o + V(x, s * 1.62, .55), axis=(0, s, 0), seg=24, sharp=40, **k)
    # face
    hull('grille', [(x, y, z) for x in (3.02, 2.7) for y, z in ((-.80, .90), (.80, .90), (-.74, .62), (.74, .62))], bk, bevel=.02, sym='center', **k)
    for z in (.68, .76, .84):
        box('slat', (.06, 1.5, .03), (3.03, 0, z), ch, bevel=.01, sym='center', **k)
    f = frame((2.94, 1.12, .82), V(1, .22, .05))
    lathe('lamp_ring', [(-.2, .20), (.0, .23), (.05, .22), (.04, .18), (.0, .17), (.0, .0001)], ch, origin=f.translation, axis=f.col[0].to_3d(), seg=24, sharp=50, sym='mirror', **k)
    bulb('light', f @ V(.012, 0, 0), f.col[0].to_3d(), .17, '#fff4c8', '#ffd070', dome=.3, sym='mirror', **k)
    tube('bumper', [(3.16, 0, .46), (3.14, 1.0, .46), (2.92, 1.62, .46), (2.5, 1.86, .46)], .12, ch, corner=.3, steps=5, sides=12, sym='mirror', **k)
    for s in (-1, 1):
        hull('mirror', [o + V(x, s * y, z) for x in (.86, 1.06) for y in (1.60, 1.94) for z in (1.44, 1.62)], red, bevel=.05, seg=3, **k)
        tube('wiper', [o + V(1.10, s * .20, 1.42), o + V(.86, s * .78, 1.60), o + V(.72, s * 1.0, 1.70)], .022, dk, corner=0, sides=6, **k)
    box('floor', (5.2, 2.6, .3), (0, 0, .36), dk, bevel=.05, sym='center', **k)
