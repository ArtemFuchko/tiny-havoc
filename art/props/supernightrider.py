"""Nightrider, its super is ready: neon tubes behind black bars, and lightning between them."""
from superkit import *

PICTURE = 1024


def night():
    return dark('nr_black', '#2c2638', edge=.95, edge_color='#a98cff', wheel=True, ink=.05)


def tube_(path, r, colors, node):
    """Glass that shines: light in its middle, colour towards its rim."""
    for a, b in zip(path, path[1:]):
        glow_rod('neon', a, b, r, [colors[0]] * 2, seg=12, node=node)
    for p in path:
        glow_ball(p, r, colors[0], node, n=12, rows=7)


def bar():
    o, k = piece('nr_bar')
    thick('bar', [(-1.30, -.6), (-1.30, .22), (-1.14, .38), (1.14, .38), (1.30, .22), (1.30, -.6)], night(), o, .34, bevel=.07, **k)
    tube_([at(o, .30, -1.02, .62), at(o, .30, 1.02, .62)], .095, ['#e070ff'], 'nr_bar')
    for y in (-1.02, 1.02):
        box('clip', (.42, .20, .62), at(o, .20, y, .42), night(), bevel=.04, **k)
    tube_([at(o, .24, -.86, .12), at(o, .24, .86, .12)], .05, ['#48e8ff'], 'nr_bar')
    studs(o, [(-1.14, -.02), (1.14, -.02)], .07, x=.17, **k)


def corner():
    """Cut across, with the bars of its window."""
    o, k = piece('nr_corner')
    thick('iron', [(-.6, -.6), (2.7, -.6), (2.7, .40), (1.70, .52), (.52, 1.70), (.40, 2.7), (-.6, 2.7)], night(), o, .50, .16, .09, **k)
    tube_([at(o, .48, 2.55, .66), at(o, .48, 1.86, .80), at(o, .48, .80, 1.86), at(o, .48, .66, 2.55)], .11, ['#e070ff'], 'nr_corner')
    for y, z in ((1.86, .80), (.80, 1.86)):
        box('clip', (.36, .24, .24), at(o, .40, y, z), night(), rot=(45, 0, 0), bevel=.05, **k)
    for i in range(4):
        a = .32 + i * .30
        beam('slit', at(o, .42, a + .52, a - .36), at(o, .42, a - .36, a + .52), .12, .10, surface('nr_violet', '#8a4dff', rough=.25, edge=.9, edge_color='#e4ccff', wear=0, dirt=0, wheel=True), up=(1, 0, 0), bevel=.03, **k)
    studs(o, [(2.4, .12), (.12, 2.4)], .11, x=.42, **k)


def bolt(name, path, r):
    """Lightning: a thick zigzag that gets thinner."""
    o, _ = piece(name, True)
    n = len(path) - 1
    for i, (a, b) in enumerate(zip(path, path[1:])):
        w0, w1 = r * (1 - i / n * .85), r * (1 - (i + 1) / n * .85)
        (y0, z0), (y1, z1) = a, b
        d = V(0, y1 - y0, z1 - z0).normalized()
        s = V(0, -d.z, d.y)
        v = [at(o, x, y, z) + s * q * w for (y, z), w in ((a, w0), (b, w1)) for x, q in ((.10 * w / r, 0), (0, 1), (-.10 * w / r, 0), (0, -1))]
        kit._glow('bolt', v, [(j, (j + 1) % 4, 4 + (j + 1) % 4, 4 + j) for j in range(4)], [('#ffffff', '#5cf0ff')[j % 2] for j in range(4)] * 2, node=name)


def build():
    bar()
    corner()
    bolt('nr_bolt_a', [(0, 0), (.34, .42), (-.10, .74), (.30, 1.22), (.02, 1.46), (.26, 2.0)], .15)
    bolt('nr_bolt_b', [(0, 0), (-.30, .36), (.16, .66), (-.22, 1.02), (.12, 1.24), (-.14, 1.66)], .13)
