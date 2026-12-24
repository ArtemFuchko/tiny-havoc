"""Big blue car parked at the curb, covered with snow. Nose at +x, the origin is on the ground under its middle."""
from frost import *

PAINT = '#2f5fc4'


def livery():
    s = Sheet('bluecar', PAINT)
    s.seam('side', [(.98, 2.0), (1.0, .62), (-.05, .58), (-.1, 2.0)], .02)
    s.seam('side', [(-.1, .58), (-1.0, .62), (-1.3, 1.2), (-1.3, 2.0)], .02)
    s.seam('top', [(1.3, 0), (1.34, 1.3), (2.7, 1.2), (2.9, 0)], .02)
    return s.ready()


def build():
    o = spot('bluecar')
    blue = surface('paint', PAINT, rough=.3, sheet=livery(), edge=.55, edge_color='#a8c8ff', wear=.08, tone=.14, scratch=.12, dirt=.35, dirt_color='#8a94b0')
    ch, bk, dk, gl = chrome(), black(), dark(), glass(color='#1c2338', custom=None)
    tyre, st = rubber(custom=frosted(.05)), steel('rim', '#a9adba', rust=.02, wear=.08)
    k = dict(node='bluecar')
    body = shell('body', [
        (3.0, 1.40, .50, .80, 1.10, 1.22, .86), (2.88, 1.62, .42, .82, 1.24, 1.38, .86), (2.40, 1.74, .40, .84, 1.36, 1.50, .87), (1.60, 1.78, .40, .84, 1.42, 1.56, .88), (1.10, 1.78, .40, .86, 1.46, 1.60, .90),
        (.2, 1.78, .40, .86, 1.48, 1.62, .92), (-1.0, 1.78, .40, .88, 1.50, 1.64, .92), (-2.0, 1.76, .42, .90, 1.50, 1.64, .92), (-2.75, 1.70, .50, .92, 1.46, 1.60, .92), (-2.95, 1.58, .60, .94, 1.36, 1.50, .9)], blue, **k)
    wells(body, bk, [(1.9, .66, .68), (-1.75, .66, .68)], y0=1.15)
    cabin('cabin', (1.05, -2.8, 1.56, 1.52, 1.60, 1.60), (.30, -2.45, 1.34, 1.30, 2.66, 2.62), [blue, bk, gl], pillars=(.36, .70), bow=.10, crown=.07, bevel=.09, seg=3, inset=.12, **k)
    for x in (1.9, -1.75):
        fender('arch', x, .66, blue, .72, 1.40, 1.96, a0=-8, a1=188, swell=.12, lip=.06, steps=14, sym='mirror', **k)
        for s in (-1, 1):
            at = o + V(x, s * 1.62, .66)
            lathe('tyre', [(-.30, .40), (-.30, .58), (-.24, .65), (.22, .65), (.30, .58), (.31, .44), (.22, .42)], tyre, origin=at, axis=(0, s, 0), seg=36, sharp=40, **k)
            for i in range(20):
                a = 2 * math.pi * i / 20
                out = V(math.cos(a), 0, math.sin(a))
                beam('lug', at + out * .645 + V(0, s * .02, 0), at + out * .60 + V(0, s * .31, 0), .12, .06, tyre, up=out, bevel=.015, **k)
            lathe('dish', [(.24, .43), (.30, .43), (.28, .38), (.08, .35), (.06, .0001)], dk, origin=at, axis=(0, s, 0), seg=30, sharp=40, **k)
            lathe('lip', [(.22, .42), (.31, .44), (.33, .41), (.26, .37)], st, origin=at, axis=(0, s, 0), seg=30, sharp=50, **k)
            for i in range(5):
                a = 2 * math.pi * (i + .25) / 5
                out = V(math.cos(a), 0, math.sin(a))
                beam('spoke', at + V(0, s * .22, 0) + out * .06, at + V(0, s * .26, 0) + out * .40, .15, .07, st, up=(0, s, 0), taper=1.35, bevel=.02, **k)
            lathe('hub', [(.18, .12), (.30, .11), (.33, .08), (.33, .0001)], st, origin=at, axis=(0, s, 0), seg=16, sharp=40, **k)
            cap('drift', at + V(.05, s * .25, -.68), .5, .16, 'bluecar', stretch=(1.5, .8), seg=18, seed=x + s)
    # Face and back
    hull('grille', [(x, y, z) for x in (3.08, 2.7) for y, z in ((-.86, 1.10), (.86, 1.10), (-.78, .74), (.78, .74))], bk, bevel=.03, sym='center', **k)
    for z in (.82, .92, 1.02):
        box('slat', (.06, 1.56, .035), (3.09, 0, z), ch, bevel=.01, sym='center', **k)
    for s in (-1, 1):
        eye('head', [o + V(3.14, s * .94, 1.18), o + V(3.00, s * 1.46, 1.20), o + V(3.00, s * 1.48, .84), o + V(3.14, s * .94, .80)], dk, '#fff6d8', '#ffd98a', out=(1, s * .2, 0), **k)
        eye('tail', [o + V(-3.05, s * 1.18, 1.42), o + V(-2.97, s * 1.56, 1.42), o + V(-2.97, s * 1.56, .98), o + V(-3.05, s * 1.18, .98)], dk, '#ff5a3a', '#a01010', out=(-1, s * .2, 0), **k)
        hull('mirror', [o + V(x, s * y, z) for x in (.72, .92) for y in (1.66, 2.02) for z in (1.68, 1.94)], blue, bevel=.06, seg=3, **k)
        cap('snow_mirror', o + V(.82, s * 1.84, 1.93), .2, .1, 'bluecar', seg=12, seed=s)
        for x in (.12, -1.0):
            box('handle', (.30, .06, .07), o + V(x, s * 1.79, 1.30), ch, bevel=.02, **k)
        tube('step', [o + V(1.05, s * 1.78, .42), o + V(-.95, s * 1.78, .42)], .07, dk, corner=0, sides=8, **k)
    for x0, z in ((3.14, .56), (-3.10, .62)):
        s = 1 if x0 > 0 else -1
        tube('bumper', [(x0, 0, z), (x0 - s * .02, 1.0, z), (x0 - s * .22, 1.66, z), (x0 - s * .6, 1.84, z)], .14, ch if s > 0 else dk, corner=.3, steps=5, sides=12, sym='mirror', **k)
    box('floor', (5.2, 2.6, .3), (0, 0, .46), dk, bevel=.05, sym='center', **k)
    # Snow on the roof, the hood, the sills of the windows and the arches
    top = [(-2.62, 1.0), (-2.4, 1.22), (.1, 1.26), (.36, 1.0)]
    outline = top + [(x, -y) for x, y in reversed(top)]
    n = len(outline)
    rings = [[o + V(-1.12 + (x + 1.12) * q, y * q * (1 + .03 * math.sin(i * 2.1)), z + .05 * math.sin(i * 1.7) * (z > 2.75)) for i, (x, y) in enumerate(outline)] for z, q in ((2.60, .96), (2.66, 1.05), (2.80, 1.04), (2.92, .9), (2.96, .5))]
    loft('snow_roof', rings, snow(), sub=2, **k)
    hood = [(1.34, .9), (1.4, 1.26), (2.5, 1.2), (2.82, .9)]
    outline = hood + [(x, -y) for x, y in reversed(hood)]
    drop_ = lambda x: 1.64 - max(0, x - 1.5) * .10 - max(0, x - 2.4) * .22
    rings = [[o + V(2.08 + (x - 2.08) * q, y * q, drop_(x) + z) for x, y in outline] for z, q in ((-.06, .97), (.02, 1.04), (.13, 1.0), (.20, .7), (.21, .3))]
    loft('snow_hood', rings, snow(), sub=2, **k)
    for s in (-1, 1):
        slab('snow_sill', (3.4, .16, .12), o + V(-.9, s * 1.66, 1.60), 'bluecar')
        icicles('icicle', [(o + V(x, s * 1.33, 2.62), l) for x, l in ((-2.2, .2), (-1.9, .3), (-1.1, .22), (-.3, .34), (-.1, .2))], 'bluecar', r=.05)
        for x in (1.9, -1.75):
            pts = [o + V(x + math.cos(a) * .80, s * 1.86, .66 + math.sin(a) * .80) for a in (math.radians(d) for d in range(40, 145, 12))]
            tube('snow_arch', pts, .1, snow(), corner=0, sides=8, radii=[.03, .07, .10, .12, .12, .11, .09, .06, .02][:len(pts)], **k)
    slab('snow_bumper', (.2, 2.4, .12), o + V(3.12, 0, .68), 'bluecar')
