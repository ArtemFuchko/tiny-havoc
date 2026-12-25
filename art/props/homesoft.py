"""The cosy corner of the home garage: sofa, rug, table, trophy shelf, lamps, the aquarium and its fish. Things look along +x, their back is at x = 0."""
from homenew import CREAM, DARK, RED, YELLOW, paintwork, planks, shine
from paper import *

PICTURE = 1408


def fabric(name, color, **kw):
    weave = lambda g, b: g.scale(b, g.add(.92, g.mul(g.noise(40, 1, offset=3), .16)))
    return surface(name, color, **{**dict(rough=.95, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=.05, tone=.22, custom=weave, wheel=True), **kw})


def sofa():
    o = spot('sofa')
    k = dict(node='sofa')
    red, dark_, yellow = fabric('sofa_red', RED), fabric('sofa_dark', '#a01a18'), fabric('pillow', YELLOW)
    box('base', (1.7, 3.9, .55), o + V(1.05, 0, .52), dark_, bevel=.12, seg=3, **k)
    for y in (-.93, .93):
        box('seat', (1.55, 1.80, .42), o + V(1.15, y, .92), red, bevel=.15, seg=4, **k)
        box('back', (.52, 1.80, 1.25), o + V(.42, y, 1.60), red, rot=(0, -9, 0), bevel=.18, seg=4, **k)
    for y in (-2.05, 2.05):
        box('arm', (1.75, .48, 1.0), o + V(1.05, y, .86), red, bevel=.18, seg=4, **k)
    box('pillow', (.34, .95, .95), o + V(.95, -1.25, 1.52), yellow, rot=(12, -20, 8), bevel=.16, seg=4, **k)
    box('pillow', (.32, .85, .85), o + V(.92, 1.30, 1.48), fabric('pillow2', '#2f9bff'), rot=(-10, -22, -6), bevel=.15, seg=4, **k)
    for x in (.35, 1.75):
        for y in (-1.8, 1.8):
            cyl('foot', o + V(x, y, 0), o + V(x, y, .28), .09, planks(), seg=12, bevel=.02, **k)


def rug():
    """Round rug with a star, 4.6 m wide; its middle is the origin."""
    o = spot('rug')
    k = dict(node='rug')
    up = dict(origin=o, axis=(0, 0, 1), seg=56, sharp=40)
    for r, h, c in ((2.3, .05, '#2a5fc0'), (2.0, .058, CREAM), (1.75, .066, '#2f7fd8')):
        lathe('rug', [(0, .0001), (0, r), (h, r), (h, .0001)], fabric('rug' + c, c), **up, **k)
    points = [(math.cos(t) * q, math.sin(t) * q) for t, q in ((math.tau * i / 10, 1.3 if i % 2 == 0 else .62) for i in range(10))]
    deck('star', [(o.x + x, o.y + y) for x, y in points], .05, .074, fabric('rugstar', YELLOW), bevel=0, **k)


def table():
    """Low table on a tyre, popcorn and a cup of cocoa."""
    o = spot('table')
    k = dict(node='table')
    lathe('tyre', [(0, .55), (0, .78), (.10, .95), (.42, .95), (.52, .78), (.52, .55)], rubber('tablerubber', '#38343e', edge=.8), origin=o, axis=(0, 0, 1), seg=36, sharp=50, **k)
    lathe('top', [(.52, .0001), (.52, 1.12), (.58, 1.18), (.66, 1.18), (.70, 1.12), (.70, .0001)], planks(), origin=o, axis=(0, 0, 1), seg=44, sharp=40, **k)
    b = o + V(.25, -.35, .70)
    lathe('bucket', [(0, .0001), (0, .24), (.52, .34), (.55, .34), (.55, .28)], paintwork(RED), origin=b, axis=(0, 0, 1), seg=24, sharp=40, **k)
    corn = lacquer('corn', '#fff0b8', rough=.8, edge=.3, wear=0)
    for i in range(16):
        a, q = i * 2.4, .27 * math.sqrt(i / 16)
        ball('corn', b + V(math.cos(a) * q, math.sin(a) * q, .58 + .10 * (1 - q / .27)), .085, corn, seg=(8, 6), **k)
    m = o + V(-.1, .5, .70)
    lathe('mug', [(0, .0001), (0, .15), (.30, .17), (.32, .15), (.26, .13), (.26, .0001)], paintwork('#3fbf4a'), origin=m, axis=(0, 0, 1), seg=22, sharp=40, **k)
    ring('ear', m + V(0, .19, .16), (1, 0, 0), .09, .025, paintwork('#3fbf4a'), seg=14, sides=6, **k)


def shelf():
    """Two boards with cups and a toy car."""
    o = spot('shelf')
    k = dict(node='shelf')
    for z in (0, 1.35):
        box('board', (.95, 5.0, .12), o + V(.5, 0, z), planks(), bevel=.03, **k)
        for y in (-1.9, 1.9):
            beam('bracket', o + V(.06, y, z - .55), o + V(.80, y, z - .08), .09, .09, paintwork(DARK), bevel=.02, **k)
    metals = [gold('c_gold', '#ffc21c', wear=0), steel('c_silver', '#e8ecf6', rust=0, wear=0, edge=1), gold('c_bronze', '#d9783a', wear=0)]
    for i, (y, z, s) in enumerate(((-2.0, 0, 1.0), (-1.1, 0, .85), (.0, 1.35, 1.15), (1.9, 1.35, .8), (-1.9, 1.35, .8))):
        p, m = o + V(.5, y, z + .06), metals[i % 3]
        lathe('cup', [(0, .0001), (0, .24 * s), (.12 * s, .24 * s), (.16 * s, .08 * s), (.36 * s, .07 * s), (.46 * s, .22 * s), (.90 * s, .34 * s), (.94 * s, .36 * s), (.90 * s, .29 * s), (.5 * s, .0001)], m, origin=p, axis=(0, 0, 1), seg=26, sharp=40, **k)
        for e in (-1, 1):
            tube('ear', [p + V(0, e * .30 * s, .82 * s), p + V(0, e * .52 * s, .80 * s), p + V(0, e * .48 * s, .52 * s), p + V(0, e * .24 * s, .50 * s)], .035 * s, m, corner=.1 * s, sides=8, **k)
    c = o + V(.5, 1.0, .06)
    hull('car', [c + V(x, y, z) for x in (-.26, .26) for y, z in ((-.62, .16), (.62, .16), (-.62, .34), (.60, .40), (-.30, .40))], paintwork('#7a2be8'), bevel=.05, seg=3, **k)
    hull('cab', [c + V(x, y, z) for x, y, z in ((-.22, -.22, .38), (.22, -.22, .38), (-.22, .42, .38), (.22, .42, .38), (-.17, -.05, .62), (.17, -.05, .62), (-.17, .28, .62), (.17, .28, .62))], glass('cabglass', '#7fc4ff'), bevel=.04, **k)
    for x in (-.27, .27):
        for y in (-.40, .40):
            cyl('wheel', c + V(x - .05, y, .15), c + V(x + .05, y, .15), .15, black('wheel'), seg=18, bevel=.02, **k)
    for i, col in enumerate((RED, '#2f7fd8', '#3fbf4a', YELLOW)):
        box('book', (.6, .13, .62 + .07 * (i % 2)), o + V(.45, 1.85 + i * .15, .40), paintwork(col), bevel=.02, **k)


def lamp_():
    """Red enamel lamp; the origin is where it hangs."""
    o = spot('lamp')
    k = dict(node='homelamp')
    pivot('homelamp', o)
    kit.STATIC.add('homelamp')
    cyl('cable', o, o - V(0, 0, 1.7), .035, black('cable2'), seg=8, bevel=0, **k)
    p = o - V(0, 0, 1.6)
    lathe('shade', [(-.12, .0001), (-.12, .14), (.02, .18), (.16, .34), (.44, .92), (.52, 1.0), (.56, 1.0), (.50, .92), (.20, .32)], paintwork(RED), origin=p, axis=(0, 0, -1), seg=34, sharp=45, **k)
    kit._glow('bulb', [p + V(math.cos(t) * r, math.sin(t) * r, z) for r, z in ((.05, -.70), (.26, -.62), (.32, -.44), (.22, -.24)) for t in (math.tau * i / 16 for i in range(16))],
              [(i * 16 + j, i * 16 + (j + 1) % 16, (i + 1) * 16 + (j + 1) % 16, (i + 1) * 16 + j) for i in range(3) for j in range(16)] + [tuple(range(15, -1, -1))], ['#fff3c8'] * 64, node='homelamp')


def garland():
    """Coloured bulbs on a rope, 12 m from end to end along y; hangs from its origin."""
    o = spot('garland')
    k = dict(node='garland')
    at = lambda t: o + V(0, -6 + 12 * t, -4 * 1.1 * t * (1 - t))
    tube('rope', [at(i / 24) for i in range(25)], .035, black('rope2', '#2c3a34'), corner=0, sides=6, **k)
    for i in range(13):
        p, c = at((i + .5) / 13), ('#ff4a3a', '#ffd23a', '#4ad06a', '#4aa8ff')[i % 4]
        cyl('cap', p - V(0, 0, .02), p - V(0, 0, .16), .06, black('cap2'), seg=8, bevel=0, **k)
        n, rows = 10, ((.05, .16), (.12, .24), (.12, .34), (.05, .43))
        kit._glow('light', [p + V(math.cos(t) * r, math.sin(t) * r, -z) for r, z in rows for t in (math.tau * j / n for j in range(n))],
                  [(a * n + j, (a + 1) * n + j, (a + 1) * n + (j + 1) % n, a * n + (j + 1) % n) for a in range(3) for j in range(n)] + [tuple(3 * n + j for j in range(n))], [c] * 4 * n, node='garland')


def tiles():
    """Four floor tiles, only for the card on the shelf."""
    o = spot('tiles')
    for x in (0, 1):
        for y in (0, 1):
            box('tile', (.96, .96, .22), o + V(x - .5, y - .5, .11), paintwork(CREAM if (x + y) % 2 else '#33508c'), bevel=.05, seg=3, node='tiles')


def build():
    tiles()
    sofa()
    rug()
    table()
    shelf()
    lamp_()
    garland()
